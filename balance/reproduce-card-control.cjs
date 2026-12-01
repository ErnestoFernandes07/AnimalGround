'use strict';
// Rebuild the isolated collector instead of replacing the playable engine.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const {root}=require('../scripts/project-files.cjs'),args=process.argv.slice(2),opt=(k,d)=>args.includes('--'+k)?args[args.indexOf('--'+k)+1]:d;
const version=opt('version','after');assert.ok(['before','after'].includes(version));
const folder=path.resolve(root,opt('out','outputs/reproduzir-cartas-'+version));
assert.ok(folder.startsWith(path.join(root,'outputs')+path.sep),'Use a new directory inside outputs.');assert.ok(!fs.existsSync(folder),'Choose a new output directory; originals are preserved.');
for(const dir of ['src','simulador','scripts'])fs.mkdirSync(path.join(folder,dir),{recursive:true});
const frozen=path.join(root,'balance/baselines/cartas-v1-collector');
for(const f of ['simular.cjs','auditar.cjs','analise-fases.cjs','fases-metricas.cjs','relatorio.cjs'])fs.copyFileSync(path.join(frozen,f),path.join(folder,'simulador',f));
fs.copyFileSync(path.join(frozen,'project-files.cjs'),path.join(folder,'scripts/project-files.cjs'));
fs.copyFileSync(path.join(root,'balance/baselines',version==='before'?'2.5.0.cjs':'cartas-v1-controle.cjs'),path.join(folder,'src/engine.js'));
fs.copyFileSync(path.join(root,'docs/reports/historico/2.5.0/lobbies.json'),path.join(folder,'referencia.json'));
const command=['simulador/analise-fases.cjs','--games',opt('games','1400'),'--seed',opt('seed','2800001'),'--samples',opt('samples',version==='before'?'64':'8'),'--combat-seeds',opt('combat-seeds',version==='before'?'8':'4'),'--reference','referencia.json','--out','simulador/execucoes/reproducao'];
const result=spawnSync(process.execPath,command,{cwd:folder,stdio:'inherit'});process.exitCode=result.status??1;
if(result.status===0){const file=path.join(folder,'simulador/execucoes/reproducao/fases.json'),d=JSON.parse(fs.readFileSync(file));d.raw.file=path.relative(root,path.join(folder,d.raw.file)).replaceAll('\\','/');fs.writeFileSync(file,JSON.stringify(d,null,2)+'\n');console.log('Fases para comparar: '+path.relative(root,file));}
