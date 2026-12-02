'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function build(base,configuration){
 const config=configuration||JSON.parse(fs.readFileSync(path.join(__dirname,'config.json')));
 for(const key of ['growth','upgrade'])assert.ok(Number.isFinite(config[key])&&config[key]>0,'Coeficiente inválido: '+key);
 assert.ok(Number.isInteger(config.width)&&config.width>=1&&config.width<=8,'Largura inválida');
 let s=base.replace(/\r\n/g,'\n');
 const replace=(a,b)=>{assert.ok(s.includes(a),'Contrato do motor mudou: '+a.slice(0,70));s=s.replace(a,b);};
 replace('  function botRecruit(state,p){','  const STRATEGIST_CONFIG='+JSON.stringify(config)+';\n'+fs.readFileSync(path.join(__dirname,'decisions.js'),'utf8')+'\n  function botRecruit(state,p){');
 replace('function botPlanCard(ctx,p,card,fromHand=false,finance=false){','function botPlanCard(ctx,p,card,fromHand=false,finance=false,exact=false){');
 const planStart=s.indexOf('  function botPlanCard('),planEnd=s.indexOf('  function botSale(',planStart);
 let planner=s.slice(planStart,planEnd);
 planner=planner.replace('let best=null;','let best=null,choices=[];').replace('if(!best||value>best.quick)best={','const candidate={');
 const close='cost:(fromHand?0:3)-(remove?botSale(base.board.find(v=>v.uid===remove)):0)};';
 assert.ok(planner.includes(close));planner=planner.replace(close,close+'choices.push(candidate);if(!best||value>best.quick)best=candidate;');
 planner=planner.replace('return best;','if(exact&&p.board.length>=4){choices.sort((a,b)=>b.quick-a.quick);const checked=choices.slice(0,3).map(plan=>({plan,value:plan.quick+botCombatValue(ctx,plan.player)})).sort((a,b)=>b.value-a.value);if(checked.length)best=checked[0].plan;}return best;');
 s=s.slice(0,planStart)+planner+s.slice(planEnd);
 replace("policy:'search-v2-cards'","policy:'estrategista-v2',decisions:[],sequenceActions:0");
 const begin=s.indexOf('      // Beam of two purchases:'),end=s.indexOf('      const upgradeValue=',begin);assert.ok(begin>0&&end>begin);
 s=s.slice(0,begin)+`      if(affordable.length){const choice=strategySearch(ctx,p,affordable,report);if(choice){best=choice.plan;gain=choice.gain;}}
`+s.slice(end);
 const a=s.indexOf('        if(best.follow&&'),b=s.indexOf('\n        continue;',a);assert.ok(a>0&&b>a);
 s=s.slice(0,a)+`        if(best.cycle)strategySellCycle(state,p,best,report);
        if(best.follow&&p.gold>=3&&p.hand.length<10){const card=p.shop.find(u=>u.uid===best.follow);const next=card&&botPlanCard(ctx,p,card);if(next&&next.quick>botValue(p)+.3&&botApplyPlan(state,p,next,report))report.sequences++;}
`+s.slice(b);
 replace("ctx.state.difficulty==='hard'?8:4","ctx.state.difficulty==='hard'?12:8");
 const tail=s.lastIndexOf('  return {');assert.ok(tail>0);s=s.slice(0,tail)+s.slice(tail).replace('return {','return {strategyInspect,STRATEGIST_CONFIG,');
 replace('best.player.board.length>p.board.length','!best.cycle&&best.player.board.length>p.board.length');
 replace('g.stats*(.85+botHorizon(p)*.7)','g.stats*(.85+botHorizon(p)*.7)*'+config.growth);
 replace('const upgradeValue=botUpgradeValue(state,p,ctx);','const upgradeValue=botUpgradeValue(state,p,ctx)*'+config.upgrade+';');
 replace('      if(best&&(!best.cycle&&best.player.board.length>p.board.length||gain>.6||best.triple)){',`      if(STRATEGIST_CONFIG.opportunity&&!best?.triple&&strategyOpportunity(ctx,p,gain,report)){
        if(p.freeRefreshes>0){p.freeRefreshes--;report.freeRolls=(report.freeRolls||0)+1;}else p.gold--;
        fillShop(state,p);report.rolls++;report.plannedRolls=(report.plannedRolls||0)+1;continue;
      }
      if(best&&(!best.cycle&&best.player.board.length>p.board.length||gain>.6||best.triple)){`);
 replace("samples:state.difficulty==='hard'?12:state.difficulty==='easy'?2:8","samples:state.difficulty==='easy'?2:p.hp<=15?16:12");
 replace("return choices.map((u,i)=>({i,plan:botPlanCard(ctx,p,u)})).sort((a,b)=>(b.plan?.quick||0)-(a.plan?.quick||0))[0].i;","return choices.map((u,i)=>{const plan=botPlanCard(ctx,p,u);return {i,value:plan?plan.quick+botCombatValue(ctx,plan.player):-Infinity};}).sort((a,b)=>b.value-a.value)[0].i;");
 return s;
}
module.exports={build};
if(require.main===module)fs.writeFileSync(path.join(__dirname,'frozen-v2.cjs'),build(fs.readFileSync(path.join(__dirname,'engine-reference.cjs'),'utf8')));
