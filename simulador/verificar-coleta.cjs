'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,sha}=require('../scripts/project-files.cjs'),E=require('../src/engine.js'),B=require('../balance/baselines/2.8.0-tradicional.cjs'),V=require('./validar-fases.cjs');
async function main(){
  const d=require('./resultados/fases.json');assert.equal(d.engineSha256,sha('src/engine.js'));
  assert.deepEqual(E.CARDS,B.CARDS);assert.deepEqual(E.STRATEGIES,B.STRATEGIES);
  assert.equal(sha(d.raw.file),d.raw.sha256);const structured=V.validate(d),raw=await V.validateRaw(d,path.resolve(root,d.raw.file));
  const report={date:'2026-11-30',revision:'2.8.0',engineSha256:d.engineSha256,ruleControlSha256:sha('balance/baselines/2.8.0-tradicional.cjs'),dataSha256:sha('simulador/resultados/fases.json'),toolSha256:sha('simulador/verificar-coleta.cjs'),raw:{...raw,...d.raw},cardRows:structured.cardRows,cardsMatchApprovedControl:true,strategyDefinitionsPreserved:true,botPolicyPreserved:false,botPolicy:'search-v2-cards',automaticFamilyBonuses:false,note:'Four new economic discoveries; variable board limits default to seven; adaptive recruitment. Raw checks recalculate all 252 recruit/phase rows. Phase cohort has state/limit checks; full event audit is in the separate 140-lobby and mixed-lobby cohorts.'};
  fs.writeFileSync(path.join(__dirname,'resultados/verificacao-coleta.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
