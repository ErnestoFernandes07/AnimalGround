'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const c=require('../../simulador/app/catalog.cjs'),{build}=require('./build.cjs');
const snapshot=JSON.parse(fs.readFileSync(path.join(__dirname,'sources-start.json')));
if(!c.bots.some(b=>b.id==='estrategista-v2'))c.bots.push({id:'estrategista-v2',name:'Estrategista v2 em desenvolvimento',source:'balance/estrategista-v2/decisions.js'});
c.sources=()=>({ruleFile:'balance/estrategista-v2/engine-reference.cjs',base:snapshot.base,engines:{...snapshot.engines,'estrategista-v2':build(snapshot.base)},originals:{...snapshot.originals,...Object.fromEntries(['balance/estrategista-v2/build.cjs','balance/estrategista-v2/decisions.js','balance/estrategista-v2/config.json','balance/estrategista-v2/engine-reference.cjs'].map(f=>[f,c.hash(fs.readFileSync(path.join(c.root,f)))]))}});
const {Jobs}=require('../../simulador/app/jobs.cjs');
const label=process.argv[2],games=+(process.argv[3]||32),seed=+(process.argv[4]||15000001);assert.ok(label&&/^[a-z0-9-]+$/.test(label));
const out=path.join(__dirname,label+'.json');assert.ok(!fs.existsSync(out),'Preserve índice existente');
const mode=process.argv[5]||'mixed';assert.ok(['mixed','v1'].includes(mode));
if(label.startsWith('reserve-')){
 const lock=JSON.parse(fs.readFileSync(path.join(__dirname,'lock.json'))),protocol=lock.protocols.find(p=>p.label===label);
 assert.ok(protocol,'Protocolo não reservado');assert.deepEqual({games,seed,mode},{games:protocol.games,seed:protocol.seed,mode:protocol.mode});
 for(const [file,digest]of Object.entries(lock.sources))assert.equal(c.hash(fs.readFileSync(path.join(c.root,file))),digest,'Fonte mudou após congelamento: '+file);
 assert.equal(c.hash(build(snapshot.base)),lock.policySha256);
}
const j=new Jobs(),config={...c.defaults,name:'Estrategista v2 · '+label,games,seed,rotation:true,workers:2,bots:mode==='v1'?['estrategista-v2','estrategista-v1','estrategista-v2','estrategista-v1','estrategista-v2','estrategista-v1','estrategista-v2','estrategista-v1']:['estrategista-v2','adaptativo-mares','explorador-v1','arquiteto-v1','estrategista-v2','adaptativo-mares','explorador-v1','arquiteto-v1']};
const m=j.create(config);const record={id:m.id,config,policy:JSON.parse(fs.readFileSync(path.join(__dirname,'config.json'))),started:Date.now()};fs.writeFileSync(out,JSON.stringify(record,null,2));
(async()=>{let n=-1;while(j.active){let count=j.get(m.id).matches.length;if(count!==n&&count%8===0){console.log(label,count+'/'+games);n=count;}await new Promise(r=>setTimeout(r,1000));}const end=j.get(m.id);record.status=end.status;record.message=end.message;record.seconds=(Date.now()-record.started)/1000;record.report=JSON.parse(fs.readFileSync(path.join(j.base,m.id,'relatorio.json')));fs.writeFileSync(out,JSON.stringify(record,null,2));assert.equal(end.status,'complete',end.message);console.log(JSON.stringify(record.report.bots));})().catch(e=>{console.error(e);process.exitCode=1;});
