'use strict';
// Apply only to a composed runtime. Historical policy files remain immutable.
function adapt(source){
 if(!source.includes('function castTideFor('))return source;
 if(!source.includes('if(isSpell(card))return fromHand?botTidePlan'))source=source.replace('function botPlanCard(ctx,p,card,fromHand=false,finance=false){','function botPlanCard(ctx,p,card,fromHand=false,finance=false){\n    if(isSpell(card))return fromHand?botTidePlan(ctx,p,card):null;');
 source=source.replace('function botPlayer(p){return {...p,board:', 'function botPlayer(p){return {...p,tide:{attack:1,health:1,krakenUses:0,...p.tide},board:');
 source=source.replace('if(i<0||p.board.length>=7)return false;', 'if(i<0||!isSpell(p.hand[i])&&p.board.length>=boardLimit(p))return false;');
 source=source.replace('if(i<0||p.board.length>=boardLimit(p))return false;', 'if(i<0||!isSpell(p.hand[i])&&p.board.length>=boardLimit(p))return false;');
 source=source.replace("function botSale(u){return 1+", "function botSale(u){if(isSpell(u))return 0;return 1+");
 source=source.replace('while(p.hand.length&&safety++<30){p.hand.sort', 'while(p.hand.length&&safety++<30){const spell=p.hand.findIndex(isSpell);if(spell>=0&&p.board.length){playFor(state,p,spell);continue;}if(p.hand.every(isSpell))break;p.hand.sort');
 // The legacy preview calls battlecries directly; isolate the player-wide upgrades.
 source=source.replace('const preview={...p,board,hand:[],turnRewards:[]}', 'const preview={...p,tide:{attack:1,health:1,krakenUses:0,...p.tide},board,hand:[],turnRewards:[]}');
 return source;
}
module.exports={adapt};
