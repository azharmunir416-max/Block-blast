let gift=Array.from({length:10},()=>Array(10).fill(0));
let moveCount=0,pvpTurn=1,pvpP1=0,pvpMoves=10;

function getQuests(){
  const today=new Date().toDateString();
  let q=JSON.parse(localStorage.getItem('bb_q')||'null');
  if(!q||q.day!==today){
    q={day:today,lines:0,double:0,games:0,c1:0,c2:0,c3:0};
    localStorage.setItem('bb_q',JSON.stringify(q));
  }
  return q;
}
function trackQuest(k,v=1){
  const q=getQuests();q[k]=(q[k]||0)+v;localStorage.setItem('bb_q',JSON.stringify(q));
}
function claimQuest(id,rew){
  const q=getQuests();if(q[id])return;
  q[id]=1;localStorage.setItem('bb_q',JSON.stringify(q));
  addCoins(rew);tone(780,'triangle',0.15);vib(30);openQuests();
}
function openQuests(){
  const q=getQuests();
  const list=[
    {id:'c1',t:`Clear 8 Lines (${Math.min(8,q.lines)}/8)`,ok:q.lines>=8,done:q.c1,r:35},
    {id:'c2',t:`2 Double Blasts (${Math.min(2,q.double)}/2)`,ok:q.double>=2,done:q.c2,r:45},
    {id:'c3',t:`Play 2 Games (${Math.min(2,q.games)}/2)`,ok:q.games>=2,done:q.c3,r:30}
  ];
  document.getElementById('questList').innerHTML=list.map(x=>`<div class="row-item ${x.done?'unlocked':''}"><span>${x.t}</span>${x.done?'<b>✅</b>':x.ok?`<button class="buy-btn" onclick="claimQuest('${x.id}',${x.r})">+${x.r}🪙</button>`:`<span>🪙${x.r}</span>`}</div>`).join('');
  openModal('questModal');
}

function maybeDropGift(){
  moveCount++;if(moveCount%6!==0)return;
  const empty=[];for(let r=0;r<10;r++)for(let c=0;c<10;c++)if(!g[r][c]&&!gift[r][c])empty.push([r,c]);
  if(empty.length){const[r,c]=empty[Math.random()*empty.length|0];gift[r][c]=1;}
}

function reviveBoard(){
  if(coins<100){showCombo('❌ NEED 100 COINS!','#f43f5e');return;}
  addCoins(-100);
  for(let r=3;r<=6;r++)for(let c=3;c<=6;c++){boom(r,c,g[r][c]||'#fbbf24');g[r][c]=0;ice[r][c]=0;gems[r][c]=0;}
  closeModal('over');draw();spawn();
  [523,659,784,1046].forEach((f,i)=>tone(f,'triangle',0.15,i*0.06));
  showCombo('⚡ 4x4 REVIVED!','#4ade80');
}

function sharePoster(){
  const cv=document.createElement('canvas');cv.width=600;cv.height=360;const x=cv.getContext('2d');
  const grd=x.createLinearGradient(0,0,600,360);grd.addColorStop(0,'#1e293b');grd.addColorStop(1,'#090d16');
  x.fillStyle=grd;x.fillRect(0,0,600,360);
  x.strokeStyle='#38bdf8';x.lineWidth=4;x.strokeRect(14,14,572,332);
  x.fillStyle='#fbbf24';x.font='bold 24px sans-serif';x.fillText('🏆 BLOCK BLAST • SUPREME EDITION',36,64);
  x.fillStyle='#ffffff';x.font='bold 34px sans-serif';x.fillText(playerName.toUpperCase(),36,125);
  x.fillStyle='#38bdf8';x.font='900 72px sans-serif';x.fillText(sc+' PTS',36,215);
  x.fillStyle='#94a3b8';x.font='bold 18px sans-serif';x.fillText(`MODE: ${mode.toUpperCase()}  •  STAGE ${advStage}  •  BEST: ${bs}`,36,265);
  x.fillStyle='#4ade80';x.font='bold 16px sans-serif';x.fillText('Created by Azhar • Play: block-blast-coral-beta.vercel.app',36,315);
  cv.toBlob(blob=>{
    const file=new File([blob],'block-blast-score.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:'Block Blast Score',text:`${playerName} scored ${sc} in Block Blast (By Azhar)!`}).catch(()=>{});
    }else shareScore();
  });
}
