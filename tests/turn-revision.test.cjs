'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js'),C=require('../src/controls.js');
const unit=(id,uid=id,golden=false)=>E.createUnit(id,uid,golden);
const setup=board=>{const s=E.createGame({seed:123}),p=E.getHuman(s);p.board=board;p.level=6;return{s,p};};
const fight=(a,b,seed=13)=>E.simulateCombat({level:6,board:a},{level:6,board:b},seed);
const durable=(id,uid)=>Object.assign(unit(id,uid),{attack:1,health:9999});

test('cleave is restricted to one tier-six creature, including legacy saved copies',()=>{
  assert.deepEqual(E.CARDS.filter(c=>c.keywords.includes('cleave')).map(c=>[c.id,c.tier]),[['dente-sabre',6]]);
  const {s,p}=setup([Object.assign(unit('cerbero'),{cleave:true,swarm:3})]);E.normalizeState(s);
  assert.equal(p.board[0].cleave,undefined);assert.equal(p.board[0].swarm,undefined);assert.equal(E.validateState(s).ok,true);
});

test('a surviving first attacker waits for every other ally, across many seeds',()=>{
  for(let seed=1;seed<=40;seed++){
    const a=['cerbero','cao','tartaruga'].map((id,i)=>durable(id,'a'+i)),b=[durable('tartaruga','enemy')];
    const attacks=fight(a,b,seed).events.filter(e=>e.type==='attackStart'&&e.side===0).slice(0,9);
    assert.deepEqual(attacks.map(e=>e.attackerUid),['a0','a1','a2','a0','a1','a2','a0','a1','a2']);
    assert.deepEqual(attacks.map(e=>e.cycle),[1,1,1,2,2,2,3,3,3]);
  }
});

test('windfury is the explicit two-swing exception and passes the turn afterwards',()=>{
  const r=fight([durable('guepardo','a'),durable('cao','b'),durable('tartaruga','c')],[durable('tartaruga','foe')]);
  const attacks=r.events.filter(e=>e.type==='attackStart'&&e.side===0).slice(0,6);
  assert.deepEqual(attacks.map(e=>e.attackerUid),['a','a','b','c','a','a']);
  assert.deepEqual(attacks.slice(0,2).map(e=>e.swing),[1,2]);assert.match(attacks[1].text,/Ataque duplo 2\/2/);
});

test('ordinary non-insects never inherit stale swarm triggers',()=>{
  for(const id of ['cao','cerbero','pantera','dragonete','pardal','peixe']){
    const victim=Object.assign(unit(id),{swarm:3,taunt:true,health:1}),enemy=Object.assign(unit('tartaruga','enemy'),{attack:1000,health:9999});
    const r=fight([victim],[enemy]);assert.equal(r.events.filter(e=>e.type==='summon'&&e.origin==='synergy').length,0,id);
  }
});

test('all-family cards no longer create automatic insect larvae',()=>{
  for(const id of ['ornitorrinco','quimera']){
    const wild=Object.assign(unit(id),{health:1,taunt:true}),beetle=durable('besouro','beetle'),enemy=Object.assign(unit('tartaruga','enemy'),{attack:1000,health:9999});
    const r=fight([wild,beetle],[enemy]);const larvae=r.events.filter(e=>e.type==='summon'&&e.origin==='synergy'&&e.attackerUid===id);
    assert.equal(larvae.length,0);assert.equal(r.events.filter(e=>e.type==='summon').length,0);
  }
});

test('target selection is transactional, validates eligibility and repeats on the chosen ally',()=>{
  const {s,p}=setup([unit('gatinho','first'),unit('cao','wrong'),unit('lince','chosen'),unit('sagui','echo',true)]);p.hand=[unit('lince','source')];
  const before=JSON.stringify(s),prompt=C.drop(s,{zone:'hand',uid:'source'},{zone:'board',beforeUid:'wrong'});
  assert.equal(prompt.needsTarget,true);assert.deepEqual(prompt.targets,['first','chosen']);assert.equal(JSON.stringify(s),before);
  assert.equal(E.play(s,0,1,'wrong').ok,false);assert.equal(JSON.stringify(s),before);
  const a=p.board[2].attack,h=p.board[2].health,rng=s.rng;
  assert.equal(E.play(s,0,1,'chosen').ok,true);assert.equal(p.board[1].uid,'source');
  const chosen=p.board.find(u=>u.uid==='chosen');assert.equal(chosen.attack,a+6);assert.equal(chosen.health,h+6);
  assert.equal(p.board[0].attack,2);assert.equal(s.rng,rng);assert.equal(E.validateState(s).ok,true);
});

test('elephant grants permanent taunt only to the chosen ally, and targetless play is legal',()=>{
  const {s,p}=setup([unit('cao','a'),unit('pardal','b')]);p.hand=[unit('elefante','e')];
  E.play(s,0,undefined,'b');assert.equal(p.board[0].taunt,undefined);assert.equal(p.board[1].taunt,true);assert.equal(p.board[1].health,4);
  E.endTurn(s);E.nextRound(s);assert.equal(p.board.find(u=>u.uid==='b').taunt,true);
  const empty=setup([]);empty.p.hand=[unit('lince')];assert.equal(E.play(empty.s,0).ok,true);
});

test('granted taunt persists when the recipient combines into a golden triple',()=>{
  const {s,p}=setup([unit('cao','a')]);p.hand=[unit('elefante','e')];E.play(s,0,undefined,'a');
  p.hand=[unit('cao','b')];p.shop=[unit('cao','c')];p.gold=3;E.buy(s,0);
  const golden=p.hand.find(u=>u.cardId==='cao');assert.equal(golden.golden,true);assert.equal(golden.taunt,true);assert.equal(golden.health,8);
});

test('end echo takes the greatest multiplier and alpha uses adjacent canids deterministically',()=>{
  for(const [auras,times] of [[[],1],[[unit('panda')],2],[[unit('panda','a'),unit('panda','b')],2],[[unit('panda','a'),unit('panda','b',true)],3]]){
    const {s,p}=setup([unit('cao','left'),unit('lobo-alfa'),unit('cao','right'),unit('cao','distant'),...auras]),rng=s.rng;
    E.endEffects(s,p);assert.equal(p.board[0].attack,3+2*times);assert.equal(p.board[2].health,3+2*times);assert.equal(p.board[3].attack,3);assert.equal(s.rng,rng);
  }
});

test('gold reserve changes future income, persists after sale and caps at fifteen',()=>{
  const {s,p}=setup([unit('capivara','cap',true),unit('panda')]);p.gold=2;E.endEffects(s,p);
  assert.equal(p.gold,2);assert.equal(p.goldCap,14);assert.equal(E.goldIncome(s,p),7);
  E.endEffects(s,p);assert.equal(p.goldCap,15);p.board=[];
  E.endTurn(s);E.nextRound(s);assert.equal(p.gold,9);assert.equal(p.goldCap,15);
  assert.match(E.getCardText(unit('capivara','gold',true)),/em 2, até cinco acima do limite inicial/);
});

test('generated cards and discoveries arrive next recruitment, scale with echoes and respect the hand limit',()=>{
  for(const [id,family,tier] of [['lobo','canideos',5],['vaga-lume','insetos',6],['dragon-esmeralda','dragoes',6]]){
    const {s,p}=setup([unit(id,'source',true),unit('panda','echo',true)]);E.endEffects(s,p);
    assert.equal(p.hand.length,0);assert.equal(p.turnRewards.length,6);
    assert.ok(p.turnRewards.every(r=>E.hasFamily(r.cardId,family)&&E.getCard(r.cardId).tier<=tier&&!E.getCard(r.cardId).token));
    const saved=JSON.parse(JSON.stringify(s));assert.equal(E.validateState(saved).ok,true);E.deliverTurnRewards(saved,E.getHuman(saved));
    assert.equal(E.getHuman(saved).turnRewards.length,0);assert.ok(E.getHuman(saved).hand.length>0);assert.equal(E.validateState(saved).ok,true);
  }
  const full=setup([unit('fenrir'),unit('panda')]);full.p.hand=Array.from({length:9},(_,i)=>unit('cao','h'+i,true));E.endEffects(full.s,full.p);assert.equal(full.p.turnRewards.length,1);
  E.deliverTurnRewards(full.s,full.p);assert.equal(full.s.discovery.length,3);E.discover(full.s,0);assert.equal(full.p.hand.length,10);assert.equal(full.s.pendingRewards,0);assert.equal(E.validateState(full.s).ok,true);
});

test('multiple Fenrir discoveries survive a save and are chosen independently from three cards',()=>{
  const {s,p}=setup([unit('fenrir'),unit('panda')]);E.endTurn(s);assert.equal(s.discovery.length,0);assert.equal(p.turnRewards.length,2);
  E.nextRound(s);assert.equal(s.pendingRewards,2);assert.equal(s.discoverySource,'Fenrir da Lua');assert.equal(s.discovery.length,3);
  const saved=JSON.parse(JSON.stringify(s));assert.equal(E.validateState(saved).ok,true);
  assert.ok(saved.discovery.every(u=>E.hasFamily(u,'canideos')));assert.equal(E.endTurn(saved).ok,false);
  E.discover(saved,0);assert.equal(saved.pendingRewards,1);assert.equal(saved.discovery.length,3);E.discover(saved,2);
  assert.equal(saved.pendingRewards,0);assert.equal(saved.discovery.length,0);assert.equal(E.validateState(saved).ok,true);
});

test('start echo repeats card effects but never family bonuses or shield charges',()=>{
  for(const [golden,times] of [[false,2],[true,3]]){
    const board=[unit('cao','left'),unit('cerbero'),unit('cao','right'),unit('cervo','echo',golden),unit('cervo','lesser')];
    const r=fight(board,[]),left=r.finalA.find(u=>u.uid==='left');assert.equal(left.attack,3+4*times);assert.equal(left.health,3+4*times);
    const insects=fight([unit('aranha'),unit('besouro'),unit('cervo','echo',golden)],[]);assert.equal(insects.finalA[1].shield,true);assert.equal(insects.finalA[1].poisonous,true);
    const enemy=durable('tartaruga','enemy');const ruby=fight([unit('dragon-rubi'),unit('dragon-cobre'),unit('cervo','echo',golden)],[enemy]);
    assert.equal(ruby.events.filter(e=>e.type==='effect'&&e.text.includes('Sopro de Rubi')).length,times);
    assert.equal(ruby.events.filter(e=>e.type==='effect'&&e.text.includes('Sopro dos dragões')).length,0);
  }
});

test('new reward metadata is validated while older saves remain compatible',()=>{
  const {s}=setup([]);for(const p of s.players){delete p.goldCap;delete p.turnRewards;}assert.equal(E.validateState(s).ok,true);
  E.normalizeState(s);s.players[0].goldCap=16;assert.equal(E.validateState(s).ok,false);s.players[0].goldCap=10;
  s.players[0].turnRewards=[{kind:'card',cardId:'missing',source:'fake'}];assert.equal(E.validateState(s).ok,false);
});

test('bird composition grants no automatic attack or shield even with a golden start echo',()=>{
  const a=unit('pardal','a'),b=unit('pica-pau','b'),r=fight([a,b,unit('cervo','echo',true)],[]);
  assert.equal(r.finalA[0].attack,a.attack);assert.equal(r.finalA[1].attack,b.attack);
  assert.equal(r.finalA[0].shield,undefined);assert.equal(r.finalA[1].shield,undefined);
  assert.equal(a.attack,E.getCard('pardal').attack);assert.equal(a.shield,undefined);
});
