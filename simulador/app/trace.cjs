'use strict';
const vm=require('node:vm'),assert=require('node:assert/strict');
// Hooks observe only the real state/player identity, never hypothetical search copies.
function compile(source,emit=()=>{},enabled=true){
 if(!enabled){const box={module:{exports:{}}};vm.runInNewContext(source,box);box.module.exports.labBind=()=>{};return box.module.exports;}
 source=source.replace(';p.hand.push(choice);checkTriples(state,p);',";if(p.botPolicy==='legacy'&&labReal(state,p))labEmit({type:'choice',round:state.round,player:p.id,choices,index:choices.indexOf(choice)});p.hand.push(choice);checkTriples(state,p);");
 const marker=source.lastIndexOf('  return {');assert.ok(marker>0);
 const functions=['buyFor','playFor','onSale','fillShop','upgradeFor','offerDiscovery','enqueueDiscovery','checkTriples','endEffects','deliverTurnRewards','botRecruit','battlecryOnce','onPlay'];for(const n of ['castTideFor','generateTides'])if(source.includes('function '+n+'('))functions.push(n);for(const n of functions)assert.ok(source.includes('function '+n+'('),n);
 const injection=`
 let labState=null,labCalls=[],labCounter=0;
 function labBind(state){labState=state;}
 function labSnap(s,p){return {player:p,rng:s.rng,uid:s.uid,discovery:s.discovery,rewardQueue:s.rewardQueue,pendingRewards:s.pendingRewards,humanId:s.humanId};}
 function labReal(s,p){return s===labState&&s.players.includes(p);}
 ${functions.map(n=>`{const original=${n};${n}=function(s,p,...args){if(!labReal(s,p))return original(s,p,...args);const call=++labCounter,parent=labCalls.at(-1)||null;labCalls.push(call);labEmit({type:'operation',edge:'before',op:'${n}',call,parent,round:s.round,player:p.id,args,snapshot:labSnap(s,p)});try{const result=original(s,p,...args);labEmit({type:'operation',edge:'after',op:'${n}',call,parent,round:s.round,player:p.id,result,snapshot:labSnap(s,p)});return result;}finally{labCalls.pop();}};}`).join('\n')}
 const originalPosition=botPosition;botPosition=function(ctx,p,...args){if(labReal(ctx.state,p))labEmit({type:'position',edge:'before',round:ctx.state.round,player:p.id,snapshot:labSnap(ctx.state,p)});const result=originalPosition(ctx,p,...args);if(labReal(ctx.state,p))labEmit({type:'position',edge:'after',round:ctx.state.round,player:p.id,snapshot:labSnap(ctx.state,p)});return result;};
 const originalChoice=botChooseDiscovery;botChooseDiscovery=function(s,p,choices){const index=originalChoice(s,p,choices);if(labReal(s,p))labEmit({type:'choice',round:s.round,player:p.id,choices,index});return index;};
 `;
 const patched=source.slice(0,marker)+injection+source.slice(marker).replace('return {','return {labBind,');
 const box={module:{exports:{}},labEmit:emit};vm.runInNewContext(patched,box);return box.module.exports;
}
module.exports={compile};
