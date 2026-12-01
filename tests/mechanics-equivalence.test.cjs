'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../balance/baselines/2.4.3.cjs'),before=require('../balance/baselines/2.1.cjs');
const clean=value=>JSON.parse(JSON.stringify(value,(k,v)=>['buffHistory','buffChanges','baseAttack','baseHealth'].includes(k)?undefined:v));
test('historical v2.4.3 preserved v2.1 combat mechanics before removal of family bonuses',()=>{
  for(let a=0;a<E.STRATEGIES.length;a++)for(let b=0;b<E.STRATEGIES.length;b++){
    const boards=[a,b].map((index,side)=>E.STRATEGIES[index].core.map((id,n)=>{const u=E.createUnit(id,side+'-'+n,n%3===0);u.attack+=n;u.health+=n*2;return u;}));
    const seed=550001+a*14+b;
    const left={board:boards[0],level:6},right={board:boards[1],level:6};
    const current=E.simulateCombat(left,right,seed),previous=before.simulateCombat(left,right,seed);
    assert.equal(current.initialA.length,6);assert.equal(current.initialB.length,6);assert.ok(current.events.length>3);
    assert.deepEqual(clean(current),clean(previous),E.STRATEGIES[a].id+' × '+E.STRATEGIES[b].id);
  }
});
