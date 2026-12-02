'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {Accounts}=require('../server/accounts.cjs'),{Rooms}=require('../server/rooms.cjs'),{createServer}=require('../server/index.cjs');
test('password 123 works; sessions and stats persist, secrets stay private and logout invalidates',async t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fauna-account-test-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));const file=path.join(dir,'accounts.json');
 const a=new Accounts(file),r=await a.authenticate('register',{username:'Guardiao',password:'123'});assert.ok(r.ok);assert.ok(a.user(r.token));assert.ok(!JSON.stringify(r.profile).includes('hash'));
 assert.equal((await a.authenticate('register',{username:'guardiao',password:'123'})).ok,false);
 assert.equal((await a.authenticate('login',{username:'Guardiao',password:'errada'})).ok,false);
 const u=a.user(r.token);a.record(u.id,{matchId:'one',rank:1,composition:'dragoes-turno',rules:{maxGold:10}});a.record(u.id,{matchId:'one',rank:1,composition:'dragoes-turno'});a.record(u.id,{matchId:'two',rank:4,composition:'dragoes-turno'});a.record(u.id,{matchId:'three',rank:8,composition:'formacao'});
 const b=new Accounts(file),s=b.profile(b.user(r.token)).stats;assert.deepEqual(s,{games:3,wins:1,top4:2,abandoned:0,mostUsed:{id:'dragoes-turno',games:2}});
 const disk=fs.readFileSync(file,'utf8');assert.ok(!disk.includes('"password"'));assert.ok(!disk.includes(r.token));
 b.logout(r.token);assert.equal(new Accounts(file).user(r.token),null);assert.ok((await b.authenticate('login',{username:'GUARDIAO',password:'123'})).ok);
});
test('server records only its own placement and counts each account result once',async()=>{
 const a=new Accounts(),r=await a.authenticate('register',{username:'Jogador',password:'123'}),id=r.profile.id;
 const rooms=new Rooms({onResult:(id,result)=>a.record(id,result)});rooms.create('a',{accountId:id,private:true,rules:{startingHealth:60,maxGold:15},bots:['easy','hard']});assert.equal(rooms.list().length,0);rooms.start('a');
 const room=rooms.find('a'),p=room.state.players[0];assert.equal(p.hp,60);assert.equal(room.state.players[1].botDifficulty,'easy');assert.equal(room.state.players[2].botDifficulty,'hard');
 assert.equal(a.profile(a.user(r.token)).stats.games,0);p.rank=1;rooms.result(room,room.seats[0],p);rooms.result(room,room.seats[0],p);rooms.leave('a');assert.equal(a.profile(a.user(r.token)).stats.wins,1);
 rooms.create('b',{accountId:id});rooms.start('b');rooms.leave('b');const stats=a.profile(a.user(r.token)).stats;assert.equal(stats.games,1);assert.equal(stats.abandoned,1);
});
test('HTTP accounts protect identity, reject cross-origin posts and never serve the database',async t=>{
 const app=createServer({accountFile:null});await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));t.after(()=>app.close());const base='http://127.0.0.1:'+app.server.address().port;let cookies='';
 async function call(route,data,extra={}){const res=await fetch(base+route,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',Cookie:cookies,...extra},...(data?{body:JSON.stringify(data)}:{})});const pairs=new Map(cookies.split('; ').filter(Boolean).map(x=>x.split('=')));for(const c of res.headers.getSetCookie()){const [key,value]=c.split(';')[0].split('=');pairs.set(key,value);}cookies=[...pairs].map(x=>x.join('=')).join('; ');return {status:res.status,data:await res.json()};}
 const login=await call('/api/account/register',{username:'HTTPuser',password:'123'});assert.equal(login.status,200);assert.ok(login.data.profile);assert.equal(login.data.token,undefined);
 assert.equal((await call('/api/account')).data.profile.username,'HTTPuser');
 assert.equal((await call('/api/rooms/create',{accountId:'forged',name:'forged',private:true})).status,200);const room=[...app.rooms.rooms.values()][0];assert.equal(room.seats[0].accountId,login.data.profile.id);assert.equal(room.seats[0].name,'HTTPuser');
 assert.equal((await call('/api/account/logout',{})).status,409);assert.equal((await call('/api/rooms/leave',{}, {Origin:'https://example.org'})).status,403);
 assert.equal((await fetch(base+'/.local/accounts.json')).status,404);assert.equal((await call('/api/account/results',{rank:1})).status,400);
 await call('/api/rooms/leave',{});await call('/api/account/logout',{});assert.equal((await call('/api/account')).data.profile,null);
});
