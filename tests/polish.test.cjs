const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../src/engine.js');
const targets=['cao','lobo','dragonete','peixe','formiga','gatinho'];
const make=(id,golden=false)=>{
  const s=E.createGame({seed:241});const p=E.getHuman(s);
  p.board=targets.map((id,i)=>E.createUnit(id,'target-'+i));
  const source=E.createUnit(id,'source',golden);
  return {s,p,source};
};
function delta(before,after){return before.map(v=>{const u=after.find(u=>u.uid===v.uid);return [u.attack-v.attack,u.health-v.health];});}
for(const id of ['gatinho','pardal','lince','dragon-cobre','husky','pelicano','tigre','elefante','dragon-ancestral']){
  test('golden battlecry doubles numeric improvements: '+id,()=>{
    const results=[false,true].map(golden=>{const {s,p,source}=make(id,golden);p.hand=[source];const before=structuredClone(p.board);assert.equal(E.play(s,0,id==='husky'?1:undefined,E.playTargets(p,source)[0]?.uid).ok,true);return delta(before,p.board);});
    assert.deepEqual(results[1],results[0].map(d=>d.map(n=>n*2)));
    assert.ok(results[0].flat().some(n=>n>0));
  });
}
for(const id of ['dragonete','lobo-alfa','dragon-coral','dragon-ancestral']){
  test('golden end-turn improvement doubles and remains after combat: '+id,()=>{
    const results=[false,true].map(golden=>{
      const {s,p,source}=make(id,golden);
      // Passive targets isolate the source's effect, with the necessary families.
      p.board=['cao','cao','dragon-cobre','peixe','formiga','gatinho'].map((id,i)=>E.createUnit(id,'target-'+i));p.board.unshift(source);
      const before=structuredClone(p.board);assert.equal(E.endTurn(s).ok,true);
      const gains=delta(before,p.board),permanent=structuredClone(p.board);
      assert.equal(E.nextRound(s).ok,true);assert.deepEqual(p.board,permanent);return gains;
    });
    assert.deepEqual(results[1],results[0].map(d=>d.map(n=>n*2)));
    assert.ok(results[0].flat().some(n=>n>0));
  });
}
for(const [id,count,base] of [['formiga',1,1],['abelha',2,1],['baleia',2,3],['rainha',3,4]]){
  test('golden deathrattle preserves summon count and doubles summoned stats: '+id,()=>{
    for(const golden of [false,true]){
      const source=E.createUnit(id,'source',golden),enemy=E.createUnit('tartaruga','enemy');enemy.attack=1000;enemy.health=9999;
      const r=E.simulateCombat({board:[source],level:1},{board:[enemy],level:1},15);
      const summons=r.events.filter(e=>e.type==='summon'&&e.origin==='card');assert.equal(summons.length,count);
      for(const e of summons){const u=e.a.find(u=>u.uid===e.targetUid);assert.equal(u.attack,base*(golden?2:1));assert.equal(u.health,base*(golden?2:1));}
      assert.equal(r.events.filter(e=>e.type==='summon'&&e.origin==='synergy').length,0);
    }
  });
}
test('bees summon exactly two card larvae with no extra swarm larva, including golden bees',()=>{
  for(const golden of [false,true]){
    const bee=E.createUnit('abelha','bee',golden),beetle=E.createUnit('besouro','beetle'),enemy=E.createUnit('tartaruga','enemy');bee.taunt=true;enemy.attack=1000;enemy.health=9999;
    const r=E.simulateCombat({board:[bee,beetle],level:1},{board:[enemy],level:1},21);
    const death=r.events.findIndex(e=>e.type==='death'&&e.targetUid==='bee');
    const nextDeath=r.events.findIndex((e,i)=>i>death&&e.type==='death');
    const summons=r.events.slice(death,nextDeath).filter(e=>e.type==='summon');
    assert.deepEqual(summons.map(e=>e.origin),['card','card']);
    assert.deepEqual(summons.map(e=>e.a.find(u=>u.uid===e.targetUid).attack),[golden?2:1,golden?2:1]);
    assert.ok(summons.every(e=>e.attackerUid==='bee'));
  }
});
test('leviathan uses recruitment health; shark no longer grows on deaths; keyword charges remain single',()=>{
  for(const golden of [false,true]){
    const leviathan=E.createUnit('leviata','leviathan',golden),enemy=E.createUnit('cao','enemy');enemy.attack=1000;enemy.health=9999;
    const r=E.simulateCombat({board:[leviathan],level:1},{board:[enemy],level:1},2);
    const at=r.events.findIndex(e=>e.type==='effect'&&e.attackerUid==='leviathan');
    assert.equal(r.events[at-1].b[0].health-r.events[at].b[0].health,golden?5:3);
    const shark=E.createUnit('tubarao','shark',golden),bait=E.createUnit('tartaruga','bait');bait.taunt=true;shark.health=9999;
    const fight=E.simulateCombat({board:[bait,shark],level:1},{board:[enemy],level:1},2);
    const dead=fight.events.findIndex(e=>e.type==='death'&&e.targetUid==='bait');
    const after=fight.events.slice(dead+1).find(e=>e.a.some(u=>u.uid==='shark'));
    assert.equal(after.a.find(u=>u.uid==='shark').attack-shark.attack,0);
    for(const id of E.CARDS.filter(c=>!c.effect&&c.keywords.length).map(c=>c.id))assert.equal(E.getCardText(E.createUnit(id,'keyword',true)),E.getCard(id).text);
  }
});
test('golden lion buffs and sale bonuses double',()=>{
  for(const golden of [false,true]){
    const lion=E.createUnit('leao','lion',golden),cat=E.createUnit('gatinho','cat'),enemy=E.createUnit('cao','enemy');lion.taunt=true;enemy.attack=1000;enemy.health=9999;
    const r=E.simulateCombat({board:[lion,cat],level:1},{board:[enemy],level:1},7);
    const at=r.events.findIndex(e=>e.type==='buff');
    for(const stat of ['attack','health'])assert.equal(r.events[at].a.find(u=>u.uid==='cat')[stat]-r.events[at-1].a.find(u=>u.uid==='cat')[stat],golden?6:3);
    const s=E.createGame({seed:1}),p=E.getHuman(s);p.hand=[E.createUnit('raposa','fox',golden)];const gold=p.gold;E.sellHand(s,0);assert.equal(p.gold-gold,1+(golden?4:2));
  }
});
test('all golden descriptions agree with doubled numbers and preserve spelled-out target counts',()=>{
  for(const c of E.CARDS.filter(c=>!c.effect?.startsWith('tide')&&!['roc','peacock','insectSupply','owl','dragonfly','sand','jellyfish','wolfSupply','moss','hummingbird','catDiscovery','wolfDiscovery','sellFry'].includes(c.effect))){const u=E.createUnit(c.id,'text',true),text=E.getCardText(u);const expected=['echoPlay','echoDeath','echoEnd','echoStart'].includes(c.effect)?c.text.replace('duas vezes','três vezes'):c.effect?c.text.replace(/\d+/g,n=>String(Number(n)*2)):c.text;assert.equal(text,expected);assert.ok(E.getCardText(u,true).length>0);}
  assert.match(E.getCardText(E.createUnit('abelha','bee',true)),/duas Larvas 2\/2/);
});
test('round damage ledger matches every actual health change and persists into the tavern',()=>{
  const s=E.createGame({seed:18}),before=new Map(s.players.map(p=>[p.id,p.hp]));E.endTurn(s);
  for(const r of s.lastRound.players){const p=s.players.find(p=>p.id===r.id);assert.equal(r.before,before.get(p.id));assert.equal(r.after,p.hp);assert.equal(r.damage,before.get(p.id)-p.hp);}
  const ledger=structuredClone(s.lastRound);E.nextRound(s);assert.deepEqual(s.lastRound,ledger);assert.equal(E.validateState(s).ok,true);
  s.lastRound.players[0].damage++;assert.equal(E.validateState(s).ok,false);
});
