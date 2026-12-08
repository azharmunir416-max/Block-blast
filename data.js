function openModal(id){document.getElementById(id).style.display='flex';}
function closeModal(id){document.getElementById(id).style.display='none';}
function addCoins(n){
  coins+=n;localStorage.setItem('bb_coins',coins);
  document.getElementById('coinsTxt').textContent=coins;document.getElementById('shopCoins').textContent=coins;
}
function checkStreak(){
  const today=new Date().toDateString(),last=localStorage.getItem('bb_lastDay');
  let st=+localStorage.getItem('bb_streak')||0;
  if(last!==today){
    const yest=new Date(Date.now()-86400000).toDateString();st=(last===yest)?st+1:1;
    localStorage.setItem('bb_lastDay',today);localStorage.setItem('bb_streak',st);
    if(st>1){addCoins(st*10);setTimeout(()=>showCombo(`🔥 ${st} DAY STREAK!<br>+${st*10} 🪙`,'#fbbf24'),600);}
  }
  document.getElementById('streakTxt').textContent=`🔥 ${st}d Streak`;
}
function applyTheme(idx){
  const t=THEMES[idx],r=document.documentElement.style;
  r.setProperty('--bg1',t.bg1);r.setProperty('--bg2',t.bg2);r.setProperty('--card',t.card);
  r.setProperty('--board',t.board);r.setProperty('--cell',t.cell);r.setProperty('--accent',t.accent);r.setProperty('--gold',t.gold);C=t.colors;
}
function nextTheme(){
  thIdx=(thIdx+1)%THEMES.length;localStorage.setItem('bb_theme',thIdx);applyTheme(thIdx);
  tone(620,'sine',0.07);vib(15);showCombo(`THEME:<br>${THEMES[thIdx].name}`,THEMES[thIdx].accent);
}
function vib(ms){if(vibOn&&navigator.vibrate)try{navigator.vibrate(ms);}catch(e){}}
function tone(freq,type='sine',dur=0.09,delay=0,vol=0.14){
  if(muted)return;
  try{
    if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(freq,ac.currentTime+delay);
    gn.gain.setValueAtTime(vol,ac.currentTime+delay);gn.gain.exponentialRampToValueAtTime(0.001,ac.currentTime+delay+dur);
    o.connect(gn);gn.connect(ac.destination);o.start(ac.currentTime+delay);o.stop(ac.currentTime+delay+dur);
  }catch(e){}
}
function startMusicLoop(){
  if(musTimer)clearInterval(musTimer);if(!musOn)return;
  const notes=[261.6,329.6,392.0,493.9,392.0,329.6];let step=0;
  musTimer=setInterval(()=>{if(musOn&&!muted)tone(notes[step++%notes.length],'sine',0.45,0,0.035);},650);
}
function toggleMusic(){
  musOn=!musOn;localStorage.setItem('bb_mus',musOn?'1':'0');document.getElementById('musBtn').style.opacity=musOn?'1':'0.45';
  if(musOn){if(muted)toggleSound();startMusicLoop();showCombo('🎵 MUSIC ON','#38bdf8');}else if(musTimer)clearInterval(musTimer);
}
function toggleSound(){muted=!muted;localStorage.setItem('bb_mute',muted?'1':'0');document.getElementById('sndBtn').textContent=muted?'🔇':'🔊';if(!muted)tone(520,'sine',0.08);}
function toggleVib(){vibOn=!vibOn;localStorage.setItem('bb_vib',vibOn?'1':'0');document.getElementById('vibBtn').style.opacity=vibOn?'1':'0.45';if(vibOn)vib(25);}
function saveStats(){try{localStorage.setItem('bb_stats',JSON.stringify(stats));}catch(e){}}
function savePlayerName(){const v=document.getElementById('playerNameInp').value.trim();if(v){playerName=v;localStorage.setItem('bb_name',playerName);openBoard();}}
function recordScore(s,m){if(s<=0)return;topScores.push({name:playerName,score:s,mode:m});topScores.sort((a,b)=>b.score-a.score);topScores=topScores.slice(0,10);localStorage.setItem('bb_top',JSON.stringify(topScores));}
function openBoard(){
  document.getElementById('playerNameInp').value=playerName;
  const list=topScores.length?topScores:[{name:playerName,score:bs,mode:'Endless'}];
  document.getElementById('topScoresList').innerHTML=list.map((x,i)=>`<div class="row-item ${i===0?'unlocked':''}"><span><b>#${i+1}</b> ${x.name} <small style="color:#94a3b8">(${x.mode})</small></span><b style="color:var(--gold)">${x.score}</b></div>`).join('');
  openModal('boardModal');
}
function openStats(){
  document.getElementById('stGames').textContent=stats.games||0;document.getElementById('stBest').textContent=bs;
  document.getElementById('stLines').textContent=stats.lines||0;document.getElementById('stCombo').textContent=(stats.maxCombo||0)+'x';
  const badges=[{t:'🥉 Rookie (500+ Score)',ok:bs>=500},{t:'🥈 Pro (2,500+ Score)',ok:bs>=2500},{t:'🔥 Combo Master (3x+)',ok:(stats.maxCombo||0)>=3},{t:'💎 Gem Hunter (Win Daily)',ok:(stats.dailyWins||0)>=1},{t:'🪙 Tycoon (300+ Coins)',ok:coins>=300}];
  document.getElementById('badgeList').innerHTML=badges.map(b=>`<div class="row-item ${b.ok?'unlocked':''}"><span>${b.t}</span><b>${b.ok?'✓':'🔒'}</b></div>`).join('');
  openModal('statsModal');
}
applyTheme(thIdx);addCoins(0);checkStreak();
