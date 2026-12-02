'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {compile}=require('../../simulador/app/trace.cjs');
const {writer,clone,atomic}=require('../../simulador/app/io.cjs');
const config=require('./config.cjs');
const total=board=>board.reduce((n,u)=>n+u.attack+u.health,0);
const owns=(p,ids)=>ids.every(id=>p.board.some(u=>u.cardId===id));
function guarded(source){
 const autoTarget='const target=targetUid?playTargets(p,u).find(v=>v.uid===targetUid):bestPlayTarget(p,u);';
 assert.ok(source.includes(autoTarget));
 source=source.replace(autoTarget,'const target=targetUid?playTargets(p,u).find(v=>v.uid===targetUid):null;');
 const names=['botRecruit','botChooseDiscovery','botPosition','bestPlayTarget','botEvaluate','scoreUnit'];
 for(const name of names){
  const needle='function '+name+'(';
  const at=source.indexOf(needle);assert.ok(at>=0,'Função ausente: '+name);
  const brace=source.indexOf('{',at);
  source=source.slice(0,brace+1)+"throw new Error('BOT_PROIBIDO: "+name+"');"+source.slice(brace+1);
 }
 return source;
}
function controller(E,state,p,definition,scenario,emit){
 const ledger=p.labLedger, round=state.round;
 function action(op,args,fn){
  const before=clone(p),rngBefore=state.rng,result=fn();
  assert.ok(result?.ok,op+': '+JSON.stringify(result));
  const delta=before.gold-p.gold;
  if(op==='buy')ledger.purchases+=delta;
  if(op==='upgrade')ledger.upgrades+=delta;
  if(op==='refresh')ledger.refreshes+=delta;
  if(op==='sell'||op==='sellHand')ledger.sales-=delta;
  emit({type:'action',round,player:p.id,op,args,before,after:p,rngBefore,rngAfter:state.rng,discovery:state.discovery});
  return result;
 }
 function resolve(){
  let guard=0;
  while(state.discovery.length){
   assert.ok(++guard<30);
   // Uma regra pública, independente de valores: sempre a primeira oferta.
   action('discover',[0],()=>E.discover(state,0));
  }
 }
 function spells(){
  resolve();
  for(let guard=0;guard<20;guard++){
   const i=p.hand.findIndex(u=>E.isSpell(u));if(i<0||!p.board.length)break;
   const target=definition.targets.map(id=>p.board.find(u=>u.cardId===id)).find(Boolean)||p.board[0];
   action('play',[i,p.board.length,target.uid],()=>E.play(state,i,p.board.length,target.uid));
  }
 }
 function sellId(id){
  const i=p.board.findIndex(u=>u.cardId===id);
  if(i>=0)action('sell',[i],()=>E.sell(state,i));
 }
 function order(){
  const ids=p.board.slice().sort((a,b)=>definition.order.indexOf(a.cardId)-definition.order.indexOf(b.cardId)).map(u=>u.uid);
  for(let i=0;i<ids.length;i++){const from=p.board.findIndex(u=>u.uid===ids[i]);if(from!==i)action('reorder',[from,i],()=>E.reorder(state,from,i));}
 }
 function playCard(id){
  resolve();let i=p.hand.findIndex(u=>u.cardId===id);assert.ok(i>=0,id+' ausente da mão');
  const u=p.hand[i],options=E.playTargets(p,u);
  const target=definition.targets.map(wanted=>options.find(v=>v.cardId===wanted)).find(Boolean)||options[0];
  // Inclusão à esquerda de Lobo Ancestral permite que Husky alcance Dingo.
  let slot=p.board.length;
  if(id==='husky'&&p.board.some(v=>v.cardId==='dingo'))slot=p.board.findIndex(v=>v.cardId==='dingo')+1;
  action('play',[i,slot,target?.uid],()=>E.play(state,i,slot,target?.uid));
  resolve();spells();order();
 }
 resolve();spells();
 // Recursos animais gerados são vendidos pela regra fixa; não são descartados.
 for(let i=p.hand.length-1;i>=0;i--)if(!E.isSpell(p.hand[i]))action('sellHand',[i],()=>E.sellHand(state,i));
 const desiredLevel=1+config.upgradeRounds.filter(r=>r<=round).length;
 while(p.level<desiredLevel&&p.gold>=p.upgradeCost)action('upgrade',[],()=>E.upgrade(state));
 const next=definition.steps[p.labStep];
 const canBuy=next&&next[0]<=round&&E.getCard(next[1]).tier<=p.level;
 const canCycle=p.labStep===definition.steps.length&&round>=definition.cycleFrom;
 let paid=false;
 if((canBuy||canCycle)&&p.gold>=3+(round>=3?scenario.refreshes:0)){
  for(let n=0;n<(round>=3?scenario.refreshes:0);n++)action('refresh',[],()=>E.refresh(state));
  paid=true;
 }
 if(paid){
  const before=clone(p.shop);
  const wanted=definition.steps.slice(p.labStep).filter(([r,id])=>r<=round&&E.getCard(id).tier<=p.level).map(x=>x[1]);
  if(canCycle)wanted.push(definition.cycle,definition.cycle);
  const size=[0,3,4,4,5,5,6][p.level];
  const ids=wanted.slice(0,size);while(ids.length<size)ids.push('gatinho');
  p.shop=ids.map(id=>E.createUnit(id,'u'+(++state.uid)));
  emit({type:'controlled-shop',round,player:p.id,before,after:p.shop,level:p.level,uid:state.uid,rng:state.rng,refreshes:scenario.refreshes});
  while(p.labStep<definition.steps.length){
   const [r,id,replace]=definition.steps[p.labStep];
   if(r>round||E.getCard(id).tier>p.level)break;
   const offer=p.shop.findIndex(u=>u.cardId===id);if(offer<0||p.gold<3)break;
   if(replace)sellId(replace);
   assert.ok(p.board.length<7,'Roteiro tentou colocar uma oitava carta');
   action('buy',[offer],()=>E.buy(state,offer));playCard(id);p.labStep++;
  }
  if(canCycle){
   for(let n=0;n<config.cyclesPerRound;n++){
    const offer=p.shop.findIndex(u=>u.cardId===definition.cycle);
    if(offer<0||p.gold<3)break;
    sellId(definition.cycle);
    if(p.board.length>=7)sellId(definition.cycleReplace);
    assert.ok(p.board.length<7);
    action('buy',[offer],()=>E.buy(state,offer));playCard(definition.cycle);
   }
  }
 }
 spells();order();
}
async function play({source,seed,scenarioId,index=0,directory,instrument=true,onRound=()=>{},audit=()=>({issues:[]})}){
 const scenario=config.scenarios.find(x=>x.id===scenarioId);assert.ok(scenario);
 fs.mkdirSync(directory,{recursive:true});
 const log=writer(path.join(directory,'eventos.jsonl.gz')),emit=e=>log.emit(e);
 const E=compile(guarded(source),emit,instrument),issues=[];let state;
 try{
  state=E.createGame({seed,rules:config.rules});
  state.externalPlayers=state.players.map(p=>p.id);
  state.players.forEach((p,i)=>{
   p.labComposition=config.compositions[(i+index%8)%4].id;
   p.labStep=0;p.labLedger={purchases:0,upgrades:0,refreshes:0,sales:0};
   p.name=p.labComposition+' '+(i+1);delete p.strategy;delete p.botPolicy;delete p.botDifficulty;
  });
  E.labBind(state);
  emit({type:'manifest',schema:1,kind:'controlled-lobby',seed,index,scenario,config});
  emit({type:'initial',state});
  while(state.phase!=='finished'){
   emit({type:'round-start',round:state.round,state});
   for(const p of state.players.filter(p=>!p.dead)){
    emit({type:'recruit-start',round:state.round,player:p.id,state});
    E.withRecruitPlayer(state,p.id,()=>controller(E,state,p,config.compositions.find(c=>c.id===p.labComposition),scenario,emit));
    const def=config.compositions.find(c=>c.id===p.labComposition);
    if(!p.labCore&&owns(p,def.core))p.labCore={round:state.round,hp:p.hp,ledger:clone(p.labLedger),board:clone(p.board)};
    if(!p.labStrong&&owns(p,def.strong))p.labStrong={round:state.round,hp:p.hp,ledger:clone(p.labLedger)};
    emit({type:'recruit-end',round:state.round,player:p.id,state});
   }
   const valid=E.validateState(state,{spectator:true});assert.ok(valid.ok,valid.message);
   emit({type:'before-combats',round:state.round,state});
   assert.ok(E.endTurn(state,{recruit:false,spectator:true,record:true,onCombat:info=>{
    issues.push(...audit(info.combat).issues.map(x=>({...x,round:state.round})));
    emit({type:'combat',seed:state.rng,...info});
   }}).ok);
   emit({type:'after-combats',round:state.round,state});
   assert.ok(E.validateState(state,{spectator:true}).ok);
   assert.ok(E.nextRound(state,{spectator:true}).ok);
   emit({type:'round-complete',state});log.flush();onRound(state.round);
   await new Promise(resolve=>setImmediate(resolve));
  }
  assert.deepEqual(Array.from(state.players,p=>p.rank).sort((a,b)=>a-b),[1,2,3,4,5,6,7,8]);
  const result={schema:1,seed,index,scenario:scenarioId,rounds:state.round,tiebreak:!!state.tiebreak,issues,players:state.players.map(p=>({id:p.id,composition:p.labComposition,rank:p.rank,hp:p.hp,core:p.labCore||null,strong:p.labStrong||null,ledger:p.labLedger,board:p.board}))};
  emit({type:'complete',result,state});result.archive=log.close();atomic(path.join(directory,'resultado.json'),result);return result;
 }catch(error){emit({type:'interrupted',error:error.stack,state});log.close();throw error;}
}
module.exports={play,guarded,controller,total,owns};
