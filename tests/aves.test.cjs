'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js');
let n=0;const u=(id,g=false)=>E.createUnit(id,'bird-'+(++n),g),copy=x=>JSON.parse(JSON.stringify(x));
function fixture(board=[],hand=[]){const s=E.createGame({seed:18601}),p=E.getHuman(s);p.board=board.map(x=>typeof x==='string'?u(x):x);p.hand=hand.map(x=>typeof x==='string'?u(x):x);return{s,p};}
const play=(s,index=0,target)=>{const p=E.getHuman(s),card=p.hand[index];assert.ok(E.play(s,index,undefined,target?.uid||E.bestPlayTarget(p,card)?.uid).ok);};

test('opening Sparrow can buff itself or a chosen ally; Woodpecker discounts only current tier',()=>{
 const {s,p}=fixture([],['pardal']);play(s);assert.deepEqual([p.board[0].attack,p.board[0].health],[2,3]);
 p.hand=[u('pardal')];const before=JSON.stringify(s);assert.ok(E.play(s,0).needsTarget);assert.equal(JSON.stringify(s),before);play(s,0,p.hand[0]);assert.equal(p.board[1].health,3);
 const x=fixture(['sagui'],[u('pica-pau',true)]);x.p.upgradeCost=3;x.p.gold=0;play(x.s);assert.equal(x.p.upgradeCost,0);assert.equal(x.p.gold,0);assert.ok(E.upgrade(x.s).ok);assert.equal(x.p.upgradeCost,7);
});

test('Eagle and Peacock reward three bird plays, never spells, echoes or repeated family counts',()=>{
 const {s,p}=fixture([u('aguia',true),u('pavao',true),'sagui','cao']);const [eagle,peacock]=p.board;
 for(let i=0;i<4;i++){p.hand=[u('coruja')];play(s);while(s.discovery.length)E.discover(s,0);p.hand=[];E.sell(s,p.board.length-1);}
 assert.equal(eagle.birdUses,3);assert.equal(peacock.birdUses,3);assert.equal(eagle.attack,38);assert.equal(eagle.health,26);assert.deepEqual([peacock.attack,peacock.health],[4,8]);assert.equal(p.board[3].attack,3);
 p.hand=[u('spell-mare')];play(s,0,eagle);assert.equal(eagle.attack,39);assert.equal(eagle.health,27);assert.equal(eagle.birdUses,3);
 assert.ok(E.validateState(E.normalizeState(copy(s))).ok);
});

test('Peacock deterministically chooses another existing bird with lowest life and excludes menagerie recipients',()=>{
 const {s,p}=fixture(['pavao',u('aguia'),u('flamingo'),u('besouro')],['pardal']);p.board[1].health=10;p.board[2].health=3;const rng=s.rng;play(s,0,p.hand[0]);
 assert.equal(p.board[2].attack,4);assert.equal(p.board[2].health,5);assert.equal(p.board[1].attack,6);assert.equal(p.board[3].attack,2);assert.equal(s.rng,rng);
});

test('Phoenix grants permanent single-charge Reborn to another bird, survives triples and keeps combat buffs temporary',()=>{
 const {s,p}=fixture(['aguia','sagui'],['fenix']);const eagle=p.board[0],before=JSON.stringify(s);assert.ok(E.play(s,0).needsTarget);assert.equal(JSON.stringify(s),before);play(s,0,eagle);
 assert.equal(eagle.attack,10);assert.equal(eagle.health,9);assert.ok(eagle.reborn);assert.ok(eagle.buffHistory.some(b=>b.source==='fenix'&&b.keywords.includes('reborn')));
 p.hand=[u('aguia')];p.shop=[u('aguia')];p.gold=3;assert.ok(E.buy(s,0).ok);const golden=p.hand.find(v=>v.cardId==='aguia');assert.ok(golden.golden&&golden.reborn);play(s,p.hand.indexOf(golden));while(s.discovery.length)E.discover(s,0);
 const real=copy(p),combat=E.simulateCombat(p,{level:6,board:[Object.assign(u('cao'),{attack:999,health:9999})]},198);
 assert.deepEqual(p,real);assert.equal(combat.events.filter(e=>e.type==='reborn'&&e.a.some(v=>v.uid===e.targetUid&&v.cardId==='aguia')).length,1);
 const wrong=fixture(['cao'],['fenix']);assert.deepEqual(E.playTargets(wrong.p,wrong.p.hand[0]),[]);play(wrong.s);assert.equal(wrong.p.board[0].reborn,undefined);
});

test('Roc discovers a pivot at owner tier, echo repeats choices; start echo affects two birds independently',()=>{
 for(const level of [2,4,6]){const {s,p}=fixture(['sagui'],[u('roc',true)]);p.level=level;play(s);assert.equal(s.pendingRewards,4);assert.ok(s.discovery.every(v=>E.hasFamily(v,'aves')&&E.getCard(v).tier<=level&&E.getCard(v).tier>=Math.min(3,level)&&v.cardId!=='roc'));}
 const {p}=fixture(['roc','aguia','flamingo','fenix','cervo']);const c=E.simulateCombat(p,{level:6,board:[Object.assign(u('cao'),{attack:999,health:999})]},8),b=c.events.find(e=>e.type==='attackStart').a;
 assert.ok(b[1].shield&&b[1].windfury);assert.equal(b[1].attack,10);assert.equal(b[2].attack,8);assert.equal(b[3].shield,undefined);assert.equal(p.board[1].attack,4);
});

test('new round resets bird and tide counters; golden descriptions keep limits and fixed targets',()=>{
 const {s,p}=fixture(['aguia','pavao','caranguejo']);p.board[0].birdUses=3;p.board[1].birdUses=3;p.board[2].tideUses=1;p.tide.krakenUses=3;
 for(const q of s.players.slice(1))q.board=[Object.assign(u('cao'),{attack:1,health:1})];assert.ok(E.endTurn(s,{recruit:false}).ok);assert.ok(E.nextRound(s).ok);assert.equal(p.board[0].birdUses,0);assert.equal(p.board[1].birdUses,0);assert.equal(p.board[2].tideUses,0);assert.equal(p.tide.krakenUses,0);
 assert.match(E.getCardText(u('aguia',true)),/\+4\/\+2.*três/);assert.match(E.getCardText(u('pavao',true)),/primeiras três.*\+4\/\+4.*\+2 de ataque/);assert.match(E.getCardText(u('roc',true)),/duas Aves.*duas primeiras.*\+6\/\+6/);
});
