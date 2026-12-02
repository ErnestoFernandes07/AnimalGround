'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const base=fs.readFileSync(path.join(root,'balance/baselines/2.8.0.cjs'),'utf8').replace(/\r\n/g,'\n');
const keys=require('./cores.json');
function compile(source,POLICIES={}){const box={module:{exports:{}},console,POLICIES};vm.runInNewContext(source,box);return box.module.exports;}
const start='  // Conventional bounded search.',end='  function simulateCombat(';
const older=fs.readFileSync(path.join(root,'balance/baselines/2.7.0.cjs'),'utf8').replace(/\r\n/g,'\n');
const intermediate=compile(base.slice(0,base.indexOf(start))+older.slice(older.indexOf(start),older.indexOf(end))+base.slice(base.indexOf(end)));
let source=base;
function replace(a,b){assert.ok(source.includes(a),a);source=source.replace(a,b);}
const extra=`
  const ARCH_KEYS=${JSON.stringify(keys)};
  function archClosed(p,id){return ARCH_KEYS[id].every(c=>p.board.some(u=>u.cardId===c));}
  function archTarget(p){
    const candidates=Object.keys(ARCH_KEYS).map(id=>{const ids=ARCH_KEYS[id],owned=ids.filter(c=>p.board.some(u=>u.cardId===c)).length;
      const strategy=STRATEGIES.find(s=>s.id===id),support=p.board.filter(u=>strategy.core.includes(u.cardId)).length;
      return {id,owned,score:owned/ids.length*14+owned*3+support*.8+(p.archTarget===id?3:0)};
    }).filter(v=>v.owned>0).sort((a,b)=>b.score-a.score);
    if(candidates.length)p.archTarget=candidates[0].id;
    return p.archTarget;
  }
  function archBonus(p){if(!p.archTarget)return 0;const ids=ARCH_KEYS[p.archTarget],owned=ids.filter(c=>p.board.some(u=>u.cardId===c)).length;
    return (owned*2+(owned===ids.length?4:0))*Math.min(1,p.hp/20);
  }
  function archOpportunity(ctx,p,gain){
    if(!p.archTarget||!archClosed(p,p.archTarget)||p.gold<4||p.hp<=12)return null;
    const pool=RECRUITS.filter(c=>c.tier<=p.level),baseline=botEvaluate(ctx,p),gains=[];
    for(const c of pool){const u=unit({uid:7000000,rng:1},c.id),plan=botPlanCard(ctx,p,u);if(plan&&plan.quick-baseline>Math.max(1,gain))gains.push(plan.quick-baseline);}
    const perCard=gains.length/pool.length,rolls=Math.max(0,p.gold-3)+(p.freeRefreshes||0),slots=SHOP_SIZE[p.level];
    const chance=1-Math.pow(1-perCard,slots*rolls),oneRoll=1-Math.pow(1-perCard,slots),mean=gains.length?gains.reduce((a,b)=>a+b,0)/gains.length:0;
    // One-step expected gain; keep three gold for the eventual purchase. No unseen offer is read.
    return {target:p.archTarget,eligible:pool.length,better:gains.length,rolls,chance,oneRoll,expected:oneRoll*mean-(p.freeRefreshes>0?0:2),currentGain:gain};
  }
  function archCycle(ctx,p){
    const initial=botValue(p);let best=null;
    for(const card of p.shop){if(p.gold<3||p.hand.length>=8||!PLAY_EFFECTS.has(getCard(card).effect)||p.board.concat(p.hand).some(u=>u.cardId===card.cardId&&!u.golden))continue;
      const plan=botPlanCard(ctx,p,card);if(!plan)continue;
      const q=plan.player,played=q.board.find(u=>u.uid===card.uid);if(!played)continue;
      q.board=q.board.filter(u=>u!==played);const sale=botSale(played); // actual queue size is recomputed below
      const preview=botPlayer(p),fake={rng:ctx.seed,uid:8000000,humanId:preview.id,players:[preview],discovery:[],pendingRewards:0,rewardQueue:[],log:[]};
      if(plan.remove){const i=preview.board.findIndex(u=>u.uid===plan.remove);if(i>=0)onSale(fake,preview,preview.board.splice(i,1)[0]);}
      const u=botUnit(card);preview.board.splice(plan.slot,0,u);battlecry(fake,preview,u,plan.target?preview.board.find(v=>v.uid===plan.target):null);onPlay(fake,preview,u);
      const generated=Math.min(Math.max(0,10-preview.hand.length),fake.rewardQueue.length);
      const delta=botValue(q)-initial+(sale-3+generated)*2;
      if(delta>.8&&(!best||delta>best.gain))best={plan,gain:delta,generated,netGold:sale-3+generated};
    }return best;
  }
  function archApplyCycle(state,p,cycle,report){
    const before=new Set(p.hand.map(u=>u.uid));let applied;p.archLiquidate=true;try{applied=botApplyPlan(state,p,cycle.plan,report);}finally{delete p.archLiquidate;}if(!applied)return false;
    const i=p.board.findIndex(u=>u.uid===cycle.plan.cardUid);if(i>=0){sellFor(state,p,i);report.sales++;}
    // Liquidate generated discoveries using real sale rules, including sale-created tokens.
    for(let n=0;n<30;n++){const j=p.hand.findIndex(u=>!before.has(u.uid)&&!u.tripleReward);if(j<0)break;onSale(state,p,p.hand.splice(j,1)[0]);report.sales++;}
    report.cycles=(report.cycles||0)+1;return true;
  }
`;
replace(start,extra+'\n'+start);
replace('if(!choices.length)return 0;const ctx=botContext(state,p);',`if(!choices.length)return 0;if(p.archLiquidate)return choices.map((u,i)=>({i,v:botSale(u)*10-p.hand.concat(p.board).filter(v=>v.cardId===u.cardId&&!v.golden).length*5})).sort((a,b)=>b.v-a.v)[0].i;const ctx=botContext(state,p);`);
replace('return botPower(p)+g.stats*','return archBonus(p)+botPower(p)+g.stats*');
replace("const ctx=botContext(state,p),report={policy:'search-v2-cards'","archTarget(p);const ctx=botContext(state,p),report={policy:'arquiteto-v1'");
replace('const baseline=botEvaluate(ctx,p);\n      if(p.hand.length)', 'archTarget(p);const baseline=botEvaluate(ctx,p);\n      if(p.hand.length)');
replace('const upgradeValue=botUpgradeValue(state,p,ctx);',`const cycle=archCycle(ctx,p);
      if(cycle&&(cycle.netGold>=0||cycle.gain>Math.max(.8,gain))){if(archApplyCycle(state,p,cycle,report))continue;}
      const opportunity=archOpportunity(ctx,p,gain);if(opportunity){report.opportunities??=[];report.opportunities.push(opportunity);}
      if(opportunity&&opportunity.expected>Math.max(4,gain+3)&&!best?.triple){if(p.freeRefreshes>0){p.freeRefreshes--;report.freeRolls=(report.freeRolls||0)+1;}else p.gold--;fillShop(state,p);report.rolls++;report.plannedRolls=(report.plannedRolls||0)+1;continue;}
      const upgradeValue=botUpgradeValue(state,p,ctx);`);
replace('return {DEFAULT_RULES,','return {archApplyCycle,archClosed,archTarget,archOpportunity,archCycle,botContext,botValue,DEFAULT_RULES,');
const architect=compile(source),advanced=compile(base);
const common=compile(base.replace('choices[botChooseDiscovery(state,p,choices)]','choices[POLICIES[p.archKind]?.botChooseDiscovery(state,p,choices)??botChooseDiscovery(state,p,choices)]'),{architect,advanced,intermediate});
module.exports={architect,advanced,intermediate,common,keys,source,base,root};

