'use strict';
// Keep the original full-protocol evidence intact. A directed integration report
// describes exactly what was rerun; it cannot relabel historical checks as new.
const fs=require('node:fs'),assert=require('node:assert/strict'),{sha,runtimeHashes,hashes}=require('./project-files.cjs'),H=require('./historical-sources.cjs');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
function current(){
 const q=read('docs/reports/verificacao-contas.json');
 assert.equal(q.version,'3.2.0');assert.equal(q.scope,'QA dirigido de contas e configuração; protocolos integrais 3.1.0 permanecem históricos.');
 assert.deepEqual(q.sourceHashes,runtimeHashes());assert.deepEqual(q.serverHashes,hashes(['server/index.cjs','server/rooms.cjs','server/accounts.cjs']));assert.deepEqual(q.errors,[]);
 assert.equal(q.tests.sha256,sha('docs/reports/testes.txt'));assert.match(fs.readFileSync('docs/reports/testes.txt','utf8'),/pass 268/);assert.match(fs.readFileSync('docs/reports/testes.txt','utf8'),/fail 0/);
 assert.equal(q.configurationSha256,sha('docs/reports/verificacao-configuracao.json'));const c=read('docs/reports/verificacao-configuracao.json');assert.equal(c.sources['src/engine.js'],sha('src/engine.js'));assert.equal(c.defaultEquivalent,true);assert.equal(c.results.length,4);assert.ok(c.results.every(r=>r.alerts===0));for(const r of c.results)if(fs.existsSync(r.archive))assert.equal(sha(r.archive),r.sha256);
 assert.ok(q.checks.password123&&q.checks.serverResult&&q.checks.reloginPreservesStats&&q.checks.perBotSelection&&q.checks.coloredAbilities);
 assert.deepEqual(require('../src/engine.js').CARDS,require('../balance/baselines/3.1.0.cjs').CARDS);
 for(const [file,h]of Object.entries(q.inheritedReports))assert.equal(sha(file),h,'Evidência histórica alterada: '+file);
 return q;
}
function sources(report){
 if(JSON.stringify(report.sourceHashes)===JSON.stringify(runtimeHashes()))return;
 const q=current(),known=Object.keys(q.inheritedReports).some(f=>JSON.stringify(read(f))===JSON.stringify(report));assert.ok(known,'QA anterior sem registro explícito no relatório dirigido.');
 for(const [file,h]of Object.entries(report.sourceHashes))H.source(file,h);
}
module.exports={current,sources};
