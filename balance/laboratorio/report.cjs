'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {readEvents,hash,atomic,csv}=require('../../simulador/app/io.cjs');
const root=path.resolve(__dirname,'../..');
const mean=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:null;
function quantile(a,q){if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y),at=(b.length-1)*q,lo=Math.floor(at);return b[lo]+(b[Math.ceil(at)]-b[lo])*(at-lo);}
const stats=a=>({n:a.length,mean:mean(a),median:quantile(a,.5),p10:quantile(a,.1),p90:quantile(a,.9),min:a.length?Math.min(...a):null,max:a.length?Math.max(...a):null});
const net=l=>l.purchases+l.upgrades+l.refreshes-l.sales;
function interval(blocks,value){
 if(!blocks.length)return null;
 let rng=879123;
 const random=()=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return (rng>>>0)/4294967296;};
 const values=[];
 for(let i=0;i<1000;i++){const sample=Array.from({length:blocks.length},()=>blocks[Math.floor(random()*blocks.length)]).flat(),n=value(sample);if(Number.isFinite(n))values.push(n);}
 return values.length?[quantile(values,.025),quantile(values,.975)]:null;
}
function verifyArchive(file,expected){
 assert.equal(hash(fs.readFileSync(file)),expected.sha256,path.basename(file));
 const events=readEvents(file);assert.equal(events.length,expected.records);assert.equal(events.at(-1).type,'complete');
 for(let i=0;i<events.length;i++)assert.equal(events[i].seq,i);
 return events;
}
function analyze(directory){
 directory=path.resolve(directory);
 const manifest=JSON.parse(fs.readFileSync(path.join(directory,'manifest.json'),'utf8'));
 assert.equal(manifest.status,'complete');
 for(const [file,sha]of Object.entries(manifest.sources))assert.equal(hash(fs.readFileSync(path.join(directory,'runtime',file))),sha,file);
 const config=manifest.config;
 const catalog=JSON.parse(fs.readFileSync(path.join(directory,'runtime/catalog.json'),'utf8'));
 const participants=[],archives=[],roundRows=[];
 let combats=0,operations=0,botCalls=0,issues=0,benchCombats=0;
 for(const match of manifest.matches){
  const events=verifyArchive(path.join(directory,match.id,'eventos.jsonl.gz'),match.archive),result=events.at(-1).result;
  assert.equal(result.seed,match.seed);assert.equal(result.scenario,match.scenario);
  issues+=result.issues.length;
  participants.push(...result.players.map(p=>({...p,lobby:match.id,seed:match.seed,scenario:match.scenario})));
  for(const event of events){
   if(event.type==='combat')combats++;
   if(event.type==='action')operations++;
   if(['botRecruit','botPosition','botChooseDiscovery','botEvaluate','scoreUnit'].includes(event.op))botCalls++;
   if(event.type==='after-combats'){
    const before=events.find(e=>e.type==='before-combats'&&e.round===event.round).state;
    for(const p of before.players.filter(p=>!p.dead)){
     const after=event.state.players.find(x=>x.id===p.id);
     roundRows.push({lobby:match.id,scenario:match.scenario,composition:p.labComposition,round:event.round,hpBefore:p.hp,hpAfter:Math.max(0,after.hp),alive:!after.dead,core:!!p.labCore,strong:!!p.labStrong});
    }
   }
  }
  archives.push({id:match.id,seed:match.seed,scenario:match.scenario,rounds:result.rounds,tiebreak:result.tiebreak,...match.archive});
 }
 const projections=[];
 for(const bench of manifest.benches){
  const prep=verifyArchive(path.join(directory,bench.id,'preparo.jsonl.gz'),bench.preparationArchive);
  const fights=verifyArchive(path.join(directory,bench.id,'confrontos.jsonl.gz'),bench.combatArchive);
  const result=JSON.parse(fs.readFileSync(path.join(directory,bench.id,'resultado.json'),'utf8'));
  assert.deepEqual(result.rows,prep.at(-1).rows);assert.deepEqual(result.matchups,fights.at(-1).matchups);
  issues+=fights.at(-1).issues.length;
  benchCombats+=fights.filter(e=>e.type==='combat').length;
  projections.push({...result,rows:result.rows.map(r=>({...r,board:r.board.map(u=>({cardId:u.cardId,attack:u.attack,health:u.health,golden:u.golden,taunt:!!u.taunt,shield:!!u.shield,reborn:!!u.reborn})),hand:r.hand.map(u=>u.cardId)}))});
  archives.push({id:bench.id,seed:bench.seed,scenario:bench.scenario,preparationArchive:bench.preparationArchive,combatArchive:bench.combatArchive});
 }
 assert.equal(botCalls,0);
 const scenarios=config.scenarios.map(s=>{
  const members=participants.filter(p=>p.scenario===s.id),projection=projections.find(p=>p.scenario===s.id);
  const summaries=config.compositions.map(c=>{
   const ps=members.filter(p=>p.composition===c.id),reached=ps.filter(p=>p.core),strong=ps.filter(p=>p.strong);
   const blocks=manifest.matches.filter(m=>m.scenario===s.id).map(m=>ps.filter(p=>p.lobby===m.id));
   const rows=projection.rows.filter(r=>r.composition===c.id),core=rows.find(r=>r.core),advanced=rows.find(r=>r.strong);
   const window=core?rows.filter(r=>r.round>core.round&&r.round<=core.round+3):[];
   return {id:c.id,n:ps.length,reached:reached.length,strong:strong.length,deadBeforeCore:ps.filter(p=>!p.core&&p.hp<=0).length,endedBeforeCore:ps.filter(p=>!p.core&&p.hp>0).length,
    reachRate:reached.length/ps.length,reachInterval:interval(blocks,a=>a.filter(p=>p.core).length/a.length),
    cost:stats(reached.map(p=>net(p.core.ledger))),lifeLost:stats(reached.map(p=>40-p.core.hp)),
    lifeLostInterval:interval(blocks,a=>mean(a.filter(p=>p.core).map(p=>40-p.core.hp))),round:stats(reached.map(p=>p.core.round)),
    placement:stats(ps.map(p=>p.rank)),champions:ps.filter(p=>p.rank===1).length,
    projected:{coreRound:core?.round??null,coreLedger:core?.core.ledger??null,coreNet:core?net(core.core.ledger):null,strongRound:advanced?.round??null,strongNet:advanced?net(advanced.strong.ledger):null,
     growth3:window.length===3?window.reduce((n,r)=>n+r.retainedGain,0):null,growthWindow:window.map(r=>r.round),attributes16:rows.at(-1).attributes},
    progression:Array.from({length:16},(_,i)=>{
     const round=i+1,rs=roundRows.filter(r=>r.scenario===s.id&&r.composition===c.id&&r.round===round);
     return {round,n:rs.length,lifeBefore:stats(rs.map(r=>40-r.hpBefore)),aliveAfter:rs.filter(r=>r.alive).length,core:rs.filter(r=>r.core).length,strong:rs.filter(r=>r.strong).length};
    })};
  });
  return {...s,lobbies:manifest.gamesPerScenario,summaries,projection};
 });
 return {schema:1,kind:'controlled-composition-laboratory-report',created:manifest.created,runId:manifest.id,
  rules:config.rules,config,sources:manifest.sources,raw:path.relative(root,directory).replaceAll('\\','/'),
  counts:{lobbies:manifest.matches.length,participants:participants.length,combats,benchCombats,operations,botCalls,issues,tiebreaks:manifest.matches.filter(m=>m.tiebreak).length},
  catalog:catalog.cards.map(c=>({id:c.id,name:c.name,tier:c.tier,family:c.family,token:!!c.token,text:c.text})),
  scenarios,archives,participants:participants.map(p=>({scenario:p.scenario,lobby:p.lobby,seed:p.seed,id:p.id,composition:p.composition,rank:p.rank,coreRound:p.core?.round??null,lifeLost:p.core?40-p.core.hp:null,coreNet:p.core?net(p.core.ledger):null,strongRound:p.strong?.round??null,hp:p.hp})),
  limitations:[
   'Ofertas garantidas após a procura prescrita; os cenários não representam frequências de lojas naturais.',
   'O custo de procura se aplica aos oito participantes e pode enfraquecer também os adversários. Os cenários usam sementes distintas; suas diferenças de vida são descritivas, não efeitos causais pareados.',
   'Roteiros fixos, sem pivôs, avaliação ou busca. A escolha editorial de cartas, ordem, alvos e evolução influencia os resultados.',
   'Vida perdida é medida no início do combate da primeira rodada com o núcleo. Mediana e faixa p10–p90 incluem somente quem chegou vivo; eliminações e encerramentos antes do núcleo aparecem separados.',
   'Escala é a soma de ganhos positivos de ataque e vida em criaturas mantidas de uma rodada para a seguinte, por três rodadas após o núcleo, em projeção sem combate. Não inclui o valor de invocações e bônus temporários.',
   'A bancada sem combate não gera recompensas de morte. Os lobbies aplicam as recompensas reais, preservando a diferença entre os protocolos.',
   'Confrontos isolados usam campos de uma trajetória editorial por composição/cenário, 32 sementes e duas ordens de lado. Não cobrem toda variação de montagens.',
   'Vida inicial 40, renda máxima 10 e sete vagas. Resultados não demonstram equilíbrio humano nem o máximo teórico de uma composição.',
   'Intervalos de 95% por 1.000 bootstraps de lobbies; não corrigidos por múltiplas comparações. Intervalos degenerados refletem apenas a amostra.'
  ]};
}
function publish(directory){
 const report=analyze(directory),dest=path.join(root,'docs/reports');
 require('./validate.cjs').validate(report);
 atomic(path.join(dest,'laboratorio-composicoes.json'),report);
 csv(path.join(dest,'laboratorio-composicoes.csv'),['cenario','composicao','participacoes','chegaram_nucleo','morreram_antes','encerrados_antes','rodada_nucleo_projetada','custo_liquido_nucleo_projetado','vida_perdida_mediana_chegaram','vida_perdida_p10','vida_perdida_p90','ganho_permanente_3_rodadas_projetado','chegaram_forte','colocacao_media'],
 report.scenarios.flatMap(s=>s.summaries.map(r=>({cenario:s.name,composicao:report.config.compositions.find(c=>c.id===r.id).name,participacoes:r.n,chegaram_nucleo:r.reached,morreram_antes:r.deadBeforeCore,encerrados_antes:r.endedBeforeCore,rodada_nucleo_projetada:r.projected.coreRound,custo_liquido_nucleo_projetado:r.projected.coreNet,vida_perdida_mediana_chegaram:r.lifeLost.median,vida_perdida_p10:r.lifeLost.p10,vida_perdida_p90:r.lifeLost.p90,ganho_permanente_3_rodadas_projetado:r.projected.growth3,chegaram_forte:r.strong,colocacao_media:r.placement.mean}))));
 const html=fs.readFileSync(path.join(__dirname,'dashboard.html'),'utf8').replace('/*LAB_DATA*/null',JSON.stringify(report).replaceAll('<','\\u003c'));
 fs.writeFileSync(path.join(dest,'laboratorio-composicoes.html'),html);
 const lines=['# Laboratório de composições sem decisões de bots','',
 'Referência controlada v1 · '+report.counts.lobbies+' lobbies completos, '+report.counts.participants+' participações e '+report.counts.benchCombats+' confrontos isolados. '+report.counts.issues+' alertas auditados; '+report.counts.botCalls+' chamadas de decisões de bots.','',
 '[Abrir dashboard](laboratorio-composicoes.html) · [Dados](laboratorio-composicoes.json) · [CSV](laboratorio-composicoes.csv) · [Método e limites](../laboratorio-composicoes.md)','',
 'Motor SHA-256: '+report.sources['src/engine.js']+'. Execução local: '+report.raw+'. Coorte distinta dos estudos de bots 3.1. Não altera cartas, regras ou propostas pendentes.','',
 '| Cenário | Composição | Ouro líquido projetado até núcleo | Rodada projetada | Chegaram vivos | Vida perdida mediana entre quem chegou | Ganho permanente em 3 rodadas sem combate |',
 '| --- | --- | ---: | ---: | ---: | ---: | ---: |'];
 for(const s of report.scenarios)for(const r of s.summaries)lines.push('| '+[s.name,report.config.compositions.find(c=>c.id===r.id).name,r.projected.coreNet,r.projected.coreRound,r.reached+'/'+r.n,r.lifeLost.median??'sem amostra',r.projected.growth3??'sem janela'].join(' | ')+' |');
 lines.push('','Vida perdida e escala pertencem a protocolos diferentes. Ganho permanente baixo não implica combate fraco; invocações e efeitos temporários estão nos confrontos.','',...report.limitations.map(x=>'- '+x),'');
 fs.writeFileSync(path.join(dest,'laboratorio-composicoes.md'),lines.join('\n'));
 const generatorSources=Object.fromEntries(['balance/laboratorio/report.cjs','balance/laboratorio/validate.cjs','balance/laboratorio/dashboard.html'].map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]));
 atomic(path.join(dest,'laboratorio-composicoes-fontes.json'),{schema:1,runId:report.runId,generatorSources,artifacts:Object.fromEntries(['json','html','csv','md'].map(ext=>{const file='docs/reports/laboratorio-composicoes.'+ext;return[file,hash(fs.readFileSync(path.join(root,file)))];}))});
 return report;
}
if(require.main===module){const d=publish(process.argv[2]);console.log(JSON.stringify({run:d.runId,counts:d.counts,scenarios:d.scenarios.map(s=>({name:s.name,rows:s.summaries.map(r=>({id:r.id,cost:r.projected.coreNet,round:r.projected.coreRound,reached:r.reached,n:r.n,life:r.lifeLost.median,growth:r.projected.growth3,strong:r.strong}))}))},null,2));}
module.exports={analyze,publish,stats,interval};
