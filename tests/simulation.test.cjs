'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js'),old=require('../balance/baselines/2.0.cjs');
const {audit,compact}=require('../simulador/auditar.cjs'),{runGame,aggregate,summary,distribution}=require('../simulador/simular.cjs');
const unit=(id,uid,attack,health)=>Object.assign(E.createUnit(id,uid),attack===undefined?{}:{attack,health});
const fixed=()=>[{board:[unit('cao','a1',2,60),unit('cao','a2',2,60),unit('cao','a3',2,60)],level:1},{board:[unit('tartaruga','b1',1,9999)],level:1}];
test('text auditor detects the actual old attack queue bug and accepts the corrected queue',()=>{
  const [a,b]=fixed(),bad=old.simulateCombat(a,b,41),good=E.simulateCombat(a,b,41);
  assert.ok(audit(bad).issues.some(i=>i.code==='FILA_ATAQUES'));assert.deepEqual(audit(good).issues,[]);
  assert.ok(compact(bad).some(l=>l.includes('!FILA_ATAQUES')));
});
test('audit catches shield inconsistencies, invalid taunt targeting and unjustified stat gain',()=>{
  const [a,b]=fixed();b.board.push(unit('cao','b2',1,9000));const c=E.simulateCombat(a,b,42),start=c.events.find(e=>e.type==='attackStart');start.targetUid='b2';start.a[0].attack+=70;
  const codes=audit(c).issues.map(i=>i.code);assert.ok(codes.includes('IGNOROU_PROVOCAR'));assert.ok(codes.includes('BUFF_INCOERENTE'));
  const shield=E.simulateCombat({board:[unit('besouro','beetle')]},{board:[unit('cao','dog',10,99)]},1),event=shield.events.find(e=>e.type==='shield');event.a.find(u=>u.uid==='beetle').shield=true;assert.ok(audit(shield).issues.some(i=>i.code==='ESCUDO_INCOERENTE'));
});
test('audit accepts card larvae and rejects the removed automatic family trigger',()=>{
  const c=E.simulateCombat({board:[unit('ornitorrinco','all'),unit('formiga','ant')]},{board:[unit('cao','dog',20,300)]},1);assert.deepEqual(audit(c).issues,[]);
  const summon=c.events.find(e=>e.type==='summon'&&e.origin==='card');assert.ok(summon);summon.origin='synergy';assert.ok(audit(c).issues.some(i=>i.code==='LARVA_INDEVIDA'));
});
test('full lobby continues after the observer is eliminated and all ranks/champion boards are valid',()=>{
  const games=[2600001,2600002,2600003,2600004].map(seed=>runGame(seed,{trace:true}));
  assert.ok(games.some(g=>g.players.find(p=>p.id==='human').rank>1));
  for(const g of games){assert.deepEqual(g.issues,[]);assert.equal(g.players.find(p=>p.id===g.champion.id).rank,1);assert.ok(g.champion.hp>0);assert.equal(g.champion.total,g.champion.board.reduce((n,u)=>n+u.attack+u.health,0));assert.equal(g.audited,g.combats);}
  const stats=aggregate(games);assert.equal(stats.games,4);assert.equal(stats.players,32);assert.equal(stats.dominance.reduce((n,d)=>n+d.wins,0),4);assert.equal(stats.strategies.reduce((n,s)=>n+s.wins,0),4);assert.equal(stats.strategies.reduce((n,s)=>n+s.entries,0),32);
});
test('the same seed reproduces the champion and sampled traces do not change gameplay',()=>{
  const traced=runGame(2600006,{trace:true}),fast=runGame(2600006,{trace:false}),repeat=runGame(2600006,{trace:true});
  assert.deepEqual(traced.champion,repeat.champion);assert.deepEqual(traced.champion,fast.champion);assert.deepEqual(traced.players,fast.players);assert.equal(fast.audited,0);assert.ok(traced.audited>0);
});
test('dominance counts universal cards separately, ties remain mixed, quantiles are explicit',()=>{
  const mixed=summary([unit('cao','a'),unit('gatinho','b'),unit('ornitorrinco','c')]);assert.equal(mixed.dominant,'misto');assert.equal(mixed.universal,1);assert.equal(Object.values(mixed.votes).reduce((a,b)=>a+b,0),2);
  assert.equal(summary([unit('cao','a'),unit('lobo','b'),unit('quimera','c')]).dominant,'canideos');assert.equal(distribution([1,3,5,7]).median,4);
});
test('spectator mode is explicit and the normal game still stops at the human result',()=>{
  const s=E.createGame({seed:4}),p=E.getHuman(s);p.hp=0;p.dead=true;p.rank=8;s.placement=8;s.phase='combat';
  assert.ok(E.nextRound(s).ok);assert.equal(s.phase,'finished');
  s.phase='combat';assert.ok(E.nextRound(s,{spectator:true}).ok);assert.equal(s.phase,'recruit');assert.equal(E.validateState(s).ok,false);assert.equal(E.validateState(s,{spectator:true}).ok,true);
});
