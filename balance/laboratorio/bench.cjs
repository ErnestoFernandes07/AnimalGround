'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compile}=require('../../simulador/app/trace.cjs');
const {writer,clone,atomic}=require('../../simulador/app/io.cjs');
const config=require('./config.cjs');
const {guarded,controller,total,owns}=require('./runner.cjs');
const net=l=>l.purchases+l.upgrades+l.refreshes-l.sales;
async function bench({source,directory,seed,scenarioId,samples=32,audit=()=>({issues:[]})}){
 fs.mkdirSync(directory,{recursive:true});
 const log=writer(path.join(directory,'preparo.jsonl.gz')),emit=e=>log.emit(e);
 const E=compile(guarded(source),emit),scenario=config.scenarios.find(s=>s.id===scenarioId);
 const state=E.createGame({seed,rules:config.rules}),rows=[],previous=new Map();
 state.externalPlayers=state.players.map(p=>p.id);
 state.players.forEach((p,i)=>{p.labComposition=config.compositions[i%4].id;p.labStep=0;p.labLedger={purchases:0,upgrades:0,refreshes:0,sales:0};delete p.strategy;delete p.botDifficulty;});
 E.labBind(state);
 emit({type:'manifest',schema:1,kind:'preparation-without-combat',seed,scenario,config,rounds:16});
 emit({type:'initial',state});
 try{
  for(let round=1;round<=16;round++){
   emit({type:'round-start',round,state});
   for(const p of state.players){
    const definition=config.compositions.find(c=>c.id===p.labComposition);
    E.withRecruitPlayer(state,p.id,()=>controller(E,state,p,definition,scenario,emit));
    if(!p.labCore&&owns(p,definition.core))p.labCore={round,ledger:clone(p.labLedger)};
    if(!p.labStrong&&owns(p,definition.strong))p.labStrong={round,ledger:clone(p.labLedger)};
   }
   for(const p of state.players)E.endEffects(state,p);
   assert.ok(E.validateState(state,{spectator:true}).ok);
   for(const p of state.players.slice(0,4)){
    const old=previous.get(p.id)||[],oldById=new Map(old.map(u=>[u.uid,u]));
    const retainedGain=p.board.reduce((sum,u)=>{const v=oldById.get(u.uid);return sum+(v?Math.max(0,u.attack-v.attack)+Math.max(0,u.health-v.health):0);},0);
    rows.push({round,composition:p.labComposition,level:p.level,attributes:total(p.board),retainedGain,gold:p.gold,ledger:clone(p.labLedger),net:net(p.labLedger),tide:clone(p.tide),core:clone(p.labCore||null),strong:clone(p.labStrong||null),board:clone(p.board),hand:clone(p.hand)});
    previous.set(p.id,clone(p.board));
   }
   emit({type:'prepared',round,state});
   if(round<16){
    emit({type:'no-combat-transition',round,reason:'Projeção de recrutamento: não produz dano nem recompensas de combate.',state});
    state.phase='combat';assert.ok(E.nextRound(state,{spectator:true}).ok);
    emit({type:'round-complete',state});log.flush();
   }
  }
  emit({type:'complete',kind:'preparation-without-combat',rows,state});
 }catch(e){emit({type:'interrupted',error:e.stack,state});log.close();throw e;}
 const preparationArchive=log.close();
 const fights=writer(path.join(directory,'confrontos.jsonl.gz')),matchups=[],issues=[];
 fights.emit({type:'manifest',schema:1,kind:'isolated-combats',seed,samples,rounds:[5,9,13,16],preparationArchive});
 for(const round of [5,9,13,16])for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){
  const ca=config.compositions[a],cb=config.compositions[b];
  const rowA=rows.find(r=>r.round===round&&r.composition===ca.id),rowB=rows.find(r=>r.round===round&&r.composition===cb.id);
  const block={round,a:ca.id,b:cb.id,scores:[],wins:0,ties:0,losses:0};
  for(let sample=0;sample<samples;sample++){
   const combatSeed=seed+round*10000+a*1000+b*100+sample;
   let score=0;
   for(const reverse of [false,true]){
    const left=reverse?rowB:rowA,right=reverse?rowA:rowB;
    const combat=E.simulateCombat({id:left.composition,board:left.board,level:left.level},{id:right.composition,board:right.board,level:right.level},combatSeed,{record:true,maxBoard:7});
    const resolved=combat.result==='tie'?0.5:((combat.result==='win')!==reverse?1:0);
    score+=resolved;if(resolved===1)block.wins++;else if(resolved===0)block.losses++;else block.ties++;
    issues.push(...audit(combat).issues.map(issue=>({...issue,round,a:ca.id,b:cb.id,combatSeed})));
    fights.emit({type:'combat',round,a:ca.id,b:cb.id,seed:combatSeed,reverse,score:resolved,combat});
   }
   block.scores.push(score/2);
  }
  matchups.push(block);
  await new Promise(resolve=>setImmediate(resolve));
 }
 fights.emit({type:'complete',matchups,issues});
 const result={schema:1,scenario:scenarioId,seed,samples,rows,matchups,issues,preparationArchive,combatArchive:fights.close()};
 atomic(path.join(directory,'resultado.json'),result);return result;
}
module.exports={bench,net};
