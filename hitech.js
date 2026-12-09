/* =========================================================
   BLOCK BLAST 10x10 - HI-TECH NEXT-GEN MODULE (hitech.js)
   Created by Azhar • Supreme Edition (Compact Dock Fixed)
   ========================================================= */

(function () {
  const HiTechState = {
    hintCount: 3,
    magnetCount: 2,
    voiceEnabled: true,
    tiltEnabled: true,
    skin: localStorage.getItem('bb_hitech_skin') || 'neon',
    bossHp: 100,
    bossActive: false,
    seed: new URLSearchParams(window.location.search).get('seed') || Math.floor(100000 + Math.random() * 900000),
    ghostScore: Number(new URLSearchParams(window.location.search).get('ghost')) || 0
  };

  // --- 1. COMPACT SINGLE-LINE HI-TECH STYLES ---
  const style = document.createElement('style');
  style.textContent = `
    #hitech-dock {
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      align-items: center !important;
      gap: 6px !important;
      margin: 4px auto !important;
      max-width: 100% !important;
      width: 96% !important;
      padding: 5px 8px !important;
      background: rgba(15, 23, 42, 0.88) !important;
      border: 1px solid rgba(56, 189, 248, 0.4) !important;
      border-radius: 12px !important;
      scrollbar-width: none !important;
      box-sizing: border-box !important;
    }
    #hitech-dock::-webkit-scrollbar { display: none !important; }
    .ht-btn {
      flex: 0 0 auto !important;
      width: auto !important;
      min-width: unset !important;
      max-width: none !important;
      margin: 0 !important;
      background: linear-gradient(135deg, #0f172a, #1e293b) !important;
      color: #e2e8f0 !important;
      border: 1px solid rgba(56, 189, 248, 0.45) !important;
      border-radius: 8px !important;
      padding: 5px 9px !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      line-height: 1.2 !important;
      white-space: nowrap !important;
      cursor: pointer !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 4px !important;
      transition: transform 0.15s, box-shadow 0.15s !important;
    }
    .ht-btn:active { transform: scale(0.94) !important; }
    .ht-btn-glow {
      box-shadow: 0 0 8px rgba(56, 189, 248, 0.45) !important;
      border-color: #38bdf8 !important;
    }
    #boss-hud {
      display: none;
      width: 94% !important;
      max-width: 400px !important;
      margin: 4px auto !important;
      padding: 6px 10px !important;
      background: linear-gradient(90deg, #450a0a, #7f1d1d) !important;
      border: 1px solid #f87171 !important;
      border-radius: 10px !important;
      color: #fff !important;
      font-size: 11px !important;
      font-weight: 800 !important;
      box-sizing: border-box !important;
    }
    #boss-bar-bg {
      width: 100%; height: 6px; background: #1f2937;
      border-radius: 99px; margin-top: 4px; overflow: hidden;
    }
    #boss-bar-fill {
      width: 100%; height: 100%;
      background: linear-gradient(90deg, #ef4444, #facc15);
      transition: width 0.3s;
    }
    .danger-radar-active {
      box-shadow: 0 0 22px rgba(239, 68, 68, 0.85) !important;
      animation: dangerPulse 1s infinite alternate;
    }
    @keyframes dangerPulse {
      from { filter: drop-shadow(0 0 4px rgba(239, 68, 68, 0.4)); }
      to { filter: drop-shadow(0 0 15px rgba(239, 68, 68, 0.95)); }
    }
    .ht-laser-hint {
      outline: 2px dashed #38bdf8 !important;
      box-shadow: inset 0 0 12px #38bdf8, 0 0 12px #38bdf8 !important;
      animation: laserBlink 0.6s infinite alternate;
    }
    @keyframes laserBlink { from { opacity: 0.45; } to { opacity: 1; } }
    .ht-slowmo-flash {
      position: fixed; inset: 0; pointer-events: none; z-index: 9999;
      background: radial-gradient(circle, rgba(56,189,248,0.35), transparent 70%);
      animation: shockwave 0.7s ease-out forwards;
    }
    @keyframes shockwave {
      0% { transform: scale(0.6); opacity: 1; }
      100% { transform: scale(1.6); opacity: 0; }
    }
    #ghost-banner {
      display: none; text-align: center; font-size: 11px; font-weight: 800;
      color: #fde047; background: rgba(161, 98, 7, 0.45); padding: 2px 10px;
      border-radius: 99px; margin: 2px auto; width: fit-content;
    }
  `;
  document.head.appendChild(style);

  // --- HELPER: DETECT BOARD & CELLS ---
  function getBoardElement() {
    return document.querySelector('#board, .board, #grid, .grid-container, canvas');
  }

  function getGridCells() {
    const board = getBoardElement();
    if (!board) return [];
    const directCells = board.querySelectorAll('.cell, [data-row], [data-r]');
    if (directCells.length >= 100) return Array.from(directCells).slice(0, 100);
    const divs = Array.from(board.children).filter(el => el.tagName === 'DIV');
    if (divs.length >= 100) return divs.slice(0, 100);
    return [];
  }

  function isCellFilled(cell) {
    if (!cell) return false;
    if (cell.classList.contains('filled') || cell.classList.contains('occupied') || cell.dataset.filled === '1') return true;
    const bg = cell.style.backgroundColor || window.getComputedStyle(cell).backgroundColor;
    if (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') return false;
    return bg !== 'rgb(15, 23, 42)' && bg !== 'rgb(6, 44, 29)' && bg !== 'rgb(10, 38, 24)';
  }

  // --- 2. HINGLISH VOICE COMMENTARY ---
  function speakCommentary(text) {
    if (!HiTechState.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'hi-IN';
      u.rate = 1.08;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  // --- 3. 3D GYROSCOPE PARALLAX TILT ---
  function initParallaxTilt() {
    window.addEventListener('deviceorientation', (e) => {
      if (!HiTechState.tiltEnabled || e.beta === null || e.gamma === null) return;
      const board = getBoardElement();
      if (!board) return;
      const tiltX = Math.max(-7, Math.min(7, e.gamma * 0.22));
      const tiltY = Math.max(-7, Math.min(7, (e.beta - 45) * 0.18));
      board.style.transform = `perspective(750px) rotateY(${tiltX}deg) rotateX(${-tiltY}deg)`;
    });
  }

  // --- 4. DANGER RADAR ---
  function evaluateDangerRadar() {
    const board = getBoardElement();
    const cells = getGridCells();
    if (!board || cells.length < 100) return;

    let filled = 0;
    cells.forEach(cell => { if (isCellFilled(cell)) filled++; });

    if (filled >= 78) {
      if (!board.classList.contains('danger-radar-active')) {
        board.classList.add('danger-radar-active');
        speakCommentary('Savdhaan! Danger Zone active!');
      }
    } else {
      board.classList.remove('danger-radar-active');
    }
  }

  // --- 5. AI HINT LASER ---
  function triggerAIHint() {
    if (HiTechState.hintCount <= 0) {
      alert('AI Hint khatam ho gaye hain! Combo banakar naye hints jeetein.');
      return;
    }
    const cells = getGridCells();
    if (cells.length < 100) return;

    cells.forEach(c => c.classList.remove('ht-laser-hint'));

    let bestRow = 0, maxFilled = -1;
    for (let r = 0; r < 10; r++) {
      let count = 0;
      for (let c = 0; c < 10; c++) {
        if (isCellFilled(cells[r * 10 + c])) count++;
      }
      if (count < 10 && count > maxFilled) {
        maxFilled = count;
        bestRow = r;
      }
    }

    for (let c = 0; c < 10; c++) {
      const cell = cells[bestRow * 10 + c];
      if (!isCellFilled(cell)) cell.classList.add('ht-laser-hint');
    }

    HiTechState.hintCount--;
    updateDockLabels();
    speakCommentary(`AI Hint: Row ${bestRow + 1} ko target karein!`);
    setTimeout(() => cells.forEach(c => c.classList.remove('ht-laser-hint')), 3500);
  }

  // --- 6. MAGNET POWER-UP ---
  function triggerMagnetPower() {
    if (HiTechState.magnetCount <= 0) {
      alert('Magnet Power-Up khatam ho gaya hai!');
      return;
    }
    const g = window.grid || window.board;
    if (Array.isArray(g) && g.length === 10) {
      for (let c = 0; c < 10; c++) {
        const colVals = [];
        for (let r = 0; r < 10; r++) {
          if (g[r][c]) colVals.push(g[r][c]);
        }
        for (let r = 9; r >= 0; r--) {
          g[r][c] = colVals.length ? colVals.pop() : 0;
        }
      }
      if (typeof window.renderBoard === 'function') window.renderBoard();
      if (typeof window.drawBoard === 'function') window.drawBoard();
      if (typeof window.render === 'function') window.render();
    }
    HiTechState.magnetCount--;
    updateDockLabels();
    triggerSlowMoWave();
    speakCommentary('Magnet Power Activated! Blocks compact ho gaye!');
  }

  // --- 7. SLOW-MOTION SHOCKWAVE ---
  function triggerSlowMoWave() {
    const wave = document.createElement('div');
    wave.className = 'ht-slowmo-flash';
    document.body.appendChild(wave);
    setTimeout(() => wave.remove(), 750);
  }

  // --- 8. AI BOSS RUSH MODE ---
  function toggleBossMode() {
    HiTechState.bossActive = !HiTechState.bossActive;
    const hud = document.getElementById('boss-hud');
    if (HiTechState.bossActive) {
      HiTechState.bossHp = 100;
      hud.style.display = 'block';
      updateBossHud();
      speakCommentary('Warning! AI Boss Battle shuru ho gayi hai!');
    } else {
      hud.style.display = 'none';
    }
  }

  function updateBossHud() {
    const fill = document.getElementById('boss-bar-fill');
    const txt = document.getElementById('boss-hp-text');
    if (fill) fill.style.width = `${Math.max(0, HiTechState.bossHp)}%`;
    if (txt) txt.textContent = `${Math.max(0, HiTechState.bossHp)} / 100 HP`;
  }

  // --- 9. SKIN LAB CYCLER ---
  const SKINS = [
    { id: 'neon', name: 'Neon Cyber', filter: 'saturate(1.25) brightness(1.05)' },
    { id: 'gold', name: 'Gold Bullion', filter: 'sepia(0.85) saturate(2.2) hue-rotate(5deg)' },
    { id: 'lava', name: 'Fire Lava', filter: 'hue-rotate(-45deg) saturate(1.8) contrast(1.15)' },
    { id: 'glass', name: 'Liquid Glass', filter: 'hue-rotate(155deg) brightness(1.15)' }
  ];

  function cycleBlockSkin() {
    const idx = SKINS.findIndex(s => s.id === HiTechState.skin);
    const next = SKINS[(idx + 1) % SKINS.length];
    HiTechState.skin = next.id;
    localStorage.setItem('bb_hitech_skin', next.id);
    const board = getBoardElement();
    if (board) board.style.filter = next.filter;
    updateDockLabels();
    speakCommentary(`${next.name} skin applied!`);
  }

  // --- 10. WHATSAPP GHOST CHALLENGE & VICTORY CARD ---
  function shareWhatsAppChallenge() {
    const scoreEl = document.querySelector('#score, .score-val, [id*="score"]');
    const currentScore = scoreEl ? scoreEl.textContent.replace(/\D/g, '') || '980' : '980';
    const baseUrl = window.location.origin + window.location.pathname;
    const challengeUrl = `${baseUrl}?seed=${HiTechState.seed}&ghost=${encodeURIComponent(currentScore)}`;
    const msg = `🔥 *Block Blast 10x10 Supreme Challenge!*\nMera Score: *${currentScore}* hai!\nKya tum mere Ghost Score ko hara sakte ho? 👇\n${challengeUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
  }

  function downloadVictoryCard() {
    const scoreEl = document.querySelector('#score, .score-val, [id*="score"]');
    const currentScore = scoreEl ? scoreEl.textContent.replace(/\D/g, '') || '980' : '980';
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 720, 420);
    grad.addColorStop(0, '#022c22');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 720, 420);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, 684, 384);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('BLOCK BLAST 10x10 • SUPREME EDITION', 48, 75);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 76px sans-serif';
    ctx.fillText(`SCORE: ${currentScore}`, 48, 185);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('🏆 HI-TECH RANK: GRANDMASTER', 48, 255);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '22px sans-serif';
    ctx.fillText('Created by Azhar • Challenge Accepted!', 48, 355);

    const link = document.createElement('a');
    link.download = `BlockBlast-Victory-${currentScore}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    speakCommentary('Victory Card download ho gaya hai!');
  }

  // --- UI MOUNTING ---
  function updateDockLabels() {
    const hintBtn = document.getElementById('ht-hint-btn');
    const magBtn = document.getElementById('ht-mag-btn');
    const skinBtn = document.getElementById('ht-skin-btn');
    const voiceBtn = document.getElementById('ht-voice-btn');
    const skinObj = SKINS.find(s => s.id === HiTechState.skin) || SKINS[0];

    if (hintBtn) hintBtn.innerHTML = `🔦 AI Hint (${HiTechState.hintCount})`;
    if (magBtn) magBtn.innerHTML = `🧲 Magnet (${HiTechState.magnetCount})`;
    if (skinBtn) skinBtn.innerHTML = `🎨 ${skinObj.name}`;
    if (voiceBtn) voiceBtn.innerHTML = HiTechState.voiceEnabled ? '🎙️ Voice ON' : '🔇 Voice OFF';
  }

  function mountHiTechUI() {
    if (document.getElementById('hitech-dock')) return;

    const ghostBanner = document.createElement('div');
    ghostBanner.id = 'ghost-banner';
    if (HiTechState.ghostScore > 0) {
      ghostBanner.style.display = 'block';
      ghostBanner.textContent = `👻 Ghost Target Score: ${HiTechState.ghostScore}`;
    }

    const bossHud = document.createElement('div');
    bossHud.id = 'boss-hud';
    bossHud.innerHTML = `
      <div style="display:flex;justify-content:space-between;">
        <span>👾 AI CYBER BOSS</span>
        <span id="boss-hp-text">100 / 100 HP</span>
      </div>
      <div id="boss-bar-bg"><div id="boss-bar-fill"></div></div>
    `;

    const dock = document.createElement('div');
    dock.id = 'hitech-dock';
    dock.innerHTML = `
      <button type="button" id="ht-hint-btn" class="ht-btn ht-btn-glow">🔦 AI Hint (3)</button>
      <button type="button" id="ht-mag-btn" class="ht-btn">🧲 Magnet (2)</button>
      <button type="button" id="ht-boss-btn" class="ht-btn">👾 Boss Mode</button>
      <button type="button" id="ht-skin-btn" class="ht-btn">🎨 Neon Cyber</button>
      <button type="button" id="ht-voice-btn" class="ht-btn">🎙️ Voice ON</button>
      <button type="button" id="ht-wa-btn" class="ht-btn" style="border-color:#22c55e !important;color:#86efac !important;">📲 Challenge</button>
      <button type="button" id="ht-card-btn" class="ht-btn" style="border-color:#facc15 !important;color:#fde047 !important;">🏆 Victory Card</button>
    `;

    const target = getBoardElement() || document.body;
    target.parentNode.insertBefore(ghostBanner, target);
    target.parentNode.insertBefore(bossHud, target);
    target.parentNode.insertBefore(dock, target);

    document.getElementById('ht-hint-btn').onclick = triggerAIHint;
    document.getElementById('ht-mag-btn').onclick = triggerMagnetPower;
    document.getElementById('ht-boss-btn').onclick = toggleBossMode;
    document.getElementById('ht-skin-btn').onclick = cycleBlockSkin;
    document.getElementById('ht-voice-btn').onclick = () => {
      HiTechState.voiceEnabled = !HiTechState.voiceEnabled;
      updateDockLabels();
    };
    document.getElementById('ht-wa-btn').onclick = shareWhatsAppChallenge;
    document.getElementById('ht-card-btn').onclick = downloadVictoryCard;

    const savedSkin = SKINS.find(s => s.id === HiTechState.skin);
    if (savedSkin && target) target.style.filter = savedSkin.filter;
    updateDockLabels();
    initParallaxTilt();
    setInterval(evaluateDangerRadar, 1200);
  }

  window.HiTechEngine = {
    onLinesCleared: function (linesCount) {
      if (linesCount >= 2) {
        triggerSlowMoWave();
        speakCommentary(linesCount >= 3 ? 'Mega Unstoppable Combo!' : 'Zabardast Combo!');
        HiTechState.hintCount++;
        updateDockLabels();
      }
      if (HiTechState.bossActive && linesCount > 0) {
        HiTechState.bossHp -= linesCount * 20;
        updateBossHud();
        if (HiTechState.bossHp <= 0) {
          speakCommentary('Boss Defeated! Aap jeet gaye!');
          alert('🎉 AI Cyber Boss Defeated! +500 Bonus Points!');
          HiTechState.bossHp = 100;
          updateBossHud();
        }
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountHiTechUI);
  } else {
    mountHiTechUI();
  }
})();
