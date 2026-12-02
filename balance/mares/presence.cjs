'use strict';
// Read complete archives only. This module never recruits or simulates combat.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {readEvents,hash}=require('../../simulador/app/io.cjs');
const root=path.resolve(__dirname,'../..'),phases=['all','early','mid','late'];
const phase=n=>n<=4?'early':n<=9?'mid':'late';
function analyze(job){
 job=path.resolve(job);const m=JSON.parse(fs.readFileSync(path.join(job,'manifest.json')));assert.equal(m.status,'complete');
 const E=require(path.join(job,'runtime/rules.cjs')),catalog=E.CARDS.concat(E.SPELLS||[]),rows=new Map(),denoms=Object.fromEntries(phases.map(p=>[p,{players:new Set(),champions:new Set(),playerRounds:0,championRounds:0}]));
 const files=[],targets=[],leviathan=[];
 function row(p,id){const key=p+':'+id;if(!rows.has(key))rows.set(key,{phase:p,id,exposed:new Set(),winningExposed:new Set(),finalChampions:new Set(),buyers:new Set(),players:new Set(),boardRounds:0,handRounds:0,championBoardRounds:0,buys:0,plays:0,casts:0});return rows.get(key);}
 for(const match of m.matches){
  const file=path.join(job,match.directory,'eventos.jsonl.gz');assert.equal(hash(fs.readFileSync(file)),match.archive.sha256);const events=readEvents(file),last=events.at(-1);assert.equal(last.type,'complete');
  const ranks=new Map(last.state.players.map(p=>[p.id,p.rank])),seed=last.result.seed,calls=new Map();files.push({seed,file:path.relative(root,file).replaceAll('\\','/'),sha256:match.archive.sha256});
  const eachPhase=(round,fn)=>{fn('all');fn(phase(round));};
  function observe(p,round,atCombat=false){if(!p||p.dead)return;const key=seed+':'+p.id,win=ranks.get(p.id)===1;
   eachPhase(round,ph=>{const d=denoms[ph];d.players.add(key);if(win)d.champions.add(key);if(atCombat){d.playerRounds++;if(win)d.championRounds++;}
    for(const id of new Set(p.board.concat(p.hand).map(u=>u.cardId))){const r=row(ph,id);r.exposed.add(key);if(win)r.winningExposed.add(key);}
    if(atCombat){for(const id of new Set(p.board.map(u=>u.cardId))){const r=row(ph,id);r.boardRounds++;if(win)r.championBoardRounds++;}for(const id of new Set(p.hand.map(u=>u.cardId)))row(ph,id).handRounds++;}
   });
  }
  for(const e of events){
   if(e.type==='before-combats')for(const p of e.state.players)observe(p,e.round,true);
   if(e.type==='combat')for(const v of e.combat.events.filter(v=>v.type==='effect'&&v.text?.startsWith('Leviatã atingiu'))){const damage=Number(v.text.match(/com (\d+) de dano/)?.[1]),unit=e.combat.initialA.concat(e.combat.initialB).find(u=>u.uid===v.attackerUid);if(Number.isFinite(damage))leviathan.push({seed,round:e.round,sourceUid:v.attackerUid,phase:phase(e.round),damage,ghost:!!e.ghost,golden:unit?!!unit.golden:null,tidesReceived:unit?.tidesReceived??null});}
   if(e.type!=='operation')continue;observe(e.snapshot?.player,e.round);const key=e.engine+':'+e.call;
   if(e.edge==='before'){calls.set(key,e);continue;}const before=calls.get(key);calls.delete(key);if(!before||!e.result?.ok)continue;
   const p=before.snapshot.player,playerKey=seed+':'+p.id;
   const card=e.op==='buyFor'?p.shop[before.args[0]]:e.op==='playFor'?p.hand[before.args[0]]:null;
   if(card&&!(E.isSpell?.(card)))eachPhase(e.round,ph=>{const r=row(ph,card.cardId);if(e.op==='buyFor'){r.buys++;r.buyers.add(playerKey);}else{r.plays++;r.players.add(playerKey);}});
   if(e.op==='castTideFor'){eachPhase(e.round,ph=>row(ph,'spell-mare').casts++);const target=p.board.find(u=>u.uid===before.args[1]);targets.push({phase:phase(e.round),id:target?.cardId,golden:!!target?.golden});}
  }
  assert.equal(calls.size,0);for(const p of last.state.players.filter(p=>p.rank===1))for(const id of new Set(p.board.map(u=>u.cardId)))for(const ph of phases)row(ph,id).finalChampions.add(seed+':'+p.id);
 }
 const denominators=Object.fromEntries(phases.map(ph=>{const d=denoms[ph];return[ph,{players:d.players.size,champions:d.champions.size,playerRounds:d.playerRounds,championRounds:d.championRounds}];}));
 const cards=phases.flatMap(ph=>catalog.map(c=>{const r=row(ph,c.id),d=denominators[ph];return {phase:ph,id:c.id,name:c.name,family:c.family,tier:c.tier,generated:!!c.token,exposedPlayers:r.exposed.size,winningExposed:r.winningExposed.size,exposedPercent:d.players?100*r.exposed.size/d.players:null,exposedWinRate:r.exposed.size?100*r.winningExposed.size/r.exposed.size:null,championPresencePercent:d.champions?100*r.winningExposed.size/d.champions:null,championsWithoutFinal:[...r.winningExposed].filter(k=>!r.finalChampions.has(k)).length,finalChampions:r.finalChampions.size,boardRounds:r.boardRounds,handRounds:r.handRounds,championBoardRounds:r.championBoardRounds,boardRoundsPer1000:d.playerRounds?1000*r.boardRounds/d.playerRounds:null,buys:r.buys,plays:r.plays,buyers:r.buyers.size,players:r.players.size,casts:r.casts};}));
 return {schema:1,scope:'Exact operations and presence from saved lobbies; no new simulations',job:path.relative(root,job).replaceAll('\\','/'),games:m.matches.length,players:m.matches.length*8,config:m.config,engineSha256:m.sources.runtime['rules.cjs'],toolSha256:hash(fs.readFileSync(__filename)),files,denominators,cards,castTargets:catalog.map(c=>({id:c.id,casts:targets.filter(t=>t.id===c.id).length})),leviathan:phases.filter(p=>p!=='all').map(ph=>{const v=leviathan.filter(x=>x.phase===ph&&!x.ghost);return{phase:ph,activations:v.length,meanNominalDamagePerEnemy:v.length?v.reduce((n,x)=>n+x.damage,0)/v.length:null,maxNominalDamagePerEnemy:v.length?Math.max(...v.map(x=>x.damage)):null,largest:v.slice().sort((a,b)=>b.damage-a.damage).slice(0,5)};})};
}
function verify(d,report){assert.equal(d.games,report.games);assert.equal(d.engineSha256,report.engineSha256);for(const p of report.phases){assert.equal(d.denominators[p.id].playerRounds,p.playerTurns);assert.equal(d.cards.find(c=>c.phase===p.id&&c.id==='spell-mare').casts,p.casts);}for(const c of report.cards)assert.equal(d.cards.find(r=>r.phase===c.phase&&r.id===c.id).boardRounds,c.boardTurns,c.phase+':'+c.id);}
module.exports={analyze,verify};
if(require.main===module){const d=analyze(process.argv[2]),out=process.argv[3];assert.ok(out,'Supply an output JSON path');fs.writeFileSync(out,JSON.stringify(d,null,2)+'\n');console.log(JSON.stringify({games:d.games,players:d.players,engine:d.engineSha256,output:out}));}
