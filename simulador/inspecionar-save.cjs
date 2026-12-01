'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),E=require('../src/engine.js'),{audit,compact}=require('./auditar.cjs');
const args=process.argv.slice(2),file=args[0];
if(!file||file==='--help'){console.log('node simulador/inspecionar-save.cjs CAMINHO_DO_SAVE.json [--out relatorio.txt]\nLê uma cópia exportada pelo jogo, sem alterá-la. O save precisa conter a fase de combate.');process.exit(0);}
try{
  const bytes=fs.readFileSync(path.resolve(file)),state=JSON.parse(bytes),validation=E.validateState(state);
  let lines=[`SAVE ${path.basename(file)} SHA256=${crypto.createHash('sha256').update(bytes).digest('hex')}`];
  if(!validation.ok){lines.push('! SAVE_INVALIDO '+validation.message);process.exitCode=2;}
  else if(state.phase!=='combat')lines.push('Sem replay de combate neste save. Exporte durante o combate (pode pausá-lo) para analisar ataques e invocações.');
  else {const report=audit(state.combat);lines.push(`Rodada ${state.round} · ${report.events} eventos · ${report.issues.length} alertas`,...compact(state.combat,report));if(!state.combat.events.some(e=>e.type==='attackStart'))lines.push('Nota: replay antigo ou sem ataques; a auditoria de rotação exige eventos attackStart.');if(report.issues.length)process.exitCode=2;}
  const output=lines.join('\n')+'\n',i=args.indexOf('--out');if(i>=0){const dest=path.resolve(args[i+1]);if(path.extname(dest).toLowerCase()!=='.txt'||dest.toLowerCase()===path.resolve(file).toLowerCase())throw Error('Use um arquivo TXT diferente do save para o relatório.');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,output);console.log(dest);}else console.log(output);
}catch(e){console.error(e.message);process.exitCode=1;}
