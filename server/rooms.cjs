'use strict';
const crypto=require('node:crypto');
const E=require('../src/engine.js');
const clone=x=>JSON.parse(JSON.stringify(x));
const clean=(s,fallback)=>String(s||fallback).normalize('NFC').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,28)||fallback;
const fail=message=>({ok:false,message});
class Rooms{
  constructor({now=Date.now,onChange=()=>{},onResult=()=>{},seed=()=>crypto.randomInt(1,0xffffffff)}={}){this.rooms=new Map();this.now=now;this.onChange=onChange;this.seed=seed;this.onResult=onResult;}
  list(){return [...this.rooms.values()].filter(r=>!r.state&&!r.private).map(r=>({id:r.id,name:r.name,players:r.seats.length,max:8,rules:r.rules,host:r.seats.find(s=>s.token===r.host)?.name||''}));}
  find(token){return [...this.rooms.values()].find(r=>r.seats.some(s=>s.token===token));}
  changed(r){r.revision++;r.updated=this.now();this.onChange(r);}
  create(token,{name,roomName,rules,bots,difficulty,private:privateRoom,accountId}={}){
    if(this.find(token))return fail('Saia da sala atual primeiro.');if(this.rooms.size>=32)return fail('Servidor com muitas salas abertas.');
    const r={id:crypto.randomBytes(3).toString('hex').toUpperCase(),name:clean(roomName,'Mesa da floresta'),rules:E.normalizeRules(rules&&typeof rules==='object'?rules:{}),host:token,private:!!privateRoom,difficulty:['easy','normal','hard'].includes(difficulty)?difficulty:'normal',bots:Array.from({length:7},(_,i)=>['easy','normal','hard'].includes(bots?.[i])?bots[i]:difficulty||'normal'),matchId:crypto.randomUUID(),seats:[{token,accountId,name:clean(name,'Guardião'),id:'human',connected:true,lastSeen:this.now()}],state:null,revision:0,updated:this.now(),ready:new Set(),done:new Set(),fights:new Map(),deadline:null};
    this.rooms.set(r.id,r);this.changed(r);return {ok:true};
  }
  join(token,{id,name,accountId}){
    const prior=this.find(token);if(prior)return prior.id===id?{ok:true}:fail('Você já está em outra sala.');
    const r=this.rooms.get(String(id).toUpperCase());if(!r)return fail('Sala não encontrada.');if(r.private)return fail('Esta é uma expedição individual.');if(r.state)return fail('Esta partida já começou.');if(r.seats.length>=8)return fail('Sala cheia.');
    const ids=['human',...Array.from({length:7},(_,i)=>'bot-'+(i+1))],seat=ids.find(id=>!r.seats.some(s=>s.id===id));
    r.seats.push({token,accountId,id:seat,name:clean(name,'Guardião'),connected:true,lastSeen:this.now()});this.changed(r);return {ok:true};
  }
  connection(token,connected){const r=this.find(token),s=r?.seats.find(s=>s.token===token);if(s){s.connected=connected;s.lastSeen=this.now();this.changed(r);}}
  leave(token){
    const r=this.find(token);if(!r)return {ok:true};const seat=r.seats.find(s=>s.token===token);
    if(r.state){const p=r.state.players.find(p=>p.id===seat.id);this.result(r,seat,p,true);}
    r.seats=r.seats.filter(s=>s!==seat);r.ready.delete(seat.id);r.done.delete(seat.id);
    if(r.state){r.state.externalPlayers=r.seats.map(s=>s.id);const p=r.state.players.find(p=>p.id===seat.id);if(p){p.name='Bot · '+seat.name;delete p.externalRecruit;}}
    if(r.host===token)r.host=r.seats[0]?.token;
    if(!r.seats.length)this.rooms.delete(r.id);else{this.changed(r);this.maybeAdvance(r);}return {ok:true};
  }
  start(token){
    const r=this.find(token);if(!r||r.host!==token)return fail('Somente quem criou a sala pode iniciar.');if(r.state)return fail('A partida já começou.');
    const s=r.state=E.createGame({seed:this.seed(),rules:r.rules,bots:r.bots,difficulty:r.difficulty});s.externalPlayers=r.seats.map(p=>p.id);
    for(const seat of r.seats){const p=s.players.find(p=>p.id===seat.id);p.name=seat.name;}
    r.deadline=r.rules.recruitSeconds?this.now()+r.rules.recruitSeconds*1000:null;this.changed(r);return {ok:true};
  }
  result(r,seat,p,abandoned=false){if(seat.accountId&&(p.rank||abandoned))this.onResult(seat.accountId,{matchId:r.matchId+':'+p.id,rank:p.rank||null,abandoned:!p.rank&&abandoned,composition:E.botComposition(p),rules:r.rules});}
  active(r){return r.seats.filter(seat=>!r.state.players.find(p=>p.id===seat.id).dead);}
  settleChoices(r,p){
    E.withRecruitPlayer(r.state,p.id,()=>{let n=0;while(r.state.discovery.length&&n++<10){const result=E.discover(r.state,E.botChooseDiscovery(r.state,p,r.state.discovery));if(!result.ok)throw Error(result.message);}});
  }
  recruitBot(r,p){
    const s=r.state,previous=s.humanId,external=s.externalPlayers;
    try{s.humanId='__server_bot__';s.externalPlayers=external.filter(id=>id!==p.id);E.botRecruit(s,p);}
    finally{s.humanId=previous;s.externalPlayers=external;}
  }
  action(token,input={}){
    const r=this.find(token);if(!r?.state)return fail('Entre numa partida primeiro.');
    const s=r.state,seat=r.seats.find(p=>p.token===token),p=s.players.find(p=>p.id===seat.id);
    seat.lastSeen=this.now();
    if(input.round!==s.round)return fail('A rodada mudou. Aguarde a atualização da mesa.');
    if(input.type==='combatDone'){
      if(s.phase!=='combat')return fail('O combate já terminou.');r.done.add(p.id);this.changed(r);this.maybeAdvance(r);return {ok:true};
    }
    if(s.phase!=='recruit'||p.dead)return fail('Aguarde a próxima fase.');
    if(r.ready.has(p.id))return fail('Você já está pronto. Aguarde os demais.');
    if(input.type==='ready'){
      this.settleChoices(r,p);r.ready.add(p.id);this.changed(r);this.maybeAdvance(r);return {ok:true};
    }
    const result=E.withRecruitPlayer(s,p.id,()=>{
      if(['refresh','freeze','upgrade'].includes(input.type))return E[input.type](s);
      if(input.type==='discover'){const index=s.discovery.findIndex(u=>u.uid===input.uid);return E.discover(s,index);}
      if(input.type!=='drop')return fail('Ação desconhecida.');
      const from=input.source?.zone,to=input.target?.zone;
      if(!['shop','hand','board'].includes(from))return fail('Origem inválida.');
      const index=p[from].findIndex(u=>u.uid===input.source.uid);if(index<0)return fail('Esta carta mudou de posição.');
      if(from==='shop'&&to==='hand')return E.buy(s,index);
      if(to==='shop'&&from==='board')return E.sell(s,index);
      if(to==='shop'&&from==='hand')return E.sellHand(s,index);
      if(to!=='board'||from==='shop')return fail('Destino inválido.');
      if(input.target.beforeUid===input.source.uid)return {ok:true};
      const others=p.board.filter(u=>u.uid!==input.source.uid),slot=input.target.beforeUid?others.findIndex(u=>u.uid===input.target.beforeUid):others.length;
      if(slot<0)return fail('A posição de destino mudou.');
      return from==='hand'?E.play(s,index,slot,input.target.targetUid):E.reorder(s,index,slot);
    });
    if(result.ok)this.changed(r);return result;
  }
  maybeAdvance(r){
    if(!r.state||r.advancing)return;
    const active=this.active(r);
    if(r.state.phase==='recruit'&&active.every(s=>r.ready.has(s.id)))this.combat(r);
    else if(r.state.phase==='combat'&&active.every(s=>r.done.has(s.id)))this.recruit(r);
  }
  combat(r){
    r.advancing=true;
    try{
      const s=r.state,humans=new Set(r.seats.map(p=>p.id));
      for(const p of s.players.filter(p=>!p.dead)){
        if(humans.has(p.id))this.settleChoices(r,p);
        else{this.settleChoices(r,p);this.recruitBot(r,p);this.settleChoices(r,p);}
      }
      r.fights.clear();
      E.endTurn(s,{recruit:false,spectator:true,onCombat:({leftId,rightId,ghost,combat})=>{
        r.fights.set(leftId,combat);
        if(!ghost)r.fights.set(rightId,{...combat,opponentId:leftId,result:combat.result==='win'?'loss':combat.result==='loss'?'win':'tie',initialA:combat.initialB,initialB:combat.initialA,finalA:combat.finalB,finalB:combat.finalA,rewardsA:combat.rewardsB,rewardsB:combat.rewardsA,events:combat.events.map(e=>({...e,a:e.b,b:e.a,...(e.side!==undefined?{side:1-e.side}:{})}))});
      }});
      for(const seat of r.seats)this.result(r,seat,s.players.find(p=>p.id===seat.id));
      r.ready.clear();r.done.clear();r.deadline=this.now()+90000;this.changed(r);
    }finally{r.advancing=false;}
    // With no human left alive, the scheduled tick continues the spectator lobby.
  }
  recruit(r){
    E.nextRound(r.state,{spectator:true});r.ready.clear();r.done.clear();r.deadline=r.state.phase==='recruit'&&r.rules.recruitSeconds?this.now()+r.rules.recruitSeconds*1000:null;this.changed(r);
  }
  tick(){
    const now=this.now();for(const r of this.rooms.values()){
      if(!r.seats.some(s=>s.connected)&&now-r.updated>30*60*1000){for(const seat of r.seats)if(r.state)this.result(r,seat,r.state.players.find(p=>p.id===seat.id),true);this.rooms.delete(r.id);continue;}
      if(!r.state||r.state.phase==='finished')continue;
      const expired=r.deadline!==null&&now>=r.deadline;
      for(const seat of this.active(r))if(expired||!seat.connected&&now-seat.lastSeen>=60000){
        if(r.state.phase==='recruit'){
          const p=r.state.players.find(p=>p.id===seat.id);
          if(!r.ready.has(p.id)){this.settleChoices(r,p);if(!seat.connected)this.recruitBot(r,p);this.settleChoices(r,p);r.ready.add(p.id);}
        }else r.done.add(seat.id);
      }
      this.maybeAdvance(r);
    }
  }
  view(token){
    const r=this.find(token);if(!r)return {room:null,game:null};const seat=r.seats.find(s=>s.token===token);
    const room={id:r.id,name:r.name,rules:r.rules,botLevels:r.bots,difficulty:r.difficulty,revision:r.revision,host:r.host===token,seats:r.seats.map(s=>({id:s.id,name:s.name,connected:s.connected,host:s.token===r.host})),bots:8-r.seats.length,started:!!r.state};
    if(!r.state)return {room,game:null};
    const s=r.state,p=s.players.find(p=>p.id===seat.id),humanIds=new Set(r.seats.map(p=>p.id)),context=p.externalRecruit||{discovery:[],pendingRewards:0,rewardQueue:[],discoverySource:''};
    const observed=s.botView?.players||[],combat=r.fights.get(p.id)||null;
    const players=s.players.map(q=>({id:q.id,name:q.name,avatar:q.avatar,family:q.family,level:q.level,hp:q.hp,dead:q.dead,rank:q.rank,
      isHuman:humanIds.has(q.id),connected:r.seats.find(v=>v.id===q.id)?.connected??false,boardLimit:E.boardLimit(s),knownBoard:clone(observed.find(v=>v.id===q.id)?.board||[]),
      board:clone(q.id===p.id||s.phase!=='recruit'?q.board:observed.find(v=>v.id===q.id)?.board||[]),
      tide:q.id===p.id?clone(q.tide||{attack:1,health:1,krakenUses:0}):undefined,hand:q.id===p.id?clone(q.hand):[],shop:q.id===p.id?clone(q.shop):[],gold:q.id===p.id?q.gold:0,goldCap:q.id===p.id?q.goldCap:10,
      upgradeCost:q.id===p.id?q.upgradeCost:0,freeRefreshes:q.id===p.id?q.freeRefreshes:0,frozen:q.id===p.id?q.frozen:false}));
    const pair=s.pairings.find(v=>v[0]===p.id||!v[2]&&v[1]===p.id),opponentId=pair?pair[0]===p.id?pair[1]:pair[0]:null;
    const emptyCombat={opponentId:null,result:'tie',damage:0,events:[],initialA:[],initialB:[],finalA:[],finalB:[]};
    return {room,game:{version:1,online:true,seed:73193,rng:1,round:s.round,phase:s.phase,rules:r.rules,difficulty:s.difficulty,humanId:p.id,opponentId,players,knownRound:s.botView?.round||s.round,
      ...clone(context),combat:s.phase==='combat'?clone(combat||emptyCombat):null,placement:p.rank,log:[],lastRound:clone(s.lastRound||null),
      ready:r.ready.has(p.id),readyCount:r.ready.size,humanCount:this.active(r).length,combatEndsAt:s.phase==='combat'?r.deadline:null,
      ...(s.phase==='recruit'&&r.deadline?{recruitClock:{round:s.round,deadline:r.deadline}}:{})}};
  }
}
module.exports={Rooms};
