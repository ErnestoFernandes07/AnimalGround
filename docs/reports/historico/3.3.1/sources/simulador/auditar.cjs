'use strict';
const E=require('../src/engine.js');
const flags=u=>[['golden','G'],['taunt','T'],['shield','S'],['reborn','R'],['poisonous','P'],['windfury','W'],['cleave','C']].filter(([k])=>u[k]).map(([,v])=>v).join('');
function audit(combat){
  const issues=[],pending=[[],[]],started=[false,false],known=new Map(),sideByUid=new Map();let lastAttack=null;
  let previous=[combat.initialA,combat.initialB],attacks=0,summons=0;
  const issue=(code,event,detail,severity='erro')=>issues.push({code,event,detail,severity});
  previous.forEach((b,s)=>b.forEach(u=>{known.set(u.uid,u);sideByUid.set(u.uid,s);}));
  if(combat.attackLimitReached)issue('LIMITE_ATAQUES',-1,'Combate chegou ao limite de 400 turnos; revisar formação/loop.','revisar');
  combat.events.forEach((e,index)=>{
    const boards=[e.a,e.b],seen=new Set();
    for(let s=0;s<2;s++){
      if(boards[s].length>(combat.maxBoard||7))issue('CAMPO_CHEIO',index,`lado ${s}: ${boards[s].length}`);
      for(let position=0;position<boards[s].length;position++){
        const u=boards[s][position];
        if(seen.has(u.uid))issue('UID_DUPLICADO',index,u.uid);seen.add(u.uid);
        if(!Number.isInteger(u.attack)||!Number.isInteger(u.health)||u.attack<0||u.attack>9999||u.health>9999)issue('ATRIBUTO_INVALIDO',index,u.uid);
        if(u.buffHistory){const h=E.getBuffSummary(u),expected=h.base.attack+h.history.reduce((n,b)=>n+b.attack,0);if(u.attack!==expected||u.health>h.maxHealth)issue('BUFF_INCOERENTE',index,`${u.uid}: ${u.attack}/${u.health}; ataque esperado ${expected}, vida máxima ${h.maxHealth}`);}
        if(!known.has(u.uid)&&started[s]){
          const following=boards[s].slice(position+1).find(v=>pending[s].includes(v.uid));
          pending[s].splice(following?pending[s].indexOf(following.uid):pending[s].length,0,u.uid);
        }
        known.set(u.uid,u);sideByUid.set(u.uid,s);
      }
    }
    if(e.type==='attackStart'){
      const side=sideByUid.get(e.attackerUid),actor=boards[side]?.find(u=>u.uid===e.attackerUid),foes=boards[1-side]||[],target=foes.find(u=>u.uid===e.targetUid);
      if(!actor||actor.health<=0||!target||target.health<=0){issue('ATAQUE_INVALIDO',index,`${e.attackerUid}>${e.targetUid}`);return;}
      attacks++;if(foes.some(u=>u.health>0&&u.taunt)&&!target.taunt)issue('IGNOROU_PROVOCAR',index,e.targetUid);
      const second=lastAttack&&lastAttack.side===side&&lastAttack.uid===actor.uid&&lastAttack.windfury&&lastAttack.swing===1;
      if(!second){
        if(lastAttack&&lastAttack.side===side)issue('LADO_REPETIDO',index,actor.uid);
        if(lastAttack?.windfury&&lastAttack.swing===1&&boards[lastAttack.side].some(u=>u.uid===lastAttack.uid&&u.health>0))issue('ATAQUE_DUPLO_FALTOU',index,lastAttack.uid);
        const live=new Set(boards[side].filter(u=>u.health>0).map(u=>u.uid));pending[side]=pending[side].filter(uid=>live.has(uid));
        if(!pending[side].length){pending[side]=[...live];started[side]=true;}
        const expected=pending[side].shift();if(expected!==actor.uid)issue('FILA_ATAQUES',index,`atacou ${actor.uid}; deveria ${expected}`);
      }
      const swing=second?2:1;if(e.swing!==undefined&&e.swing!==swing)issue('GOLPE_INCOERENTE',index,`${actor.uid}: ${e.swing}, esperado ${swing}`);
      lastAttack={side,uid:actor.uid,windfury:!!actor.windfury,swing};
    }
    if(e.type==='summon'){
      summons++;const source=known.get(e.attackerUid),born=known.get(e.targetUid);
      if(!source||!born)issue('INVOCACAO_SEM_ORIGEM',index,`${e.attackerUid}>${e.targetUid}`);
      else if(e.origin==='synergy')issue('LARVA_INDEVIDA',index,`${source.cardId}>${born.cardId}`);
      if(e.origin!=='synergy'&&e.origin!=='card')issue('ORIGEM_DESCONHECIDA',index,String(e.origin));
    }
    if(e.type==='shield'){
      const was=previous.flat().find(u=>u.uid===e.targetUid),now=boards.flat().find(u=>u.uid===e.targetUid);
      if(!was?.shield||now?.shield)issue('ESCUDO_INCOERENTE',index,e.targetUid);
    }
    previous=boards;
  });
  return {issues,attacks,summons,events:combat.events.length};
}
function compact(combat,report=audit(combat)){
  const aliases=new Map();let serial=[0,0];
  const mark=(u,s)=>{if(!aliases.has(u.uid))aliases.set(u.uid,(s?'b':'a')+(++serial[s]));return aliases.get(u.uid);};
  const ref=uid=>aliases.get(uid)||'?';
  const board=(units,side)=>units.map(u=>`${mark(u,side)}=${u.cardId}${u.golden?'*':''}:${u.attack}/${u.health}${flags(u).replace('G','')}`).join(' ');
  const lines=['  A '+board(combat.initialA,0),'  B '+board(combat.initialB,1)],tokens=[];
  const histories=new Map();for(const u of [...combat.initialA,...combat.initialB])histories.set(u.uid,u.buffHistory||[]);
  for(const [index,e]of combat.events.entries()){
    e.a.forEach(u=>mark(u,0));e.b.forEach(u=>mark(u,1));
    // Record source deltas even when damage and a buff occur in the same event.
    for(const u of [...e.a,...e.b]){
      const prior=histories.get(u.uid)||[];
      for(const b of u.buffHistory||[]){const old=prior.find(x=>x.source===b.source&&x.reason===b.reason&&x.scope===b.scope),a=b.attack-(old?.attack||0),h=b.health-(old?.health||0),keys=b.keywords.filter(k=>!old?.keywords.includes(k));if(a||h||keys.length)tokens.push(`+${ref(u.uid)}[${b.source}:${a}/${h}${keys.length?','+keys.join(','):''}]`);}
      histories.set(u.uid,u.buffHistory||[]);
    }
    if(e.type==='attack'){const all=e.a.concat(e.b);tokens.push(`${ref(e.attackerUid)}>${ref(e.targetUid)}(${all.find(u=>u.uid===e.attackerUid)?.health??'x'},${all.find(u=>u.uid===e.targetUid)?.health??'x'})${e.swing===2?'²':''}`);}
    if(e.type==='reward')tokens.push('D'+ref(e.attackerUid)+'[descoberta na próxima taverna]');
    if(e.type==='death')tokens.push('x'+ref(e.targetUid));
    if(e.type==='shield')tokens.push('S-'+ref(e.targetUid));
    if(e.type==='summon'||e.type==='reborn'){const side=e.a.some(u=>u.uid===e.targetUid)?0:1,u=(side?e.b:e.a).find(u=>u.uid===e.targetUid);tokens.push(`${e.type==='reborn'?'R':'N'}${ref(e.targetUid)}=${u.cardId}:${u.attack}/${u.health}<${e.origin==='synergy'?'insetos/':''}${ref(e.attackerUid)}`);}
    for(const bug of report.issues.filter(b=>b.event===index))tokens.push('!'+bug.code+'['+bug.detail+']');
  }
  let chunk='  E ';for(const token of tokens){if(chunk.length+token.length>160){lines.push(chunk.trimEnd());chunk='    ';}chunk+=token+' ';}if(chunk.trim())lines.push(chunk.trimEnd());
  lines.push(`  F ${combat.result} dano=${combat.damage} ataques=${report.attacks} invocações=${report.summons} alertas=${report.issues.length}`);return lines;
}
module.exports={audit,compact,flags};
