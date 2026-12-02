'use strict';
// Functional lobbies, not balance measurements. Every real operation is archived.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compile}=require('../simulador/app/trace.cjs'),{writer}=require('../simulador/app/io.cjs'),{sha,root}=require('../scripts/project-files.cjs');
async function run(){
 const base=path.join(root,'outputs/contas-320/lobbies');assert.ok(!fs.existsSync(base),'Preserve a execução anterior; escolha uma pasta nova.');fs.mkdirSync(base,{recursive:true});
 const files=['src/engine.js','balance/baselines/3.1.0.cjs','simulador/app/trace.cjs','simulador/app/io.cjs','simulador/auditar.cjs','balance/verify-setup.cjs'];
 for(const f of files){const dest=path.join(base,'sources',f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f),dest);}
 const sources=Object.fromEntries(files.map(f=>[f,sha(f)])),results=[];
 const configs=[{id:'default-control',engine:files[1],seed:19320001,rules:{}},{id:'default-current',engine:files[0],seed:19320001,rules:{}},{id:'short-mixed',engine:files[0],seed:19320002,rules:{startingHealth:10,maxGold:5},bots:['easy','hard','normal','easy','normal','hard','easy']},{id:'long-mixed',engine:files[0],seed:19320003,rules:{startingHealth:60,maxGold:15,maxBoard:10},bots:['hard','easy','normal','hard','normal','easy','hard']}];
 let reference;
 for(const config of configs){
  const file=path.join(base,config.id+'.jsonl.gz'),log=writer(file),E=compile(fs.readFileSync(path.join(root,config.engine),'utf8'),e=>log.emit(e));
  const s=E.createGame({...config,difficulty:'normal'}),steps=[],issues=[];E.labBind(s);log.emit({type:'manifest',scope:'QA funcional, sem inferência de equilíbrio',config,sources});log.emit({type:'initial',state:s});
  try{while(s.phase!=='finished'){
   log.emit({type:'round-start',state:s});const human=E.getHuman(s);while(s.discovery.length){const options=JSON.parse(JSON.stringify(s.discovery)),choice=E.botChooseDiscovery(s,human,s.discovery);assert.ok(E.discover(s,choice).ok);log.emit({type:'discovery',options,choice,state:s});}
   for(const p of s.players.filter(p=>!p.dead)){log.emit({type:'recruit-start',player:p.id,state:s});const h=s.humanId;s.humanId='__observer__';try{E.botRecruit(s,p);}finally{s.humanId=h;}log.emit({type:'recruit-end',player:p.id,state:s});}
   assert.ok(E.validateState(s,{spectator:true}).ok);
   E.endTurn(s,{recruit:false,spectator:true,onCombat:combat=>{issues.push(...require('../simulador/auditar.cjs').audit(combat.combat).issues);log.emit({type:'combat',...combat});}});log.emit({type:'after-combat',state:s});assert.ok(E.validateState(s,{spectator:true}).ok);E.nextRound(s,{spectator:true});log.emit({type:'round-complete',state:s});
   const normalized=JSON.parse(JSON.stringify(s));delete normalized.rules.startingHealth;delete normalized.rules.maxGold;for(const p of normalized.players)delete p.baseGoldCap;steps.push(JSON.stringify(normalized));log.flush();await new Promise(r=>setImmediate(r));
  }
  assert.equal(issues.length,0);if(config.id==='default-control')reference=steps;if(config.id==='default-current')assert.deepEqual(steps,reference,'Regras padrão devem conservar cada estado/decisão da referência 3.1.0.');
  const result={config,rounds:s.round,alerts:issues.length,rankings:s.players.map(p=>({id:p.id,rank:p.rank})),archive:path.relative(root,file).replaceAll('\\','/')};log.emit({type:'complete',state:s,result});log.close();result.sha256=sha(result.archive);results.push(result);console.log(config.id+': '+s.round+' rodadas; zero alertas');
  }catch(e){log.emit({type:'interrupted',error:e.message,state:s});log.close();throw e;}
 }
 fs.writeFileSync(path.join(root,'docs/reports/verificacao-configuracao.json'),JSON.stringify({date:'2026-12-02',scope:'Quatro lobbies funcionais com registros integrais; dois com seed pareada. Não mede equilíbrio humano nem compara níveis dos bots.',sources,defaultEquivalent:true,results},null,2)+'\n');
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});module.exports={run};
