'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js'),V=require('../src/card-ui.js');
const unit=(id,uid=id,golden=false)=>E.createUnit(id,uid,golden);
const setup=board=>{const s=E.createGame({seed:91}),p=E.getHuman(s);p.board=board;return{s,p};};
test('permanent buffs retain exact source, golden echo totals and granted taunt after saving',()=>{
  const {s,p}=setup([unit('cao','target'),unit('sagui','echo',true)]);p.hand=[unit('elefante','source')];E.play(s,0,undefined,'target');
  const target=p.board[0],summary=E.getBuffSummary(target);assert.equal(summary.history.length,1);assert.equal(summary.history[0].source,'elefante');assert.equal(summary.history[0].health,6);assert.deepEqual(summary.history[0].keywords,['taunt']);assert.equal(summary.history[0].scope,'permanent');
  const restored=JSON.parse(JSON.stringify(s));assert.equal(E.validateState(restored).ok,true);assert.deepEqual(E.getBuffSummary(E.getHuman(restored).board[0]),summary);
});
test('triple retains original sources and matches its actual attributes',()=>{
  const {s,p}=setup([unit('cao','a')]);p.hand=[unit('pantera','giver')];E.play(s,0,undefined,'a');p.hand=[unit('cao','b')];p.shop=[unit('cao','c')];p.gold=3;E.buy(s,0);
  const golden=p.hand.find(u=>u.cardId==='cao'),summary=E.getBuffSummary(golden);assert.equal(golden.attack,9);assert.equal(summary.history.find(b=>b.source==='pantera').attack,3);assert.equal(summary.base.attack,6);
});
test('temporary card start effects are attributed and do not leak to recruitment',()=>{
  const a=unit('cao','a'),c=unit('cerbero','c'),r=E.simulateCombat({board:[a,c],level:5},{board:[],level:1},1);
  const history=E.getBuffSummary(r.finalA[0]).history;assert.equal(history.some(b=>b.source.startsWith('family:')),false);assert.equal(history.find(b=>b.source==='cerbero').attack,4);assert.ok(history.every(b=>b.scope==='combat'));assert.equal(a.buffHistory,undefined);
  assert.equal(r.events.flatMap(e=>e.buffChanges||[]).filter(b=>b.uid==='a').reduce((n,b)=>n+b.attack,0),4);
});
test('summons distinguish inherited stats from living summoning auras; rebirth clears old history',()=>{
  const {s,p}=setup([unit('filhote','pup'),unit('dingo','dingo')]);p.hand=[unit('pantera','giver')];E.play(s,0,undefined,'pup');p.board[0].taunt=true;
  const enemy=Object.assign(unit('cao','enemy'),{attack:1000,health:9999});const r=E.simulateCombat(p,{board:[enemy]},2);
  const born=r.events.find(e=>e.type==='summon'&&e.origin==='card'),newborn=born.a.find(u=>u.uid===born.targetUid),h=E.getBuffSummary(newborn);
  assert.equal(h.history.some(b=>b.reason==='inherit'),false);assert.equal(h.history.find(b=>b.source==='dingo').attack,4);assert.equal(h.base.attack,2);assert.equal(newborn.attack,6);
  const phoenix=unit('fenix');phoenix.attack+=5;const rr=E.simulateCombat({board:[phoenix]},{board:[enemy]},2),event=rr.events.find(e=>e.type==='reborn');assert.ok(event);const reborn=event.a.find(u=>u.uid===event.targetUid);assert.deepEqual(reborn.buffHistory,[]);assert.equal(E.getBuffSummary(reborn).base.health,1);
});
test('a gained shield overlays printed triggers and disappears when consumed',()=>{
  const target=unit('formiga'),r=E.simulateCombat({board:[unit('aranha'),target]},{board:[Object.assign(unit('cao'),{attack:1000,health:9999})]},3);
  const buff=r.events.find(e=>e.type==='buff'),protectedUnit=buff.a.find(u=>u.cardId==='formiga');assert.ok(V.outlineKeys(protectedUnit).includes('death'));assert.ok(V.outlineKeys(protectedUnit).includes('shield'));assert.ok(V.outlineKeys(protectedUnit).includes('poisonous'));
  const broken=r.events.find(e=>e.type==='shield'&&e.targetUid===target.uid);assert.ok(broken);assert.ok(!V.outlineKeys(broken.a.find(u=>u.uid===target.uid)).includes('shield'));
  assert.deepEqual(V.outlineKeys(unit('sagui')),[]);assert.deepEqual(V.outlineKeys(unit('panda')),[]);
});
test('replay gains are retained even when the same frame includes damage',()=>{
  const before=[{uid:'a',attack:2,health:10}],after=[{uid:'a',attack:5,health:8}];
  assert.deepEqual(V.gains(before,after,[{uid:'a',attack:3,health:4}]),[{uid:'a',attack:3,health:4}]);
});
test('old saves label unknown provenance honestly and reject malformed histories',()=>{
  const {s,p}=setup([unit('cao')]);p.board[0].attack+=7;E.normalizeState(s);assert.equal(p.board[0].buffHistory[0].reason,'legacy');assert.equal(p.board[0].buffHistory[0].attack,7);assert.equal(E.validateState(s).ok,true);
  p.board[0].buffHistory[0].attack='7';assert.equal(E.validateState(s).ok,false);
});
