'use strict';
// Historical evidence is accepted only with an explicit, hash-matching snapshot.
const assert=require('node:assert/strict'),{sha}=require('./project-files.cjs'),manifest=require('../docs/reports/historico/2.9.3/manifest.json');
const additional=require('../docs/reports/historico/3.1.0/manifest.json');
const accounts=require('../docs/reports/historico/3.2.0/manifest.json');
const recruit=require('../docs/reports/historico/3.3.0/manifest.json');
const water=require('../docs/reports/historico/3.3.1/manifest.json');
function resolveSource(file,expected){if(sha(file)===expected)return file;const snapshot=manifest.sourceSnapshots[file+'@'+expected]||additional.sourceSnapshots[file+'@'+expected]||accounts.sourceSnapshots[file+'@'+expected]||recruit.sourceSnapshots[file+'@'+expected]||water.sourceSnapshots[file+'@'+expected];assert.ok(snapshot,'Fonte histórica sem snapshot: '+file);assert.equal(sha(snapshot),expected,'Snapshot histórico alterado: '+snapshot);return snapshot;}
function source(file,expected){resolveSource(file,expected);return expected;}
function artifact(file){assert.equal(sha(file),manifest.artifacts[file],'Evidência histórica alterada: '+file);}
module.exports={source,resolveSource,artifact,manifest};
