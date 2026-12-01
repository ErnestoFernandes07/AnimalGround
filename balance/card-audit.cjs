'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const E=require('../src/engine.js'),{prepare}=require('./simulate.cjs');
const args=process.argv.slice(2),option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1];};
const samples=Number(option('samples','48')),seedStart=Number(option('seed','300001'));
const mean=xs=>xs.reduce((s,n)=>s+n,0)/xs.length;
function statistics(xs){const m=mean(xs),v=xs.reduce((s,n)=>s+(n-m)**2,0)/(xs.length-1),d=1.96*Math.sqrt(v/xs.length);return {mean:m,ci95:[m-d,m+d]};}
const point=r=>r.result==='win'?1:r.result==='loss'?0:.5;
let games=0,attackCaps=0;const rows=[];
for(const card of E.CARDS.filter(c=>!c.token)){
  const priority=s=>s.core.includes(card.id)?3:s.cycle.includes(card.id)?2:s.family===card.family?1:0;
  const contexts=E.STRATEGIES.filter(s=>priority(s)).slice().sort((a,b)=>priority(b)-priority(a)).slice(0,2).map(s=>{
    const core=s.core.filter(id=>id!==card.id).slice(0,5);
    while(core.length<5)core.push(E.CARDS.find(c=>!c.token&&c.family===card.family&&c.id!==card.id&&!core.includes(c.id)).id);
    core.push(card.id);
    let cycle=s.cycle.filter(id=>id!==card.id);if(!cycle.length)cycle=['cao'];
    return {...s,core,cycle};
  });
  const opponents=E.STRATEGIES.filter(s=>!s.core.includes(card.id)&&!s.cycle.includes(card.id));
  const selected=Array.from({length:Math.min(4,opponents.length)},(_,i)=>opponents[Math.floor(i*opponents.length/Math.min(4,opponents.length))]);
  const delta=[],fullScores=[],bodyScores=[];const original={effect:card.effect,keywords:card.keywords};
  for(let n=0;n<samples;n++){
    const seed=seedStart+n,rounds=[1,3,6][n%3],full=[],body=[];
    const enemies=selected.map((s,i)=>prepare(s,seed*101+i*997,rounds));
    for(let c=0;c<contexts.length;c++){
      const preset=contexts[c],prepSeed=seed*101+701+c*997;
      const withEffect=prepare(preset,prepSeed,rounds);
      try{
        card.effect=null;card.keywords=[];
        const bodyOnly=prepare(preset,prepSeed,rounds);
        for(let i=0;i<enemies.length;i++)for(let side=0;side<2;side++){
          const combatSeed=seed*7919+c*347+i*43;
          const r=E.simulateCombat(side?enemies[i]:bodyOnly,side?bodyOnly:enemies[i],combatSeed,{record:false});
          body.push(side?1-point(r):point(r));games++;if(r.attackLimitReached)attackCaps++;
        }
      }finally{Object.assign(card,original);}
      for(let i=0;i<enemies.length;i++)for(let side=0;side<2;side++){
        const combatSeed=seed*7919+c*347+i*43;
        const r=E.simulateCombat(side?enemies[i]:withEffect,side?withEffect:enemies[i],combatSeed,{record:false});
        full.push(side?1-point(r):point(r));games++;if(r.attackLimitReached)attackCaps++;
      }
    }
    fullScores.push(mean(full));bodyScores.push(mean(body));delta.push(mean(full)-mean(body));
  }
  rows.push({id:card.id,name:card.name,family:card.family,tier:card.tier,attack:card.attack,health:card.health,body:card.attack+card.health,effect:card.effect,keywords:card.keywords,skills:E.getCardSkills(card),contexts:contexts.map(s=>({id:s.id,core:s.core,cycle:s.cycle})),opponents:selected.map(s=>s.id),full:statistics(fullScores),bodyOnly:statistics(bodyScores),effectLift:statistics(delta)});
}
const report={date:new Date().toISOString().slice(0,10),engineSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../src/engine.js'))).digest('hex'),samples,seedStart,games,attackCaps,method:'Cenário de combate com ciclo fixo: descarta cartas geradas, descobertas e créditos gratuitos; não consome ouro adicional; inadequado para avaliar efeitos econômicos desta revisão. Alvos dirigidos usam a heurística simples de alvo do motor. Ablação contextual pareada: cada recrutável ocupa uma vaga em duas composições relevantes; compara carta completa com o mesmo corpo sem efeito nem palavras-chave. As famílias básicas são mantidas. Quatro oponentes sem essa carta, ambos os lados, mesmos seeds; 1/3/6 rodadas alternadas. Intervalo normal de 95% das diferenças médias por semente. Estima contribuição nesses grupos de late game, não valor universal, uso precoce, custo de aquisição nem relação causal entre atributos e habilidade no catálogo.',cards:rows};
const output=path.resolve(__dirname,'..',option('out','outputs/revisao-turnos/auditoria-cartas.json'));fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
console.table(rows.slice().sort((a,b)=>b.effectLift.mean-a.effectLift.mean).slice(0,16).map(r=>({card:r.id,tier:r.tier,body:r.body,lift:(100*r.effectLift.mean).toFixed(1),ci:r.effectLift.ci95.map(x=>(x*100).toFixed(1)).join('–')})));
console.log(JSON.stringify({cards:rows.length,games,attackCaps}));
