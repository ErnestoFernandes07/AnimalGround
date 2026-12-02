'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const original=fs.readFileSync(require.resolve('../baselines/2.8.0.cjs'),'utf8').replace(/\r\n/g,'\n');
function compile(source,controllers={}){const box={module:{exports:{}},controllers};vm.runInNewContext(source,box);return box.module.exports;}
function build(config={revision:0,samples:8,width:2,growth:1,discoveryCombat:false}){
 let source=original;const replace=(a,b)=>{assert.ok(source.includes(a),a);source=source.replace(a,b);};
 replace('  // Conventional bounded search.',`  const EXPLORER_CONFIG=${JSON.stringify(config)};
  function explorerOptions(state,p){
    const ctx=botContext(state,p),baseline=botValue(p),combat=botCombatValue(ctx,p),options=[];
    for(const [fromHand,cards] of [[true,p.hand],[false,p.shop]])for(const card of cards){
      const plan=botPlanCard(ctx,p,card,fromHand);if(!plan||(!fromHand&&p.gold<3)||(!fromHand&&p.hand.length>=10))continue;
      const quick=plan.quick-baseline,fight=botCombatValue(ctx,plan.player)-combat;
      options.push({id:(fromHand?'hand:':'buy:')+card.uid,card:card.cardId,quick,fight,total:quick+fight,remove:plan.remove&&p.board.find(u=>u.uid===plan.remove)?.cardId,target:plan.target&&plan.player.board.find(u=>u.uid===plan.target)?.cardId,plan});
    }
    const upgrade=botUpgradeValue(state,p,ctx);if(Number.isFinite(upgrade))options.push({id:'upgrade',total:upgrade,quick:upgrade,fight:0});
    if(p.gold>=1||p.freeRefreshes>0)options.push({id:'refresh',total:0,quick:0,fight:0});
    options.sort((a,b)=>b.total-a.total);return options;
  }
  function explorerApply(state,p,id){
    const option=explorerOptions(state,p).find(o=>o.id===id);if(!option)throw Error('Ação assistida inválida: '+id);
    const report={sales:0,buys:0,plays:0,cards:[]};
    if(id==='upgrade')return upgradeFor(state,p).ok;
    if(id==='refresh'){if(p.freeRefreshes>0)p.freeRefreshes--;else p.gold--;p.frozen=false;fillShop(state,p);return true;}
    return botApplyPlan(state,p,option.plan,report);
  }
  // Conventional bounded search.`);
 replace("samples:state.difficulty==='hard'?12:state.difficulty==='easy'?2:8",'samples:EXPLORER_CONFIG.samples');
 replace('g.stats*(.85+botHorizon(p)*.7)','g.stats*(.85+botHorizon(p)*.7)*EXPLORER_CONFIG.growth');
 replace('affordable.slice(0,2).map(plan=>','affordable.slice(0,EXPLORER_CONFIG.width).map(plan=>');
 replace("policy:'search-v2-cards'","policy:'explorador-r'+EXPLORER_CONFIG.revision");
 if(config.discoveryCombat)replace("return choices.map((u,i)=>({i,plan:botPlanCard(ctx,p,u)})).sort((a,b)=>(b.plan?.quick||0)-(a.plan?.quick||0))[0].i;","return choices.map((u,i)=>{const plan=botPlanCard(ctx,p,u);return {i,value:plan?plan.quick+botCombatValue(ctx,plan.player):-Infinity};}).sort((a,b)=>b.value-a.value)[0].i;");
 if(config.contextual){
  replace('if(p.hp<=12&&readiness<.25)return -Infinity;','if(p.hp<=18&&p.level>=4&&readiness<.4)return -Infinity;');
  replace('const upgradeValue=botUpgradeValue(state,p,ctx);','let upgradeValue=botUpgradeValue(state,p,ctx);if(p.hp>=30&&p.board.length>=6&&p.level<5)upgradeValue+=3;');
 }
 if(config.protectCycles){
  replace('samples:EXPLORER_CONFIG.samples','samples:p.hp<=15?Math.max(16,EXPLORER_CONFIG.samples):EXPLORER_CONFIG.samples');
  replace('const value=botEvaluate(ctx,q)+reward+pair+discoveryValue;','const lostCycles=Math.max(0,botGrowth(p).cycles-botGrowth(q).cycles);const protection=p.hp>18&&p.gold>=6?Math.min(8,lostCycles*.5):0;const value=botEvaluate(ctx,q)+reward+pair+discoveryValue-protection;');
 }
 replace('return {DEFAULT_RULES,','return {explorerOptions,explorerApply,EXPLORER_CONFIG,DEFAULT_RULES,');
 return {engine:compile(source),source,config};
}
const strong=compile(original),weak=require('../baselines/2.8.0-tradicional.cjs');
function common(explorer){return compile(original.replace('choices[botChooseDiscovery(state,p,choices)]','choices[controllers[p.experimentKind]?.botChooseDiscovery?.(state,p,choices)??botChooseDiscovery(state,p,choices)]'),{explorer,strong});}
module.exports={build,common,strong,weak};
