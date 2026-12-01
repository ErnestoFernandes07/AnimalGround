'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {evaluate,deserialize,sourceHashes}=require('./treinar.cjs');
async function main(){
  const args=process.argv.slice(2),get=(key,d)=>{const i=args.indexOf('--'+key);return i<0?d:args[i+1];};
  if(args.includes('--help')){console.log('node aprendizado/avaliar.cjs --model aprendizado/resultados/modelo.json --games 56 --seed 9800001 --out aprendizado/execucoes/avaliacao-001');return;}
  const file=get('model',path.join(__dirname,'resultados/modelo.json')),model=JSON.parse(fs.readFileSync(file,'utf8'));
  assert.deepEqual(model.sources,sourceHashes(),'Modelo e fontes não correspondem.');
  const games=Number(get('games',56)),seed=Number(get('seed',9800001));
  assert.ok(Number.isInteger(games)&&games>=1&&games<=1000&&Number.isInteger(seed)&&seed>0&&seed+games<4294967296,'Parâmetros inválidos.');
  const out=path.resolve(get('out',path.join(__dirname,'execucoes','avaliacao-'+seed)));
  if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Use uma nova pasta de saída.');
  const result=await evaluate(deserialize(model.networks,model.config),model.config,seed,games,{progress:(a,b)=>console.log(`${a}/${b}`)});
  fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'dados.json'),JSON.stringify({schema:1,sources:model.sources,model:file,trainedGames:model.trainedGames,result},null,2)+'\n');
  console.log(JSON.stringify({out,learners:result.learners,fixed:result.fixed,agents:result.agents},null,2));
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
