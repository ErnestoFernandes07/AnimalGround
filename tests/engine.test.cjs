/* Meaningful behavior checks; run with: node --test tests/engine.test.cjs */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../src/engine.js');

const fresh = (seed = 42, difficulty = 'normal') => E.createGame({ seed, difficulty });
const human = s => E.getHuman(s);
const definition = u => E.getCard(u);
let serial = 90000;
function unit(card, extra = {}) {
  const keywords = card.keywords || [];
  return { uid: `test-${serial++}`, cardId: card.id, attack: card.attack, health: card.health,
    golden: false, taunt: keywords.includes('taunt') || keywords.includes('provocar'),
    shield: keywords.includes('shield') || keywords.includes('escudo'), ...extra };
}
function proceed(s) {
  while (s.discovery?.length) assert.equal(E.discover(s, 0).ok, true);
  if (s.phase === 'recruit') assert.equal(E.endTurn(s).ok, true);
  if (s.phase === 'combat') assert.equal(E.nextRound(s).ok, true);
}

test('catalog supports seven families and all six tavern tiers', () => {
  assert.ok(E.CARDS.length >= 42);
  const ids = E.CARDS.map(c => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(E.FAMILIES.length, 7);
  assert.deepEqual([...new Set(E.CARDS.map(c => c.tier))].sort(), [1, 2, 3, 4, 5, 6]);
  for (const card of E.CARDS) {
    assert.ok(E.FAMILIES.some(f => f.id === card.family), card.id);
    assert.ok(card.name && card.text, card.id);
    assert.ok(Number.isFinite(card.attack) && card.attack >= 0, card.id);
    assert.ok(Number.isFinite(card.health) && card.health > 0, card.id);
  }
});

test('new game has one human, seven bots, legal first shop and reproducible seed', () => {
  const s = fresh();
  assert.equal(s.phase, 'recruit');
  assert.equal(s.round, 1);
  assert.equal(s.players.length, 8);
  assert.equal(s.players.filter(p => p.id === s.humanId).length, 1);
  assert.equal(human(s).level, 1);
  assert.equal(human(s).gold, 3);
  assert.ok(human(s).shop.length >= 3);
  assert.ok(human(s).shop.every(u => definition(u).tier <= human(s).level));
  assert.deepEqual(fresh(123), fresh(123));
});

test('purchase costs three, play moves to board, sale returns one', () => {
  const s = fresh(); const p = human(s);
  const originalShop = p.shop.length;
  assert.equal(E.buy(s, 0).ok, true);
  assert.equal(p.gold, 0);
  assert.equal(p.hand.length, 1);
  assert.equal(p.shop.length, originalShop - 1);
  assert.equal(E.buy(s, 0).ok, false);
  assert.equal(E.play(s, 0).ok, true);
  assert.equal(p.hand.length, 0);
  assert.ok(p.board.length >= 1);
  assert.equal(E.sell(s, 0).ok, true);
  assert.equal(p.gold, 1);
});

test('invalid indices do not spend gold or delete a unit', () => {
  const s = fresh(); const p = human(s);
  const gold = p.gold, shop = p.shop.map(u => u.uid);
  for (const index of [-1, 999, NaN]) assert.equal(E.buy(s, index).ok, false);
  for (const index of [-1, 999]) {
    assert.equal(E.play(s, index).ok, false);
    assert.equal(E.sell(s, index).ok, false);
  }
  assert.equal(p.gold, gold);
  assert.deepEqual(p.shop.map(u => u.uid), shop);
});

test('refresh costs one and cannot spend unavailable gold', () => {
  const s = fresh(); const p = human(s);
  p.gold = 1;
  assert.equal(E.refresh(s).ok, true);
  assert.equal(p.gold, 0);
  const shop = p.shop.map(u => u.uid);
  assert.equal(E.refresh(s).ok, false);
  assert.deepEqual(p.shop.map(u => u.uid), shop);
});

test('hand and board capacity are enforced', () => {
  const s = fresh(); const p = human(s); const c = E.CARDS[0];
  p.hand = Array.from({ length: 10 }, () => unit(c, { golden: true }));
  p.gold = 10;
  assert.equal(E.buy(s, 0).ok, false);
  assert.equal(p.gold, 10);
  p.board = Array.from({ length: 7 }, () => unit(c, { golden: true }));
  assert.equal(E.play(s, 0).ok, false);
  assert.equal(p.board.length, 7);
  assert.equal(p.hand.length, 10);
});

test('a triple entirely on the board cannot overflow a full hand', () => {
  const s = fresh(); const p = human(s);
  p.board = [E.createUnit('cao', 'full-a'), E.createUnit('cao', 'full-b')];
  p.hand = Array.from({length:10}, (_,i) => E.createUnit('tartaruga', `full-hand-${i}`, true));
  p.shop = [E.createUnit('cao', 'full-offer')]; p.gold=3;
  assert.equal(E.buy(s, 0).ok, false);
  assert.equal(p.hand.length, 10);
  assert.equal(p.board.length, 2);
  assert.equal(p.gold, 3);
});

test('tavern upgrades cost gold and cannot exceed tier six', () => {
  const s = fresh(); const p = human(s);
  for (let level = 1; level < 6; level++) {
    p.gold = 100;
    const cost = p.upgradeCost;
    assert.equal(E.upgrade(s).ok, true);
    assert.equal(p.level, level + 1);
    assert.equal(p.gold, 100 - cost);
  }
  const gold = p.gold;
  assert.equal(E.upgrade(s).ok, false);
  assert.equal(p.level, 6);
  assert.equal(p.gold, gold);
});

test('frozen shop persists into next recruit phase without charging gold', () => {
  const s = fresh(); const p = human(s);
  const shop = p.shop.map(u => u.uid), gold = p.gold;
  assert.equal(E.freeze(s).ok, true);
  assert.equal(p.frozen, true);
  assert.equal(p.gold, gold);
  proceed(s);
  assert.equal(s.phase, 'recruit');
  assert.deepEqual(p.shop.map(u => u.uid), shop);
  assert.equal(p.gold, 4);
});

test('waiting one round discounts the current tavern upgrade by one', () => {
  const s = fresh(); const p = human(s); const cost = p.upgradeCost;
  proceed(s);
  assert.equal(p.upgradeCost, Math.max(0, cost - 1));
});

test('offers respect tavern level and never sell summoned tokens', () => {
  const s = fresh(); const p = human(s);
  for (let level = 1; level <= 6; level++) {
    p.level = level;
    for (let roll = 0; roll < 10; roll++) {
      p.gold=10; assert.equal(E.refresh(s).ok, true);
      for (const u of p.shop) {
        assert.ok(definition(u).tier <= level);
        assert.ok(!definition(u).token);
      }
    }
  }
});

test('formation reordering preserves the exact animals and their permanent buffs', () => {
  const s = fresh(); const p = human(s);
  p.board = [E.createUnit('cao','order-a'), E.createUnit('gatinho','order-b'), E.createUnit('tartaruga','order-c')];
  p.board[0].attack += 7;
  assert.equal(E.reorder(s, 0, 2).ok, true);
  assert.deepEqual(p.board.map(u=>u.uid), ['order-b','order-c','order-a']);
  assert.equal(p.board[2].attack, 10);
  assert.equal(E.reorder(s, 0, 99).ok, false);
  assert.equal(p.board.length, 3);
});

test('recruit actions are rejected during combat', () => {
  const s = fresh();
  assert.equal(E.endTurn(s).ok, true);
  assert.equal(s.phase, 'combat');
  const gold = human(s).gold;
  for (const fn of [() => E.buy(s, 0), () => E.refresh(s), () => E.upgrade(s), () => E.freeze(s)]) {
    assert.equal(fn().ok, false);
  }
  assert.equal(human(s).gold, gold);
});

test('combat resolves from copies, leaving surviving recruit stats persistent', () => {
  const s = fresh(); const p = human(s);
  assert.equal(E.buy(s, 0).ok, true);
  assert.equal(E.play(s, 0).ok, true);
  const before = p.board.map(u => ({uid:u.uid, attack:u.attack, health:u.health}));
  assert.equal(E.endTurn(s).ok, true);
  assert.ok(s.combat && Array.isArray(s.combat.events));
  assert.ok(Array.isArray(s.combat.initialA) && Array.isArray(s.combat.initialB));
  for (const previous of before) {
    const current = p.board.find(u => u.uid === previous.uid);
    assert.ok(current);
    assert.ok(current.health >= previous.health);
  }
});

test('save data round-trips through JSON and remains playable', () => {
  const s = JSON.parse(JSON.stringify(fresh(57)));
  assert.equal(E.buy(s, 0).ok, true);
  assert.equal(E.play(s, 0).ok, true);
  proceed(s);
  assert.equal(s.round, 2);
  assert.equal(s.phase, 'recruit');
});

test('save validator accepts authentic recruit and combat checkpoints', () => {
  const s=fresh(718);
  assert.equal(E.validateState(JSON.parse(JSON.stringify(s))).ok,true);
  E.buy(s,0); E.play(s,0); E.endTurn(s);
  assert.equal(E.validateState(JSON.parse(JSON.stringify(s))).ok,true);
  E.nextRound(s);
  assert.equal(E.validateState(JSON.parse(JSON.stringify(s))).ok,true);
});

test('save validator rejects malformed card data and board overflow without throwing', () => {
  const cases=[
    s=>{human(s).shop[0].cardId='missing-animal';},
    s=>{human(s).shop[0].attack=NaN;},
    s=>{human(s).shop[0].shield='yes';},
    s=>{human(s).board=Array.from({length:8},(_,i)=>E.createUnit('cao',`oversized-${i}`));},
    s=>{s.players=null;}
  ];
  for(const mutate of cases){const s=fresh();mutate(s);assert.equal(E.validateState(s).ok,false);}
  assert.equal(E.validateState(null).ok,false);
});

test('save validator rejects duplicate identities and references to nonexistent players', () => {
  const duplicateUnit=fresh(); human(duplicateUnit).hand=[{...human(duplicateUnit).shop[0]}];
  assert.equal(E.validateState(duplicateUnit).ok,false);
  const duplicatePlayer=fresh(); duplicatePlayer.players[1].id='human';
  assert.equal(E.validateState(duplicatePlayer).ok,false);
  const missingOpponent=fresh(); missingOpponent.pairings[0][1]='nonexistent-player';
  assert.equal(E.validateState(missingOpponent).ok,false);
});

test('save validator rejects broken combat replays and an incomplete final result', () => {
  const s=fresh();E.buy(s,0);E.play(s,0);E.endTurn(s);
  const missingSnapshot=JSON.parse(JSON.stringify(s)); delete missingSnapshot.combat.initialA;
  assert.equal(E.validateState(missingSnapshot).ok,false);
  const corruptEvent=JSON.parse(JSON.stringify(s)); corruptEvent.combat.events[0].a=[{cardId:'nonexistent'}];
  assert.equal(E.validateState(corruptEvent).ok,false);
  const unfinished=fresh();unfinished.phase='finished';unfinished.placement=null;
  assert.equal(E.validateState(unfinished).ok,false);
});

test('save validator rejects a discovery that can never fit in a full hand', () => {
  const s=fresh();const p=human(s);
  p.hand=Array.from({length:10},(_,i)=>E.createUnit('cao',`blocked-hand-${i}`,true));
  s.discovery=['lince','lobo','abelha'].map((id,i)=>E.createUnit(id,`blocked-choice-${i}`));
  s.pendingRewards=1;
  assert.equal(E.validateState(s).ok,false);
});

test('three copies merge into one golden and its play offers a higher-tier discovery', () => {
  const s = fresh(); const p = human(s);
  p.board = [E.createUnit('cao', 'triple-a')];
  p.board[0].attack += 3; p.board[0].health += 2;
  p.hand = [E.createUnit('cao', 'triple-b')];
  p.shop = [E.createUnit('cao', 'triple-c')];
  p.gold = 3;
  assert.equal(E.buy(s, 0).ok, true);
  assert.equal(p.board.length, 0);
  assert.equal(p.hand.length, 1);
  assert.equal(p.hand[0].golden, true);
  const base = E.CARDS.find(c => c.id === 'cao');
  assert.equal(p.hand[0].attack, base.attack * 2 + 3);
  assert.equal(p.hand[0].health, base.health * 2 + 2);
  assert.equal(E.play(s, 0).ok, true);
  assert.equal(s.discovery.length, 3);
  assert.ok(s.discovery.every(u => definition(u).tier === 2));
  assert.equal(E.discover(s, 1).ok, true);
  assert.equal(s.discovery.length, 0);
  assert.equal(p.hand.length, 1);
});

const battle = (a, b, seed = 1) => E.simulateCombat(
  { id:'human', level:1, board:a }, { id:'enemy', level:1, board:b }, seed
);

test('combat retaliation is simultaneous and input boards are not mutated', () => {
  const a = E.createUnit('cao', 'mutual-a'); a.attack = 5; a.health = 1;
  const b = E.createUnit('cao', 'mutual-b'); b.attack = 5; b.health = 1;
  const before = JSON.stringify([a,b]);
  const r = battle([a],[b]);
  assert.equal(r.result, 'tie');
  assert.equal(r.finalA.length, 0); assert.equal(r.finalB.length, 0);
  assert.equal(JSON.stringify([a,b]), before);
});

test('taunt protects other units from ordinary attacks', () => {
  const attacker = E.createUnit('cao', 'attack'); attacker.attack=2; attacker.health=15;
  const guard = E.createUnit('tartaruga', 'guard'); guard.attack=0; guard.health=8;
  const fragile = E.createUnit('cao', 'fragile'); fragile.attack=0; fragile.health=1;
  const r = battle([attacker], [fragile, guard]);
  const first = r.events.find(e => e.attackerUid === 'attack' && e.targetUid);
  assert.ok(first); assert.equal(first.targetUid, 'guard');
});

test('shield absorbs a hit and produces a shield-break event', () => {
  const shielded = E.createUnit('besouro', 'shielded'); shielded.attack=2; shielded.health=2;
  const opponent = E.createUnit('cao', 'opponent'); opponent.attack=10; opponent.health=1;
  const r = battle([shielded], [opponent]);
  assert.equal(r.result, 'win');
  assert.ok(r.events.some(e => e.type === 'shield'));
  assert.equal(r.finalA.length, 1);
});

test('death summons participate in the same battle', () => {
  const summoner = E.createUnit('formiga', 'summoner'); summoner.attack=0; summoner.health=1;
  const opponent = E.createUnit('cao', 'opponent'); opponent.attack=1; opponent.health=1;
  const r = battle([summoner], [opponent]);
  assert.ok(r.events.some(e => e.a.some(u => u.cardId === 'token-larva')));
  assert.equal(r.result, 'tie');
});

test('cleave damages both neighbors of a taunting defender', () => {
  const attacker = E.createUnit('dente-sabre', 'cleaver'); attacker.attack=10; attacker.health=10;
  const defenders = ['left','center','right'].map(id => {
    const u=E.createUnit('tartaruga',id); u.attack=0; u.health=1; u.taunt=id==='center'; return u;
  });
  const r=battle([attacker,E.createUnit('cao','cleave-ally-a'),E.createUnit('cao','cleave-ally-b')],defenders,1);
  const strike=r.events.find(e=>e.type==='attack'&&e.attackerUid==='cleaver');
  assert.ok(strike); assert.equal(strike.targetUid,'center');
  assert.equal(strike.b.filter(u=>u.health<=0).length,3);
  assert.equal(r.result,'win');
});

test('poison defeats high health but does not bypass a shield', () => {
  const poison=E.createUnit('louva-deus','poison'); poison.attack=1; poison.health=1;
  const defender=E.createUnit('cao','huge'); defender.attack=0; defender.health=100;
  assert.equal(battle([poison],[defender]).result,'win');
  defender.attack=1; defender.shield=true;
  assert.equal(battle([poison],[defender]).result,'loss');
});

test('reborn creates a one-health copy only once', () => {
  const phoenix=E.createUnit('fenix','phoenix'); phoenix.attack=1; phoenix.health=1;
  const defender=E.createUnit('cao','defender'); defender.attack=1; defender.health=1;
  const r=battle([phoenix],[defender]);
  assert.equal(r.result,'win');
  assert.equal(r.events.filter(e=>e.type==='reborn').length,1);
  assert.equal(r.finalA[0].health,1);
  assert.equal(r.finalA[0].reborn,false);
});

test('family counts add no stats in either consecutive battle', () => {
  const a=[E.createUnit('gatinho','cat-a'),E.createUnit('lince','cat-b')];
  const original=JSON.stringify(a);
  const r=battle(a,[]);
  assert.deepEqual(r.finalA.map(u=>u.attack),[2,2]);
  assert.equal(JSON.stringify(a),original);
  assert.deepEqual(battle(a,[]).finalA.map(u=>u.attack),[2,2]);
});

function recruitAutomatically(s) {
  const p = human(s);
  while (s.discovery?.length) E.discover(s, 0);
  for (let i = 0; i < 12 && p.hand.length && p.board.length < 7; i++) {
    if (!E.play(s, 0).ok) break;
    while (s.discovery?.length) E.discover(s, 0);
  }
  if (p.level < 6 && p.gold >= p.upgradeCost && (p.board.length >= 3 || s.round <= 2)) E.upgrade(s);
  let attempts = 0;
  while (p.gold >= 3 && attempts++ < 15) {
    if (!p.shop.length) { if (!E.refresh(s).ok) break; continue; }
    const ranked = p.shop.map((u, i) => ({i, score:u.attack + u.health + definition(u).tier * 2})).sort((a,b) => b.score-a.score);
    if (p.board.length === 7 && p.hand.length === 0) {
      let weakest = 0;
      p.board.forEach((u,i) => { if (u.attack + u.health < p.board[weakest].attack + p.board[weakest].health) weakest=i; });
      const candidate = p.shop[ranked[0].i];
      if (candidate.attack + candidate.health > p.board[weakest].attack + p.board[weakest].health) E.sell(s, weakest);
      else { if (!E.refresh(s).ok) break; continue; }
    }
    if (!E.buy(s, ranked[0].i).ok) break;
    for (let i = 0; i < 12 && p.hand.length && p.board.length < 7; i++) {
      if (!E.play(s, 0).ok) break;
      while (s.discovery?.length) E.discover(s, 0);
    }
  }
  while (s.discovery?.length) E.discover(s, 0);
}

test('30 seeded full matches finish with legal bots, rankings and replay data', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const s = fresh(seed, ['easy','normal','hard'][seed % 3]);
    let turns = 0;
    while (s.phase !== 'finished' && turns++ < 45) {
      if (s.phase === 'recruit') recruitAutomatically(s);
      proceed(s);
      for (const p of s.players) {
        assert.ok(p.board.length <= 7, `seed ${seed}: board overflow`);
        assert.ok(p.hand.length <= 10, `seed ${seed}: hand overflow`);
        assert.ok(p.level >= 1 && p.level <= 6, `seed ${seed}: invalid level`);
        assert.ok(Number.isFinite(p.hp), `seed ${seed}: hp invalid`);
        assert.ok(Number.isFinite(p.gold) && p.gold >= 0, `seed ${seed}: gold invalid`);
        for (const u of p.board.concat(p.hand)) {
          assert.ok(definition(u), `seed ${seed}: missing card`);
          assert.ok(Number.isFinite(u.attack) && Number.isFinite(u.health), `seed ${seed}: stats invalid`);
        }
      }
    }
    assert.equal(s.phase, 'finished', `seed ${seed} did not finish`);
    assert.ok(s.placement >= 1 && s.placement <= 8, `seed ${seed}: invalid placement`);
    assert.ok(s.players.filter(p => p.id !== s.humanId).some(p => p.board.length > 0), `seed ${seed}: bots did not recruit`);
  }
});

module.exports = { fresh, unit, recruitAutomatically };
