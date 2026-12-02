'use strict';
// Current catalogue only. Does not run matches or apply pending proposals.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,sha}=require('./project-files.cjs'),E=require('../src/engine.js');
const jsonFile='docs/habilidades.json',mdFile='docs/habilidades.md';
function build(){
 const sources={engine:sha('src/engine.js'),generator:sha('scripts/cards-reference.cjs')};
 let old;try{old=JSON.parse(fs.readFileSync(path.join(root,jsonFile),'utf8'));}catch{}
 const date=old&&JSON.stringify(old.sources)===JSON.stringify(sources)?old.date:new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const cards=E.FAMILIES.flatMap(f=>E.CARDS.filter(c=>c.family===f.id&&!c.token).sort((a,b)=>a.tier-b.tier)).concat(E.CARDS.filter(c=>c.token),E.SPELLS||[]).map(c=>{
  const kind=c.type==='spell'?'habilidade':c.token?'gerado':'recrutável',canTriple=kind==='recrutável'||c.id==='token-alevino';
  return {id:c.id,name:c.name,family:c.family,tier:c.tier,kind,canTriple,base:kind==='habilidade'?null:{attack:c.attack,health:c.health},goldenBase:canTriple?{attack:2*c.attack,health:2*c.health}:null,keywords:c.keywords,effect:c.effect,normal:E.getCardText(c.id),golden:canTriple?E.getCardText(E.createUnit(c.id,'reference-'+c.id,true)):null};
 });
 return {type:'extração estruturada dos textos e atributos atuais do motor',version:require('../package.json').version,date,sources,counts:{all:cards.length,recruits:cards.filter(c=>c.kind==='recrutável').length,generated:cards.filter(c=>c.kind==='gerado').length,spells:cards.filter(c=>c.kind==='habilidade').length},cards};
}
function markdown(d){
 let out='# Habilidades de todas as cartas — referência atual\n\nTipo: extração estruturada de [src/engine.js](../src/engine.js), versão '+d.version+', '+d.date+'. Gerador: [cards-reference.cjs](../scripts/cards-reference.cjs). SHA-256 do motor: `'+d.sources.engine+'`. [JSON pesquisável](habilidades.json).\n\n';
 out+=d.counts.all+' definições: '+d.counts.recruits+' recrutáveis, '+d.counts.generated+' animais/fichas gerados e '+d.counts.spells+' habilidade. Textos normais e dourados são os exibidos pelo motor; descrições podem omitir condições internas. Consulte a [revisão de triplas](propostas/douradas-mares-v2.md) para observações, propostas e seu status. Este catálogo descreve apenas os textos do motor consultado.\n\n';
 out+='**Consulta econômica para agentes:** `node scripts/cards-reference.cjs --card caranguejo` devolve somente uma carta. `--list` mostra IDs, famílias e níveis. Para localizar texto, use `rg -n "caranguejo|tideCrab" docs/habilidades.md src/engine.js` e leia só o trecho encontrado. Não ler este catálogo inteiro para alterar uma carta.\n\n';
 out+='Regenerar: `node scripts/cards-reference.cjs`. Conferir sem escrever: `node scripts/cards-reference.cjs --check`. Este comando não simula partidas. A fusão conserva buffs permanentes além dos atributos básicos abaixo; invocações dependem da fonte, e Maré não possui atributos de combate. [Regras gerais](regras.md) · [manutenção](MANUTENCAO.md).\n\n';
 out+=E.FAMILIES.map(f=>'['+f.name+'](#'+f.id+')').join(' · ')+' · [Gerados e Maré](#gerados)\n\n';
 const section=(title,id,rows)=>{
  out+='<a id="'+id+'"></a>\n\n## '+title+'\n\n';
  for(const c of rows){out+='### '+c.name+' — `'+c.id+'`\n\n';
   out+=(c.kind==='habilidade'?'Habilidade gerada, sem nível de recrutamento.':'Nível '+c.tier+' · base '+c.base.attack+'/'+c.base.health+(c.goldenBase?' · base dourada '+c.goldenBase.attack+'/'+c.goldenBase.health: ' · ficha gerada; atributos finais dependem do invocador.'))+'\n\n';
   out+='- **Normal:** '+c.normal+'\n- **Dourada:** '+(c.golden||'Não forma tripla. '+(c.kind==='habilidade'?'É um recurso da mão.':'O invocador dourado define a força da ficha.'))+'\n';
   out+='- **Efeito no código:** `'+(c.effect||'sem efeito adicional')+'`'+(c.keywords.length?' · palavras-chave: `'+c.keywords.join('`, `')+'`':'')+'.\n\n';
  }
 };
 for(const f of E.FAMILIES)section(f.name,f.id,d.cards.filter(c=>c.family===f.id&&c.kind==='recrutável'));
 section('Animais gerados, fichas e Maré','gerados',d.cards.filter(c=>c.kind!=='recrutável'));
 return out;
}
function check(){const d=build();assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,jsonFile),'utf8')),d,'Catálogo de habilidades desatualizado; execute node scripts/cards-reference.cjs.');assert.equal(fs.readFileSync(path.join(root,mdFile),'utf8'),markdown(d),'Markdown de habilidades desatualizado.');return d.counts;}
function write(){const d=build();for(const [file,text]of [[jsonFile,JSON.stringify(d,null,2)+'\n'],[mdFile,markdown(d)]]){const p=path.join(root,file);if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!==text)fs.writeFileSync(p,text);}return d.counts;}
module.exports={build,markdown,check,write};
if(require.main===module){try{
 const args=process.argv.slice(2);
 if(args[0]==='--card'){const c=build().cards.find(c=>c.id===args[1]);assert.ok(c,'ID não encontrado; use --list.');console.log(JSON.stringify(c,null,2));}
 else if(args[0]==='--list')console.log(build().cards.map(c=>c.id+' | '+c.family+' | T'+c.tier+' | '+c.name).join('\n'));
 else if(args[0]==='--check')console.log(JSON.stringify({current:true,...check()}));
 else{assert.equal(args.length,0,'Opção desconhecida.');console.log(JSON.stringify({written:true,...write()}));}
 }catch(e){console.error(e.message);process.exitCode=1;}}
