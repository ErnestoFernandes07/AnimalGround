'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
function validate(data){
  assert.equal(data.schema,1);assert.match(data.date,/^\d{4}-\d{2}-\d{2}$/);for(const key of ['engineSha256','toolSha256','auditorSha256'])assert.match(data[key],/^[a-f0-9]{64}$/);
  assert.ok(Array.isArray(data.games)&&data.games.length>0);const n=data.games.length,s=data.stats;
  assert.equal(n,s.games);assert.equal(n,data.parameters.games);assert.equal(s.players,n*8);assert.equal(new Set(data.games.map(g=>g.seed)).size,n);assert.ok(s.auditedCombats<=s.combats);
  assert.equal(s.strategies.reduce((a,b)=>a+b.wins,0),n);assert.equal(s.strategies.reduce((a,b)=>a+b.entries,0),n*8);assert.equal(s.dominance.reduce((a,b)=>a+b.wins,0),n);
  for(const g of data.games){
    assert.equal(g.players.length,8);assert.deepEqual(g.players.map(p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);const c=g.champion;assert.equal(g.players.find(p=>p.id===c.id)?.rank,1);
    assert.ok(c.board.length>=1&&c.board.length<=(data.parameters.rules?.maxBoard||7));assert.equal(c.attack,c.board.reduce((a,b)=>a+b.attack,0));assert.equal(c.health,c.board.reduce((a,b)=>a+b.health,0));assert.equal(c.total,c.attack+c.health);
    assert.equal(c.lastCombat.total,c.lastCombat.survivors.reduce((a,b)=>a+b.attack+b.health,0));assert.ok(g.audited<=g.combats);
    for(const u of c.board){assert.equal(typeof u.cardId,'string');assert.ok(Number.isInteger(u.attack)&&u.attack>=0&&Number.isInteger(u.health)&&u.health>0);}
    assert.ok(Number.isInteger(g.rounds)&&g.rounds>=1&&g.rounds<=35);assert.equal(g.roundRows.length,g.rounds);
  }
  for(const key of ['combats','events','attacks','summons'])assert.equal(s[key],data.games.reduce((a,b)=>a+b[key],0));assert.equal(s.auditedCombats,data.games.reduce((a,b)=>a+b.audited,0));assert.equal(s.alerts,data.games.reduce((a,b)=>a+b.issues.length,0));
  assert.ok(Math.abs(s.championStats.total.mean-data.games.reduce((a,b)=>a+b.champion.total,0)/n)<1e-9);
  return {games:n,players:n*8,audited:s.auditedCombats,alerts:s.alerts};
}
module.exports=validate;
if(require.main===module){try{const file=process.argv[2]||'simulador/resultados/dados.json';console.log(JSON.stringify(validate(JSON.parse(fs.readFileSync(file,'utf8')))));}catch(e){console.error('Dados inválidos: '+e.message);process.exitCode=1;}}
