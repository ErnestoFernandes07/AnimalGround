'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),E=require('../src/engine.js');
let serial=0;const unit=(id,g=false)=>E.createUnit(id,'water340-'+(++serial),g),copy=x=>JSON.parse(JSON.stringify(x));
function setup(board=[],hand=[]){const s=E.createGame({seed:34001}),p=E.getHuman(s);Object.assign(p,{level:6,gold:10,board:board.map(x=>typeof x==='string'?unit(x):x),hand:hand.map(x=>typeof x==='string'?unit(x):x),shop:[]});return{s,p};}
function cast(s,target){const p=E.getHuman(s);p.hand.push(unit('spell-mare'));assert.ok(E.play(s,p.hand.length-1,0,target.uid).ok);}
const giant=()=>Object.assign(unit('cao'),{attack:9999,health:9999});
const combat=(board,other=[giant()])=>E.simulateCombat({level:6,board},{level:6,board:other},34007);

test('early Polvo scales attack; Orca scales both axes, survives sale and round trip',()=>{
 const {s,p}=setup(['polvo'],[unit('orca',true)]);assert.equal(E.getCard('polvo').tier,3);assert.deepEqual([p.board[0].attack,p.board[0].health],[1,4]);
 E.endEffects(s,p);assert.deepEqual(E.tidePower(p),{attack:2,health:1});assert.ok(E.play(s,0).ok);assert.deepEqual(E.tidePower(p),{attack:4,health:3});
 E.sell(s,1);E.sell(s,0);const saved=E.normalizeState(copy(s));assert.ok(E.validateState(saved).ok);assert.deepEqual(E.tidePower(E.getHuman(saved)),{attack:4,health:3});
});
test('Moreia doubles delivery while golden echoes still respect hand and triple reservations',()=>{
 const {s,p}=setup(['sagui'],[unit('moreia',true)]);p.hand[0].tripleReward=true;assert.ok(E.play(s,0).ok);assert.equal(p.hand.length,8);assert.equal(s.pendingRewards,1);assert.ok(E.discover(s,0).ok);assert.equal(p.hand.length,9);
 E.endEffects(s,p);assert.equal(p.turnRewards.length,1);E.deliverTurnRewards(s,p);assert.equal(p.hand.length,10);assert.ok(E.validateState(s).ok);
});
test('Ray rewards every eligible tide, never itself or another family',()=>{
 const {s,p}=setup([unit('arraia',true),'peixe','cao']);const [ray,fish,dog]=p.board;
 for(let n=0;n<7;n++)cast(s,fish);assert.deepEqual([ray.attack,ray.health],[18,22]);
 cast(s,dog);assert.deepEqual([ray.attack,ray.health],[18,22]);cast(s,ray);assert.deepEqual([ray.attack,ray.health],[19,23]);
 assert.equal(ray.tidesReceived,1);assert.equal(fish.tidesReceived,7);assert.ok(E.validateState(s).ok);
});
test('Leviathan counts successful casts on itself, independently of buff magnitude or reactions',()=>{
 const {s,p}=setup(['leviata','arraia','kraken',unit('caranguejo',true)]);const [levi,ray,kraken,crab]=p.board;
 p.tide={attack:7,health:9,krakenUses:0};assert.equal(E.leviathanDamage(levi),3);
 cast(s,levi);assert.equal(levi.tidesReceived,1);assert.equal(E.leviathanDamage(levi),5);assert.equal(ray.tidesReceived,0);assert.equal(kraken.tidesReceived,0);
 cast(s,crab);assert.equal(crab.tidesReceived,1);assert.equal(levi.tidesReceived,1);levi.health=900;assert.equal(E.leviathanDamage(levi),5);
 p.hand.push(unit('spell-mare'));const before=copy(s);assert.equal(E.play(s,p.hand.length-1,0,'missing-target').ok,false);assert.deepEqual(s,before);
 assert.match(E.getCardText(levi),/Marés recebidas: 1\. Dano atual: 5/);
});
test('triple sums cast counters once, preserves them in saves, and golden damage doubles',()=>{
 const {s,p}=setup(['leviata','leviata']);cast(s,p.board[0]);cast(s,p.board[0]);cast(s,p.board[1]);p.shop=[unit('leviata')];assert.ok(E.buy(s,0).ok);
 const g=p.hand.find(u=>u.cardId==='leviata');assert.ok(g.golden);assert.equal(g.tidesReceived,3);assert.equal(E.leviathanDamage(g),18);
 const saved=E.normalizeState(copy(s));assert.ok(E.validateState(saved).ok);assert.equal(E.getHuman(saved).hand[0].tidesReceived,3);
});
test('death echoes repeat the tide damage; rebirth starts with a basic counter',()=>{
 for(const golden of [false,true]){
  const levi=Object.assign(unit('leviata',golden),{tidesReceived:5,reborn:true}),echo=Object.assign(unit('tatu'),{health:9999});const before=copy(levi),r=combat([levi,echo]);assert.deepEqual(levi,before);
  const first=r.events.filter(e=>e.type==='effect'&&e.attackerUid===levi.uid);assert.equal(first.length,2);assert.ok(first.every(e=>e.text.includes((golden?26:13)+' de dano')));
  const rebornEvent=r.events.find(e=>e.type==='reborn'&&e.a.some(u=>u.cardId==='leviata'));assert.ok(rebornEvent);const reborn=rebornEvent.a.find(u=>u.cardId==='leviata');assert.equal(reborn.tidesReceived,0);
  const after=r.events.filter(e=>e.type==='effect'&&e.attackerUid===reborn.uid);assert.ok(after.length);assert.ok(after.every(e=>e.text.includes((golden?6:3)+' de dano')));
 }
});
test('legacy saves remain readable without invented counts; malformed and spell counters are rejected',()=>{
 const {s,p}=setup(['leviata'],['spell-mare']);delete p.board[0].tidesReceived;assert.ok(E.validateState(s).ok);assert.equal(E.leviathanDamage(p.board[0]),3);
 for(const count of [-1,1.5,10000,'2']){const saved=copy(s);E.getHuman(saved).board[0].tidesReceived=count;assert.equal(E.validateState(saved).ok,false);}
 const saved=copy(s);E.getHuman(saved).hand[0].tidesReceived=1;assert.equal(E.validateState(saved).ok,false);
 p.board[0].tidesReceived=9999;cast(s,p.board[0]);assert.equal(p.board[0].tidesReceived,9999);assert.equal(E.leviathanDamage(p.board[0]),9999);
});
test('summon inheritance defaults to basic bodies and is enabled only by the explicit card flag',()=>{
 const box={module:{exports:{}}};vm.runInNewContext(fs.readFileSync(require.resolve('../src/engine.js'),'utf8'),box);const engine=box.module.exports;
 const baseText=engine.getCard('formiga').text;
 for(const enabled of [false,true])for(const golden of [false,true]){
  const c=engine.getCard('formiga');if(enabled)c.inheritSummonBuffs=true;else delete c.inheritSummonBuffs;c.text=baseText+(enabled?' Cada invocação herda uma vez os buffs permanentes do invocador.':'');
  const u=engine.createUnit('formiga','parent',golden),m=golden?2:1;u.attack+=3;u.health+=4;u.shield=true;u.tidesReceived=7;
  const r=engine.simulateCombat({level:6,board:[u]},{level:6,board:[Object.assign(engine.createUnit('cao','foe'),{attack:9999,health:9999})]},34011);
  const event=r.events.find(e=>e.type==='summon'),child=event.a.find(v=>v.uid===event.targetUid);assert.equal(child.attack,m+(enabled?3:0));assert.equal(child.health,m+(enabled?4:0));assert.ok(!child.shield);assert.equal(child.tidesReceived,0);
  if(!golden)assert.equal(engine.getCardText(u).includes('herda uma vez'),enabled);
 }
 for(const c of E.CARDS){assert.equal(E.getCardText(c.id).includes('herda uma vez'),c.inheritSummonBuffs===true,c.id);assert.equal(E.getCardText({cardId:c.id,golden:true}).includes('herda uma vez'),c.inheritSummonBuffs===true,c.id);}
});

test('all eight summon effects honor the reviewed normal/golden bodies and provenance',()=>{
 const cases=[['formiga',1,1,false],['abelha',1,1,false],['filhote',2,2,false],['coiote',3,3,false],['flamingo',3,2,false],['baleia',3,3,true],['rainha',4,4,true],['lobo-ancestral',7,7,true]];
 for(const [id,attack,health,inherits]of cases)for(const golden of [false,true]){
  const parent=unit(id,golden),m=golden?2:1;parent.attack+=11;parent.health+=13;parent.tidesReceived=8;
  const r=combat([parent]),spawn=r.events.find(e=>e.type==='summon'),child=spawn.a.find(u=>u.uid===spawn.targetUid);
  assert.deepEqual([child.attack,child.health],[attack*m+(inherits?11:0),health*m+(inherits?13:0)],id+' '+golden);
  assert.equal(child.tidesReceived,0,id);assert.equal(child.buffHistory.some(b=>b.reason==='inherit'),inherits,id);
 }
});
