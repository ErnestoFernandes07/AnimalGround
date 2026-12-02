'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function build(base){
 let s=base.replace(/\r\n/g,'\n');
 const replace=(a,b)=>{assert.ok(s.includes(a),'Contrato do motor mudou: '+a.slice(0,70));s=s.replace(a,b);};
 replace('  function botRecruit(state,p){',fs.readFileSync(path.join(__dirname,'decisions.js'),'utf8')+'\n  function botRecruit(state,p){');
 replace("policy:'search-v2-cards'","policy:'estrategista-v1',decisions:[],sequenceActions:0");
 const begin=s.indexOf('      // Beam of two purchases:'),end=s.indexOf('      // Recheck the most promising',begin);assert.ok(begin>0&&end>begin);
 s=s.slice(0,begin)+`      if(affordable.length&&p.level>=2){const choice=strategySearch(ctx,p,affordable,report);if(choice){best=choice.plan;gain=choice.gain;}}
`+s.slice(end);
 replace('gain>0&&!best.follow','gain>0&&!best.sequence');
 const a=s.indexOf('        if(best.follow&&'),b=s.indexOf('\n        continue;',a);assert.ok(a>0&&b>a);
 s=s.slice(0,a)+`        if(best.cycle)strategySellCycle(state,p,best,report);\n`+s.slice(b);
 replace("ctx.state.difficulty==='hard'?8:4","ctx.state.difficulty==='hard'?12:8");
 replace('  return {DEFAULT_RULES','  return {strategyInspect,DEFAULT_RULES');
 replace('best.player.board.length>p.board.length','!best.cycle&&best.player.board.length>p.board.length');
 return s;
}
module.exports={build};
if(require.main===module)fs.writeFileSync(path.join(__dirname,'frozen-v1.cjs'),build(fs.readFileSync(path.resolve(__dirname,'../../src/engine.js'),'utf8')));
