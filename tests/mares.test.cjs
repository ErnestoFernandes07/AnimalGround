'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js');
let serial=0;const u=(id,g=false)=>E.createUnit(id,'mare-test-'+(++serial),g),clone=x=>JSON.parse(JSON.stringify(x));
function fixture(board=[],hand=[]){const s=E.createGame({seed:17301}),p=E.getHuman(s);p.board=board.map(v=>typeof v==='string'?u(v):v);p.hand=hand.map(v=>typeof v==='string'?u(v):v);return{s,p};}
function cast(s,target){const p=E.getHuman(s);p.hand.push(u('spell-mare'));assert.ok(E.play(s,p.hand.length-1,0,target.uid).ok);}
const stats=v=>[v.attack,v.health];

test('Maré is a zero-cost targeted spell, transactional on full fields and never an animal play',()=>{
 const {s,p}=fixture(['cao','sagui','kraken','dragon-prismatico','arraia','pavao','tubarao'],['spell-mare']);
 const before=JSON.stringify(s),target=p.board[0],gold=p.gold;
 assert.ok(E.play(s,0).needsTarget);assert.equal(JSON.stringify(s),before);
 assert.equal(E.play(s,0,0,'invalid').ok,false);assert.equal(JSON.stringify(s),before);
 assert.ok(E.play(s,0,0,target.uid).ok);assert.deepEqual(stats(target),[4,4]);assert.equal(p.hand.length,0);assert.equal(p.board.length,7);assert.equal(p.gold,gold);assert.equal(p.tide.krakenUses,0);
 assert.deepEqual(stats(p.board[2]),[3,5]);assert.deepEqual(stats(p.board[4]),[2,4]);
 assert.deepEqual(target.buffHistory.map(b=>[b.source,b.reason,b.scope]),[['spell-mare','spell','permanent']]);
 const empty=fixture([],['spell-mare']),snapshot=JSON.stringify(empty.s);assert.equal(E.play(empty.s,0).ok,false);assert.equal(JSON.stringify(empty.s),snapshot);
});

test('fish generates spells with echoes, spells never triple and discard gives no gold',()=>{
 const {s,p}=fixture(['sagui'],[u('peixe',true)]);assert.ok(E.play(s,0).ok);assert.equal(p.hand.length,4);assert.ok(p.hand.every(v=>E.isSpell(v)&&!v.golden));
 const gold=p.gold;assert.ok(E.sellHand(s,0).ok);assert.equal(p.gold,gold);assert.equal(p.hand.length,3);
 p.hand=Array.from({length:9},()=>u('spell-mare'));p.hand.push(u('kraken',true));assert.ok(E.play(s,9).ok);assert.equal(p.hand.length,10);
 assert.equal(E.CARDS.length,92);assert.equal(E.SPELLS.length,1);assert.ok(!E.CARDS.some(c=>c.type==='spell'));assert.ok(E.validateState(s).ok);
});

test('Orca and Polvo upgrade held and future spells, grow beyond five and persist after sales/reload',()=>{
 const {s,p}=fixture(['panda'],['spell-mare',u('orca',true),'polvo']);
 assert.ok(E.play(s,1).ok);assert.deepEqual(E.tidePower(p),{attack:3,health:3});assert.ok(E.play(s,1).ok);
 E.endEffects(s,p);assert.deepEqual(E.tidePower(p),{attack:5,health:3});
 for(let i=0;i<5;i++)E.endEffects(s,p);assert.equal(p.tide.attack,15);
 p.hand.push(u('orca',true));assert.ok(E.play(s,1).ok);assert.equal(p.tide.health,5);
 while(p.board.length>1)assert.ok(E.sell(s,1).ok);
 const restored=E.normalizeState(clone(s)),q=E.getHuman(restored);assert.ok(E.validateState(restored).ok);assert.deepEqual(E.tidePower(q),{attack:17,health:5});
 const before=stats(q.board[0]);assert.ok(E.play(restored,0,0,q.board[0].uid).ok);assert.deepEqual(stats(q.board[0]),[before[0]+17,before[1]+5]);
});

test('Crab and Shark keep independent caps while Ray reacts without a per-turn cap',()=>{
 const {s,p}=fixture([u('caranguejo',true),u('arraia',true),u('tubarao',true),'cao']);const [crab,ray,shark,dog]=p.board;
 for(let i=0;i<4;i++)cast(s,shark);
 assert.deepEqual(stats(shark),[24,10]);assert.deepEqual(stats(ray),[12,16]);assert.equal(ray.tideUses,undefined);
 cast(s,crab);cast(s,crab);assert.deepEqual(stats(crab),[8,16]);assert.equal(crab.tideUses,1);
 cast(s,dog);assert.deepEqual(stats(ray),[16,20]);
 const copy=E.normalizeState(clone(s));assert.equal(E.getHuman(copy).board[2].tideUses,3);
});

test('Kraken uses strongest copy with one shared three-cast limit, including replacement',()=>{
 const {s,p}=fixture([u('kraken'),u('kraken',true),'peixe','cao']);const fish=p.board[2],dog=p.board[3];
 for(let i=0;i<4;i++)cast(s,fish);
 assert.deepEqual(stats(p.board[0]),[15,17]);assert.deepEqual(stats(p.board[1]),[18,22]);assert.deepEqual(stats(fish),[5,6]);assert.deepEqual(stats(dog),[3,3]);assert.equal(p.tide.krakenUses,3);
 assert.ok(E.sell(s,1).ok);const before=stats(p.board[0]);cast(s,fish);assert.deepEqual(stats(p.board[0]),before);
});

test('Moreia reserves next-tavern spells and Polvo echoes improve each activation',()=>{
 const {s,p}=fixture([u('moreia',true),u('panda',true),u('polvo',true)]);E.endEffects(s,p);
 assert.equal(p.turnRewards.length,10);assert.ok(p.turnRewards.every(r=>r.kind==='spell'));assert.equal(p.hand.length,0);assert.equal(p.tide.attack,7);
 E.deliverTurnRewards(s,p);assert.equal(p.hand.length,10);assert.ok(p.hand.every(E.isSpell));
 E.endEffects(s,p);assert.equal(p.turnRewards.length,0);E.deliverTurnRewards(s,p);assert.equal(p.hand.length,10);assert.ok(E.validateState(s).ok);
});

test('Jellyfish death prepares spells without mutating recruitment; death echoes repeat rewards',()=>{
 const jelly=u('agua-viva',true),tatu=u('tatu'),left={level:2,board:[jelly,tatu]},right={level:6,board:[Object.assign(u('cao'),{attack:500,health:500})]},before=clone(left);
 const r=E.simulateCombat(left,right,19);assert.deepEqual(left,before);assert.equal(r.rewardsA.filter(x=>x.kind==='spell').length,4);assert.ok(r.events.some(e=>e.type==='reward'));assert.ok(!r.events.some(e=>e.a.some(v=>E.isSpell(v))));
});

test('economic generation follows owner tavern and excludes its source; discovery cannot exceed owner tier',()=>{
 for(let level=1;level<=6;level++){
  for(const [id,family]of [['coruja','aves'],['libelula','insetos'],['fenrir','canideos']]){const {s,p}=fixture([],[id]);p.level=level;assert.ok(E.play(s,0).ok);assert.equal(s.discovery.length,3);assert.ok(s.discovery.every(v=>E.hasFamily(v,family)&&v.cardId!==id&&E.getCard(v).tier<=(id==='fenrir'?level:Math.min(level,Math.max(2,level-1)))));}
  const {s,p}=fixture(['lobo','vaga-lume']);p.level=level;E.endEffects(s,p);assert.equal(p.turnRewards.length,2);assert.ok(p.turnRewards.every(r=>E.getCard(r.cardId).tier<=level&&!['lobo','vaga-lume'].includes(r.cardId)));assert.ok(E.getCard(p.turnRewards[0].cardId).tier<=Math.max(1,level-1));
  for(const side of [0,1]){const sand={level,board:[u('dragon-areia')]},foe={level:6,board:[Object.assign(u('cao'),{attack:100,health:100})]};const r=E.simulateCombat(...(side?[foe,sand]:[sand,foe]),123);assert.equal((side?r.rewardsB:r.rewardsA)[0].tier,Math.min(level,Math.max(2,level-1)));}
 }
});

test('save validation accepts old saves and spells in hand, rejects forged spells/upgrades',()=>{
 const {s,p}=fixture(['cao'],['spell-mare']);for(const q of s.players)delete q.tide;assert.ok(E.validateState(s).ok);E.normalizeState(s);assert.deepEqual(p.tide,{attack:1,health:1,krakenUses:0});
 for(const change of [q=>q.board.push(q.hand.pop()),q=>q.shop.push(q.hand.pop()),q=>q.hand[0].golden=true,q=>q.hand[0].health=2,q=>q.tide.attack=10000,q=>q.tide.krakenUses=4]){const c=clone(s);change(E.getHuman(c));assert.equal(E.validateState(c).ok,false);}
});

test('current and composed GUI policies spend spells on full boards with isolated previews',()=>{
 const {sources}=require('../simulador/app/catalog.cjs'),{compile}=require('../simulador/app/trace.cjs'),sourcesByBot=sources('current').engines;
 for(const [id,source]of Object.entries(sourcesByBot)){const engine=compile(source,()=>{},false),s=engine.createGame({seed:17309}),p=s.players[1];Object.assign(p,{gold:0,level:6,shop:[],board:Array.from({length:7},(_,i)=>Object.assign(engine.createUnit('cao',id+'-'+i,true),{attack:100,health:100})),hand:[engine.createUnit('spell-mare',id+'-spell')]});engine.botRecruit(s,p);assert.equal(p.board.length,7,id);assert.equal(p.hand.length,0,id);assert.equal(p.board.reduce((n,v)=>n+v.attack+v.health,0),1402,id);assert.ok(engine.validateState(s).ok,id);}
});
