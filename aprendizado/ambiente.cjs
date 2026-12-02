'use strict';
// A local, synchronous interface to the real game; no browser or remote service.
const E=require('../src/engine.js');
const {summary}=require('../simulador/simular.cjs');
const {audit}=require('../simulador/auditar.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
const POINTS=[100,50,25,10,-10,-25,-50,-100];
const actionId=a=>[a.type,a.index??'',a.slot??'',a.target??''].join(':');
const publicUnit=u=>({cardId:u.cardId,attack:u.attack,health:u.health,golden:!!u.golden,tripleReward:!!u.tripleReward,
  ...Object.fromEntries(['taunt','shield','poisonous','cleave','windfury','reborn','allFamilies'].map(k=>[k,!!u[k]]))});

class Environment {
  constructor({seed=4800001,seatOffset=seed%8,maxActions=48,trace=false}={}){
    if(!Number.isInteger(seed)||seed<1||seed>0xffffffff)throw Error('Semente inválida.');
    if(!Number.isInteger(maxActions)||maxActions<8||maxActions>256)throw Error('maxActions: 8..256.');
    this.seed=seed;this.maxActions=maxActions;this.trace=trace;
    this.state=E.createGame({seed,difficulty:'normal'});
    this.roles={};this.decisions=0;this.forcedEnds=0;this.combats=0;this.audited=0;this.issues=[];
    this.actionCounts={};this.done=false;this.turnSteps=0;this.cursor=0;
    this.state.players.forEach((p,i)=>{
      const preset=E.STRATEGIES[(seed*8+i)%E.STRATEGIES.length];
      p.family=preset.family;p.strategy=preset.id;
      const role=(i-(seatOffset%8)+8)%8;
      this.roles[p.id]=role<4?'rl-'+(role+1):'fixo-'+(role-3);
      p.name=role<4?'Aprendiz '+(role+1):'Bot atual '+(role-3);
    });
    this.state.externalPlayers=this.state.players.filter(p=>this.roles[p.id].startsWith('rl-')).map(p=>p.id);
    this.roundSnapshot();this.advance();
  }
  roundSnapshot(){
    this.publicBoards=Object.fromEntries(this.state.players.map(p=>[p.id,p.board.map(publicUnit)]));
    this.turnSteps=0;this.cursor=0;
  }
  validate(){
    const v=E.validateState(this.state,{spectator:true});if(!v.ok)throw Error(v.message);
    for(const p of this.state.players){const q=p.externalRecruit;if(q){
      if(q.pendingRewards!==q.rewardQueue.length||q.discovery.length>3||p.hand.length+q.rewardQueue.length>10)
        throw Error('Fila externa de descobertas inválida: '+p.id);
      if(Boolean(q.discovery.length)!==Boolean(q.rewardQueue.length))throw Error('Descoberta externa sem fila.');
    }}
  }
  baseline(p){
    // Preserve exactly the current bot policy, including automatic discoveries.
    if(p.id===this.state.humanId){
      while(this.state.discovery.length){
        const best=this.state.discovery.map((u,i)=>({i,s:E.scoreUnit(p,u)})).sort((a,b)=>b.s-a.s)[0];
        const r=E.discover(this.state,best.i);if(!r.ok)throw Error(r.message);
      }
    }
    const saved=this.state.humanId;
    this.state.humanId='external-observer';
    try{E.botRecruit(this.state,p);}finally{this.state.humanId=saved;}
  }
  advance(){
    while(!this.done){
      while(this.cursor<8){
        const p=this.state.players[this.cursor];
        if(p.dead){this.cursor++;continue;}
        if(this.roles[p.id].startsWith('rl-')){this.player=p;return;}
        this.baseline(p);this.cursor++;this.validate();
      }
      this.validate();
      const result=E.endTurn(this.state,{recruit:false,spectator:true,record:this.trace,onCombat:info=>{
        this.combats++;
        if(this.trace){const r=audit(info.combat);this.audited++;this.issues.push(...r.issues.map(x=>({...x,seed:this.seed,round:this.state.round})));}
        else if(info.combat.attackLimitReached)this.issues.push({code:'LIMITE_ATAQUES',seed:this.seed,round:this.state.round});
      }});
      if(!result.ok)throw Error(result.message);
      const next=E.nextRound(this.state,{spectator:true});if(!next.ok)throw Error(next.message);
      this.validate();
      if(this.state.phase==='finished'){this.done=true;this.player=null;return;}
      this.roundSnapshot();
    }
  }
  legalActions(){
    if(this.done)return[];
    const p=this.player,s=this.state,queue=p.externalRecruit?.discovery||[],actions=[];
    const add=a=>actions.push({...a,id:actionId(a)});
    if(queue.length){queue.forEach((_,index)=>add({type:'discover',index}));return actions;}
    add({type:'end'});
    if(this.turnSteps>=this.maxActions)return actions;
    if(p.gold>=3&&p.hand.length<10)p.shop.forEach((_,index)=>add({type:'buy',index}));
    p.board.forEach((_,index)=>add({type:'sell',index}));
    p.hand.forEach((_,index)=>add({type:'sellHand',index}));
    p.hand.forEach((u,index)=>{
      if(E.isSpell(u)){p.board.forEach((v,target)=>add({type:'play',index,slot:0,target}));return;}
      if(p.board.length>=E.boardLimit(this.state))return;
      const targets=E.playTargets(p,u);
      for(let slot=0;slot<=p.board.length;slot++){
        if(targets.length)targets.forEach(v=>add({type:'play',index,slot,target:p.board.indexOf(v)}));
        else add({type:'play',index,slot});
      }
    });
    if(p.gold>=1||p.freeRefreshes>0)add({type:'refresh'});
    if(p.shop.length)add({type:'freeze'});
    if(p.level<6&&p.gold>=p.upgradeCost)add({type:'upgrade'});
    p.board.forEach((_,index)=>p.board.forEach((_,slot)=>{if(index!==slot)add({type:'reorder',index,slot});}));
    return actions;
  }
  observe(){
    if(this.done)return{done:true};
    const p=this.player,pair=this.state.pairings.find(x=>x[0]===p.id||(!x[2]&&x[1]===p.id));
    const opponent=pair?(pair[0]===p.id?pair[1]:pair[0]):null;
    return {done:false,agent:this.roles[p.id],playerId:p.id,round:this.state.round,
      hp:p.hp,gold:p.gold,goldCap:p.goldCap,freeRefreshes:p.freeRefreshes||0,level:p.level,upgradeCost:p.upgradeCost,frozen:p.frozen,
      tide:E.tidePower(p),preferredFamily:p.family,initialStrategy:p.strategy,actionsLeft:Math.max(0,this.maxActions-this.turnSteps),
      board:p.board.map(publicUnit),hand:p.hand.map(publicUnit),shop:p.shop.map(publicUnit),
      discovery:(p.externalRecruit?.discovery||[]).map(publicUnit),
      opponentBoard:clone(this.publicBoards[opponent]||[]),
      publicPlayers:this.state.players.map(v=>({id:v.id,hp:v.hp,level:v.level,dead:v.dead})),
      actions:this.legalActions()};
  }
  step(id){
    if(this.done)throw Error('Lobby encerrado.');
    const a=this.legalActions().find(a=>a.id===(typeof id==='string'?id:actionId(id)));
    if(!a)throw Error('Ação inválida ou antiga. Consulte observe().actions.');
    this.actionCounts[a.type]=(this.actionCounts[a.type]||0)+1;this.decisions++;
    if(a.type==='end'){
      if(this.turnSteps>=this.maxActions)this.forcedEnds++;
      this.cursor++;this.turnSteps=0;this.validate();this.advance();
    }else{
      const p=this.player;
      const r=E.withRecruitPlayer(this.state,p.id,()=>{
        if(a.type==='play')return E.play(this.state,a.index,a.slot,a.target===undefined?undefined:a.target===-1?p.hand[a.index].uid:p.board[a.target].uid);
        if(a.type==='reorder')return E.reorder(this.state,a.index,a.slot);
        return E[a.type](this.state,a.index);
      });
      if(!r.ok)throw Error('Ação anunciada como válida falhou: '+a.id+' '+r.message);
      this.turnSteps++;
    }
    return {done:this.done,agent:this.done?null:this.roles[this.player.id]};
  }
  result(){
    if(!this.done)throw Error('O lobby ainda não terminou.');
    const ranks=this.state.players.map(p=>p.rank).sort((a,b)=>a-b);
    if(JSON.stringify(ranks)!=='[1,2,3,4,5,6,7,8]')throw Error('Ranks finais inválidos.');
    return {seed:this.seed,rounds:this.state.round,decisions:this.decisions,forcedEnds:this.forcedEnds,
      combats:this.combats,audited:this.audited,issues:this.issues,tiebreak:!!this.state.tiebreak,actionCounts:this.actionCounts,
      players:this.state.players.map(p=>({agent:this.roles[p.id],seat:this.state.players.indexOf(p),rank:p.rank,
        points:POINTS[p.rank-1],hp:p.hp,level:p.level,strategy:p.strategy,...summary(p.board),cards:p.board.map(u=>u.cardId)}))};
  }
}
module.exports={Environment,POINTS,actionId,publicUnit};
