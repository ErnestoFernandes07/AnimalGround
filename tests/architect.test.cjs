'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),P=require('../balance/arquiteto/policy.cjs'),E=P.architect;
const plain=x=>JSON.parse(JSON.stringify(x));
test('all experiment controllers use identical current cards and combat rules',()=>{
 for(const k of ['advanced','intermediate'])assert.deepEqual(plain(P[k].CARDS),plain(E.CARDS));
 const a={level:6,board:['rainha','tatu','escaravelho'].map((c,i)=>E.createUnit(c,'a'+i))},b={level:6,board:['roc','garca','abutre'].map((c,i)=>E.createUnit(c,'b'+i))};
 for(let seed=1;seed<=12;seed++)for(const k of ['advanced','intermediate'])assert.deepEqual(plain(E.simulateCombat(a,b,seed)),plain(P[k].simulateCombat(a,b,seed)));
});
test('golden play echo funds cross-family discovery cycles without mutating real RNG during planning',()=>{
 const s=E.createGame({seed:12}),p=s.players[1];p.level=6;p.gold=3;p.board=[E.createUnit('sagui','echo',true),E.createUnit('sucuarana','cat')];p.hand=[];p.shop=[E.createUnit('coruja','owl')];p.board[0].golden=true;
 E.archTarget(p);const before=JSON.stringify(s),c=E.archCycle(E.botContext(s,p),p);assert.ok(c);assert.equal(c.generated,3);assert.equal(c.netGold,1);assert.equal(JSON.stringify(s),before);
 const r={sales:0,buys:0,plays:0,cards:[]};assert.ok(E.archApplyCycle(s,p,c,r));assert.ok(p.gold>=4);assert.equal(r.cycles,1);assert.ok(!p.board.some(u=>u.cardId==='coruja'));
});
test('closure requires every mandatory card and the planner can retain a target',()=>{
 const s=E.createGame({seed:3}),p=s.players[1];p.board=[E.createUnit('sucuarana','x')];E.archTarget(p);assert.equal(p.archTarget,'felinos-jogar');assert.equal(E.archClosed(p,'felinos-jogar'),false);p.board.push(E.createUnit('sagui','y'));assert.equal(E.archClosed(p,'felinos-jogar'),true);
 p.level=6;p.gold=6;p.hand=[];const before=JSON.stringify(s),v=E.archOpportunity(E.botContext(s,p),p,0);assert.ok(v.chance>=0&&v.chance<=1);assert.equal(v.rolls,3);assert.equal(JSON.stringify(s),before);
});
