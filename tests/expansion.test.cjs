'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/engine.js');
const unit=(id,uid=id,golden=false)=>E.createUnit(id,uid,golden);
const fight=(a,b,seed=13,options)=>E.simulateCombat({level:6,board:a},{level:6,board:b},seed,options);
function enemy(){const e=unit('cao','enemy');e.attack=1000;e.health=9999;return e;}
function setup(board){const s=E.createGame({seed:123}),p=E.getHuman(s);p.board=board;return{s,p};}

test('expanded catalog has 85 recruits, 7 tokens and two plans per family',()=>{
  assert.equal(E.CARDS.filter(c=>!c.token).length,85);assert.equal(E.CARDS.filter(c=>c.token).length,7);
  for(const f of E.FAMILIES){assert.equal(E.CARDS.filter(c=>!c.token&&c.family===f.id).length,f.id==='aquaticos'?13:12);assert.equal(E.STRATEGIES.filter(s=>s.family===f.id).length,2);}
  for(const s of E.STRATEGIES){assert.equal(s.core.length,6);for(const id of s.core.concat(s.cycle))assert.ok(E.getCard(id)&&!E.getCard(id).token);}
  for(const id of ['sagui','tatu']){const c=E.getCard(id);assert.equal(c.tier,5);assert.equal(c.family,'neutros');assert.ok(c.attack+c.health<=7);}
});
test('wildcards count for each family but cannot fake seven distinct creatures',()=>{
  const one=[unit('ornitorrinco')];
  assert.equal(E.familiesOf(one[0]).length,7);assert.equal(E.uniqueFamilies(one).length,1);
  assert.ok(E.getSynergies(one).every(s=>!s.active));
  const board=[unit('ornitorrinco'),unit('quimera'),unit('cao')];
  assert.equal(E.uniqueFamilies(board).length,3);
  assert.equal(E.getSynergies(board).find(s=>s.family==='canideos').count,3);
  assert.equal(E.getSynergies(board).find(s=>s.family==='neutros').level,0);
  for(const order of [board,board.slice().reverse()])assert.equal(new Set(E.uniqueFamilies(order)).size,3);
  assert.equal(E.uniqueFamilies([unit('ornitorrinco'),unit('cao','a'),unit('cao','b')]).length,2);
});
test('a wildcard gets a menagerie buff once and is eligible as another family',()=>{
  const wild=unit('ornitorrinco'),{s,p}=setup([wild,unit('cao'),unit('peixe')]);p.hand=[unit('beija-flor')];E.play(s,0);
  assert.equal(wild.attack,2);
  const cat=unit('gatinho'),t=setup([wild,cat]);t.p.hand=[unit('tigre')];E.play(t.s,0);
  assert.equal(wild.attack,4);assert.equal(cat.attack,4);
});
test('play multiplier uses maximum, golden is triple, watchers react only once',()=>{
  for(const [auras,times] of [[[],1],[[unit('sagui')],2],[[unit('sagui','a'),unit('sagui','b')],2],[[unit('sagui','a'),unit('sagui','b',true)],3]]){
    const target=unit('cao'),{s,p}=setup([target,...auras]);p.hand=[unit('pardal')];E.play(s,0,undefined,target.uid);
    const total=p.board.reduce((n,u)=>n+u.health-E.getCard(u).health*(u.golden?2:1),0);assert.equal(total,times);
  }
  const ray=unit('arraia'),{s,p}=setup([ray,unit('sagui','echo',true)]);p.hand=[unit('peixe')];E.play(s,0);
  assert.equal(ray.attack,2);assert.equal(ray.health,4);assert.equal(p.hand.length,3); // echoes generate spells, no animal-play reaction
  assert.deepEqual(E.getCardSkills('sagui'),['echoPlay']);assert.deepEqual(E.getCardSkills('tatu'),['echoDeath']);
});
test('death echo repeats the deathrattle but not rebirth and creates no family larvae',()=>{
  for(const golden of [false,true]){
    const ant=unit('formiga'),beetle=unit('besouro'),echo=unit('tatu','echo',golden);ant.taunt=true;echo.health=9999;beetle.health=9999;
    const r=fight([ant,beetle,echo],[enemy()]);
    const death=r.events.findIndex(e=>e.type==='death'&&e.targetUid==='formiga');
    const nextDeath=r.events.findIndex((e,i)=>i>death&&e.type==='death');
    const events=r.events.slice(death,nextDeath<0?undefined:nextDeath);
    assert.equal(events.filter(e=>e.type==='summon'&&e.origin==='card').length,golden?3:2);
    assert.equal(events.filter(e=>e.type==='summon'&&e.origin==='synergy').length,0);
  }
  const phoenix=unit('fenix'),echo=unit('tatu');echo.health=9999;phoenix.taunt=true;
  assert.equal(fight([phoenix,echo],[enemy()]).events.filter(e=>e.type==='reborn'&&e.text.includes('Fênix')).length,1);
});
test('an aura dying in the same damage batch cannot repeat a deathrattle',()=>{
  const ant=unit('formiga'),echo=unit('tatu'),attacker=unit('dente-sabre');ant.taunt=true;ant.health=1;echo.health=1;attacker.attack=100;attacker.health=9999;
  const r=fight([ant,echo],[attacker,unit('cao','a'),unit('cao','b')],1);
  assert.equal(r.events.filter(e=>e.type==='summon'&&e.origin==='card').length,1);
});
test('basic summons ignore parent buffs; explicit Whale inheritance applies once',()=>{
  const ant=unit('formiga');ant.attack+=7;ant.health+=9;ant.taunt=true;
  const beetle=unit('besouro');beetle.health=9999;
  const r=fight([ant,beetle],[enemy()]);
  const born=r.events.filter(e=>e.type==='summon').slice(0,2).map(e=>e.a.find(u=>u.uid===e.targetUid));
  assert.equal(born.length,1);for(const u of born){assert.equal(u.attack,1);assert.equal(u.health,1);}
  const whale=unit('baleia');whale.taunt=true;whale.attack+=7;whale.health+=9;const fish=unit('peixe');fish.health=9999;
  const w=fight([whale,fish],[enemy()]);
  const first=w.events.find(e=>e.type==='summon'&&e.origin==='card').a.find(u=>u.cardId==='token-peixe');
  assert.equal(first.attack,10);assert.equal(first.health,12); // only the declared permanent inheritance
});
test('summon auras apply to newborns and vanish with their owner',()=>{
  const pup=unit('filhote');pup.taunt=true;const dingo=unit('dingo');dingo.health=9999;
  const r=fight([pup,dingo],[enemy()]);
  const e=r.events.find(e=>e.type==='summon');const u=e.a.find(v=>v.uid===e.targetUid);
  assert.equal(u.attack,6);assert.equal(u.health,6);
  const ant=unit('formiga');ant.taunt=true;const scarab=unit('escaravelho');scarab.health=9999;
  const a=fight([ant,scarab],[enemy()]).events.find(e=>e.type==='summon');
  assert.equal(a.a.find(v=>v.uid===a.targetUid).shield,true);
});
test('resurrection target filtering finds eligible alternatives of the same family',()=>{
  const cocoon=unit('casulo'),queen=unit('rainha'),echo=unit('tatu'),heron=unit('garca');
  const r=fight([cocoon,queen,echo,heron],[]);
  assert.equal(r.finalA.find(u=>u.cardId==='rainha').reborn,true);assert.equal(r.finalA.find(u=>u.cardId==='tatu').reborn,true);
  assert.equal(queen.reborn,undefined);
});
test('spider and moth grant temporary protection without changing the recruit board',()=>{
  const a=[unit('aranha'),unit('besouro'),unit('mariposa')],before=JSON.stringify(a),r=fight(a,[]);
  const beetle=r.finalA.find(u=>u.cardId==='besouro');assert.equal(beetle.poisonous,true);assert.equal(beetle.reborn,true);
  assert.equal(beetle.attack,8);assert.equal(JSON.stringify(a),before);
});
test('combat fast mode is identical to replay mode including capped attacks',()=>{
  for(let i=0;i<14;i++){
    const a=E.STRATEGIES[i].core.map((id,j)=>unit(id,'a'+j)),b=E.STRATEGIES[(i+5)%14].core.map((id,j)=>unit(id,'b'+j));
    const recorded=fight(a,b,800+i),fast=fight(a,b,800+i,{record:false});
    assert.deepEqual({...recorded,events:[]},fast);assert.equal(fast.attackLimitReached,false);
    assert.ok(recorded.events.every(e=>e.a.length<=7&&e.b.length<=7));
  }
});
test('legacy saved players without a strategy remain valid',()=>{
  const s=E.createGame({seed:92});s.players.forEach(p=>delete p.strategy);assert.equal(E.validateState(s).ok,true);
  E.endTurn(s,{record:false});assert.equal(E.validateState(s).ok,true);
});
