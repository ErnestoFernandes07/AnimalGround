'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const args=process.argv.slice(2);
const option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1];};
const enginePath=path.resolve(__dirname,'..',option('engine','src/engine.js'));
const E=require(enginePath);
const samples=Number(option('samples','96')),seedStart=Number(option('seed','1'));
const horizons=option('horizons','1,3,6').split(',').map(Number);
const output=path.resolve(__dirname,'..',option('out','outputs/expansao/balance.json'));
assert.ok(samples>=2&&samples<=10000);
const presetsPath=option('presets',null);
const presets=presetsPath?require(path.resolve(__dirname,'..',presetsPath)).STRATEGIES:E.STRATEGIES;
const random=seed=>{let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};};
function prepare(preset,seed,rounds){
  const s=E.createGame({seed}),p=E.getHuman(s),rng=random(seed^0x99aa1717);
  // This intentionally assembled-board protocol excludes recruitment resources.
  // Real economy and discoveries are measured by full-games and the lobby tools.
  const discardScenarioResources=()=>{p.hand=[];p.turnRewards=[];p.freeRefreshes=0;s.discovery=[];s.pendingRewards=0;s.rewardQueue=[];s.discoverySource='';};
  const play=index=>{const result=E.play(s,index,undefined,E.bestPlayTarget?.(p,p.hand[index])?.uid);discardScenarioResources();return result;};
  p.board=[];p.hand=[];p.level=6;
  // Assembled compositions: 6 permanent slots and 1 slot to cycle cards.
  // No free stats, golden units, discoveries or hidden combat bonuses.
  for(const id of preset.core){p.hand=[E.createUnit(id,`${preset.id}-${p.board.length}`)];assert.ok(play(0).ok);}
  p.hand=[E.createUnit(preset.cycle[0],preset.id+'-initial')];play(0);
  for(let round=0;round<rounds;round++){
    p.gold=10;
    for(let step=0;step<3;step++){
      assert.ok(E.sell(s,6).ok);
      discardScenarioResources();
      assert.ok(E.refresh(s).ok); // A paid offer refresh, replaced by the scenario's selected offer.
      const id=preset.cycle[Math.floor(rng()*preset.cycle.length)];
      p.shop=[E.createUnit(id,`${preset.id}-r${round}-s${step}`)];
      assert.ok(E.buy(s,0).ok);assert.ok(play(0).ok);
    }
    assert.equal(p.gold,1);assert.equal(p.board.length,7);
    E.endEffects(s,p);
    discardScenarioResources();
  }
  // Preset order is tactical: deathrattles early, fragile supports protected at the back.
  const protect=new Set(['echoPlay','echoDeath','scarab','dingo','lioness','bison','arcticFox','vulture','moray']);
  p.board.sort((a,b)=>{
    const score=u=>u.cleave?100:u.windfury?70:E.DEATH_EFFECTS.has(E.getCard(u).effect)?50:protect.has(E.getCard(u).effect)?-50:0;
    return score(b)-score(a);
  });
  // Preserve the spider -> poisonous insect adjacency, independent of sorting.
  const spider=p.board.find(u=>u.cardId==='aranha'),poison=p.board.find(u=>u.cardId==='besouro');
  if(spider&&poison){p.board=p.board.filter(u=>u!==spider&&u!==poison);p.board.splice(1,0,spider,poison);}
  return {id:preset.id,level:6,board:p.board};
}
function statistics(values){
  const mean=values.reduce((s,n)=>s+n,0)/values.length;
  const variance=values.reduce((s,n)=>s+(n-mean)**2,0)/(values.length-1);
  const margin=1.96*Math.sqrt(variance/values.length);
  return {mean,ci95:[Math.max(0,mean-margin),Math.min(1,mean+margin)]};
}
module.exports={prepare,statistics};
if(require.main===module){
const totals=presets.map(s=>({id:s.id,name:s.name,family:s.family,wins:0,draws:0,losses:0,blocks:[],horizons:Object.fromEntries(horizons.map(h=>[h,{wins:0,draws:0,losses:0,points:0,games:0}]))}));
const matrix=presets.map(()=>presets.map(()=>({points:0,games:0})));
let games=0,attackCaps=0;
for(let sample=0;sample<samples;sample++){
  const seed=seedStart+sample,block=presets.map(()=>({points:0,games:0}));
  for(const horizon of horizons){
    const boards=presets.map((p,i)=>prepare(p,seed*101+i*997,horizon));
    for(let i=0;i<presets.length;i++)for(let j=i+1;j<presets.length;j++)for(let side=0;side<2;side++){
      const a=side?j:i,b=side?i:j;
      const result=E.simulateCombat(boards[a],boards[b],seed*7919+i*347+j*43+horizon*1237,{record:false});
      if(result.attackLimitReached)attackCaps++;
      const point=result.result==='win'?1:result.result==='loss'?0:.5;
      for(const [player,opponent,value] of [[a,b,point],[b,a,1-point]]){
        const key=value===1?'wins':value===0?'losses':'draws';
        totals[player][key]++;const h=totals[player].horizons[horizon];h[key]++;h.points+=value;h.games++;
        block[player].points+=value;block[player].games++;
        matrix[player][opponent].points+=value;matrix[player][opponent].games++;
      }
      games++;
    }
  }
  block.forEach((b,i)=>totals[i].blocks.push(b.points/b.games));
}
const report={
  schema:1,date:new Date().toISOString().slice(0,10),engineSha256:crypto.createHash('sha256').update(fs.readFileSync(enginePath)).digest('hex'),presets,samples,seedStart,horizons,games,attackCaps,
  method:'Cenário de combate com ciclo fixo: descarta cartas geradas, descobertas e créditos gratuitos; não consome ouro adicional; inadequado para avaliar efeitos econômicos desta revisão. Alvos dirigidos usam a heurística simples de alvo do motor. Todos contra todos; lados alternados; três ciclos pagos por rodada (9 ouros líquidos), ofertas elegíveis garantidas dentro de cada lista; composições já montadas; sem douradas. Pontos = vitória + metade dos empates. IC95 normal calculado sobre médias por bloco de semente, reunindo os lados e horizontes correlacionados. Não mede taxas em partidas reais nem disponibilidade de peças.',
  strategies:totals.map(({blocks,...s})=>({...s,...statistics(blocks),horizons:Object.fromEntries(Object.entries(s.horizons).map(([h,v])=>[h,{...v,score:v.points/v.games}]))})),
  matchups:matrix.map((row,i)=>({id:presets[i].id,against:Object.fromEntries(row.map((v,j)=>[presets[j].id,v.games?v.points/v.games:null]))}))
};
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.table(report.strategies.map(s=>({strategy:s.id,score:(100*s.mean).toFixed(1),IC95:s.ci95.map(n=>(100*n).toFixed(1)).join('–'),...Object.fromEntries(Object.entries(s.horizons).map(([h,v])=>['rounds'+h,(100*v.score).toFixed(1)]))})));
console.log(JSON.stringify({games,samples,attackCaps,output}));
}
