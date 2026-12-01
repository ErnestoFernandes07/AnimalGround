'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const E=require('../src/engine.js');
const args=process.argv.slice(2),option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1];};
const samples=Number(option('samples','64')),seedStart=Number(option('seed','200001'));
const rows=[];let games=0,rounds=0,tiebreaks=0;
function interval(values){const mean=values.reduce((s,x)=>s+x,0)/values.length,v=values.reduce((s,x)=>s+(x-mean)**2,0)/(values.length-1);return {mean,ci95:[mean-1.96*Math.sqrt(v/values.length),mean+1.96*Math.sqrt(v/values.length)]};}
// Search no longer obeys a fixed family recipe. One adaptive policy, independent
// seeds: repeating the same seed under fourteen unused labels would inflate N.
for(const preset of [{id:'adaptativa',name:'Busca adaptativa',family:'neutros',core:[]}]){
  const places=[],completion=[],levels=[];
  for(let n=0;n<samples;n++){
    const state=E.createGame({seed:seedStart+n,difficulty:'normal'}),human=E.getHuman(state);
    human.family=preset.family;
    let safety=0;
    while(state.phase!=='finished'&&safety++<36){
      // Let the focal player use exactly the same recruiting/discovery policy as the bots.
      while(state.discovery.length)assert.ok(E.discover(state,E.botChooseDiscovery(state,human,state.discovery)).ok);
      state.humanId='bot-7';try{E.botRecruit(state,human);}finally{state.humanId='human';}
      assert.ok(E.validateState(state).ok,`recruit ${preset.id} ${n}`);
      assert.ok(E.endTurn(state,{record:false}).ok);
      assert.ok(E.validateState(state).ok,`combat ${preset.id} ${n}`);
      assert.ok(E.nextRound(state).ok);rounds++;
    }
    assert.equal(state.phase,'finished');assert.ok(state.placement>=1&&state.placement<=8);
    places.push(state.placement);levels.push(human.level);
    const remaining=preset.core.slice();for(const u of human.board){const i=remaining.indexOf(u.cardId);if(i>=0)remaining.splice(i,1);}
    completion.push(null);if(state.tiebreak)tiebreaks++;games++;
  }
  rows.push({id:preset.id,name:preset.name,games:samples,placement:interval(places),wins:places.filter(x=>x===1).length,top4:places.filter(x=>x<=4).length,meanFinalLevel:levels.reduce((a,b)=>a+b)/samples,meanCoreFraction:null,placements:Object.fromEntries(Array.from({length:8},(_,i)=>[i+1,places.filter(x=>x===i+1).length]))});
}
const report={date:new Date().toISOString().slice(0,10),engineSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../src/engine.js'))).digest('hex'),samples,seedStart,games,rounds,tiebreaks,invalidStates:0,method:'Partidas desde a rodada 1 com ofertas e economia reais. O jogador focal usa a mesma busca adaptativa dos sete bots, com descoberta e posicionamento. Uma política, sementes distintas; não repetir seeds sob 14 preferências que já não controlam compras. Encerramento na colocação do focal. IC95 normal da colocação média. Não mede jogadores humanos.',strategies:rows};
const output=path.resolve(__dirname,'..',option('out','docs/reports/partidas-completas.json'));fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.table(rows.map(r=>({strategy:r.id,placement:r.placement.mean.toFixed(2),top4:(100*r.top4/samples).toFixed(1),level:r.meanFinalLevel.toFixed(2),core:(100*r.meanCoreFraction).toFixed(1)})));
console.log(JSON.stringify({games,rounds,tiebreaks,invalidStates:0}));
