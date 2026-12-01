// Reproducible local files for exercising import, full-board layout and discovery in browser QA.
// These do not change a user's saved game; import them only in a disposable test session.
const E=require('../src/engine.js'),fs=require('node:fs'),path=require('node:path');
const output=process.argv[2];if(!output)throw Error('Supply a temporary output directory.');
fs.mkdirSync(output,{recursive:true});
const full=E.createGame({seed:587}),p=E.getHuman(full);
full.round=8;p.level=4;p.gold=10;p.upgradeCost=7;
p.board=['pantera','lobo','cao','dragonete','capivara','leao','besouro'].map((id,i)=>E.createUnit(id,'qa-board-'+i));
p.board[0].attack=12;p.board[0].health=8;
p.hand=['tartaruga','lobo','raposa'].map((id,i)=>E.createUnit(id,'qa-hand-'+i));
p.shop=['cao','dragon-cobre','elefante','peixe','lince'].map((id,i)=>E.createUnit(id,'qa-shop-'+i));
full.players.filter(x=>x.id!=='human').forEach((bot,i)=>{bot.level=4;bot.gold=8;bot.upgradeCost=7;bot.board=['tartaruga','lobo','cao','besouro','formiga','pantera','peixe'].map((id,j)=>E.createUnit(id,`qa-bot-${i}-${j}`));});
const discovery=E.createGame({seed:101}),d=E.getHuman(discovery);
d.board=[E.createUnit('cao','choice-a'),E.createUnit('cao','choice-b'),E.createUnit('pantera','choice-panther')];d.board[2].attack=14;
d.shop=[E.createUnit('cao','choice-offer')];E.buy(discovery,0);E.play(discovery,0);
for(const [name,state]of Object.entries({full,discovery})){const result=E.validateState(state);if(!result.ok)throw Error(result.message);fs.writeFileSync(path.join(output,name+'.json'),JSON.stringify(state,null,2));}
console.log('Created full.json and discovery.json');
