'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {runGame}=require('../simulador/simular.cjs'),{sha,root}=require('../scripts/project-files.cjs');
const cases=[];const out=path.join(root,'simulador/execucoes/limites-280-9000001');fs.mkdirSync(out,{recursive:true});
for(let maxBoard=5;maxBoard<=10;maxBoard++)for(let i=0;i<4;i++){
 const seed=9000001+(maxBoard-5)*4+i,lines=[],g=runGame(seed,{trace:true,rules:{maxBoard,recruitSeconds:0},onText:line=>lines.push(line)});
 assert.equal(g.issues.length,0);assert.ok(g.champion.board.length<=maxBoard);assert.equal(g.tiebreak,false);
 fs.writeFileSync(path.join(out,'partida-'+seed+'.txt'),lines.join('\n'));
 cases.push({maxBoard,seed,rounds:g.rounds,combats:g.combats,audited:g.audited,alerts:g.issues.length,champion:g.champion});
 console.log('Campo '+maxBoard+' · seed '+seed+' · '+g.combats+' combates auditados.');
}
fs.copyFileSync(path.join(root,'src/engine.js'),path.join(out,'motor-executado.js'));
const report={version:'2.8.0',engineSha256:sha('src/engine.js'),toolSha256:sha('balance/verify-rule-lobbies.cjs'),games:cases.length,combats:cases.reduce((n,c)=>n+c.combats,0),alerts:0,cases,note:'Validação funcional por limite, quatro lobbies por opção; não demonstra equilíbrio comparável entre campos de tamanhos diferentes.'};
fs.writeFileSync(path.join(root,'docs/reports/limites-campo.json'),JSON.stringify(report,null,2)+'\n');
