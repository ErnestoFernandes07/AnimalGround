(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.FaunaEngine);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.FaunaCombatAnalysis=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(E){
  'use strict';
  const copy=x=>JSON.parse(JSON.stringify(x));
  // Independent seeds: this module never consumes the live game's RNG.
  function create(left,right,{seed=918273,samples=256,maxBoard}={}){
    const a=copy(left),b=copy(right),capacity=E.normalizeRules({maxBoard:maxBoard??a.boardLimit??b.boardLimit}).maxBoard;
    const total=Math.max(1,Math.min(2048,Math.floor(Number(samples)||256)));
    let done=0,invalid=0;const counts={win:0,tie:0,loss:0},ranges=[null,null];
    function step(batch=16){
      for(let n=0;n<batch&&done<total;n++,done++){
        const next=(Math.imul((Number(seed)>>>0)+done+1,2654435761)>>>0)||1;
        const fight=E.simulateCombat(a,b,next,{record:false,measure:true,maxBoard:capacity});
        if(fight.attackLimitReached){invalid++;continue;}
        counts[fight.result]++;
        fight.mobilized.forEach((value,side)=>{
          const sum=value.attack+value.health,range=ranges[side]??={min:value,max:value};
          if(sum<range.min.attack+range.min.health)range.min=value;
          if(sum>range.max.attack+range.max.health)range.max=value;
        });
      }
      const valid=done-invalid;
      return {done:done===total,samples:valid,attempted:done,total,invalid,counts:{...counts},
        odds:valid?Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,v/valid])):null,
        ranges:copy(ranges),maxBoard:capacity};
    }
    return {step};
  }
  function estimate(left,right,options){const run=create(left,right,options);let result;do{result=run.step(32);}while(!result.done);return result;}
  return {create,estimate};
});
