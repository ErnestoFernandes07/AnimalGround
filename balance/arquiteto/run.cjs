'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const P=require('./policy.cjs'),E=P.common,{audit}=require('../../simulador/auditar.cjs'),{sha}=require('../../scripts/project-files.cjs');
const kinds=['architect','architect','architect','advanced','advanced','advanced','intermediate','intermediate'];
const sources=['balance/arquiteto/policy.cjs','balance/arquiteto/cores.json','balance/arquiteto/run.cjs','balance/baselines/2.8.0.cjs','balance/baselines/2.7.0.cjs','simulador/auditar.cjs'];
const closed=p=>Object.keys(P.keys).filter(id=>P.keys[id].every(c=>p.board.some(u=>u.cardId===c)));
function game(seed,rotation){
 const s=E.createGame({seed}),turns=[],fights=[],issues=[];s.players.forEach((p,i)=>{p.archKind=kinds[(i+rotation)%8];p.name=p.archKind+' '+i;p.seenClosed={};});
 while(s.phase!=='finished'){
  const h=E.getHuman(s);while(s.discovery.length)assert.ok(E.discover(s,P[h.archKind].botChooseDiscovery(s,h,s.discovery)).ok);
  for(const p of s.players.filter(p=>!p.dead)){
   const human=s.humanId;s.humanId='__observer__';try{P[p.archKind].botRecruit(s,p);}finally{s.humanId=human;}
   for(const id of closed(p))p.seenClosed[id]??=s.round;
   turns.push({id:p.id,kind:p.archKind,round:s.round,target:p.archTarget||null,closed:closed(p),gold:p.gold,frozen:p.frozen,level:p.level,cycles:p.botReport.cycles||0,plannedRolls:p.botReport.plannedRolls||0,opportunities:p.botReport.opportunities||[],steps:p.botReport.steps});
   if(p.botReport.steps>90)issues.push({code:'RECRUIT_LIMIT',round:s.round,id:p.id});
  }
  assert.ok(E.validateState(s,{spectator:true}).ok);
  assert.ok(E.endTurn(s,{recruit:false,spectator:true,record:true,onCombat:({leftId,rightId,ghost,combat})=>{
   issues.push(...audit(combat).issues);if(!ghost)for(const [id,result]of [[leftId,combat.result],[rightId,combat.result==='win'?'loss':combat.result==='loss'?'win':'tie']]){const p=s.players.find(p=>p.id===id);fights.push({id,kind:p.archKind,round:s.round,closed:closed(p),result});}
  }}).ok);
  assert.ok(E.validateState(s,{spectator:true}).ok);assert.ok(E.nextRound(s,{spectator:true}).ok);
 }
 if(s.tiebreak)issues.push({code:'ROUND_LIMIT'});
 const players=s.players.map(p=>({id:p.id,kind:p.archKind,rank:p.rank,ever:p.seenClosed,final:closed(p),target:p.archTarget||null}));
 assert.equal(new Set(players.map(p=>p.rank)).size,8);return {seed,rotation,players,turns,fights,issues};
}
function summarize(games){
 const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
 return ['architect','advanced','intermediate'].map(kind=>{
  const ps=games.flatMap(g=>g.players.filter(p=>p.kind===kind)),ts=games.flatMap(g=>g.turns.filter(p=>p.kind===kind));
  return {kind,entries:ps.length,wins:ps.filter(p=>p.rank===1).length,placement:mean(ps.map(p=>p.rank)),top4:ps.filter(p=>p.rank<=4).length,closed:ps.filter(p=>Object.keys(p.ever).length).length,finalClosed:ps.filter(p=>p.final.length).length,cycles:ts.reduce((n,t)=>n+t.cycles,0),plannedRolls:ts.reduce((n,t)=>n+t.plannedRolls,0),gold:mean(ts.map(t=>t.gold)),compositions:Object.keys(P.keys).map(id=>{
   const entered=ps.filter(p=>p.ever[id]),fights=games.flatMap(g=>g.fights.filter(f=>f.kind===kind&&f.closed.includes(id))),win=fights.filter(f=>f.result==='win').length,tie=fights.filter(f=>f.result==='tie').length;
   return {id,closed:entered.length,rate:entered.length/ps.length,winners:entered.filter(p=>p.rank===1).length,championRate:entered.length?entered.filter(p=>p.rank===1).length/entered.length:null,firstRound:mean(entered.map(p=>p.ever[id])),combats:fights.length,combatWins:win,ties:tie,combatIndex:fights.length?(win+tie*.5)/fights.length:null,lobbies:games.filter(g=>g.fights.some(f=>f.kind===kind&&f.closed.includes(id))).length};
  })};
 });
}
function main(){const args=process.argv.slice(2),opt=(k,d)=>args.includes('--'+k)?args[args.indexOf('--'+k)+1]:d;
 const seeds=+opt('seeds',8),seed=+opt('seed',10100001),out=opt('out','outputs/arquiteto/reservado.json');assert.ok(Number.isInteger(seeds)&&seeds>0&&Number.isInteger(seed)&&seed>0);assert.ok(!fs.existsSync(out),'Saída já existe');
 const hashes=Object.fromEntries(sources.map(p=>[p,sha(p)])),games=[];
 for(let n=0;n<seeds;n++){for(let r=0;r<8;r++)games.push(game(seed+n,r));console.log(JSON.stringify({seeds:n+1,lobbies:games.length,stats:summarize(games).map(({compositions,...s})=>s)}));}
 for(const [p,h]of Object.entries(hashes))assert.equal(sha(p),h,'Fonte mudou: '+p);
 const report={schema:1,parameters:{seed,seeds,rotations:8,allocation:'3 Arquiteto / 3 Adaptativo 2.8 / 2 Intermediário 2.7 adaptado',difficulty:'normal',board:7},sources:hashes,keys:P.keys,stats:summarize(games),games,issues:games.flatMap(g=>g.issues)};
 fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report));if(report.issues.length)process.exitCode=1;
}
module.exports={game,summarize,closed};if(require.main===module)main();
