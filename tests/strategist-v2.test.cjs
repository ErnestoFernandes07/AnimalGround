'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {build}=require('../balance/estrategista-v2/build.cjs');
const base=fs.readFileSync('balance/estrategista-v2/engine-reference.cjs','utf8');
const compile=s=>{const box={module:{exports:{}}};vm.runInNewContext(s,box);return box.module.exports;};
const E=compile(build(base).replace('return {strategyInspect,','return {strategyProject,strategySellCycle,botPlanCard,botContext,botCombatValue,strategyInspect,'));
test('v2 conserva regras e recusa contrato incompatível',()=>{
 const B=compile(base);assert.equal(JSON.stringify(E.CARDS),JSON.stringify(B.CARDS));assert.equal(JSON.stringify(E.SPELLS),JSON.stringify(B.SPELLS));
 assert.equal(JSON.stringify(E.simulateCombat({board:[]},{board:[]},42)),JSON.stringify(B.simulateCombat({board:[]},{board:[]},42)));
 assert.throws(()=>build('motor incompatível'));assert.ok(!/COMPOSITION|STRATEGIES|archTarget/.test(fs.readFileSync('balance/estrategista-v2/decisions.js','utf8')));
});
function fixture(){const s=E.createGame({seed:15101}),p=s.players[0];p.gold=10;p.level=4;p.board=['sagui','sucuarana','arraia'].map((id,i)=>E.createUnit(id,'fixture-'+i));p.shop=['coruja','gato-deserto','cavalo-marinho'].map((id,i)=>E.createUnit(id,'offer-'+i));return {s,p};}
test('busca preserva estado real, RNG e Maré; compras seguintes são visíveis',()=>{
 const {s,p}=fixture(),before=JSON.stringify(s),report=E.strategyInspect(s,p);assert.equal(JSON.stringify(s),before);assert.ok(report.decisions.length);
 for(const a of report.decisions[0].alternatives){assert.ok(p.shop.some(u=>u.cardId===a.card));if(a.follow)assert.ok(p.shop.some(u=>u.uid===a.follow));}
 const ctx=E.botContext(s,p),plan=E.botPlanCard(ctx,p,p.shop[0]),q=E.strategyProject(ctx,p,plan,false);assert.ok(q);q.p.tide.attack=999;assert.notEqual(p.tide.attack,999);assert.equal(JSON.stringify(s),before);
});
test('ciclo não remove peças existentes nem vende Marés geradas',()=>{
 const {s,p}=fixture(),before=p.board.map(u=>u.uid),ctx=E.botContext(s,p),plan={...E.botPlanCard(ctx,p,p.shop[0]),originalHand:[],cycle:true};
 const q=E.strategyProject(ctx,p,plan,true);assert.deepEqual(Array.from(q.p.board,u=>u.uid).sort(),Array.from(before).sort());
 const spell=E.createUnit('spell-mare','mare-test');q.p.hand.push(spell);const unit=E.createUnit('coruja','cycle-test');q.p.board.push(unit);
 E.strategySellCycle(q.state,q.p,{cardUid:unit.uid,originalHand:[]},{sales:0,sequenceActions:0});assert.ok(q.p.hand.some(u=>u.uid===spell.uid));
 while(p.board.length<7)p.board.push(E.createUnit('coruja','full-'+p.board.length));
 const report=E.strategyInspect(s,p);assert.ok(report.decisions[0].alternatives.every(a=>!a.cycle));
});



test('substituição compara combate antes de vender peça importante',()=>{
 const s=E.createGame({seed:1}),p=s.players[0];delete s.botView;p.gold=10;p.level=6;
 p.board=['tatu','escaravelho','rainha','abutre','mariposa','aranha','louva-deus'].map((id,i)=>E.createUnit(id,'p'+i));
 s.players[1].board=['leoa','bisao','tatu','leviata','roc','garca','tigre'].map((id,i)=>E.createUnit(id,'e'+i));
 const ctx=E.botContext(s,p),c=E.createUnit('panda','offer'),before=JSON.stringify(s),coarse=E.botPlanCard(ctx,p,c),refined=E.botPlanCard(ctx,p,c,false,false,true);
 assert.notEqual(refined.remove,coarse.remove);assert.ok(refined.quick+E.botCombatValue(ctx,refined.player)>coarse.quick+E.botCombatValue(ctx,coarse.player));assert.equal(JSON.stringify(s),before);
});
