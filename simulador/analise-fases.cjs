'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict'),vm=require('node:vm');
const {runGame,aggregate,distribution}=require('./simular.cjs'),M=require('./fases-metricas.cjs'),{root,sha}=require('../scripts/project-files.cjs'),E=M.E;
const clone=x=>JSON.parse(JSON.stringify(x)),point=r=>r.result==='win'?1:r.result==='tie'?.5:0;
function capture(seed,{onRow=()=>{},onSample=()=>{}}={}){
  let starts=new Map();const rows=[];
  const game=runGame(seed,{onRoundStart:info=>{starts=new Map(info.players.map(p=>[p.id,p]));},onCombat:info=>{
    for(const side of [0,1]){
      if(side===1&&info.ghost)continue;
      const p=side?info.right:info.left,enemy=side?info.left:info.right,b=side?info.combat.initialB:info.combat.initialA,op=side?info.combat.initialA:info.combat.initialB,before=starts.get(p.id),score=side?1-point(info.combat):point(info.combat),con=M.concentration(b);
      const row={seed,player:p.id,round:info.round,phase:M.phase(info.round),level:p.level,enemyLevel:enemy.level,score,ghost:info.ghost,opponent:enemy.id,combatSeed:info.combatSeed,units:b.map(u=>[u.cardId,u.attack,u.health,u.golden?1:0,u.uid]),cards:[...new Set(b.map(u=>u.cardId))],hand:[...new Set(p.hand.map(u=>u.cardId))],...con,enemyTotal:M.body(op),enemyTopShare:M.concentration(op).topShare,diversity:E.uniqueFamilies(b).length,familyCounts:Object.fromEntries(E.FAMILIES.map(f=>[f.id,M.count(b,f.id)])),beforeFamily:Object.fromEntries(E.FAMILIES.map(f=>[f.id,M.count(before.board,f.id)])),archetypes:M.archetypes(b),enemyArchetypes:M.archetypes(op),gains:M.retainedGains(before.board.concat(before.hand),p.board.concat(p.hand)),goldCapGain:(p.goldCap||10)-(before.goldCap||10),rewards:(p.turnRewards||[]).length,goldRemaining:p.gold,guardianHpBefore:p.hp+(score===0?info.combat.damage:0)};
      rows.push(row);if(!info.ghost)onSample(row,{seed,round:info.round,level:p.level,enemyLevel:enemy.level,board:b,enemy:op,combatSeed:info.combatSeed,observedScore:score,side});
    }
  }});
  for(const r of rows){r.rank=game.players.find(p=>p.id===r.player).rank;onRow(r);}
  return {game,rows};
}
function reservoir(limit,seed){const random=M.rng(seed),groups=new Map();return {groups,add(key,value){const group=groups.get(key)||{seen:0,items:[]};group.seen++;if(group.items.length<limit)group.items.push(clone(value));else{const i=Math.floor(random()*group.seen);if(i<limit)group.items[i]=clone(value);}groups.set(key,group);}};}
function archetypeTable(rows){return M.PHASES.flatMap(p=>E.STRATEGIES.map(s=>{const present=rows.filter(r=>r.phase===p.id&&r.archetypes.includes(s.id)),live=present.filter(r=>!r.ghost),lower=live.filter(r=>r.total<r.enemyTotal),blocks=new Map();for(const r of live){const b=blocks.get(r.seed)||[0,0];b[0]+=r.score;b[1]++;blocks.set(r.seed,b);}return{phase:p.id,id:s.id,name:s.name,family:s.family,boardTurns:present.length,lobbies:new Set(present.map(r=>r.seed)).size,championTurns:present.filter(r=>r.rank===1).length,combatTurns:live.length,score:M.mean(live.map(r=>r.score)),ci95:M.bootstrapRate([...blocks.values()]),lowerBodyTurns:lower.length,lowerBodyScore:M.mean(lower.map(r=>r.score)),topShare:M.mean(present.map(r=>r.topShare))};}));}
function echoTable(rows){const targets={sagui:r=>r.gains.some(g=>g.reason==='play'),tatu:r=>r.cards.some(id=>E.getCardSkills(id).includes('death')),panda:r=>r.cards.some(id=>E.getCardSkills(id).includes('end')),cervo:r=>r.cards.some(id=>E.getCardSkills(id).includes('start'))};return M.PHASES.flatMap(p=>M.ECHO.map(id=>{const present=rows.filter(r=>r.phase===p.id&&r.cards.includes(id)),usable=present.filter(targets[id]),live=usable.filter(r=>!r.ghost);return{phase:p.id,id,name:E.getCard(id).name,turns:present.length,usableTurns:usable.length,usableScore:M.mean(live.map(r=>r.score)),withoutTargets:present.length-usable.length,retainedGain:M.mean(usable.map(r=>r.gains.reduce((n,g)=>n+g.value,0)))};}));}
function matchupTable(rows){const map=new Map();for(const r of rows.filter(r=>r.phase==='late'&&!r.ghost))for(const a of r.archetypes)for(const b of r.enemyArchetypes){const k=a+'|'+b,v=map.get(k)||{a,b,n:0,score:0,lobbies:new Set()};v.n++;v.score+=r.score;v.lobbies.add(r.seed);map.set(k,v);}return [...map.values()].map(v=>({...v,score:v.score/v.n,lobbies:v.lobbies.size}));}
function counterfactuals(samples,normalSamples,{seeds=8}={}){
  const source=fs.readFileSync(path.join(root,'src/engine.js'),'utf8'),effects=[],normalized=[];let fights=0;
  for(const [key,group]of samples.groups){
    const [phase,id]=key.split('|'),sandbox={module:{exports:{}}};vm.runInNewContext(source,sandbox);const without=sandbox.module.exports,c=without.getCard(id),printed=c.keywords.slice();c.effect=null;
    const scores=[];
    for(const sample of group.items){let full=0,off=0;
      const own=clone(sample.board),op=clone(sample.enemy);own.filter(u=>u.cardId===id).forEach(u=>printed.filter(k=>k!=='allFamilies').forEach(k=>{u[k]=false;}));
      for(let n=0;n<seeds;n++)for(const reverse of [false,true]){
        const seed=(sample.combatSeed+n*7919)>>>0||1,a={board:sample.board,level:sample.level},b={board:sample.enemy,level:sample.enemyLevel},aa={board:own,level:sample.level};
        const base=point(E.simulateCombat(reverse?b:a,reverse?a:b,seed,{record:false})),variant=point(without.simulateCombat(reverse?b:aa,reverse?aa:b,seed,{record:false}));full+=reverse?1-base:base;off+=reverse?1-variant:variant;fights+=2;
      }scores.push({lobby:sample.seed,full:full/(seeds*2),without:off/(seeds*2),delta:(full-off)/(seeds*2)});
    }
    const blocks=new Map();for(const r of scores){const b=blocks.get(r.lobby)||[0,0];b[0]+=r.delta;b[1]++;blocks.set(r.lobby,b);}
    effects.push({phase,id,name:E.getCard(id).name,population:group.seen,snapshots:scores.length,lobbies:blocks.size,seedsPerSide:seeds,full:M.mean(scores.map(s=>s.full)),without:M.mean(scores.map(s=>s.without)),delta:M.mean(scores.map(s=>s.delta)),ci95:M.bootstrapRate([...blocks.values()])});
  }
  for(const [phase,group]of normalSamples.groups){const scores=[];
    for(const sample of group.items){const board=clone(sample.board),largest=board.slice().sort((a,b)=>b.attack+b.health-a.attack-a.health)[0],others=board.filter(u=>u!==largest),a=Math.min(largest.attack,Math.round(M.median(others.map(u=>u.attack)))),h=Math.min(largest.health,Math.max(1,Math.round(M.median(others.map(u=>u.health)))));largest.attack=a;largest.health=h;delete largest.buffHistory;let full=0,off=0;
      for(let n=0;n<seeds;n++)for(const reverse of [false,true]){const seed=(sample.combatSeed+n*7919)>>>0||1,A={board:sample.board,level:sample.level},B={board:sample.enemy,level:sample.enemyLevel},N={board,level:sample.level};const baseline=point(E.simulateCombat(reverse?B:A,reverse?A:B,seed,{record:false})),normal=point(E.simulateCombat(reverse?B:N,reverse?N:B,seed,{record:false}));full+=reverse?1-baseline:baseline;off+=reverse?1-normal:normal;fights+=2;}
      scores.push({lobby:sample.seed,card:largest.cardId,full:full/(seeds*2),normal:off/(seeds*2),delta:(full-off)/(seeds*2)});
    }const blocks=new Map();for(const r of scores){const b=blocks.get(r.lobby)||[0,0];b[0]+=r.delta;b[1]++;blocks.set(r.lobby,b);}normalized.push({phase,population:group.seen,snapshots:scores.length,lobbies:blocks.size,full:M.mean(scores.map(s=>s.full)),normal:M.mean(scores.map(s=>s.normal)),delta:M.mean(scores.map(s=>s.delta)),ci95:M.bootstrapRate([...blocks.values()])});
  }return{fights,effects,normalized};
}
async function main(){
  const args=process.argv.slice(2),opt=(name,def)=>{const i=args.indexOf('--'+name);return i<0?def:args[i+1];},n=Number(opt('games',1400)),seed=Number(opt('seed',2800001)),limit=Number(opt('samples',32)),cfSeeds=Number(opt('combat-seeds',8));assert.ok(Number.isInteger(n)&&n>0&&n<=10000);assert.ok(Number.isInteger(seed)&&seed>0&&seed+n<4294967296);assert.ok(Number.isInteger(limit)&&limit>=1&&Number.isInteger(cfSeeds)&&cfSeeds>=1);
  const out=path.resolve(root,opt('out',`simulador/execucoes/fases-${sha('src/engine.js').slice(0,8)}-${seed}-${n}`));fs.mkdirSync(out,{recursive:true});const rows=[],games=new Map(),samples=reservoir(limit,88111),normalSamples=reservoir(limit*3,99431),beforeCards=JSON.stringify(E.CARDS),engineSha=sha('src/engine.js'),policy=JSON.stringify(E.STRATEGIES);
  const supports=E.CARDS.filter(c=>!c.token&&E.getCardSkills(c).some(k=>['death','start','allyDeath','summon','echoDeath','echoStart','shield','taunt','poisonous','windfury','reborn','cleave'].includes(k))).map(c=>c.id);
  const stream=fs.createWriteStream(path.join(out,'rodadas.jsonl.gz')),gzip=zlib.createGzip();gzip.pipe(stream);const completed=new Promise((resolve,reject)=>{stream.on('finish',resolve);stream.on('error',reject);gzip.on('error',reject);});
  for(let i=0;i<n;i++){
    const captured=capture(seed+i,{onRow:r=>rows.push(r),onSample:(r,sample)=>{for(const id of r.cards)if(supports.includes(id)&&!sample.enemy.some(u=>u.cardId===id))samples.add(r.phase+'|'+id,sample);if(r.topShare>=.4&&r.units.length>=3)normalSamples.add(r.phase,sample);}});const game=captured.game;games.set(seed+i,game);
    if(!gzip.write(JSON.stringify({seed:game.seed,champion:game.champion.id,players:game.players.map(p=>({id:p.id,rank:p.rank})),rows:captured.rows})+'\n'))await new Promise(resolve=>gzip.once('drain',resolve));
    if((i+1)%50===0||i===n-1)console.log(`${i+1}/${n} lobbies; ${rows.length} observações de jogador/rodada.`);
  }gzip.end();await completed;
  fs.copyFileSync(path.join(root,'src/engine.js'),path.join(out,'motor-executado.js'));
  fs.writeFileSync(path.join(out,'amostras-contrafactuais.json'),JSON.stringify({effects:[...samples.groups],normal:[...normalSamples.groups]}));
  console.log('Calculando frequências por turno, núcleos, pivôs e intervalos por lobby.');
  const cards=M.cardTable(rows,games),phases=M.phaseSummary(rows),archetypes=archetypeTable(rows),keys=M.keyTransitions(rows,games),echoes=echoTable(rows),matchups=matchupTable(rows);
  console.log(`Avaliando ${samples.groups.size} grupos carta/fase em combates pareados.`);
  const cf=counterfactuals(samples,normalSamples,{seeds:cfSeeds});assert.equal(JSON.stringify(E.CARDS),beforeCards);assert.equal(JSON.stringify(E.STRATEGIES),policy);assert.equal(sha('src/engine.js'),engineSha);
  const reference=path.resolve(root,opt('reference','simulador/resultados/dados.json')),prior=JSON.parse(fs.readFileSync(reference,'utf8')),oldTop=prior.games.map(g=>({...M.concentration(g.champion.board),dominant:g.champion.dominant}));
  fs.copyFileSync(reference,path.join(out,'referencia-historica.json'));
  const finalTop=[...games.values()].map(g=>M.concentration(g.champion.board)),lobbySummary=aggregate([...games.values()]);
  const concentrationByCard=E.CARDS.filter(c=>!c.token).map(c=>{const top=rows.filter(r=>r.topId===c.id),winning=top.filter(r=>r.rank===1);return{id:c.id,name:c.name,largestTurns:top.length,championLargestTurns:winning.length,meanShare:M.mean(top.map(r=>r.topShare)),overHalf:top.filter(r=>r.topShare>.5).length};}).filter(c=>c.largestTurns);
  const report={schema:1,kind:'phase-analysis',date:new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),engineSha256:engineSha,cardsSha256:require('crypto').createHash('sha256').update(beforeCards).digest('hex'),strategiesSha256:require('crypto').createHash('sha256').update(policy).digest('hex'),sources:Object.fromEntries(['simulador/simular.cjs','simulador/analise-fases.cjs','simulador/fases-metricas.cjs'].map(p=>[p,sha(p)])),parameters:{games:n,rules:{maxBoard:7,recruitSeconds:0},seedStart:seed,phaseBoundaries:M.PHASES,cfSnapshotsPerCardPhase:limit,cfSeedsPerSide:cfSeeds,bootstrapLobbies:300},counts:{games:n,playerTurns:rows.length,combats:[...games.values()].reduce((a,g)=>a+g.combats,0),rounds:[...games.values()].reduce((a,g)=>a+g.rounds,0),tiebreaks:[...games.values()].filter(g=>g.tiebreak).length,counterfactualCombats:cf.fights,alerts:[...games.values()].reduce((n,g)=>n+g.issues.length,0)},strategyOutcomes:lobbySummary.strategies,champions:{total:lobbySummary.championStats.total,withoutTop:distribution(finalTop.map(r=>r.withoutTop)),topShare:distribution(finalTop.map(r=>r.topShare)),dragonLargest:finalTop.filter(r=>E.getCard(r.topId).family==='dragoes').length,dragonOverHalf:finalTop.filter(r=>E.getCard(r.topId).family==='dragoes'&&r.topShare>.5).length,dominance:lobbySummary.dominance},historicalCheck:{sourceSha256:sha(path.relative(root,reference)),engineSha256:prior.engineSha256,games:prior.games.length,dragonLargest:oldTop.filter(x=>E.getCard(x.topId).family==='dragoes').length,dragonOverHalf:oldTop.filter(x=>E.getCard(x.topId).family==='dragoes'&&x.topShare>.5).length,nonDragonWithDragonOverHalf:oldTop.filter(x=>E.getCard(x.topId).family==='dragoes'&&x.topShare>.5&&x.dominant!=='dragoes').length},phases,cards,archetypes,keys,echoes,matchups,concentrationByCard,counterfactuals:cf,examples:rows.filter(r=>r.phase==='late'&&!r.ghost&&r.score===1&&r.total<r.enemyTotal*.6).slice(0,16),raw:{file:path.relative(root,path.join(out,'rodadas.jsonl.gz')).replaceAll('\\','/'),sha256:sha(path.relative(root,path.join(out,'rodadas.jsonl.gz')))}};
  fs.writeFileSync(path.join(out,'fases.json'),JSON.stringify(report,null,2)+'\n');
  if(args.includes('--publish'))fs.copyFileSync(path.join(out,'fases.json'),path.join(root,'simulador/resultados/fases.json'));
  console.log(JSON.stringify({out,...report.counts}));
}
module.exports={capture,reservoir,archetypeTable,echoTable,matchupTable,counterfactuals};if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
