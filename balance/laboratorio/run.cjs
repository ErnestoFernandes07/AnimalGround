'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {hash,atomic}=require('../../simulador/app/io.cjs');
const root=path.resolve(__dirname,'../..');
async function run({games=24,seed=16100001,out}={}){
 assert.ok(Number.isInteger(games)&&games>0);assert.ok(Number.isInteger(seed)&&seed>0);
 const id=out||('laboratorio-'+new Date().toISOString().replace(/[^0-9]/g,''));
 const directory=path.resolve(root,'simulador/execucoes',id);
 assert.ok(directory.startsWith(path.join(root,'simulador/execucoes')+path.sep));
 assert.ok(!fs.existsSync(directory),'A execução deve usar uma pasta nova.');
 fs.mkdirSync(path.join(directory,'runtime'),{recursive:true});
 const runtime=path.join(directory,'runtime');
 const sources=['src/engine.js','balance/laboratorio/config.cjs','balance/laboratorio/runner.cjs','balance/laboratorio/run.cjs','balance/laboratorio/bench.cjs','simulador/app/trace.cjs','simulador/app/io.cjs','simulador/auditar.cjs'];
 const hashes={};
 for(const f of sources){const bytes=fs.readFileSync(path.join(root,f));hashes[f]=hash(bytes);const dest=path.join(runtime,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);}
 const source=fs.readFileSync(path.join(runtime,'src/engine.js'),'utf8');
 const E=require(path.join(runtime,'src/engine.js'));
 atomic(path.join(runtime,'catalog.json'),{cards:E.CARDS,spells:E.SPELLS});
 const config=require(path.join(runtime,'balance/laboratorio/config.cjs'));
 const {play}=require(path.join(runtime,'balance/laboratorio/runner.cjs'));
 const {audit}=require(path.join(runtime,'simulador/auditar.cjs'));
 const manifest={schema:1,id,kind:'controlled-composition-laboratory',created:new Date().toISOString(),status:'running',gamesPerScenario:games,seed,sources:hashes,config,matches:[]};
 atomic(path.join(directory,'manifest.json'),manifest);
 try{
  for(let s=0;s<config.scenarios.length;s++)for(let i=0;i<games;i++){
   const scenario=config.scenarios[s],matchId=scenario.id+'-'+String(i+1).padStart(3,'0');
   const gameSeed=seed+s*10000+i;
   const result=await play({source,seed:gameSeed,index:i,scenarioId:scenario.id,directory:path.join(directory,matchId),audit});
   manifest.matches.push({id:matchId,seed:gameSeed,scenario:scenario.id,archive:result.archive,rounds:result.rounds,issues:result.issues.length,tiebreak:result.tiebreak});
   atomic(path.join(directory,'manifest.json'),manifest);
   console.log(matchId+' | seed '+gameSeed+' | '+result.rounds+' rodadas | '+result.issues.length+' alertas');
  }
  manifest.benches=[];
  const {bench}=require(path.join(runtime,'balance/laboratorio/bench.cjs'));
  for(let s=0;s<config.scenarios.length;s++){
   const scenario=config.scenarios[s],benchId='bancada-'+scenario.id;
   const result=await bench({source,directory:path.join(directory,benchId),seed:seed+100000+s*1000000,scenarioId:scenario.id,audit});
   manifest.benches.push({id:benchId,scenario:scenario.id,seed:result.seed,preparationArchive:result.preparationArchive,combatArchive:result.combatArchive,issues:result.issues.length});
   atomic(path.join(directory,'manifest.json'),manifest);
   console.log(benchId+' | 16 rodadas de preparo | '+result.matchups.length*result.samples*2+' confrontos | '+result.issues.length+' alertas');
  }
  manifest.status='complete';atomic(path.join(directory,'manifest.json'),manifest);
  return directory;
 }catch(e){manifest.status='interrupted';manifest.error=e.stack;atomic(path.join(directory,'manifest.json'),manifest);throw e;}
}
if(require.main===module){
 const args=process.argv.slice(2),get=(key,def)=>{const i=args.indexOf(key);return i<0?def:args[i+1];};
 run({games:Number(get('--games',24)),seed:Number(get('--seed',16100001)),out:get('--out')}).then(dir=>console.log('Execução integral: '+path.relative(root,dir))).catch(e=>{console.error(e);process.exitCode=1;});
}
module.exports={run};
