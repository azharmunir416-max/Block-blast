const THEMES=[
  {name:'Midnight Ocean',bg1:'#1e293b',bg2:'#090d16',card:'rgba(30,41,59,.92)',board:'#131c31',cell:'#1e293b',accent:'#38bdf8',gold:'#fbbf24',colors:['#f43f5e','#38bdf8','#4ade80','#fbbf24','#a855f7','#fb923c']},
  {name:'Cyber Neon',bg1:'#2e1065',bg2:'#090314',card:'rgba(46,16,101,.88)',board:'#170836',cell:'#261052',accent:'#e879f9',gold:'#22d3ee',colors:['#ff2a85','#00f5d4','#fee440','#9b5de5','#00bbf9','#ff7b00']},
  {name:'Royal Emerald',bg1:'#064e3b',bg2:'#021712',card:'rgba(6,78,59,.9)',board:'#042f24',cell:'#0b4637',accent:'#34d399',gold:'#fbbf24',colors:['#fbbf24','#34d399','#f87171','#60a5fa','#c084fc','#fb923c']},
  {name:'Warm Sunset',bg1:'#4c1d24',bg2:'#14070a',card:'rgba(76,29,36,.9)',board:'#2b0f14',cell:'#421820',accent:'#fb923c',gold:'#fde047',colors:['#fb7185','#fb923c','#facc15','#38bdf8','#a78bfa','#4ade80']},
  {name:'Gold Royale',bg1:'#422006',bg2:'#0c0702',card:'rgba(66,32,6,.9)',board:'#261204',cell:'#3b1d08',accent:'#facc15',gold:'#fef08a',colors:['#facc15','#fb923c','#f43f5e','#38bdf8','#a855f7','#4ade80']},
  {name:'Matrix Hacker',bg1:'#052e16',bg2:'#010a04',card:'rgba(5,46,22,.9)',board:'#031c0d',cell:'#083319',accent:'#4ade80',gold:'#bef264',colors:['#22c55e','#4ade80','#86efac','#10b981','#a3e635','#2dd4bf']}
];
let thIdx=+localStorage.getItem('bb_theme')||0,C=THEMES[thIdx].colors;
const S=[[[1]],[[1,1]],[[1],[1]],[[1,1,1]],[[1],[1],[1]],[[1,1,1,1]],[[1],[1],[1],[1]],[[1,1,1,1,1]],[[1],[1],[1],[1],[1]],[[1,1],[1,1]],[[1,1,1],[1,1,1],[1,1,1]],[[1,0],[1,0],[1,1]],[[0,1],[0,1],[1,1]],[[1,1],[1,0],[1,0]],[[1,1],[0,1],[0,1]],[[1,1,1],[0,1,0]],[[0,1,0],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];
const EASY_S=[[[1]],[[1,1]],[[1],[1]],[[1,1]],[[1,1,1]],[[1,0],[1,1]]];

let g=Array.from({length:10},()=>Array(10).fill(0)),gems=Array.from({length:10},()=>Array(10).fill(0));
let sc=0,bs=+localStorage.getItem('bb_az')||0,pk=[0,0,0],dr=null,combo=0,lvl=1,mode='endless';
let undos=2,rots=3,shfs=2,bombs=2,bombMode=false,hist=null,blitzSec=60,blitzTimer=null;
let coins=localStorage.getItem('bb_coins')!==null?+localStorage.getItem('bb_coins'):100;
let playerName=localStorage.getItem('bb_name')||'Azhar';
let topScores=JSON.parse(localStorage.getItem('bb_top')||'[]');
let muted=localStorage.getItem('bb_mute')==='1',vibOn=localStorage.getItem('bb_vib')!=='0',musOn=localStorage.getItem('bb_mus')==='1';
let stats=JSON.parse(localStorage.getItem('bb_stats')||'{"games":0,"lines":0,"maxCombo":0,"dailyWins":0}');
let ac=null,musTimer=null,parts=[];
const bEl=document.getElementById('board'),dEl=document.getElementById('drag'),cPop=document.getElementById('combo-pop'),fx=document.getElementById('fx'),ctx=fx.getContext('2d');
