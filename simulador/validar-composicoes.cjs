'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{root,sha}=require('../scripts/project-files.cjs'),{validate}=require('./composicoes-relatorio.cjs');
function check(d){validate(d);assert.equal(d.engineSha256,sha('src/engine.js'));assert.equal(d.detectorSha256,sha('simulador/composicoes.cjs'));assert.equal(d.toolSha256,sha('simulador/composicoes-relatorio.cjs'));assert.equal(d.phaseSha256,sha(d.phaseFile));if(fs.existsSync(path.join(root,d.raw.file)))assert.equal(d.raw.sha256,sha(d.raw.file));return d.counts;}
module.exports=check;if(require.main===module)console.log(JSON.stringify(check(require('./resultados/composicoes.json'))));
