'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const bots=[
 {id:'estrategista-v2',name:'Estrategista v2 · busca revisada',description:'Comparação de compras e sequências com avaliação revisada; sem composição-alvo. Referência experimental Marés.',source:'balance/estrategista-v2/decisions.js'},
 {id:'adaptativo-mares',name:'Adaptativo Famílias · regras atuais',description:'Busca atual com Marés, Águia, Pavão e pivôs de Aves. Requer regras atuais.',source:'src/engine.js'},
 {id:'estrategista-v1',name:'Estrategista v1 · sequências flexíveis',description:'Sequências e ciclos avaliados pelo motor, sem composição-alvo fixa.',source:'balance/estrategista/decisions.js'},
 {id:'tradicional-280',name:'Iniciante · Tradicional 2.8',description:'Pontuação simples, referência fraca adaptada às cartas 2.8.',source:'balance/baselines/2.8.0-tradicional.cjs',legacy:true},
 {id:'intermediario-280',name:'Intermediário · busca 2.7 adaptada',description:'Busca histórica 2.7 sob as mesmas regras escolhidas para o lobby.',source:'balance/baselines/2.7.0.cjs'},
 {id:'adaptativo-280',name:'Avançado · Adaptativo 2.8',description:'Busca de compras, posição, evolução e economia.',source:'balance/baselines/2.8.0.cjs'},
 {id:'arquiteto-v1',name:'Arquiteto v1 · composições',description:'Foco em núcleos e ciclos econômicos; experimental.',source:'balance/arquiteto/arquiteto-v1.cjs'},
 {id:'explorador-v1',name:'Explorador v1 · busca ampliada',description:'Mais simulações por decisão e proteção de motores; experimental.',source:'balance/explorador/frozen-v1.cjs'}
];
const defaults={name:'Minha comparação',games:100,seed:13000001,rotation:true,board:7,difficulty:'normal',rules:'current',workers:1,bots:Array(8).fill('adaptativo-mares')};
function validate(input){const c={...defaults,...input};assert.ok(typeof c.name==='string'&&c.name.trim().length>0&&c.name.length<=80,'Nome: 1–80 caracteres');for(const [k,min,max]of [['games',1,10000],['seed',1,4294957295],['board',5,10],['workers',1,4]])assert.ok(Number.isInteger(c[k])&&c[k]>=min&&c[k]<=max,k+' inválido');assert.ok(['current','frozen280'].includes(c.rules),'Regras inválidas');assert.ok(['easy','normal','hard'].includes(c.difficulty),'Busca inválida');assert.equal(typeof c.rotation,'boolean');assert.ok(Array.isArray(c.bots)&&c.bots.length===8&&c.bots.every(id=>bots.some(b=>b.id===id)),'Escolha exatamente oito bots');assert.ok(c.rules==='current'||!c.bots.some(id=>['adaptativo-mares','estrategista-v2'].includes(id)),'Adaptativo Marés e Estrategista v2 requerem regras atuais');return Object.fromEntries(Object.keys(defaults).map(k=>[k,c[k]]));}
function sources(rules){
 const ruleFile=rules==='current'?'src/engine.js':'balance/baselines/2.8.0.cjs',base=read(ruleFile),start='  // Conventional bounded search.',end='  function simulateCombat(';
 assert.ok(base.includes(start)&&base.includes(end),'Motor incompatível com o adaptador de políticas');
 const engines={};for(const b of bots){if(b.id==='estrategista-v2'){if(rules==='current')engines[b.id]=require('../../balance/estrategista-v2/build.cjs').build(base);continue;}if(b.id==='adaptativo-mares'){if(rules==='current')engines[b.id]=base;continue;}if(b.id==='estrategista-v1'){engines[b.id]=require('../../balance/estrategista/build.cjs').build(base);continue;}const original=read(b.source),prefix=b.id==='arquiteto-v1'?'  const ARCH_KEYS=':b.id==='explorador-v1'?'  const EXPLORER_CONFIG=':start;const i=original.indexOf(prefix),j=original.indexOf(end);assert.ok(i>=0&&j>i,b.id);engines[b.id]=base.slice(0,base.indexOf(start))+original.slice(i,j)+base.slice(base.indexOf(end));}
 for(const id of Object.keys(engines))engines[id]=require('./tide-adapter.cjs').adapt(engines[id]);
 return {ruleFile,base,engines,originals:Object.fromEntries([...new Set([ruleFile,'simulador/app/tide-adapter.cjs','balance/estrategista-v2/build.cjs','balance/estrategista-v2/config.json','balance/estrategista/build.cjs',...bots.map(b=>b.source)])].map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]))};
}
module.exports={root,bots,defaults,validate,sources,hash};
