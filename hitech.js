/* =========================================================
   BLOCK BLAST 10x10 - HI-TECH ULTRA MODULE v2.0 (hitech.js)
   Created by Azhar • Supreme Edition (All-In-One Ecosystem)
   ========================================================= */

(function () {
  const HiTechState = {
    hintCount: 3,
    magnetCount: 2,
    blasterCount: 2,
    freezeCount: 2,
    forgeCount: 2,
    voiceEnabled: true,
    tiltEnabled: true,
    djPlaying: false,
    djMode: 0, // 0: Off, 1: Cyber Bass, 2: Retro Arcade
    skin: localStorage.getItem('bb_hitech_skin') || 'neon',
    xp: Number(localStorage.getItem('bb_hitech_xp')) || 0,
    bossHp: 100,
    bossActive: false,
    feverActive: false,
    feverStreak: 0,
    timeFrozen: false,
    seed: new URLSearchParams(window.location.search).get('seed') || Math.floor(100000 + Math.random() * 900000),
    ghostScore: Number(new URLSearchParams(window.location.search).get('ghost')) || 0
  };

  const RANKS = [
    { name: 'Rookie', minXp: 0, color: '#94a3b8' },
    { name: 'Cyber Knight', minXp: 500, color: '#38bdf8' },
    { name: 'Quantum Master', minXp: 1500, color: '#c084fc' },
    { name: 'Supreme God', minXp: 3500, color: '#facc15' }
  ];

  // --- 1. COMPACT ULTRA STYLES ---
  const style = document.createElement('style');
  style.textContent = `
    #hitech-ultra-bar {
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
      width: 96% !important;
      max-width: 420px !important;
      margin: 2px auto !important;
      padding: 4px 10px !important;
      background: rgba(2, 6, 23, 0.85) !important;
      border: 1px solid rgba(56, 189, 248, 0.3) !important;
      border-radius: 10px !important;
      font-size: 11px !important;
      font-weight: 800 !important;
      color: #e2e8f0 !important;
      box-sizing: border-box !important;
    }
    #ht-pet-box { display: inline-flex; align-items: center; gap: 5px; }
    #ht-pet-avatar { font-size: 15px; display: inline-block; transition: transform 0.2s; }
    #ht-eq-bars { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
    .ht-eq-bar {
      width: 3px; height: 4px; background: #38bdf8; border-radius: 2px;
      transition: height 0.15s;
    }
    .ht-eq-active .ht-eq-bar { animation: eqBounce 0.45s infinite alternate; }
    .ht-eq-active .ht-eq-bar:nth-child(2) { animation-delay: 0.15s; background: #a855f7; }
    .ht-eq-active .ht-eq-bar:nth-child(3) { animation-delay: 0.3s; background: #22c55e; }
    @keyframes eqBounce { from { height: 3px; } to { height: 12px; } }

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
      background: rgba(15, 23, 42, 0.9) !important;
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
    }
    .ht-btn:active { transform: scale(0.94) !important; }
    .ht-btn-glow { box-shadow: 0 0 8px rgba(56, 189, 248, 0.45) !important; border-color: #38bdf8 !important; }

    #boss-hud {
      display: none;
      width: 96% !important;
      max-width: 420px !important;
      margin: 3px auto !important;
      padding: 5px 10px !important;
      background: linear-gradient(90deg, #450a0a, #7f1d1d) !important;
      border: 1px solid #f87171 !important;
      border-radius: 10px !important;
      color: #fff !important;
      font-size: 11px !important;
      font-weight: 800 !important;
      box-sizing: border-box !important;
    }
    #boss-bar-bg { width: 100%; height: 5px; background: #1f2937; border-radius: 99px; margin-top: 3px; overflow: hidden; }
    #boss-bar-fill { width: 100%; height: 100%; background: linear-gradient(90deg, #ef4444, #facc15); transition: width 0.3s; }

    .danger-radar-active {
      box-shadow: 0 0 22px rgba(239, 68, 68, 0.85) !important;
      animation: dangerPulse 1s infinite alternate;
    }
    @keyframes dangerPulse {
      from { filter: drop-shadow(0 0 4px rgba(239, 68, 68, 0.4)); }
      to { filter: drop-shadow(0 0 15px rgba(239, 68, 68, 0.95)); }
    }
    .fever-overdrive-active {
      box-shadow: 0 0 26px rgba(250, 204, 21, 0.95) !important;
      outline: 2px solid #facc15 !important;
    }
    .chrono-freeze-active {
      box-shadow: 0 0 24px rgba(125, 211, 252, 0.95) !important;
      outline: 2px solid #7dd3fc !important;
    }
    .ht-laser-hint {
      outline: 2px dashed #38bdf8 !important;
      box-shadow: inset 0 0 12px #38bdf8, 0 0 12px #38bdf8 !important;
      animation: laserBlink 0.6s infinite alternate;
    }
    @keyframes laserBlink { from { opacity: 0.45; } to { opacity: 1; } }
    .ht-slowmo-flash {
      position: fixed; inset: 0; pointer-events: none; z-index: 9999;
      background: radial-gradient(circle, rgba(56,189,248,0.38), transparent 70%);
      animation: shockwave 0.7s ease-out forwards;
    }
    @keyframes shockwave {
      0% { transform: scale(0.6); opacity: 1; }
      100% { transform: scale(1.6); opacity: 0; }
    }
    #ghost-banner {
      display: none; text-align: center; font-size: 10px; font-weight: 800;
      color: #fde047; background: rgba(161, 98, 7, 0.45); padding: 2px 10px;
      border-radius: 99px; margin: 2px auto; width: fit-content;
    }
  `;
  document.head.appendChild(style);

  // --- HELPERS ---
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

  function refreshGameBoard() {
    if (typeof window.renderBoard === 'function') window.renderBoard();
    if (typeof window.drawBoard === 'function') window.drawBoard();
    if (typeof window.render === 'function') window.render();
  }

  // --- 2. HINGLISH VOICE & PET COMPANION ---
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

  function setPetMood(emoji, statusText) {
    const av = document.getElementById('ht-pet-avatar');
    const st = document.getElementById('ht-pet-status');
    if (av) {
      av.textContent = emoji;
      av.style.transform = 'scale(1.3)';
      setTimeout(() => { av.style.transform = 'scale(1)'; }, 250);
    }
    if (st) st.textContent = statusText;
  }

  function addXp(points) {
    HiTechState.xp += points;
    localStorage.setItem('bb_hitech_xp', HiTechState.xp);
    updateUltraBar();
  }

  function getCurrentRank() {
    let current = RANKS[0];
    for (const r of RANKS) {
      if (HiTechState.xp >= r.minXp) current = r;
    }
    return current;
  }

  // --- 3. LIVE DJ SYNTH STUDIO (WEB AUDIO BEATS) ---
  let audioCtx = null;
  let djTimer = null;
  let beatStep = 0;

  function toggleDJStudio() {
    HiTechState.djMode = (HiTechState.djMode + 1) % 3;
    const eq = document.getElementById('ht-eq-bars');
    if (djTimer) { clearInterval(djTimer); djTimer = null; }

    if (HiTechState.djMode === 0) {
      if (eq) eq.classList.remove('ht-eq-active');
      updateDockLabels();
      return;
    }

    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    if (eq) eq.classList.add('ht-eq-active');

    const notes = HiTechState.djMode === 1
      ? [110, 110, 146.83, 130.81, 110, 164.81, 146.83, 98] // Cyber Bass
      : [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66, 392.00]; // Retro Arcade

    djTimer = setInterval(() => {
      if (!audioCtx || HiTechState.djMode === 0) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = HiTechState.djMode === 1 ? 'sawtooth' : 'square';
      osc.frequency.value = notes[beatStep % notes.length];
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.19);
      beatStep++;
    }, HiTechState.feverActive ? 180 : 260);

    updateDockLabels();
    setPetMood('🎧', HiTechState.djMode === 1 ? 'Cyber Beats' : 'Retro Synth');
  }

  // --- 4. 3D GYROSCOPE PARALLAX TILT ---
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

  // --- 5. DANGER RADAR ---
  function evaluateDangerRadar() {
    const board = getBoardElement();
    const cells = getGridCells();
    if (!board || cells.length < 100) return;

    let filled = 0;
    cells.forEach(cell => { if (isCellFilled(cell)) filled++; });

    if (filled >= 78) {
      if (!board.classList.contains('danger-radar-active')) {
        board.classList.add('danger-radar-active');
        setPetMood('😰', 'Danger Zone!');
        speakCommentary('Savdhaan! Danger Zone active!');
      }
    } else {
      board.classList.remove('danger-radar-active');
    }
  }

  // --- 6. AI HINT LASER ---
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
    setPetMood('🔦', `Row ${bestRow + 1} Target!`);
    speakCommentary(`AI Hint: Row ${bestRow + 1} ko target karein!`);
    setTimeout(() => cells.forEach(c => c.classList.remove('ht-laser-hint')), 3500);
  }

  // --- 7. MAGNET POWER-UP ---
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
      refreshGameBoard();
    }
    HiTechState.magnetCount--;
    addXp(50);
    updateDockLabels();
    triggerSlowMoWave();
    setPetMood('🧲', 'Blocks Compacted!');
    speakCommentary('Magnet Power Activated! Blocks compact ho gaye!');
  }

  // --- 8. NUCLEAR CROSS ROW-BLASTER ---
  function triggerRowBlaster() {
    if (HiTechState.blasterCount <= 0) {
      alert('Row-Blaster khatam ho gaya hai!');
      return;
    }
    const g = window.grid || window.board;
    if (Array.isArray(g) && g.length === 10) {
      // Find fullest row and column
      let targetR = 0, maxR = -1, targetC = 0, maxC = -1;
      for (let r = 0; r < 10; r++) {
        const cnt = g[r].filter(Boolean).length;
        if (cnt > maxR) { maxR = cnt; targetR = r; }
      }
      for (let c = 0; c < 10; c++) {
        let cnt = 0;
        for (let r = 0; r < 10; r++) if (g[r][c]) cnt++;
        if (cnt > maxC) { maxC = cnt; targetC = c; }
      }
      for (let i = 0; i < 10; i++) {
        g[targetR][i] = 0;
        g[i][targetC] = 0;
      }
      refreshGameBoard();
    }
    HiTechState.blasterCount--;
    addXp(100);
    updateDockLabels();
    triggerSlowMoWave();
    setPetMood('⚡', 'Cross Laser Blast!');
    speakCommentary('Nuclear Row Blaster! Poori cross line saaf!');
  }

  // --- 9. CHRONO TIME-FREEZE (10s) ---
  function triggerTimeFreeze() {
    if (HiTechState.freezeCount <= 0) {
      alert('Chrono Freeze khatam ho gaya hai!');
      return;
    }
    HiTechState.freezeCount--;
    HiTechState.timeFrozen = true;
    updateDockLabels();
    const board = getBoardElement();
    if (board) board.classList.add('chrono-freeze-active');
    setPetMood('❄️', 'Time Frozen (10s)');
    speakCommentary('Chrono Freeze! 10 second ke liye samay ruk gaya hai!');
    setTimeout(() => {
      HiTechState.timeFrozen = false;
      if (board) board.classList.remove('chrono-freeze-active');
      setPetMood('🤖', 'Ready!');
    }, 10000);
  }

  // --- 10. CUSTOM BLOCK FORGE (SPAWN 1x1 SAVER BLOCK) ---
  function triggerBlockForge() {
    if (HiTechState.forgeCount <= 0) {
      alert('Block Forge charges khatam ho gaye hain!');
      return;
    }
    if (Array.isArray(window.pieces) && window.pieces.length > 0) {
      window.pieces[0] = [[1]]; // Replace first slot with 1x1 single saver dot
      if (typeof window.renderPieces === 'function') window.renderPieces();
      if (typeof window.drawPieces === 'function') window.drawPieces();
    }
    HiTechState.forgeCount--;
    updateDockLabels();
    setPetMood('🛠️', '1x1 Saver Forged!');
    speakCommentary('Block Forge se 1x1 saver block ban gaya hai!');
  }

  // --- 11. SLOW-MOTION & FEVER 2X OVERDRIVE ---
  function triggerSlowMoWave() {
    const wave = document.createElement('div');
    wave.className = 'ht-slowmo-flash';
    document.body.appendChild(wave);
    setTimeout(() => wave.remove(), 750);
  }

  function activateFeverOverdrive() {
    if (HiTechState.feverActive) return;
    HiTechState.feverActive = true;
    const board = getBoardElement();
    if (board) board.classList.add('fever-overdrive-active');
    setPetMood('🔥', '2X FEVER MODE!');
    speakCommentary('Fever Overdrive! Ab har score double milega!');
    setTimeout(() => {
      HiTechState.feverActive = false;
      HiTechState.feverStreak = 0;
      if (board) board.classList.remove('fever-overdrive-active');
      setPetMood('🤖', 'Ready!');
    }, 15000);
  }

  // --- 12. AI BOSS RUSH MODE ---
  function toggleBossMode() {
    HiTechState.bossActive = !HiTechState.bossActive;
    const hud = document.getElementById('boss-hud');
    if (HiTechState.bossActive) {
      HiTechState.bossHp = 100;
      hud.style.display = 'block';
      updateBossHud();
      setPetMood('👾', 'Boss Battle!');
      speakCommentary('Warning! AI Boss Battle shuru ho gayi hai!');
    } else {
      hud.style.display = 'none';
      setPetMood('🤖', 'Ready!');
    }
  }

  function updateBossHud() {
    const fill = document.getElementById('boss-bar-fill');
    const txt = document.getElementById('boss-hp-text');
    if (fill) fill.style.width = `${Math.max(0, HiTechState.bossHp)}%`;
    if (txt) txt.textContent = `${Math.max(0, HiTechState.bossHp)} / 100 HP`;
  }

  // --- 13. SKIN LAB CYCLER ---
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

  // --- 14. WHATSAPP GHOST CHALLENGE & VICTORY CARD ---
  function shareWhatsAppChallenge() {
    const scoreEl = document.querySelector('#score, .score-val, [id*="score"]');
    const currentScore = scoreEl ? scoreEl.textContent.replace(/\D/g, '') || '1070' : '1070';
    const baseUrl = window.location.origin + window.location.pathname;
    const challengeUrl = `${baseUrl}?seed=${HiTechState.seed}&ghost=${encodeURIComponent(currentScore)}`;
    const rank = getCurrentRank().name;
    const msg = `🔥 *Block Blast 10x10 Supreme Challenge!*\nRank: *${rank}* | Score: *${currentScore}*\nKya tum mere Ghost Score ko hara sakte ho? 👇\n${challengeUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank');
  }

  function downloadVictoryCard() {
    const scoreEl = document.querySelector('#score, .score-val, [id*="score"]');
    const currentScore = scoreEl ? scoreEl.textContent.replace(/\D/g, '') || '1070' : '1070';
    const rank = getCurrentRank().name.toUpperCase();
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
    ctx.fillText('BLOCK BLAST 10x10 • ULTRA EDITION', 48, 75);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 76px sans-serif';
    ctx.fillText(`SCORE: ${currentScore}`, 48, 185);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`🏆 RPG RANK: ${rank} (${HiTechState.xp} XP)`, 48, 255);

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
  function updateUltraBar() {
    const rankEl = document.getElementById('ht-rank-badge');
    if (!rankEl) return;
    const r = getCurrentRank();
    rankEl.textContent = `🏅 ${r.name} • ${HiTechState.xp} XP`;
    rankEl.style.color = r.color;
  }

  function updateDockLabels() {
    const hintBtn = document.getElementById('ht-hint-btn');
    const magBtn = document.getElementById('ht-mag-btn');
    const blastBtn = document.getElementById('ht-blast-btn');
    const freezeBtn = document.getElementById('ht-freeze-btn');
    const forgeBtn = document.getElementById('ht-forge-btn');
    const djBtn = document.getElementById('ht-dj-btn');
    const skinBtn = document.getElementById('ht-skin-btn');
    const voiceBtn = document.getElementById('ht-voice-btn');
    const skinObj = SKINS.find(s => s.id === HiTechState.skin) || SKINS[0];
    const djLabels = ['🎵 DJ Off', '🎵 Cyber DJ', '🎵 Retro DJ'];

    if (hintBtn) hintBtn.innerHTML = `🔦 Hint (${HiTechState.hintCount})`;
    if (magBtn) magBtn.innerHTML = `🧲 Magnet (${HiTechState.magnetCount})`;
    if (blastBtn) blastBtn.innerHTML = `⚡ Blaster (${HiTechState.blasterCount})`;
    if (freezeBtn) freezeBtn.innerHTML = `⏳ Freeze (${HiTechState.freezeCount})`;
    if (forgeBtn) forgeBtn.innerHTML = `🛠️ Forge (${HiTechState.forgeCount})`;
    if (djBtn) djBtn.innerHTML = djLabels[HiTechState.djMode];
    if (skinBtn) skinBtn.innerHTML = `🎨 ${skinObj.name}`;
    if (voiceBtn) voiceBtn.innerHTML = HiTechState.voiceEnabled ? '🎙️ Voice' : '🔇 Muted';
  }

  function mountHiTechUI() {
    if (document.getElementById('hitech-dock')) return;

    const ghostBanner = document.createElement('div');
    ghostBanner.id = 'ghost-banner';
    if (HiTechState.ghostScore > 0) {
      ghostBanner.style.display = 'block';
      ghostBanner.textContent = `👻 Ghost Target Score: ${HiTechState.ghostScore}`;
    }

    const ultraBar = document.createElement('div');
    ultraBar.id = 'hitech-ultra-bar';
    ultraBar.innerHTML = `
      <div id="ht-pet-box">
        <span id="ht-pet-avatar">🤖</span>
        <span id="ht-pet-status">AI Ready</span>
        <div id="ht-eq-bars"><div class="ht-eq-bar"></div><div class="ht-eq-bar"></div><div class="ht-eq-bar"></div></div>
      </div>
      <span id="ht-rank-badge">🏅 Rookie • 0 XP</span>
    `;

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
      <button type="button" id="ht-hint-btn" class="ht-btn ht-btn-glow">🔦 Hint (3)</button>
      <button type="button" id="ht-mag-btn" class="ht-btn">🧲 Magnet (2)</button>
      <button type="button" id="ht-blast-btn" class="ht-btn" style="border-color:#f97316 !important;color:#fdba74 !important;">⚡ Blaster (2)</button>
      <button type="button" id="ht-freeze-btn" class="ht-btn" style="border-color:#38bdf8 !important;color:#bae6fd !important;">⏳ Freeze (2)</button>
      <button type="button" id="ht-forge-btn" class="ht-btn" style="border-color:#a855f7 !important;color:#e9d5ff !important;">🛠️ Forge (2)</button>
      <button type="button" id="ht-boss-btn" class="ht-btn">👾 Boss Mode</button>
      <button type="button" id="ht-dj-btn" class="ht-btn">🎵 DJ Off</button>
      <button type="button" id="ht-skin-btn" class="ht-btn">🎨 Neon Cyber</button>
      <button type="button" id="ht-voice-btn" class="ht-btn">🎙️ Voice</button>
      <button type="button" id="ht-wa-btn" class="ht-btn" style="border-color:#22c55e !important;color:#86efac !important;">📲 Challenge</button>
      <button type="button" id="ht-card-btn" class="ht-btn" style="border-color:#facc15 !important;color:#fde047 !important;">🏆 Victory Card</button>
    `;

    const target = getBoardElement() || document.body;
    target.parentNode.insertBefore(ghostBanner, target);
    target.parentNode.insertBefore(ultraBar, target);
    target.parentNode.insertBefore(bossHud, target);
    target.parentNode.insertBefore(dock, target);

    document.getElementById('ht-hint-btn').onclick = triggerAIHint;
    document.getElementById('ht-mag-btn').onclick = triggerMagnetPower;
    document.getElementById('ht-blast-btn').onclick = triggerRowBlaster;
    document.getElementById('ht-freeze-btn').onclick = triggerTimeFreeze;
    document.getElementById('ht-forge-btn').onclick = triggerBlockForge;
    document.getElementById('ht-boss-btn').onclick = toggleBossMode;
    document.getElementById('ht-dj-btn').onclick = toggleDJStudio;
    document.getElementById('ht-skin-btn').onclick = cycleBlockSkin;
    document.getElementById('ht-voice-btn').onclick = () => {
      HiTechState.voiceEnabled = !HiTechState.voiceEnabled;
      updateDockLabels();
    };
    document.getElementById('ht-wa-btn').onclick = shareWhatsAppChallenge;
    document.getElementById('ht-card-btn').onclick = downloadVictoryCard;

    const savedSkin = SKINS.find(s => s.id === HiTechState.skin);
    if (savedSkin && target) target.style.filter = savedSkin.filter;
    updateUltraBar();
    updateDockLabels();
    initParallaxTilt();
    setInterval(evaluateDangerRadar, 1200);
  }

  window.HiTechEngine = {
    isTimeFrozen: () => HiTechState.timeFrozen,
    getScoreMultiplier: () => (HiTechState.feverActive ? 2 : 1),
    onLinesCleared: function (linesCount) {
      if (linesCount > 0) {
        addXp(linesCount * 60);
        HiTechState.feverStreak++;
        setPetMood('🥳', `Combo x${linesCount}!`);
        if (HiTechState.feverStreak >= 3) activateFeverOverdrive();
      } else {
        HiTechState.feverStreak = 0;
      }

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
          addXp(300);
          speakCommentary('Boss Defeated! Aap jeet gaye!');
          alert('🎉 AI Cyber Boss Defeated! +300 RPG XP!');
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

