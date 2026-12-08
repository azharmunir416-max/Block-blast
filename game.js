const SIZE = 10;
const COLORS = ['#38bdf8', '#f43f5e', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];
const SHAPES = [
  [[1]], [[1,1]], [[1],[1]], [[1,1,1]], [[1],[1],[1]],
  [[1,1],[1,1]], [[1,1,1],[0,1,0]], [[1,0],[1,0],[1,1]],
  [[0,1],[0,1],[1,1]], [[1,1,1,1]], [[1],[1],[1],[1]],
  [[1,1,1],[1,1,1],[1,1,1]], [[1,1,0],[0,1,1]]
];

let grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
let trayPieces = [];
let score = 0;
let best = Number(localStorage.getItem('bb_best') || 0);
let combo = 0;
let history = null;
let undos = 2, rotates = 3, bombs = 2;
let bombMode = false;
let soundOn = true;
let themeIdx = 0;
const themes = ['', 'theme-neon', 'theme-wood'];

const boardEl = document.getElementById('board');
const trayEl = document.getElementById('tray');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

// Web Audio API Sound Effects (100% Offline)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type = 'sine', dur = 0.12) {
  if (!soundOn) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + dur);
}

function vibrate(ms) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

function saveState() {
  localStorage.setItem('bb_save', JSON.stringify({
    grid, trayPieces, score, combo, undos, rotates, bombs
  }));
}

function loadState() {
  const raw = localStorage.getItem('bb_save');
  if (!raw) return false;
  try {
    const s = JSON.parse(raw);
    if (s && s.grid && s.trayPieces) {
      grid = s.grid; trayPieces = s.trayPieces;
      score = s.score || 0; combo = s.combo || 0;
      undos = s.undos ?? 2; rotates = s.rotates ?? 3; bombs = s.bombs ?? 2;
      return true;
    }
  } catch (e) {}
  return false;
}

function initBoard() {
  boardEl.innerHTML = '';
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r;
      cell.dataset.c = c;
      cell.addEventListener('click', () => handleCellClick(r, c));
      boardEl.appendChild(cell);
    }
  }
}

function renderBoard(ghostCells = [], ghostColor = '') {
  const cells = boardEl.children;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const idx = r * SIZE + c;
      const el = cells[idx];
      el.className = 'cell';
      el.style.background = grid[r][c] || '';
    }
  }
  ghostCells.forEach(([r, c]) => {
    const el = cells[r * SIZE + c];
    if (el) {
      el.classList.add('ghost');
      el.style.background = ghostColor;
    }
  });
  scoreEl.textContent = score;
  bestEl.textContent = best;
  document.getElementById('undoCount').textContent = undos;
  document.getElementById('rotCount').textContent = rotates;
  document.getElementById('bombCount').textContent = bombs;
}

function spawnTray() {
  trayPieces = [];
  for (let i = 0; i < 3; i++) {
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    trayPieces.push({ shape, color, used: false });
  }
}

function renderTray() {
  trayEl.innerHTML = '';
  trayPieces.forEach((p, idx) => {
    const wrap = document.createElement('div');
    if (p.used) { wrap.style.width = '70px'; trayEl.appendChild(wrap); return; }
    const rows = p.shape.length, cols = p.shape[0].length;
    wrap.className = 'piece';
    wrap.style.gridTemplateColumns = `repeat(${cols}, 18px)`;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = document.createElement('div');
        d.className = p.shape[r][c] ? 'p-cell' : 'p-empty';
        if (p.shape[r][c]) d.style.background = p.color;
        wrap.appendChild(d);
      }
    }
    setupDrag(wrap, idx);
    trayEl.appendChild(wrap);
  });
}

function canPlace(shape, startR, startC) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[0].length; c++) {
      if (shape[r][c]) {
        const nr = startR + r, nc = startC + c;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE || grid[nr][nc]) return false;
      }
    }
  }
  return true;
}

function getTargetPos(clientX, clientY, shape) {
  const rect = boardEl.getBoundingClientRect();
  const cellSize = rect.width / SIZE;
  const c = Math.round((clientX - rect.left) / cellSize - shape[0].length / 2);
  const r = Math.round((clientY - rect.top - 45) / cellSize - shape.length / 2);
  return { r, c };
}

function setupDrag(el, idx) {
  let clone = null;
  const onMove = (e) => {
    const pt = e.touches ? e.touches[0] : e;
    if (!clone) return;
    clone.style.left = `${pt.clientX - clone.offsetWidth / 2}px`;
    clone.style.top = `${pt.clientY - clone.offsetHeight - 30}px`;

    const p = trayPieces[idx];
    const { r, c } = getTargetPos(pt.clientX, pt.clientY, p.shape);
    if (canPlace(p.shape, r, c)) {
      const ghost = [];
      for (let dr = 0; dr < p.shape.length; dr++)
        for (let dc = 0; dc < p.shape[0].length; dc++)
          if (p.shape[dr][dc]) ghost.push([r + dr, c + dc]);
      renderBoard(ghost, p.color);
    } else {
      renderBoard();
    }
  };

  const onEnd = (e) => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onEnd);
    if (clone) { clone.remove(); clone = null; }
    el.style.opacity = '1';

    const p = trayPieces[idx];
    const { r, c } = getTargetPos(e.clientX, e.clientY, p.shape);
    if (canPlace(p.shape, r, c)) {
      placePiece(idx, r, c);
    } else {
      renderBoard();
    }
  };

  el.addEventListener('pointerdown', (e) => {
    if (bombMode) return;
    el.style.opacity = '0.2';
    clone = el.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.pointerEvents = 'none';
    clone.style.transform = 'scale(1.45)';
    clone.style.zIndex = '40';
    document.body.appendChild(clone);
    onMove(e);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
  });
}

function showFloatText(msg) {
  const div = document.createElement('div');
  div.className = 'float-text';
  div.textContent = msg;
  div.style.left = '35%';
  div.style.top = '45%';
  document.getElementById('board-wrap').appendChild(div);
  setTimeout(() => div.remove(), 900);
}

function placePiece(idx, startR, startC) {
  history = JSON.stringify({ grid, trayPieces, score, combo });
  const p = trayPieces[idx];
  let blocksPlaced = 0;
  for (let r = 0; r < p.shape.length; r++) {
    for (let c = 0; c < p.shape[0].length; c++) {
      if (p.shape[r][c]) {
        grid[startR + r][startC + c] = p.color;
        blocksPlaced++;
      }
    }
  }
  p.used = true;
  score += blocksPlaced * 10;
  playTone(320, 'triangle', 0.08);
  vibrate(15);

  checkLines();
  if (trayPieces.every(x => x.used)) spawnTray();
  updateBest();
  renderBoard();
  renderTray();
  saveState();
  checkGameOver();
}

function checkLines() {
  let fullRows = [], fullCols = [];
  for (let r = 0; r < SIZE; r++) if (grid[r].every(Boolean)) fullRows.push(r);
  for (let c = 0; c < SIZE; c++) if (grid.every(row => row[c])) fullCols.push(c);

  const cleared = fullRows.length + fullCols.length;
  if (cleared > 0) {
    fullRows.forEach(r => grid[r].fill(null));
    fullCols.forEach(c => { for (let r = 0; r < SIZE; r++) grid[r][c] = null; });
    combo++;
    const bonus = cleared * 100 * combo;
    score += bonus;
    playTone(520 + combo * 80, 'sine', 0.22);
    vibrate(cleared > 1 ? [30, 40, 50] : 35);
    showFloatText(combo > 1 ? `COMBO x${combo}! +${bonus}` : `+${bonus}`);
    if (cleared >= 2) {
      boardEl.classList.add('shake');
      setTimeout(() => boardEl.classList.remove('shake'), 300);
    }
  } else {
    combo = 0;
  }
}

function handleCellClick(r, c) {
  if (!bombMode) return;
  history = JSON.stringify({ grid, trayPieces, score, combo });
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) grid[nr][nc] = null;
    }
  }
  bombs--;
  bombMode = false;
  document.getElementById('bombBtn').classList.remove('active');
  playTone(140, 'sawtooth', 0.3);
  vibrate(70);
  boardEl.classList.add('shake');
  setTimeout(() => boardEl.classList.remove('shake'), 300);
  showFloatText('BOOM! 💥');
  renderBoard();
  saveState();
  checkGameOver();
}

function updateBest() {
  if (score > best) {
    best = score;
    localStorage.setItem('bb_best', best);
  }
}

function checkGameOver() {
  const active = trayPieces.filter(p => !p.used);
  if (active.length === 0) return;

  const canMove = active.some(p => {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (canPlace(p.shape, r, c)) return true;
      }
    }
    return false;
  });

  if (!canMove) {
    localStorage.removeItem('bb_save');
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalBest').textContent = best;
    document.getElementById('modal').style.display = 'flex';
  }
}

// Power-up & UI Buttons
document.getElementById('undoBtn').onclick = () => {
  if (undos > 0 && history) {
    const prev = JSON.parse(history);
    grid = prev.grid; trayPieces = prev.trayPieces;
    score = prev.score; combo = prev.combo;
    undos--; history = null;
    renderBoard(); renderTray(); saveState();
  }
};

document.getElementById('rotateBtn').onclick = () => {
  if (rotates <= 0) return;
  trayPieces.forEach(p => {
    if (!p.used) {
      p.shape = p.shape[0].map((_, i) => p.shape.map(row => row[i]).reverse());
    }
  });
  rotates--;
  playTone(440, 'sine', 0.1);
  renderTray(); renderBoard(); saveState();
  checkGameOver();
};

document.getElementById('bombBtn').onclick = () => {
  if (bombs <= 0) return;
  bombMode = !bombMode;
  document.getElementById('bombBtn').classList.toggle('active', bombMode);
};

document.getElementById('themeBtn').onclick = () => {
  themeIdx = (themeIdx + 1) % themes.length;
  document.body.className = themes[themeIdx];
};

document.getElementById('soundBtn').onclick = (e) => {
  soundOn = !soundOn;
  e.target.textContent = soundOn ? '🔊' : '🔇';
};

document.getElementById('shareBtn').onclick = () => {
  const text = `🎮 Maine Block Blast 10x10 (Created by Azhar) mein ${score} points score kiye! Kya aap mera High Score (${best}) tod sakte hain?\nPlay here: https://block-blast-coral-beta.vercel.app`;
  if (navigator.share) {
    navigator.share({ title: 'Block Blast 10x10', text });
  } else {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }
};

document.getElementById('restartBtn').onclick = () => {
  grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  score = 0; combo = 0; undos = 2; rotates = 3; bombs = 2; history = null;
  spawnTray();
  document.getElementById('modal').style.display = 'none';
  renderBoard(); renderTray(); saveState();
};

// Register Service Worker for Offline PWA
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Start Game
initBoard();
if (!loadState()) spawnTray();
renderBoard();
renderTray();
checkGameOver();
