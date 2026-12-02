'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {root,sha}=require('../scripts/project-files.cjs');
function validate(d){
  assert.equal(d.schema,1);assert.equal(d.kind,'conventional-bot-comparison');require('../scripts/historical-sources.cjs').source('src/engine.js',d.engineSha256);assert.equal(d.baselineSha256,sha('balance/baselines/2.8.0-tradicional.cjs'));
  for(const [file,hash]of Object.entries(d.sources))require('../scripts/historical-sources.cjs').source(file,hash);
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`),mean=a=>a.reduce((n,x)=>n+x,0)/a.length;
  assert.equal(d.games.length,d.parameters.pairs*2);assert.equal(d.counts.lobbies,d.games.length);assert.equal(d.counts.seedPairs,d.parameters.pairs);
  for(let i=0;i<d.parameters.pairs;i++)for(let flip=0;flip<2;flip++){
    const g=d.games[i*2+flip];assert.equal(g.seed,d.parameters.seed+i);assert.equal(g.flip,flip);assert.deepEqual(g.players.map(p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);
    for(const policy of ['search','legacy'])assert.equal(g.players.filter(p=>p.policy===policy).length,4);
    assert.equal(g.alerts,0);assert.equal(g.tiebreak,false);assert.ok(g.position.newScore>=0&&g.position.newScore<=1);assert.ok(g.position.legacyScore>=0&&g.position.legacyScore<=1);near(g.position.delta,g.position.newScore-g.position.legacyScore);
    if(flip)for(const p of g.players)assert.notEqual(p.policy,d.games[i*2].players.find(q=>q.id===p.id).policy);
  }
  for(const policy of ['search','legacy']){
    const p=d.games.flatMap(g=>g.players.filter(p=>p.policy===policy)),s=d.stats[policy];assert.equal(s.entries,p.length);near(s.placement,mean(p.map(x=>x.rank)));assert.equal(s.wins,p.filter(x=>x.rank===1).length);assert.equal(s.top4,p.filter(x=>x.rank<=4).length);
  }
  near(d.placementImprovement.mean,d.stats.legacy.placement-d.stats.search.placement);near(d.position.delta,mean(d.games.map(g=>g.position.delta)));
  for(const interval of [d.placementImprovement.ci95,d.position.ci95])assert.ok(interval.length===2&&interval.every(Number.isFinite)&&interval[0]<=interval[1]);
  assert.equal(d.position.snapshots,d.games.length);assert.equal(d.position.combats,d.games.reduce((n,g)=>n+g.position.combats,0));assert.equal(d.counts.alerts,0);assert.equal(d.counts.safetyLimits,0);assert.equal(d.stats.search.goldWithoutFreeze,0);assert.equal(d.counts.searchTurns,d.stats.search.turns);
  if(fs.existsSync(path.resolve(root,d.raw.file))){assert.equal(sha(d.raw.file),d.raw.sha256);const raw=JSON.parse(fs.readFileSync(path.resolve(root,d.raw.file),'utf8'));assert.deepEqual(raw.stats,d.stats);assert.equal(raw.games.flatMap(g=>g.reports).reduce((n,r)=>n+r.combats,0),d.counts.searchCombats);}
  return {lobbies:d.counts.lobbies,placementImprovement:d.placementImprovement,position:d.position};
}
module.exports=validate;if(require.main===module)console.log(JSON.stringify(validate(require('../docs/reports/bots.json'))));
