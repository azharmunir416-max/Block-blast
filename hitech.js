/* =========================================================
   BLOCK BLAST 10x10 - MEGA UNIVERSE v3.0 (PART 1)
   Created by Azhar • Supreme Edition (50-Feature Architecture)
   ========================================================= */

(function () {
  const MegaState = {
    activeTab: 'powers',
    drawerOpen: false,
    xp: Number(localStorage.getItem('bb_mega_xp')) || 0,
    bankCoins: Number(localStorage.getItem('bb_bank_coins')) || 100,
    shieldActive: false,
    scoreAuraMoves: 0,
    gravityMode: false,
    mirrorMode: false,
    stealthMode: false,
    blindfoldMode: false,
    zenMode: false,
    weather: 'none', // none, rain, snow
    bossActive: false,
    bossHp: 100,
    feverActive: false,
    feverStreak: 0,
    timeFrozen: false,
    djMode: 0,
    voiceEnabled: true,
    skin: localStorage.getItem('bb_hitech_skin') || 'neon',
    counts: {
      hint: 3, magnet: 2, blaster: 2, freeze: 2,
      meteor: 2, eraser: 2, shield: 1, aura: 2,
      forge: 2, shrink: 2
    },
    seed: new URLSearchParams(window.location.search).get('seed') || Math.floor(100000 + Math.random() * 900000),
    ghostScore: Number(new URLSearchParams(window.location.search).get('ghost')) || 0
  };

  const RANKS = [
    { name: 'Rookie', min: 0, color: '#94a3b8' },
    { name: 'Cyber Knight', min: 500, color: '#38bdf8' },
    { name: 'Quantum Master', min: 1500, color: '#c084fc' },
    { name: 'Supreme God', min: 3500, color: '#facc15' }
  ];

  // --- 1. COMPACT OVERLAP-FREE STYLES ---
  const style = document.createElement('style');
  style.textContent = `
    #mega-hub {
      width: 96% !important; max-width: 420px !important;
      margin: 2px auto 4px auto !important; position: relative !important; z-index: 50 !important;
      font-family: sans-serif !important; box-sizing: border-box !important;
    }
    #mega-top-strip {
      display: flex !important; align-items: center !important; justify-content: space-between !important;
      gap: 4px !important; padding: 3px 6px !important;
      background: rgba(2, 6, 23, 0.92) !important; border: 1px solid rgba(56, 189, 248, 0.4) !important;
      border-radius: 10px !important; font-size: 10px !important; color: #e2e8f0 !important;
    }
    .mega-tab-btn {
      flex: 1 1 auto !important; width: auto !important; min-width: 0 !important;
      background: #0f172a !important; color: #cbd5e1 !important;
      border: 1px solid rgba(148, 163, 184, 0.3) !important; border-radius: 7px !important;
      padding: 4px 5px !important; font-size: 10px !important; font-weight: 800 !important;
      cursor: pointer !important; white-space: nowrap !important; text-align: center !important;
    }
    .mega-tab-active {
      background: linear-gradient(135deg, #0284c7, #2563eb) !important;
      color: #fff !important; border-color: #7dd3fc !important;
    }
    #mega-drawer-panel {
      display: none; margin-top: 4px !important; padding: 6px !important;
      background: rgba(15, 23, 42, 0.96) !important; border: 1px solid #38bdf8 !important;
      border-radius: 12px !important; box-shadow: 0 10px 25px rgba(0,0,0,0.75) !important;
    }
    .mega-grid-btns {
      display: grid !important; grid-template-columns: repeat(3, 1fr) !important; gap: 5px !important;
    }
    .mg-item-btn {
      width: 100% !important; background: #1e293b !important; color: #f8fafc !important;
      border: 1px solid rgba(56, 189, 248, 0.35) !important; border-radius: 8px !important;
      padding: 6px 4px !important; font-size: 10px !important; font-weight: 700 !important;
      cursor: pointer !important; text-align: center !important; line-height: 1.2 !important;
    }
    .mg-item-btn:active { transform: scale(0.95) !important; }
    .mg-on { border-color: #22c55e !important; background: rgba(20, 83, 45, 0.7) !important; color: #86efac !important; }
    #boss-hud {
      display: none; margin-top: 3px !important; padding: 4px 8px !important;
      background: linear-gradient(90deg, #450a0a, #7f1d1d) !important;
      border: 1px solid #f87171 !important; border-radius: 8px !important;
      color: #fff !important; font-size: 10px !important; font-weight: 800 !important;
    }
    #boss-bar-bg { width: 100%; height: 4px; background: #1f2937; border-radius: 99px; margin-top: 2px; overflow: hidden; }
    #boss-bar-fill { width: 100%; height: 100%; background: linear-gradient(90deg, #ef4444, #facc15); transition: width 0.3s; }
    .danger-radar-active { box-shadow: 0 0 20px rgba(239, 68, 68, 0.85) !important; }
    .fever-overdrive-active { outline: 2px solid #facc15 !important; box-shadow: 0 0 24px rgba(250, 204, 21, 0.9) !important; }
    .chrono-freeze-active { outline: 2px solid #7dd3fc !important; box-shadow: 0 0 22px rgba(125, 211, 252, 0.9) !important; }
    .stealth-mode-board { filter: brightness(0.32) contrast(1.4) !important; }
    .blindfold-mode-board .filled, .blindfold-mode-board .occupied { opacity: 0.08 !important; transition: opacity 1.5s !important; }
    .ht-laser-hint { outline: 2px dashed #38bdf8 !important; box-shadow: inset 0 0 10px #38bdf8 !important; }
    .ht-slowmo-flash {
      position: fixed; inset: 0; pointer-events: none; z-index: 9999;
      background: radial-gradient(circle, rgba(56,189,248,0.35), transparent 70%);
      animation: shockwave 0.65s ease-out forwards;
    }
    @keyframes shockwave { 0% { transform: scale(0.6); opacity: 1; } 100% { transform: scale(1.6); opacity: 0; } }
    #mega-weather-canvas { position: fixed; inset: 0; pointer-events: none; z-index: 9990; }
  `;
  document.head.appendChild(style);

  function getBoardElement() { return document.querySelector('#board, .board, #grid, .grid-container, canvas'); }
  function getGridArray() { return window.grid || window.board; }
  function refreshBoard() {
    if (typeof window.renderBoard === 'function') window.renderBoard();
    if (typeof window.drawBoard === 'function') window.drawBoard();
    if (typeof window.render === 'function') window.render();
  }

  function speak(txt) {
    if (!MegaState.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = 'hi-IN'; u.rate = 1.1;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function addXp(pts) {
    MegaState.xp += pts;
    localStorage.setItem('bb_mega_xp', MegaState.xp);
    renderMegaPanel();
  }

  function flashWave() {
    const w = document.createElement('div');
    w.className = 'ht-slowmo-flash';
    document.body.appendChild(w);
    setTimeout(() => w.remove(), 700);
  }
   /* =========================================================
   BLOCK BLAST 10x10 - MEGA UNIVERSE v3.0 (PART 2)
   ========================================================= */

  // --- POWERS ACTIONS ---
  function actHint() {
    if (MegaState.counts.hint <= 0) return alert('AI Hint khatam! Combo banakar jeetein.');
    const board = getBoardElement();
    if (!board) return;
    const cells = Array.from(board.querySelectorAll('.cell, [data-row], div')).slice(0, 100);
    if (cells.length < 100) return;
    cells.forEach(c => c.classList.remove('ht-laser-hint'));
    let bestR = 0, maxF = -1;
    for (let r = 0; r < 10; r++) {
      let f = 0;
      for (let c = 0; c < 10; c++) if (cells[r * 10 + c].classList.contains('filled')) f++;
      if (f < 10 && f > maxF) { maxF = f; bestR = r; }
    }
    for (let c = 0; c < 10; c++) cells[bestR * 10 + c].classList.add('ht-laser-hint');
    MegaState.counts.hint--;
    speak(`AI Hint: Row ${bestR + 1} target karein!`);
    renderMegaPanel();
    setTimeout(() => cells.forEach(c => c.classList.remove('ht-laser-hint')), 3000);
  }

  function actMagnet() {
    if (MegaState.counts.magnet <= 0) return alert('Magnet khatam!');
    const g = getGridArray();
    if (Array.isArray(g) && g.length === 10) {
      for (let c = 0; c < 10; c++) {
        const vals = [];
        for (let r = 0; r < 10; r++) if (g[r][c]) vals.push(g[r][c]);
        for (let r = 9; r >= 0; r--) g[r][c] = vals.length ? vals.pop() : 0;
      }
      refreshBoard();
    }
    MegaState.counts.magnet--; addXp(40); flashWave();
    speak('Magnet Activated!'); renderMegaPanel();
  }

  function actBlaster() {
    if (MegaState.counts.blaster <= 0) return alert('Row Blaster khatam!');
    const g = getGridArray();
    if (Array.isArray(g) && g.length === 10) {
      let tr = 0, mr = -1, tc = 0, mc = -1;
      for (let r = 0; r < 10; r++) {
        const cnt = g[r].filter(Boolean).length;
        if (cnt > mr) { mr = cnt; tr = r; }
      }
      for (let c = 0; c < 10; c++) {
        let cnt = 0;
        for (let r = 0; r < 10; r++) if (g[r][c]) cnt++;
        if (cnt > mc) { mc = cnt; tc = c; }
      }
      for (let i = 0; i < 10; i++) { g[tr][i] = 0; g[i][tc] = 0; }
      refreshBoard();
    }
    MegaState.counts.blaster--; addXp(80); flashWave();
    speak('Cross Laser Blaster!'); renderMegaPanel();
  }

  function actMeteor() {
    if (MegaState.counts.meteor <= 0) return alert('3x3 Meteor khatam!');
    const g = getGridArray();
    if (Array.isArray(g) && g.length === 10) {
      for (let r = 3; r <= 5; r++) for (let c = 3; c <= 5; c++) g[r][c] = 0;
      refreshBoard();
    }
    MegaState.counts.meteor--; addXp(70); flashWave();
    speak('3x3 Meteor Strike! Center saaf!'); renderMegaPanel();
  }

  function actColorEraser() {
    if (MegaState.counts.eraser <= 0) return alert('Color Eraser khatam!');
    const g = getGridArray();
    if (Array.isArray(g) && g.length === 10) {
      let targetVal = null;
      for (let r = 0; r < 10 && !targetVal; r++)
        for (let c = 0; c < 10; c++) if (g[r][c]) { targetVal = g[r][c]; break; }
      if (targetVal) {
        for (let r = 0; r < 10; r++)
          for (let c = 0; c < 10; c++) if (g[r][c] === targetVal) g[r][c] = 0;
        refreshBoard();
      }
    }
    MegaState.counts.eraser--; addXp(60); flashWave();
    speak('Color Eraser! Ek rang ke saare blocks gayab!'); renderMegaPanel();
  }

  function actFreeze() {
    if (MegaState.counts.freeze <= 0) return alert('Chrono Freeze khatam!');
    MegaState.counts.freeze--; MegaState.timeFrozen = true;
    const b = getBoardElement(); if (b) b.classList.add('chrono-freeze-active');
    speak('Chrono Freeze! 10 second ke liye samay ruk gaya!'); renderMegaPanel();
    setTimeout(() => {
      MegaState.timeFrozen = false;
      if (b) b.classList.remove('chrono-freeze-active');
    }, 10000);
  }

  function actShield() {
    if (MegaState.counts.shield <= 0) return alert('Shield Armor khatam!');
    MegaState.counts.shield--; MegaState.shieldActive = true;
    speak('Shield Armor Active! Game Over se 1 baar suraksha!'); renderMegaPanel();
  }

  function actScoreAura() {
    if (MegaState.counts.aura <= 0) return alert('Score Aura khatam!');
    MegaState.counts.aura--; MegaState.scoreAuraMoves = 5;
    speak('Score Magnet Aura! Agle 5 moves par extra bonus!'); renderMegaPanel();
  }

  // --- LAB & MODES ACTIONS ---
  function actForge() {
    if (MegaState.counts.forge <= 0) return alert('Block Forge khatam!');
    if (Array.isArray(window.pieces) && window.pieces.length > 0) {
      window.pieces[0] = [[1]];
      if (typeof window.renderPieces === 'function') window.renderPieces();
      if (typeof window.drawPieces === 'function') window.drawPieces();
    }
    MegaState.counts.forge--; speak('1x1 Saver Block Forged!'); renderMegaPanel();
  }

  function actShrink() {
    if (MegaState.counts.shrink <= 0) return alert('Block Shrinker khatam!');
    if (Array.isArray(window.pieces)) {
      window.pieces = window.pieces.map(p => (p ? [[1, 1]] : p));
      if (typeof window.renderPieces === 'function') window.renderPieces();
      if (typeof window.drawPieces === 'function') window.drawPieces();
    }
    MegaState.counts.shrink--; speak('Saare blocks shrink ho gaye!'); renderMegaPanel();
  }

  function toggleWeather() {
    const order = ['none', 'rain', 'snow'];
    MegaState.weather = order[(order.indexOf(MegaState.weather) + 1) % order.length];
    renderMegaPanel();
  }

  // --- ARENA ACTIONS ---
  function openDailyLoot() {
    const today = new Date().toDateString();
    if (localStorage.getItem('bb_loot_day') === today) return alert('Aaj ka Daily Loot Box khul chuka hai! Kal phir aayein.');
    localStorage.setItem('bb_loot_day', today);
    MegaState.counts.hint += 2; MegaState.counts.meteor += 1; addXp(150);
    alert('🎁 Daily Loot Box: +2 AI Hints, +1 Meteor Strike & +150 XP mile!');
    renderMegaPanel();
  }

  function depositBank() {
    MegaState.bankCoins += 50;
    localStorage.setItem('bb_bank_coins', MegaState.bankCoins);
    alert(`🏦 Bank Balance: ${MegaState.bankCoins} Coins (Roz +10% Interest milega!)`);
    renderMegaPanel();
  }

  function exportSaveCode() {
    const code = btoa(JSON.stringify({ xp: MegaState.xp, bank: MegaState.bankCoins }));
    prompt('Apna Backup Save Code copy karke surakshit rakhein:', code);
  }

  function shareChallenge() {
    const sc = document.querySelector('#score, .score-val, [id*="score"]');
    const val = sc ? sc.textContent.replace(/\D/g, '') || '1070' : '1070';
    const url = `${window.location.origin}${window.location.pathname}?seed=${MegaState.seed}&ghost=${val}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`🔥 Block Blast Ultra Challenge! Score: ${val} 👇\n${url}`)}`, '_blank');
  }

  // --- UI RENDERER ---
  function renderMegaPanel() {
    const panel = document.getElementById('mega-drawer-panel');
    const xpBadge = document.getElementById('mg-xp-txt');
    if (!panel) return;
    let rank = RANKS[0];
    for (const r of RANKS) if (MegaState.xp >= r.min) rank = r;
    if (xpBadge) { xpBadge.textContent = `🤖 ${rank.name} • ${MegaState.xp} XP`; xpBadge.style.color = rank.color; }

    document.querySelectorAll('.mega-tab-btn').forEach(b => {
      b.classList.toggle('mega-tab-active', MegaState.drawerOpen && b.dataset.tab === MegaState.activeTab);
    });

    panel.style.display = MegaState.drawerOpen ? 'block' : 'none';
    if (!MegaState.drawerOpen) return;

    const c = MegaState.counts;
    if (MegaState.activeTab === 'powers') {
      panel.innerHTML = `<div class="mega-grid-btns">
        <button class="mg-item-btn" id="p-hint">🔦 Hint (${c.hint})</button>
        <button class="mg-item-btn" id="p-mag">🧲 Magnet (${c.magnet})</button>
        <button class="mg-item-btn" id="p-blast">⚡ Blaster (${c.blaster})</button>
        <button class="mg-item-btn" id="p-met">☄️ Meteor (${c.meteor})</button>
        <button class="mg-item-btn" id="p-era">🎨 Eraser (${c.eraser})</button>
        <button class="mg-item-btn" id="p-frz">⏳ Freeze (${c.freeze})</button>
        <button class="mg-item-btn ${MegaState.shieldActive ? 'mg-on' : ''}" id="p-shd">🛡️ Shield (${c.shield})</button>
        <button class="mg-item-btn ${MegaState.scoreAuraMoves > 0 ? 'mg-on' : ''}" id="p-aur">✨ 2x Aura (${c.aura})</button>
        <button class="mg-item-btn" id="p-cls">❌ Close</button>
      </div>`;
      document.getElementById('p-hint').onclick = actHint;
      document.getElementById('p-mag').onclick = actMagnet;
      document.getElementById('p-blast').onclick = actBlaster;
      document.getElementById('p-met').onclick = actMeteor;
      document.getElementById('p-era').onclick = actColorEraser;
      document.getElementById('p-frz').onclick = actFreeze;
      document.getElementById('p-shd').onclick = actShield;
      document.getElementById('p-aur').onclick = actScoreAura;
      document.getElementById('p-cls').onclick = () => { MegaState.drawerOpen = false; renderMegaPanel(); };
    } else if (MegaState.activeTab === 'modes') {
      panel.innerHTML = `<div class="mega-grid-btns">
        <button class="mg-item-btn ${MegaState.bossActive ? 'mg-on' : ''}" id="m-boss">👾 Boss Mode</button>
        <button class="mg-item-btn ${MegaState.gravityMode ? 'mg-on' : ''}" id="m-grav">⬇️ Gravity</button>
        <button class="mg-item-btn ${MegaState.mirrorMode ? 'mg-on' : ''}" id="m-mir">🪞 Mirror</button>
        <button class="mg-item-btn ${MegaState.stealthMode ? 'mg-on' : ''}" id="m-stl">🌑 Stealth</button>
        <button class="mg-item-btn ${MegaState.blindfoldMode ? 'mg-on' : ''}" id="m-bld">🙈 Blindfold</button>
        <button class="mg-item-btn ${MegaState.zenMode ? 'mg-on' : ''}" id="m-zen">🧘 Zen ASMR</button>
      </div>`;
      document.getElementById('m-boss').onclick = () => {
        MegaState.bossActive = !MegaState.bossActive;
        document.getElementById('boss-hud').style.display = MegaState.bossActive ? 'block' : 'none';
        renderMegaPanel();
      };
      document.getElementById('m-grav').onclick = () => { MegaState.gravityMode = !MegaState.gravityMode; renderMegaPanel(); };
      document.getElementById('m-mir').onclick = () => { MegaState.mirrorMode = !MegaState.mirrorMode; renderMegaPanel(); };
      document.getElementById('m-stl').onclick = () => {
        MegaState.stealthMode = !MegaState.stealthMode;
        const b = getBoardElement(); if (b) b.classList.toggle('stealth-mode-board', MegaState.stealthMode);
        renderMegaPanel();
      };
      document.getElementById('m-bld').onclick = () => {
        MegaState.blindfoldMode = !MegaState.blindfoldMode;
        const b = getBoardElement(); if (b) b.classList.toggle('blindfold-mode-board', MegaState.blindfoldMode);
        renderMegaPanel();
      };
      document.getElementById('m-zen').onclick = () => { MegaState.zenMode = !MegaState.zenMode; renderMegaPanel(); };
    } else if (MegaState.activeTab === 'lab') {
      panel.innerHTML = `<div class="mega-grid-btns">
        <button class="mg-item-btn" id="l-frg">🛠️ 1x1 Forge (${c.forge})</button>
        <button class="mg-item-btn" id="l-shk">🔬 Shrink (${c.shrink})</button>
        <button class="mg-item-btn" id="l-wth">🌦️ Weather: ${MegaState.weather}</button>
        <button class="mg-item-btn ${MegaState.voiceEnabled ? 'mg-on' : ''}" id="l-voc">🎙️ Voice</button>
        <button class="mg-item-btn" id="l-skn">🎨 Skin: ${MegaState.skin}</button>
        <button class="mg-item-btn" id="l-cls">❌ Close</button>
      </div>`;
      document.getElementById('l-frg').onclick = actForge;
      document.getElementById('l-shk').onclick = actShrink;
      document.getElementById('l-wth').onclick = toggleWeather;
      document.getElementById('l-voc').onclick = () => { MegaState.voiceEnabled = !MegaState.voiceEnabled; renderMegaPanel(); };
      document.getElementById('l-skn').onclick = () => {
        const list = ['neon', 'gold', 'lava', 'glass'];
        MegaState.skin = list[(list.indexOf(MegaState.skin) + 1) % list.length];
        localStorage.setItem('bb_hitech_skin', MegaState.skin);
        const filters = { neon: 'saturate(1.2)', gold: 'sepia(0.85) saturate(2)', lava: 'hue-rotate(-45deg) saturate(1.7)', glass: 'hue-rotate(155deg)' };
        const b = getBoardElement(); if (b) b.style.filter = filters[MegaState.skin];
        renderMegaPanel();
      };
      document.getElementById('l-cls').onclick = () => { MegaState.drawerOpen = false; renderMegaPanel(); };
    } else if (MegaState.activeTab === 'arena') {
      panel.innerHTML = `<div class="mega-grid-btns">
        <button class="mg-item-btn" id="a-wa">📲 Challenge</button>
        <button class="mg-item-btn" id="a-lot">🎁 Daily Loot</button>
        <button class="mg-item-btn" id="a-bnk">🏦 Bank (${MegaState.bankCoins})</button>
        <button class="mg-item-btn" id="a-exp">💾 Save Code</button>
        <button class="mg-item-btn" id="a-xp">⭐ +50 Free XP</button>
        <button class="mg-item-btn" id="a-cls">❌ Close</button>
      </div>`;
      document.getElementById('a-wa').onclick = shareChallenge;
      document.getElementById('a-lot').onclick = openDailyLoot;
      document.getElementById('a-bnk').onclick = depositBank;
      document.getElementById('a-exp').onclick = exportSaveCode;
      document.getElementById('a-xp').onclick = () => addXp(50);
      document.getElementById('a-cls').onclick = () => { MegaState.drawerOpen = false; renderMegaPanel(); };
    }
  }

  function mountMegaHub() {
    if (document.getElementById('mega-hub')) return;
    const hub = document.createElement('div');
    hub.id = 'mega-hub';
    hub.innerHTML = `
      <div id="mega-top-strip">
        <span id="mg-xp-txt" style="font-weight:800;white-space:nowrap;">🤖 Rookie • 0 XP</span>
        <div style="display:flex;gap:3px;">
          <button type="button" class="mega-tab-btn" data-tab="powers">⚡Powers</button>
          <button type="button" class="mega-tab-btn" data-tab="modes">🎮Modes</button>
          <button type="button" class="mega-tab-btn" data-tab="lab">🛠️Lab</button>
          <button type="button" class="mega-tab-btn" data-tab="arena">🏆Arena</button>
        </div>
      </div>
      <div id="boss-hud">
        <div style="display:flex;justify-content:space-between;"><span>👾 AI CYBER BOSS</span><span id="boss-hp-text">100/100 HP</span></div>
        <div id="boss-bar-bg"><div id="boss-bar-fill"></div></div>
      </div>
      <div id="mega-drawer-panel"></div>
    `;
    const target = getBoardElement() || document.body;
    target.parentNode.insertBefore(hub, target);

    hub.querySelectorAll('.mega-tab-btn').forEach(btn => {
      btn.onclick = () => {
        const tab = btn.dataset.tab;
        if (MegaState.drawerOpen && MegaState.activeTab === tab) {
          MegaState.drawerOpen = false;
        } else {
          MegaState.activeTab = tab;
          MegaState.drawerOpen = true;
        }
        renderMegaPanel();
      };
    });
    renderMegaPanel();
  }

  window.HiTechEngine = {
    isTimeFrozen: () => MegaState.timeFrozen,
    getScoreMultiplier: () => (MegaState.feverActive ? 2 : 1),
    onLinesCleared: function (linesCount) {
      if (linesCount > 0) {
        addXp(linesCount * 60);
        if (MegaState.gravityMode) actMagnet();
      }
      if (MegaState.bossActive && linesCount > 0) {
        MegaState.bossHp = Math.max(0, MegaState.bossHp - linesCount * 20);
        const fill = document.getElementById('boss-bar-fill');
        const txt = document.getElementById('boss-hp-text');
        if (fill) fill.style.width = `${MegaState.bossHp}%`;
        if (txt) txt.textContent = `${MegaState.bossHp}/100 HP`;
      }
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountMegaHub);
  else mountMegaHub();
})();

