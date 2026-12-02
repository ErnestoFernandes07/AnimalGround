'use strict';
// Historical evidence is accepted only with an explicit, hash-matching snapshot.
const assert=require('node:assert/strict'),{sha}=require('./project-files.cjs'),manifest=require('../docs/reports/historico/2.9.3/manifest.json');
function source(file,expected){if(sha(file)===expected)return expected;const snapshot=manifest.sourceSnapshots[file+'@'+expected];assert.ok(snapshot,'Fonte histórica sem snapshot: '+file);assert.equal(sha(snapshot),expected,'Snapshot histórico alterado: '+snapshot);return expected;}
function artifact(file){assert.equal(sha(file),manifest.artifacts[file],'Evidência histórica alterada: '+file);}
module.exports={source,artifact,manifest};
