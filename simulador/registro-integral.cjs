'use strict';
// Future collections only. Importing this module never runs a match.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),z=require('node:zlib'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{createRequire}=require('node:module');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function archive(file,metadata){assert.ok(!fs.existsSync(file),'Arquivo já existe');fs.mkdirSync(path.dirname(file),{recursive:true});let seq=0,closed=false;const fd=fs.openSync(file,'wx');const emit=e=>{assert.ok(!closed);fs.writeSync(fd,JSON.stringify({seq:seq++,...e})+'\n');};emit({type:'manifest',...metadata});return {emit,close(result){emit({type:'complete',result});fs.fsyncSync(fd);fs.closeSync(fd);closed=true;const data=fs.readFileSync(file),compressed=file+'.gz';assert.ok(!fs.existsSync(compressed));fs.writeFileSync(compressed,z.gzipSync(data),{flag:'wx'});return {file,compressed,sha256:hash(data),compressedSha256:hash(fs.readFileSync(compressed)),records:seq};},abort(error){if(!closed){emit({type:'interrupted',message:String(error)});fs.fsyncSync(fd);fs.closeSync(fd);closed=true;}}};}
function instrument(source,emit){
 const marker='  return {DEFAULT_RULES,';assert.ok(source.includes(marker),'Motor sem ponto de instrumentação reconhecido');
 const names=['buyFor','playFor','sellFor','sellHand','onSale','fillShop','upgradeFor','discover','discoveryQueue','checkTriples','endEffects','botRecruit','nextRound','endTurn','refresh','freeze','reorder'];
 for(const n of names)assert.ok(source.includes('function '+n+'('),n);
 const injection=`
 let recordingState=null;
 const originalCreate=createGame;createGame=function(...args){const s=originalCreate(...args);recordingState=s;recordEvent({type:'initial',state:s});return s;};
 const recordState=(type,s,p,extra={})=>{if(s===recordingState)recordEvent({type,round:s.round,player:p?.id,...extra,state:s});};
 ${names.map(n=>`{const original=${n};${n}=function(...args){const s=args[0],p=args[1];recordState('before:${n}',s,p,{args:args.slice(2)});const result=original(...args);recordState('after:${n}',s,p,{result});return result;};}`).join('\n')}
 const originalPosition=botPosition;botPosition=function(ctx,p,...args){recordState('before:position',ctx.state,p);const result=originalPosition(ctx,p,...args);recordState('after:position',ctx.state,p);return result;};
 `;
 // Captures direct freeze/refresh decisions too, including loop boundaries.
 source=source.replace('while(steps++<90){',"while(steps++<90){recordState('decision',state,p,{step:steps});");
 const box={module:{exports:{}},recordEvent:emit};vm.runInNewContext(source.replace(marker,injection+marker),box);return box.module.exports;
}
function run({seed,games,out}){
 assert.ok(Number.isInteger(seed)&&seed>0&&Number.isInteger(games)&&games>0);assert.ok(!fs.existsSync(out),'Use uma pasta nova; não sobrescrever referências');fs.mkdirSync(out,{recursive:true});
 const files=['src/engine.js','simulador/simular.cjs','simulador/auditar.cjs','simulador/registro-integral.cjs'],sources=Object.fromEntries(files.map(f=>[f,hash(fs.readFileSync(f))]));for(const f of files){const dest=path.join(out,'sources',f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(f,dest);}
 const index={schema:1,kind:'complete-match-archive',sources,parameters:{seed,games,rules:{maxBoard:7,recruitSeconds:0},policy:'Adaptativo do motor arquivado'},matches:[]};
 for(let i=0;i<games;i++){
  const logger=archive(path.join(out,'partida-'+(seed+i)+'.jsonl'),{schema:1,seed:seed+i,sources,coverage:'Estado integral antes/depois de operações reais, decisões, mão/loja/campo, RNG e combate completo. Projeções internas excluídas.'});
  try{
   const E=instrument(fs.readFileSync('src/engine.js','utf8'),logger.emit),original=E.endTurn;E.endTurn=(state,options={})=>original(state,{...options,record:true,onCombat:info=>{logger.emit({type:'combat',round:state.round,rng:state.rng,...info});options.onCombat?.(info);}});
   const file=path.resolve('simulador/simular.cjs'),req=createRequire(file),box={module:{exports:{}},require:p=>p==='../src/engine.js'?E:req(p),__dirname:path.dirname(file),console,process};vm.runInNewContext(fs.readFileSync(file,'utf8'),box,{filename:file});
   const game=box.module.exports.runGame(seed+i,{trace:true,onText:()=>{}});index.matches.push({...logger.close(game),seed:seed+i,champion:game.champion.id,issues:game.issues.length});fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(index,null,2)+'\n');
  }catch(e){logger.abort(e);throw e;}
 }
 return index;
}
module.exports={archive,instrument,run};
if(require.main===module){const args=process.argv.slice(2),get=k=>args[args.indexOf('--'+k)+1];if(!args.includes('--games')||!args.includes('--seed')||!args.includes('--out'))throw Error('Uso futuro: node simulador/registro-integral.cjs --games N --seed N --out PASTA_NOVA');console.log(JSON.stringify(run({games:+get('games'),seed:+get('seed'),out:get('out')})));}
