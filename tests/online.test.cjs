'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {Rooms}=require('../server/rooms.cjs'),{createServer}=require('../server/index.cjs'),E=require('../src/engine.js');
function room(rules={}){let now=100000;const r=new Rooms({now:()=>now,seed:()=>821});r.create('host',{name:'Ana',roomName:'Amigos',rules});const id=r.list()[0].id;r.join('guest',{id,name:'Beto'});return {r,id,advance:ms=>{now+=ms;r.tick();}};}

test('online Maré targeting is transactional on a full field and upgrades remain private',()=>{
 const {r}=room();r.start('host');const s=r.find('host').state,p=s.players[0];
 p.board=Array.from({length:7},(_,i)=>E.createUnit('cao','spell-target-'+i));p.hand=[E.createUnit('spell-mare','private-tide')];p.tide={attack:4,health:5,krakenUses:2};
 const command={type:'drop',round:1,source:{zone:'hand',uid:'private-tide'},target:{zone:'board'}};
 E.withRecruitPlayer(s,p.id,()=>{});const before=JSON.stringify(s);assert.ok(r.action('host',command).needsTarget);assert.equal(JSON.stringify(s),before);
 const own=r.view('host').game.players[0],hidden=r.view('guest').game.players[0];assert.deepEqual(own.tide,p.tide);assert.equal(hidden.tide,undefined);assert.deepEqual(hidden.hand,[]);
 const result=r.action('host',{...command,target:{...command.target,targetUid:p.board[0].uid}});assert.ok(result.ok,result.message);assert.equal(p.hand.length,0);assert.equal(p.board[0].attack,7);assert.equal(p.board[0].health,8);
});
test('rooms are searchable, eight seats maximum, host starts with bot fill and golden human identities',()=>{
 const {r,id}=room({maxBoard:10,recruitSeconds:120});assert.equal(r.list()[0].players,2);assert.equal(r.start('guest').ok,false);
 for(let n=0;n<6;n++)assert.ok(r.join('g'+n,{id,name:'Nome '+n}).ok);assert.equal(r.join('extra',{id}).ok,false);
 assert.ok(r.start('host').ok);assert.equal(r.list().length,0);assert.equal(r.join('extra',{id}).ok,false);
 const v=r.view('guest');assert.equal(v.room.bots,0);assert.equal(v.game.humanId,'bot-1');assert.equal(v.game.players.filter(p=>p.isHuman).length,8);assert.equal(v.game.rules.maxBoard,10);
});
test('each player has a private hand/shop/discovery and actions cannot operate on another seat',()=>{
 const {r}=room();r.start('host');const s=r.find('host').state,a=s.players[0],b=s.players[1];
 a.hand=[E.createUnit('coruja','private-owl')];assert.ok(r.action('host',{type:'drop',round:1,source:{zone:'hand',uid:'private-owl'},target:{zone:'board'}}).ok);
 assert.equal(r.view('host').game.discovery.length,3);assert.equal(r.view('guest').game.discovery.length,0);
 const hostView=r.view('host').game;assert.deepEqual(hostView.players.find(p=>p.id===b.id).shop,[]);assert.deepEqual(hostView.players.find(p=>p.id===b.id).hand,[]);
 assert.equal(hostView.rng,1);assert.equal(hostView.botView,undefined);assert.equal(hostView.uid,undefined);
 const before=JSON.stringify(s);assert.equal(r.action('host',{type:'drop',round:1,source:{zone:'shop',uid:b.shop[0].uid},target:{zone:'hand'}}).ok,false);assert.equal(JSON.stringify(s),before);
 assert.equal(r.action('host',{type:'ready',round:2}).ok,false);
});
test('readiness synchronizes a real combat, perspectives reverse correctly, and both continue together',()=>{
 const {r}=room();r.start('host');const s=r.find('host').state;
 assert.ok(r.action('host',{type:'ready',round:1}).ok);assert.equal(s.phase,'recruit');assert.equal(r.action('host',{type:'refresh',round:1}).ok,false);
 assert.ok(r.action('guest',{type:'ready',round:1}).ok);assert.equal(s.phase,'combat');assert.ok(E.validateState(s,{spectator:true}).ok);
 for(const token of ['host','guest']){const v=r.view(token).game;assert.ok(v.combat);assert.equal(v.combat.initialA.length,s.players.find(p=>p.id===v.humanId).board.length);}
 r.action('host',{type:'combatDone',round:1});assert.equal(s.phase,'combat');r.action('guest',{type:'combatDone',round:1});assert.equal(s.phase,'recruit');assert.equal(s.round,2);
 assert.ok(E.validateState(s,{spectator:true}).ok);
});
test('server deadlines resolve queued discoveries; disconnect resumes and leave hands seat to a bot',()=>{
 const {r,advance}=room({maxBoard:5,recruitSeconds:60});r.start('host');const s=r.find('host').state,p=s.players[1];p.hand=[E.createUnit('libelula','discover')];
 r.action('guest',{type:'drop',round:1,source:{zone:'hand',uid:'discover'},target:{zone:'board'}});assert.equal(r.view('guest').game.discovery.length,3);
 advance(60001);assert.equal(s.phase,'combat');assert.equal(p.externalRecruit.pendingRewards,0);
 r.connection('guest',false);r.connection('guest',true);assert.equal(r.view('guest').game.humanId,p.id);
 r.leave('guest');assert.equal(r.view('host').room.bots,7);assert.equal(s.externalPlayers.includes(p.id),false);
 r.action('host',{type:'combatDone',round:1});assert.equal(s.round,2);
});
test('headless online games finish with valid ranks, private reward queues and all board capacities',()=>{
 for(const maxBoard of [5,10]){
  const {r,advance}=room({maxBoard,recruitSeconds:60});r.start('host');const s=r.find('host').state;let steps=0;
  while(s.phase!=='finished'&&steps++<72){
   if(s.phase==='recruit'){
    for(const seat of r.find('host').seats){const p=s.players.find(p=>p.id===seat.id);if(!p.dead){r.settleChoices(r.find('host'),p);r.recruitBot(r.find('host'),p);}}
    advance(60001);
   }else advance(90001);
   const check=E.validateState(s,{spectator:true});assert.ok(check.ok,check.message);assert.ok(s.players.every(p=>p.board.length<=maxBoard));
  }
  assert.equal(s.phase,'finished');assert.deepEqual(s.players.map(p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);
 }
});
test('HTTP serves game only, isolates sessions, rejects cross-origin writes and keeps SSE private',async()=>{
 const app=createServer({seed:()=>23});await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+app.server.address().port;
 try{
  const first=await fetch(origin+'/api/session'),cookie=first.headers.get('set-cookie').split(';')[0];assert.ok(cookie.includes('fauna_session='));
  const post=(url,data,extra={})=>fetch(origin+url,{method:'POST',headers:{Cookie:cookie,Origin:origin,'Content-Type':'application/json',...extra},body:JSON.stringify(data)});
  assert.equal((await post('/api/rooms/create',{name:'<Ana>',roomName:'Mesa'})).status,200);
  assert.equal((await(await fetch(origin+'/api/rooms')).json()).rooms.length,1);
  assert.equal((await post('/api/rooms/start',{}, {Origin:'https://unrelated.example'})).status,403);
  assert.equal((await fetch(origin+'/server/index.cjs')).status,404);assert.equal((await fetch(origin+'/src/..%2foutputs/regras-280/antes/src/engine.js')).status,404);
  assert.equal((await fetch(origin+'/src/engine.js')).status,200);
  const controller=new AbortController(),stream=await fetch(origin+'/api/events',{headers:{Cookie:cookie},signal:controller.signal});assert.match(stream.headers.get('content-type'),/event-stream/);const chunk=await stream.body.getReader().read();assert.ok(chunk.value.length);controller.abort();
 }finally{app.close();app.server.closeAllConnections();}
});
