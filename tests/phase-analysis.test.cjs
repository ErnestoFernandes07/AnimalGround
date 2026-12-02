'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('../simulador/fases-metricas.cjs'),A=require('../simulador/analise-fases.cjs'),{runGame}=require('../simulador/simular.cjs'),{sha}=require('../scripts/project-files.cjs'),E=M.E;
const unit=(id,uid)=>E.createUnit(id,uid),clone=x=>JSON.parse(JSON.stringify(x));
const row=(extra={})=>({seed:1,player:'a',round:1,phase:'early',level:1,enemyLevel:1,score:1,ghost:false,rank:1,cards:['gatinho'],units:[['gatinho',2,2,0,'u1']],hand:[],gains:[],total:4,topShare:1,enemyTotal:8,diversity:1,familyCounts:{felinos:1},beforeFamily:{felinos:0},archetypes:[],goldCapGain:0,rewards:0,...extra});
test('phase boundaries and concentration do not equate family or body size with victory',()=>{
  assert.deepEqual([1,4,5,9,10,35].map(M.phase),['early','early','mid','mid','late','late']);
  const c=M.concentration([{cardId:'dragon-coral',attack:60,health:40},{cardId:'tatu',attack:1,health:1}]);
  assert.equal(c.total,102);assert.equal(c.withoutTop,2);assert.equal(c.topShare,100/102);assert.equal(c.topId,'dragon-coral');
  const p=M.phaseSummary([row({score:0.5})])[0];assert.equal(p.lowerBodyWins,0);assert.equal(p.lowerBodyTies,1);assert.equal(p.lowerBodyScore,.5);
});
test('observers are detached and cannot change recruitment, fights or champions',()=>{
  const base=runGame(2800001),observed=runGame(2800001,{onRoundStart:x=>{x.players[0].board=[];x.players[0].gold=999;},onCombat:x=>{x.combat.initialA=[];x.left.board=[];x.right.hp=999;}});
  assert.deepEqual(observed,base);
});
test('phase snapshots record each living player once per round and replay the original combat seed',()=>{
  let sample;const {game,rows}=A.capture(2800002,{onSample:(r,s)=>{if(!sample)sample=clone(s);}}),seen=new Set();
  for(const r of rows){const key=r.player+':'+r.round;assert.ok(!seen.has(key));seen.add(key);assert.equal(r.units.reduce((n,u)=>n+u[1]+u[2],0),r.total);assert.equal(r.rank,game.players.find(p=>p.id===r.player).rank);}
  const real=rows.filter(r=>!r.ghost);assert.equal(real.length%2,0);assert.equal(rows.filter(r=>r.rank===1).length,game.rounds);
  const own={board:sample.board,level:sample.level},other={board:sample.enemy,level:sample.enemyLevel};
  const result=E.simulateCombat(sample.side?other:own,sample.side?own:other,sample.combatSeed,{record:false}).result,score=result==='win'?1:result==='tie'?.5:0;
  assert.equal(sample.side?1-score:score,sample.observedScore);
});
test('turn exposure counts duplicate copies once, excludes ghosts from scores and keeps sold champion cards',()=>{
  const rows=[row({units:[['gatinho',2,2,0,'u1'],['gatinho',2,2,0,'u2']],total:8}),row({player:'b',rank:2,cards:['cao'],units:[['cao',2,2,0,'u3']],score:0}),row({round:2,ghost:true}),row({seed:2,round:2,player:'b',rank:2,cards:['cao'],units:[['cao',2,2,0,'u4']],hand:['gatinho'],score:.5})];
  const games=new Map([[1,{champion:{board:[{cardId:'cao'}]}}],[2,{champion:{board:[]}}]]),c=M.cardTable(rows,games).find(c=>c.phase==='early'&&c.id==='gatinho');
  assert.equal(c.boardTurns,2);assert.equal(c.copyTurns,3);assert.equal(c.handTurns,1);assert.equal(c.combatTurns,1);assert.equal(c.combatScore,1);assert.equal(c.adjustedScoreDelta,1);assert.equal(c.championPresence,1);assert.equal(c.championAbsentAtFinal,1);
});
test('pivot horizon distinguishes elimination, end-of-lobby censoring and a converted family',()=>{
  const first=(seed,rank)=>row({seed,round:10,phase:'late',rank,cards:['dente-sabre'],archetypes:[],beforeFamily:{felinos:1},familyCounts:{felinos:2}}),rows=[first(1,1),first(2,8),first(3,2),{...first(3,2),round:12,familyCounts:{felinos:3}}],games=new Map([1,2,3].map(seed=>[seed,{rounds:seed===3?14:10}]));
  const k=M.keyTransitions(rows,games).find(x=>x.id==='dente-sabre');assert.equal(k.firstFieldUses,3);assert.equal(k.pivotCandidates,3);assert.equal(k.pivotObservable,2);assert.equal(k.pivotConverted,1);assert.equal(k.pivotDied,1);assert.equal(k.pivotCensored,1);
});
test('retained buffs measure net surviving history, not number of plays or lost buffs',()=>{
  const h=(source,n,scope='permanent')=>({source,reason:'play',attack:n,health:0,scope}),before=[{buffHistory:[h('gatinho',5)]}],after=[{buffHistory:[h('gatinho',2),h('pantera',8),h('cervo',90,'combat')]}];
  assert.deepEqual(M.retainedGains(before,after),[{source:'pantera',reason:'play',value:8}]);
});
test('lobby bootstrap is deterministic, weighted by exposure and accepts signed paired differences',()=>{
  const blocks=[[2,4],[6,10],[-1,2]],ci=M.bootstrapRate(blocks);assert.deepEqual(ci,M.bootstrapRate(blocks));assert.ok(ci[0]>=-.5&&ci[1]<=.6);assert.equal(M.bootstrapRate([]),null);
});
test('paired diagnostics leave all rules, permanent units and the engine file intact',()=>{
  const board=[unit('mariposa','a1'),unit('formiga','a2'),unit('besouro','a3')],enemy=[Object.assign(unit('cao','b1'),{attack:8,health:10}),unit('lobo','b2')],sample={seed:1,combatSeed:42,board,enemy,level:6,enemyLevel:6},before=JSON.stringify({cards:E.CARDS,board,enemy}),engine=sha('src/engine.js');
  const samples={groups:new Map([['late|mariposa',{seen:1,items:[sample]}]])},normal={groups:new Map([['late',{seen:1,items:[sample]}]])};
  const report=A.counterfactuals(samples,normal,{seeds:2});assert.equal(report.fights,16);assert.equal(report.effects.length,1);assert.ok(report.effects[0].delta>0);assert.equal(report.normalized.length,1);assert.equal(JSON.stringify({cards:E.CARDS,board,enemy}),before);assert.equal(sha('src/engine.js'),engine);
});
test('published phase contract balances denominators and rejects corrupted turn counts',()=>{
  const {validate}=require('../simulador/validar-fases.cjs'),d=require('../simulador/resultados/fases.json'),reference=require('../balance/baselines/2.8.0.cjs');assert.equal(validate(d).cardRows,reference.CARDS.filter(c=>!c.token).length*3);
  const bad=clone(d);bad.cards[0].championTurns++;assert.throws(()=>validate(bad));
});
