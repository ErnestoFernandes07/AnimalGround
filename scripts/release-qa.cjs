'use strict';
// Validate each release against the sources actually tested. Old reports stay old.
const fs=require('node:fs'),assert=require('node:assert/strict'),{sha,runtimeHashes,hashes}=require('./project-files.cjs'),H=require('./historical-sources.cjs');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
function accounts(){
 const q=read('docs/reports/verificacao-contas.json');
 assert.equal(q.version,'3.2.0');assert.equal(q.scope,'QA dirigido de contas e configuração; protocolos integrais 3.1.0 permanecem históricos.');
 for(const [f,h]of Object.entries({...q.sourceHashes,...q.serverHashes}))H.source(f,h);assert.deepEqual(q.errors,[]);
 H.source('docs/reports/testes.txt',q.tests.sha256);
 assert.equal(q.configurationSha256,sha('docs/reports/verificacao-configuracao.json'));const c=read('docs/reports/verificacao-configuracao.json');H.source('src/engine.js',c.sources['src/engine.js']);assert.equal(c.defaultEquivalent,true);assert.equal(c.results.length,4);assert.ok(c.results.every(r=>r.alerts===0));for(const r of c.results)if(fs.existsSync(r.archive))assert.equal(sha(r.archive),r.sha256);
 assert.ok(q.checks.password123&&q.checks.serverResult&&q.checks.reloginPreservesStats&&q.checks.perBotSelection&&q.checks.coloredAbilities);
 assert.deepEqual(require('../balance/baselines/3.2.0.cjs').CARDS,require('../balance/baselines/3.1.0.cjs').CARDS);
 for(const [file,h]of Object.entries(q.inheritedReports))H.source(file,h);
 return q;
}
function golden(){
 accounts();const q=read('docs/reports/verificacao-douradas.json');assert.equal(q.version,'3.3.0');
 assert.equal(q.scope,'QA de douradas e Marés 3.3; contas 3.2 e protocolos não repetidos permanecem históricos.');
 for(const [f,h]of Object.entries({...q.sourceHashes,...q.serverHashes}))H.source(f,h);assert.deepEqual(q.errors,[]);
 H.source('docs/reports/testes.txt',q.tests.sha256);assert.ok(q.tests.passed>=282);
 for(const [f,h]of Object.entries(q.currentReports))H.source(f,h);
 const m=read(H.resolveSource('docs/reports/verificacao-mares.json',q.currentReports['docs/reports/verificacao-mares.json']));assert.deepEqual(m.sourceHashes,q.sourceHashes);assert.ok(m.tripleDiscoveryReserved);assert.ok(m.checks.every(c=>c.goldenCrab&&c.uncappedTide&&c.shrimpPortrait));
 for(const [f,h]of Object.entries(q.historicalReports))H.source(f,h);return q;
}
function recruit(){
 golden();const q=read('docs/reports/verificacao-recrutamento.json');assert.equal(q.version,'3.3.1');
 for(const [f,h]of Object.entries({...q.sourceHashes,...q.serverHashes}))H.source(f,h);assert.deepEqual(q.errors,[]);
 H.source('docs/reports/testes.txt',q.tests.sha256);const t=fs.readFileSync(H.resolveSource('docs/reports/testes.txt',q.tests.sha256),'utf8');assert.match(t,new RegExp('pass '+q.tests.passed+'\\b'));assert.match(t,/fail 0/);assert.ok(q.tests.passed>=291);
 assert.ok(q.checks.directTideDrop&&q.checks.cancelPreservesHand&&q.checks.frozenRefill&&q.checks.password123&&q.checks.staleServerMessage);
 assert.equal(q.lobbiesSha256,sha('docs/reports/verificacao-recrutamento-lobbies.json'));
 const l=read('docs/reports/verificacao-recrutamento-lobbies.json');for(const [f,h]of Object.entries(l.sources))H.source(f,h);assert.equal(l.results.length,2);for(const r of l.results){assert.equal(r.alerts,0);assert.ok(r.refills>0);if(fs.existsSync(r.archive))assert.equal(sha(r.archive),r.sha256);}
 for(const [f,h]of Object.entries(q.historicalReports))H.source(f,h);return q;
}
function current(){
 recruit();const q=read('docs/reports/verificacao-aquaticos-340.json');assert.equal(q.version,require('../package.json').version);
 assert.deepEqual(q.sourceHashes,runtimeHashes());assert.deepEqual(q.serverHashes,hashes(['server/index.cjs','server/rooms.cjs','server/accounts.cjs']));assert.deepEqual(q.errors,[]);
 assert.equal(q.tests.sha256,sha('docs/reports/testes.txt'));const t=fs.readFileSync('docs/reports/testes.txt','utf8');assert.match(t,new RegExp('pass '+q.tests.passed+'\\b'));assert.match(t,/fail 0/);assert.ok(q.tests.passed>=300);
 for(const [f,h]of Object.entries(q.currentReports))assert.equal(sha(f),h);for(const [f,h]of Object.entries(q.historicalReports))H.source(f,h);
 const m=read('docs/reports/verificacao-mares.json');assert.ok(m.leviathanCounter&&m.tripleDiscoveryReserved);assert.deepEqual(m.sourceHashes,q.sourceHashes);
 assert.ok(q.checks.explicitInheritance&&q.checks.allSummoners&&q.checks.tideCounterAndTriples&&q.checks.legacySaves);return q;
}
function sources(report){
 if(JSON.stringify(report.sourceHashes)===JSON.stringify(runtimeHashes()))return;
 const q=current(),known=Object.keys(q.historicalReports).some(f=>JSON.stringify(read(f))===JSON.stringify(report));assert.ok(known,'QA anterior sem registro explícito no relatório dirigido.');
 for(const [file,h]of Object.entries(report.sourceHashes))H.source(file,h);
}
module.exports={current,sources,accounts};
