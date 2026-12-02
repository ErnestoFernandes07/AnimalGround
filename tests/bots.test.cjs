'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/engine.js'),B=require('../balance/baselines/cartas-v1-controle.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
function fixture({gold=0,board=[],hand=[],shop=[],level=6,hp=40,round=12}={}){
  const state=E.createGame({seed:5509}),p=state.players[1];let uid=100000;
  const units=ids=>ids.map(id=>typeof id==='string'?E.createUnit(id,'test-'+uid++):Object.assign(E.createUnit(id.id,'test-'+uid++),id.stats||{}));
  Object.assign(state,{round});Object.assign(p,{gold,level,hp,upgradeCost:8,board:units(board),hand:units(hand),shop:units(shop)});
  state.botView={round,players:state.players.map(q=>({id:q.id,level:q.level,hp:q.hp,dead:q.dead,board:clone(q.board)}))};
  return {state,p};
}

test('search handles immediate discoveries and new resources without touching real RNG while choosing',()=>{
 const {state,p}=fixture({board:['lobo-alfa','cao','cerbero','sagui'],hand:['fenrir']});
 const choices=['fenrir','dente-sabre','dragon-musgo'].map((id,i)=>E.createUnit(id,'option-'+i)),before=JSON.stringify(state);
 assert.ok(Number.isInteger(E.botChooseDiscovery(state,p,choices)));assert.equal(JSON.stringify(state),before);
 E.botRecruit(state,p);assert.ok(p.board.some(u=>u.cardId==='fenrir'));assert.ok(E.validateState(state).ok);
});
test('search consumes free refreshes at zero gold and sells seahorse through its real trigger',()=>{
 const x=fixture({gold:0,board:Array.from({length:7},()=>({id:'cao',stats:{attack:100,health:100,golden:true}})),hand:['cavalo-marinho'],shop:['gatinho']});x.p.freeRefreshes=2;
 const r=E.botRecruit(x.state,x.p);assert.equal(r.freeRolls,2);assert.ok(r.sales>=2);assert.equal(x.p.freeRefreshes,0);assert.equal(x.p.gold,0);assert.ok(E.validateState(x.state).ok);
});
test('search inserts Husky between canines to use both directed neighbors',()=>{
 const {state,p}=fixture({board:['cao','cao'],hand:['husky']});E.botRecruit(state,p);
 const dogs=p.board.filter(u=>u.cardId==='cao');assert.ok(dogs.every(u=>u.attack===4&&u.health===4));
});

test('a seahorse sale may complete the planned Alevino triple during search',()=>{
 const {state,p}=fixture({board:['cavalo-marinho','cao','pardal','peixe','cupim','dragon-musgo','tartaruga'],hand:['token-alevino','token-alevino']});
 const before=JSON.stringify(state);
 assert.ok(Number.isInteger(E.botChooseDiscovery(state,p,[E.createUnit('token-alevino','fry-choice'),E.createUnit('cao','dog-choice')])));
 assert.equal(JSON.stringify(state),before);
 E.botRecruit(state,p);assert.ok(E.validateState(state).ok);assert.ok(p.botReport.steps<90);
});
test('search and reporting share composition definitions, including insect play and dragon menagerie',()=>{
 const C=require('../simulador/composicoes.cjs');assert.deepEqual(E.COMPOSITION_CATALOG,C.CATALOG);
 for(const ids of [['sagui','vaga-lume','casulo','louva-deus'],['dragon-prismatico','cao','peixe'],['dingo','coiote','raposa-artica','tatu']]){
  const board=ids.map(id=>E.createUnit(id));assert.deepEqual(E.getCompositions(board),C.classify(board,E));assert.notEqual(E.getCompositions(board).primary,'formacao');
 }
});
test('search spends spare gold when no valuable offer deserves freezing',()=>{
  const {state,p}=fixture({gold:2,board:Array.from({length:7},()=>({id:'cao',stats:{attack:100,health:100,golden:true}})),shop:['gatinho','peixe','cupim']});
  const r=E.botRecruit(state,p);assert.equal(p.gold,0);assert.equal(r.rolls,2);assert.equal(r.unspentReason,undefined);assert.ok(E.validateState(state).ok);
});
test('search preserves an unaffordable composition key rather than rerolling it',()=>{
  const {state,p}=fixture({gold:1,board:['formiga','abelha','besouro','casulo','vaga-lume','escaravelho','aranha'],shop:['mariposa']});
  const r=E.botRecruit(state,p);assert.equal(p.frozen,true);assert.equal(p.gold,1);assert.equal(p.shop[0].cardId,'mariposa');assert.equal(r.freezeCard,'mariposa');assert.equal(r.rolls,0);
});
test('search sells the planned replacement to fund a stronger purchase at two gold',()=>{
  const {state,p}=fixture({gold:2,board:['cao','tartaruga','pardal','gatinho','peixe','cupim','dragon-musgo'],shop:['roc']});
  E.botRecruit(state,p);assert.ok(p.board.some(u=>u.cardId==='roc'));assert.equal(p.board.length,7);assert.equal(p.gold,0);assert.equal(p.botReport.sales,2); // replacement plus the bird discovered by Roc
});
test('financing a purchase never sells a stronger unit merely because the board is not full',()=>{
  const {state,p}=fixture({gold:2,board:[{id:'roc',stats:{attack:150,health:150}}],shop:['gatinho']});
  const uid=p.board[0].uid;E.botRecruit(state,p);assert.ok(p.board.some(u=>u.uid===uid));assert.equal(p.botReport.sales,0);
});
test('public snapshots validate on reload while saves without the new field remain compatible',()=>{
  const {state}=fixture({board:['roc']});assert.ok(E.validateState(state).ok);
  const old=clone(state);delete old.botView;assert.ok(E.validateState(old).ok);E.normalizeState(old);assert.equal(old.botView.round,old.round);
  const invalid=clone(state);invalid.botView.players[0].board=[{cardId:'missing'}];assert.equal(E.validateState(invalid).ok,false);
});
test('discovery evaluates the whole composition and can pivot outside the original preference',()=>{
  const {state,p}=fixture({board:['formiga','abelha','besouro','casulo','escaravelho','aranha']});p.family='felinos';p.strategy='felinos-jogar';
  const choices=['dente-sabre','mariposa','dragon-ancestral'].map((id,i)=>E.createUnit(id,'choice-'+i));
  const before=JSON.stringify(state);assert.equal(E.botChooseDiscovery(state,p,choices),1);assert.equal(JSON.stringify(state),before);
  p.hand=[choices[1]];E.botRecruit(state,p);assert.ok(p.board.some(u=>u.cardId==='mariposa'));assert.ok(p.botPlan.startsWith('insetos-'));
});
test('search does not break a valuable pair before buying its third copy',()=>{
  const {state,p}=fixture({gold:3,board:['roc','roc','cao','tartaruga','pardal','gatinho','peixe'],shop:['roc']});
  E.botRecruit(state,p);assert.ok(p.board.some(u=>u.cardId==='roc'&&u.golden));assert.ok(p.botReport.plays>=2);assert.ok(E.validateState(state).ok);
});
test('spider and alpha positioning preserve units and satisfy adjacent recipients',()=>{
  const spider=fixture({board:['aranha','cao','besouro']});E.botRecruit(spider.state,spider.p);
  let i=spider.p.board.findIndex(u=>u.cardId==='aranha');assert.equal(spider.p.board[i+1].cardId,'besouro');
  const alpha=fixture({board:['lobo-alfa','pardal','cao','cerbero']});const before=alpha.p.board.map(u=>u.uid).sort();E.botRecruit(alpha.state,alpha.p);
  i=alpha.p.board.findIndex(u=>u.cardId==='lobo-alfa');assert.ok(i>0&&i<alpha.p.board.length-1);assert.ok(E.hasFamily(alpha.p.board[i-1],'canideos'));assert.ok(E.hasFamily(alpha.p.board[i+1],'canideos'));assert.deepEqual(alpha.p.board.map(u=>u.uid).sort(),before);
});
test('upgrade takes a cheap early opportunity but protects a critically weak late board',()=>{
  const early=fixture({level:1,round:2,gold:4,board:['filhote'],shop:[]});early.p.upgradeCost=4;E.botRecruit(early.state,early.p);assert.equal(early.p.level,2);
  const late=fixture({level:5,round:12,hp:3,gold:8,board:['cao','pardal','gatinho','peixe','cupim','dragon-musgo','tartaruga'],shop:['aranha','baleia']});
  for(const enemy of late.state.botView.players.filter(p=>p.id!==late.p.id))enemy.board=[Object.assign(E.createUnit('roc','enemy-'+enemy.id),{attack:100,health:100})];
  E.botRecruit(late.state,late.p);assert.equal(late.p.level,5);assert.ok(late.p.botReport.buys>0);
});
test('private cards, later enemy purchases and search RNG cannot affect decisions',()=>{
  const a=fixture({gold:6,board:['coiote','lobo-alfa','cao','dingo'],shop:['cerbero','panda','raposa-artica']});
  const b=clone(a.state),p=b.players[1];b.players[2].hand=[E.createUnit('mariposa','hidden')];b.players[2].board=[E.createUnit('roc','later')];b.players[2].shop=[];
  E.botRecruit(a.state,a.p);E.botRecruit(b,p);assert.deepEqual(p,a.p);assert.equal(b.rng,a.state.rng);
  const c=fixture({board:['aranha','besouro','casulo']});const rng=c.state.rng;E.botRecruit(c.state,c.p);assert.equal(c.state.rng,rng);
});
test('a saved search state resumes with identical purchases and positioning',()=>{
  const {state,p}=fixture({gold:10,board:['flamingo','coiote','tatu','panda'],shop:['abutre','bisao','rainha']});const resumed=clone(state);
  E.botRecruit(state,p);E.botRecruit(resumed,resumed.players[1]);assert.deepEqual(state,resumed);assert.ok(E.validateState(resumed).ok);
});
test('historical 2.7 search preserves cards and combat outcomes of its rule control',()=>{
  const E=require('../balance/baselines/2.7.0.cjs');
  assert.deepEqual(E.CARDS,B.CARDS);assert.deepEqual(E.STRATEGIES,B.STRATEGIES);
  for(let a=0;a<E.STRATEGIES.length;a++)for(let b=0;b<E.STRATEGIES.length;b++){
    const players=[a,b].map((n,side)=>({level:6,board:E.STRATEGIES[n].core.map((id,i)=>{const u=E.createUnit(id,side+'-'+i,i===2);u.attack+=i;u.health+=i*2;return u;})}));
    assert.deepEqual(E.simulateCombat(...players,830001+a*14+b),B.simulateCombat(...players,830001+a*14+b));
  }
});
