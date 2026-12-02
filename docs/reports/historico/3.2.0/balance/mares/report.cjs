'use strict';
// Re-extract existing complete archives; this program never simulates a match.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),{readEvents}=require('../../simulador/app/io.cjs');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),avg=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:null;
const phase=r=>r<=4?'early':r<=9?'mid':'late',body=p=>p.board.reduce((n,u)=>n+u.attack+u.health,0),sum=a=>a.reduce((n,x)=>n+x,0);
function analyze(job){
 const manifest=JSON.parse(fs.readFileSync(path.join(job,'manifest.json'))),runtime=path.join(job,'runtime'),E=require(path.join(runtime,'rules.cjs'));
 assert.equal(manifest.status,'complete');for(const [f,h]of Object.entries(manifest.sources.runtime))assert.equal(hash(path.join(runtime,f)),h,f);
 const files=[],rows=[],finals=[],casts=[],generation=[],economy=[],fights=[];let alerts=0,rounds=0;
 const cardRows=new Map();
 for(const match of manifest.matches){
  const file=path.join(job,match.directory,'eventos.jsonl.gz');assert.equal(hash(file),match.archive.sha256);
  const events=readEvents(file),last=events.at(-1);assert.equal(last.type,'complete');alerts+=last.result.issues.length;rounds+=last.result.rounds;
  files.push({seed:last.result.seed,file:path.relative(root,file).replace(/\\/g,'/'),sha256:match.archive.sha256,records:events.length});
  const ranks=new Map(last.state.players.map(p=>[p.id,p.rank])),calls=new Map(),results=new Map();
  for(const e of events)if(e.type==='combat'&&!e.ghost){const left=e.combat.result==='win'?1:e.combat.result==='tie'?.5:0;results.set(e.round+':'+e.leftId,left);results.set(e.round+':'+e.rightId,1-left);const a=body({board:e.combat.initialA}),b=body({board:e.combat.initialB});if(a!==b)fights.push({phase:phase(e.round),lowerWon:(a<b?left:1-left)===1});}
  for(const e of events){
   if(e.type==='before-combats')for(const p of e.state.players.filter(p=>!p.dead)){
    const ph=phase(e.round),rank=ranks.get(p.id),score=results.get(e.round+':'+p.id),row={seed:last.result.seed,round:e.round,phase:ph,player:p.id,rank,score,body:body(p),composition:E.botComposition(p)};rows.push(row);
    for(const id of new Set([...p.board,...p.hand].map(u=>u.cardId))){const key=ph+':'+id,v=cardRows.get(key)||{phase:ph,id,turns:0,championTurns:0,boardTurns:0,championBoardTurns:0,scoreSum:0,combatTurns:0};v.turns++;if(rank===1)v.championTurns++;if(p.board.some(u=>u.cardId===id)){v.boardTurns++;if(rank===1)v.championBoardTurns++;if(score!==undefined){v.scoreSum+=score;v.combatTurns++;}}cardRows.set(key,v);}
   }
   if(e.type!=='operation')continue;const key=e.engine+':'+e.call;if(e.edge==='before'){calls.set(key,e);continue;}const before=calls.get(key);calls.delete(key);if(!before)continue;
   const a=before.snapshot.player,b=e.snapshot.player,ph=phase(e.round);
   if(e.op==='castTideFor'&&e.result?.ok)casts.push({phase:ph,rank:ranks.get(e.player),gain:body(b)-body(a),attack:a.tide?.attack||1,health:a.tide?.health||1});
   if(e.op==='generateTides')generation.push({phase:ph,requested:before.args[0],received:b.hand.length-a.hand.length});
   if(e.op==='endEffects')for(const reward of (b.turnRewards||[]).slice((a.turnRewards||[]).length))economy.push({phase:ph,source:reward.source,kind:reward.kind,tier:reward.cardId?E.getCard(reward.cardId).tier:reward.tier,level:a.level});
  }
  assert.equal(calls.size,0);
  for(const p of last.state.players){const total=body(p);finals.push({seed:last.result.seed,rank:p.rank,composition:E.botComposition(p),total,attack:sum(p.board.map(u=>u.attack)),health:sum(p.board.map(u=>u.health)),topShare:total?Math.max(0,...p.board.map(u=>u.attack+u.health))/total:0,tide:p.tide,board:p.board.map(u=>({id:u.cardId,attack:u.attack,health:u.health,golden:u.golden}))});}
 }
 const phases=['early','mid','late'].map(ph=>{const r=rows.filter(x=>x.phase===ph),f=fights.filter(x=>x.phase===ph),c=casts.filter(x=>x.phase===ph),g=generation.filter(x=>x.phase===ph);return {id:ph,playerTurns:r.length,championTurns:r.filter(x=>x.rank===1).length,meanBody:avg(r.map(x=>x.body)),casts:c.length,meanCastGain:avg(c.map(x=>x.gain)),generated:sum(g.map(x=>x.received)),overflow:sum(g.map(x=>x.requested-x.received)),lowerBodyFights:f.length,lowerBodyWins:f.filter(x=>x.lowerWon).length};});
 const compositions=E.COMPOSITION_CATALOG.map(c=>{const f=finals.filter(x=>x.composition===c.id),wins=f.filter(x=>x.rank===1).length;return {...c,entries:f.length,wins,winRate:f.length?wins/f.length:null,meanRank:avg(f.map(x=>x.rank)),turns:rows.filter(x=>x.composition===c.id).length};});
 const cards=['early','mid','late'].flatMap(ph=>E.CARDS.concat(E.SPELLS||[]).map(c=>{const r=cardRows.get(ph+':'+c.id)||{phase:ph,id:c.id,turns:0,championTurns:0,boardTurns:0,championBoardTurns:0,combatTurns:0,scoreSum:0},p=phases.find(x=>x.id===ph);return {...r,name:c.name,type:c.type||'animal',championTurnFrequency:p.championTurns?r.championTurns/p.championTurns:0,otherTurnFrequency:p.playerTurns>p.championTurns?(r.turns-r.championTurns)/(p.playerTurns-p.championTurns):0};}));
 return {schema:1,version:manifest.config.name.includes('3.1')?'3.1.0':'3.0.0',status:'initial-bot-reference',engineSha256:manifest.sources.runtime['rules.cjs'],reportSha256:hash(__filename),job:path.relative(root,job).replace(/\\/g,'/'),config:manifest.config,sources:manifest.sources,files,games:manifest.matches.length,players:finals.length,rounds,alerts,phases,compositions,cards,champions:finals.filter(x=>x.rank===1),economy};
}
function publish(d){
 const stem=d.version==='3.1.0'?'familias-3.1.0':'mares-3.0.0',title=d.version==='3.1.0'?'Aves + Marés 3.1':'Marés 3.0';
 const out=path.join(root,'docs/reports'),fmt=n=>n===null?'—':Number(n).toFixed(2);fs.writeFileSync(path.join(out,stem+'.json'),JSON.stringify(d,null,2)+'\n');
 let text='# '+title+' — primeira referência de bots\n\nResumo autoral e dados estruturados de '+d.games+' lobbies completos, '+d.players+' participações; sementes '+d.config.seed+'–'+(d.config.seed+d.games-1)+'. Oito Adaptativos '+(d.version==='3.1.0'?'Famílias':'Marés')+', campo 7, busca normal. '+d.alerts+' alertas nos invariantes auditados. Motor SHA-256: '+d.engineSha256+'. [Dados completos]('+stem+'.json).\n\nEsta amostra caracteriza a política atual. Não é comparação causal com os bots antigos, nem prova de equilíbrio humano. Frequência de carta mede associação, não quanto ela causou a vitória. Composições finais pequenas têm taxas instáveis. Early R1–4, mid R5–9, late R10+.\n\n| Fase | Jogador/rodadas | Marés usadas | Ganho total médio por Maré | Gerações perdidas por capacidade | Vitórias do lado com menos atributos / confrontos desiguais |\n| --- | ---: | ---: | ---: | ---: | ---: |\n';
 for(const p of d.phases)text+='| '+[p.id,p.playerTurns,p.casts,fmt(p.meanCastGain),p.overflow,p.lowerBodyWins+'/'+p.lowerBodyFights].join(' | ')+' |\n';
 text+='\nGanho por Maré inclui reações permanentes de Caranguejo, Tubarão, Arraia e Kraken em todo o campo. Não equivale ao valor escrito na habilidade. A comparação de atributos usa o campo inicial do combate; invocações e efeitos posteriores podem inverter o resultado.\n\n| Composição final | Participações | Campeões | Vitória | Colocação média |\n| --- | ---: | ---: | ---: | ---: |\n';
 for(const c of d.compositions.filter(c=>c.entries||['aquaticos','aves'].includes(c.family)).sort((a,b)=>b.wins-a.wins))text+='| '+[c.name,c.entries,c.wins,(c.winRate===null?'—':fmt(c.winRate*100)+'%'),fmt(c.meanRank)].join(' | ')+' |\n';
 text+='\nTaxas com pouca exposição não demonstram paridade com o topo. Avaliar a estratégia do bot antes de atribuir causalmente o resultado às cartas. Menagerie continua separada de família. Os dois rótulos Aquáticos distinguem Marés e Marés + Ao morrer. Soma permanente campeã média: '+fmt(avg(d.champions.map(c=>c.total)))+'; participação média da maior criatura: '+fmt(avg(d.champions.map(c=>c.topShare))*100)+'%. O JSON contém cada campo campeão, poder de Maré, exposição de cada carta por fase e frequência ponderada pelas rodadas do campeão/demais jogadores.\n\nRegistros integrais locais: `'+d.job+'`. Cada gzip conserva ações, mão/loja/campo, snapshots, RNG e combates; fontes/hash e catálogo estão no runtime. O JSON publicado inclui sementes e hashes dos arquivos, sem caminhos pessoais. Regenerar sem jogar: `node balance/mares/report.cjs '+d.job+'`. Nova coleta: `node balance/mares/run.cjs --games 64 --seed NOVA_SEED`. Não somar testes funcionais a esta amostra.\n';
 fs.writeFileSync(path.join(out,stem+'.md'),text);return d;
}
module.exports={analyze,publish};if(require.main===module){const job=path.resolve(process.argv[2]||'');console.log(JSON.stringify(publish(analyze(job)),(k,v)=>['sources','files','cards','champions','economy'].includes(k)?undefined:v,2));}

