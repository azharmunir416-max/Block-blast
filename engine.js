document.getElementById('bs').textContent=bs;
document.getElementById('sndBtn').textContent=muted?'🔇':'🔊';
document.getElementById('vibBtn').style.opacity=vibOn?'1':'0.45';
document.getElementById('musBtn').style.opacity=musOn?'1':'0.45';
if(musOn)startMusicLoop();
for(let i=0;i<100;i++){let d=document.createElement('div');d.className='cell';const r=Math.floor(i/10),c=i%10;d.addEventListener('click',()=>{if(bombMode)detonateBomb(r,c);});bEl.appendChild(d);}

function updatePowerUI(){
  document.getElementById('undoCnt').textContent=undos;document.getElementById('rotCnt').textContent=rots;
  document.getElementById('shfCnt').textContent=shfs;document.getElementById('bombCnt').textContent=bombs;
  document.getElementById('undoBtn').disabled=(undos<=0||!hist);document.getElementById('rotBtn').disabled=(rots<=0||pk.every(x=>!x));
  document.getElementById('shfBtn').disabled=(shfs<=0||pk.every(x=>!x));const bBtn=document.getElementById('bombBtn');
  bBtn.disabled=(bombs<=0&&!bombMode);bBtn.classList.toggle('active',bombMode);bEl.classList.toggle('bomb-mode',bombMode);
}
function buyItem(type,cost){
  if(coins<cost){showCombo('❌ NOT ENOUGH COINS!','#f43f5e');return;}
  addCoins(-cost);if(type==='undo')undos+=2;else if(type==='rot')rots+=3;else if(type==='shf')shfs+=2;else if(type==='bomb')bombs+=2;
  updatePowerUI();saveState();tone(780,'triangle',0.12);vib(25);showCombo('✅ PURCHASED!','#4ade80');
}
function pushHistory(){hist={g:g.map(r=>[...r]),gems:gems.map(r=>[...r]),sc,pk:pk.map(p=>p?{s:p.s.map(r=>[...r]),c:p.c}:0),combo,lvl};updatePowerUI();}
function useUndo(){
  if(undos<=0||!hist)return;
  bombMode=false;g=hist.g.map(r=>[...r]);gems=hist.gems.map(r=>[...r]);sc=hist.sc;pk=hist.pk.map(p=>p?{s:p.s,c:p.c}:0);combo=hist.combo;lvl=hist.lvl;
  undos--;hist=null;document.getElementById('sc').textContent=sc;updateHUD(false);draw();for(let i=0;i<3;i++)drawSlot(i);updatePowerUI();saveState();
  [440,392].forEach((f,i)=>tone(f,'sine',0.09,i*0.06));vib(25);showCombo('↩️ UNDONE!','#38bdf8');
}
function rotatePieces(){
  if(rots<=0||pk.every(x=>!x))return;rots--;
  for(let i=0;i<3;i++)if(pk[i]){const m=pk[i].s;pk[i].s=m[0].map((_,c)=>m.map(r=>r[c]).reverse());drawSlot(i);}
  tone(540,'triangle',0.09);vib(20);showCombo('🔄 ROTATED!','#38bdf8');updatePowerUI();saveState();checkOver();
}
function shufflePieces(){
  if(shfs<=0||pk.every(x=>!x))return;shfs--;
  for(let i=0;i<3;i++)if(pk[i]){pk[i]={s:EASY_S[Math.random()*EASY_S.length|0],c:C[Math.random()*C.length|0]};drawSlot(i);}
  tone(640,'triangle',0.1);vib(20);showCombo('🎲 SHUFFLED!','#38bdf8');updatePowerUI();saveState();checkOver();
}
function toggleBomb(){if(bombs<=0&&!bombMode)return;bombMode=!bombMode;updatePowerUI();tone(bombMode?580:320,'triangle',0.08);vib(20);if(bombMode)showCombo('💣 TAP BOARD TO BLAST!','#f43f5e');}
function detonateBomb(cr,cc){
  bombMode=false;bombs--;hist=null;let blasted=0;
  for(let r=Math.max(0,cr-1);r<=Math.min(9,cr+1);r++)for(let c=Math.max(0,cc-1);c<=Math.min(9,cc+1);c++){if(g[r][c]||gems[r][c]){boom(r,c,g[r][c]||'#22d3ee');g[r][c]=0;gems[r][c]=0;blasted++;}else boom(r,c,'#f43f5e');}
  const bonus=blasted*15;sc+=bonus;document.getElementById('sc').textContent=sc;
  if(sc>bs){bs=sc;document.getElementById('bs').textContent=bs;localStorage.setItem('bb_az',bs);window._newBest=true;}
  [180,140,100].forEach((f,i)=>tone(f,'sawtooth',0.16,i*0.05));vib([50,30,90]);
  showCombo(`💥 3x3 BOOM!<br>+${bonus}`,'#f43f5e');updateHUD(true);draw();updatePowerUI();saveState();checkDailyWin();checkOver();
}
function getLevelInfo(score){let l=1,prev=0,req=500;while(score>=req){prev=req;l++;req+=l*450;}return{lvl:l,prev,next:req,pct:Math.min(100,Math.round(((score-prev)/(req-prev))*100))};}
function updateHUD(animateUp=false){
  if(mode==='daily'){let rem=0;for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(gems[r][c])rem++;document.getElementById('lvlTxt').textContent='💎 DAILY';document.getElementById('statusTxt').textContent=`Gems: ${8-rem} / 8`;document.getElementById('pFill').style.width=Math.round(((8-rem)/8)*100)+'%';return;}
  if(mode==='blitz'){document.getElementById('lvlTxt').textContent='⚡ BLITZ';document.getElementById('statusTxt').textContent=`Time: ${blitzSec}s`;document.getElementById('pFill').style.width=Math.min(100,Math.round((blitzSec/60)*100))+'%';return;}
  const info=getLevelInfo(sc);
  if(animateUp&&info.lvl>lvl){lvl=info.lvl;const bonus=lvl*150;sc+=bonus;undos++;rots++;bombs++;addCoins(25);document.getElementById('sc').textContent=sc;updatePowerUI();[523,659,784,1046,1318].forEach((f,i)=>tone(f,'triangle',0.16,i*0.07));vib([40,40,80]);setTimeout(()=>showCombo(`🎉 LEVEL ${lvl}!<br>+${bonus} • +25 🪙`,'#38bdf8'),450);}
  const latest=getLevelInfo(sc);lvl=latest.lvl;document.getElementById('lvlTxt').textContent=`LEVEL ${lvl}`;document.getElementById('statusTxt').textContent=`${sc} / ${latest.next}`;document.getElementById('pFill').style.width=latest.pct+'%';
}
document.getElementById('bs').textContent=bs;
document.getElementById('sndBtn').textContent=muted?'🔇':'🔊';
document.getElementById('vibBtn').style.opacity=vibOn?'1':'0.45';
document.getElementById('musBtn').style.opacity=musOn?'1':'0.45';
if(musOn)startMusicLoop();
for(let i=0;i<100;i++){let d=document.createElement('div');d.className='cell';const r=Math.floor(i/10),c=i%10;d.addEventListener('click',()=>{if(bombMode)detonateBomb(r,c);});bEl.appendChild(d);}

function updatePowerUI(){
  document.getElementById('undoCnt').textContent=undos;document.getElementById('rotCnt').textContent=rots;
  document.getElementById('shfCnt').textContent=shfs;document.getElementById('bombCnt').textContent=bombs;
  document.getElementById('undoBtn').disabled=(undos<=0||!hist);document.getElementById('rotBtn').disabled=(rots<=0||pk.every(x=>!x));
  document.getElementById('shfBtn').disabled=(shfs<=0||pk.every(x=>!x));const bBtn=document.getElementById('bombBtn');
  bBtn.disabled=(bombs<=0&&!bombMode);bBtn.classList.toggle('active',bombMode);bEl.classList.toggle('bomb-mode',bombMode);
}
function buyItem(type,cost){
  if(coins<cost){showCombo('❌ NOT ENOUGH COINS!','#f43f5e');return;}
  addCoins(-cost);if(type==='undo')undos+=2;else if(type==='rot')rots+=3;else if(type==='shf')shfs+=2;else if(type==='bomb')bombs+=2;
  updatePowerUI();saveState();tone(780,'triangle',0.12);vib(25);showCombo('✅ PURCHASED!','#4ade80');
}
function pushHistory(){hist={g:g.map(r=>[...r]),gems:gems.map(r=>[...r]),ice:ice.map(r=>[...r]),sc,pk:pk.map(p=>p?{s:p.s.map(r=>[...r]),c:p.c}:0),combo,lvl};updatePowerUI();}
function useUndo(){
  if(undos<=0||!hist)return;
  bombMode=false;g=hist.g.map(r=>[...r]);gems=hist.gems.map(r=>[...r]);ice=hist.ice.map(r=>[...r]);sc=hist.sc;pk=hist.pk.map(p=>p?{s:p.s,c:p.c}:0);combo=hist.combo;lvl=hist.lvl;
  undos--;hist=null;document.getElementById('sc').textContent=sc;updateHUD(false);draw();for(let i=0;i<3;i++)drawSlot(i);updatePowerUI();saveState();
  [440,392].forEach((f,i)=>tone(f,'sine',0.09,i*0.06));vib(25);showCombo('↩️ UNDONE!','#38bdf8');
}
function rotatePieces(){
  if(rots<=0||pk.every(x=>!x))return;rots--;
  for(let i=0;i<3;i++)if(pk[i]){const m=pk[i].s;pk[i].s=m[0].map((_,c)=>m.map(r=>r[c]).reverse());drawSlot(i);}
  tone(540,'triangle',0.09);vib(20);showCombo('🔄 ROTATED!','#38bdf8');updatePowerUI();saveState();checkOver();
}
function shufflePieces(){
  if(shfs<=0||pk.every(x=>!x))return;shfs--;
  for(let i=0;i<3;i++)if(pk[i]){pk[i]={s:EASY_S[Math.random()*EASY_S.length|0],c:C[Math.random()*C.length|0]};drawSlot(i);}
  tone(640,'triangle',0.1);vib(20);showCombo('🎲 SHUFFLED!','#38bdf8');updatePowerUI();saveState();checkOver();
}
function toggleBomb(){if(bombs<=0&&!bombMode)return;bombMode=!bombMode;updatePowerUI();tone(bombMode?580:320,'triangle',0.08);vib(20);if(bombMode)showCombo('💣 TAP BOARD TO BLAST!','#f43f5e');}
function detonateBomb(cr,cc){
  bombMode=false;bombs--;hist=null;let blasted=0;
  for(let r=Math.max(0,cr-1);r<=Math.min(9,cr+1);r++)for(let c=Math.max(0,cc-1);c<=Math.min(9,cc+1);c++){if(g[r][c]||gems[r][c]||ice[r][c]){boom(r,c,g[r][c]||'#22d3ee');g[r][c]=0;gems[r][c]=0;ice[r][c]=0;blasted++;}else boom(r,c,'#f43f5e');}
  const bonus=blasted*15;sc+=bonus;document.getElementById('sc').textContent=sc;
  if(sc>bs){bs=sc;document.getElementById('bs').textContent=bs;localStorage.setItem('bb_az',bs);window._newBest=true;}
  [180,140,100].forEach((f,i)=>tone(f,'sawtooth',0.16,i*0.05));vib([50,30,90]);
  showCombo(`💥 3x3 BOOM!<br>+${bonus}`,'#f43f5e');updateHUD(true);draw();updatePowerUI();saveState();checkDailyWin();checkAdvWin();checkOver();
}
function getLevelInfo(score){let l=1,prev=0,req=500;while(score>=req){prev=req;l++;req+=l*450;}return{lvl:l,prev,next:req,pct:Math.min(100,Math.round(((score-prev)/(req-prev))*100))};}
function updateHUD(animateUp=false){
  if(mode==='adv'){let rem=0;for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(ice[r][c])rem++;const tgt=400+advStage*250;document.getElementById('lvlTxt').textContent=`STAGE ${advStage}`;document.getElementById('statusTxt').textContent=`${sc}/${tgt} • 🧊${rem}`;document.getElementById('pFill').style.width=Math.min(100,Math.round((sc/tgt)*100))+'%';return;}
  if(mode==='daily'){let rem=0;for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(gems[r][c])rem++;document.getElementById('lvlTxt').textContent='💎 DAILY';document.getElementById('statusTxt').textContent=`Gems: ${8-rem} / 8`;document.getElementById('pFill').style.width=Math.round(((8-rem)/8)*100)+'%';return;}
  if(mode==='pvp'){document.getElementById('lvlTxt').textContent=`🤝 P${pvpTurn} TURN`;document.getElementById('statusTxt').textContent=`Moves: ${pvpMoves}`;document.getElementById('pFill').style.width=(pvpMoves*10)+'%';return;}
  if(mode==='blitz'){document.getElementById('lvlTxt').textContent='⚡ BLITZ';document.getElementById('statusTxt').textContent=`Time: ${blitzSec}s`;document.getElementById('pFill').style.width=Math.min(100,Math.round((blitzSec/60)*100))+'%';return;}
  const info=getLevelInfo(sc);
  if(animateUp&&info.lvl>lvl){lvl=info.lvl;const bonus=lvl*150;sc+=bonus;undos++;rots++;bombs++;addCoins(25);document.getElementById('sc').textContent=sc;updatePowerUI();[523,659,784,1046,1318].forEach((f,i)=>tone(f,'triangle',0.16,i*0.07));vib([40,40,80]);setTimeout(()=>showCombo(`🎉 LEVEL ${lvl}!<br>+${bonus} • +25 🪙`,'#38bdf8'),450);}
  const latest=getLevelInfo(sc);lvl=latest.lvl;document.getElementById('lvlTxt').textContent=`LEVEL ${lvl}`;document.getElementById('statusTxt').textContent=`${sc} / ${latest.next}`;document.getElementById('pFill').style.width=latest.pct+'%';
}
