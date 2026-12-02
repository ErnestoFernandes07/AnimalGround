'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{compile}=require('./trace.cjs'),{clone,writer,atomic}=require('./io.cjs');
async function play({runtime,config,index,directory,record=true,instrument=true,onRound=()=>{}}){
 fs.mkdirSync(directory,{recursive:true});const log=record?writer(path.join(directory,'eventos.jsonl.gz')):{emit(){},flush(){},close(){return null;}},seed=config.seed+index,rotation=config.rotation?index%8:0;
 const controllers={},policies=[...new Set(config.bots)];let state;
 const emit=e=>log.emit({...e,engine:'rules'});
 for(const id of policies)controllers[id]=compile(fs.readFileSync(path.join(runtime,'policy-'+id+'.cjs'),'utf8'),e=>log.emit({...e,engine:id}),instrument);
 let base=fs.readFileSync(path.join(runtime,'rules.cjs'),'utf8');
 // Route generated discoveries during shared end-of-turn/turn-rewards to each policy.
 base=base.replace('choices[botChooseDiscovery(state,p,choices)]','choices[labDispatch(state,p,choices)]');
 const pos=base.lastIndexOf('  return {');
 const bridgeSource=base.slice(0,pos)+'  let LAB_BRIDGE; function labDispatch(s,p,choices){return LAB_BRIDGE(p.labBot,s,p,choices);} function labBridge(fn){LAB_BRIDGE=fn;}\n'+base.slice(pos).replace('return {','return {labBridge,');
 const rules=compile(bridgeSource,emit,instrument);rules.labBridge((id,s,p,choices)=>controllers[id].botChooseDiscovery(s,p,choices));
 const audit=require(path.join(runtime,'audit.cjs')).audit,issues=[];
 try{
 state=rules.createGame({seed,difficulty:config.difficulty,rules:{maxBoard:config.board,recruitSeconds:0}});state.players.forEach((p,i)=>{p.labBot=config.bots[(i+rotation)%8];p.botPolicy=p.labBot==='tradicional-280'?'legacy':'search';p.name=p.labBot+' '+(i+1);});rules.labBind(state);Object.values(controllers).forEach(c=>c.labBind(state));
 log.emit({type:'manifest',schema:1,index,seed,rotation,config});log.emit({type:'initial',state});
 while(state.phase!=='finished'){
  assert.ok(state.round<=35);log.emit({type:'round-start',round:state.round,state});
  const h=rules.getHuman(state);while(state.discovery.length){const C=controllers[h.labBot],options=clone(state.discovery),choice=h.botPolicy==='legacy'?state.discovery.map((u,i)=>({i,v:C.scoreUnit(h,u)})).sort((a,b)=>b.v-a.v)[0].i:C.botChooseDiscovery(state,h,state.discovery);assert.ok(rules.discover(state,choice).ok);log.emit({type:'human-discovery',round:state.round,player:h.id,options,choice,state});}
  for(const p of state.players.filter(p=>!p.dead)){log.emit({type:'recruit-start',round:state.round,player:p.id,state});const human=state.humanId;state.humanId='__observer__';try{controllers[p.labBot].botRecruit(state,p);}finally{state.humanId=human;}log.emit({type:'recruit-end',round:state.round,player:p.id,state});if(p.botReport?.steps>90)issues.push({code:'RECRUIT_LIMIT',round:state.round,player:p.id});}
  assert.ok(rules.validateState(state,{spectator:true}).ok);log.emit({type:'before-combats',round:state.round,state});
  assert.ok(rules.endTurn(state,{recruit:false,spectator:true,record:true,onCombat:info=>{issues.push(...audit(info.combat).issues.map(i=>({...i,round:state.round,leftId:info.leftId,rightId:info.rightId})));log.emit({type:'combat',round:state.round,seed:state.rng,...info});}}).ok);
  log.emit({type:'after-combats',round:state.round,state});assert.ok(rules.validateState(state,{spectator:true}).ok);assert.ok(rules.nextRound(state,{spectator:true}).ok);log.emit({type:'round-complete',state});log.flush();onRound(state.round);await new Promise(resolve=>setImmediate(resolve));
 }
 assert.deepEqual(Array.from(state.players,p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);const result={index,seed,rotation,rounds:state.round,tiebreak:!!state.tiebreak,issues,players:state.players.map(p=>({id:p.id,bot:p.labBot,rank:p.rank,hp:p.hp,composition:rules.botComposition(p),board:p.board.map(u=>u.cardId)}))};log.emit({type:'complete',result,state});result.archive=log.close();atomic(path.join(directory,'resultado.json'),result);return result;
 }catch(error){log.emit({type:'interrupted',error:error.stack,state});log.close();throw error;}
}
module.exports={play};
