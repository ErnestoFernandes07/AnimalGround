'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {Environment,POINTS}=require('./ambiente.cjs');
const {Network,Random}=require('./rede.cjs');
const {STATE_SIZE,ACTION_SIZE}=require('./features.cjs');
const {compactGame,aggregate,paired}=require('./metricas.cjs');
const defaults=require('./config.json');
const root=path.resolve(__dirname,'..');
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const sourceFiles=['src/engine.js','aprendizado/ambiente.cjs','aprendizado/features.cjs','aprendizado/rede.cjs','aprendizado/metricas.cjs','aprendizado/treinar.cjs','aprendizado/config.json'];
const sourceHashes=()=>Object.fromEntries(sourceFiles.map(p=>[p,hash(p)]));
const makeNetworks=c=>Object.fromEntries([1,2,3,4].map(i=>['rl-'+i,new Network({seed:c.modelSeed+i,hidden:c.hidden})]));
const serialize=nets=>Object.fromEntries(Object.entries(nets).map(([id,n])=>[id,n.toJSON()]));
const deserialize=(data,c)=>Object.fromEntries(Object.entries(data).map(([id,data])=>[id,new Network({hidden:c.hidden,data})]));
function playGame(seed,networks,{training=false,config=defaults,trace=false}={}){
  const env=new Environment({seed,maxActions:config.maxActions,trace}),rng=new Random((seed^0x9e3779b9)>>>0);
  const samples=Object.fromEntries(Object.keys(networks).map(k=>[k,[]]));
  while(!env.done){const observation=env.observe(),network=networks[observation.agent],decision=network.choose(observation,rng);
    if(training&&observation.actions.length>1)samples[observation.agent].push({observation,index:decision.index,logp:decision.logp,value:decision.value});
    env.step(decision.action);
  }
  const game=compactGame(env.result());
  for(const p of game.players)if(samples[p.agent])for(const s of samples[p.agent])s.return=p.points/100;
  if(game.alerts)throw Error('Auditoria encontrou '+game.alerts+' alertas na seed '+seed);
  return {game,samples};
}
async function evaluate(networks,config,start,count,{auditGames=2,progress}={}){
  const games=[];
  for(let i=0;i<count;i++){games.push(playGame(start+i,networks,{config,trace:i<auditGames}).game);
    if(progress&&(i+1)%28===0)progress(i+1,count);await new Promise(r=>setImmediate(r));}
  return {seedStart:start,seedEnd:start+count-1,...aggregate(games),gamesData:games};
}
function writeJSON(file,data){fs.writeFileSync(file+'.tmp',JSON.stringify(data)+'\n');fs.renameSync(file+'.tmp',file);}
function checkConfig(c){
  for(const key of ['games','batchGames','evaluationEvery','evaluationGames','holdoutGames','maxSamples','batchSize','epochs','hidden','maxActions'])
    assert.ok(Number.isInteger(c[key])&&c[key]>0&&c[key]<=100000, 'Configuração inválida: '+key);
  assert.ok(c.games<=10000&&c.evaluationGames<=1000&&c.holdoutGames<=1000,'Limite de execução excedido.');
  assert.ok(c.hidden<=128&&c.epochs<=10&&c.maxActions<=256,'Arquitetura/turno fora dos limites.');
  assert.ok(c.learningRate>0&&c.learningRate<=.01&&c.clip>0&&c.clip<1,'Hiperparâmetros inválidos.');
  const ranges=[[c.seed,c.seed+c.games-1],[c.validationSeed,c.validationSeed+c.evaluationGames-1],[c.holdoutSeed,c.holdoutSeed+c.holdoutGames-1]];
  ranges.forEach(([a,b])=>assert.ok(Number.isInteger(a)&&a>=1&&b<4294967296,'Seed fora dos limites.'));
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)assert.ok(ranges[i][1]<ranges[j][0]||ranges[j][1]<ranges[i][0],'Treino, validação e teste precisam de seeds separadas.');
}
async function main(){
  const args=process.argv.slice(2),option=(key,d)=>{const i=args.indexOf('--'+key);return i<0?d:args[i+1];};
  if(args.includes('--help')){console.log('node aprendizado/treinar.cjs [--games 512] [--batch-games 16] [--eval-every 64] [--eval-games 56] [--holdout-games 112] [--out PASTA] [--publish]\nRetomar: --resume PASTA/checkpoint.json --games 512 (partidas adicionais).\nCtrl+C salva ao fim do lote atual; nenhum serviço remoto.');return;}
  const resume=option('resume'),saved=resume?JSON.parse(fs.readFileSync(path.resolve(resume),'utf8')):null;
  const config={...(saved?.config||defaults)};
  for(const [arg,key]of Object.entries({'games':'games','batch-games':'batchGames','eval-every':'evaluationEvery','eval-games':'evaluationGames','holdout-games':'holdoutGames','seed':'seed'})){
    if(option(arg)!==undefined){assert.ok(!saved||key==='games','Ao retomar, apenas --games pode alterar a configuração.');config[key]=Number(option(arg));}
  }
  checkConfig(config);
  const trainingEnd=config.seed+(saved?.report.trainingGames||0)+config.games-1;
  const testStart=config.holdoutSeed+(saved?.report.holdoutRuns||0)*config.holdoutGames;
  assert.ok(trainingEnd<config.validationSeed&&config.validationSeed+config.evaluationGames<=config.holdoutSeed,
    'Reserve faixas crescentes e separadas para treino, validação e teste.');
  assert.ok(testStart+config.holdoutGames<4294967296,'Faixa de teste esgotada.');
  const sources=sourceHashes();if(saved)assert.deepEqual(saved.sources,sources,'As fontes mudaram. Inicie uma nova execução; não misture evidências.');
  const out=path.resolve(root,option('out',saved?path.dirname(path.resolve(resume)):path.join('aprendizado','execucoes',new Date().toISOString().replace(/[:.]/g,'-'))));
  if(!saved&&fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Pasta de saída não vazia. Use outra pasta ou --resume.');
  fs.mkdirSync(out,{recursive:true});
  let networks=saved?deserialize(saved.networks,config):makeNetworks(config),rng=new Random(saved?.rng||config.modelSeed);
  let report=saved?.report||{schema:1,created:new Date().toISOString(),status:'running',sources,config,
    algorithm:'PPO residual, quatro redes actor-critic independentes, prior heurístico congelado, retorno terminal sem desconto (gamma=1).',
    architecture:{networks:4,input:STATE_SIZE,hidden:config.hidden,actionFeatures:ACTION_SIZE,outputs:ACTION_SIZE+1,
      parametersPerNetwork:networks['rl-1'].size,totalParameters:networks['rl-1'].size*4,activation:'tanh',optimizer:'Adam'},
    reward:{points:POINTS,normalization:100,intermediate:0},trainingGames:0,trainingDecisions:0,trainingRounds:0,gradientSamples:0,
    trainingBatches:0,history:[],batches:[],bestAt:0,holdoutRuns:0,elapsedSeconds:0};
  let best=saved?.best||serialize(networks);const target=report.trainingGames+config.games,started=Date.now(),previousElapsed=report.elapsedSeconds;
  report.status='running';report.config=config;report.targetGames=target;report.holdout=null;
  let stop=false;process.on('SIGINT',()=>{stop=true;console.log('Parada solicitada: concluindo o lote e salvando.');});
  const publish=args.includes('--publish');
  function persist(){
    report.elapsedSeconds=previousElapsed+(Date.now()-started)/1000;
    report.networkStats=Object.fromEntries(Object.entries(networks).map(([id,n])=>[id,{parameters:n.size,optimizerSteps:n.steps,weightL2:Math.sqrt(n.weights.reduce((s,w)=>s+w*w,0))}]));
    const checkpoint={schema:1,sources,config,networks:serialize(networks),best,rng:rng.state,report};
    writeJSON(path.join(out,'checkpoint.json'),checkpoint);writeJSON(path.join(out,'dados.json'),report);
    require('./relatorio.cjs')(report,out);
    if(publish){const dest=path.join(__dirname,'resultados');fs.mkdirSync(dest,{recursive:true});
      writeJSON(path.join(dest,'dados.json'),report);require('./relatorio.cjs')(report,dest);
      writeJSON(path.join(dest,'modelo.json'),{schema:1,sources,config,trainedGames:report.bestAt,networks:best});
    }
  }
  if(!report.history.length){
    console.log('Avaliando as quatro redes iniciais, antes de qualquer atualização…');
    const validation=await evaluate(networks,config,config.validationSeed,config.evaluationGames,{progress:(a,b)=>console.log(`Inicial: ${a}/${b}`)});
    report.history.push({trainedGames:0,validation});persist();
  }
  while(report.trainingGames<target&&!stop){
    const collected=Object.fromEntries(Object.keys(networks).map(k=>[k,[]])),games=[];
    const count=Math.min(config.batchGames,target-report.trainingGames);
    for(let i=0;i<count;i++){
      const result=playGame(config.seed+report.trainingGames+i,networks,{training:true,config,trace:i===0&&report.trainingBatches===0});
      games.push(result.game);for(const id of Object.keys(networks))collected[id].push(...result.samples[id]);
      await new Promise(r=>setImmediate(r));
    }
    const learning={};for(const [id,n]of Object.entries(networks))learning[id]=n.train(collected[id],rng,config);
    report.trainingGames+=count;report.trainingBatches++;
    report.trainingDecisions+=games.reduce((s,g)=>s+g.decisions,0);report.trainingRounds+=games.reduce((s,g)=>s+g.rounds,0);
    report.gradientSamples+=Object.values(learning).reduce((s,g)=>s+g.gradientSamples,0);
    const stats=aggregate(games);report.batches.push({trainedGames:report.trainingGames,seedStart:games[0].seed,seedEnd:games.at(-1).seed,stats,learning});
    console.log(`Treino ${report.trainingGames}/${target} · colocação RL ${stats.learners.meanRank.toFixed(3)} · vitórias ${stats.learners.wins}/${stats.learners.entries} · atualizações/rede ${networks['rl-1'].steps}`);
    const lastEval=report.history.at(-1).trainedGames;
    if(report.trainingGames-lastEval>=config.evaluationEvery||report.trainingGames===target||stop){
      const validation=await evaluate(networks,config,config.validationSeed,config.evaluationGames,{progress:(a,b)=>console.log(`Validação: ${a}/${b}`)});
      report.history.push({trainedGames:report.trainingGames,validation});
      const bestScore=report.history.find(h=>h.trainedGames===report.bestAt).validation.learners.meanPoints;
      if(validation.learners.meanPoints>bestScore){best=serialize(networks);report.bestAt=report.trainingGames;}
      console.log(`Validação ${report.trainingGames}: colocação ${validation.learners.meanRank.toFixed(3)}, pontos ${validation.learners.meanPoints.toFixed(2)}; melhor checkpoint ${report.bestAt}.`);
    }
    persist();
  }
  if(!stop){
    // The final test is never used to pick weights. A resumed run gets new test seeds.
    const seed=config.holdoutSeed+report.holdoutRuns*config.holdoutGames;
    console.log('Teste reservado: inicial e checkpoint escolhido, sem atualizar pesos…');
    const initial=await evaluate(makeNetworks(config),config,seed,config.holdoutGames,{progress:(a,b)=>console.log(`Teste inicial: ${a}/${b}`)});
    const trained=await evaluate(deserialize(best,config),config,seed,config.holdoutGames,{progress:(a,b)=>console.log(`Teste treinado: ${a}/${b}`)});
    report.holdout={selectedAt:report.bestAt,initial,trained,comparison:paired(initial.gamesData,trained.gamesData)};report.holdoutRuns++;
  }
  report.status=stop?'stopped':'complete';persist();
  console.log(JSON.stringify({out,trainingGames:report.trainingGames,trainingDecisions:report.trainingDecisions,bestAt:report.bestAt,holdout:report.holdout?.comparison,status:report.status}));
}
module.exports={playGame,evaluate,makeNetworks,serialize,deserialize,sourceHashes,checkConfig};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
