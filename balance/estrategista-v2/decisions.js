  // Public information only; no recipe or permanent target composition.
  function strategyProject(ctx,p,plan,cycle){
    const q=clone(p);delete q.botReport;
    const s={...ctx.state,players:[q],rng:ctx.seed,uid:Math.max(7000000,...q.board.concat(q.hand,q.shop).map(u=>Number(String(u.uid).replace(/^u/,''))||0)),humanId:'__search__',discovery:[],rewardQueue:[],pendingRewards:0,log:[]};
    const r={buys:0,sales:0,plays:0,cards:[],sequenceActions:0};
    if(!botApplyPlan(s,q,plan,r))return null;
    if(cycle)strategySellCycle(s,q,plan,r);
    return {p:q,state:s};
  }
  function strategySellCycle(s,p,plan,report){
    const index=p.board.findIndex(u=>u.uid===plan.cardUid);if(index<0)return;
    sellFor(s,p,index);report.sales++;report.sequenceActions++;
    for(let i=p.hand.length-1;i>=0;i--){const u=p.hand[i];if(isSpell(u)||plan.originalHand.includes(u.uid)||u.tripleReward||u.golden)continue;
      if(p.hand.concat(p.board).filter(v=>v.cardId===u.cardId&&!v.golden).length>=2)continue;
      p.hand.splice(i,1);onSale(s,p,u);report.sales++;report.sequenceActions++;
    }
  }
  function strategySearch(ctx,p,affordable,report){
    const baseline=botValue(p),combat=p.board.length>=4?botCombatValue(ctx,p):0,candidates=[];
    for(const coarse of affordable.slice(0,STRATEGIST_CONFIG.width)){
      const card=p.shop.find(u=>u.uid===coarse.cardUid);
      const plan=STRATEGIST_CONFIG.refine?(botPlanCard(ctx,p,card,false,p.gold<3,true)||coarse):coarse;
      // Keep pair/discovery bonuses; spent gold is not punished a second time.
      const fight=p.board.length>=4?botCombatValue(ctx,plan.player)-combat:0;
      candidates.push({plan,gain:plan.quick-baseline+fight});
      if(p.gold>=5&&p.level>=3&&!plan.triple&&p.gold-plan.cost>=3){
        for(const card of p.shop.filter(u=>u.uid!==plan.cardUid)){
          const second=botPlanCard(ctx,plan.player,card);if(!second)continue;
          const gain=(second.quick+plan.bonus-baseline)/1.65+fight;
          if(gain>candidates[candidates.length-1].gain+1)candidates.push({plan:{...plan,follow:card.uid},gain});
        }
      }
      if(STRATEGIST_CONFIG.cycles&&p.board.length>=3&&p.board.length<boardLimit(p)&&!plan.triple&&p.gold>=3){
        const cycle={...plan,cycle:true,originalHand:p.hand.map(u=>u.uid)},projected=strategyProject(ctx,p,cycle,true);
        if(projected){const q=projected.p,margin=botValue(q)-baseline;
          // No projected sale of an existing board piece; only a profitable
          // battlecry/resource cycle may compete with an ordinary purchase.
          if(margin>0||q.gold>=p.gold){cycle.player=q;candidates.push({plan:cycle,gain:margin+(q.gold-p.gold)*.5+(p.board.length>=4?botCombatValue(ctx,q)-combat:0)});}
        }
      }
    }
    candidates.sort((a,b)=>b.gain-a.gain);
    const chosen=candidates[0];if(!chosen)return null;
    report.decisions.push({gold:p.gold,hp:p.hp,alternatives:candidates.slice(0,3).map(c=>({card:c.plan.cardId,cycle:!!c.plan.cycle,gain:c.gain,follow:c.plan.follow||null})),selected:chosen.plan.cardId});
    return chosen;
  }
  function strategyOpportunity(ctx,p,gain,report){
    if(p.board.length<boardLimit(p)||p.hp<=18||p.gold<6||(report.plannedRolls||0)>=2)return false;
    const key=JSON.stringify([p.board,p.hand,p.tide,p.level,p.hp,p.goldCap,p.freeRefreshes]);ctx.opportunities??=new Map();
    let values=ctx.opportunities.get(key);
    if(!values){const baseline=botValue(p);values=RECRUITS.filter(c=>c.tier<=p.level).map(c=>{const card=unit({uid:8000000,rng:1},c.id),plan=botPlanCard(ctx,p,card);return Math.max(0,(plan?.quick??baseline)-baseline);}).sort((a,b)=>a-b);ctx.opportunities.set(key,values);}
    // fillShop samples uniformly with replacement. Exact expected maximum of
    // the heuristic gains for one shop; no future offers or game RNG inspected.
    let expected=0,previous=0;const n=values.length,slots=SHOP_SIZE[p.level];
    for(let i=0;i<n;i++){expected+=(values[i]-previous)*(1-Math.pow(i/n,slots));previous=values[i];}
    const better=values.filter(v=>v>Math.max(0,gain)).length,chance=1-Math.pow(1-better/n,slots);
    expected-=p.freeRefreshes>0?0:2.5;
    const roll=expected>Math.max(5,gain+4);
    report.opportunities??=[];report.opportunities.push({eligible:n,better,chance,expected,currentGain:Number.isFinite(gain)?gain:null,roll});return roll;
  }
  function strategyInspect(state,p){const ctx=botContext(state,p),report={decisions:[]};const plans=p.shop.map(u=>botPlanCard(ctx,p,u)).filter(v=>v&&p.gold>=3).sort((a,b)=>b.quick-a.quick);strategySearch(ctx,p,plans,report);return report;}
