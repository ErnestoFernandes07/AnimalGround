(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.FaunaEngine);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.FaunaControls=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(E){
  'use strict';
  const fail=message=>({ok:false,message});
  // Economy actions happen only after a valid drop. Clicks and cancelled drags do nothing.
  function destinations(zone){return zone==='shop'?['hand']:zone==='hand'?['board','shop']:zone==='board'?['board','shop']:[];}
  function drop(state,source,target){
    if(!source||!target||!destinations(source.zone).includes(target.zone))return fail('Movimento cancelado. Nenhuma carta foi comprada ou vendida.');
    if(state.phase!=='recruit'||state.discovery.length)return fail('Conclua a fase atual antes de mover cartas.');
    const p=E.getHuman(state),list=p[source.zone],from=list?.findIndex(u=>u.uid===source.uid);
    if(from===undefined||from<0)return fail('Esta carta já não está nessa posição.');
    if(source.zone==='shop')return E.buy(state,from);
    if(target.zone==='shop')return source.zone==='hand'?E.sellHand(state,from):E.sell(state,from);
    if(target.beforeUid===source.uid)return {ok:true,message:'A carta permaneceu na mesma posição.'};
    const others=p.board.filter(u=>u.uid!==source.uid);
    const slot=target.beforeUid?others.findIndex(u=>u.uid===target.beforeUid):others.length;
    if(slot<0)return fail('A posição de destino mudou. Tente novamente.');
    return source.zone==='hand'?E.play(state,from,slot,target.targetUid):E.reorder(state,from,slot);
  }
  return {drop,destinations};
});
