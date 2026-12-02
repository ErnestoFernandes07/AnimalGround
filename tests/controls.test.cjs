'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/engine.js'),C=require('../src/controls.js');
const fresh=()=>E.createGame({seed:971});

test('Maré drops directly on a chosen ally even with a full board; stale targets consume nothing',()=>{
  const s=fresh(),p=E.getHuman(s);p.board=Array.from({length:7},(_,i)=>E.createUnit('cao','ally-'+i));p.hand=[E.createUnit('spell-mare','tide')];
  const before=JSON.stringify(s),source={zone:'hand',uid:'tide'};
  assert.equal(C.drop(s,source,null).ok,false);assert.equal(C.drop(s,source,{zone:'board',targetUid:'missing'}).ok,false);assert.equal(JSON.stringify(s),before);
  const attack=p.board[3].attack,hp=p.board[3].health,power=E.tidePower(p);
  assert.equal(C.drop(s,source,{zone:'board',targetUid:'ally-3'}).ok,true);
  assert.equal(p.hand.length,0);assert.equal(p.board.length,7);assert.equal(p.board[3].attack,attack+power.attack);assert.equal(p.board[3].health,hp+power.health);
  assert.equal(C.drop(s,source,{zone:'board',targetUid:'ally-3'}).ok,false);
});

test('frozen shops retain exact offers and fill vacancies at the current tier on the next recruit',()=>{
  for(const level of [1,2,3,4,5,6])for(const count of [0,1,3]){
    const s=fresh(),p=E.getHuman(s);p.level=level;p.shop=p.shop.slice(0,count);p.frozen=true;
    if(p.shop[0])p.shop[0].attack+=9;const kept=JSON.parse(JSON.stringify(p.shop));
    s.phase='combat';assert.equal(E.nextRound(s).ok,true);
    assert.equal(p.shop.length,[0,3,4,4,5,5,6][level]);assert.deepEqual(p.shop.slice(0,count),kept);assert.equal(p.frozen,false);
    assert.ok(p.shop.every(u=>E.getCard(u).tier<=level));assert.equal(new Set(p.shop.map(u=>u.uid)).size,p.shop.length);
  }
});

test('a cancelled purchase and a drop onto the board do not charge gold or alter offers',()=>{
  const s=fresh(),p=E.getHuman(s),source={zone:'shop',uid:p.shop[0].uid},before=JSON.stringify(s);
  assert.equal(C.drop(s,source,null).ok,false);
  assert.equal(C.drop(s,source,{zone:'board'}).ok,false);
  assert.equal(JSON.stringify(s),before);
  assert.equal(C.drop(s,source,{zone:'hand'}).ok,true);
  assert.equal(p.gold,0);assert.equal(p.hand[0].uid,source.uid);
});
test('selling from hand does not trigger a battlecry and honors merchant sale value',()=>{
  const s=fresh(),p=E.getHuman(s);p.board=[E.createUnit('cao','guard')];
  p.hand=[E.createUnit('elefante','unplayed'),E.createUnit('raposa','merchant')];const hp=p.board[0].health;
  assert.equal(C.drop(s,{zone:'hand',uid:'unplayed'},{zone:'shop'}).ok,true);
  assert.equal(p.gold,4);assert.equal(p.board[0].health,hp);
  assert.equal(C.drop(s,{zone:'hand',uid:'merchant'},{zone:'shop'}).ok,true);
  assert.equal(p.gold,7);assert.equal(p.hand.length,0);
});
test('board sales only commit when dropped on shop and a stale source cannot sell another card',()=>{
  const s=fresh(),p=E.getHuman(s);p.board=[E.createUnit('cao','a'),E.createUnit('lobo','b')];
  const source={zone:'board',uid:'a'};
  assert.equal(C.drop(s,source,{zone:'hand'}).ok,false);assert.equal(p.gold,3);
  assert.equal(C.drop(s,source,{zone:'shop'}).ok,true);assert.equal(p.gold,4);
  assert.equal(C.drop(s,source,{zone:'shop'}).ok,false);assert.equal(p.board[0].uid,'b');assert.equal(p.gold,4);
});
test('drop insertion boundaries reorder in both directions and preserve buffs',()=>{
  const s=fresh(),p=E.getHuman(s);p.board=['a','b','c','d'].map(id=>E.createUnit('cao',id));p.board[0].attack=12;
  assert.equal(C.drop(s,{zone:'board',uid:'a'},{zone:'board',beforeUid:'d'}).ok,true);
  assert.deepEqual(p.board.map(u=>u.uid),['b','c','a','d']);
  assert.equal(C.drop(s,{zone:'board',uid:'d'},{zone:'board',beforeUid:'b',targetUid:'a'}).ok,true);
  assert.deepEqual(p.board.map(u=>u.uid),['d','b','c','a']);assert.equal(p.board[3].attack,12);
  assert.equal(C.drop(s,{zone:'board',uid:'d'},{zone:'board',beforeUid:null}).ok,true);
  assert.deepEqual(p.board.map(u=>u.uid),['b','c','a','d']);assert.equal(p.gold,3);
});
test('dragging a hand card into a gap plays it at that position once',()=>{
  const s=fresh(),p=E.getHuman(s);p.board=[E.createUnit('cao','a'),E.createUnit('cao','b')];p.hand=[E.createUnit('pardal','bird')];
  assert.equal(C.drop(s,{zone:'hand',uid:'bird'},{zone:'board',beforeUid:'b',targetUid:'a'}).ok,true);
  assert.deepEqual(p.board.map(u=>u.uid),['a','bird','b']);
  assert.equal(p.board[0].health+p.board[2].health,7);
  assert.equal(C.drop(s,{zone:'hand',uid:'bird'},{zone:'board'}).ok,false);
});
test('full hand, full board and combat reject drops without spending or deleting cards',()=>{
  const s=fresh(),p=E.getHuman(s);p.hand=Array.from({length:10},(_,i)=>E.createUnit('cao','h'+i,true));
  const source={zone:'shop',uid:p.shop[0].uid};assert.equal(C.drop(s,source,{zone:'hand'}).ok,false);assert.equal(p.gold,3);
  p.board=Array.from({length:7},(_,i)=>E.createUnit('cao','b'+i,true));
  assert.equal(C.drop(s,{zone:'hand',uid:'h0'},{zone:'board'}).ok,false);assert.equal(p.hand.length,10);
  E.endTurn(s);assert.equal(C.drop(s,{zone:'board',uid:'b0'},{zone:'shop'}).ok,false);assert.equal(p.board.length,7);
});
test('end-turn buffs survive returning to tavern without extra family bonuses',()=>{
  const s=fresh(),p=E.getHuman(s);p.board=[E.createUnit('lobo-alfa','wolf'),E.createUnit('cao','dog')];
  E.endTurn(s);
  assert.deepEqual(p.board.map(u=>[u.attack,u.health]),[[2,4],[5,5]]);
  const start=s.combat.events.find(e=>e.type==='start');
  assert.deepEqual(start.a.map(u=>[u.attack,u.health]),[[2,4],[5,5]]);
  E.nextRound(s);assert.deepEqual(p.board.map(u=>[u.attack,u.health]),[[2,4],[5,5]]);
  E.endTurn(s);E.nextRound(s);assert.deepEqual(p.board.map(u=>[u.attack,u.health]),[[2,4],[7,7]]);
});
test('last-suspiro combat buffs do not leak into the saved formation',()=>{
  const a=E.createUnit('leao','lion'),b=E.createUnit('gatinho','cat'),enemy=E.createUnit('cao','enemy');
  a.health=1;a.taunt=true;enemy.attack=1;enemy.health=50;
  const before=JSON.stringify([a,b]);const result=E.simulateCombat({level:1,board:[a,b]},{level:1,board:[enemy]},3);
  assert.ok(result.events.some(e=>e.type==='buff'&&e.a.some(u=>u.uid==='cat'&&u.health===5)));
  assert.equal(JSON.stringify([a,b]),before);
});
test('every new attack replay has a pre-impact frame before damage or shield break',()=>{
  const result=E.simulateCombat({level:1,board:[E.createUnit('besouro','a')]},{level:1,board:[E.createUnit('cao','b')]},7);
  const starts=result.events.filter(e=>e.type==='attackStart'),hits=result.events.filter(e=>e.type==='attack');
  assert.equal(starts.length,hits.length);assert.ok(starts.length>0);
  for(const e of starts){assert.ok(e.a.concat(e.b).find(u=>u.uid===e.attackerUid).health>0);assert.ok(e.a.concat(e.b).find(u=>u.uid===e.targetUid).health>0);}
  assert.ok(result.events.findIndex(e=>e.type==='attackStart')<result.events.findIndex(e=>e.type==='shield'));
});
