'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js');
const u=(id,uid=id)=>E.createUnit(id,uid);
const fight=(a,b=[])=>E.simulateCombat({board:a,level:6},{board:b,level:6},711);
const stats=board=>board.map(u=>[u.uid,u.attack,u.health,!!u.shield]);
test('2, 4 or 6 members of every family give no automatic stats, shields or opening damage on either side',()=>{
  for(const id of ['gatinho','cao','cupim','peixe','pardal','dragon-musgo','tartaruga'])for(const count of [2,4,6]){
    const board=Array.from({length:count},(_,i)=>u(id,'own-'+i)),enemy=[u('cao','enemy')];
    for(const sides of [[board,enemy],[enemy,board]]){
      const r=fight(...sides),start=r.events[0];
      assert.equal(start.type,'start');assert.deepEqual(stats(start.a),stats(sides[0]),id+count);assert.deepEqual(stats(start.b),stats(sides[1]));
      assert.ok(r.events.findIndex(e=>e.type==='effect')<0);assert.ok(r.events.every(e=>(e.buffChanges||[]).every(b=>!String(b.source).startsWith('family:'))));
    }
    assert.equal(E.getFamilyCounts(board).find(f=>f.family===E.getCard(id).family).count,count);
    assert.ok(E.getSynergies(board).every(f=>!f.active&&f.level===0));
  }
});
test('diversity of 3 or 5 and universal cards no longer grant neutral automatic stats',()=>{
  for(const ids of [['tartaruga','cao','gatinho'],['tartaruga','cao','gatinho','pardal','peixe'],['ornitorrinco','quimera','cao']]){
    const board=ids.map(id=>u(id)),r=fight(board);assert.deepEqual(stats(r.finalA),stats(board));
    assert.ok(E.getSynergies(board).every(f=>!f.active&&f.level===0));
  }
  const wild=u('ornitorrinco');assert.equal(E.familiesOf(wild).length,7);assert.equal(E.uniqueFamilies([wild]).length,1);
});
test('insects and universals with legacy swarm flags never summon a family larva',()=>{
  for(const id of ['cupim','besouro','ornitorrinco','quimera']){
    const source=Object.assign(u(id),{swarm:3,health:1,taunt:true}),other=u('cupim','other'),enemy=Object.assign(u('cao','enemy'),{attack:1000,health:9999});
    assert.equal(fight([source,other],[enemy]).events.filter(e=>e.type==='summon').length,0,id);
  }
});
test('explicit card shield, family buff, poison and Ruby damage remain available with Stag',()=>{
  const board=['aranha','formiga','mariposa','cervo'].map(id=>u(id)),r=fight(board);
  assert.equal(r.finalA.find(x=>x.cardId==='formiga').attack,13); // 1 + two card activations of +6
  assert.equal(r.finalA.find(x=>x.cardId==='formiga').shield,true);assert.equal(r.finalA.find(x=>x.cardId==='formiga').poisonous,true);
  const enemy=Object.assign(u('cao','enemy'),{health:1000}),ruby=fight(['dragon-rubi','cervo','cao'].map(id=>u(id)),[enemy]);
  assert.equal(ruby.events.filter(e=>e.type==='effect'&&e.attackerUid==='dragon-rubi').length,2);
  assert.equal(fight([u('besouro')]).finalA[0].shield,true);
});
