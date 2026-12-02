const test=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js'),V=require('../src/card-ui.js');
test('health and gold settings apply equally, keep caps and reject tampered saves',()=>{
 for(const startingHealth of [10,40,100])for(const maxGold of [5,10,20]){
  const s=E.createGame({seed:3201,rules:{startingHealth,maxGold}}),p=E.getHuman(s);assert.ok(s.players.every(q=>q.hp===startingHealth&&q.goldCap===maxGold&&q.gold===3));
  for(let round=1;round<25;round++){s.round=round;assert.equal(E.goldIncome(s,p),Math.min(maxGold,round+2));}
  p.board=[E.createUnit('capivara','cap')];p.goldCap=maxGold+4;E.endEffects(s,p);assert.equal(p.goldCap,maxGold+5);E.endEffects(s,p);assert.equal(p.goldCap,maxGold+5);assert.equal(E.goldIncome(s,p),maxGold+5);
  assert.ok(E.validateState(s).ok);p.hp=startingHealth+1;assert.equal(E.validateState(s).ok,false);
 }
});
test('old saves keep default 40/10 and per-bot difficulty cannot leak into other turns',()=>{
 const s=E.createGame({seed:3202,bots:['easy','hard','normal']});delete s.rules.startingHealth;delete s.rules.maxGold;for(const p of s.players)delete p.baseGoldCap;assert.ok(E.validateState(s).ok);E.normalizeState(s);assert.equal(s.rules.startingHealth,40);assert.equal(s.rules.maxGold,10);
 E.botRecruit(s,s.players[2]);assert.equal(s.difficulty,'normal');assert.equal(s.players[2].botDifficulty,'hard');assert.ok(E.validateState(s).ok);
 s.players[2].botDifficulty='unknown';assert.equal(E.validateState(s).ok,false);
});
test('ability labels use the exact aura palette while escaping card text',()=>{
 const text=V.abilityText('Ataque duplo. Renascer. Ao morrer: <img src=x>.');assert.ok(text.includes('color:'+V.frames.windfury.color));assert.ok(text.includes('color:'+V.frames.reborn.color));assert.ok(text.includes('color:'+V.frames.death.color));assert.ok(text.includes('&lt;img src=x&gt;'));assert.ok(!text.includes('<img'));
 assert.equal(text.replace(/<[^>]*>/g,''),'Ataque duplo. Renascer. Ao morrer: &lt;img src=x&gt;.');
});
