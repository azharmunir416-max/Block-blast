const SKINS=['Glossy','Neon','Wood','Pixel'];
let skinIdx=+localStorage.getItem('bb_skin')||0;
let advStage=+localStorage.getItem('bb_stage')||1;
let ice=Array.from({length:10},()=>Array(10).fill(0));
let feverSec=0,feverTimer=null;

function applySkin(idx){
  document.body.classList.remove('skin-neon','skin-wood','skin-pixel');
  if(idx===1)document.body.classList.add('skin-neon');
  else if(idx===2)document.body.classList.add('skin-wood');
  else if(idx===3)document.body.classList.add('skin-pixel');
}
function nextSkin(){
  skinIdx=(skinIdx+1)%SKINS.length;localStorage.setItem('bb_skin',skinIdx);applySkin(skinIdx);
  tone(660,'sine',0.08);vib(15);showCombo(`🌈 SKIN:<br>${SKINS[skinIdx]}`,'#38bdf8');
}
applySkin(skinIdx);

function startFever(){
  feverSec=25;bEl.classList.add('fever-on');
  [523,659,784,1046,1318].forEach((f,i)=>tone(f,'triangle',0.14,i*0.05));
  showCombo('🔥 FEVER MODE 2x!<br>25s DOUBLE POINTS','#fbbf24');
  if(feverTimer)clearInterval(feverTimer);
  feverTimer=setInterval(()=>{
    feverSec--;
    if(feverSec<=0){clearInterval(feverTimer);feverTimer=null;bEl.classList.remove('fever-on');}
  },1000);
}

function openSpin(){
  const today=new Date().toDateString(),used=localStorage.getItem('bb_spinDay')===today;
  document.getElementById('spinGoBtn').disabled=used;
  document.getElementById('spinGoBtn').textContent=used?'✅ Come Back Tomorrow':'🎡 SPIN NOW (FREE)';
  if(used)document.getElementById('spinRes').textContent='🎉 Today\'s Reward Claimed!';
  openModal('spinModal');
}
function doSpin(){
  const today=new Date().toDateString();if(localStorage.getItem('bb_spinDay')===today)return;
  localStorage.setItem('bb_spinDay',today);document.getElementById('spinGoBtn').disabled=true;
  const prizes=[
    {t:'🪙 +75 COINS!',fn:()=>addCoins(75)},
    {t:'💣 +2 FREE BOMBS!',fn:()=>{bombs+=2;updatePowerUI();}},
    {t:'🎲 +3 SHUFFLES!',fn:()=>{shfs+=3;updatePowerUI();}},
    {t:'🪙 +120 JACKPOT!',fn:()=>addCoins(120)}
  ];
  const p=prizes[Math.random()*prizes.length|0];p.fn();saveState();
  [523,659,784,1046].forEach((f,i)=>tone(f,'triangle',0.15,i*0.07));vib([40,30,80]);
  document.getElementById('spinRes').textContent=p.t;
  document.getElementById('spinGoBtn').textContent='✅ Reward Claimed!';
}

function initAdvBoard(){
  g=Array.from({length:10},()=>Array(10).fill(0));
  gems=Array.from({length:10},()=>Array(10).fill(0));
  ice=Array.from({length:10},()=>Array(10).fill(0));
  const iceCount=Math.min(14,4+advStage);
  for(let k=0;k<iceCount;k++){
    const r=(advStage*3+k*7)%8+1,c=(advStage*5+k*3)%8+1;
    g[r][c]=C[k%C.length];ice[r][c]=1;
  }
}
function checkAdvWin(){
  if(mode!=='adv')return false;
  const target=400+advStage*250;
  let remIce=0;for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(ice[r][c])remIce++;
  if(sc>=target&&remIce===0){
    const rew=30+advStage*5;addCoins(rew);advStage++;localStorage.setItem('bb_stage',advStage);
    localStorage.removeItem('bb_state');
    [523,659,784,1046,1318].forEach((f,i)=>tone(f,'triangle',0.18,i*0.07));vib([50,40,100]);
    document.getElementById('overTitle').textContent=`🗺️ Stage ${advStage-1} Cleared!`;
    document.getElementById('overSub').textContent=`REWARD: +${rew} 🪙`;
    document.getElementById('fsc').textContent=sc;
    document.getElementById('overBtn').textContent=`Next: Stage ${advStage}`;
    openModal('over');return true;
  }
  return false;
}
function pickSmartShape(){
  const pool=[...S,...S];
  for(let i=0;i<15;i++){
    const cand=pool[Math.random()*pool.length|0];
    for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(fit(cand,r,c))return cand;
  }
  return EASY_S[Math.random()*EASY_S.length|0];
}
