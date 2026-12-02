'use strict';
const assert=require('node:assert/strict');
function validate(d){
 assert.equal(d.schema,1);assert.equal(d.kind,'controlled-composition-laboratory-report');
 assert.equal(d.scenarios.length,3);assert.equal(d.config.compositions.length,4);
 assert.equal(d.counts.participants,d.counts.lobbies*8);assert.equal(d.counts.botCalls,0);
 assert.equal(d.counts.issues,0);
 assert.equal(d.counts.participants,d.participants.length);
 assert.ok(d.sources['src/engine.js'].length===64);
 for(const s of d.scenarios){
  assert.equal(s.summaries.reduce((n,r)=>n+r.n,0),s.lobbies*8);
  assert.equal(s.summaries.reduce((n,r)=>n+r.champions,0),s.lobbies);
  for(const r of s.summaries){
   assert.equal(r.reached+r.deadBeforeCore+r.endedBeforeCore,r.n);
   assert.equal(r.lifeLost.n,r.reached);
   assert.ok(r.reached>=r.strong);
   if(r.reached)assert.ok(r.lifeLost.min>=0&&r.lifeLost.max<40);
   const l=r.projected.coreLedger;
   if(l)assert.equal(r.projected.coreNet,l.purchases+l.upgrades+l.refreshes-l.sales);
  }
  assert.equal(s.projection.rows.length,64);
  assert.equal(s.projection.matchups.length,24);
  for(const m of s.projection.matchups){assert.equal(m.scores.length,32);assert.equal(m.wins+m.ties+m.losses,64);assert.ok(m.scores.every(x=>x>=0&&x<=1));}
 }
 return true;
}
module.exports={validate};
