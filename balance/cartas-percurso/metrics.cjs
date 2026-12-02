'use strict';
function summarize(players,cards,{phase='all',mode='any'}={}){
 const eligible=players.filter(p=>p.observations.some(o=>phase==='all'||o.phase===phase));
 return cards.map(c=>{const exposed=eligible.filter(p=>p.observations.some(o=>(phase==='all'||o.phase===phase)&&(mode==='board'?o.board:mode==='hand'?(o.hand||[]):[...o.board,...(o.hand||[])]).includes(c.id))),wins=exposed.filter(p=>p.rank===1),without=eligible.filter(p=>!exposed.includes(p)),otherWins=without.filter(p=>p.rank===1).length,rate=exposed.length?wins.length/exposed.length:null,otherRate=without.length?otherWins/without.length:null;
 return {id:c.id,n:exposed.length,wins:wins.length,rate,eligible:eligible.length,without:without.length,otherWins,otherRate,delta:rate===null||otherRate===null?null:rate-otherRate,champions:eligible.filter(p=>p.rank===1).length,absentFinal:wins.filter(p=>!p.final.includes(c.id)).length,final:wins.filter(p=>p.final.includes(c.id)).length,rankCounts:Array.from({length:8},(_,i)=>exposed.filter(p=>p.rank===i+1).length),meanRank:exposed.length?exposed.reduce((n,p)=>n+p.rank,0)/exposed.length:null,lobbies:new Set(exposed.map(p=>p.seed)).size};});
}
if(typeof module!=='undefined')module.exports={summarize};
