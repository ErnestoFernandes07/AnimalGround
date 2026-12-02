'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{sha}=require('../../scripts/project-files.cjs'),{load,stats}=require('./session.cjs'),E=require('../baselines/2.8.0.cjs'),cores=require('../arquiteto/cores.json');
const lock=load('balance/explorador/frozen-v1.json'),testFile=process.argv[2]||'outputs/explorador/teste-300.json',test=load(testFile),dev=lock.development.map(r=>{assert.equal(sha(r.file),r.sha256);return load(r.file);});
const assisted=dev.flatMap(d=>d.games),autonomous=test.games,all=[...assisted,...autonomous];
assert.equal(assisted.length,200);assert.equal(autonomous.length,300);assert.equal(new Set(all.map(g=>g.seed)).size,500);assert.deepEqual(test.sources,lock.sources);assert.deepEqual(test.config,lock.config);assert.equal(test.sourceSha,lock.sourceSha);assert.equal(sha('balance/explorador/frozen-v1.cjs'),lock.sourceSha);
for(const d of dev)for(const [p,h]of Object.entries(d.sources))assert.equal(sha('outputs/explorador/sources/'+h+'.cjs'),h,p);
for(const [p,h]of Object.entries(lock.sources))assert.equal(sha(p),h,p);
for(const g of all){assert.ok(g.players&&!g.state&&!g.pending);assert.deepEqual(g.issues,[]);assert.deepEqual(g.players.map(p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);assert.deepEqual(['explorer','strong','weak'].map(k=>g.players.filter(p=>p.kind===k).length),[1,4,3]);}
autonomous.forEach((g,i)=>{assert.equal(g.seed,lock.heldout.seed+i);assert.equal(g.seat,i%8);assert.equal(g.interventions.length,0);});
const kinds=['explorer','strong','weak'],sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),closed=(board,key)=>cores[key].every(c=>board.includes(c));
function summarize(gs){
 const basic=stats(gs),n=gs.length,draws=2000;let rng=431080;const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 const blocks=gs.map(g=>stats([g])),dist={gain:[],winGain:[]};for(const k of kinds){dist[k+'Win']=[];dist[k+'Rank']=[];}
 for(let i=0;i<draws;i++){const pick=Array.from({length:n},()=>blocks[Math.floor(random()*n)]);for(const k of kinds){dist[k+'Win'].push(sum(pick,b=>b[k].wins)/(n*basic[k].entries/n));dist[k+'Rank'].push(sum(pick,b=>b[k].placement)/n);}dist.gain.push(dist.strongRank.at(-1)-dist.explorerRank.at(-1));dist.winGain.push(dist.explorerWin.at(-1)-dist.strongWin.at(-1));}
 const ci=key=>{const a=dist[key].sort((a,b)=>a-b);return [a[Math.floor(draws*.025)],a[Math.floor(draws*.975)]];};
 const rows=kinds.map(kind=>{const b=basic[kind],ps=gs.flatMap(g=>g.players.filter(p=>p.kind===kind)),turns=gs.flatMap(g=>g.turns.filter(t=>t.kind===kind)),fights=gs.flatMap(g=>g.fights.filter(f=>f.kind===kind));return {...b,kind,winRate:b.wins/b.entries,winCI:ci(kind+'Win'),placementCI:ci(kind+'Rank'),turns:turns.length,searchCombats:kind==='weak'?null:sum(turns,t=>t.combats),goldMean:sum(turns,t=>t.gold)/turns.length,frozenTurns:turns.filter(t=>t.frozen).length,recognizedCompositions:new Set(ps.map(p=>p.composition).filter(c=>c!=='formacao')).size,
 compositions:E.COMPOSITION_CATALOG.map(c=>{const selected=ps.filter(p=>p.composition===c.id),fs=fights.filter(f=>f.composition===c.id);return {id:c.id,name:c.name||c.label||c.id,entries:selected.length,wins:selected.filter(p=>p.rank===1).length,combats:fs.length,combatWins:fs.filter(f=>f.result==='win').length,ties:fs.filter(f=>f.result==='tie').length,lobbies:gs.filter(g=>g.fights.some(f=>f.kind===kind&&f.composition===c.id)).length};}),
 cores:Object.keys(cores).map(id=>{const final=ps.filter(p=>closed(p.board,id)),ever=kind==='explorer'?gs.filter(g=>g.turns.some(t=>t.kind===kind&&closed(t.board,id))):null;return {id,final:final.length,winners:final.filter(p=>p.rank===1).length,ever:ever?.length??null};})};});
 return {games:n,interventions:sum(gs,g=>g.interventions.length),turns:sum(gs,g=>g.turns.length),combatsWithoutGhost:sum(gs,g=>g.fights.length/2),alerts:sum(gs,g=>g.issues.length),stats:rows,placementGain:basic.strong.placement-basic.explorer.placement,placementGainCI:ci('gain'),winGain:basic.explorer.wins/basic.explorer.entries-basic.strong.wins/basic.strong.entries,winGainCI:ci('winGain')};
}
const interventions=assisted.flatMap(g=>g.interventions.map(i=>({...i,rank:g.players.find(p=>p.kind==='explorer').rank})));assert.equal(interventions.length,lock.interventions);
fs.writeFileSync('docs/reports/explorador-intervencoes.json',JSON.stringify({description:'Uma decisão explícita por partida revisada; demais ações por scripts. Seis eliminações anteriores à revisão permanecem nas 200.',interventions},null,2)+'\n');
const data={schema:1,date:'2026-12-01',name:'Explorador v1',roster:{explorer:1,strong:4,weak:3},lock,sources:{...lock.sources,'balance/arquiteto/cores.json':sha('balance/arquiteto/cores.json'),'balance/explorador/report.cjs':sha('balance/explorador/report.cjs')},raw:{file:testFile,sha256:sha(testFile)},bootstrap:{unit:'lobby completo, preservando os oito participantes',resamples:2000,seed:431080},cores,phases:{assisted:summarize(assisted),autonomous:summarize(autonomous)},batches:dev.map((d,i)=>({batch:i+1,revision:d.config.revision,seed:d.seed,reviewRound:d.games[0].reviewRound,interventions:sum(d.games,g=>g.interventions.length),...stats(d.games).explorer})),games:all.map(g=>({seed:g.seed,seat:g.seat,stage:g.seed<12100001?'assisted':'autonomous',players:g.players})),interventionsSha256:sha('docs/reports/explorador-intervencoes.json')};
for(const [phase,gs]of Object.entries({assisted,autonomous}))for(const s of data.phases[phase].stats){
 if(!s.wins||s.wins===s.entries)s.winCI=null;
 s.finalClosed=gs.flatMap(g=>g.players).filter(p=>p.kind===s.kind&&Object.keys(cores).some(k=>closed(p.board,k))).length;
 s.everClosed=s.kind==='explorer'?gs.filter(g=>g.turns.some(t=>t.kind==='explorer'&&Object.keys(cores).some(k=>closed(t.board,k)))).length:null;
}
data.sources['balance/explorador/dashboard.tpl']=sha('balance/explorador/dashboard.tpl');
fs.writeFileSync('docs/reports/explorador.json',JSON.stringify(data,null,2)+'\n');
const template=fs.readFileSync('balance/explorador/dashboard.tpl','utf8');fs.writeFileSync('docs/reports/explorador.html',template.replace('/*__DATA__*/',JSON.stringify(data).replaceAll('<','\\u003c')));
console.log(JSON.stringify({assisted:data.phases.assisted,autonomous:data.phases.autonomous},(k,v)=>['compositions','cores'].includes(k)?undefined:v,2));
