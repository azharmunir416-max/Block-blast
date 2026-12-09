function fit(sh,sr,sc){let out=[];for(let r=0;r<sh.length;r++)for(let c=0;c<sh[0].length;c++)if(sh[r][c]){let nr=sr+r,nc=sc+c;if(nr<0||nr>9||nc<0||nc>9||g[nr][nc])return 0;out.push([nr,nc]);}return out;}
function updateDrag(x,y){if(!dr)return;dEl.style.left=x+'px';dEl.style.top=y+'px';let r1=dEl.getBoundingClientRect(),r2=bEl.getBoundingClientRect(),sz=r2.width/10;dr.ok=fit(dr.p.s,Math.round((r1.top-r2.top)/sz),Math.round((r1.left-r2.left)/sz));draw(dr.ok||[],dr.p.c);}
function finishDrag(){
  if(!dr)return;document.getElementById('s'+dr.i).style.opacity='1';dEl.style.display='none';
  if(dr.ok){
    pushHistory();dr.ok.forEach(([r,c])=>{g[r][c]=dr.p.c;if(gift[r][c]){gift[r][c]=0;addCoins(25);showCombo('🎁 GIFT BOX!<br>+25 🪙','#fbbf24');}});
    let pts=dr.ok.length*10;pk[dr.i]=0;drawSlot(dr.i);maybeDropGift();
    let fr=[],fc=[];for(let r=0;r<10;r++)if(g[r].every(x=>x))fr.push(r);for(let c=0;c<10;c++)if(g.every(row=>row[c]))fc.push(c);
    let cleared=fr.length+fc.length;
    if(cleared>0){
      const hit=new Set();fr.forEach(r=>{for(let c=0;c<10;c++)hit.add(r*10+c);});fc.forEach(c=>{for(let r=0;r<10;r++)hit.add(r*10+c);});
      hit.forEach(k=>{const r=Math.floor(k/10),c=k%10;boom(r,c,g[r][c]);gems[r][c]=0;if(gift[r][c]){gift[r][c]=0;addCoins(25);}if(ice[r][c])ice[r][c]=0;else g[r][c]=0;});
      combo++;stats.lines=(stats.lines||0)+cleared;if(combo>(stats.maxCombo||0))stats.maxCombo=combo;saveStats();
      trackQuest('lines',cleared);if(cleared>=2)trackQuest('double',1);
      if(combo===3&&feverSec<=0)startFever();const mult=feverSec>0?2:1;const earnedCoins=cleared*5*combo*mult;addCoins(earnedCoins);
      if(mode==='blitz')blitzSec=Math.min(60,blitzSec+cleared*3);let bonus=cleared*100*combo*mult;pts+=bonus;vib(cleared>1?[35,40,60]:45);
      [523,659,784,1046].slice(0,Math.min(4,cleared+1)).forEach((f,idx)=>tone(f,'triangle',0.15,idx*0.06));
      let label=feverSec>0?'🔥 FEVER 2x!':cleared>=3?'TRIPLE BLAST!':cleared===2?'DOUBLE BLAST!':(combo>1?`COMBO x${combo}!`:'NICE!');
      showCombo(`${label}<br>+${bonus} • +${earnedCoins}🪙`,cleared>1?'#38bdf8':'#fbbf24');
    }else{combo=0;tone(210,'triangle',0.07);vib(18);}
    sc+=pts;document.getElementById('sc').textContent=sc;updateHUD(true);
    if(mode!=='pvp'&&sc>bs){bs=sc;document.getElementById('bs').textContent=bs;localStorage.setItem('bb_az',bs);window._newBest=true;}
    if(mode==='pvp'){pvpMoves--;updateHUD(false);if(pvpMoves<=0){if(pvpTurn===1){pvpP1=sc;pvpTurn=2;pvpMoves=10;sc=0;g=Array.from({length:10},()=>Array(10).fill(0));document.getElementById('sc').textContent=0;document.getElementById('bs').textContent=pvpP1;showCombo('🤝 PLAYER 2 TURN!','#38bdf8');draw();spawn();dr=0;return;}else{const win=sc>pvpP1?'👑 Player 2 Wins!':sc<pvpP1?'👑 Player 1 Wins!':'🤝 Draw Match!';triggerGameOver(`${win} (${pvpP1} vs ${sc})`);dr=0;return;}}}
    saveState();if(checkDailyWin()||checkAdvWin()){draw();dr=0;return;}if(pk.every(x=>!x))spawn();else checkOver();
  }draw();dr=0;
}

