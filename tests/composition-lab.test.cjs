'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {play}=require('../balance/laboratorio/runner.cjs');
const {readEvents,hash}=require('../simulador/app/io.cjs');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'src/engine.js'),'utf8');
const base=path.join(root,'outputs','composition-lab-tests',String(Date.now()));
test('roteiros terminam o lobby sem bots, com recrutamento e combate integrais',async()=>{
 const result=await play({source,seed:16000101,scenarioId:'direto',directory:path.join(base,'recorded')});
 assert.equal(result.issues.length,0);
 const file=path.join(base,'recorded','eventos.jsonl.gz'),events=readEvents(file);
 assert.equal(hash(fs.readFileSync(file)),result.archive.sha256);
 assert.equal(events.at(-1).type,'complete');
 assert.ok(events.some(e=>e.type==='operation'&&e.op==='endEffects'));
 assert.ok(events.some(e=>e.type==='action'&&e.op==='buy'));
 assert.ok(events.some(e=>e.type==='combat'&&e.combat.events.length));
 assert.equal(events.filter(e=>e.op==='botRecruit'||e.op==='botPosition').length,0);
 assert.ok(events.filter(e=>e.type==='controlled-shop').every(e=>e.after.length<=6));
 for(const e of events.filter(e=>e.type==='action')){
  if(e.op==='buy')assert.equal(e.before.gold-e.after.gold,3);
  if(e.op==='play')assert.ok(e.after.board.length<=7);
 }
 const bare=await play({source,seed:16000101,scenarioId:'direto',directory:path.join(base,'uninstrumented'),instrument:false});
 assert.deepEqual(JSON.parse(JSON.stringify(bare.players)),JSON.parse(JSON.stringify(result.players)));
 assert.equal(bare.rounds,result.rounds);
});
test('cenário com procura cobra renovações reais e conserva eliminações',async()=>{
 const result=await play({source,seed:16000201,scenarioId:'procura2',directory:path.join(base,'search')});
 assert.ok(result.players.some(p=>p.ledger.refreshes>0));
 assert.deepEqual(Array.from(result.players,p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);
 for(const p of result.players)if(p.core)assert.ok(p.core.hp>0);
});
test('projeção separa atributos permanentes e conserva os combates com lados invertidos',async()=>{
 const {bench}=require('../balance/laboratorio/bench.cjs');
 const result=await bench({source,seed:16000301,scenarioId:'direto',directory:path.join(base,'bench'),samples:2});
 assert.equal(result.rows.length,64);
 assert.equal(result.matchups.length,24);
 assert.ok(result.rows.filter(r=>r.round===16).every(r=>r.strong&&r.core));
 assert.ok(result.matchups.every(m=>m.wins+m.ties+m.losses===4));
 for(const r of result.rows)assert.equal(r.attributes,r.board.reduce((n,u)=>n+u.attack+u.health,0));
});
