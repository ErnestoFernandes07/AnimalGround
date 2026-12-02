'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/engine.js'),T=require('../src/tactics.js'),{Rooms}=require('../server/rooms.cjs');
const u=(id,uid=id,a,h)=>Object.assign(E.createUnit(id,uid),a===undefined?{}:{attack:a,health:h});
const legacyCombat=(a,b)=>require('../balance/baselines/2.8.0.cjs').simulateCombat({level:1,board:a},{level:1,board:b},71);
const combat=(a,b)=>E.simulateCombat({level:1,board:a},{level:1,board:b},71);
test('scouting uses the frozen public board, never private recruitment changes',()=>{
 const s=E.createGame({seed:7}),p=E.getOpponent(s),seen=s.botView.players.find(x=>x.id===p.id);seen.board=[u('dente-sabre','known')];p.board=[u('cao','secret')];
 const before=JSON.stringify(s),info=T.scout(s);assert.equal(info.board[0].uid,'known');assert.equal(info.round,1);assert.deepEqual(info.threats.map(t=>t.key),['shield','cleave']);
 info.board[0].attack=900;assert.equal(JSON.stringify(s),before);delete s.botView;assert.equal(T.scout(s).known,false);assert.deepEqual(T.scout(s).board,[]);
});
test('server shares only the frozen formation for scouting, including during combat',()=>{
 const r=new Rooms({seed:()=>7});r.create('host',{name:'A'});r.join('guest',{id:r.list()[0].id,name:'B'});r.start('host');
 const s=r.find('host').state,p=s.players[1];s.botView.players[1].board=[u('formiga','seen')];p.board=[u('dente-sabre','secret')];
 let view=r.view('host').game;assert.equal(T.scout(view,p.id).board[0].uid,'seen');assert.equal(JSON.stringify(view).includes('secret'),false);
 r.combat(r.find('host'));view=r.view('host').game;assert.equal(T.scout(view,p.id).board[0].uid,'seen');assert.equal(view.players[1].hand.length,0);
});
test('older online servers remain compatible without exposing live combat boards as old observations',()=>{
 const s=E.createGame({seed:7});s.online=true;delete s.botView;const p=E.getOpponent(s);p.board=[u('cao','old-public')];
 assert.equal(T.scout(s).board[0].uid,'old-public');assert.equal(T.scout(s).round,1);
 s.phase='combat';assert.equal(T.scout(s).known,false);assert.deepEqual(T.scout(s).board,[]);
});
test('Husky preview matches actual golden and echo buffs and never consumes RNG',()=>{
 const s=E.createGame({seed:7}),p=E.getHuman(s);p.board=[u('cao'),u('ornitorrinco'),u('sagui')];const husky=u('husky');husky.golden=true;p.hand=[husky];
 const before=JSON.stringify(s),preview=T.placement(s,{zone:'hand',uid:'husky'},{zone:'board',beforeUid:'ornitorrinco'});
 assert.equal(JSON.stringify(s),before);assert.equal(preview.effects.length,2);assert.ok(preview.effects.every(e=>e.attack===4&&e.health===4&&e.phase==='play'));
 assert.ok(E.play(s,0,preview.slot).ok);for(const e of preview.effects){const actual=p.board.find(v=>v.uid===e.uid),original=JSON.parse(before).players[0].board.find(v=>v.uid===e.uid);assert.equal(actual.attack-original.attack,e.attack);assert.equal(actual.health-original.health,e.health);}
 assert.equal(T.placement(s,{zone:'board',uid:'husky'},{zone:'board'}).effects.length,0,'reordering does not replay a battlecry');
});
test('positional previews respect family, right neighbor, golden echoes and conditional deaths',()=>{
 const s=E.createGame({seed:7}),p=E.getHuman(s);p.board=[u('cao'),u('lobo-alfa'),u('gato-deserto'),u('panda')];p.board[3].golden=true;
 let preview=T.placement(s,{zone:'board',uid:'gato-deserto'},{zone:'board',beforeUid:'cao'});
 assert.deepEqual(preview.effects.map(e=>[e.uid,e.attack,e.phase]),[['cao',6,'end']]);
 p.board=[u('aranha'),u('cao'),u('formiga')];preview=T.placement(s,{zone:'board',uid:'formiga'},{zone:'board',beforeUid:'cao'});
 assert.deepEqual(preview.effects[0].keywords,['shield','poisonous']);assert.equal(preview.effects[0].uid,'formiga');
 p.board=[u('jaguatirica'),u('cao'),u('tatu')];preview=T.placement(s,{zone:'board',uid:'cao'},{zone:'board',beforeUid:'tatu'});assert.ok(preview.effects[0].conditional);assert.equal(preview.effects[0].attack,4);
 p.board=[u('cerbero'),u('cao'),u('cervo')];preview=T.placement(s,{zone:'board',uid:'cervo'},{zone:'board'});assert.equal(preview.effects[0].attack,8);
});
test('preview rejects a full field and tracks ordered Roc beneficiaries after reordering',()=>{
 const s=E.createGame({seed:7,rules:{maxBoard:5}}),p=E.getHuman(s);p.board=['roc','pardal','aguia','coruja','pavao'].map(id=>u(id));p.hand=[u('husky')];
 assert.equal(T.placement(s,{zone:'hand',uid:'husky'},{zone:'board'}).valid,false);
 const preview=T.placement(s,{zone:'board',uid:'coruja'},{zone:'board',beforeUid:'pardal'});assert.deepEqual(preview.effects.map(e=>e.uid),['coruja','pardal']);
});
test('recap attributes simultaneous retaliation and shield-interleaved damage without overkill',()=>{
 const a=u('cao','a',30,10);a.shield=true;const c=combat([a],[u('cao','b',3,4)]),before=JSON.stringify(c),r=T.recap(c);
 assert.equal(r.sides[0].damage,4);assert.equal(r.sides[1].damage,0);assert.equal(r.sides[0].shields,1);assert.equal(r.sides[0].leaders[0].uid,'a');assert.equal(JSON.stringify(c),before);
 const plain=T.recap(combat([u('cao','a',30,10)],[u('cao','b',3,4)]));assert.equal(plain.sides[1].damage,3);
 const legacy={...c,events:c.events.filter(e=>e.type!=='attackStart')};assert.deepEqual(T.recap(legacy),r);
});
test('recap distinguishes lethal poison and collateral cleave damage',()=>{
 const poison=u('louva-deus','p',1,80),r=T.recap(combat([poison],[u('cao','big',2,50)]));assert.equal(r.sides[0].damage,50);assert.equal(r.sides[0].poisonKills,1);
 const center=u('cao','center',0,2);center.taunt=true;const sweep=T.recap(combat([u('dente-sabre','sweep',10,80),u('cao','a1',0,1),u('cao','a2',0,1),u('cao','a3',0,1)],[u('cao','left',0,2),center,u('cao','right',0,2)]));
 assert.equal(sweep.sides[0].cleaveDamage,4);assert.equal(sweep.sides[0].damage,6);
});
test('historical replay: summons, rebirth, real buff provenance and unknown damage are counted once',()=>{
 const bee=u('abelha');bee.reborn=true;const c=legacyCombat([bee,u('escaravelho'),u('moreia')],[u('cao','giant',500,900)]),r=T.recap(c);
 assert.equal(r.sides[0].summons,c.events.filter(e=>e.type==='summon').length);assert.equal(r.sides[0].reborn,1);
 assert.ok(r.sides[0].sources.some(s=>s.source==='escaravelho'));assert.ok(r.sides[0].unknownDamage>0,'unrecorded Moray damage must not be dropped or assigned to the next attacker');
 const sources=r.sides[0].sources;assert.equal(sources.reduce((n,s)=>n+s.attack,0),r.sides[0].buffs.attack);
});
test('historical replay: late death buffs flushed on attackStart are included in the recap',()=>{
 const c=legacyCombat([u('cao','first',1,1),u('tubarao','shark',1,200)],[u('cao','enemy',5,200)]),r=T.recap(c);
 assert.ok(r.sides[0].sources.some(s=>s.source==='tubarao'&&s.attack>=2));
});
test('a lethal last breath keeps its dead source in the damage ranking',()=>{
 const r=T.recap(combat([Object.assign(u('leviata','lev',0,20),{tidesReceived:1})],[u('cao','target',30,12)]));
 assert.equal(r.sides[0].damage,5);assert.equal(r.sides[0].leaders[0].uid,'lev');assert.equal(r.sides[0].unknownDamage,0);
});
test('four ordinary sales can take ten gold to fourteen, with the next budget replacing the surplus',()=>{
 const s=E.createGame({seed:7}),p=E.getHuman(s);s.round=8;p.gold=10;p.hand=['cao','gatinho','cupim','peixe'].map(id=>u(id));
 for(let n=0;n<4;n++)assert.ok(E.sellHand(s,0).ok);assert.equal(p.gold,14);assert.ok(E.validateState(s).ok);
 E.endTurn(s,{recruit:false,spectator:true});E.nextRound(s,{spectator:true});assert.equal(p.gold,10);
 p.goldCap=12;p.gold=19;E.endTurn(s,{recruit:false,spectator:true});E.nextRound(s,{spectator:true});assert.equal(p.gold,12,'permanent Capybara income remains valid');
});
test('online sales above the budget survive snapshots and reset next round',()=>{
 const r=new Rooms({seed:()=>7});r.create('host',{name:'A'});r.start('host');const room=r.find('host'),s=room.state,p=s.players[0];s.round=8;p.gold=10;p.hand=['cao','gatinho','cupim','peixe'].map(id=>u(id));
 for(const card of p.hand.slice())assert.ok(r.action('host',{type:'drop',round:8,source:{zone:'hand',uid:card.uid},target:{zone:'shop'}}).ok);
 assert.equal(r.view('host').game.players[0].gold,14);r.action('host',{type:'ready',round:8});r.action('host',{type:'combatDone',round:8});assert.equal(r.view('host').game.players[0].gold,10);
});
