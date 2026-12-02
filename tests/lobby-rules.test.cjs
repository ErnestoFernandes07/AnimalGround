'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/engine.js'),A=require('../src/combat-analysis.js'),audit=require('../simulador/auditar.cjs').audit;
let serial=0;const u=(id,g=false)=>E.createUnit(id,'rules-'+(++serial),g);
function game(maxBoard=7){const s=E.createGame({seed:725,rules:{maxBoard,recruitSeconds:60}});return {s,p:E.getHuman(s)};}
test('5–10 slots apply to every player, playing, serialization and legacy saves',()=>{
 for(let capacity=5;capacity<=10;capacity++){
  const{s,p}=game(capacity);assert.ok(s.players.every(q=>E.boardLimit(q)===capacity));
  p.board=Array.from({length:capacity-1},()=>u('cao'));p.hand=[u('cao'),u('cao')];
  assert.ok(E.play(s,0).ok);assert.equal(E.play(s,0).ok,false);
  assert.ok(E.validateState(s).ok);assert.equal(E.boardLimit(E.normalizeState(JSON.parse(JSON.stringify(s)))),capacity);
  p.board.push(u('cao'));assert.equal(E.validateState(s).ok,false);
 }
 const{s}=game();delete s.rules;s.players.forEach(p=>delete p.boardLimit);assert.ok(E.validateState(s).ok);
 E.normalizeState(s);assert.deepEqual(s.rules,{maxBoard:7,recruitSeconds:0,startingHealth:40,maxGold:10});
 s.rules.maxBoard=11;assert.equal(E.validateState(s).ok,false);
});
test('summons and rebirth respect selected capacity, with auditable queues',()=>{
 for(const capacity of [5,7,10]){
  const board=[Object.assign(u('rainha'),{health:1,taunt:true}),u('tatu'),...Array.from({length:capacity-2},()=>u('casulo'))];
  const fight=E.simulateCombat({board,boardLimit:capacity},{board:[Object.assign(u('cao'),{attack:1,health:3000})]},19);
  assert.ok(fight.events.every(e=>e.a.length<=capacity&&e.b.length<=capacity));assert.equal(fight.maxBoard,capacity);
  assert.deepEqual(audit(fight).issues,[]);
 }
});
test('adaptive bots fill a legal variable-size board and keep real RNG deterministic',()=>{
 for(const capacity of [5,10]){
  const{s,p}=game(capacity);p.gold=30;p.board=Array.from({length:capacity-1},()=>u('cao'));p.shop=[u('pantera'),u('caranguejo')];
  const clone=JSON.parse(JSON.stringify(s));E.botRecruit(s,p);E.botRecruit(clone,E.getHuman(clone));
  assert.equal(JSON.stringify(s),JSON.stringify(clone));assert.ok(p.board.length<=capacity);assert.ok(E.validateState(s).ok);
 }
});
test('economic battlecries choose one of three distinct same-family low-tier options; gold and echoes repeat discoveries',()=>{
 for(const id of ['coruja','libelula'])for(const golden of [false,true]){
  const{s,p}=game();p.level=2;p.board=[u('sagui',true)];p.hand=[u(id,golden)];assert.ok(E.play(s,0).ok);
  assert.equal(s.pendingRewards,(golden?2:1)*3);assert.equal(new Set(s.discovery.map(c=>c.cardId)).size,3);
  assert.ok(s.discovery.every(c=>E.hasFamily(c,E.getCard(id).family)&&E.getCard(c).tier<=2&&c.cardId!==id));
  const choices=s.pendingRewards;for(let n=0;n<choices;n++)assert.ok(E.discover(s,0).ok);
  assert.equal(s.pendingRewards,0);assert.ok(E.validateState(s).ok);
 }
});
test('death discoveries persist only from the real fight, repeat with death echo/rebirth, and do not pause combat',()=>{
 const{s,p}=game();p.board=[Object.assign(u('agua-viva'),{reborn:true}),u('tatu')];
 const foe=s.players.find(q=>q.id===s.opponentId);foe.board=[Object.assign(u('cao'),{attack:100,health:999})];
 const before=JSON.stringify(s),fight=E.simulateCombat(p,foe,11);
 assert.equal(JSON.stringify(s),before);assert.ok(fight.rewardsA.length>=2);assert.ok(fight.rewardsA.length<=4);
 assert.ok(E.endTurn(s,{recruit:false}).ok);assert.equal(s.discovery.length,0);assert.ok(p.turnRewards.length>=2);assert.ok(E.validateState(s).ok);
 assert.ok(E.nextRound(s).ok);assert.equal(s.discovery.length,0);assert.ok(p.hand.length>=2);assert.ok(p.hand.every(E.isSpell));assert.ok(E.validateState(s).ok);
});
test('death discovery hand reservations cap at ten and a ghost cannot earn cards',()=>{
 const{s,p}=game();p.board=[u('dragon-areia',true),u('tatu',true)];p.hand=Array.from({length:9},()=>u('cao',true));
 const foe=s.players.find(q=>q.id===s.opponentId);foe.board=[Object.assign(u('cao'),{attack:100,health:999})];
 E.endTurn(s,{recruit:false});assert.equal(p.turnRewards.length,1);E.nextRound(s);assert.equal(s.pendingRewards,1);assert.ok(E.discover(s,0).ok);assert.equal(p.hand.length,10);
 const next=game(),dead=next.s.players[1];dead.dead=true;dead.hp=0;dead.rank=8;dead.board=[u('agua-viva')];next.s.pairings=[[next.p.id,dead.id,'ghost']];next.p.board=[Object.assign(u('cao'),{attack:100,health:999})];
 E.endTurn(next.s,{recruit:false});assert.equal(dead.turnRewards.length,0);
});
test('prediction reproduces, leaves inputs untouched and counts mobilized attributes without damage subtraction or repeated snapshots',()=>{
 const left={level:1,board:[u('formiga')]},right={level:1,board:[Object.assign(u('cao'),{attack:10,health:100})]},before=JSON.stringify([left,right]);
 const r=A.estimate(left,right,{samples:32,seed:17});assert.equal(JSON.stringify([left,right]),before);assert.deepEqual(r,A.estimate(left,right,{samples:32,seed:17}));
 assert.deepEqual(r.counts,{win:0,tie:0,loss:32});assert.equal(r.samples,32);assert.deepEqual(r.ranges[0],{min:{attack:2,health:3},max:{attack:2,health:3}});
 const zero=A.estimate({board:[]},{board:[]},{samples:1});assert.equal(zero.odds.tie,1);
 const strong=A.estimate(right,left,{samples:16});assert.equal(strong.odds.win,1);
});
test('mobilized accounting includes opening buffs, rebirth and basic summons exactly once',()=>{
 const bug=u('formiga');bug.attack+=3;bug.health+=4;
 const foe={board:[Object.assign(u('cao'),{attack:999,health:9999})]};
 const r=E.simulateCombat({board:[bug]},foe,2,{measure:true,record:false});assert.deepEqual(r.mobilized[0],{attack:5,health:7});
 const bird=u('fenix');const reborn=E.simulateCombat({board:[bird]},foe,2,{measure:true,record:false});assert.deepEqual(reborn.mobilized[0],{attack:6,health:5});
 const a=E.simulateCombat({board:[u('cupim'),u('mariposa')]},foe,2,{measure:true,record:false});assert.deepEqual(a.mobilized[0],{attack:9,health:12});
});
