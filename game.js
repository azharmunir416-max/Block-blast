const THEMES=[
  {name:'Midnight Ocean',bg1:'#1e293b',bg2:'#090d16',card:'rgba(30,41,59,.92)',board:'#131c31',cell:'#1e293b',accent:'#38bdf8',gold:'#fbbf24',colors:['#f43f5e','#38bdf8','#4ade80','#fbbf24','#a855f7','#fb923c']},
  {name:'Cyber Neon',bg1:'#2e1065',bg2:'#090314',card:'rgba(46,16,101,.88)',board:'#170836',cell:'#261052',accent:'#e879f9',gold:'#22d3ee',colors:['#ff2a85','#00f5d4','#fee440','#9b5de5','#00bbf9','#ff7b00']},
  {name:'Royal Emerald',bg1:'#064e3b',bg2:'#021712',card:'rgba(6,78,59,.9)',board:'#042f24',cell:'#0b4637',accent:'#34d399',gold:'#fbbf24',colors:['#fbbf24','#34d399','#f87171','#60a5fa','#c084fc','#fb923c']},
  {name:'Warm Sunset',bg1:'#4c1d24',bg2:'#14070a',card:'rgba(76,29,36,.9)',board:'#2b0f14',cell:'#421820',accent:'#fb923c',gold:'#fde047',colors:['#fb7185','#fb923c','#facc15','#38bdf8','#a78bfa','#4ade80']}
];
let thIdx=+localStorage.getItem('bb_theme')||0,C=THEMES[thIdx].colors;
const S=[[[1]],[[1,1]],[[1],[1]],[[1,1,1]],[[1],[1],[1]],[[1,1,1,1]],[[1],[1],[1],[1]],[[1,1,1,1,1]],[[1],[1],[1],[1],[1]],[[1,1],[1,1]],[[1,1,1],[1,1,1],[1,1,1]],[[1,0],[1,0],[1,1]],[[0,1],[0,1],[1,1]],[[1,1],[1,0],[1,0]],[[1,1],[0,1],[0,1]],[[1,1,1],[0,1,0]],[[0,1,0],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];

let g=Array.from({length:10},()=>Array(10).fill(0)),gems=Array.from({length:10},()=>Array(10).fill(0));
let sc=0,bs=+localStorage.getItem('bb_az')||0,pk=[0,0,0],dr=null,combo=0,lvl=1,mode='endless';
let undos=2,rots=3,bombs=2,bombMode=false,hist=null,gemsLeft=0;
let muted=localStorage.getItem('bb_mute')==='1',vibOn=localStorage.getItem('bb_vib')!=='0',musOn=localStorage.getItem('bb_mus')==='1';
let stats=JSON.parse(localStorage.getItem('bb_stats')||'{"games":0,"lines":0,"maxCombo":0,"dailyWins":0}');
let ac=null,musTimer=null,parts=[];
const bEl=document.getElementById('board'),dEl=document.getElementById('drag'),cPop=document.getElementById('combo-pop'),fx=document.getElementById('fx'),ctx=fx.getContext('2d');

function applyTheme(idx){
  const t=THEMES[idx],r=document.documentElement.style;
  r.setProperty('--bg1',t.bg1);r.setProperty('--bg2',t.bg2);r.setProperty('--card',t.card);
  r.setProperty('--board',t.board);r.setProperty('--cell',t.cell);r.setProperty('--accent',t.accent);r.setProperty('--gold',t.gold);
  C=t.colors;
}
function nextTheme(){
  thIdx=(thIdx+1)%THEMES.length;localStorage.setItem('bb_theme',thIdx);applyTheme(thIdx);
  tone(620,'sine',0.07);vib(15);showCombo(`THEME:<br>${THEMES[thIdx].name}`,THEMES[thIdx].accent);
}
applyTheme(thIdx);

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
  stopMusicLoop();if(!musOn)return;
  const notes=[261.6,329.6,392.0,493.9,392.0,329.6];let step=0;
  musTimer=setInterval(()=>{if(musOn&&!muted)tone(notes[step++%notes.length],'sine',0.45,0,0.035);},650);
}
function stopMusicLoop(){if(musTimer){clearInterval(musTimer);musTimer=null;}}
function toggleMusic(){
  musOn=!musOn;localStorage.setItem('bb_mus',musOn?'1':'0');
  document.getElementById('musBtn').style.opacity=musOn?'1':'0.45';
  if(musOn){if(muted)toggleSound();startMusicLoop();showCombo('🎵 MUSIC ON','#38bdf8');}else stopMusicLoop();
}
function toggleSound(){muted=!muted;localStorage.setItem('bb_mute',muted?'1':'0');document.getElementById('sndBtn').textContent=muted?'🔇':'🔊';if(!muted)tone(520,'sine',0.08);}
function toggleVib(){vibOn=!vibOn;localStorage.setItem('bb_vib',vibOn?'1':'0');document.getElementById('vibBtn').style.opacity=vibOn?'1':'0.45';if(vibOn)vib(25);}

document.getElementById('bs').textContent=bs;
document.getElementById('sndBtn').textContent=muted?'🔇':'🔊';
document.getElementById('vibBtn').style.opacity=vibOn?'1':'0.45';
document.getElementById('musBtn').style.opacity=musOn?'1':'0.45';
if(musOn)startMusicLoop();

for(let i=0;i<100;i++){
  let d=document.createElement('div');d.className='cell';const r=Math.floor(i/10),c=i%10;
  d.addEventListener('click',()=>{if(bombMode)detonateBomb(r,c);});bEl.appendChild(d);
}

function updatePowerUI(){
  document.getElementById('undoCnt').textContent=undos;document.getElementById('rotCnt').textContent=rots;document.getElementById('bombCnt').textContent=bombs;
  document.getElementById('undoBtn').disabled=(undos<=0||!hist);
  document.getElementById('rotBtn').disabled=(rots<=0||pk.every(x=>!x));
  const bBtn=document.getElementById('bombBtn');bBtn.disabled=(bombs<=0&&!bombMode);
  bBtn.classList.toggle('active',bombMode);bEl.classList.toggle('bomb-mode',bombMode);
}
function pushHistory(){hist={g:g.map(r=>[...r]),gems:gems.map(r=>[...r]),sc,pk:pk.map(p=>p?{s:p.s.map(r=>[...r]),c:p.c}:0),combo,lvl};updatePowerUI();}
function useUndo(){
  if(undos<=0||!hist)return;
  bombMode=false;g=hist.g.map(r=>[...r]);gems=hist.gems.map(r=>[...r]);sc=hist.sc;pk=hist.pk.map(p=>p?{s:p.s,c:p.c}:0);combo=hist.combo;lvl=hist.lvl;
  undos--;hist=null;document.getElementById('sc').textContent=sc;updateHUD(false);draw();
  for(let i=0;i<3;i++)drawSlot(i);updatePowerUI();saveState();
  [440,392].forEach((f,i)=>tone(f,'sine',0.09,i*0.06));vib(25);showCombo('↩️ UNDONE!','#38bdf8');
}
function rotatePieces(){
  if(rots<=0||pk.every(x=>!x))return;
  rots--;
  for(let i=0;i<3;i++)if(pk[i]){
    const m=pk[i].s;
    pk[i].s=m[0].map((_,c)=>m.map(r=>r[c]).reverse());
    drawSlot(i);
  }
  tone(540,'triangle',0.09);vib(20);showCombo('🔄 ROTATED!','#38bdf8');
  updatePowerUI();saveState();checkOver();
}
function toggleBomb(){
  if(bombs<=0&&!bombMode)return;
  bombMode=!bombMode;updatePowerUI();tone(bombMode?580:320,'triangle',0.08);vib(20);
  if(bombMode)showCombo('💣 TAP BOARD TO BLAST!','#f43f5e');
}
function detonateBomb(cr,cc){
  bombMode=false;bombs--;hist=null;let blasted=0;
  for(let r=Math.max(0,cr-1);r<=Math.min(9,cr+1);r++)for(let c=Math.max(0,cc-1);c<=Math.min(9,cc+1);c++){
    if(g[r][c]||gems[r][c]){boom(r,c,g[r][c]||'#22d3ee');g[r][c]=0;gems[r][c]=0;blasted++;}else boom(r,c,'#f43f5e');
  }
  const bonus=blasted*15;sc+=bonus;document.getElementById('sc').textContent=sc;
  if(sc>bs){bs=sc;document.getElementById('bs').textContent=bs;localStorage.setItem('bb_az',bs);window._newBest=true;}
  [180,140,100].forEach((f,i)=>tone(f,'sawtooth',0.16,i*0.05));vib([50,30,90]);
  showCombo(`💥 3x3 BOOM!<br>+${bonus}`,'#f43f5e');updateHUD(true);draw();updatePowerUI();saveState();checkDailyWin();checkOver();
}

function getLevelInfo(score){
  let l=1,prev=0,req=500;while(score>=req){prev=req;l++;req+=l*450;}
  return{lvl:l,prev,next:req,pct:Math.min(100,Math.round(((score-prev)/(req-prev))*100))};
}
function updateHUD(animateUp=false){
  if(mode==='daily'){
    let rem=0;for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(gems[r][c])rem++;
    gemsLeft=rem;const total=8,done=total-rem;
    document.getElementById('lvlTxt').textContent='💎 DAILY';
    document.getElementById('statusTxt').textContent=`Gems: ${done} / ${total}`;
    document.getElementById('pFill').style.width=Math.round((done/total)*100)+'%';
    return;
  }
  const info=getLevelInfo(sc);
  if(animateUp&&info.lvl>lvl){
    lvl=info.lvl;const bonus=lvl*150;sc+=bonus;undos++;rots++;bombs++;
    document.getElementById('sc').textContent=sc;updatePowerUI();
    [523,659,784,1046,1318].forEach((f,i)=>tone(f,'triangle',0.16,i*0.07));vib([40,40,80]);
    setTimeout(()=>showCombo(`🎉 LEVEL ${lvl}!<br>+${bonus} • +1 Power-ups`,'#38bdf8'),450);
  }
  const latest=getLevelInfo(sc);lvl=latest.lvl;
  document.getElementById('lvlTxt').textContent=`LEVEL ${lvl}`;
  document.getElementById('statusTxt').textContent=`${sc} / ${latest.next}`;
  document.getElementById('pFill').style.width=latest.pct+'%';
}
function setMode(m){
  if(mode===m)return;
  mode=m;
  document.getElementById('mEnd').classList.toggle('active',m==='endless');
  document.getElementById('mDay').classList.toggle('active',m==='daily');
  resetGame(true);
}
function initDailyBoard(){
  g=Array.from({length:10},()=>Array(10).fill(0));gems=Array.from({length:10},()=>Array(10).fill(0));
  const coords=[[1,1],[1,8],[2,4],[4,2],[5,7],[7,5],[8,1],[8,8]];
  coords.forEach(([r,c],i)=>{g[r][c]=C[i%C.length];gems[r][c]=1;});
}
function checkDailyWin(){
  if(mode!=='daily')return false;
  let rem=0;for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(gems[r][c])rem++;
  if(rem===0){
    stats.dailyWins=(stats.dailyWins||0)+1;saveStats();
    localStorage.removeItem('bb_state');
    [523,659,784,1046].forEach((f,i)=>tone(f,'triangle',0.2,i*0.08));vib([50,40,100]);
    document.getElementById('overTitle').textContent='💎 Daily Challenge Won!';
    document.getElementById('flvl').textContent='DAILY';document.getElementById('fsc').textContent=sc;
    document.getElementById('over').style.display='flex';
    return true;
  }
  return false;
}

function saveStats(){try{localStorage.setItem('bb_stats',JSON.stringify(stats));}catch(e){}}
function openStats(){
  document.getElementById('stGames').textContent=stats.games||0;
  document.getElementById('stBest').textContent=bs;
  document.getElementById('stLines').textContent=stats.lines||0;
  document.getElementById('stCombo').textContent=(stats.maxCombo||0)+'x';
  const badges=[
    {t:'🥉 Rookie Blaster (500+ Score)',ok:bs>=500},
    {t:'🥈 Pro Strategist (2,000+ Score)',ok:bs>=2000},
    {t:'🔥 Combo Master (3x+ Combo)',ok:(stats.maxCombo||0)>=3},
    {t:'💎 Gem Hunter (Win Daily Challenge)',ok:(stats.dailyWins||0)>=1}
  ];
  document.getElementById('badgeList').innerHTML=badges.map(b=>`<div class="bdg ${b.ok?'unlocked':''}"><span>${b.t}</span><b>${b.ok?'UNLOCKED':'LOCKED'}</b></div>`).join('');
  document.getElementById('statsModal').style.display='flex';
}

function saveState(){try{localStorage.setItem('bb_state',JSON.stringify({g,gems,sc,pk,combo,lvl,mode,undos,rots,bombs}));}catch(e){}}
function loadState(){
  try{
    const raw=localStorage.getItem('bb_state');if(!raw)return false;
    const st=JSON.parse(raw);
    if(st&&Array.isArray(st.g)&&st.g.length===10&&Array.isArray(st.pk)){
      g=st.g;gems=st.gems||Array.from({length:10},()=>Array(10).fill(0));
      sc=st.sc||0;pk=st.pk;combo=st.combo||0;lvl=st.lvl||1;mode=st.mode||'endless';
      undos=st.undos!==undefined?st.undos:2;rots=st.rots!==undefined?st.rots:3;bombs=st.bombs!==undefined?st.bombs:2;
      document.getElementById('mEnd').classList.toggle('active',mode==='endless');
      document.getElementById('mDay').classList.toggle('active',mode==='daily');
      document.getElementById('sc').textContent=sc;updateHUD(false);updatePowerUI();draw();
      for(let i=0;i<3;i++)drawSlot(i);if(pk.every(x=>!x))spawn();else checkOver();return true;
    }
  }catch(e){}
  return false;
}
function boom(r,c,col){
  const rect=bEl.getBoundingClientRect();fx.width=rect.width;fx.height=rect.height;
  const sz=rect.width/10,cx=(c+0.5)*sz,cy=(r+0.5)*sz;
  for(let i=0;i<7;i++){const ang=Math.random()*Math.PI*2,spd=2+Math.random()*5;parts.push({x:cx,y:cy,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,sz:4+Math.random()*4,col,life:1});}
}
function animFx(){
  if(parts.length){
    ctx.clearRect(0,0,fx.width,fx.height);
    parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=0.18;p.life-=0.035;ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.col;ctx.fillRect(p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz);});
    parts=parts.filter(p=>p.life>0);
  }else if(fx.width)ctx.clearRect(0,0,fx.width,fx.height);
  requestAnimationFrame(animFx);
}
animFx();
function showCombo(txt,col='#fbbf24'){
  cPop.innerHTML=txt;cPop.style.color=col;cPop.classList.remove('pop-show');void cPop.offsetWidth;cPop.classList.add('pop-show');
  bEl.classList.remove('shake');void bEl.offsetWidth;bEl.classList.add('shake');
}
function draw(pv=[],pc=''){
  const pvSet=new Set(pv.map(([r,c])=>r*10+c)),clearRows=new Set(),clearCols=new Set();
  if(pv.length){
    for(let r=0;r<10;r++){let f=1;for(let c=0;c<10;c++)if(!g[r][c]&&!pvSet.has(r*10+c)){f=0;break;}if(f)clearRows.add(r);}
    for(let c=0;c<10;c++){let f=1;for(let r=0;r<10;r++)if(!g[r][c]&&!pvSet.has(r*10+c)){f=0;break;}if(f)clearCols.add(c);}
  }
  let filled=0;
  for(let r=0;r<10;r++)for(let c=0;c<10;c++){
    let el=bEl.children[r*10+c];el.className='cell';el.style.background='';el.textContent='';
    if(g[r][c]){filled++;el.classList.add('fill');el.style.background=g[r][c];}
    if(gems[r][c]){el.classList.add('gem-cell');el.textContent='💎';}
    if(pvSet.has(r*10+c)){el.classList.add('fill','ghost');el.style.background=pc;}
    if((clearRows.has(r)||clearCols.has(c))&&(g[r][c]||pvSet.has(r*10+c)))el.classList.add('will-clear');
  }
  bEl.classList.toggle('danger',filled>=72);
}
function spawn(){for(let i=0;i<3;i++){pk[i]={s:S[Math.random()*S.length|0],c:C[Math.random()*C.length|0]};drawSlot(i);}updatePowerUI();saveState();checkOver();}
function beginDrag(i,x,y){
  if(!pk[i])return;if(bombMode){bombMode=false;updatePowerUI();}
  tone(340,'sine',0.05);vib(12);dr={i,p:pk[i],ok:0};let sz=bEl.children[0].getBoundingClientRect().width;
  dEl.innerHTML='';let dg=document.createElement('div');dg.style.display='grid';dg.style.gap='4px';
  dg.style.gridTemplateColumns=`repeat(${dr.p.s[0].length},${sz}px)`;
  dr.p.s.forEach(row=>row.forEach(v=>{let d=document.createElement('div');d.style.height=sz+'px';if(v){d.classList.add('fill');d.style.background=dr.p.c;}dg.appendChild(d);}));
  dEl.appendChild(dg);dEl.style.display='block';document.getElementById('s'+i).style.opacity='.2';updateDrag(x,y);
}
function drawSlot(i){
  let sl=document.getElementById('s'+i);sl.innerHTML='';if(!pk[i])return;
  let p=pk[i],gr=document.createElement('div');gr.className='piece';gr.style.gridTemplateColumns=`repeat(${p.s[0].length},14px)`;
  p.s.forEach(row=>row.forEach(v=>{let d=document.createElement('div');d.className='mini';if(v){d.classList.add('fill');d.style.background=p.c;}gr.appendChild(d);}));
  sl.ontouchstart=e=>{e.preventDefault();let t=e.touches[0];beginDrag(i,t.clientX,t.clientY);};
  sl.onmousedown=e=>{beginDrag(i,e.clientX,e.clientY);};sl.appendChild(gr);
}
function fit(sh,sr,sc){
  let out=[];for(let r=0;r<sh.length;r++)for(let c=0;c<sh[0].length;c++)if(sh[r][c]){let nr=sr+r,nc=sc+c;if(nr<0||nr>9||nc<0||nc>9||g[nr][nc])return 0;out.push([nr,nc]);}return out;
}
function updateDrag(x,y){
  if(!dr)return;dEl.style.left=x+'px';dEl.style.top=y+'px';
  let r1=dEl.getBoundingClientRect(),r2=bEl.getBoundingClientRect(),sz=r2.width/10;
  dr.ok=fit(dr.p.s,Math.round((r1.top-r2.top)/sz),Math.round((r1.left-r2.left)/sz));draw(dr.ok||[],dr.p.c);
}
function finishDrag(){
  if(!dr)return;document.getElementById('s'+dr.i).style.opacity='1';dEl.style.display='none';
  if(dr.ok){
    pushHistory();dr.ok.forEach(([r,c])=>g[r][c]=dr.p.c);let pts=dr.ok.length*10;pk[dr.i]=0;drawSlot(dr.i);
    let fr=[],fc=[];for(let r=0;r<10;r++)if(g[r].every(x=>x))fr.push(r);for(let c=0;c<10;c++)if(g.every(row=>row[c]))fc.push(c);
    let cleared=fr.length+fc.length;
    if(cleared>0){
      fr.forEach(r=>{for(let c=0;c<10;c++){boom(r,c,g[r][c]);gems[r][c]=0;}g[r].fill(0);});
      fc.forEach(c=>{for(let r=0;r<10;r++){if(g[r][c])boom(r,c,g[r][c]);g[r][c]=0;gems[r][c]=0;}});
      combo++;stats.lines=(stats.lines||0)+cleared;if(combo>(stats.maxCombo||0))stats.maxCombo=combo;saveStats();
      let bonus=cleared*100*combo;pts+=bonus;vib(cleared>1?[35,40,60]:45);
      [523,659,784,1046].slice(0,Math.min(4,cleared+1)).forEach((f,idx)=>tone(f,'triangle',0.15,idx*0.06));
      let label=cleared>=3?'TRIPLE BLAST!':cleared===2?'DOUBLE BLAST!':(combo>1?`COMBO x${combo}!`:'NICE!');
      showCombo(`${label}<br>+${bonus}`,cleared>1?'#38bdf8':'#fbbf24');
    }else{combo=0;tone(210,'triangle',0.07);vib(18);}
    sc+=pts;document.getElementById('sc').textContent=sc;updateHUD(true);
    if(sc>bs){bs=sc;document.getElementById('bs').textContent=bs;localStorage.setItem('bb_az',bs);window._newBest=true;}
    saveState();if(checkDailyWin()){draw();dr=0;return;}
    if(pk.every(x=>!x))spawn();else checkOver();
  }
  draw();dr=0;
}
window.addEventListener('touchmove',e=>{if(dr){e.preventDefault();let t=e.touches[0];updateDrag(t.clientX,t.clientY);}},{passive:false});
window.addEventListener('touchend',finishDrag);
window.addEventListener('mousemove',e=>updateDrag(e.clientX,e.clientY));
window.addEventListener('mouseup',finishDrag);

function checkOver(){
  let rem=pk.filter(x=>x);if(!rem.length)return;
  for(let p of rem)for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(fit(p.s,r,c))return;
  stats.games=(stats.games||0)+1;saveStats();
  localStorage.removeItem('bb_state');vib([80,50,120]);[330,277,220].forEach((f,idx)=>tone(f,'sawtooth',0.18,idx*0.14));
  document.getElementById('overTitle').textContent='No Moves Left!';
  document.getElementById('flvl').textContent=mode==='daily'?'DAILY':lvl;document.getElementById('fsc').textContent=sc;
  document.getElementById('newBestTag').style.display=window._newBest?'block':'none';document.getElementById('over').style.display='flex';
}
function confirmReset(){if(sc===0||confirm('Naya game shuru karein?'))resetGame();}
function resetGame(skipConfirm=false){
  if(mode==='daily')initDailyBoard();
  else{g=Array.from({length:10},()=>Array(10).fill(0));gems=Array.from({length:10},()=>Array(10).fill(0));}
  sc=0;combo=0;lvl=1;undos=2;rots=3;bombs=2;bombMode=false;hist=null;window._newBest=false;
  localStorage.removeItem('bb_state');document.getElementById('sc').textContent=0;updateHUD(false);updatePowerUI();
  document.getElementById('over').style.display='none';draw();spawn();
}
function shareScore(){
  const txt=`Maine Block Blast Ultimate (By Azhar) mein ${sc} score banaya! Kya tum mujhe hara sakte ho? Khelo yahan: https://block-blast-coral-beta.vercel.app`;
  if(navigator.share)navigator.share({title:'Block Blast - By Azhar',text:txt}).catch(()=>{});
  else window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank');
}
function makePng(sz){
  const cv=document.createElement('canvas');cv.width=cv.height=sz;const x=cv.getContext('2d');x.fillStyle='#0f172a';x.fillRect(0,0,sz,sz);
  const p=sz*0.16,w=sz*0.30,r=sz*0.06;
  [[p,p,'#38bdf8'],[sz-p-w,p,'#fbbf24'],[p,sz-p-w,'#f43f5e'],[sz-p-w,sz-p-w,'#4ade80']].forEach(([bx,by,cl])=>{x.fillStyle=cl;x.beginPath();x.roundRect(bx,by,w,w,r);x.fill();});
  return cv.toDataURL('image/png');
}
const mf={name:"Block Blast - By Azhar",short_name:"Block Blast",start_url:location.origin+"/",display:"standalone",background_color:"#0f172a",theme_color:"#0f172a",icons:[{src:makePng(192),sizes:"192x192",type:"image/png"},{src:makePng(512),sizes:"512x512",type:"image/png"}]};
const lnk=document.createElement('link');lnk.rel='manifest';lnk.href=URL.createObjectURL(new Blob([JSON.stringify(mf)],{type:'application/manifest+json'}));document.head.appendChild(lnk);
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
if(!loadState()){if(mode==='daily')initDailyBoard();updateHUD(false);updatePowerUI();spawn();}
