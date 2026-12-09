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
