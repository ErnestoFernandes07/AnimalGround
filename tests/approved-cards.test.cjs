'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,path.basename(__dirname)==='tests'?'..':'../..');
const E=require(process.env.FAUNA_TEST_ENGINE?path.resolve(process.env.FAUNA_TEST_ENGINE):path.join(root,'src/engine.js'));
let serial=0;const u=(id,g=false)=>E.createUnit(id,'approved-'+(++serial),g);
function setup(board=[],hand=[]){const s=E.createGame({seed:401}),p=E.getHuman(s);p.board=board.map(x=>typeof x==='string'?u(x):x);p.hand=hand.map(x=>typeof x==='string'?u(x):x);return{s,p};}
const play=(s,i=0,slot,target)=>{const p=E.getHuman(s),t=target||E.bestPlayTarget(p,p.hand[i])?.uid;assert.equal(E.play(s,i,slot,t).ok,true);};
const stats=v=>[v.attack,v.health];
const fight=(board,foes=[Object.assign(u('cao'),{attack:1,health:200})],seed=42)=>E.simulateCombat({board,level:6},{board:foes,level:6},seed);

test('approved catalog preserves reviewed bodies and adds the approved shrimp',()=>{
 const proposal=require(path.join(root,'docs/propostas/cartas-v1.json'));assert.equal(E.CARDS.length,process.env.FAUNA_TEST_ENGINE?91:92);assert.equal(E.CARDS.filter(c=>!c.token).length,process.env.FAUNA_TEST_ENGINE?84:85);
 for(const e of proposal.entries){const c=E.getCard(e.id),expected=(!process.env.FAUNA_TEST_ENGINE&&[...require('../docs/propostas/aquaticos-3.4.0.json').entries,...require('../docs/propostas/aves-3.1.0.json').entries,...require('../docs/propostas/mares-3.0.0.json').entries].find(r=>r.id===e.id)?.after)||(e.decision==='manter'?e.current:e.proposed);assert.deepEqual([c.attack,c.health],[expected.attack,expected.health],e.id);}
 assert.equal(E.getCard('token-alevino').token,true);assert.deepEqual(E.getCard('roc').keywords,['windfury']);assert.ok(E.getCard('quimera').keywords.includes('taunt'));
});
test('three opening buffs work alone; choosing self/ally is transactional and repeatable',()=>{
 for(const [id,expected]of [['gatinho',[3,2]],['cupim',[2,3]],['peixe',[1,2]]]){const{s,p}=setup([],[id]);play(s);assert.deepEqual(stats(p.board[0]),expected);}
 const{s,p}=setup(['gatinho','sagui'],['gatinho']),before=JSON.stringify(s),source=p.hand[0];
 const request=E.play(s,0);assert.ok(request.needsTarget);assert.ok(request.targets.includes(source.uid));assert.equal(JSON.stringify(s),before);
 assert.equal(E.play(s,0,0,'missing').ok,false);assert.equal(JSON.stringify(s),before);
 play(s,0,0,source.uid);assert.deepEqual(stats(source),[4,2]);assert.equal(p.board[1].attack,2);
});
test('discount is limited to current upgrade, echoes double and no refund carries over',()=>{
 const{s,p}=setup([u('sagui',true)],['tartaruga']);p.gold=0;p.upgradeCost=2;play(s);assert.equal(p.upgradeCost,0);assert.equal(p.gold,0);
 assert.ok(E.upgrade(s).ok);assert.equal(p.level,2);assert.equal(p.upgradeCost,7);p.level=6;p.upgradeCost=0;p.hand=[u('tartaruga',true)];play(s);assert.equal(p.upgradeCost,0);
});
test('free refresh credits survive saves and rounds, work at zero gold and consume before gold',()=>{
 const{s,p}=setup(['sagui'],[u('dragon-musgo',true)]);p.gold=0;play(s);assert.equal(p.freeRefreshes,4);
 assert.ok(E.validateState(s).ok);assert.ok(E.refresh(s).ok);assert.equal(p.freeRefreshes,3);assert.equal(p.gold,0);
 const copy=E.normalizeState(JSON.parse(JSON.stringify(s)));assert.equal(E.getHuman(copy).freeRefreshes,3);
 p.gold=2;assert.ok(E.refresh(s).ok);assert.equal(p.gold,2);p.freeRefreshes=0;assert.ok(E.refresh(s).ok);assert.equal(p.gold,1);
 const old=E.createGame({seed:51});for(const player of old.players)delete player.freeRefreshes;assert.ok(E.validateState(old).ok);E.normalizeState(old);assert.ok(old.players.every(x=>x.freeRefreshes===0));
 const h=setup(['cao'],['beija-flor']);play(h.s);assert.equal(h.p.freeRefreshes,1);assert.equal(h.p.board[0].attack,3);
});
test('specific discoveries enforce tiers, exclude Fenrir, reserve hand slots and stack with echoes',()=>{
 for(const id of ['dente-sabre','fenrir']){
  const{s,p}=setup(['sagui'],[u(id,true)]);p.level=5;play(s);assert.equal(s.pendingRewards,4);
  while(s.discovery.length){assert.ok(s.discovery.every(v=>E.getCard(v).tier>=3&&E.getCard(v).tier<=(id==='fenrir'?6:5)));assert.ok(s.discovery.every(v=>v.cardId!=='fenrir'));assert.ok(E.discover(s,0).ok);}
  assert.ok(E.validateState(s).ok);
 }
 const{s,p}=setup(['fenrir','panda']);p.level=5;E.endEffects(s,p);assert.equal(p.turnRewards.length,2);assert.equal(p.turnRewards[0].minTier,3);assert.equal(p.turnRewards[0].tier,5);assert.deepEqual(p.turnRewards[0].exclude,['fenrir']);
});
test('selling seahorse yields normal gold and plain fry, golden count is two; no recursive sale loop',()=>{
 const{s,p}=setup(['cavalo-marinho','sagui','tatu']);const g=p.gold;assert.ok(E.sell(s,0).ok);assert.equal(p.gold,g+1);assert.equal(p.hand[0].cardId,'token-alevino');assert.deepEqual(stats(p.hand[0]),[2,2]);
 assert.ok(E.sellHand(s,0).ok);assert.equal(p.gold,g+2);assert.equal(p.hand.length,0);
 p.hand=[u('cavalo-marinho',true)];assert.ok(E.sellHand(s,0).ok);assert.equal(p.hand.length,2);assert.ok(p.hand.every(v=>v.cardId==='token-alevino'&&!v.golden));
 p.board=[u('cavalo-marinho')];assert.ok(E.sell(s,0).ok);assert.equal(p.hand.length,1);assert.ok(p.hand[0].golden&&p.hand[0].tripleReward);assert.deepEqual(stats(p.hand[0]),[4,4]);
 play(s);assert.equal(s.pendingRewards,1);assert.ok(E.validateState(s).ok);
});
test('full hand sale warns explicitly and respects capacity',()=>{
 const{s,p}=setup([u('cavalo-marinho',true)],Array.from({length:10},()=>u('cao')));const r=E.sell(s,0);assert.ok(r.ok);assert.match(r.message,/2 Alevino.*perdido/);assert.equal(p.hand.length,10);assert.match(s.log.at(-1),/Mão cheia/);
});
test('targeted buffs choose legal family, Husky uses actual neighbors',()=>{
 const{s,p}=setup(['cao','cao','pardal'],['husky']);play(s,0,1);assert.deepEqual(stats(p.board[0]),[4,4]);assert.deepEqual(stats(p.board[2]),[4,4]);assert.deepEqual(stats(p.board[3]),[2,2]);
 const x=setup(['leviata','cao','sagui'],['orca']);play(x.s);assert.equal(x.p.board[0].health,9);assert.equal(x.p.board[1].health,3);assert.equal(x.p.tide.health,3);
 const y=setup(['peixe','cao'],['pelicano']);play(y.s,0,undefined,y.p.board[0].uid);assert.deepEqual(stats(y.p.board[0]),[3,4]);
});
test('on-play engines exclude newcomer, use lowest health and distinct family bodies',()=>{
 const a=setup(['sucuarana','gatinho','lince','tigre'],['gatinho']);play(a.s,0,undefined,a.p.hand[0].uid);assert.deepEqual(a.p.board.map(stats),[[3,5],[3,3],[3,4],[4,4],[3,2]]);
 const b=setup(['kraken','peixe','cao'],['peixe']);play(b.s);assert.deepEqual(b.p.board.map(stats),[[3,5],[1,2],[3,3],[1,2]]);
 const c=setup(['pavao','besouro','aguia'],['aguia']);play(c.s);assert.deepEqual(stats(c.p.board[1]),[2,5]);assert.deepEqual(stats(c.p.board.at(-1)),[4,4]);
 const d=setup(['dragon-prismatico','cao','peixe','gatinho','ornitorrinco'],['pardal']);play(d.s);const gains=d.p.board.filter(v=>v.buffHistory?.some(h=>h.source==='dragon-prismatico'));assert.equal(gains.length,5);assert.equal(gains.includes(d.p.board.at(-1)),false);
});
test('dragon end growth spreads to allies and Coral requires dragons, not aquatic bodies',()=>{
 const{s,p}=setup(['dragon-ancestral','dragon-coral','peixe']);E.endEffects(s,p);assert.deepEqual(p.board.map(stats),[[3,6],[5,7],[1,2]]);
 const q=setup(['dragon-coral','peixe','orca']);E.endEffects(q.s,q.p);assert.deepEqual(stats(q.p.board[0]),[3,5]);
 const w=setup(['lobo']);w.p.level=6;E.endEffects(w.s,w.p);assert.ok(w.p.turnRewards.every(r=>E.getCard(r.cardId).tier<=5&&r.cardId!=='lobo'));
});
test('Roc empowers fixed first two birds even across repeats; Moth gives six and preserves rebirth condition',()=>{
 const board=['roc','aguia','pardal','fenix','cervo'].map(id=>u(id)),r=fight(board),event=r.events.filter(e=>e.attackerUid===board[0].uid&&e.type==='buff').at(-1);
 const last=r.events.find(e=>e.type==='attackStart'),birds=last.a;assert.deepEqual(stats(birds.find(v=>v.uid===board[1].uid)),[10,10]);assert.ok(birds.find(v=>v.uid===board[2].uid).windfury);assert.equal(birds.find(v=>v.uid===board[3].uid).shield,undefined);assert.equal(birds.find(v=>v.uid===board[0].uid).shield,undefined);
 const b=['mariposa','besouro','formiga'].map(id=>u(id)),m=fight(b).events.find(e=>e.type==='attackStart').a;assert.deepEqual(stats(m[1]),[8,11]);assert.equal(m[1].reborn,true);assert.equal(!!m[2].reborn,false);
});
test('golden text doubles quantities without doubling discovery tiers, target counts or fry stats',()=>{
 assert.match(E.getCardText(u('cavalo-marinho',true)),/dois Alevinos 2\/2/);assert.match(E.getCardText(u('dente-sabre',true)),/dois Felinos de nível três a cinco/);assert.match(E.getCardText(u('roc',true)),/duas.*\+6\/\+6/);assert.match(E.getCardText(u('dragon-musgo',true)),/duas renovações/);
});
test('Jaguatirica keeps original right-side order through simultaneous deaths and death echo',()=>{
 const target=Object.assign(u('cao'),{health:40}),source=u('jaguatirica');
 const r=fight([u('cao'),source,u('pardal'),target,u('tatu')],[u('dragon-rubi'),u('cao'),u('peixe')]);
 const first=r.events.find(e=>e.type==='attackStart').a.find(v=>v.uid===target.uid);
 assert.deepEqual(stats(first),[7,41]);assert.equal(first.buffHistory.find(h=>h.source==='jaguatirica').health,4);
 assert.deepEqual(stats(target),[3,40]);
});
test('historical 2.7.0 Sand targets lowest surviving health, ties follow field order',()=>{
 const sand=Object.assign(u('dragon-areia'),{health:1}),first=Object.assign(u('peixe'),{health:2}),second=Object.assign(u('gatinho'),{health:2});
 const r=require('../balance/baselines/2.7.0.cjs').simulateCombat({board:[sand,Object.assign(u('cao'),{health:100})],level:6},{board:[u('dragon-rubi'),first,second],level:6},42);
 const beforeAttack=r.events.slice(0,r.events.findIndex(e=>e.type==='attackStart'));
 assert.ok(beforeAttack.some(e=>e.type==='death'&&e.targetUid===first.uid));assert.ok(!beforeAttack.some(e=>e.type==='death'&&e.targetUid===second.uid));
});
