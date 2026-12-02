'use strict';
const E=require('../src/engine.js');
const TYPES=['buy','sell','sellHand','play','refresh','freeze','upgrade','reorder','discover','end'];
const FLAGS=['shield','poisonous','cleave','windfury','reborn','taunt','golden','allFamilies'];
const catalog=E.CARDS.concat(E.SPELLS||[]);
const cardIndex=new Map(catalog.map((c,i)=>[c.id,i]));
const squash=n=>Math.sign(n)*Math.log1p(Math.abs(n))/8;
const sum=(a,f)=>a.reduce((s,u)=>s+f(u),0);
const has=(u,f)=>u.allFamilies||E.getCard(u).family===f;
function counts(units){const a=Array(catalog.length).fill(0);for(const u of units)a[cardIndex.get(u.cardId)]+=1/3;return a;}
function stateFeatures(o){
  return Float64Array.from([
    squash(o.tide?.attack||1),squash(o.tide?.health||1),o.round/35,o.hp/40,o.gold/15,squash(o.freeRefreshes||0),o.goldCap/15,o.level/6,o.upgradeCost/10,+o.frozen,o.actionsLeft/48,
    o.board.length/7,o.hand.length/10,o.shop.length/6,o.discovery.length/3,
    squash(sum(o.board,u=>u.attack)),squash(sum(o.board,u=>u.health)),squash(sum(o.board,u=>u.cardId==='leviata'?(u.tidesReceived||0):0)),
    squash(sum(o.opponentBoard,u=>u.attack)),squash(sum(o.opponentBoard,u=>u.health)),
    o.publicPlayers.filter(p=>!p.dead).length/8,
    ...E.FAMILIES.map(f=>o.board.filter(u=>has(u,f.id)).length/7),
    ...E.FAMILIES.map(f=>+(o.preferredFamily===f.id)),
    ...FLAGS.map(k=>o.board.filter(u=>u[k]).length/7),...counts(o.board),...counts(o.hand)
  ]);
}
function body(u){
  if(!u)return Array(24).fill(0);
  const c=E.getCard(u);
  return [squash(u.attack),squash(u.health),c.tier/6,...FLAGS.map(k=>+!!u[k]),
    ...E.FAMILIES.map(f=>+has(u,f.id)),+E.PLAY_EFFECTS.has(c.effect),+E.DEATH_EFFECTS.has(c.effect),
    +E.END_EFFECTS.has(c.effect),+E.START_EFFECTS.has(c.effect),+!!u.tripleReward,squash(u.tidesReceived||0)];
}
function ordering(board){
  let score=0;
  board.forEach((u,i)=>{
    score+=(7-i)*((u.cleave?10:0)+(u.poisonous?3:0)+u.attack/10-(u.taunt?1:0));
    const effect=E.getCard(u).effect;
    if(effect==='spider')for(const v of (u.golden?[board[i-1],board[i+1]]:[board[i+1]]))if(v&&has(v,'insetos'))score+=v.poisonous?1:12;
    if(['alpha','cerberus'].includes(effect))for(const n of [board[i-1],board[i+1]])if(n&&has(n,'canideos'))score+=8;
  });return score;
}
function actionFeatures(o,a){
  const u=['buy'].includes(a.type)?o.shop[a.index]:['play','sellHand'].includes(a.type)?o.hand[a.index]:
    a.type==='discover'?o.discovery[a.index]:['sell','reorder'].includes(a.type)?o.board[a.index]:null;
  const ids=Array(catalog.length).fill(0);if(u)ids[cardIndex.get(u.cardId)]=1;
  const target=a.target===undefined?null:a.target===-1?u:o.board[a.target];
  const same=u?o.board.filter(v=>has(v,E.getCard(u).family)).length:0;
  const dupes=u?o.hand.concat(o.board).filter(v=>!v.golden&&v.cardId===u.cardId).length:0;
  const reordered=o.board.slice();if(a.type==='reorder')reordered.splice(a.slot,0,reordered.splice(a.index,1)[0]);
  return Float64Array.from([...TYPES.map(t=>+(a.type===t)),...ids,...body(u),...body(target),
    (a.index??0)/10,(a.slot??0)/7,(a.target??0)/7,same/7,dupes/3,
    a.type==='reorder'?(ordering(reordered)-ordering(o.board))/50:0,
    a.slot===undefined?0:+!!o.board[a.slot-1]?.taunt,a.slot===undefined?0:+!!o.board[a.slot]?.taunt]);
}
// Explicit, frozen starting prior. PPO learns residual logits on top of it.
// It is not a learned result and is retained in checkpoint metadata.
function priorLogits(o,actions){
  const p={board:o.board,hand:o.hand,family:o.preferredFamily,strategy:o.initialStrategy,goldCap:o.goldCap};
  const score=u=>E.scoreUnit(p,u),weak=o.board.length?Math.min(...o.board.map(score)):0;
  const strength=u=>score(u)+(o.board.concat(o.hand).filter(v=>!v.golden&&v.cardId===u.cardId).length>=2?45:0);
  const handBest=o.hand.length?Math.max(...o.hand.map(score)):-Infinity;
  const shopBest=o.shop.length?Math.max(...o.shop.map(strength)):-Infinity;
  const desired=Math.min(6,Math.floor((o.round+2)/3)+1),replace=o.board.length===7&&handBest>weak+1;
  return actions.map(a=>{
    const u=['play','sellHand'].includes(a.type)?o.hand[a.index]:a.type==='buy'?o.shop[a.index]:o.board[a.index];
    switch(a.type){
      case 'discover':return score(o.discovery[a.index])/9;
      case 'play':return 5+score(u)/20+(a.slot===o.board.length?.2:0)+(a.target===undefined?0:((a.target===-1?u:o.board[a.target]).attack+(a.target===-1?u:o.board[a.target]).health)/60);
      case 'buy':return (o.board.length<7?3:0)+(strength(u)-weak)/8-(o.hand.length?2:0);
      case 'sell':return replace?4+(weak-score(u))/5:-8+(weak-score(u))/6;
      case 'sellHand':return o.board.length===7&&score(u)<=weak&&o.hand.concat(o.board).filter(v=>v.cardId===u.cardId&&!v.golden).length<2?2:-8;
      case 'refresh':if(o.freeRefreshes>0)return 2;return o.gold>=4&&o.hand.length===0?(shopBest>weak+2?-3:1):-7;
      case 'upgrade':return o.level<desired&&o.board.length>=3?5:-5;
      case 'freeze':return !o.frozen&&o.shop.some(u=>o.board.concat(o.hand).filter(v=>v.cardId===u.cardId&&!v.golden).length>=2)&&o.gold<3?2:-9;
      case 'reorder':{const b=o.board.slice();b.splice(a.slot,0,b.splice(a.index,1)[0]);return -3+(ordering(b)-ordering(o.board))/5;}
      case 'end':return o.gold<3&&!(o.hand.length&&o.board.length<7)?1:-4;
      default:return 0;
    }
  }).map(x=>Math.max(-12,Math.min(12,x)));
}
const dummy={round:1,hp:40,gold:3,goldCap:10,level:1,upgradeCost:5,frozen:false,actionsLeft:48,board:[],hand:[],shop:[],discovery:[],opponentBoard:[],publicPlayers:[],preferredFamily:'neutros'};
module.exports={TYPES,FLAGS,stateFeatures,actionFeatures,priorLogits,STATE_SIZE:stateFeatures(dummy).length,ACTION_SIZE:actionFeatures(dummy,{type:'end'}).length};
