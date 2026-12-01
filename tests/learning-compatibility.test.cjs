'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const validate=require('../aprendizado/validar.cjs'),{sha}=require('../scripts/project-files.cjs');
test('historical learning results need explicit source proof and cannot pass as the current engine',()=>{
  const report=require('../aprendizado/resultados/dados.json'),model=require('../aprendizado/resultados/modelo.json');
  if(report.sources['src/engine.js']===sha('src/engine.js')){assert.equal(validate(report,model),true);return;}
  const historical=require('../aprendizado/resultados/compatibilidade.json');
  assert.throws(()=>validate(report,model),/Fontes de aprendizado divergentes/);
  assert.equal(validate(report,model,{historical}),true);
  assert.throws(()=>validate(report,model,{historical:{...historical,currentEngineSha256:'wrong'}}),/compatibilidade/);
  assert.throws(()=>validate(report,model,{historical:{...historical,sourceSnapshots:{'src/engine.js':'src/engine.js'}}}),/Fontes de aprendizado divergentes/);
});
