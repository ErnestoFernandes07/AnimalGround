'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib'),readline=require('node:readline');
const phases=['early','mid','late'],near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`),rate=x=>assert.ok(x===null||(Number.isFinite(x)&&x>=0&&x<=1));
function validate(d){
  assert.equal(d.kind,'phase-analysis');assert.equal(d.schema,1);assert.match(d.engineSha256,/^[a-f0-9]{64}$/);assert.equal(d.counts.games,d.parameters.games);assert.deepEqual(d.phases.map(p=>p.id),phases);
  assert.equal(d.phases.reduce((n,p)=>n+p.playerTurns,0),d.counts.playerTurns);assert.equal(d.phases.reduce((n,p)=>n+p.championTurns,0),d.counts.rounds);assert.equal(d.phases.reduce((n,p)=>n+p.combatTurns/2+p.ghostTurns,0),d.counts.combats);
  assert.equal(d.strategyOutcomes.reduce((n,s)=>n+s.entries,0),d.counts.games*8);assert.equal(d.strategyOutcomes.reduce((n,s)=>n+s.wins,0),d.counts.games);assert.equal(d.champions.dominance.reduce((n,s)=>n+s.wins,0),d.counts.games);
  const ids=d.cards.filter(c=>c.phase==='early').map(c=>c.id).sort();assert.ok(ids.length>0);assert.equal(new Set(ids).size,ids.length);
  for(const p of d.phases){assert.equal(p.playerTurns,p.combatTurns+p.ghostTurns);assert.equal(p.combatTurns%2,0);assert.deepEqual(d.cards.filter(c=>c.phase===p.id).map(c=>c.id).sort(),ids);assert.ok(p.lowerBodyWins+p.lowerBodyTies<=p.lowerBodyTurns);if(p.lowerBodyTurns)near(p.lowerBodyScore,(p.lowerBodyWins+.5*p.lowerBodyTies)/p.lowerBodyTurns);
    for(const c of d.cards.filter(c=>c.phase===p.id)){for(const field of ['boardTurns','copyTurns','handTurns','distinctLobbies','combatTurns','championTurns','championLobbies','championAbsentAtFinal'])assert.ok(Number.isInteger(c[field])&&c[field]>=0);assert.ok(c.copyTurns>=c.boardTurns&&c.boardTurns>=c.combatTurns);assert.ok(c.championAbsentAtFinal<=c.championLobbies&&c.championLobbies<=d.counts.games);assert.ok(c.championTurns<=c.boardTurns&&c.boardTurns<=p.playerTurns);near(c.championPresence,p.championTurns?c.championTurns/p.championTurns:0);near(c.nonChampionPresence,p.playerTurns>p.championTurns?(c.boardTurns-c.championTurns)/(p.playerTurns-p.championTurns):0);rate(c.combatScore);rate(c.matchedCoverage);if(c.combatCi95){c.combatCi95.forEach(rate);assert.ok(c.combatCi95[0]<=c.combatCi95[1]);}else assert.equal(c.combatTurns,0);assert.ok(c.adjustedScoreDelta===null||Math.abs(c.adjustedScoreDelta)<=1);}
  }
  for(const k of d.keys){assert.equal(k.pivotCandidates,k.pivotObservable+k.pivotCensored);assert.ok(k.pivotConverted+k.pivotDied<=k.pivotObservable);assert.ok(k.retainedAt2<=k.observedAt2);}
  for(const e of d.echoes)assert.ok(e.usableTurns<=e.turns);
  for(const c of [...d.counterfactuals.effects,...d.counterfactuals.normalized]){assert.ok(c.snapshots<=c.population&&c.lobbies<=c.snapshots);rate(c.full);rate(c.without??c.normal);near(c.delta,c.full-(c.without??c.normal));assert.ok(c.ci95.length===2&&c.ci95[0]<=c.ci95[1]&&c.ci95.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));}
  return {games:d.counts.games,playerTurns:d.counts.playerTurns,cardRows:d.cards.length};
}
async function validateRaw(d,file){
  const lines=readline.createInterface({input:fs.createReadStream(file).pipe(zlib.createGunzip()),crlfDelay:Infinity}),seen=new Set(),totals=new Map(),counts={games:0,turns:0};
  for await(const line of lines){const g=JSON.parse(line);assert.ok(!seen.has(g.seed));seen.add(g.seed);assert.deepEqual(g.players.map(p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);assert.equal(g.players.find(p=>p.rank===1).id,g.champion);const turns=new Set();
    for(const r of g.rows){const key=r.player+':'+r.round;assert.ok(!turns.has(key));turns.add(key);assert.equal(r.rank,g.players.find(p=>p.id===r.player).rank);assert.equal(r.seed,g.seed);assert.equal(r.phase,r.round<=4?'early':r.round<=9?'mid':'late');assert.equal(new Set(r.cards).size,r.cards.length);assert.deepEqual(r.cards,[...new Set(r.units.map(u=>u[0]))]);assert.equal(r.total,r.units.reduce((n,u)=>n+u[1]+u[2],0));assert.ok([0,.5,1].includes(r.score));
      for(const id of new Set([...r.cards,...r.hand,...r.gains.map(g=>g.source)])){const k=r.phase+'|'+id,v=totals.get(k)||{board:0,copies:0,hand:0,champion:0,combat:0,score:0,gains:0,championGains:0};if(r.cards.includes(id)){v.board++;v.copies+=r.units.filter(u=>u[0]===id).length;if(r.rank===1)v.champion++;if(!r.ghost){v.combat++;v.score+=r.score;}}if(r.hand.includes(id))v.hand++;for(const gain of r.gains.filter(g=>g.source===id)){v.gains+=gain.value;if(r.rank===1)v.championGains+=gain.value;}totals.set(k,v);}counts.turns++;
    }counts.games++;
  }
  assert.equal(counts.games,d.counts.games);assert.equal(counts.turns,d.counts.playerTurns);
  for(const c of d.cards){const v=totals.get(c.phase+'|'+c.id)||{board:0,copies:0,hand:0,champion:0,combat:0,score:0,gains:0,championGains:0};assert.equal(c.boardTurns,v.board);assert.equal(c.copyTurns,v.copies);assert.equal(c.handTurns,v.hand);assert.equal(c.championTurns,v.champion);assert.equal(c.combatTurns,v.combat);assert.equal(c.retainedBuffs,v.gains);assert.equal(c.retainedChampionBuffs,v.championGains);if(v.combat)near(c.combatScore,v.score/v.combat);}
  return counts;
}
module.exports={validate,validateRaw};if(require.main===module)(async()=>{const d=JSON.parse(fs.readFileSync(process.argv[2]||'simulador/resultados/fases.json','utf8'));console.log(validate(d));if(process.argv[3])console.log(await validateRaw(d,process.argv[3]));})().catch(e=>{console.error(e);process.exitCode=1;});
