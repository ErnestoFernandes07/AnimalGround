'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const E=require('../src/engine.js'),{audit,compact,flags}=require('./auditar.cjs');
const root=path.resolve(__dirname,'..'),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const clone=x=>JSON.parse(JSON.stringify(x));
function summary(board){
  const votes=Object.fromEntries(E.FAMILIES.map(f=>[f.id,0]));let universal=0;
  for(const u of board){if(u.allFamilies)universal++;else votes[E.getCard(u).family]++;}
  const max=Math.max(...Object.values(votes)),leaders=Object.keys(votes).filter(k=>votes[k]===max&&max>0),dominant=leaders.length===1?leaders[0]:'misto';
  const attack=board.reduce((n,u)=>n+u.attack,0),health=board.reduce((n,u)=>n+u.health,0);
  const composition=E.getCompositions(board);
  return {attack,health,total:attack+health,dominant,leaders,votes,universal,composition:composition.primary,compositionTags:composition.tags,diversity:E.uniqueFamilies(board).length,goldens:board.filter(u=>u.golden).length,synergies:E.getSynergies(board).filter(x=>x.active).map(s=>({family:s.family,count:s.count,level:s.level}))};
}
const describe=board=>board.map(u=>`${u.cardId}${u.golden?'*':''}=${u.attack}/${u.health}${flags(u).replace('G','')}`).join(' ');
function runGame(seed,{trace=false,roundFilter,onText=()=>{},onRoundStart,onCombat,rules}={}){
  const state=E.createGame({seed,difficulty:'normal',rules}),human=E.getHuman(state),issues=[],lastFights=new Map(),roundRows=[];let combats=0,events=0,attacks=0,summons=0,audited=0,lastDetail=[];
  state.players.forEach((p,i)=>{const preset=E.STRATEGIES[(seed*8+i)%E.STRATEGIES.length];p.family=preset.family;p.strategy=preset.id;p.name='Bot '+(i+1);});
  onText(`PARTIDA seed=${seed} campo=${E.boardLimit(state)} engine=${sha('src/engine.js')}\nA/B=lados; a1/b1=IDs locais ao combate; *=dourada; T=Provocar S=Escudo R=Renascer P=Peçonha W=Ataque duplo C=Varredura\nE: a1>b2(vida a1,vida b2); ²=segundo golpe; +alvo[origem:atk/vida]; x=morte; N=invocação; S-=escudo perdido.\n`);
  const validate=phase=>{const v=E.validateState(state,{spectator:true});if(!v.ok)throw Error(`seed=${seed} R${state.round} ${phase}: ${v.message}`);};
  while(state.phase!=='finished'){
    assert.ok(state.round<=35);validate('antes de recrutar');
    if(onRoundStart)onRoundStart({round:state.round,players:clone(state.players.filter(p=>!p.dead))});
    if(!human.dead){
      while(state.discovery.length)assert.ok(E.discover(state,E.botChooseDiscovery(state,human,state.discovery)).ok);
      const id=state.humanId;state.humanId='bot-7';try{E.botRecruit(state,human);}finally{state.humanId=id;}
    }
    validate('recrutamento');let roundCombats=0,roundAlerts=0;
    assert.ok(E.endTurn(state,{record:trace,spectator:true,onCombat:info=>{
      combats++;roundCombats++;const c=info.combat;
      if(onCombat)onCombat({...clone(info),combatSeed:state.rng,left:clone(state.players.find(p=>p.id===info.leftId)),right:clone(state.players.find(p=>p.id===info.rightId))});
      lastFights.set(info.leftId,{board:clone(c.finalA),side:'A',result:c.result,info});if(!info.ghost)lastFights.set(info.rightId,{board:clone(c.finalB),side:'B',result:c.result==='win'?'loss':c.result==='loss'?'win':'tie',info});
      // The permanent formation must remain exactly the initial combat body.
      for(const [id,initial]of [[info.leftId,c.initialA],[info.rightId,c.initialB]]){
        const player=state.players.find(p=>p.id===id),body=units=>units.map(u=>({id:u.uid,attack:u.attack,health:u.health,taunt:!!u.taunt,shield:!!u.shield,reborn:!!u.reborn}));
        assert.deepEqual(body(player.board),body(initial),'Buff temporário alterou o recrutamento: '+id);
      }
      if(trace){
        const report=audit(c);audited++;events+=report.events;attacks+=report.attacks;summons+=report.summons;
        const found=report.issues.map(i=>({...i,seed,round:state.round,left:info.leftId,right:info.rightId}));issues.push(...found);roundAlerts+=found.length;
        const detail=[`R${String(state.round).padStart(2,'0')} ${info.leftId} x ${info.rightId}${info.ghost?' [eco]':''}`,...compact(c,report)];lastDetail=detail;
        if(roundFilter===undefined||roundFilter===state.round)onText(detail.join('\n')+'\n');
      }else if(c.attackLimitReached)issues.push({code:'LIMITE_ATAQUES',severity:'revisar',seed,round:state.round,left:info.leftId,right:info.rightId,event:-1,detail:'Limite de 400 turnos.'});
    }}).ok);
    validate('combate');const alive=state.players.filter(p=>!p.dead);roundRows.push({round:state.round,alive:alive.length,combats:roundCombats,alerts:roundAlerts});
    assert.ok(E.nextRound(state,{spectator:true}).ok);validate('próxima rodada');
  }
  const winner=state.players.find(p=>p.rank===1);assert.ok(winner&&!winner.dead,'Campeão ausente');assert.equal(state.players.filter(p=>!p.dead).length,1);assert.deepEqual(state.players.map(p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);
  const finalFight=lastFights.get(winner.id),body=summary(winner.board);
  const champion={id:winner.id,name:winner.name,preferredFamily:winner.family,strategy:winner.strategy,hp:winner.hp,tier:winner.level,goldCap:winner.goldCap||10,board:winner.board.map(u=>({cardId:u.cardId,name:E.getCard(u).name,family:E.getCard(u).family,tier:E.getCard(u).tier,attack:u.attack,health:u.health,golden:u.golden,allFamilies:!!u.allFamilies,keywords:flags(u),buffHistory:u.buffHistory||[]})),...body,lastCombat:{result:finalFight.result,side:finalFight.side,opponent:finalFight.side==='A'?finalFight.info.rightId:finalFight.info.leftId,survivors:finalFight.board.map(u=>({cardId:u.cardId,attack:u.attack,health:u.health,golden:u.golden,keywords:flags(u)})),...summary(finalFight.board)}};
  onText(`CAMPEÃO ${winner.id} comp=${body.composition} nucleos=${body.compositionTags.join(',')} identidadeInicial=${winner.strategy} predominante=${body.dominant} permanentes=${body.attack}+${body.health}=${body.total}\n  ${describe(winner.board)}\nSOBREVIVENTES ${describe(finalFight.board)||'nenhum'}\n`);
  const finalExample=trace?[`SEED ${seed} · último combate do campeão ${winner.id} · lado ${finalFight.side}`,...compact(finalFight.info.combat)]:lastDetail;
  return {seed,rounds:state.round,tiebreak:!!state.tiebreak,champion,players:state.players.map(p=>({id:p.id,family:p.family,strategy:p.strategy,rank:p.rank,...summary(p.board),cards:p.board.map(u=>u.cardId)})),roundRows,issues,combats,audited,events,attacks,summons,finalExample};
}
function distribution(values){const sorted=values.slice().sort((a,b)=>a-b),mean=values.reduce((a,b)=>a+b,0)/values.length,quantile=p=>{const k=(sorted.length-1)*p,i=Math.floor(k);return sorted[i]+(sorted[Math.min(i+1,sorted.length-1)]-sorted[i])*(k-i);};return {n:values.length,mean,median:quantile(.5),p10:quantile(.1),p90:quantile(.9),min:sorted[0],max:sorted.at(-1)};}
function wilson(w,n){if(!n)return[0,0];const z=1.96,p=w/n,d=1+z*z/n,center=(p+z*z/(2*n))/d,margin=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[center-margin,center+margin];}
function aggregate(games){
  const players=games.flatMap(g=>g.players),champions=games.map(g=>g.champion);
  const strategies=E.STRATEGIES.map(s=>{const set=players.filter(p=>p.strategy===s.id),wins=set.filter(p=>p.rank===1).length;return{id:s.id,name:s.name,family:s.family,entries:set.length,wins,winRate:set.length?wins/set.length:0,ci95:wilson(wins,set.length),meanPlacement:set.length?set.reduce((n,p)=>n+p.rank,0)/set.length:null,top4:set.filter(p=>p.rank<=4).length};});
  const dominance=[...E.FAMILIES.map(f=>f.id),'misto'].map(f=>{const group=champions.filter(c=>c.dominant===f);return{family:f,wins:group.length,share:group.length/games.length,body:group.length?distribution(group.map(c=>c.total)):null};});
  const cards=E.CARDS.filter(c=>!c.token).map(c=>{const finals=players.filter(p=>p.cards.includes(c.id)),winners=champions.filter(p=>p.board.some(u=>u.cardId===c.id));return{id:c.id,name:c.name,family:c.family,finalBoards:finals.length,championBoards:winners.length,championShare:winners.length/games.length,conditionalWinRate:finals.length?winners.length/finals.length:0,top4Boards:finals.filter(p=>p.rank<=4).length};});
  return {games:games.length,players:players.length,rounds:games.reduce((n,g)=>n+g.rounds,0),combats:games.reduce((n,g)=>n+g.combats,0),auditedCombats:games.reduce((n,g)=>n+g.audited,0),events:games.reduce((n,g)=>n+g.events,0),attacks:games.reduce((n,g)=>n+g.attacks,0),summons:games.reduce((n,g)=>n+g.summons,0),alerts:games.reduce((n,g)=>n+g.issues.length,0),tiebreaks:games.filter(g=>g.tiebreak).length,championStats:Object.fromEntries(['attack','health','total','diversity','goldens','tier','hp'].map(k=>[k,distribution(champions.map(c=>c[k]))])),strategies,dominance,cards};
}
async function cli(){
  const args=process.argv.slice(2),option=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1];};
  if(args.includes('--help')){console.log('node simulador/simular.cjs --games 140 --seed 2600001 --trace-games all [--round 15] [--out PASTA] [--publish]\nRepetição: mesmos seed, hash do motor e parâmetros. --round filtra só o TXT, não a partida.');return;}
  const maxBoard=Number(option('max-board','7'));assert.ok(Number.isInteger(maxBoard)&&maxBoard>=5&&maxBoard<=10,'--max-board: 5..10');const rules={maxBoard,recruitSeconds:0};
  const count=Number(option('games','140')),seed=Number(option('seed','2600001')),traceArg=option('trace-games',String(Math.min(14,count))),traceCount=traceArg==='all'?count:Number(traceArg),roundArg=option('round',undefined),roundFilter=roundArg===undefined?undefined:Number(roundArg);
  assert.ok(Number.isInteger(count)&&count>=1&&count<=10000,'--games: 1 a 10000');assert.ok(Number.isInteger(seed)&&seed>=1&&seed+count<4294967296,'Seed inválido');assert.ok(Number.isInteger(traceCount)&&traceCount>=0&&traceCount<=count,'--trace-games precisa ser 0..games ou all');if(roundFilter!==undefined)assert.ok(Number.isInteger(roundFilter)&&roundFilter>=1&&roundFilter<=35,'--round: 1..35');
  const engineSha256=sha('src/engine.js'),toolSha256=sha('simulador/simular.cjs'),runId=`${engineSha256.slice(0,8)}-${toolSha256.slice(0,6)}-${seed}-${count}-t${traceCount}-r${roundFilter??'all'}`,out=path.resolve(root,option('out','simulador/execucoes/'+runId));fs.mkdirSync(out,{recursive:true});const games=[];
  for(let i=0;i<count;i++){
    const lines=[],trace=i<traceCount;const game=runGame(seed+i,{trace,roundFilter,rules,onText:line=>lines.push(line)});games.push(game);
    if(trace)fs.writeFileSync(path.join(out,`partida-${seed+i}.txt`),lines.join('\n'));
    if((i+1)%10===0||i===count-1)console.log(`${i+1}/${count} partidas; ${games.reduce((n,g)=>n+g.issues.length,0)} alertas.`);
  }
  const report={schema:1,date:new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),engineSha256,toolSha256:sha('simulador/simular.cjs'),auditorSha256:sha('simulador/auditar.cjs'),parameters:{games:count,rules,seedStart:seed,traceGames:traceCount,roundFilter:roundFilter??null},method:'Oito bots de busca adaptativa. Os 14 rótulos iniciais são distribuídos por rotação, mas já não obrigam compras ou família; não interpretar suas taxas como força de um arquétipo. O lobby continua após a eliminação do observador até restar um campeão, ou desempate em 35 rodadas. Atributos principais são permanentes; sobreviventes são separados. Todas as partidas validam estados; auditoria de eventos somente com trace.',stats:aggregate(games),games:games.map(({finalExample,...g})=>g)};
  const text=[`REINOS DA FAUNA · SIMULAÇÃO · ${report.date}`,`engine=${engineSha256}`,`N=${count} seeds=${seed}..${seed+count-1} rodadas=${report.stats.rounds} combates=${report.stats.combats} auditados=${report.stats.auditedCombats} alertas=${report.stats.alerts} desempates35=${report.stats.tiebreaks}`,`CAMPEÕES: total permanente médio=${report.stats.championStats.total.mean.toFixed(1)} mediana=${report.stats.championStats.total.median} p10/p90=${report.stats.championStats.total.p10.toFixed(1)}/${report.stats.championStats.total.p90.toFixed(1)}`,`PREDOMINÂNCIA: ${report.stats.dominance.map(d=>d.family+'='+d.wins).join(' ')}`,'Não prova ausência de bugs nem equilíbrio humano. Taxas por carta têm viés de seleção.','',...games.map(g=>`seed=${g.seed} R=${g.rounds} campeão=${g.champion.id} comp=${g.champion.composition} nucleos=${g.champion.compositionTags.join(",")} identidadeInicial=${g.champion.strategy} dominante=${g.champion.dominant} A/V=${g.champion.attack}/${g.champion.health} soma=${g.champion.total} douradas=${g.champion.goldens} alertas=${g.issues.length}`),'',...games.flatMap(g=>g.issues.map(i=>`! seed=${g.seed} R${i.round} ${i.left}/${i.right} evento=${i.event} ${i.code} ${i.detail}`))].join('\n')+'\n';
  fs.copyFileSync(path.join(root,'src/engine.js'),path.join(out,'motor-executado.js'));
  fs.writeFileSync(path.join(out,'dados.json'),JSON.stringify(report,null,2)+'\n');fs.writeFileSync(path.join(out,'resumo.txt'),text);fs.writeFileSync(path.join(out,'exemplo-combate.txt'),(games.find(g=>g.finalExample.length)?.finalExample||['Sem trace; use --trace-games all.']).join('\n')+'\n');
  require('./relatorio.cjs')(report,out);
  if(args.includes('--publish')){const published=path.join(__dirname,'resultados');fs.mkdirSync(published,{recursive:true});for(const name of ['dados.json','resumo.txt','exemplo-combate.txt'])fs.copyFileSync(path.join(out,name),path.join(published,name));require('./relatorio.cjs')(report,published);}
  console.log(JSON.stringify({out,games:count,alerts:report.stats.alerts,meanChampionBody:report.stats.championStats.total.mean}));if(report.stats.alerts)process.exitCode=2;
}
module.exports={runGame,summary,aggregate,distribution,wilson};
if(require.main===module)cli().catch(e=>{console.error(e);process.exitCode=1;});
