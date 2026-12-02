'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{build,common,strong,weak}=require('./policy.cjs'),{audit}=require('../../simulador/auditar.cjs'),{sha}=require('../../scripts/project-files.cjs');
const root='outputs/explorador';fs.mkdirSync(root,{recursive:true});
const sources=['balance/explorador/policy.cjs','balance/explorador/session.cjs','balance/baselines/2.8.0.cjs','balance/baselines/2.8.0-tradicional.cjs','simulador/auditar.cjs'];
const defaultConfig={revision:0,samples:8,width:2,growth:1,discoveryCombat:false};
function setup(config){const b=build(config);return {...b,E:common(b.engine),controllers:{explorer:b.engine,strong,weak}};}
function fresh(seed,seat,C){const s=C.E.createGame({seed});s.players.forEach((p,i)=>{const offset=(i-seat+8)%8;p.experimentKind=offset===0?'explorer':offset<=4?'strong':'weak';p.botPolicy=p.experimentKind==='weak'?'legacy':'search';});return {seed,seat,state:s,turns:[],fights:[],issues:[],interventions:[],cursor:0};}
function resume(g,C,{pause=false}={}){
 const s=g.state,E=C.E;
 while(s.phase!=='finished'){
  const h=E.getHuman(s);while(s.discovery.length){const i=h.experimentKind==='weak'?s.discovery.map((u,i)=>({i,v:weak.scoreUnit(h,u)})).sort((a,b)=>b.v-a.v)[0].i:C.controllers[h.experimentKind].botChooseDiscovery(s,h,s.discovery);assert.ok(E.discover(s,i).ok);}
  while(g.cursor<s.players.length){const p=s.players[g.cursor];if(p.dead){g.cursor++;continue;}
   if(p.experimentKind==='explorer'&&s.round===(g.reviewRound||5)&&pause&&!g.interventions.length){
    const opts=C.engine.explorerOptions(s,p).map(({plan,...o})=>o);g.pending={player:p.id,round:s.round,hp:p.hp,level:p.level,gold:p.gold,board:p.board.map(u=>({id:u.cardId,a:u.attack,h:u.health,g:!!u.golden})),options:opts};return g;
   }
   const human=s.humanId;s.humanId='__observer__';try{C.controllers[p.experimentKind].botRecruit(s,p);}finally{s.humanId=human;}
   const r=p.experimentKind==='weak'?{}:p.botReport;g.turns.push({id:p.id,kind:p.experimentKind,round:s.round,hp:p.hp,level:p.level,gold:p.gold,frozen:p.frozen,composition:E.botComposition(p),steps:r.steps||0,combats:r.combats||0,buys:r.buys||0,rolls:r.rolls||0,board:p.experimentKind==='explorer'?p.board.map(u=>u.cardId):undefined});
   if(r.steps>90)g.issues.push({code:'RECRUIT_LIMIT',round:s.round,id:p.id});g.cursor++;
  }
  assert.ok(E.validateState(s,{spectator:true}).ok);assert.ok(E.endTurn(s,{recruit:false,spectator:true,record:true,onCombat:({leftId,rightId,ghost,combat})=>{g.issues.push(...audit(combat).issues);if(!ghost)for(const [id,win]of [[leftId,combat.result],[rightId,combat.result==='win'?'loss':combat.result==='loss'?'win':'tie']]){const p=s.players.find(p=>p.id===id);g.fights.push({kind:p.experimentKind,round:s.round,composition:E.botComposition(p),result:win});}}}).ok);
  assert.ok(E.validateState(s,{spectator:true}).ok);assert.ok(E.nextRound(s,{spectator:true}).ok);g.cursor=0;
 }
 if(s.tiebreak)g.issues.push({code:'ROUND_LIMIT'});
 g.players=s.players.map(p=>({id:p.id,kind:p.experimentKind,rank:p.rank,composition:E.botComposition(p),board:p.board.map(u=>u.cardId)}));assert.equal(new Set(g.players.map(p=>p.rank)).size,8);delete g.state;delete g.pending;return g;
}
function stats(gs){return Object.fromEntries(['explorer','strong','weak'].map(k=>{const ps=gs.flatMap(g=>(g.players||[]).filter(p=>p.kind===k));return [k,{entries:ps.length,wins:ps.filter(p=>p.rank===1).length,top4:ps.filter(p=>p.rank<=4).length,placement:ps.length?ps.reduce((n,p)=>n+p.rank,0)/ps.length:null}];}));}
function save(file,d){fs.writeFileSync(file,JSON.stringify(d));}
function load(file){return JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));}
function manifest(config){fs.mkdirSync(root+'/sources',{recursive:true});const hashes=Object.fromEntries(sources.map(p=>[p,sha(p)]));for(const [p,h]of Object.entries(hashes))if(!fs.existsSync(root+'/sources/'+h+'.cjs'))fs.copyFileSync(p,root+'/sources/'+h+'.cjs');return {config,sources:hashes};}
function verify(d){for(const [p,h]of Object.entries(d.sources))assert.equal(sha(p),h,p);}
function prepare(file,start,count,config,reviewRound=5){assert.ok(!fs.existsSync(file));const C=setup(config),games=[];for(let i=0;i<count;i++){const g=fresh(start+i,(start+i)%8,C);g.reviewRound=reviewRound;games.push(resume(g,C,{pause:true}));}const d={...manifest(config),stage:'assisted',seed:start,count,games};save(file,d);printPending(d);}
function printPending(d){for(const g of d.games)if(g.pending){const p=g.pending;console.log(JSON.stringify({seed:g.seed,hp:p.hp,level:p.level,gold:p.gold,board:p.board.map(u=>u.id+':'+u.a+'/'+u.h+(u.g?'G':'')),options:p.options.slice(0,5).map(o=>({id:o.id,card:o.card,score:+o.total.toFixed(1),combat:+o.fight.toFixed(1),sell:o.remove}))}));}}
function finish(file,decisionsFile){const d=load(file);verify(d);const C=setup(d.config),decisions=load(decisionsFile);for(const g of d.games){if(!g.pending)continue;const choice=decisions.find(v=>v.seed===g.seed);assert.ok(choice&&choice.reason,'Escolha e justificativa necessárias');const p=g.state.players.find(p=>p.id===g.pending.player),human=g.state.humanId;g.state.humanId='__observer__';try{assert.ok(C.engine.explorerApply(g.state,p,choice.action));}finally{g.state.humanId=human;}g.interventions.push({round:g.pending.round,...choice,observation:g.pending});delete g.pending;resume(g,C);console.log(JSON.stringify({seed:g.seed,rank:g.players.find(p=>p.kind==='explorer').rank}));save(file,d);}
 d.stats=stats(d.games);save(file,d);console.log(JSON.stringify(d.stats));}
function freeze(file,config){
 assert.ok(!fs.existsSync(file));const development=[],seen=new Set();let interventions=0;
 for(let i=1;i<=10;i++){const f=root+'/dev'+String(i).padStart(2,'0')+'.json',d=load(f);assert.equal(d.games.length,20);
  for(const [p,h]of Object.entries(d.sources))assert.equal(sha(root+'/sources/'+h+'.cjs'),h,p);
  for(const g of d.games){assert.ok(g.players&&!g.state&&!g.pending);assert.deepEqual(g.issues,[]);assert.ok(!seen.has(g.seed)&&g.seed>=12000001&&g.seed<=12000200);seen.add(g.seed);interventions+=g.interventions.length;}
  development.push({file:f,sha256:sha(f),revision:d.config.revision,stats:stats(d.games)});
 }
 assert.equal(seen.size,200);save(file,{...manifest(config),frozenAt:new Date().toISOString(),developmentGames:seen.size,interventions,development,heldout:{seed:12100001,count:300},sourceSha:require('node:crypto').createHash('sha256').update(build(config).source).digest('hex')});fs.writeFileSync(file.replace(/\.json$/,'.cjs'),build(config).source);
}
function evaluate(file,freezeFile){const lock=load(freezeFile);verify(lock);const C=setup(lock.config);assert.equal(require('node:crypto').createHash('sha256').update(C.source).digest('hex'),lock.sourceSha);assert.ok(!fs.existsSync(file));const d={...lock,stage:'autonomous',games:[]};save(file,d);for(let i=0;i<lock.heldout.count;i++){d.games.push(resume(fresh(lock.heldout.seed+i,i%8,C),C));if((i+1)%10===0){save(file,d);console.log(JSON.stringify({games:i+1,stats:stats(d.games)}));}}verify(lock);d.stats=stats(d.games);save(file,d);}
module.exports={setup,fresh,resume,stats,load};
if(require.main===module){const [cmd,file,...args]=process.argv.slice(2);if(cmd==='prepare')prepare(file,+args[0],+args[1],args[2]?load(args[2]):defaultConfig,+(args[3]||5));else if(cmd==='finish')finish(file,args[0]);else if(cmd==='freeze')freeze(file,load(args[0]));else if(cmd==='evaluate')evaluate(file,args[0]);else if(cmd==='pending')printPending(load(file));else throw Error('Comando inválido');}
