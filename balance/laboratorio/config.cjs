'use strict';
// Roteiros editoriais explícitos. Não usam avaliadores nem decisões dos bots.
const compositions=[
 {id:'mares',name:'Marés',family:'Aquáticos',color:'#168ca5',
  identity:'Marés aprimoradas e reações permanentes; precisa de geração e alvos.',
  core:['caranguejo','tubarao','arraia','polvo'],strong:['tubarao','arraia','polvo','moreia','kraken'],
  steps:[[1,'peixe'],[3,'caranguejo'],[5,'tubarao'],[5,'arraia'],[7,'polvo'],[7,'orca'],[7,'agua-viva'],[9,'moreia','agua-viva'],[11,'kraken','peixe']],
  cycle:'peixe',cycleFrom:12,cycleReplace:'orca',targets:['tubarao','caranguejo','kraken'],
  order:['caranguejo','tubarao','arraia','moreia','polvo','kraken','orca','peixe']},
 {id:'matilha',name:'Matilha crescente',family:'Canídeos',color:'#b87917',
  identity:'Lobo Alfa fortalece dois vizinhos; Panda repete o crescimento.',
  core:['cao','dingo','lobo-alfa'],strong:['lobo-alfa','panda','lobo-ancestral'],
  steps:[[1,'cao'],[3,'filhote'],[5,'dingo'],[5,'husky'],[7,'lobo-alfa'],[7,'coiote'],[9,'panda'],[11,'lobo-ancestral','filhote']],
  cycle:'husky',cycleFrom:12,cycleReplace:'husky',targets:['lobo-ancestral','dingo','cao'],
  order:['cao','lobo-alfa','dingo','husky','lobo-ancestral','coiote','panda']},
 {id:'enxame',name:'Enxame',family:'Insetos',color:'#6c8a28',
  identity:'Invocações recebem Escudo e atributos; Rainha e Tatu ampliam o núcleo.',
  core:['abelha','escaravelho'],strong:['rainha','escaravelho','tatu'],
  steps:[[1,'formiga'],[3,'abelha'],[5,'casulo'],[5,'besouro'],[7,'escaravelho'],[9,'tatu'],[11,'rainha']],
  cycle:'cupim',cycleFrom:12,cycleReplace:'formiga',targets:['rainha','besouro','casulo','abelha'],
  order:['abelha','rainha','casulo','besouro','escaravelho','tatu','formiga','cupim']},
 {id:'mortes',name:'Mortes mistas',family:'Menagerie',color:'#9c668f',
  identity:'Suspiros de famílias diferentes, repetição do Tatu e bônus do Bisão.',
  core:['flamingo','casulo','tatu'],strong:['bisao','baleia','tatu'],
  steps:[[1,'filhote'],[3,'abelha'],[5,'casulo'],[5,'flamingo'],[7,'elefante'],[9,'tatu'],[9,'baleia'],[11,'bisao','filhote']],
  cycle:'elefante',cycleFrom:12,cycleReplace:'elefante',targets:['baleia','casulo','flamingo'],
  order:['baleia','flamingo','casulo','abelha','elefante','bisao','tatu']}
];
const scenarios=[
 {id:'direto',name:'Acesso direto',refreshes:0,description:'Peças elegíveis garantidas na primeira loja controlada; sem custo de procura.'},
 {id:'procura1',name:'1 renovação',refreshes:1,description:'Uma renovação paga antes da loja controlada em cada rodada de compras a partir da R3.'},
 {id:'procura2',name:'2 renovações',refreshes:2,description:'Duas renovações pagas antes da loja controlada em cada rodada de compras a partir da R3.'}
];
module.exports={schema:1,compositions,scenarios,upgradeRounds:[2,4,6,8,10],cyclesPerRound:2,
 rules:{maxBoard:7,startingHealth:40,maxGold:10,recruitSeconds:0},
 description:'Oito roteiros fixos (dois de cada composição), rotação dos assentos, até campeão. Ofertas controladas; nenhum avaliador, busca, escolha de alvo ou descoberta dos bots.'};
