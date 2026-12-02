'use strict';
// Functional regression only. Preserve full recruitment/round/combat histories.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compile}=require('../simulador/app/trace.cjs'),{writer}=require('../simulador/app/io.cjs'),{sha,root}=require('../scripts/project-files.cjs');
async function run(){
 const base=path.join(root,'outputs/recrutamento-331/lobbies');assert.ok(!fs.existsSync(base),'Use uma pasta nova: não sobrescrever coletas.');fs.mkdirSync(base,{recursive:true});
 const files=['src/engine.js','simulador/app/trace.cjs','simulador/app/io.cjs','simulador/auditar.cjs','balance/verify-recruit.cjs'];
 for(const f of files){const dest=path.join(base,'sources',f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f),dest);}
 const sources=Object.fromEntries(files.map(f=>[f,sha(f)])),results=[];
 for(const seed of [19331001,19331002]){
  const file=path.join(base,seed+'.jsonl.gz'),log=writer(file),E=compile(fs.readFileSync(path.join(root,'src/engine.js'),'utf8'),event=>log.emit(event));
  const s=E.createGame({seed,difficulty:'easy'}),issues=[];let refills=0;E.labBind(s);log.emit({type:'manifest',scope:'Regressão funcional: todos congelam após recrutar; não mede equilíbrio',seed,sources});log.emit({type:'initial',state:s});
  try{while(s.phase!=='finished'){
   assert.ok(s.round<100);log.emit({type:'round-start',state:s});const human=E.getHuman(s);
   while(s.discovery.length){const options=JSON.parse(JSON.stringify(s.discovery)),choice=E.botChooseDiscovery(s,human,s.discovery);assert.ok(E.discover(s,choice).ok);log.emit({type:'discovery',options,choice,state:s});}
   for(const p of s.players.filter(p=>!p.dead)){
    log.emit({type:'recruit-start',player:p.id,state:s});const id=s.humanId;s.humanId='__observer__';try{E.botRecruit(s,p);}finally{s.humanId=id;}
    log.emit({type:'freeze',edge:'before',player:p.id,state:s});p.frozen=true;log.emit({type:'freeze',edge:'after',player:p.id,state:s});log.emit({type:'recruit-end',player:p.id,state:s});
   }
   assert.ok(E.validateState(s,{spectator:true}).ok);const offers=new Map(s.players.map(p=>[p.id,JSON.stringify(p.shop)]));
   E.endTurn(s,{recruit:false,spectator:true,onCombat:c=>{issues.push(...require('../simulador/auditar.cjs').audit(c.combat).issues);log.emit({type:'combat',...c});}});log.emit({type:'after-combat',state:s});
   E.nextRound(s,{spectator:true});log.emit({type:'round-complete',state:s});assert.ok(E.validateState(s,{spectator:true}).ok);
   if(s.phase==='recruit')for(const p of s.players.filter(p=>!p.dead)){const kept=JSON.parse(offers.get(p.id));assert.equal(JSON.stringify(p.shop.slice(0,kept.length)),JSON.stringify(kept));assert.equal(p.shop.length,[0,3,4,4,5,5,6][p.level]);if(p.shop.length>kept.length)refills++;}
   log.flush();await new Promise(resolve=>setImmediate(resolve));
  }
  assert.equal(issues.length,0);assert.ok(refills>0);const result={seed,rounds:s.round,refills,alerts:0,rankings:s.players.map(p=>({id:p.id,rank:p.rank})),archive:path.relative(root,file).replaceAll('\\','/')};log.emit({type:'complete',state:s,result});log.close();result.sha256=sha(result.archive);results.push(result);console.log(seed+': '+refills+' reposições, '+s.round+' rodadas, zero alertas');
  }catch(error){log.emit({type:'interrupted',error:error.message,state:s});log.close();throw error;}
 }
 fs.writeFileSync(path.join(root,'docs/reports/verificacao-recrutamento-lobbies.json'),JSON.stringify({date:'2026-12-02',scope:'Dois lobbies funcionais com congelamento forçado após recrutamento; não é estudo de equilíbrio.',sources,results},null,2)+'\n');
}
if(require.main===module)run().catch(error=>{console.error(error);process.exitCode=1;});module.exports={run};
