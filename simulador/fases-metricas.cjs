'use strict';
const E=require('../src/engine.js');
const PHASES=[{id:'early',name:'Early · R1–4',min:1,max:4},{id:'mid',name:'Mid · R5–9',min:5,max:9},{id:'late',name:'Late · R10+',min:10,max:35}];
const phase=r=>PHASES.find(p=>r>=p.min&&r<=p.max).id;
const ECHO=['sagui','tatu','panda','cervo'],KEYS=E.CARDS.filter(c=>!c.token&&(ECHO.includes(c.id)||c.tier===6)).map(c=>c.id);
const body=b=>b.reduce((n,u)=>n+u.attack+u.health,0),count=(b,f)=>b.filter(u=>E.hasFamily(u,f)).length;
function concentration(board){const values=board.map(u=>u.attack+u.health),total=values.reduce((a,b)=>a+b,0),index=values.indexOf(Math.max(...values)),top=board[index];return{total,topId:top?.cardId||null,topBody:values[index]||0,topShare:total?(values[index]||0)/total:0,withoutTop:total-(values[index]||0),hhi:total?values.reduce((n,v)=>n+(v/total)**2,0):0};}
function archetypes(board){
  const has=id=>board.some(u=>u.cardId===id),any=ids=>ids.some(has),fam=f=>count(board,f),death=f=>board.filter(u=>E.getCardSkills(u).includes('death')&&(!f||E.hasFamily(u,f))).length,div=E.uniqueFamilies(board).length;
  const conditions=[
    fam('felinos')>=3&&any(['sagui','sucuarana']),
    fam('felinos')>=3&&death('felinos')>=1&&any(['tatu','leoa']),
    fam('canideos')>=3&&any(['lobo-alfa','cerbero','fenrir']),
    fam('canideos')>=3&&death('canideos')>=1&&any(['tatu','dingo','raposa-artica']),
    fam('insetos')>=3&&death('insetos')>=1&&any(['tatu','escaravelho']),
    fam('insetos')>=3&&any(['aranha','mariposa']),
    fam('aquaticos')>=3&&any(['sagui','arraia','kraken']),
    fam('aquaticos')>=3&&death('aquaticos')>=1&&any(['tatu','moreia']),
    fam('aves')>=2&&any(['roc','pavao','cervo']),
    any(['garca','abutre'])&&any(['flamingo','fenix','rainha','casulo'])&&(div>=3||fam('aves')>=3),
    fam('dragoes')>=3&&any(['dragon-coral','dragon-ancestral']),
    div>=3&&any(['dragon-tempestade','dragon-prismatico','dragon-rubi']),
    div>=3&&has('panda')&&board.filter(u=>E.getCardSkills(u).includes('end')).length>=2,
    div>=3&&death()>=2&&any(['tatu','bisao'])
  ];return E.STRATEGIES.filter((_,i)=>conditions[i]).map(s=>s.id);
}
function historyTotals(units){const m={};for(const u of units)for(const h of u.buffHistory||[]){if(h.scope!=='permanent')continue;const k=h.source+'|'+h.reason;m[k]=(m[k]||0)+h.attack+h.health;}return m;}
function retainedGains(before,after){const a=historyTotals(before),b=historyTotals(after);return Object.entries(b).flatMap(([key,value])=>value>(a[key]||0)?[{source:key.split('|')[0],reason:key.split('|')[1],value:value-(a[key]||0)}]:[]);}
const median=values=>{const s=values.slice().sort((a,b)=>a-b);return s.length?(s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2:0;};
const mean=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null;
function rng(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
function bootstrapRate(blocks,{samples=300,seed=91001}={}){
  const pairs=blocks.filter(b=>b[1]>0);if(!pairs.length)return null;const random=rng(seed),values=[];
  for(let i=0;i<samples;i++){let s=0,n=0;for(let j=0;j<pairs.length;j++){const pair=pairs[Math.floor(random()*pairs.length)];s+=pair[0];n+=pair[1];}values.push(s/n);}
  values.sort((a,b)=>a-b);return[values[Math.floor(.025*(samples-1))],values[Math.ceil(.975*(samples-1))]];
}
function cardTable(rows,games){
  const result=[];
  for(const p of PHASES){const all=rows.filter(r=>r.phase===p.id),live=all.filter(r=>!r.ghost),champion=all.filter(r=>r.rank===1),other=all.filter(r=>r.rank!==1),strata=new Map();
    for(const r of live){const k=`${r.round}:${r.level}:${r.enemyLevel}`,s=strata.get(k)||{n:0,score:0};s.n++;s.score+=r.score;strata.set(k,s);}
    for(const c of E.CARDS.filter(c=>!c.token)){
      const present=all.filter(r=>r.cards.includes(c.id)),active=present.filter(r=>!r.ghost),winner=present.filter(r=>r.rank===1),loser=present.filter(r=>r.rank!==1),blocks=new Map(),byStratum=new Map();
      for(const r of active){const b=blocks.get(r.seed)||[0,0];b[0]+=r.score;b[1]++;blocks.set(r.seed,b);const k=`${r.round}:${r.level}:${r.enemyLevel}`,a=byStratum.get(k)||{n:0,score:0};a.n++;a.score+=r.score;byStratum.set(k,a);}
      let adjusted=0,matched=0;for(const [k,s]of byStratum){const t=strata.get(k),control=t.n-s.n;if(control){adjusted+=s.score-s.n*(t.score-s.score)/control;matched+=s.n;}}
      const championPlayerSeeds=new Set(winner.map(r=>r.seed)),hadThenGone=championPlayerSeeds.size?[...championPlayerSeeds].filter(seed=>!games.get(seed).champion.board.some(u=>u.cardId===c.id)).length:0;
      const playGains=all.flatMap(r=>r.gains.filter(g=>g.source===c.id).map(g=>({...g,rank:r.rank})));const hp=all.filter(r=>r.hand.includes(c.id));
      result.push({phase:p.id,id:c.id,name:c.name,family:c.family,tier:c.tier,key:KEYS.includes(c.id),boardTurns:present.length,copyTurns:present.reduce((n,r)=>n+r.units.filter(u=>u[0]===c.id).length,0),handTurns:hp.length,distinctLobbies:new Set(present.map(r=>r.seed)).size,combatTurns:active.length,combatScore:mean(active.map(r=>r.score)),combatCi95:bootstrapRate([...blocks.values()]),adjustedScoreDelta:matched?adjusted/matched:null,matchedCoverage:active.length?matched/active.length:0,championTurns:winner.length,championPresence:champion.length?winner.length/champion.length:0,nonChampionPresence:other.length?loser.length/other.length:0,championLobbies:championPlayerSeeds.size,championAbsentAtFinal:hadThenGone,retainedBuffs:playGains.reduce((n,g)=>n+g.value,0),retainedChampionBuffs:playGains.filter(g=>g.rank===1).reduce((n,g)=>n+g.value,0),retainedBuffTurns:playGains.length,meanBodyShare:mean(present.map(r=>r.units.filter(u=>u[0]===c.id).reduce((n,u)=>n+u[1]+u[2],0)/r.total)),meanPlacement:mean(present.map(r=>r.rank))});
    }
  }return result;
}
function keyTransitions(rows,games){
  const byPlayer=new Map();for(const r of rows){const k=r.seed+':'+r.player;(byPlayer.get(k)||byPlayer.set(k,[]).get(k)).push(r);}
  const all=[];
  for(const key of KEYS){const card=E.getCard(key),records=[];
    for(const list of byPlayer.values()){
      const first=list.find(r=>r.cards.includes(key));if(!first)continue;const previous=list.find(r=>r.round===first.round-1),later=list.find(r=>r.round===first.round+2),before=list.filter(r=>r.round>=first.round-2&&r.round<first.round&&!r.ghost),after=list.filter(r=>r.round>first.round&&r.round<=first.round+2&&!r.ghost),game=games.get(first.seed);
      const family=card.family,priorCount=first.beforeFamily[family]||0,pivotCandidate=family!=='neutros'&&priorCount<3;
      const last=list.at(-1),diedBefore2=!later&&last.rank!==1&&last.round<first.round+2,censored=!later&&!diedBefore2;
      records.push({seed:first.seed,player:first.player,round:first.round,level:first.level,rank:first.rank,priorCount,pivotCandidate,afterTwoFamily:later?.familyCounts[family]??null,converted:!!later&&later.familyCounts[family]>=3,diedBefore2,censored,retainedAt2:later?later.cards.includes(key):null,preScore:mean(before.map(r=>r.score)),postScore:mean(after.map(r=>r.score)),bodyBefore:previous?.total??null,alreadyEnabled:first.archetypes.length>0,gameRounds:game.rounds});
    }
    const candidates=records.filter(r=>r.pivotCandidate),observable=candidates.filter(r=>!r.censored),paired=records.filter(r=>r.preScore!==null&&r.postScore!==null);
    all.push({id:key,name:card.name,family:card.family,tier:card.tier,firstFieldUses:records.length,champions:records.filter(r=>r.rank===1).length,medianFirstRound:median(records.map(r=>r.round)),medianFirstLevel:median(records.map(r=>r.level)),alreadyCommitted:records.filter(r=>card.family!=='neutros'&&r.priorCount>=3).length,pivotCandidates:candidates.length,pivotObservable:observable.length,pivotConverted:observable.filter(r=>r.converted).length,pivotDied:observable.filter(r=>r.diedBefore2).length,pivotCensored:candidates.filter(r=>r.censored).length,retainedAt2:records.filter(r=>r.retainedAt2===true).length,observedAt2:records.filter(r=>r.retainedAt2!==null).length,pairedPlayers:paired.length,preScore:mean(paired.map(r=>r.preScore)),postScore:mean(paired.map(r=>r.postScore))});
  }return all;
}
function phaseSummary(rows){return PHASES.map(p=>{const all=rows.filter(r=>r.phase===p.id),live=all.filter(r=>!r.ghost),low=live.filter(r=>r.total<r.enemyTotal),strict=live.filter(r=>r.total<=r.enemyTotal*.75),winner=all.filter(r=>r.rank===1);return{...p,playerTurns:all.length,combatTurns:live.length,ghostTurns:all.length-live.length,meanTier:mean(all.map(r=>r.level)),meanBody:mean(all.map(r=>r.total)),medianBody:median(all.map(r=>r.total)),meanTopShare:mean(all.map(r=>r.topShare)),lowerBodyTurns:low.length,lowerBodyScore:mean(low.map(r=>r.score)),lowerBodyWins:low.filter(r=>r.score===1).length,lowerBodyTies:low.filter(r=>r.score===.5).length,lower25Turns:strict.length,lower25Score:mean(strict.map(r=>r.score)),lower25Wins:strict.filter(r=>r.score===1).length,lower25Ties:strict.filter(r=>r.score===.5).length,championTurns:winner.length,championMeanTopShare:mean(winner.map(r=>r.topShare)),meanDiversity:mean(all.map(r=>r.diversity)),goldCapGains:all.reduce((n,r)=>n+r.goldCapGain,0),queuedRewards:all.reduce((n,r)=>n+r.rewards,0)};});}
module.exports={E,PHASES,ECHO,KEYS,phase,body,count,concentration,archetypes,historyTotals,retainedGains,median,mean,rng,bootstrapRate,cardTable,keyTransitions,phaseSummary};
