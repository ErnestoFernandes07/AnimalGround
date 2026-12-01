'use strict';
// Four current search bots versus four legacy decision policies, same approved rules.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const E=require('../src/engine.js'),B=require('./baselines/2.8.0-tradicional.cjs');
const {sha,root}=require('../scripts/project-files.cjs');
const {audit}=require('../simulador/auditar.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
const M=require('../simulador/fases-metricas.cjs');
function legacyOrder(board){
  const b=clone(board);b.sort((a,b)=>((b.cleave?100:0)+(b.poisonous?30:0)+b.attack-(b.taunt?10:0))-((a.cleave?100:0)+(a.poisonous?30:0)+a.attack-(a.taunt?10:0)));
  const spider=b.find(u=>E.getCard(u).effect==='spider'),target=b.find(u=>u!==spider&&E.hasFamily(u,'insetos')&&!u.poisonous);
  if(spider&&target){const rest=b.filter(u=>u!==spider&&u!==target);rest.splice(1,0,spider,target);return rest;}
  if(!spider){const leaders=b.filter(u=>['alpha','cerberus'].includes(E.getCard(u).effect)),canids=b.filter(u=>!leaders.includes(u)&&E.hasFamily(u,'canideos'));
    if(leaders.length&&canids.length){const ordered=[];for(let i=0;i<Math.max(leaders.length,canids.length);i++){if(canids[i])ordered.push(canids[i]);if(leaders[i])ordered.push(leaders[i]);}return ordered.concat(b.filter(u=>!ordered.includes(u)));}
  }return b;
}
function positionCheck(sample,seeds=24){
  if(!sample)return null;
  const old={...clone(sample.own),board:legacyOrder(sample.own.board)},own=clone(sample.own),enemy=clone(sample.enemy);
  for(const p of [old,own,enemy])E.endEffects({rng:930001,humanId:'__analysis__',log:[]},p);
  let a=0,b=0;const point=c=>c.result==='win'?1:c.result==='tie'?.5:0;
  for(let i=0;i<seeds;i++)for(const reverse of [false,true]){
    const seed=9900001+i*65537,one=point(E.simulateCombat(reverse?enemy:own,reverse?own:enemy,seed,{record:false})),two=point(E.simulateCombat(reverse?enemy:old,reverse?old:enemy,seed,{record:false}));a+=reverse?1-one:one;b+=reverse?1-two:two;
  }
  return {round:sample.round,samples:seeds*2,combats:seeds*4,newScore:a/(seeds*2),legacyScore:b/(seeds*2),delta:(a-b)/(seeds*2),changed:own.board.some((u,i)=>u.uid!==old.board[i].uid)};
}
function game(seed,flip=0,{trace=false}={}){
  const s=E.createGame({seed}),reports=[],turns=[],issues=[],random=M.rng(seed*2+flip+71000001);let combats=0,positionSample=null,positionSeen=0;
  s.players.forEach((p,i)=>{const preset=E.STRATEGIES[(seed*8+i)%14];p.strategy=preset.id;p.family=preset.family;p.botPolicy=((i+seed+flip*4)%8)<4?'search':'legacy';});
  const started=performance.now();
  while(s.phase!=='finished'){
    const human=E.getHuman(s);
    while(s.discovery.length){const i=human.botPolicy==='legacy'?s.discovery.map((u,i)=>({i,v:B.scoreUnit(human,u)})).sort((a,b)=>b.v-a.v)[0].i:E.botChooseDiscovery(s,human,s.discovery);assert.ok(E.discover(s,i).ok);}
    for(const p of s.players.filter(p=>!p.dead)){
      const before={board:p.board.map(u=>u.cardId),level:p.level,gold:p.gold},start=performance.now(),id=s.humanId;s.humanId='__observer__';
      try{if(p.botPolicy==='legacy')B.botRecruit(s,p);else E.botRecruit(s,p);}finally{s.humanId=id;}
      const ms=performance.now()-start;
      turns.push({round:s.round,policy:p.botPolicy,gold:p.gold,frozen:p.frozen,level:p.level,body:p.board.reduce((n,u)=>n+u.attack+u.health,0),ms});
      if(p.botPolicy==='search')reports.push({...clone(p.botReport),id:p.id,ms,before});
    }
    for(const p of s.players.filter(p=>!p.dead&&p.botPolicy==='search'&&p.board.length>=4)){
      const pair=s.pairings.find(v=>v[0]===p.id||(!v[2]&&v[1]===p.id)),enemy=s.players.find(v=>v.id===pair?.find(id=>id!==p.id&&id!=='ghost'));
      if(!enemy?.board.length)continue;
      positionSeen++;if(random()<1/positionSeen){const visible=q=>({id:q.id,board:clone(q.board),level:q.level,hand:[],goldCap:q.goldCap,turnRewards:[]});positionSample={round:s.round,own:visible(p),enemy:visible(enemy)};}
    }
    assert.ok(E.validateState(s,{spectator:true}).ok,'Invalid recruitment');
    assert.ok(E.endTurn(s,{recruit:false,spectator:true,record:trace,onCombat:({combat})=>{combats++;if(trace)issues.push(...audit(combat).issues);else if(combat.attackLimitReached)issues.push({code:'ATTACK_LIMIT'});}}).ok);
    assert.ok(E.validateState(s,{spectator:true}).ok,'Invalid combat');
    assert.ok(E.nextRound(s,{spectator:true}).ok);
  }
  const players=s.players.map(p=>({id:p.id,policy:p.botPolicy,strategy:p.strategy,rank:p.rank,level:p.level,plan:p.botPlan,board:p.board.map(u=>u.cardId)}));
  return {seed,flip,rounds:s.round,ms:performance.now()-started,players,turns,reports,combats,issues,tiebreak:!!s.tiebreak,position:positionCheck(positionSample),positionSample};
}
function stats(games){
  const mean=a=>a.reduce((n,x)=>n+x,0)/a.length;
  return Object.fromEntries(['search','legacy'].map(policy=>{
    const players=games.flatMap(g=>g.players.filter(p=>p.policy===policy)),turns=games.flatMap(g=>g.turns.filter(p=>p.policy===policy));
    const times=turns.map(t=>t.ms).sort((a,b)=>a-b);
    return [policy,{entries:players.length,placement:mean(players.map(p=>p.rank)),wins:players.filter(p=>p.rank===1).length,top4:players.filter(p=>p.rank<=4).length,goldLeft:mean(turns.map(t=>t.gold)),goldWithoutFreeze:turns.filter(t=>t.gold>0&&!t.frozen).length,turns:turns.length,msMean:mean(times),msP95:times[Math.floor(times.length*.95)],msMax:times.at(-1)}];
  }));
}
async function main(){
  const args=process.argv.slice(2),opt=(n,d)=>{const i=args.indexOf('--'+n);return i<0?d:args[i+1];};
  const pairs=Number(opt('pairs',8)),seed=Number(opt('seed',4100001)),out=path.resolve(root,opt('out','outputs/bots/pilot.json'));
  assert.ok(Number.isInteger(pairs)&&pairs>0);const games=[],engineHash=sha('src/engine.js');assert.deepEqual(E.CARDS,B.CARDS,'Rules must match the frozen baseline.');
  for(let i=0;i<pairs;i++){for(let flip=0;flip<2;flip++)games.push(game(seed+i,flip,{trace:args.includes('--trace')}));console.log(`${i+1}/${pairs} pairs: ${JSON.stringify(stats(games))}`);}
  assert.equal(sha('src/engine.js'),engineHash,'Engine changed while measuring.');
  const report={schema:1,engineSha256:engineHash,baselineSha256:sha('balance/baselines/2.8.0-tradicional.cjs'),toolSha256:sha('balance/bots-compare.cjs'),parameters:{pairs,seed,crossover:true,trace:args.includes('--trace'),positionSeedsPerSide:24},stats:stats(games),games};
  fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');
  assert.equal(games.flatMap(g=>g.issues).length,0);console.log(out);
}
module.exports={game,stats,legacyOrder,positionCheck};if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
