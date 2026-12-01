const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/engine.js'),C=require('../simulador/composicoes.cjs');
const classify=ids=>C.classify(ids.map(id=>E.createUnit(id)),E);
test('diversity without an engine is formation, not a menagerie class',()=>{
 assert.equal(classify(['cao','peixe','pardal','ornitorrinco']).primary,'formacao');
 assert.equal(classify(['dragon-prismatico','cao','peixe']).primary,'menagerie-dragoes-jogar');
 const c=C.CATALOG.find(c=>c.id==='menagerie-dragoes-jogar');assert.equal(c.family,null);assert.equal(c.menagerie,true);
});
test('compositions distinguish trigger plans within a family and universal counts use distinct bodies',()=>{
 assert.equal(classify(['dingo','coiote','raposa-artica','tatu']).primary,'canideos-morte');
 assert.equal(classify(['lobo-alfa','cao','husky','panda']).primary,'canideos-turno');
 assert.equal(classify(['sagui','vaga-lume','louva-deus','casulo']).primary,'insetos-jogar');
 assert.equal(classify(['dragon-rubi','ornitorrinco']).tags.length,0);assert.equal(classify(['dragon-rubi','ornitorrinco']).diversity,2);
});
test('primary classification is exclusive, deterministic and independent of largest stats',()=>{
 const ids=['dragon-prismatico','dragon-rubi','cervo','bisao','coiote','peixe','tatu'],board=ids.map(id=>E.createUnit(id));
 const a=C.classify(board,E);assert.ok(a.hybrid);assert.ok(a.tags.includes('menagerie-morte'));assert.ok(a.tags.includes('menagerie-dragoes-jogar'));
 board[0].attack=9999;board[0].health=9999;assert.deepEqual(C.classify(board,E),a);assert.ok(a.tags.includes(a.primary));
 assert.equal(new Set(C.CATALOG.map(c=>c.id)).size,C.CATALOG.length);
});
