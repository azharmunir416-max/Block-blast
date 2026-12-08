const SIZE = 10;
const COLORS = ['#38bdf8', '#f43f5e', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];
const SHAPES = [
  [[1]], [[1,1]], [[1],[1]], [[1,1,1]], [[1],[1],[1]],
  [[1,1],[1,1]], [[1,1,1],[0,1,0]], [[1,0],[1,0],[1,1]],
  [[0,1],[0,1],[1,1]], [[1,1,1,1]], [[1],[1],[1],[1]],
  [[1,1,1],[1,1,1],[1,1,1]], [[1,1,0],[0,1,1]]
];

// grid cell object: null OR { color, special: null | 'laser' | 'ice' }
let grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
let trayPieces = [];
let score = 0;
let best = Number(localStorage.getItem('bb_best') || 0);
let combo = 0;
let history = null;
let hints = 3, undos = 2, rotates = 3, bombs = 2;
let bombMode = false;
let soundOn = true, musicOn = false;
let manualWood = false;
let gameMode = 'endless'; // 'endless' | 'mission'
let level = 1, linesClearedInLevel = 0, targetLines = 4;
let hintCells = [];

const boardEl = document.getElementById('board');
const trayEl = document.getElementById('tray');
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

// Offline Web Audio Synthesizer (SFX + Ambient Synthwave Loop)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let bgmTimer = null;

function playTone(freq, type = 'sine', dur = 0.12, vol = 0.15) {
  if (!soundOn) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + dur);
}

function toggleMusic() {
  musicOn = !musicOn;
  document.getElementById('musicBtn').textContent = musicOn ? '🎶' : '🎵';
  if (musicOn) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const notes = [110, 130.81, 146.83, 164.81, 146.83, 130.81];
    let step = 0;
    bgmTimer = setInterval(() => {
      if (!musicOn) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[step % notes.length], audioCtx.currentTime);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(); osc.stop(audioCtx.currentTime + 0.35);
      step++;
    }, 420);
  } else {
    clearInterval(bgmTimer);
  }
}

function vibrate(ms) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

// Particle Explosion Engine
function spawnParticles(r, c, color) {
  const rect = boardEl.getBoundingClientRect();
  const cellW = rect.width / SIZE;
  const cx = c * cellW + cellW / 2;
  const cy = r * cellW + cellW / 2;
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
    const speed = 1.5 + Math.random() * 3.5;
    particles.push({
      x: cx, y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color, life: 1
    });
  }
}

function animateParticles() {
  canvas.width = boardEl.offsetWidth;
  canvas.height = boardEl.offsetHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.life -= 0.035;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });
  particles = particles.filter(p => p.life > 0);
  requestAnimationFrame(animateParticles);
}
animateParticles();

function getRank(s) {
  if (s >= 3000) return 'Grand Architect 👑';
  if (s >= 1500) return 'Grid Master ⚡';
  if (s >= 600) return 'Cyber Tactician 🔥';
  return 'Rookie 🚀';
}

function updateEnvironment() {
  document.getElementById('rankBadge').textContent = getRank(score);
  if (manualWood) {
    document.body.className = 'theme-wood';
    return;
  }
  if (score >= 1500) document.body.className = 'stage-overdrive';
  else if (score >= 500) document.body.className = 'stage-cyber';
  else document.body.className = '';
}

function saveState() {
  if (gameMode !== 'endless') return;
  localStorage.setItem('bb_save_v2', JSON.stringify({
    grid, trayPieces, score, combo, hints, undos, rotates, bombs
  }));
}

function loadState() {
  const raw = localStorage.getItem('bb_save_v2');
  if (!raw) return false;
  try {
    const s = JSON.parse(raw);
    if (s && s.grid && s.trayPieces) {
      grid = s.grid; trayPieces = s.trayPieces;
      score = s.score || 0; combo = s.combo || 0;
      hints = s.hints ?? 3; undos = s.undos ?? 2;
      rotates = s.rotates ?? 3; bombs = s.bombs ?? 2;
      return true;
    }
  } catch (e) {}
  return false;
}

function setupMissionLevel(lvl) {
  grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  level = lvl;
  linesClearedInLevel = 0;
  targetLines = 3 + lvl;
  // Spawn Locked Ice Blocks based on level
  const iceCount = Math.min(12, lvl * 2);
  for (let i = 0; i < iceCount; i++) {
    const r = Math.floor(Math.random() * SIZE);
    const c = Math.floor(Math.random() * SIZE);
    grid[r][c] = { color: '#7dd3fc', special: 'ice' };
  }
  spawnTray();
}

function initBoard() {
  boardEl.innerHTML = '';
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.addEventListener('click', () => handleCellClick(r, c));
      boardEl.appendChild(cell);
    }
  }
}

function renderBoard(ghostCells = [], ghostColor = '') {
  const cells = boardEl.children;
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const el = cells[r * SIZE + c];
      const data = grid[r][c];
      el.className = 'cell';
      el.textContent = '';
      if (data) {
        el.classList.add('filled');
        el.style.background = data.color;
        if (data.special === 'laser') el.textContent = '⚡';
        if (data.special === 'ice') { el.classList.add('ice'); el.textContent = '🧊'; }
      } else {
        el.style.background = '';
      }
    }
  }
  ghostCells.forEach(([r, c]) => {
    const el = cells[r * SIZE + c];
    if (el) { el.classList.add('ghost'); el.style.background = ghostColor; }
  });
  hintCells.forEach(([r, c]) => {
    const el = cells[r * SIZE + c];
    if (el) el.classList.add('hint-cell');
  });

  document.getElementById('score').textContent = score;
  document.getElementById('best').textContent = best;
  document.getElementById('hintCount').textContent = hints;
  document.getElementById('undoCount').textContent = undos;
  document.getElementById('rotCount').textContent = rotates;
  document.getElementById('bombCount').textContent = bombs;
  document.getElementById('missionText').textContent =
    gameMode === 'mission' ? `🎯 Level ${level}: Clear ${linesClearedInLevel}/${targetLines} Lines (Break 🧊 Ice!)` : '';
  updateEnvironment();
}

function spawnTray() {
  trayPieces = [];
  for (let i = 0; i < 3; i++) {
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const special = Math.random() < 0.16 ? 'laser' : null; // 16% chance of Laser Tile
    trayPieces.push({ shape, color, special, used: false });
  }
}

function renderTray() {
  trayEl.innerHTML = '';
  trayPieces.forEach((p, idx) => {
    const wrap = document.createElement('div');
    if (p.used) { wrap.style.width = '68px'; trayEl.appendChild(wrap); return; }
    const rows = p.shape.length, cols = p.shape[0].length;
    wrap.className = 'piece';
    wrap.style.gridTemplateColumns = `repeat(${cols}, 17px)`;
    let tagged = false;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const d = document.createElement('div');
        d.className = p.shape[r][c] ? 'p-cell' : 'p-empty';
        if (p.shape[r][c]) {
          d.style.background = p.color;
          if (p.special === 'laser' && !tagged) {
            d.textContent = '⚡'; d.style.fontSize = '11px'; d.style.textAlign = 'center';
            tagged = true;
          }
        }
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
      hintCells = [];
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
  div.style.left = '28%';
  div.style.top = '44%';
  document.getElementById('board-wrap').appendChild(div);
  setTimeout(() => div.remove(), 900);
}

function placePiece(idx, startR, startC) {
  history = JSON.stringify({ grid, trayPieces, score, combo });
  const p = trayPieces[idx];
  let blocksPlaced = 0, tagged = false;
  for (let r = 0; r < p.shape.length; r++) {
    for (let c = 0; c < p.shape[0].length; c++) {
      if (p.shape[r][c]) {
        const sp = (p.special === 'laser' && !tagged) ? 'laser' : null;
        if (sp) tagged = true;
        grid[startR + r][startC + c] = { color: p.color, special: sp };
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
  if (score > best) { best = score; localStorage.setItem('bb_best', best); }
  renderBoard();
  renderTray();
  saveState();
  checkGameOver();
}

function checkLines() {
  let fullRows = new Set(), fullCols = new Set();
  for (let r = 0; r < SIZE; r++) if (grid[r].every(Boolean)) fullRows.add(r);
  for (let c = 0; c < SIZE; c++) if (grid.every(row => row[c])) fullCols.add(c);

  // Trigger Laser Tiles if caught in a cleared line
  let laserTriggered = false;
  fullRows.forEach(r => {
    for (let c = 0; c < SIZE; c++) if (grid[r][c]?.special === 'laser') { fullCols.add(c); laserTriggered = true; }
  });
  fullCols.forEach(c => {
    for (let r = 0; r < SIZE; r++) if (grid[r][c]?.special === 'laser') { fullRows.add(r); laserTriggered = true; }
  });

  const cleared = fullRows.size + fullCols.size;
  if (cleared > 0) {
    const toClear = new Set();
    fullRows.forEach(r => { for (let c = 0; c < SIZE; c++) toClear.add(`${r},${c}`); });
    fullCols.forEach(c => { for (let r = 0; r < SIZE; r++) toClear.add(`${r},${c}`); });

    toClear.forEach(key => {
      const [r, c] = key.split(',').map(Number);
      const cell = grid[r][c];
      if (cell) spawnParticles(r, c, cell.color);
      if (cell?.special === 'ice') {
        grid[r][c] = { color: '#38bdf8', special: null }; // Ice cracks into normal block first
      } else {
        grid[r][c] = null;
      }
    });

    combo++;
    linesClearedInLevel += cleared;
    const bonus = cleared * 100 * combo + (laserTriggered ? 250 : 0);
    score += bonus;
    playTone(540 + combo * 80, 'sine', 0.22);
    vibrate(cleared > 1 ? [30, 40, 50] : 35);
    showFloatText(laserTriggered ? `⚡ LASER BLAST! +${bonus}` : (combo > 1 ? `COMBO x${combo}! +${bonus}` : `+${bonus}`));

    if (cleared >= 2 || laserTriggered) {
      boardEl.classList.add('shake');
      setTimeout(() => boardEl.classList.remove('shake'), 300);
    }

    if (gameMode === 'mission' && linesClearedInLevel >= targetLines) {
      setTimeout(() => {
        showFloatText(`🎉 LEVEL ${level} CLEAR!`);
        setupMissionLevel(level + 1);
        renderBoard(); renderTray();
      }, 450);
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
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && grid[nr][nc]) {
        spawnParticles(nr, nc, grid[nr][nc].color);
        grid[nr][nc] = null;
      }
    }
  }
  bombs--; bombMode = false;
  document.getElementById('bombBtn').classList.remove('active');
  playTone(140, 'sawtooth', 0.3);
  vibrate(70);
  boardEl.classList.add('shake');
  setTimeout(() => boardEl.classList.remove('shake'), 300);
  showFloatText('BOOM! 💥');
  renderBoard(); saveState(); checkGameOver();
}

function checkGameOver() {
  const active = trayPieces.filter(p => !p.used);
  if (active.length === 0) return;
  const canMove = active.some(p => {
    for (let r = 0; r < SIZE; r++)
      for (let c = 0; c < SIZE; c++)
        if (canPlace(p.shape, r, c)) return true;
    return false;
  });

  if (!canMove) {
    if (gameMode === 'endless') localStorage.removeItem('bb_save_v2');
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalBest').textContent = best;
    document.getElementById('finalRank').textContent = getRank(score);
    document.getElementById('modal').style.display = 'flex';
  }
}

// AI Smart Hint Finder
document.getElementById('hintBtn').onclick = () => {
  if (hints <= 0) return;
  let bestMove = null, bestScore = -1;
  trayPieces.forEach(p => {
    if (p.used) return;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (canPlace(p.shape, r, c)) {
          // Simulate placement to count line clears
          const temp = grid.map(row => [...row]);
          for (let dr = 0; dr < p.shape.length; dr++)
            for (let dc = 0; dc < p.shape[0].length; dc++)
              if (p.shape[dr][dc]) temp[r + dr][c + dc] = { color: p.color };
          let clears = 0;
          for (let i = 0; i < SIZE; i++) {
            if (temp[i].every(Boolean)) clears++;
            if (temp.every(row => row[i])) clears++;
          }
          if (clears > bestScore) { bestScore = clears; bestMove = { shape: p.shape, r, c }; }
        }
      }
    }
  });
  if (bestMove) {
    hints--;
    hintCells = [];
    for (let dr = 0; dr < bestMove.shape.length; dr++)
      for (let dc = 0; dc < bestMove.shape[0].length; dc++)
        if (bestMove.shape[dr][dc]) hintCells.push([bestMove.r + dr, bestMove.c + dc]);
    playTone(660, 'sine', 0.15);
    renderBoard(); saveState();
  }
};

document.getElementById('undoBtn').onclick = () => {
  if (undos > 0 && history) {
    const prev = JSON.parse(history);
    grid = prev.grid; trayPieces = prev.trayPieces;
    score = prev.score; combo = prev.combo;
    undos--; history = null; hintCells = [];
    renderBoard(); renderTray(); saveState();
  }
};

document.getElementById('rotateBtn').onclick = () => {
  if (rotates <= 0) return;
  trayPieces.forEach(p => {
    if (!p.used) p.shape = p.shape[0].map((_, i) => p.shape.map(row => row[i]).reverse());
  });
  rotates--; hintCells = [];
  playTone(440, 'sine', 0.1);
  renderTray(); renderBoard(); saveState(); checkGameOver();
};

document.getElementById('bombBtn').onclick = () => {
  if (bombs <= 0) return;
  bombMode = !bombMode;
  document.getElementById('bombBtn').classList.toggle('active', bombMode);
};

document.getElementById('modeBtn').onclick = (e) => {
  gameMode = gameMode === 'endless' ? 'mission' : 'endless';
  e.target.textContent = gameMode === 'endless' ? 'Mode: Endless' : 'Mode: Mission';
  score = 0; combo = 0; hints = 3; undos = 2; rotates = 3; bombs = 2; hintCells = [];
  if (gameMode === 'mission') setupMissionLevel(1);
  else { grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null)); spawnTray(); }
  renderBoard(); renderTray();
};

document.getElementById('themeBtn').onclick = () => {
  manualWood = !manualWood;
  updateEnvironment();
};

document.getElementById('soundBtn').onclick = (e) => {
  soundOn = !soundOn;
  e.target.textContent = soundOn ? '🔊' : '🔇';
};

document.getElementById('musicBtn').onclick = toggleMusic;

document.getElementById('shareBtn').onclick = () => {
  const text = `🎮 Block Blast 10x10 (Created by Azhar)\n🏆 Score: ${score} | Rank: ${getRank(score)}\n🔥 Best: ${best}\nPlay now: https://block-blast-coral-beta.vercel.app`;
  if (navigator.share) navigator.share({ title: 'Block Blast 10x10', text });
  else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
};

document.getElementById('restartBtn').onclick = () => {
  score = 0; combo = 0; hints = 3; undos = 2; rotates = 3; bombs = 2; history = null; hintCells = [];
  if (gameMode === 'mission') setupMissionLevel(1);
  else { grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null)); spawnTray(); }
  document.getElementById('modal').style.display = 'none';
  renderBoard(); renderTray(); saveState();
};

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

initBoard();
if (!loadState()) spawnTray();
renderBoard();
renderTray();
checkGameOver();
