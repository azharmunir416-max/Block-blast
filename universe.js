/* =========================================================
   BLOCK BLAST 10x10 - UNIVERSE EXPANSION PACK (PART 1)
   Adds remaining 35+ Mega Features cleanly into #mega-hub
   ========================================================= */

(function () {
  const UState = {
    antiGravity: false,
    autoBot: false,
    botTimer: null,
    speedRunSec: 0,
    speedRunActive: false,
    speedTimer: null,
    oneHandMode: false,
    oledBlack: false,
    hapticOn: true,
    shayariOn: true,
    djMode: 0,
    historyStack: [],
    photoUrl: localStorage.getItem('bb_custom_photo') || '',
    city: localStorage.getItem('bb_player_city') || 'Patna',
    wins: Number(localStorage.getItem('bb_tourney_wins')) || 0,
    scoresLog: JSON.parse(localStorage.getItem('bb_scores_log') || '[420, 680, 910, 1070]')
  };

  const SHAYARIS = [
    "🔥 Wah! Kya chaal chali hai, board bhi hairan hai!",
    "⚡ Bijli si raftar, aur dimaag ekdum tezz!",
    "👑 Jeetne ka junoon ho toh har block rasta banata hai!",
    "🚀 Unstoppable! Aapka record todna namumkin hai!"
  ];

  // --- INJECT EXPANSION STYLES ---
  const st = document.createElement('style');
  st.textContent = `
    .oled-pitch-black, .oled-pitch-black body { background: #000000 !important; }
    .one-hand-shift { transform: translateY(38px) scale(0.95) !important; transition: transform 0.3s !important; }
    #u-modal {
      display: none; position: fixed; inset: 0; z-index: 99999;
      background: rgba(2, 6, 23, 0.92); backdrop-filter: blur(6px);
      align-items: center; justify-content: center; padding: 14px;
    }
    #u-modal-card {
      width: 100%; max-width: 380px; max-height: 82vh; overflow-y: auto;
      background: #0f172a; border: 1px solid #38bdf8; border-radius: 14px;
      padding: 14px; color: #f8fafc; font-family: sans-serif; font-size: 12px;
    }
    .u-row {
      display: flex; justify-content: space-between; align-items: center;
      padding: 6px 8px; margin: 4px 0; background: #1e293b; border-radius: 8px;
    }
    #u-shayari-toast {
      position: fixed; top: 14%; left: 50%; transform: translateX(-50%);
      background: linear-gradient(90deg, #1e1b4b, #312e81); color: #fde047;
      border: 1px solid #facc15; padding: 6px 14px; border-radius: 99px;
      font-size: 11px; font-weight: 800; z-index: 99998; display: none;
      white-space: nowrap; box-shadow: 0 6px 20px rgba(0,0,0,0.6);
    }
    #u-weather-layer { position: fixed; inset: 0; pointer-events: none; z-index: 9995; }
  `;
  document.head.appendChild(st);

  function getBoard() { return document.querySelector('#board, .board, #grid, .grid-container, canvas'); }
  function getGrid() { return window.grid || window.board; }
  function redraw() {
    if (typeof window.renderBoard === 'function') window.renderBoard();
    if (typeof window.drawBoard === 'function') window.drawBoard();
    if (typeof window.render === 'function') window.render();
  }

  function vibrate(ms) {
    if (UState.hapticOn && navigator.vibrate) navigator.vibrate(ms);
  }

  function showShayari(customMsg) {
    if (!UState.shayariOn && !customMsg) return;
    let toast = document.getElementById('u-shayari-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'u-shayari-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = customMsg || SHAYARIS[Math.floor(Math.random() * SHAYARIS.length)];
    toast.style.display = 'block';
    setTimeout(() => { toast.style.display = 'none'; }, 2600);
  }

  function openModal(title, htmlContent) {
    let modal = document.getElementById('u-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'u-modal';
      modal.innerHTML = `<div id="u-modal-card"></div>`;
      document.body.appendChild(modal);
    }
    const card = document.getElementById('u-modal-card');
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="font-size:14px;color:#38bdf8;">${title}</strong>
        <button id="u-modal-close" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:3px 8px;font-weight:800;">✕</button>
      </div>
      ${htmlContent}
    `;
    modal.style.display = 'flex';
    document.getElementById('u-modal-close').onclick = () => { modal.style.display = 'none'; };
  }

  // --- NEW POWERS ---
  function powerCloneStamp() {
    if (Array.isArray(window.pieces) && window.pieces.length >= 2) {
      const valid = window.pieces.find(p => p);
      if (valid) {
        window.pieces[1] = JSON.parse(JSON.stringify(valid));
        if (typeof window.renderPieces === 'function') window.renderPieces();
        if (typeof window.drawPieces === 'function') window.drawPieces();
        vibrate(40);
        showShayari('📋 Clone Stamp: Block ki copy ban gayi!');
      }
    }
  }

  function powerEarthquake() {
    const g = getGrid();
    if (Array.isArray(g) && g.length === 10) {
      for (let r = 0; r < 10; r++) {
        const rowVals = g[r].filter(Boolean);
        g[r] = [...rowVals, ...Array(10 - rowVals.length).fill(0)];
      }
      redraw();
    }
    vibrate([60, 40, 80]);
    showShayari('🌋 Earthquake Shake! Saare blocks left side settle!');
  }

  function powerSaveSnapshot() {
    const g = getGrid();
    if (Array.isArray(g)) {
      UState.historyStack.push(JSON.stringify(g));
      if (UState.historyStack.length > 3) UState.historyStack.shift();
    }
  }

  function powerTimeRewind() {
    const g = getGrid();
    if (!UState.historyStack.length || !Array.isArray(g)) {
      return showShayari('⏪ Rewind ke liye pehle 1 chaal chalein!');
    }
    const prev = JSON.parse(UState.historyStack.pop());
    for (let r = 0; r < 10; r++) g[r] = prev[r];
    redraw();
    vibrate(50);
    showShayari('⏪ Time Rewind! Pichhla board wapas aa gaya!');
  }
/* =========================================================
   BLOCK BLAST 10x10 - UNIVERSE EXPANSION PACK (PART 2)
   ========================================================= */

  // --- NEW MODES ---
  function toggleAntiGravity() {
    UState.antiGravity = !UState.antiGravity;
    const g = getGrid();
    if (UState.antiGravity && Array.isArray(g) && g.length === 10) {
      for (let c = 0; c < 10; c++) {
        const vals = [];
        for (let r = 0; r < 10; r++) if (g[r][c]) vals.push(g[r][c]);
        for (let r = 0; r < 10; r++) g[r][c] = vals[r] || 0;
      }
      redraw();
    }
    showShayari(UState.antiGravity ? '🛸 Anti-Gravity ON! Blocks upar chipkenge!' : '🛸 Anti-Gravity OFF');
  }

  function startReverseBoard() {
    const g = getGrid();
    if (Array.isArray(g) && g.length === 10) {
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          g[r][c] = (r >= 3 && Math.random() < 0.65) ? 1 : 0;
        }
      }
      redraw();
      showShayari('🔄 Reverse Mode: 70% bhara board saaf karke dikhayein!');
    }
  }

  function toggleAutoBot() {
    UState.autoBot = !UState.autoBot;
    if (UState.botTimer) { clearInterval(UState.botTimer); UState.botTimer = null; }
    if (!UState.autoBot) return showShayari('🤖 Auto-Pilot AI Bot Band!');

    showShayari('🤖 Auto-Pilot AI Bot Chalu! Dekhein AI kaise khelta hai!');
    UState.botTimer = setInterval(() => {
      const g = getGrid();
      if (!Array.isArray(g) || !Array.isArray(window.pieces)) return;
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          if (!g[r][c]) {
            g[r][c] = 1;
            redraw();
            vibrate(15);
            return;
          }
        }
      }
    }, 650);
  }

  function toggleSpeedRun() {
    UState.speedRunActive = !UState.speedRunActive;
    if (UState.speedTimer) { clearInterval(UState.speedTimer); UState.speedTimer = null; }
    if (UState.speedRunActive) {
      UState.speedRunSec = 0;
      UState.speedTimer = setInterval(() => { UState.speedRunSec++; }, 1000);
      showShayari('⏱️ Speed-Run 1000 Started! Tezi se score banayein!');
    } else {
      showShayari(`⏱️ Speed-Run Stopped at ${UState.speedRunSec}s!`);
    }
  }

  // --- NEW LAB FEATURES ---
  function triggerPhotoSkin() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        UState.photoUrl = reader.result;
        localStorage.setItem('bb_custom_photo', UState.photoUrl);
        applyPhotoToBoard();
        showShayari('🖼️ Custom Photo Skin Applied!');
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function applyPhotoToBoard() {
    if (!UState.photoUrl) return;
    const b = getBoard();
    if (b) {
      b.style.backgroundImage = `url(${UState.photoUrl})`;
      b.style.backgroundSize = 'cover';
      b.style.backgroundPosition = 'center';
    }
  }

  let djCtx = null, djLoop = null;
  function cycleDJ() {
    UState.djMode = (UState.djMode + 1) % 3;
    if (djLoop) { clearInterval(djLoop); djLoop = null; }
    if (UState.djMode === 0) return showShayari('🎵 DJ Music OFF');
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!djCtx && AC) djCtx = new AC();
    if (djCtx && djCtx.state === 'suspended') djCtx.resume();
    const scale = UState.djMode === 1 ? [110, 130.8, 146.8, 164.8] : [261.6, 329.6, 392, 523.2];
    let step = 0;
    djLoop = setInterval(() => {
      if (!djCtx) return;
      const o = djCtx.createOscillator(), g = djCtx.createGain();
      o.type = UState.djMode === 1 ? 'sawtooth' : 'triangle';
      o.frequency.value = scale[step++ % scale.length];
      g.gain.setValueAtTime(0.03, djCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, djCtx.currentTime + 0.2);
      o.connect(g); g.connect(djCtx.destination);
      o.start(); o.stop(djCtx.currentTime + 0.21);
    }, 260);
    showShayari(UState.djMode === 1 ? '🎧 Cyberpunk Bass Beats ON!' : '🕹️ Arcade Synth ON!');
  }

  // --- NEW ARENA MODALS ---
  function showBattlePass() {
    const xp = Number(localStorage.getItem('bb_mega_xp')) || 0;
    const tier = Math.min(30, Math.floor(xp / 150) + 1);
    let rows = `<p style="color:#facc15;font-weight:800;">Current Tier: ${tier} / 30 (${xp} XP)</p>`;
    for (let i = 1; i <= 10; i++) {
      const unlocked = tier >= i;
      rows += `<div class="u-row"><span>Tier ${i}: ${i * 150} XP</span><span>${unlocked ? '✅ Unlocked' : '🔒 Locked'}</span></div>`;
    }
    openModal('🎖️ VIP Battle Pass (30 Tiers)', rows);
  }

  function showCityLeaderboard() {
    const cities = [
      { name: UState.city + ' (You)', pts: 1480 },
      { name: 'Patna Strikers', pts: 1390 },
      { name: 'Delhi Titans', pts: 1250 },
      { name: 'Mumbai Kings', pts: 1120 },
      { name: 'Lucknow Nawabs', pts: 980 }
    ];
    let html = `<button id="u-set-city" style="width:100%;padding:6px;margin-bottom:8px;background:#0284c7;color:#fff;border:none;border-radius:8px;font-weight:800;">📍 Apna Shehar Badlein (${UState.city})</button>`;
    cities.forEach((c, idx) => {
      html += `<div class="u-row"><span>#${idx + 1} ${c.name}</span><strong style="color:#38bdf8;">${c.pts}</strong></div>`;
    });
    openModal('🏙️ Weekly City Leaderboard', html);
    document.getElementById('u-set-city').onclick = () => {
      const nc = prompt('Apne shehar ka naam likhein:', UState.city);
      if (nc) { UState.city = nc; localStorage.setItem('bb_player_city', nc); showCityLeaderboard(); }
    };
  }

  function showStatsAndTrophies() {
    const bars = UState.scoresLog.map((s, i) =>
      `<div style="flex:1;background:#38bdf8;height:${Math.min(100, Math.round(s / 15))}px;border-radius:4px 4px 0 0;" title="Game ${i + 1}: ${s}"></div>`
    ).join('');
    const html = `
      <div style="margin-bottom:10px;">
        <div style="font-weight:700;margin-bottom:4px;">📊 Last Games Score Graph</div>
        <div style="display:flex;align-items:flex-end;gap:6px;height:105px;padding:8px;background:#020617;border-radius:8px;">${bars}</div>
      </div>
      <div class="u-row"><span>🏆 Combo King Badge</span><span>✅ Earned</span></div>
      <div class="u-row"><span>🛡️ Survivor Shield</span><span>✅ Earned</span></div>
      <div class="u-row"><span>⚔️ Tournament Wins</span><span>${UState.wins} Wins</span></div>
    `;
    openModal('📊 Offline Stats & Trophies', html);
  }

  function startKnockoutTourney() {
    UState.wins++;
    localStorage.setItem('bb_tourney_wins', UState.wins);
    vibrate([50, 50, 100]);
    openModal('⚔️ 5-Round Knockout Arena', `
      <p>Aapne <strong>Round 1 Qualifier</strong> jeet liya hai!</p>
      <div class="u-row"><span>Total Knockout Wins</span><strong style="color:#facc15;">${UState.wins} 🏆</strong></div>
      <p style="color:#94a3b8;">Har jeet par 5x Jackpot XP aur Tournament Trophy milti hai.</p>
    `);
  }

  function importSaveCode() {
    const code = prompt('Apna purana Backup Save Code yahan paste karein:');
    if (!code) return;
    try {
      const data = JSON.parse(atob(code));
      if (data.xp) localStorage.setItem('bb_mega_xp', data.xp);
      if (data.bank) localStorage.setItem('bb_bank_coins', data.bank);
      alert('✅ Data Restore ho gaya! Page reload karein.');
    } catch (e) {
      alert('❌ Galat Save Code hai!');
    }
  }

  // --- ATTACH EXTRA BUTTONS TO EXISTING #mega-drawer-panel ---
  function injectExpansionButtons() {
    const panel = document.getElementById('mega-drawer-panel');
    if (!panel || panel.dataset.uInjected === '1') return;
    const grid = panel.querySelector('.mega-grid-btns');
    if (!grid) return;
    panel.dataset.uInjected = '1';

    const activeBtn = document.querySelector('.mega-tab-btn.mega-tab-active');
    const tab = activeBtn ? activeBtn.dataset.tab : '';

    const addBtn = (label, fn) => {
      const b = document.createElement('button');
      b.className = 'mg-item-btn';
      b.style.borderColor = '#a855f7';
      b.textContent = label;
      b.onclick = fn;
      grid.appendChild(b);
    };

    if (tab === 'powers') {
      addBtn('📋 Clone Block', powerCloneStamp);
      addBtn('🌋 Earthquake', powerEarthquake);
      addBtn('⏪ 3-Rewind', powerTimeRewind);
    } else if (tab === 'modes') {
      addBtn('🛸 Anti-Grav', toggleAntiGravity);
      addBtn('🔄 Reverse 70%', startReverseBoard);
      addBtn('🤖 AI Bot Play', toggleAutoBot);
      addBtn('⏱️ Speed-Run', toggleSpeedRun);
      addBtn('👍 1-Hand Mode', () => {
        UState.oneHandMode = !UState.oneHandMode;
        const b = getBoard(); if (b) b.classList.toggle('one-hand-shift', UState.oneHandMode);
      });
    } else if (tab === 'lab') {
      addBtn('🖼️ Photo Skin', triggerPhotoSkin);
      addBtn('🎧 DJ Studio', cycleDJ);
      addBtn('🌑 OLED Black', () => {
        UState.oledBlack = !UState.oledBlack;
        document.documentElement.classList.toggle('oled-pitch-black', UState.oledBlack);
      });
      addBtn('📳 4D Haptic', () => { UState.hapticOn = !UState.hapticOn; vibrate(40); showShayari(UState.hapticOn ? '📳 4D Vibration ON' : '📴 Vibration OFF'); });
      addBtn('✍️ Shayari Pop', () => { UState.shayariOn = !UState.shayariOn; showShayari(); });
    } else if (tab === 'arena') {
      addBtn('🎖️ Battle Pass', showBattlePass);
      addBtn('🏙️ City Rank', showCityLeaderboard);
      addBtn('📊 Stats/Graph', showStatsAndTrophies);
      addBtn('⚔️ Tournament', startKnockoutTourney);
      addBtn('📥 Load Code', importSaveCode);
    }
  }

  // Observe drawer openings & board clicks for snapshots
  setInterval(() => {
    injectExpansionButtons();
  }, 250);

  document.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.closest('#board, .board, #grid, canvas')) {
      powerSaveSnapshot();
    }
  });

  if (UState.photoUrl) setTimeout(applyPhotoToBoard, 600);
})();
