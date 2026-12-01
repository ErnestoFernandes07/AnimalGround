'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {sourceHashes,deserialize}=require('./treinar.cjs');
const {aggregate,paired}=require('./metricas.cjs');
const {POINTS}=require('./ambiente.cjs');
function validate(report,model,{historical}={}){
  const expected=sourceHashes();
  if(historical){
    const {sha}=require('../scripts/project-files.cjs');
    assert.equal(historical.status,'historical');
    assert.equal(historical.currentEngineSha256,expected['src/engine.js'],'Revisar a compatibilidade após mudar novamente o motor.');
    assert.equal(historical.engineSha256,report.sources['src/engine.js']);
    for(const [source,snapshot]of Object.entries(historical.sourceSnapshots)){
      assert.ok(Object.hasOwn(expected,source));expected[source]=sha(snapshot);
    }
  }
  assert.equal(report.schema,1);assert.deepEqual(report.sources,expected,'Fontes de aprendizado divergentes.');
  assert.equal(report.architecture.networks,4);assert.equal(report.architecture.totalParameters,4*report.architecture.parametersPerNetwork);
  assert.deepEqual(report.reward.points,POINTS);assert.equal(report.history[0].trainedGames,0);
  assert.ok(report.history.some(h=>h.trainedGames===report.bestAt));
  for(let i=1;i<report.history.length;i++)assert.ok(report.history[i].trainedGames>report.history[i-1].trainedGames);
  for(const evaluation of [...report.history.map(h=>h.validation),...(report.holdout?[report.holdout.initial,report.holdout.trained]:[])]){
    assert.equal(evaluation.games,evaluation.gamesData.length);assert.equal(evaluation.seedEnd,evaluation.seedStart+evaluation.games-1);
    evaluation.gamesData.forEach((game,i)=>{
      assert.equal(game.seed,evaluation.seedStart+i);assert.equal(game.players.length,8);
      assert.deepEqual(game.players.map(p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);
      assert.equal(game.players.filter(p=>p.agent.startsWith('rl-')).length,4);
      game.players.forEach(p=>assert.equal(p.points,POINTS[p.rank-1]));
      assert.equal(game.alerts,0);assert.ok(game.audited<=game.combats);
    });
    const recomputed=aggregate(evaluation.gamesData);
    for(const key of Object.keys(recomputed))assert.deepEqual(evaluation[key],recomputed[key],'Métrica divergente: '+key);
  }
  if(report.holdout){assert.deepEqual(report.holdout.comparison,paired(report.holdout.initial.gamesData,report.holdout.trained.gamesData));
    assert.equal(report.holdout.selectedAt,report.bestAt);
    assert.ok(report.holdout.initial.seedStart>report.config.validationSeed+report.config.evaluationGames);
  }
  assert.equal(report.trainingGames,report.batches.reduce((s,b)=>s+b.stats.games,0));
  assert.equal(report.trainingDecisions,report.batches.reduce((s,b)=>s+b.stats.decisions,0));
  assert.equal(report.trainingRounds,report.batches.reduce((s,b)=>s+b.stats.rounds,0));
  assert.equal(report.gradientSamples,report.batches.reduce((s,b)=>s+Object.values(b.learning).reduce((n,x)=>n+x.gradientSamples,0),0));
  for(const id of ['rl-1','rl-2','rl-3','rl-4'])assert.equal(report.networkStats[id].optimizerSteps,report.batches.reduce((s,b)=>s+b.learning[id].updates,0));
  if(model){assert.deepEqual(model.sources,report.sources);assert.equal(model.trainedGames,report.bestAt);
    if(historical){
      // Verify original serialized dimensions and optimizer without loading old
      // weights into the current (expanded) catalogue's incompatible network.
      assert.equal(Object.keys(model.networks).length,4);
      for(const n of Object.values(model.networks)){
        assert.equal(n.input,report.architecture.input);assert.equal(n.hidden,report.architecture.hidden);assert.equal(n.output,report.architecture.outputs);
        const size=(n.input+1)*n.hidden+(n.hidden+1)*n.output;assert.equal(size,report.architecture.parametersPerNetwork);
        for(const k of ['weights','m','v']){assert.equal(n[k].length,size);assert.ok(n[k].every(Number.isFinite));}
        assert.ok(Number.isInteger(n.steps)&&n.steps>=0);
      }
    }else{
      const networks=deserialize(model.networks,model.config);assert.equal(Object.keys(networks).length,4);
      Object.values(networks).forEach(n=>assert.equal(n.size,report.architecture.parametersPerNetwork));
    }
  }
  return true;
}
module.exports=validate;
if(require.main===module){try{
  const file=process.argv.slice(2).find(a=>!a.startsWith('--'))||path.join(__dirname,'resultados/dados.json'),model=path.join(path.dirname(file),'modelo.json');
  const historical=process.argv.includes('--historical')?JSON.parse(fs.readFileSync(path.join(path.dirname(file),'compatibilidade.json'),'utf8')):undefined;
  validate(JSON.parse(fs.readFileSync(file,'utf8')),fs.existsSync(model)?JSON.parse(fs.readFileSync(model,'utf8')):undefined,{historical});console.log('Aprendizado: fontes, pesos, recompensas, avaliações, denominadores e contadores conferidos.'+(historical?' Resultado histórico; não compatível com as regras atuais.':''));
}catch(e){console.error(e);process.exitCode=1;}}
