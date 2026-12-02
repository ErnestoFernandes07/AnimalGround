  // No composition IDs, target family or catalogue recipe enters this planner.
  function strategyProject(ctx,p,plan,cycle){
    const q=clone(p);delete q.botReport;
    const s={...ctx.state,players:[q],rng:ctx.seed,uid:Math.max(7000000,...q.board.concat(q.hand,q.shop).map(u=>Number(String(u.uid).replace(/^u/,''))||0)),humanId:'__search__',discovery:[],rewardQueue:[],pendingRewards:0,log:[]};
    const r={buys:0,sales:0,plays:0,cards:[],sequenceActions:0};
    if(!botApplyPlan(s,q,plan,r))return null;
    if(cycle)strategySellCycle(s,q,plan,r);
    return {p:q,state:s};
  }
  function strategySellCycle(s,p,plan,report){
    const index=p.board.findIndex(u=>u.uid===plan.cardUid||u.cardId===plan.cardId&&u.uid===plan.sourceUid);
    if(index<0)return;
    sellFor(s,p,index);report.sales++;report.sequenceActions++;
    // Convert newly generated ordinary cards to cash. Existing pairs/rewards stay.
    for(let i=p.hand.length-1;i>=0;i--){const u=p.hand[i];if(plan.originalHand.includes(u.uid)||u.tripleReward||u.golden)continue;
      if(p.hand.concat(p.board).filter(v=>v.cardId===u.cardId&&!v.golden).length>=2)continue;
      p.hand.splice(i,1);onSale(s,p,u);report.sales++;report.sequenceActions++;
    }
  }
  function strategySearch(ctx,p,affordable,report){
    const cash=q=>Math.min(12,q.gold)*1.25;
    const baseline=botValue(p)+cash(p)+botCombatValue(ctx,p);
    const candidates=[];
    for(const plan of affordable.slice(0,3))for(const cycle of [false,true]){
      if(cycle&&(plan.triple||p.board.length<3))continue;
      const first={...plan,cycle,sequence:true,originalHand:p.hand.map(u=>u.uid)};
      const projected=strategyProject(ctx,p,first,cycle);if(!projected)continue;
      const start=projected.p;let q=start,score=botValue(q)+cash(q),follow=null;
      // Only offers actually visible now. Never sample from the real future RNG.
      if(q.gold>=3&&q.hand.length<10){
        const next=q.shop.map(u=>botPlanCard(ctx,q,u)).filter(Boolean).sort((a,b)=>b.quick-a.quick).slice(0,2);
        for(const second of next){const final=strategyProject(ctx,start,second,false);if(!final)continue;
          const value=botValue(final.p)+cash(final.p);
          if(value>score){score=value;q=final.p;follow=second.cardId;}
        }
      }
      const combat=botCombatValue(ctx,q);
      candidates.push({plan:first,gain:score+combat-baseline,follow,player:q,cash:q.gold,combat});
    }
    candidates.sort((a,b)=>b.gain-a.gain);let chosen=candidates[0];
    if(!chosen)return null;
    // More independent combat seeds when two alternatives are close, or life is low.
    if(candidates[1]&&(chosen.gain-candidates[1].gain<2||p.hp<=15)){
      const before=botCombatValue(ctx,p,16,92821);
      for(const c of candidates.slice(0,2))c.gain+=botCombatValue(ctx,c.player,16,92821)-c.combat+botCombatValue(ctx,p)-before;
      candidates.sort((a,b)=>b.gain-a.gain);chosen=candidates[0];
      // Future purchases are re-planned after the actual result; do not force them.
      report.uncertainDecisions=(report.uncertainDecisions||0)+1;
    }
    report.decisions.push({gold:p.gold,hp:p.hp,alternatives:candidates.slice(0,3).map(c=>({card:c.plan.cardId,cycle:c.plan.cycle,gain:c.gain,follow:c.follow,goldAfter:c.cash})),selected:chosen.plan.cardId});
    return chosen;
  }

  function strategyInspect(state,p){const ctx=botContext(state,p),report={decisions:[]};const plans=p.shop.map(u=>botPlanCard(ctx,p,u)).filter(v=>v&&p.gold>=3).sort((a,b)=>b.quick-a.quick);strategySearch(ctx,p,plans,report);return report;}
