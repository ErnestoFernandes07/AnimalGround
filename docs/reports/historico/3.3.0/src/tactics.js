(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.FaunaEngine);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.FaunaTactics=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(E){
  'use strict';
  const copy=x=>JSON.parse(JSON.stringify(x));
  const threatNames={poisonous:'Peçonha',shield:'Escudo',cleave:'Varredura',reborn:'Renascer',windfury:'Ataque duplo',taunt:'Provocar'};
  const speed=value=>[1,2,4].includes(Number(value))?Number(value):1;
  function threats(board){return Object.entries(threatNames).flatMap(([key,name])=>{const units=board.filter(u=>u[key]);return units.length?[{key,name,count:units.length,uids:units.map(u=>u.uid)}]:[];});}
  function scout(state,id=state.opponentId){
    const player=state.players.find(p=>p.id===id);if(!player)return null;
    const self=id===state.humanId;
    const snapshot=self?{board:player.board,round:state.round}:state.online?
      (Array.isArray(player.knownBoard)?{board:player.knownBoard,round:state.knownRound}:state.phase==='recruit'?{board:player.board,round:state.round}:null):
      state.botView?.players.find(p=>p.id===id);
    const board=copy(snapshot?.board||[]);
    return {id,name:player.name,level:player.level,hp:player.hp,dead:player.dead,self,known:!!snapshot,
      round:self?state.round:state.online?(state.knownRound??state.round):state.botView?.round,board,threats:threats(board)};
  }
  const echo=(board,effect)=>board.reduce((n,u)=>E.getCard(u).effect===effect?Math.max(n,u.golden?3:2):n,1);
  // Only deterministic positional effects are previewed. No engine action or RNG is consumed.
  function placement(state,source,target){
    const p=E.getHuman(state);
    if(state.phase!=='recruit'||target?.zone!=='board'||!['hand','board'].includes(source?.zone))return null;
    const moved=p[source.zone].find(u=>u.uid===source.uid);if(!moved)return null;
    if(source.zone==='hand'&&p.board.length>=E.boardLimit(state))return {valid:false,reason:'Campo cheio. Venda um animal antes de jogar.',effects:[]};
    const board=p.board.filter(u=>u.uid!==moved.uid),slot=target.beforeUid?board.findIndex(u=>u.uid===target.beforeUid):board.length;
    if(slot<0)return null;board.splice(slot,0,moved);
    const effects=[];
    function add(from,to,phase,a,h,keywords=[],conditional=false,strength=from.golden?2:1){
      if(!to)return;
      const multiplier=echo(board,phase==='play'?'echoPlay':phase==='end'?'echoEnd':phase==='start'?'echoStart':'echoDeath'),m=strength;
      const attack=a*m*multiplier,health=h*m*multiplier;
      keywords=keywords.filter(k=>!to[k]);
      if(attack||health||keywords.length)effects.push({sourceUid:from.uid,source:E.getCard(from).name,uid:to.uid,phase,attack,health,keywords,conditional});
    }
    for(let i=0;i<board.length;i++){
      const u=board[i],effect=E.getCard(u).effect,neighbors=[board[i-1],board[i+1]].filter(v=>v&&E.hasFamily(v,'canideos'));
      if(effect==='husky'&&source.zone==='hand'&&u===moved)neighbors.forEach(v=>add(u,v,'play',1,1));
      if(effect==='alpha')neighbors.forEach(v=>add(u,v,'end',2,2));
      if(effect==='cerberus')neighbors.forEach(v=>add(u,v,'start',4,4));
      if(effect==='spider')for(const v of (u.golden?[board[i-1],board[i+1]]:[board[i+1]]))if(v&&E.hasFamily(v,'insetos'))add(u,v,'start',0,0,['shield','poisonous']);
      if(effect==='ocelot')for(const v of (u.golden?[board[i-1],board[i+1]]:[board[i+1]]))add(u,v,'death',2,2,[],true,1);
      if(effect==='roc')board.filter(v=>v!==u&&E.hasFamily(v,'aves')).slice(0,2).forEach(v=>add(u,v,'start',3,3,['shield','windfury']));
    }
    const projected=new Map(board.map(u=>[u.uid,{...u}])),order={play:0,end:1,start:2,death:3};
    const capped=effects.sort((a,b)=>order[a.phase]-order[b.phase]).flatMap(e=>{
      const unit=projected.get(e.uid),attack=Math.min(Math.max(0,9999-unit.attack),e.attack),health=Math.min(Math.max(0,9999-unit.health),e.health),keywords=e.keywords.filter(k=>!unit[k]);
      unit.attack+=attack;unit.health+=health;keywords.forEach(k=>unit[k]=true);return attack||health||keywords.length?[{...e,attack,health,keywords}]:[];
    });
    return {valid:true,slot,board:board.map(u=>u.uid),effects:capped};
  }
  function recap(combat){
    const sides=[0,1].map(()=>({damage:0,unknownDamage:0,summons:0,reborn:0,shields:0,poisonKills:0,cleaveDamage:0,doubleAttacks:0,buffs:{attack:0,health:0},rewards:0,leaders:[],sources:[]}));
    const units=new Map(),damage=new Map(),buffs=new Map();
    const remember=boards=>boards.forEach((board,side)=>board.forEach(u=>units.set(u.uid,{uid:u.uid,cardId:u.cardId,side,name:E.getCard(u)?.name||u.cardId,golden:!!u.golden})));
    const boardPair=e=>[e.a||[],e.b||[]];
    let previous=[combat?.initialA||[],combat?.initialB||[]],damageBase=null;
    remember(previous);
    function addDamage(target,after,source){
      const lost=Math.max(0,Math.max(0,target.health)-Math.max(0,after?.health||0));if(!lost)return;
      const victim=units.get(target.uid),owner=source&&units.get(source.uid),side=owner?.side??(1-victim.side);
      sides[side].damage+=lost;
      if(owner){damage.set(owner.uid,(damage.get(owner.uid)||0)+lost);}
      else sides[side].unknownDamage+=lost;
      if(source?.poisonous&&!target.shield&&source.attack>0&&source.attack<target.health&&after?.health<=0)sides[side].poisonKills++;
    }
    function recordBuffs(current,previous){
      // Provenance deltas keep inherited bodies separate from abilities that improved allies.
      const old=new Map(previous.flat().map(u=>[u.uid,u]));
      current.forEach((board,side)=>board.forEach(u=>{
        for(const entry of u.buffHistory||[]){
          if(entry.scope!=='combat'||entry.reason==='inherit')continue;
          const prior=old.get(u.uid)?.buffHistory?.find(b=>b.source===entry.source&&b.reason===entry.reason&&b.scope===entry.scope);
          const attack=Math.max(0,entry.attack-(prior?.attack||0)),health=Math.max(0,entry.health-(prior?.health||0));
          const keywords=(entry.keywords||[]).filter(k=>!prior?.keywords?.includes(k));
          if(!attack&&!health&&!keywords.length)continue;
          const key=side+':'+entry.source,record=buffs.get(key)||{source:entry.source,name:entry.label,side,attack:0,health:0,keywords:[]};
          record.attack+=attack;record.health+=health;record.keywords=[...new Set(record.keywords.concat(keywords))];buffs.set(key,record);
          sides[side].buffs.attack+=attack;sides[side].buffs.health+=health;
        }
      }));
    }
    function comparedHealth(before,after,explicit=0){
      if(!after)return {health:0};
      const gained=Array.isArray(after.buffHistory)&&Array.isArray(before.buffHistory)?after.buffHistory.reduce((n,b)=>n+b.health-(before.buffHistory.find(old=>old.source===b.source&&old.reason===b.reason&&old.scope===b.scope)?.health||0),0):explicit;
      return {...after,health:after.health-gained};
    }
    for(const event of combat?.events||[]){
      const current=boardPair(event);remember(current);recordBuffs(current,previous);
      if(event.type==='attackStart'){
        const now=new Map(current.flat().map(u=>[u.uid,u]));
        for(const u of (damageBase||previous).flat())addDamage(u,comparedHealth(u,now.get(u.uid)),null);
        damageBase=current;previous=current;continue;
      }
      if(event.type==='shield'){
        damageBase??=previous;const owner=units.get(event.targetUid);if(owner)sides[owner.side].shields++;
        previous=current;continue;
      }
      const before=damageBase||previous,flat=before.flat(),after=new Map(current.flat().map(u=>[u.uid,u]));
      const attacker=flat.find(u=>u.uid===event.attackerUid)||units.get(event.attackerUid),defender=flat.find(u=>u.uid===event.targetUid);
      for(const target of flat){
        const next=after.get(target.uid);
        // Buffs can share a snapshot with damage; restore the actual gained life first.
        const gain=event.buffChanges?.find(b=>b.uid===target.uid)?.health||0;
        const compared=comparedHealth(target,next,gain);
        let source=null;
        if(event.type==='attack')source=target.uid===attacker?.uid?defender:attacker;
        else if(event.type==='effect')source=attacker?{uid:attacker.uid}:null;
        addDamage(target,compared,source);
        if(event.type==='attack'&&attacker?.cleave&&target.uid!==event.targetUid&&units.get(target.uid)?.side!==units.get(attacker.uid)?.side){
          sides[units.get(attacker.uid).side].cleaveDamage+=Math.max(0,Math.max(0,target.health)-Math.max(0,compared.health));
        }
      }
      if(event.type==='attack'&&event.swing===2&&units.has(event.attackerUid))sides[units.get(event.attackerUid).side].doubleAttacks++;
      if(['summon','reborn'].includes(event.type)&&units.has(event.targetUid))sides[units.get(event.targetUid).side][event.type==='summon'?'summons':'reborn']++;
      damageBase=null;previous=current;
    }
    for(const [uid,value]of damage){const u=units.get(uid);sides[u.side].leaders.push({...u,damage:value});}
    for(const b of buffs.values())sides[b.side].sources.push(b);
    for(let i=0;i<2;i++){
      sides[i].leaders.sort((a,b)=>b.damage-a.damage||a.uid.localeCompare(b.uid));
      sides[i].sources.sort((a,b)=>(b.attack+b.health+4*b.keywords.length)-(a.attack+a.health+4*a.keywords.length));
      sides[i].rewards=(i?combat?.rewardsB:combat?.rewardsA)?.length||0;
    }
    return {sides,recorded:!!combat?.events?.length,partial:sides.some(s=>s.unknownDamage>0),attacks:(combat?.events||[]).filter(e=>e.type==='attack').length};
  }
  return {scout,threats,threatNames,placement,recap,speed};
});
