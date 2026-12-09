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
