(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FaunaEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FAMILIES = [
    {id:'felinos',name:'Felinos',color:'#e9af5b',description:'Ao jogar e legados de combate. Os efeitos vêm das cartas; a quantidade de felinos não concede bônus automático.'},
    {id:'canideos',name:'Canídeos',color:'#a0c9cf',description:'Vizinhos, invocações e recursos da matilha. Os efeitos vêm das cartas; a quantidade de canídeos não concede bônus automático.'},
    {id:'insetos',name:'Insetos',color:'#b2cc73',description:'Invocações, Escudo e Peçonha. Larvas são geradas somente por habilidades de cartas, sem bônus automático de família.'},
    {id:'aquaticos',name:'Aquáticos',color:'#79bade',description:'Produza Marés, aprimore suas magias e escolha os alvos. Crescimento coletivo e invocações/efeitos ao morrer; sem bônus automático pela quantidade de aquáticos.'},
    {id:'aves',name:'Aves',color:'#e1b2d9',description:'Ataque duplo, Renascer e grupos mistos. Escudo depende das cartas, sem bônus automático pela quantidade de aves.'},
    {id:'dragoes',name:'Dragões',color:'#c994ec',description:'Crescimento, geração e grupos mistos. Dano inicial depende das cartas, sem bônus automático pela quantidade de dragões.'},
    {id:'neutros',name:'Neutros',color:'#c5c0ab',description:'Economia, ecos e apoio a grupos mistos. Diversidade só concede efeitos quando uma carta os descreve.'}
  ];
  const CARDS = [];
  function card(id,name,family,tier,attack,health,text,keywords,effect,options={}) {
    CARDS.push({id,name,family,tier,attack,health,text,keywords:keywords||[],effect:effect||null,...options});
  }
  card("gatinho","Gatinho do Bosque","felinos",1,2,2,"Ao jogar: escolha um Felino para receber +1 de ataque. Pode escolher este animal.",[],"catSmall");
  card("cao","Cão de Guarda","canideos",1,3,3,"Sem habilidade própria.",[],null);
  card('formiga','Formiga Operária','insetos',1,1,2,'Último suspiro: invoca uma Larva 1/1. As invocações são básicas, sem herdar buffs.',[],'larva');
  card("peixe","Peixe-Palhaço","aquaticos",1,1,2,'Ao jogar: receba uma Maré.',[],'tideFish');
  card('pardal','Pardal Mensageiro','aves',1,2,2,'Ao jogar: escolha um aliado, inclusive este, para receber +1 de vida.',[],'birdSmall');
  card('dragonete','Dragonete de Brasa','dragoes',1,1,3,'Fim do turno: recebe +1 de ataque.',[],'emberGrow');
  card("tartaruga","Tartaruga Anciã","neutros",1,1,3,"Provocar. Ao jogar: reduza em 1 o custo da evolução atual da sua taverna, até o mínimo de zero.",["taunt"],"upgradeDiscount");
  card("lince","Lince das Neves","felinos",2,2,3,"Ao jogar: escolha outro Felino para receber +2/+2.",[],"catMedium");
  card("lobo","Lobo Cinzento","canideos",2,1,3,'Fim do turno: receba um Canídeo aleatório de até um nível abaixo da taverna, mínimo um, exceto Lobo Cinzento. Entrega na próxima taverna.',[],'wolfSupply');
  card('abelha','Abelha Sentinela','insetos',2,2,3,'Último suspiro: invoca duas Larvas 1/1. As invocações são básicas, sem herdar buffs.',[],'larvae');
  card('caranguejo','Caranguejo de Coral','aquaticos',2,2,4,'Provocar. A primeira Maré recebida por turno também concede +2 de vida permanente.',['taunt'],'tideCrab');
  card('camarao','Camarão das Correntes','aquaticos',2,1,3,'Depois que você jogar outro animal Aquático, receba uma Maré. Respeita as vagas da mão.',[],'tideShrimp');
  card('coruja','Coruja Sábia','aves',2,1,2,'Ao jogar: descubra uma Ave até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Coruja Sábia.',[],'owl');
  card("dragon-cobre","Dragão de Cobre","dragoes",2,3,3,"Ao jogar: escolha outro Dragão para receber +2/+2.",[],"copper");
  card('raposa','Raposa Mercadora','neutros',2,3,3,'Ao vender: recebe 2 moedas extras.',[],'merchant');
  card("pantera","Pantera da Sombra","felinos",3,3,3,"Ao jogar: escolha outro aliado para receber +3/+2.",[],"pantherGift");
  card("husky","Husky das Montanhas","canideos",3,3,4,"Ao jogar: seus até dois vizinhos Canídeos recebem +1/+1.",[],"husky");
  card('besouro','Besouro de Âmbar','insetos',3,2,5,'Escudo: ignora o primeiro dano recebido.', ['shield']);
  card('tubarao','Tubarão de Recife','aquaticos',3,4,3,'Ao receber uma Maré, ganha também +2 de ataque permanente, até três vezes por turno.',[],'tideShark');
  card('pelicano','Pelicano Pescador','aves',3,3,4,'Ao jogar: escolha outro aliado para receber +2 de vida. Se ele for Ave ou Aquático, também recebe +2 de ataque.',[],'pelican');
  card('dragon-ametista','Dragão de Ametista','dragoes',3,4,5,'Escudo.', ['shield']);
  card('capivara','Capivara Amigável','neutros',3,2,3,'Fim do turno: aumente seu limite de ouro em 1, até quinze. O ouro adicional é reposto nas próximas rodadas.',[],'goldReserve');
  card("tigre","Tigre da Aurora","felinos",4,4,4,"Ao jogar: seus outros Felinos recebem +2/+1.",[],"tiger");
  card('lobo-alfa','Lobo Alfa','canideos',4,2,4,'Fim do turno: seus vizinhos canídeos recebem +2/+2.',[],'alpha');
  card('vaga-lume','Vaga-lume Solar','insetos',4,2,3,'Fim do turno: receba um Inseto aleatório de até o nível da taverna, exceto Vaga-lume Solar. Entrega na próxima taverna.',[],'insectSupply');
  card("orca","Orca dos Mares","aquaticos",4,3,4,'Ao jogar: suas Marés concedem +1/+1 adicional pelo resto da partida.',[],'tideOrca');
  card('aguia','Águia Real','aves',4,4,4,'Ataque duplo. Depois que você jogar outra Ave, recebe +2/+1 permanente, até três vezes por turno.',['windfury'],'eagleFlock');
  card("dragon-coral","Dragão de Coral","dragoes",4,3,5,"Escudo. Fim do turno: recebe +1/+1 por outro Dragão aliado, até dois.",["shield"],"coral");
  card('elefante','Elefante Guardião','neutros',4,3,7,'Provocar. Ao jogar: escolha outro aliado para receber Provocar e +2 de vida.', ['taunt'],'elephant');
  card("leao","Leão da Savana","felinos",5,3,6,"Último suspiro: seus Felinos recebem +3/+3 neste combate.",[],"lion");
  card('cerbero','Cérbero Selvagem','canideos',5,5,6,'Início do combate: seus vizinhos canídeos recebem +4/+4.',[],'cerberus');
  card('louva-deus','Louva-a-deus Jade','insetos',5,3,4,'Peçonha: qualquer dano letaliza o alvo.', ['poisonous']);
  card('baleia','Baleia Estelar','aquaticos',5,4,8,'Último suspiro: invoca dois Peixinhos 3/3. Cada invocação herda uma vez os buffs permanentes do invocador.',[],'whale',{inheritSummonBuffs:true});
  card('fenix','Fênix do Alvorecer','aves',5,3,4,'Renascer. Ao jogar: escolha outra Ave para receber +2/+2 e Renascer permanentes. Renascer não acumula cargas.',['reborn'],'phoenixGift');
  card('dragon-esmeralda','Dragão de Esmeralda','dragoes',5,3,5,'Fim do turno: receba 1 dragão aleatório de até o nível da sua taverna na próxima rodada.',[],'dragonSupply');
  card('panda','Panda dos Ecos','neutros',5,2,4,'Seus efeitos de fim do turno ativam duas vezes. Apenas o maior multiplicador se aplica.',[],'echoEnd');
  card("dente-sabre","Dente-de-Sabre","felinos",6,5,6,"Escudo. Varredura. Ao jogar: descubra um Felino de nível três a cinco.",["shield","cleave"],"catDiscovery");
  card("fenrir","Fenrir da Lua","canideos",6,3,5,"Ao jogar: descubra um Canídeo de nível três até o nível da taverna (ou inferior se obtido cedo), exceto Fenrir. Fim do turno: prepare a mesma descoberta para a próxima taverna.",[],"wolfDiscovery");
  card('rainha','Rainha do Enxame','insetos',6,5,7,'Último suspiro: invoca três Soldados 4/4. Cada invocação herda uma vez os buffs permanentes do invocador.',[],'queen',{inheritSummonBuffs:true});
  card("leviata","Leviatã Abissal","aquaticos",6,3,9,"Provocar. Último suspiro: causa 3 de dano a todos os inimigos, mais 2 por Maré usada neste animal.",["taunt"],"leviathan");
  card('roc','Roc Celestial','aves',6,3,5,'Ataque duplo. Ao jogar: descubra uma Ave de nível três até sua taverna, sem ultrapassá-la, exceto Roc. Início do combate: as duas primeiras outras Aves recebem Escudo, +3/+3 e Ataque duplo neste combate.',['windfury'],'roc');
  card("dragon-ancestral","Dragão Ancestral","dragoes",6,3,6,"Ao jogar: seus outros Dragões recebem +2/+2. Fim do turno: seus outros Dragões recebem +1/+1.",[],"ancient");
  card('cervo','Cervo da Alvorada','neutros',5,2,5,'Seus efeitos de início do combate ativam duas vezes. Apenas o maior multiplicador se aplica.',[],'echoStart');
  // Expansão: duas linhas de composição por família; Camarão amplia a geração Aquática.
  card("gato-deserto","Gato do Deserto","felinos",1,2,3,"Ao jogar: escolha um aliado de outra família para receber +1/+1.",[],"desertCat");
  card("jaguatirica","Jaguatirica dos Ecos","felinos",2,2,3,"Último suspiro: o primeiro aliado sobrevivente à sua direita recebe +2/+2 neste combate.",[],"ocelot");
  card('guepardo','Guepardo Veloz','felinos',3,4,4,'Ataque duplo.',['windfury']);
  card("sucuarana","Suçuarana Mentora","felinos",4,3,5,"Depois que você jogar um Felino, dê +1/+1 aos dois outros Felinos com menor vida que já estavam no campo.",[],"catMentor");
  card("onca","Onça dos Espíritos","felinos",5,3,5,"Último suspiro: dois aliados de famílias diferentes recebem +4/+4 neste combate.",[],"jaguar");
  card('leoa','Leoa Matriarca','felinos',6,3,5,'Quando outro aliado morre, três outros felinos recebem um sexto do ataque e da vida de recrutamento desta Leoa, arredondado para cima.',[],'lioness');
  card('filhote','Filhote da Matilha','canideos',1,1,2,'Último suspiro: invoca um Lobinho 2/2. As invocações são básicas, sem herdar buffs.',[],'pup');
  card('chacal','Chacal do Ocaso','canideos',2,2,3,'Último suspiro: seus canídeos recebem +2 de ataque neste combate.',[],'jackal');
  card('dingo','Dingo Protetor','canideos',3,2,3,'Seus canídeos invocados recebem +4/+4 neste combate.',[],'dingo');
  card('coiote','Coiote dos Ecos','canideos',4,3,5,'Último suspiro: invoca dois Lobinhos 3/3. As invocações são básicas, sem herdar buffs.',[],'coyote');
  card('raposa-artica','Raposa Ártica','canideos',5,4,6,'Quando outro canídeo morre, outros canídeos recebem um quarto do ataque e da vida de recrutamento desta Raposa, arredondado para cima.',[],'arcticFox');
  card('lobo-ancestral','Lobo Ancestral','canideos',6,5,7,'Último suspiro: invoca dois Lobos Espirituais 7/7 com Provocar. Cada invocação herda uma vez os buffs permanentes do invocador.',[],'spiritWolf',{inheritSummonBuffs:true});
  card("cupim","Cupim Construtor","insetos",1,1,2,"Ao jogar: escolha um Inseto para receber +1/+1. Pode escolher este animal.",[],"termite");
  card('libelula','Libélula das Pontes','insetos',2,1,1,'Ao jogar: descubra um Inseto até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Libélula das Pontes.',[],'dragonfly');
  card('casulo','Casulo Guardião','insetos',3,1,5,'Provocar. Renascer.',['taunt','reborn']);
  card('escaravelho','Escaravelho Nutriz','insetos',4,2,4,'Seus insetos invocados recebem +7/+7 e Escudo neste combate.',[],'scarab');
  card('aranha','Aranha Tecelã','insetos',5,4,6,'Início do combate: o vizinho imediato à sua direita, se for Inseto, recebe Escudo e Peçonha.',[],'spider');
  card("mariposa","Mariposa de Jade","insetos",6,2,4,"Início do combate: seus outros Insetos recebem +6/+6. Os que tiverem Escudo ou Peçonha também recebem Renascer.",[],"moth");
  card("cavalo-marinho","Cavalo-Marinho","aquaticos",1,2,1,"Ao vender: adicione um Alevino 2/2 sem habilidade à sua mão.",[],"sellFry");
  card('agua-viva','Água-Viva Luminosa','aquaticos',2,1,3,'Último suspiro: prepare uma Maré para a próxima taverna.',[],'tideJelly');
  card('arraia','Arraia da Maré','aquaticos',3,2,4,'Sempre que você usar uma Maré em outro Aquático, recebe +1/+1 permanente.',[],'tideRay');
  card('polvo','Polvo dos Abismos','aquaticos',3,1,4,'Fim do turno: suas Marés concedem +1 de ataque adicional pelo resto da partida.',[],'tideOctopus');
  card('moreia','Moreia das Profundezas','aquaticos',5,3,5,'Ao jogar: receba duas Marés. Fim do turno: prepare duas Marés para a próxima taverna.',[],'tideMoray');
  card("kraken","Kraken das Marés","aquaticos",6,3,5,'Ao jogar: receba duas Marés. Nas primeiras três Marés usadas em Aquáticos por turno, os Aquáticos além do alvo recebem +2/+2, incluindo este Kraken. Apenas o Kraken mais forte reage.',[],'tideKraken');
  card('pica-pau','Pica-Pau Ritmista','aves',1,2,2,'Ao jogar: o custo da sua evolução atual diminui em 1. Não acumula para o próximo nível.',[],'upgradeDiscount');
  card("beija-flor","Beija-Flor Viajante","aves",2,2,3,"Ao jogar: receba uma renovação gratuita. Se houver pelo menos três famílias no seu campo, um aliado de cada outra família recebe +1 de ataque.",[],"hummingbird");
  card('flamingo','Flamingo das Lagoas','aves',3,2,4,'Último suspiro: invoca duas Plumas 3/2. As invocações são básicas, sem herdar buffs.',[],'flamingo');
  card('pavao','Pavão Inspirador','aves',4,2,4,'Nas primeiras três outras Aves jogadas por turno, sua outra Ave de menor vida que já estava no campo recebe +2/+2. Se ela tiver Escudo ou Ataque duplo, também recebe +1 de ataque. Empates seguem a ordem do campo.',[],'peacock');
  card('abutre','Abutre do Retorno','aves',5,3,4,'Quando outro aliado é invocado ou renasce, ele e este recebem +6/+4 neste combate.',[],'vulture');
  card('garca','Garça dos Ciclos','aves',6,4,6,'Início do combate: os dois primeiros aliados sem Renascer, de outras famílias diferentes, recebem Renascer e +5/+5.',[],'heron');
  card("dragon-musgo","Dragão de Musgo","dragoes",1,1,3,"Ao jogar: receba uma renovação gratuita.",[],"moss");
  card('dragon-areia','Dragão de Areia','dragoes',2,2,2,'Último suspiro: na próxima taverna, descubra um Dragão até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Dragão de Areia.',[],'sand');
  card('dragon-nevoa','Dragão de Névoa','dragoes',3,3,4,'Ao jogar: escolha um aliado de outra família para receber +2/+2.',[],'mist');
  card('dragon-tempestade','Dragão da Tempestade','dragoes',4,3,5,'Sempre que jogar um animal de outra família, recebe +2/+2.',[],'storm');
  card("dragon-rubi","Dragão de Rubi","dragoes",5,2,5,"Início do combate: causa 1 de dano a todos os inimigos por família diferente no grupo, até cinco famílias.",[],"ruby");
  card("dragon-prismatico","Dragão Prismático","dragoes",6,3,5,"Depois que você jogar um animal de outra família, dê +1/+1 a um aliado que já estava no campo de cada família diferente, até cinco aliados.",[],"prismatic");
  card('ornitorrinco','Ornitorrinco Curioso','neutros',2,1,1,'Todas as famílias. Conta como uma criatura para diversidade.',['allFamilies']);
  card('javali','Javali dos Encontros','neutros',3,3,4,'Quando outro aliado morre, um aliado de outra família recebe +2/+1 neste combate.',[],'boar');
  card("quimera","Quimera dos Reinos","neutros",4,3,4,"Todas as famílias. Provocar. Conta como uma criatura para diversidade.",["allFamilies","taunt"],null);
  card('sagui','Sagui dos Ecos','neutros',5,2,4,'Seus efeitos Ao jogar ativam duas vezes. Apenas o maior multiplicador se aplica.',[],'echoPlay');
  card('tatu','Tatu Ancestral','neutros',5,2,5,'Seus Últimos suspiros ativam duas vezes enquanto este aliado vive. Apenas o maior multiplicador se aplica.',[],'echoDeath');
  card('bisao','Bisão das Alianças','neutros',6,3,6,'Quando outro aliado morre, um aliado de cada outra família recebe +3/+4 neste combate.',[],'bison');
  card('token-larva','Larva','insetos',1,1,1,'Invocação.');
  card('token-peixe','Peixinho','aquaticos',1,3,3,'Invocação.');
  card('token-soldado','Soldado do Enxame','insetos',1,4,4,'Invocação.');
  card('token-lobinho','Lobinho','canideos',1,2,2,'Invocação.');
  card('token-espirito','Lobo Espiritual','canideos',1,7,7,'Invocação. Provocar.',['taunt']);
  card('token-pluma','Pluma','aves',1,3,2,'Invocação.');
  card('token-alevino','Alevino','aquaticos',1,2,2,'Criatura gerada na mão. Sem habilidade. Não aparece na loja.');
  CARDS.filter(c=>c.id.indexOf('token-')===0).forEach(c=>c.token=true);
  const INDEX=Object.fromEntries(CARDS.map(c=>[c.id,c]));
  const SPELLS=[{id:'spell-mare',name:'Maré',family:'aquaticos',tier:0,attack:0,health:1,keywords:[],effect:'tideSpell',type:'spell',token:true,text:'Habilidade de custo zero. Escolha um aliado de qualquer família para receber atributos permanentes. Começa em +1/+1; Orca e Polvo aprimoram suas Marés sem teto de balanceamento. Não é animal, não forma tripla e descartar não concede ouro.'}];
  SPELLS.forEach(c=>{INDEX[c.id]=c;});
  function economicTier(level){return Math.min(level,Math.max(2,level-1));}
  function economicDiscovery(u,level=2){const c=getCard(u);return {kind:'discover',tier:economicTier(level),atMost:true,family:c.family,exclude:[c.id],source:c.name};}
  function isSpell(u){return getCard(u)?.type==='spell';}
  function tidePower(p){return {attack:p.tide?.attack??1,health:p.tide?.health??1};}
  function leviathanDamage(u){return Math.min(9999,(u.golden?2:1)*(3+2*(u.tidesReceived||0)));}
  function ensureTide(p){return p.tide??={attack:1,health:1,krakenUses:0};}
  // A temporary reservation is never serialized, and applies equally to real plays and previews.
  const tripleReservations=new WeakMap();
  function reservedHand(state,p){return p.hand.length+(tripleReservations.get(p)||0)+(p.turnRewards?.length||0)+(p.id===state.humanId?(state.pendingRewards||0):(p.externalRecruit?.pendingRewards||0));}
  function generateTides(state,p,n){let received=0;for(;received<n&&reservedHand(state,p)<10;received++)p.hand.push(unit(state,'spell-mare'));if(received<n&&p.id===state.humanId)appendLog(state,'Mão cheia ou reservada: '+(n-received)+' Maré(s) não recebida(s).');}
  function upgradeTides(p,a,h){const t=ensureTide(p);t.attack=Math.min(9999,t.attack+a);t.health=Math.min(9999,t.health+h);}
  function castTideFor(state,p,index,targetUid){
    const spell=p.hand[index],target=p.board.find(u=>u.uid===targetUid);
    if(!isSpell(spell)||!target)return fail('Escolha um aliado do seu campo para receber a Maré.');
    const power=tidePower(p);p.hand.splice(index,1);
    target.tidesReceived=Math.min(9999,(target.tidesReceived||0)+1);
    withBuffSource(spell,'spell','permanent',()=>buff(target,power.attack,power.health));
    if(target.golden&&getCard(target).effect==='tideCrab')withBuffSource(target,'spellReaction','permanent',()=>buff(target,power.attack,power.health));
    for(const u of p.board){const e=getCard(u).effect,m=u.golden?2:1,used=u.tideUses||0;
      const crab=e==='tideCrab'&&u===target&&used<1,shark=e==='tideShark'&&u===target&&used<3,ray=e==='tideRay'&&u!==target&&hasFamily(target,'aquaticos');
      if(crab||shark||ray){if(!ray)u.tideUses=used+1;withBuffSource(u,'spellReaction','permanent',()=>buff(u,shark?2*m:ray?m:0,crab?2*m:ray?m:0));}
    }
    const kraken=p.board.filter(u=>getCard(u).effect==='tideKraken').sort((a,b)=>Number(b.golden)-Number(a.golden))[0],t=ensureTide(p);
    if(kraken&&hasFamily(target,'aquaticos')&&t.krakenUses<3){t.krakenUses++;const m=kraken.golden?2:1;withBuffSource(kraken,'spellReaction','permanent',()=>eligible(p.board,'aquaticos',target).forEach(u=>buff(u,2*m,2*m)));}
    const strength=target.golden&&getCard(target).effect==='tideCrab'?2:1;return ok('Maré: +'+(power.attack*strength)+'/+'+(power.health*strength)+' em '+getCard(target).name+'.');
  }

  // Explicit golden effects: counts, caps, keywords and numerical strength are independent.
  const GOLDEN_TEXT={
  "catSmall": "Ao jogar: escolha um Felino para receber +2 de ataque. Pode escolher este animal.",
  "larva": "Último suspiro: invoca uma Larva 2/2. As invocações são básicas, sem herdar buffs.",
  "tideFish": "Ao jogar: receba duas Marés.",
  "birdSmall": "Ao jogar: escolha um aliado, inclusive este, para receber +2 de vida.",
  "emberGrow": "Fim do turno: recebe +2 de ataque.",
  "upgradeDiscount": "Ao jogar: reduza em 2 o custo da evolução atual da sua taverna, até o mínimo de zero. Não acumula para o próximo nível.",
  "catMedium": "Ao jogar: escolha outro Felino para receber +4/+4.",
  "wolfSupply": "Fim do turno: receba dois Canídeos aleatórios de até um nível abaixo da taverna, mínimo um, exceto Lobo Cinzento. Entrega na próxima taverna.",
  "larvae": "Último suspiro: invoca duas Larvas 2/2. As invocações são básicas, sem herdar buffs.",
  "tideCrab": "Provocar. Cada Maré aplicada a este animal concede o dobro dos atributos. A primeira por turno também concede +4 de vida permanente.",
  "tideShrimp": "Depois que você jogar outro animal Aquático, receba duas Marés. Respeita as vagas da mão.",
  "owl": "Ao jogar: descubra duas Aves até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Coruja Sábia.",
  "copper": "Ao jogar: escolha outro Dragão para receber +4/+4.",
  "merchant": "Ao vender: recebe 4 moedas extras.",
  "pantherGift": "Ao jogar: escolha outro aliado para receber +6/+4.",
  "husky": "Ao jogar: seus até dois vizinhos Canídeos recebem +2/+2.",
  "tideShark": "Ao receber uma Maré, ganha também +4 de ataque permanente, até três vezes por turno.",
  "pelican": "Ao jogar: escolha outro aliado para receber +4 de vida. Se ele for Ave ou Aquático, também recebe +4 de ataque.",
  "goldReserve": "Fim do turno: aumente seu limite de ouro em 2, até cinco acima do limite inicial da sala. O ouro adicional é reposto nas próximas rodadas.",
  "tiger": "Ao jogar: seus outros Felinos recebem +4/+2.",
  "alpha": "Fim do turno: seus vizinhos Canídeos recebem +4/+4.",
  "insectSupply": "Fim do turno: receba dois Insetos aleatórios de até o nível da taverna, exceto Vaga-lume Solar. Entrega na próxima taverna.",
  "tideOrca": "Ao jogar: suas Marés concedem +2/+2 adicional pelo resto da partida.",
  "eagleFlock": "Ataque duplo. Depois que você jogar outra Ave, recebe +4/+2 permanente, até três vezes por turno.",
  "coral": "Escudo. Fim do turno: recebe +2/+2 por outro Dragão aliado, até dois.",
  "elephant": "Provocar. Ao jogar: escolha outro aliado para receber Provocar e +4 de vida.",
  "lion": "Último suspiro: seus Felinos recebem +6/+6 neste combate.",
  "cerberus": "Início do combate: seus vizinhos Canídeos recebem +8/+8.",
  "whale": "Último suspiro: invoca dois Peixinhos 6/6. Cada invocação herda uma vez os buffs permanentes do invocador.",
  "phoenixGift": "Renascer. Ao jogar: escolha outra Ave para receber +4/+4 e Renascer permanentes. Renascer não acumula cargas.",
  "dragonSupply": "Fim do turno: receba dois Dragões aleatórios de até o nível da sua taverna na próxima rodada.",
  "echoEnd": "Seus efeitos de fim do turno ativam três vezes. Apenas o maior multiplicador se aplica.",
  "catDiscovery": "Escudo. Varredura. Ao jogar: descubra dois Felinos de nível três a cinco.",
  "wolfDiscovery": "Ao jogar: descubra dois Canídeos de nível três até o nível da taverna (ou inferior se obtido cedo), exceto Fenrir. Fim do turno: prepare duas dessas descobertas para a próxima taverna.",
  "queen": "Último suspiro: invoca três Soldados 8/8. Cada invocação herda uma vez os buffs permanentes do invocador.",
  "leviathan": "Provocar. Último suspiro: causa 6 de dano a todos os inimigos, mais 4 por Maré usada neste animal. A tripla soma as Marés das três cópias.",
  "roc": "Ataque duplo. Ao jogar: descubra duas Aves de nível três até sua taverna, sem ultrapassá-la, exceto Roc. Início do combate: as duas primeiras outras Aves recebem Escudo, +6/+6 e Ataque duplo neste combate.",
  "ancient": "Ao jogar: seus outros Dragões recebem +4/+4. Fim do turno: seus outros Dragões recebem +2/+2.",
  "echoStart": "Seus efeitos de início do combate ativam três vezes. Apenas o maior multiplicador se aplica.",
  "desertCat": "Ao jogar: escolha um aliado de outra família para receber +2/+2.",
  "ocelot": "Último suspiro: o primeiro aliado sobrevivente de cada lado recebe +2/+2 neste combate. Considera os lados antes das mortes simultâneas; não redistribui o bônus se faltar um lado.",
  "catMentor": "Depois que você jogar um Felino, dê +2/+2 aos dois outros Felinos com menor vida que já estavam no campo.",
  "jaguar": "Último suspiro: dois aliados de famílias diferentes recebem +8/+8 neste combate.",
  "lioness": "Quando outro aliado morre, até três outros Felinos recebem o dobro de um sexto do ataque e da vida de recrutamento desta Leoa, arredondando cada fração para cima antes de dobrar. Bônus apenas neste combate.",
  "pup": "Último suspiro: invoca um Lobinho 4/4. As invocações são básicas, sem herdar buffs.",
  "jackal": "Último suspiro: seus Canídeos recebem +4 de ataque neste combate.",
  "dingo": "Seus Canídeos invocados recebem +8/+8 neste combate.",
  "coyote": "Último suspiro: invoca dois Lobinhos 6/6. As invocações são básicas, sem herdar buffs.",
  "arcticFox": "Quando outro Canídeo morre, outros Canídeos recebem o dobro de um quarto do ataque e da vida de recrutamento desta Raposa, arredondando cada fração para cima antes de dobrar. Bônus apenas neste combate.",
  "spiritWolf": "Último suspiro: invoca dois Lobos Espirituais 14/14 com Provocar. Cada invocação herda uma vez os buffs permanentes do invocador.",
  "termite": "Ao jogar: escolha um Inseto para receber +2/+2. Pode escolher este animal.",
  "dragonfly": "Ao jogar: descubra dois Insetos até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Libélula das Pontes.",
  "scarab": "Seus Insetos invocados recebem +14/+14 e Escudo neste combate.",
  "spider": "Início do combate: cada vizinho imediato, à esquerda e à direita, que for Inseto recebe Escudo e Peçonha.",
  "moth": "Início do combate: seus outros Insetos recebem +12/+12. Os que tiverem Escudo ou Peçonha também recebem Renascer.",
  "sellFry": "Ao vender: adicione dois Alevinos 2/2 sem habilidade à sua mão.",
  "tideJelly": "Último suspiro: prepare duas Marés para a próxima taverna.",
  "tideRay": "Sempre que você usar uma Maré em outro Aquático, recebe +2/+2 permanente.",
  "tideOctopus": "Fim do turno: suas Marés concedem +2 de ataque adicional pelo resto da partida.",
  "tideMoray": "Ao jogar: receba quatro Marés. Fim do turno: prepare quatro Marés para a próxima taverna.",
  "tideKraken": "Ao jogar: receba quatro Marés. Nas primeiras três Marés usadas em Aquáticos por turno, os Aquáticos além do alvo recebem +4/+4, incluindo este Kraken. Apenas o Kraken mais forte reage.",
  "hummingbird": "Ao jogar: receba duas renovações gratuitas. Se houver pelo menos três famílias no seu campo, um aliado de cada outra família recebe +2 de ataque.",
  "flamingo": "Último suspiro: invoca duas Plumas 6/4. As invocações são básicas, sem herdar buffs.",
  "peacock": "Nas primeiras três outras Aves jogadas por turno, sua outra Ave de menor vida que já estava no campo recebe +4/+4. Se ela tiver Escudo ou Ataque duplo, também recebe +2 de ataque. Empates seguem a ordem do campo.",
  "vulture": "Quando outro aliado é invocado ou renasce, ele e este recebem +12/+8 neste combate.",
  "heron": "Início do combate: os dois primeiros aliados sem Renascer, de outras famílias diferentes, recebem Renascer e +10/+10.",
  "moss": "Ao jogar: receba duas renovações gratuitas.",
  "sand": "Último suspiro: na próxima taverna, descubra dois Dragões até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Dragão de Areia.",
  "mist": "Ao jogar: escolha um aliado de outra família para receber +4/+4.",
  "storm": "Sempre que jogar um animal de outra família, recebe +4/+4.",
  "ruby": "Início do combate: causa 2 de dano a todos os inimigos por família diferente no grupo, até cinco famílias.",
  "prismatic": "Depois que você jogar um animal de outra família, dê +2/+2 a um aliado que já estava no campo de cada família diferente, até cinco aliados.",
  "boar": "Quando outro aliado morre, um aliado de outra família recebe +4/+2 neste combate.",
  "echoPlay": "Seus efeitos Ao jogar ativam três vezes. Apenas o maior multiplicador se aplica.",
  "echoDeath": "Seus Últimos suspiros ativam três vezes enquanto este aliado vive. Apenas o maior multiplicador se aplica.",
  "bison": "Quando outro aliado morre, um aliado de cada outra família recebe +6/+8 neste combate."
};
  // Summon inheritance is opt-in per card; text and execution share the same flag.
  function getCardText(value,compact=false){
    const c=getCard(value)||getCard(value?.id);let text=value.golden&&c.effect?GOLDEN_TEXT[c.effect]||c.text:c.text;
    if(value.golden&&c.id==='tartaruga')text='Provocar. '+text;
    if(c.keywords.includes('reborn')||['phoenixGift','heron','moth'].includes(c.effect))text+=' Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.';
    if(c.effect==='leviathan'&&value.tidesReceived!==undefined)text+=' Marés recebidas: '+value.tidesReceived+'. Dano atual: '+leviathanDamage(value)+'.';
    return text;
  }
  const RECRUITS=CARDS.filter(c=>!c.token);
  const STRATEGIES=[
    {id:'felinos-jogar',family:'felinos',name:'Caçada coordenada',plan:'ao jogar',core:['dente-sabre','leoa','tigre','sucuarana','sagui','guepardo'],cycle:['lince','pantera','tigre','gato-deserto']},
    {id:'felinos-morte',family:'felinos',name:'Legado dos espíritos',plan:'morte',core:['leao','onca','leoa','dente-sabre','tatu','sucuarana'],cycle:['lince','tigre','gato-deserto']},
    {id:'canideos-turno',family:'canideos',name:'Matilha crescente',plan:'fim do turno e descobertas',core:['lobo-ancestral','lobo-alfa','fenrir','cerbero','panda','cervo'],cycle:['husky','chacal','filhote']},
    {id:'canideos-morte',family:'canideos',name:'Matilha ancestral',plan:'invocação',core:['lobo-ancestral','coiote','raposa-artica','dingo','tatu','fenrir'],cycle:['filhote','chacal','husky']},
    {id:'insetos-enxame',family:'insetos',name:'Enxame nutrido',plan:'invocação',core:['rainha','rainha','escaravelho','casulo','tatu','vaga-lume'],cycle:['cupim','libelula','ornitorrinco']},
    {id:'insetos-carapaca',family:'insetos',name:'Carapaça venenosa',plan:'escudo, peçonha e início do combate',core:['casulo','besouro','aranha','louva-deus','mariposa','cervo'],cycle:['cupim','libelula','ornitorrinco']},
    {id:'aquaticos-jogar',family:'aquaticos',name:'Marés de crescimento',plan:'Marés e crescimento coletivo',core:['kraken','camarao','moreia','arraia','polvo','caranguejo'],cycle:['peixe','orca','pelicano','cavalo-marinho']},
    {id:'aquaticos-morte',family:'aquaticos',name:'Profundezas explosivas',plan:'Marés e ao morrer',core:['leviata','baleia','agua-viva','moreia','tatu','kraken'],cycle:['peixe','pelicano','orca']},
    {id:'aves-ataque',family:'aves',name:'Bando de assalto',plan:'ciclos de Aves, escudos e ataques duplos',core:['roc','aguia','pavao','fenix','cervo','pelicano'],cycle:['beija-flor','coruja','pardal']},
    {id:'aves-retorno',family:'aves',name:'Ciclo das plumas',plan:'renascer e menagerie',core:['abutre','fenix','flamingo','tatu','garca','roc'],cycle:['beija-flor','coruja','elefante']},
    {id:'dragoes-turno',family:'dragoes',name:'Ninhada ancestral',plan:'fim do turno e geração de cartas',core:['dragon-esmeralda','dragon-coral','dragon-ancestral','cervo','panda','dragon-rubi'],cycle:['dragon-cobre','dragon-musgo','dragon-ancestral']},
    {id:'dragoes-misto',family:'dragoes',name:'Prisma dos reinos',plan:'ao jogar, início do combate e menagerie',core:['dragon-rubi','dragon-prismatico','dragon-tempestade','cervo','roc','ornitorrinco'],cycle:['beija-flor','pelicano','elefante']},
    {id:'neutros-turno',family:'neutros',name:'Jardim dos ecos',plan:'fim do turno, economia e menagerie',core:['panda','dragon-coral','dragon-ancestral','capivara','lobo-alfa','ornitorrinco'],cycle:['elefante','coruja','beija-flor']},
    {id:'neutros-morte',family:'neutros',name:'Pacto dos retornos',plan:'morte e menagerie',core:['bisao','casulo','tatu','rainha','baleia','flamingo'],cycle:['beija-flor','coruja','elefante']}
  ];
  const DEFAULT_RULES=Object.freeze({maxBoard:7,recruitSeconds:0,startingHealth:40,maxGold:10});
  function normalizeRules(r={}){return {maxBoard:Number.isInteger(r.maxBoard)&&r.maxBoard>=5&&r.maxBoard<=10?r.maxBoard:7,recruitSeconds:[0,60,120].includes(r.recruitSeconds)?r.recruitSeconds:0,startingHealth:Number.isInteger(r.startingHealth)&&r.startingHealth>=10&&r.startingHealth<=100?r.startingHealth:40,maxGold:Number.isInteger(r.maxGold)&&r.maxGold>=5&&r.maxGold<=20?r.maxGold:10};}
  function boardLimit(value){return normalizeRules(value?.rules||{maxBoard:value?.boardLimit}).maxBoard;}
  const UPGRADE_COSTS=[0,5,7,8,9,10,0];
  const SHOP_SIZE=[0,3,4,4,5,5,6];
  const HEROES=[
    ['bot-1','Aurora','🦊','felinos'],['bot-2','Bento','🐺','canideos'],
    ['bot-3','Íris','🦋','insetos'],['bot-4','Maré','🐙','aquaticos'],
    ['bot-5','Olívia','🦉','aves'],['bot-6','Draco','🐲','dragoes'],['bot-7','Nilo','🐼','neutros']
  ];
  let externalUid=0;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const ok=message=>({ok:true,message:message||''});
  const fail=message=>({ok:false,message});
  function numberSeed(value) {
    if(typeof value==='number'&&Number.isFinite(value)) return value>>>0||1;
    let s=2166136261; for(const ch of String(value||Date.now())) {s^=ch.charCodeAt(0);s=Math.imul(s,16777619);} return s>>>0||1;
  }
  function nextRandom(state) {let x=state.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;state.rng=x>>>0||1;return state.rng/4294967296;}
  function pick(state,items) {return items.length?items[Math.floor(nextRandom(state)*items.length)]:null;}
  function shuffle(state,items) {const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(nextRandom(state)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function getCard(unit) {return INDEX[typeof unit==='string'?unit:unit&&unit.cardId]||null;}
  function createUnit(cardId,uid,golden) {
    const c=INDEX[cardId];if(!c)throw new Error('Carta desconhecida: '+cardId);
    const u={uid:uid||'external-'+(++externalUid),cardId:c.id,attack:c.attack*(golden?2:1),health:c.health*(golden?2:1),golden:!!golden};
    c.keywords.forEach(k=>u[k]=true);if(c.type!=='spell')u.tidesReceived=0;return u;
  }
  function unit(state,cardId,golden) {return createUnit(cardId,'u'+(++state.uid),golden);}
  function getHuman(state){return state.players.find(p=>p.id===state.humanId);}
  function getOpponent(state){return state.players.find(p=>p.id===state.opponentId)||null;}
  function appendLog(state,text){state.log.push(text);if(state.log.length>90)state.log.splice(0,state.log.length-90);}
  let buffSource=null,buffSink=null;
  function withBuffSource(source,reason,scope,fn){
    const previous=buffSource,c=getCard(source);
    buffSource={source:c?c.id:source.id,label:c?c.name:source.name,reason,scope};
    try{return fn();}finally{buffSource=previous;}
  }
  function baseStats(u){const c=getCard(u),m=u.golden?2:1;return {attack:u.baseAttack??c.attack*m,health:u.baseHealth??c.health*m};}
  function rememberBuff(u,info,a=0,h=0,keyword){
    u.buffHistory??=[];
    let entry=u.buffHistory.find(x=>x.source===info.source&&x.reason===info.reason&&x.scope===info.scope);
    if(!entry){entry={...info,attack:0,health:0,keywords:[]};u.buffHistory.push(entry);}
    entry.attack+=a;entry.health+=h;if(keyword&&!entry.keywords.includes(keyword))entry.keywords.push(keyword);
  }
  function captureBuffHistory(u){
    if(u.buffHistory)return;u.buffHistory=[];const base=baseStats(u),a=u.attack-base.attack,h=u.health-base.health;
    if(a||h)rememberBuff(u,{source:'legacy',label:'Atributos anteriores · origem não registrada',reason:'legacy',scope:'permanent'},a,h);
  }
  function buff(u,a,h){
    if(!u)return;captureBuffHistory(u);const beforeA=u.attack,beforeH=u.health;
    u.attack=Math.min(9999,u.attack+a);u.health=Math.min(9999,u.health+h);
    a=u.attack-beforeA;h=u.health-beforeH;if(!a&&!h)return;
    rememberBuff(u,buffSource||{source:'unknown',label:'Origem não registrada',reason:'legacy',scope:'permanent'},a,h);
    if(buffSink)buffSink({uid:u.uid,attack:a,health:h});
  }
  function grantKeyword(u,keyword){
    if(!u||u[keyword])return;captureBuffHistory(u);u[keyword]=true;
    if(buffSource)rememberBuff(u,buffSource,0,0,keyword);
  }
  function getBuffSummary(u){
    const base=baseStats(u),history=clone(u.buffHistory||[]);
    const maxHealth=base.health+history.reduce((n,b)=>n+b.health,0);
    return {base,history,maxHealth,damage:Math.max(0,maxHealth-u.health),known:Array.isArray(u.buffHistory)};
  }
  function family(u){return getCard(u).family;}
  function familiesOf(u){const c=getCard(u);return c.keywords.includes('allFamilies')?FAMILIES.map(f=>f.id):[c.family];}
  function hasFamily(u,f){return familiesOf(u).includes(f);}
  function foreignTo(u,f){return familiesOf(u).some(id=>id!==f);}
  function eligible(board,f,exclude){return board.filter(u=>u!==exclude&&(!f||hasFamily(u,f)));}
  function adjacentAllies(board,u){const i=board.indexOf(u);return [board[i-1],board[i+1]].filter(Boolean);}
  function buffRandom(state,items,a,h){const target=pick(state,items);buff(target,a,h);}
  // Maximum matching: each distinct creature can represent only one family.
  function uniqueFamilies(board,exclude,excludedFamily){
    const candidates=board.filter(u=>u!==exclude),assigned=new Map();
    function assign(u,seen){for(const f of familiesOf(u)){if(f===excludedFamily||seen.has(f))continue;seen.add(f);const previous=assigned.get(f);if(!previous||assign(previous,seen)){assigned.set(f,u);return true;}}return false;}
    candidates.forEach(u=>assign(u,new Set()));
    const selected=new Set(assigned.values());return candidates.filter(u=>selected.has(u));
  }
  function triggerMultiplier(board,effect){return board.reduce((n,u)=>getCard(u).effect===effect?Math.max(n,u.golden?3:2):n,1);}
  const PLAY_EFFECTS=new Set(['roc','phoenixGift','catSmall','tideFish','tideOrca','tideMoray','tideKraken','birdSmall','catMedium','owl','copper','husky','pelican','tiger','elephant','ancient','desertCat','termite','dragonfly','catDiscovery','wolfDiscovery','upgradeDiscount','woodpecker','hummingbird','moss','mist','pantherGift']);
  const DEATH_EFFECTS=new Set(['larva','larvae','lion','whale','queen','leviathan','ocelot','jaguar','pup','jackal','coyote','spiritWolf','tideJelly','flamingo','sand']);
  const END_EFFECTS=new Set(['emberGrow','wolfSupply','goldReserve','alpha','insectSupply','coral','dragonSupply','wolfDiscovery','ancient','tideOctopus','tideMoray']);
  const START_EFFECTS=new Set(['spider','heron','moth','ruby','cerberus','roc']);
  const TARGET_EFFECTS=new Set(['birdSmall','phoenixGift','catSmall','termite','catMedium','pantherGift','elephant','mist','desertCat','copper','pelican']);
  function playTargets(p,u){
    if(isSpell(u))return p.board.slice();
    const c=getCard(u);if(!c||!TARGET_EFFECTS.has(c.effect))return [];
    const self=['catSmall','fishSmall','termite','birdSmall'].includes(c.effect);
    const pool=eligible(p.board,null,u).concat(self?[u]:[]);
    const family={phoenixGift:'aves',catSmall:'felinos',catMedium:'felinos',fishSmall:'aquaticos',orca:'aquaticos',termite:'insetos',copper:'dragoes'}[c.effect];
    return pool.filter(v=>family?hasFamily(v,family):['mist','desertCat'].includes(c.effect)?foreignTo(v,c.family):true);
  }
  function bestPlayTarget(p,u){
    const options=playTargets(p,u),effect=getCard(u).effect;
    if(isSpell(u))return options.slice().sort((a,b)=>tideTargetScore(p,b)-tideTargetScore(p,a))[0]||null;
    return options.slice().sort((a,b)=>{
      const score=v=>effect==='phoenixGift'?(v.reborn?0:40)+(v.windfury?10:0)+v.attack:effect==='elephant'?(v.taunt?0:20)+v.health+(v.reborn?5:0):v.attack+v.health+(v.cleave?30:0)+(v.windfury?20:0)+(v.shield?10:0);
      return score(b)-score(a);
    })[0]||null;
  }
  function tideTargetScore(p,u){const e=getCard(u).effect,water=hasFamily(u,'aquaticos');return (u.shield?2:0)+(u.windfury?2:0)+(u.cleave?4:0)+(u.reborn?0.3:0)+(e==='whale'?3:0)+(e==='leviathan'?8*(u.golden?2:1):0)+(e==='tideCrab'?(!u.tideUses?2:0)+(u.golden?tidePower(p).attack+tidePower(p).health:0):0)+(e==='tideShark'&&(u.tideUses||0)<3?2:0)+(water?p.board.filter(v=>getCard(v).effect==='tideRay'&&v!==u).length*2:0)+(water&&p.board.some(v=>getCard(v).effect==='tideKraken')&&(p.tide?.krakenUses||0)<3?eligible(p.board,'aquaticos',u).length*4:0)+Math.log2(1+u.attack+u.health)*.1;}
  function goldIncome(state,p){const base=normalizeRules(state.rules).maxGold;return Math.min(base,state.round+2)+(p.goldCap??base)-base;}
  // Recruitment saves must not carry transient combat flags. Preserve permanent buffs.
  function normalizeState(state){
    state.rules=normalizeRules(state.rules);
    for(const p of state.players){p.boardLimit=state.rules.maxBoard;p.goldCap??=state.rules.maxGold;p.baseGoldCap=state.rules.maxGold;p.turnRewards??=[];p.freeRefreshes??=0;ensureTide(p);
      for(const u of p.board.concat(p.hand,p.shop)){delete u.swarm;delete u.combatSummon;if(!getCard(u).keywords.includes('cleave'))delete u.cleave;captureBuffHistory(u);}
    }
    if(!state.botView||state.botView.round!==state.round)captureBotView(state);
    return state;
  }
  function getCardSkills(value){
    const c=getCard(value)||value,list=[...c.keywords];
    if(PLAY_EFFECTS.has(c.effect))list.push('play');
    if(DEATH_EFFECTS.has(c.effect))list.push('death');
    if(END_EFFECTS.has(c.effect))list.push('end');
    if(['catMentor','tideShrimp','peacock','eagleFlock','storm','prismatic'].includes(c.effect))list.push('onPlay');
    if(START_EFFECTS.has(c.effect))list.push('start');
    if(['lioness','arcticFox','boar','bison'].includes(c.effect))list.push('allyDeath');
    if(['dingo','scarab','vulture'].includes(c.effect))list.push('summon');
    if(['merchant','sellFry'].includes(c.effect))list.push('sell');
    if(c.effect==='echoPlay')list.push('echoPlay');
    if(c.effect==='echoDeath')list.push('echoDeath');
    if(c.effect==='echoEnd')list.push('echoEnd');
    if(c.effect==='echoStart')list.push('echoStart');
    if(TARGET_EFFECTS.has(c.effect))list.push('target');
    return list;
  }
  function getFamilyCounts(board) {
    const counts={};board.forEach(u=>familiesOf(u).forEach(f=>counts[f]=(counts[f]||0)+1));
    return FAMILIES.filter(f=>counts[f.id]).map(f=>({family:f.id,count:counts[f.id],title:f.name,description:f.description}));
  }
  // Compatibility for external simulators: no count-based family bonuses remain.
  function getSynergies(board) {return getFamilyCounts(board).map(f=>({...f,active:false,level:0}));}
  function recruitGuard(state,allowDiscovery){if(state.phase!=='recruit')return fail('Aguarde a fase de recrutamento.');if(!allowDiscovery&&state.discovery.length)return fail('Escolha primeiro a descoberta pendente.');return null;}
  function fillShop(state,p,keep=false){if(!keep)p.shop=[];const pool=RECRUITS.filter(c=>c.tier<=p.level);while(p.shop.length<SHOP_SIZE[p.level])p.shop.push(unit(state,pick(state,pool).id));}
  function initPlayer(id,name,avatar,f){return {id,name,avatar,family:f,hp:40,level:1,gold:3,goldCap:10,turnRewards:[],tide:{attack:1,health:1,krakenUses:0},freeRefreshes:0,upgradeCost:5,board:[],hand:[],shop:[],frozen:false,dead:false,rank:null};}
  function createGame(options) {
    options=options||{};const seed=numberSeed(options.seed),rules=normalizeRules(options.rules);
    const state={version:1,rules,seed,rng:seed,uid:0,round:1,phase:'recruit',difficulty:['easy','normal','hard'].includes(options.difficulty)?options.difficulty:'normal',humanId:'human',opponentId:null,players:[initPlayer('human','Você','🧭','neutros'),...HEROES.map(h=>initPlayer(...h))],log:[],combat:null,discovery:[],pendingRewards:0,placement:null,pairings:[],lastOpponent:null};
    state.players.forEach((p,i)=>{p.boardLimit=rules.maxBoard;p.hp=rules.startingHealth;p.goldCap=rules.maxGold;p.baseGoldCap=rules.maxGold;if(i&&Array.isArray(options.bots)&&['easy','normal','hard'].includes(options.bots[i-1]))p.botDifficulty=options.bots[i-1];if(i)p.strategy=STRATEGIES.filter(s=>s.family===p.family)[(seed+i)%2].id;fillShop(state,p);});schedule(state);captureBotView(state);appendLog(state,'A taverna abriu. Recrute seu primeiro animal!');return state;
  }
  function schedule(state){
    const alive=state.players.filter(p=>!p.dead),human=getHuman(state);
    let list=shuffle(state,alive);state.pairings=[];
    if(list.length>2&&state.lastOpponent){const hi=list.findIndex(p=>p.id===human.id);if(hi>=0){const other=hi%2?hi-1:hi+1;if(list[other]&&list[other].id===state.lastOpponent){const target=list.findIndex((p,i)=>i!==hi&&i!==other);[list[other],list[target]]=[list[target],list[other]];}}}
    for(let i=0;i<list.length;i+=2){if(list[i+1])state.pairings.push([list[i].id,list[i+1].id]);else {const dead=state.players.filter(p=>p.dead);const ghost=dead.length?dead.slice().sort((a,b)=>a.rank-b.rank)[0]:list[(i+1)%list.length];state.pairings.push([list[i].id,ghost.id,'ghost']);}}
    const pair=state.pairings.find(x=>x[0]===human.id||(!x[2]&&x[1]===human.id));state.opponentId=pair?(pair[0]===human.id?pair[1]:pair[0]):null;
  }
  function checkTriples(state,p){
    let made=0;
    for(const c of RECRUITS.concat(INDEX['token-alevino'])){let matches=p.board.concat(p.hand).filter(u=>u.cardId===c.id&&!u.golden);
      while(matches.length>=3){const selected=matches.slice(0,3),ids=new Set(selected.map(u=>u.uid));
        const g=unit(state,c.id,true);g.buffHistory=[];g.tidesReceived=Math.min(9999,selected.reduce((n,u)=>n+(u.tidesReceived||0),0));g.tideUses=Math.min(3,selected.reduce((n,u)=>n+(u.tideUses||0),0));g.birdUses=Math.min(3,selected.reduce((n,u)=>n+(u.birdUses||0),0));
        for(const u of selected){captureBuffHistory(u);g.attack+=Math.max(0,u.attack-c.attack);g.health+=Math.max(0,u.health-c.health);if(u.taunt)g.taunt=true;if(u.reborn)g.reborn=true;
          for(const entry of u.buffHistory){rememberBuff(g,entry,entry.attack,entry.health);for(const keyword of entry.keywords)rememberBuff(g,entry,0,0,keyword);}
        }
        g.attack=Math.min(9999,g.attack);g.health=Math.min(9999,g.health);g.tripleReward=true;
        const summary=getBuffSummary(g),a=g.attack-summary.base.attack-summary.history.reduce((n,b)=>n+b.attack,0),h=g.health-summary.maxHealth;
        if(a||h)rememberBuff(g,{source:'triple',label:'Combinação e limite da tripla',reason:'triple',scope:'permanent'},a,h);
        p.board=p.board.filter(u=>!ids.has(u.uid));p.hand=p.hand.filter(u=>!ids.has(u.uid));p.hand.push(g);made++;
        if(p.id===state.humanId)appendLog(state,'Tripla! '+c.name+' virou uma carta dourada. Jogue-a para descobrir uma carta.');matches=p.board.concat(p.hand).filter(u=>u.cardId===c.id&&!u.golden);
      }
    }return made;
  }
  function buyFor(state,p,index){const u=p.shop[index];if(!u)return fail('Esta oferta não está disponível.');if(p.gold<3)return fail('Você precisa de 3 moedas.');
    const duplicates=p.board.concat(p.hand).filter(v=>v.cardId===u.cardId&&!v.golden).length;
    if(p.hand.length>=10)return fail('Sua mão está cheia (10 cartas).');p.gold-=3;p.shop.splice(index,1);p.hand.push(u);checkTriples(state,p);return ok(getCard(u).name+' foi para sua mão.');}
  function buy(state,index){const error=recruitGuard(state);return error||buyFor(state,getHuman(state),index);}
  function battlecryOnce(state,p,u,target){return withBuffSource(u,'play','permanent',()=>battlecryBody(state,p,u,target));}
  function battlecryBody(state,p,u,target){const c=getCard(u),m=u.golden?2:1,other=eligible(p.board,null,u);
    switch(c.effect){
      case 'catSmall':buff(target,m,0);break;
      case 'tideFish':generateTides(state,p,m);break;
      case 'tideMoray':generateTides(state,p,2*m);break;
      case 'tideKraken':generateTides(state,p,2*m);break;
      case 'tideOrca':upgradeTides(p,m,m);break;
      case 'birdSmall':buff(target,0,m);break;
      case 'phoenixGift':if(target){buff(target,2*m,2*m);grantKeyword(target,'reborn');}break;
      case 'roc':for(let n=0;n<m;n++)enqueueDiscovery(state,p,{tier:p.level,minTier:Math.min(3,p.level),atMost:true,family:'aves',exclude:['roc'],source:c.name});break;
      case 'catMedium':buff(target,2*m,2*m);break;
      case 'pantherGift':buff(target,3*m,2*m);break;
      case 'owl':case 'dragonfly':for(let n=0;n<m;n++)enqueueDiscovery(state,p,economicDiscovery(u,p.level));break;
      case 'copper':buff(target,2*m,2*m);break;
      case 'husky':adjacentAllies(p.board,u).filter(v=>hasFamily(v,'canideos')).forEach(v=>buff(v,m,m));break;
      case 'pelican':if(target)buff(target,hasFamily(target,'aquaticos')||hasFamily(target,'aves')?2*m:0,2*m);break;
      case 'tiger':eligible(p.board,'felinos',u).forEach(v=>buff(v,2*m,m));break;
      case 'orca':buff(target,0,6*m);break;
      case 'elephant':if(target){grantKeyword(target,'taunt');buff(target,0,2*m);}break;
      case 'ancient':eligible(p.board,'dragoes',u).forEach(v=>buff(v,2*m,2*m));break;
      case 'desertCat':buff(target,m,m);break;
      case 'termite':buff(target,m,m);break;
      case 'woodpecker':buffRandom(state,other,m,0);break;
      case 'hummingbird':p.freeRefreshes=(p.freeRefreshes||0)+m;if(uniqueFamilies(p.board).length>=3)uniqueFamilies(shuffle(state,other),null,c.family).forEach(v=>buff(v,m,0));break;
      case 'moss':p.freeRefreshes=(p.freeRefreshes||0)+m;break;
      case 'upgradeDiscount':if(p.level<6)p.upgradeCost=Math.max(0,p.upgradeCost-m);break;
      case 'catDiscovery':case 'wolfDiscovery':for(let n=0;n<m;n++)enqueueDiscovery(state,p,{tier:c.effect==='catDiscovery'?5:p.level,minTier:Math.min(3,c.effect==='catDiscovery'?5:p.level),atMost:true,family:c.effect==='catDiscovery'?'felinos':'canideos',exclude:c.effect==='wolfDiscovery'?['fenrir']:[],source:c.name});break;
      case 'mist':buff(target,2*m,2*m);break;
    }
  }
  function battlecry(state,p,u,target=bestPlayTarget(p,u)){for(let n=triggerMultiplier(eligible(p.board,null,u),'echoPlay');n>0;n--)battlecryOnce(state,p,u,target);}
  function otherBirdTarget(p,source,played){return p.board.filter(v=>v!==source&&v!==played&&hasFamily(v,'aves')).sort((a,b)=>a.health-b.health)[0];}
  function onPlay(state,p,played){
    for(const u of eligible(p.board,null,played)){const c=getCard(u),m=u.golden?2:1;withBuffSource(u,'onPlay','permanent',()=>{switch(c.effect){
      case 'tideShrimp':if(hasFamily(played,'aquaticos'))generateTides(state,p,m);break;
      case 'catMentor':if(hasFamily(played,'felinos'))eligible(p.board,'felinos',u).filter(v=>v!==played).sort((a,b)=>a.health-b.health).slice(0,2).forEach(v=>buff(v,m,m));break;
      case 'ray':if(hasFamily(played,'aquaticos'))buff(u,m,2*m);break;
      case 'kraken':if(hasFamily(played,'aquaticos'))eligible(p.board,'aquaticos',played).forEach(v=>buff(v,m,m));break;
      case 'eagleFlock':if(hasFamily(played,'aves')&&(u.birdUses||0)<3){u.birdUses=(u.birdUses||0)+1;buff(u,2*m,m);}break;
      case 'peacock':if(hasFamily(played,'aves')&&(u.birdUses||0)<3){u.birdUses=(u.birdUses||0)+1;const target=otherBirdTarget(p,u,played);if(target)buff(target,(2+(target.shield||target.windfury?1:0))*m,2*m);}break;
      case 'storm':if(foreignTo(played,'dragoes'))buff(u,2*m,2*m);break;
      case 'prismatic':if(foreignTo(played,'dragoes'))uniqueFamilies(shuffle(state,eligible(p.board,null,played))).slice(0,5).forEach(v=>buff(v,m,m));break;
    }});}
  }
  function discoveryQueue(state,p){
    // Preserve options from saves made before discoveries had different sources.
    if(!state.rewardQueue)state.rewardQueue=Array.from({length:state.pendingRewards},()=>({tier:Math.min(6,p.level+1),source:'Tripla dourada'}));
    return state.rewardQueue;
  }
  function offerDiscovery(state,p,spec){
    spec=spec||discoveryQueue(state,p)[0]||{tier:Math.min(6,p.level+1),source:'Tripla dourada'};
    const pool=RECRUITS.filter(c=>(spec.atMost?c.tier<=spec.tier:c.tier===spec.tier)&&(!spec.family||hasFamily(c.id,spec.family))&&(!spec.minTier||c.tier>=spec.minTier)&&!spec.exclude?.includes(c.id));
    if(!pool.length)throw new Error('Descoberta sem cartas elegíveis.');
    const selected=shuffle(state,pool).slice(0,3);while(selected.length<3)selected.push(pick(state,pool));
    const options=selected.map(c=>unit(state,c.id));
    if(p.id===state.humanId){state.discovery=options;state.discoverySource=spec.source;}
    return options;
  }
  function enqueueDiscovery(state,p,spec){
    // External training controllers keep a private discovery queue per player.
    // Normal games never set externalPlayers and retain the original path.
    if(state.externalPlayers?.includes(p.id)&&state.externalActing!==p.id)
      return withRecruitPlayer(state,p.id,()=>enqueueDiscovery(state,p,spec));
    if(p.id===state.humanId){const queue=discoveryQueue(state,p);if(p.hand.length+queue.length+(tripleReservations.get(p)||0)>=10)return;
      queue.push(spec);state.pendingRewards=queue.length;if(!state.discovery.length)offerDiscovery(state,p,spec);
    }else if(p.hand.length+(tripleReservations.get(p)||0)<10){const choices=offerDiscovery(state,p,spec);const choice=p.botPolicy==='legacy'?choices.reduce((a,b)=>scoreUnit(p,b)>scoreUnit(p,a)?b:a):choices[botChooseDiscovery(state,p,choices)];p.hand.push(choice);checkTriples(state,p);}
  }
  function playedEffects(state,p,u,target){
    if(u.tripleReward)tripleReservations.set(p,1);
    try{battlecry(state,p,u,target);onPlay(state,p,u);}finally{tripleReservations.delete(p);}
  }
  function playFor(state,p,index,slot,targetUid){
    const u=p.hand[index];if(!u)return fail('Escolha uma carta da mão.');if(isSpell(u))return castTideFor(state,p,index,targetUid||bestPlayTarget(p,u)?.uid);if(p.board.length>=boardLimit(p))return fail('Seu campo está cheio. Venda um animal primeiro.');
    const target=targetUid?playTargets(p,u).find(v=>v.uid===targetUid):bestPlayTarget(p,u);
    if(targetUid&&!target)return fail('Esse aliado não pode receber esta habilidade.');
    p.hand.splice(index,1);const pos=Number.isInteger(slot)?Math.max(0,Math.min(slot,p.board.length)):p.board.length;p.board.splice(pos,0,u);
    playedEffects(state,p,u,target);
    if(u.tripleReward){delete u.tripleReward;enqueueDiscovery(state,p,{tier:Math.min(6,p.level+1),source:'Tripla dourada'});}
    return ok(getCard(u).name+' entrou no campo.'+(target?' Alvo: '+getCard(target).name+'.':''));
  }
  function play(state,index,slot,targetUid){
    const error=recruitGuard(state);if(error)return error;const p=getHuman(state),u=p.hand[index];
    if(isSpell(u)){if(!p.board.length)return fail('Coloque um aliado no campo antes de usar a Maré.');if(!targetUid)return {...fail('Escolha o alvo da Maré.'),needsTarget:true,spell:true,sourceUid:u.uid,targets:p.board.map(v=>v.uid)};}
    if(u&&!isSpell(u)&&p.board.length<boardLimit(p)&&playTargets(p,u).some(v=>v!==u)&&!targetUid)return {...fail('Escolha o aliado que receberá a habilidade.'),needsTarget:true,sourceUid:u.uid,slot,targets:playTargets(p,u).map(v=>v.uid)};
    return playFor(state,p,index,slot,targetUid);
  }
  function discover(state,index){
    const error=recruitGuard(state,true);if(error)return error;const u=state.discovery[index];if(!u)return fail('Escolha uma das três cartas.');
    const p=getHuman(state);if(p.hand.length>=10)return fail('Sua mão está cheia.');const queue=discoveryQueue(state,p);
    p.hand.push(u);queue.shift();state.discovery=[];state.discoverySource='';state.pendingRewards=queue.length;checkTriples(state,p);
    if(state.pendingRewards)offerDiscovery(state,p,queue[0]);return ok('Você descobriu '+getCard(u).name+'.');
  }
  function onSale(state,p,u){
    if(isSpell(u))return ok('Maré descartada, sem receber ouro.');
    const value=1+(getCard(u).effect==='merchant'?2*(u.golden?2:1):0);p.gold+=value;
    let lost=0;
    if(getCard(u).effect==='sellFry')for(let n=0;n<(u.golden?2:1);n++){
      const reserved=p.id===state.humanId?(state.pendingRewards||0):0;
      if(p.hand.length+reserved>=10){lost++;continue;}
      p.hand.push(unit(state,'token-alevino'));checkTriples(state,p);
    }
    const message=getCard(u).name+' vendido por '+value+' moeda'+(value===1?'':'s')+'.'+(lost?' Mão cheia: '+lost+' Alevino(s) perdido(s).':'');
    if(lost&&p.id===state.humanId)appendLog(state,message);return ok(message);
  }
  function sellFor(state,p,index){const u=p.board[index];if(!u)return fail('Selecione um animal do seu campo.');p.board.splice(index,1);return onSale(state,p,u);}
  function sell(state,index){const error=recruitGuard(state);return error||sellFor(state,getHuman(state),index);}
  function sellHand(state,index){
    const error=recruitGuard(state);if(error)return error;
    const p=getHuman(state),u=p.hand[index];if(!u)return fail('Escolha uma carta da mão.');
    p.hand.splice(index,1);return onSale(state,p,u);
  }
  function reorder(state,from,to){const error=recruitGuard(state);if(error)return error;const p=getHuman(state);if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=p.board.length||to>=p.board.length)return fail('Posição inválida.');p.board.splice(to,0,p.board.splice(from,1)[0]);return ok('Formação reorganizada.');}
  function refresh(state){const error=recruitGuard(state);if(error)return error;const p=getHuman(state);if(p.gold<1&&!(p.freeRefreshes>0))return fail('Você precisa de 1 moeda.');if(p.freeRefreshes>0)p.freeRefreshes--;else p.gold--;p.frozen=false;fillShop(state,p);return ok('Novas ofertas na taverna.');}
  function freeze(state){const error=recruitGuard(state);if(error)return error;const p=getHuman(state);p.frozen=!p.frozen;return ok(p.frozen?'Ofertas congeladas para o próximo turno.':'Ofertas descongeladas.');}
  function upgradeFor(state,p){if(p.level>=6)return fail('A taverna já está no nível máximo.');if(p.gold<p.upgradeCost)return fail('Moedas insuficientes para evoluir a taverna.');p.gold-=p.upgradeCost;p.level++;p.upgradeCost=UPGRADE_COSTS[p.level];return ok('Taverna no nível '+p.level+'! Atualize para encontrar novas cartas.');}
  function upgrade(state){const error=recruitGuard(state);return error||upgradeFor(state,getHuman(state));}
  function queueTurnReward(state,p,reward){
    p.turnRewards??=[];
    if(p.hand.length+p.turnRewards.length>=10){if(p.id===state.humanId)appendLog(state,reward.source+': sem espaço na mão para outra recompensa.');return;}
    p.turnRewards.push(reward);
  }
  function deliverTurnRewards(state,p){
    const rewards=p.turnRewards||[];p.turnRewards=[];
    for(const reward of rewards){
      if(reward.kind==='spell')generateTides(state,p,1);
      else if(reward.kind==='discover')enqueueDiscovery(state,p,reward);
      else if(p.hand.length+(p.id===state.humanId?state.pendingRewards:0)<10){
        const u=unit(state,reward.cardId);p.hand.push(u);checkTriples(state,p);
        if(p.id===state.humanId)appendLog(state,reward.source+' trouxe '+getCard(u).name+' para sua mão.');
      }
    }
  }
  function endEffects(state,p){
    const sources=p.board.slice(),repeats=triggerMultiplier(sources,'echoEnd');
    for(const u of sources){const c=getCard(u),m=u.golden?2:1;
      for(let repeat=0;repeat<repeats;repeat++)withBuffSource(u,'end','permanent',()=>{switch(c.effect){
        case 'tideOctopus':upgradeTides(p,m,0);break;
        case 'tideMoray':for(let n=0;n<2*m;n++)queueTurnReward(state,p,{kind:'spell',cardId:'spell-mare',source:c.name});break;
        case 'emberGrow':buff(u,m,0);break;
        case 'alpha':adjacentAllies(p.board,u).filter(v=>hasFamily(v,'canideos')).forEach(v=>buff(v,2*m,2*m));break;
        case 'coral':{const n=Math.min(2,eligible(p.board,'dragoes',u).length);buff(u,n*m,n*m);break;}
        case 'ancient':eligible(p.board,'dragoes',u).forEach(v=>buff(v,m,m));break;
        case 'goldReserve':p.goldCap=Math.min((p.baseGoldCap||10)+5,(p.goldCap||10)+m);break;
        case 'wolfSupply':case 'insectSupply':case 'dragonSupply':{
          const f=c.effect==='wolfSupply'?'canideos':c.effect==='insectSupply'?'insetos':'dragoes';
          const tier=c.effect==='wolfSupply'?Math.max(1,p.level-1):p.level;
          const pool=RECRUITS.filter(v=>v.tier<=tier&&hasFamily(v.id,f)&&(!['wolfSupply','insectSupply'].includes(c.effect)||v.id!==c.id));
          for(let n=0;n<m;n++)queueTurnReward(state,p,{kind:'card',cardId:pick(state,pool).id,source:c.name});break;
        }
        case 'wolfDiscovery':for(let n=0;n<m;n++)queueTurnReward(state,p,{kind:'discover',tier:p.level,minTier:Math.min(3,p.level),atMost:true,family:'canideos',exclude:['fenrir'],source:c.name});break;
      }});
    }
  }
  function scoreUnit(p,u){
    const c=getCard(u),same=p.board.filter(v=>hasFamily(v,c.family)).length;
    const strategy=STRATEGIES.find(s=>s.id===p.strategy)||STRATEGIES.find(s=>s.family===p.family);
    const needed=strategy.core.filter(id=>id===c.id).length,owned=p.board.concat(p.hand).filter(v=>v!==u&&v.cardId===c.id&&!v.golden).length;
    const mixed=strategy.plan.includes('menagerie'),diversity=uniqueFamilies(p.board).length;
    const synergy=(needed>owned?16:0)+(getCardSkills(c).includes('end')?4:0)+(mixed&&!same&&diversity<5?5:0);
    const synergyTargets=p.board.filter(v=>v!==u);
    const role=c.effect==='vulture'?synergyTargets.filter(v=>v.reborn||['larva','larvae','queen','whale','flamingo','pup','coyote','spiritWolf'].includes(getCard(v).effect)).length*7:
      c.effect==='scarab'?synergyTargets.filter(v=>hasFamily(v,'insetos')).length*3:
      c.effect==='peacock'?synergyTargets.filter(v=>v.shield||v.windfury).length*3:
      c.effect==='echoEnd'?synergyTargets.filter(v=>END_EFFECTS.has(getCard(v).effect)).length*6:
      c.effect==='echoStart'?synergyTargets.filter(v=>START_EFFECTS.has(getCard(v).effect)).length*7:
      c.effect==='goldReserve'?((p.goldCap||10)<(p.baseGoldCap||10)+5?8:-20):0;
    return u.attack+u.health*.9+c.tier*.7+(hasFamily(u,p.family)?3+same*(mixed?.6:1.5):0)+(u.golden?8:0)+(u.shield?5:0)+(u.cleave?7:0)+(u.poisonous?10:0)+(u.reborn?4:0)+(u.windfury?4:0)+synergy+role;
  }
  function botTidePlan(ctx,p,card){
    if(!p.board.length)return null;let best=null;
    for(const target of p.board){const q=botPlayer(p),state={rng:ctx.seed,uid:5000000,humanId:q.id,players:[q],discovery:[],pendingRewards:0,log:[]};
      const index=q.hand.findIndex(u=>u.uid===card.uid);if(index<0)continue;
      castTideFor(state,q,index,target.uid);const quick=botEvaluate(ctx,q);
      if(!best||quick>best.quick)best={cardUid:card.uid,cardId:card.cardId,sourceUid:card.uid,fromHand:true,remove:null,target:target.uid,selfTarget:false,slot:0,player:q,quick,bonus:0,triple:false,cost:0};
    }return best;
  }
  // Conventional bounded search. No training, persistent weights or access to
  // opponents' shops/hands. Search RNG never advances the real game RNG.
  function botUnit(u){const v={...u};delete v.buffHistory;return v;}
  function captureBotView(state){state.botView={round:state.round,players:state.players.map(p=>({id:p.id,level:p.level,hp:p.hp,dead:p.dead,board:p.board.map(botUnit)}))};}
  function botSeed(state,p,salt=0){let n=(state.seed^Math.imul(state.round,2654435761)^salt)>>>0;for(const c of p.id)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n||1;}
  const BOT_SUMMONS={larva:[1,1,1],larvae:[2,1,1],pup:[1,2,2],coyote:[2,3,3],spiritWolf:[2,7,7],whale:[2,3,3],queen:[3,4,4],flamingo:[2,3,2]};
  function botBody(u){
    const a=u.attack,h=u.health;
    return (a+h*.85)*(1+(u.shield?.45:0)+(u.windfury?.28:0)+(u.cleave?.65:0))+(u.poisonous?18+Math.sqrt(h)*3:0)+(u.reborn?getCard(u).attack+3:0);
  }
  function botGrowth(p){
    const board=p.board,end=triggerMultiplier(board,'echoEnd');let stats=0,economy=0,cycles=0;
    for(const u of board){const effect=getCard(u).effect,m=u.golden?2:1,other=board.filter(v=>v!==u);
      if(effect==='emberGrow')stats+=m*end;
      if(effect==='ancient')stats+=other.filter(v=>hasFamily(v,'dragoes')).length*2*m*end;
      if(effect==='coral')stats+=Math.min(2,other.filter(v=>hasFamily(v,'dragoes')).length)*2*m*end*1.25;
      if(effect==='alpha')stats+=adjacentAllies(board,u).filter(v=>hasFamily(v,'canideos')).length*4*m*end;
      if(effect==='goldReserve')economy+=Math.min((p.baseGoldCap||10)+5-(p.goldCap||10),m*end)*4;
      if(effect==='wolfSupply'||effect==='insectSupply')economy+=Math.min(10-p.hand.length,m*end)*4;
      if(effect==='dragonSupply'||effect==='wolfDiscovery')economy+=Math.min(10-p.hand.length,m*end)*(effect==='wolfDiscovery'?7:6);
      if(effect==='catMentor')cycles+=Math.min(2,other.filter(v=>hasFamily(v,'felinos')).length)*2*m;
      if(effect==='tideKraken')cycles+=Math.max(0,board.filter(v=>hasFamily(v,'aquaticos')).length-1)*4*m*Math.min(3,1+board.filter(v=>['tideMoray','tideJelly'].includes(getCard(v).effect)).length);
      if(effect==='tideMoray')stats+=Math.min(Math.max(0,10-p.hand.length),2*m*end)*(tidePower(p).attack+tidePower(p).health);
      if(effect==='tideShrimp')cycles+=m*(tidePower(p).attack+tidePower(p).health)*Math.min(2,other.filter(v=>hasFamily(v,'aquaticos')).length);
      if(effect==='tideOctopus')cycles+=m*end*Math.min(4,1+other.filter(v=>['tideShrimp','tideMoray','tideJelly'].includes(getCard(v).effect)).length);
      if(effect==='tideJelly')stats+=m*triggerMultiplier(board,'echoDeath')*(tidePower(p).attack+tidePower(p).health)*.7;
      if(effect==='tideCrab'||effect==='tideShark')cycles+=2*m;
      if(effect==='tideRay')cycles+=2*m*Math.min(6,1+other.reduce((n,v)=>n+(['tideShrimp','tideMoray'].includes(getCard(v).effect)?2*(v.golden?2:1):getCard(v).effect==='tideJelly'?1:0),0));
      if(effect==='peacock'&&other.some(v=>hasFamily(v,'aves')))cycles+=5*m;
      if(effect==='eagleFlock')cycles+=3*m;
      if(effect==='storm')cycles+=4*m;
      if(effect==='prismatic')cycles+=Math.min(5,uniqueFamilies(board).length)*2*m;
      if(effect==='echoPlay'){
        // Future cycles need beneficiaries and access to buffs, not battlecries
        // already spent. The same echo has a different value in each board.
        const strength=Math.max(
          Math.min(4,other.filter(v=>hasFamily(v,'felinos')).length)*1.8,
          Math.min(4,other.filter(v=>hasFamily(v,'aquaticos')).length)*1.8,
          Math.min(4,other.filter(v=>hasFamily(v,'insetos')).length)*(other.some(v=>getCard(v).effect==='insectSupply')?2:1),
          uniqueFamilies(other).length>=3?other.filter(v=>v.shield||v.windfury||v.cleave||v.poisonous).length*1.3:0);
        cycles+=strength*(u.golden?2:1);
      }
      if(effect==='sellFry')economy+=2.5*m;
      // A death discovery buys future options, not damage in the current fight.
      if(effect==='sand')economy+=Math.min(Math.max(0,10-p.hand.length-(p.turnRewards?.length||0)),m*triggerMultiplier(board,'echoDeath')*(u.reborn?2:1))*2;
    }
    return {stats,economy,cycles};
  }
  function botPower(p){
    const b=p.board,death=1+(triggerMultiplier(b,'echoDeath')-1)*.75,start=triggerMultiplier(b,'echoStart');let value=b.reduce((n,u)=>n+botBody(u),0);
    const spawned=b.reduce((n,u)=>n+(BOT_SUMMONS[getCard(u).effect]?.[0]||0)+(u.reborn?1:0),0)*death;
    for(const u of b){const c=getCard(u),m=u.golden?2:1,other=b.filter(v=>v!==u),family=other.filter(v=>hasFamily(v,c.family)),summon=BOT_SUMMONS[c.effect];
      if(summon){const bonus=c.inheritSummonBuffs===true?Math.max(0,u.attack-c.attack*m)+Math.max(0,u.health-c.health*m):0;value+=summon[0]*(summon[1]*m+summon[2]*m+bonus)*death*.8;}
      if(c.effect==='scarab')value+=Math.min(7,b.reduce((n,v)=>n+(hasFamily(v,'insetos')?BOT_SUMMONS[getCard(v).effect]?.[0]||0:0)+(hasFamily(v,'insetos')&&v.reborn?1:0),0))*13*m*death;
      if(c.effect==='dingo')value+=Math.min(6,b.reduce((n,v)=>n+(hasFamily(v,'canideos')?BOT_SUMMONS[getCard(v).effect]?.[0]||0:0),0))*7*m*death;
      if(c.effect==='vulture')value+=Math.min(8,spawned)*13*m;
      if(c.effect==='lion')value+=family.length*4.5*m*death;
      if(c.effect==='jackal')value+=family.length*1.5*m*death;
      if(c.effect==='octopus')value+=family.length*3.8*m*death;
      if(c.effect==='jaguar')value+=Math.min(2,uniqueFamilies(other).length)*6*m*death;
      if(c.effect==='ocelot')value+=3*death*((b.indexOf(u)<b.length-1?1:0)+(u.golden&&b.indexOf(u)>0?1:0));
      if(c.effect==='leviathan')value+=leviathanDamage(u)*4*death;
      if(c.effect==='arcticFox')value+=family.length*Math.min(4,family.length)*(Math.ceil(u.attack/4)+Math.ceil(u.health/4))*m*.55;
      if(c.effect==='lioness')value+=Math.min(3,family.length)*Math.min(4,other.length)*(Math.ceil(u.attack/6)+Math.ceil(u.health/6))*m*.6;
      if(c.effect==='bison')value+=uniqueFamilies(other,null,c.family).length*18*m;
      if(c.effect==='moray')value+=Math.min(9,other.length+spawned)*1.8*m;
      if(c.effect==='shark')value+=Math.min(9,other.length+spawned)*1.1*m;
      if(c.effect==='boar')value+=Math.min(5,other.length)*2*m;
      if(c.effect==='moth')value+=family.length*10*m*start+family.filter(v=>v.shield||v.poisonous).length*8;
      if(c.effect==='roc')value+=family.slice(0,2).reduce((n,v)=>n+5*m*start+(v.shield?0:(v.attack+v.health*.85)*.45)+(v.windfury?0:v.attack*.5),0);
      if(c.effect==='heron')value+=Math.min(2,uniqueFamilies(other,null,c.family).length)*(12*m*start+7);
      if(c.effect==='ruby')value+=Math.min(5,uniqueFamilies(b).length)*4*m*start;
      if(c.effect==='cerberus')value+=adjacentAllies(b,u).filter(v=>hasFamily(v,'canideos')).length*7*m*start;
      if(c.effect==='spider')for(const target of (u.golden?adjacentAllies(b,u):[b[b.indexOf(u)+1]]))if(target&&hasFamily(target,'insetos'))value+=(target.poisonous?0:22)+(target.shield?0:10);
    }
    return value;
  }
  function botHorizon(p){return Math.max(.65,Math.min(3.5,p.hp/10));}
  function botValue(p){const g=botGrowth(p),resources=p.hand.filter(isSpell).length*(tidePower(p).attack+tidePower(p).health)*.5+(p.freeRefreshes||0)*2+(p.level<6?Math.max(0,UPGRADE_COSTS[p.level]-p.upgradeCost)*1.6:0)+p.hand.filter(u=>u.cardId==='token-alevino').length*2.5;return botPower(p)+g.stats*(.85+botHorizon(p)*.7)+(g.economy+g.cycles)*botHorizon(p)+resources;}
  function botOrder(board){
    let best=board.slice().sort((a,b)=>{
      const score=u=>u.attack+(u.cleave?30:0)+(u.windfury?8:0)+(u.poisonous?8:0)-(BOT_SUMMONS[getCard(u).effect]?0:['echoDeath','scarab','vulture','arcticFox','bison'].includes(getCard(u).effect)?25:0);
      return score(b)-score(a);
    });
    const positional=b=>b.reduce((value,u,i)=>{
      const e=getCard(u).effect,m=u.golden?2:1;
      if(e==='alpha'||e==='cerberus')return value+[b[i-1],b[i+1]].filter(v=>v&&hasFamily(v,'canideos')).length*(e==='alpha'?12:8)*m;
      for(const v of (u.golden?[b[i-1],b[i+1]]:[b[i+1]]).filter(Boolean)){if(e==='ocelot')value+=3*(1+(v.shield?.5:0)+(v.windfury?.5:0));if(e==='spider'&&hasFamily(v,'insetos'))value+=(v.poisonous?0:22)+(v.shield?0:10);}return value;
    },0);
    let value=positional(best);
    if(best.some(u=>['alpha','cerberus','spider','ocelot'].includes(getCard(u).effect)))for(let pass=0;pass<2;pass++){let found=null,next=value;for(let i=0;i<best.length;i++)for(let j=i+1;j<best.length;j++){const trial=best.slice();[trial[i],trial[j]]=[trial[j],trial[i]];const v=positional(trial);if(v>next+.01){found=trial;next=v;}}if(!found)break;best=found;value=next;}
    return best;
  }
  function botPlayer(p){return {...p,tide:{attack:1,health:1,krakenUses:0,...p.tide},board:p.board.map(botUnit),hand:p.hand.map(botUnit),shop:[],turnRewards:[]};}
  function botPrepared(p){
    const q=botPlayer(p);endEffects({rng:83609,humanId:'__search__',log:[]},q);q.board=q.board.map(botUnit);return q;
  }
  function botContext(state,p){
    const view=state.botView?.round===state.round?state.botView.players:state.players;
    const pair=state.pairings.find(v=>v[0]===p.id||(!v[2]&&v[1]===p.id)),opponent=pair?.find(id=>id!==p.id&&id!=='ghost');
    const enemies=view.filter(v=>v.id!==p.id&&v.board.length&&(!v.dead||v.id===opponent)).map(v=>({id:v.id,level:v.level,boardLimit:boardLimit(state),board:v.board.map(botUnit),hand:[],goldCap:10}));
    enemies.sort((a,b)=>botPower(b)-botPower(a));
    const selected=[enemies.find(v=>v.id===opponent),enemies[Math.floor(enemies.length/2)]].filter((v,i,a)=>v&&a.indexOf(v)===i);
    if(!selected.length&&enemies.length)selected.push(enemies[0]);
    return {state,p,seed:botSeed(state,p),scale:20+Math.sqrt(Math.max(1,botPower(p)))*1.5,enemies:selected.map(botPrepared),cache:new Map(),combats:0,evaluations:0,samples:state.difficulty==='hard'?12:state.difficulty==='easy'?2:8};
  }
  function botCombatValue(ctx,p,samples=ctx.samples,salt=0){
    if(!ctx.enemies.length)return 0;
    const key=JSON.stringify([p.board.map(u=>[u.uid,u.attack,u.health,u.golden,!!u.shield,!!u.taunt,!!u.poisonous,!!u.reborn,!!u.windfury]),p.level,samples,salt]);
    if(ctx.cache.has(key))return ctx.cache.get(key);
    const prepared=botPrepared(p);let value=0;
    const scale=ctx.scale;
    for(let i=0;i<samples;i++){
      const enemy=ctx.enemies[i%ctx.enemies.length],reverse=Math.floor(i/ctx.enemies.length)%2===1,seed=(ctx.seed+Math.imul(i+1,104729)+salt)>>>0||1;
      const fight=simulateCombat(reverse?enemy:prepared,reverse?prepared:enemy,seed,{record:false,maxBoard:boardLimit(ctx.state)});ctx.combats++;
      const won=fight.result===(reverse?'loss':'win'),lost=fight.result===(reverse?'win':'loss');
      const damage=ctx.state.round<=5?Math.min(15,fight.damage):fight.damage;
      value+=(won?1:lost?0:.5)*scale+(won?damage*.15:lost?-damage*(p.hp<=15?1.3:.4):0)-(lost&&damage>=p.hp?scale*.5:0);
    }
    value/=samples;ctx.cache.set(key,value);return value;
  }
  function botEvaluate(ctx,p,exact=false){ctx.evaluations++;return botValue(p)+(exact?botCombatValue(ctx,p):0);}
  function botPlanCard(ctx,p,card,fromHand=false,finance=false){
    if(isSpell(card))return fromHand?botTidePlan(ctx,p,card):null;
    const base=botPlayer(p),previewState={rng:ctx.seed,uid:3000000,humanId:'__search__',log:[]};
    if(!fromHand)base.hand.push(botUnit(card));
    const duplicates=base.board.concat(base.hand).filter(u=>u.cardId===card.cardId&&!u.golden).length;
    checkTriples(previewState,base);
    const source=base.hand.find(u=>u.uid===card.uid)||base.hand.find(u=>u.cardId===card.cardId&&u.tripleReward);
    if(!source)return null;
    const removes=base.board.length>=boardLimit(base)||finance?base.board.filter(u=>!finance||p.gold+botSale(u)>=3).map(u=>u.uid):[null];let best=null;
    for(const remove of removes){
      const prepared=botPlayer(base),removed=prepared.board.find(v=>v.uid===remove);prepared.board=prepared.board.filter(v=>v.uid!==remove);
      const preparedState={rng:ctx.seed,uid:4000000,humanId:prepared.id,players:[prepared],discovery:[],pendingRewards:0,rewardQueue:[],log:[]};
      if(removed)onSale(preparedState,prepared,removed);
      // A sale can create the third Alevino and replace a planned ordinary
      // card with its golden version. Recompute source, targets and slots.
      const playable=prepared.hand.find(v=>v.uid===source.uid)||prepared.hand.find(v=>v.cardId===source.cardId&&v.tripleReward);
      if(!playable)continue;
      const available=prepared.board,targets=playTargets(prepared,playable);
      const targetList=targets.length?targets.map(u=>u.uid):[null];
      const slots=getCard(playable).effect==='husky'?Array.from({length:available.length+1},(_,i)=>i):[available.length];
      for(const target of targetList)for(const slot of slots){
        const q=botPlayer(prepared),random={...preparedState,players:[q],discovery:[],rewardQueue:[],log:[]};
        const u=q.hand.find(v=>v.uid===playable.uid);q.hand=q.hand.filter(v=>v!==u);q.board.splice(slot,0,u);
        playedEffects(random,q,u,target?q.board.find(v=>v.uid===target):null);
        q.board=botOrder(q.board);const reward=u.tripleReward?7+Math.min(6,q.level+1)*2:0;delete u.tripleReward;
        const pair=duplicates===2&&!source.golden&&q.board.concat(q.hand).filter(v=>v.cardId===source.cardId&&!v.golden).length===2?2+q.level*.5:0;
        const discoveryValue=random.rewardQueue.reduce((n,r)=>n+4+r.tier*1.2,0);
        const value=botEvaluate(ctx,q)+reward+pair+discoveryValue;
        if(!best||value>best.quick)best={cardUid:card.uid,cardId:card.cardId,sourceUid:playable.uid,fromHand,remove,target,selfTarget:target===playable.uid,slot,player:q,quick:value,bonus:reward+pair+discoveryValue,triple:reward>0,cost:(fromHand?0:3)-(remove?botSale(base.board.find(v=>v.uid===remove)):0)};
      }
    }
    return best;
  }
  function botSale(u){if(isSpell(u))return 0;return 1+(getCard(u).effect==='merchant'?2*(u.golden?2:1):0);}
  function botApplyPlan(state,p,plan,report){
    if(!plan.fromHand){
      // At two gold, sell the selected replacement first, but never destroy a
      // pair which the purchase itself combines into a golden card.
      if(p.gold<3&&plan.remove){const i=p.board.findIndex(u=>u.uid===plan.remove);if(i>=0){report.sales++;sellFor(state,p,i);}}
      const i=p.shop.findIndex(u=>u.uid===plan.cardUid);if(i<0||!buyFor(state,p,i).ok)return false;
      report.buys++;report.cards.push(plan.cardId);
    }
    if(plan.remove){const i=p.board.findIndex(u=>u.uid===plan.remove);if(i>=0){report.sales++;sellFor(state,p,i);}}
    let i=p.hand.findIndex(u=>u.uid===plan.cardUid);if(i<0)i=p.hand.findIndex(u=>u.cardId===plan.cardId&&u.tripleReward);
    if(i<0||!isSpell(p.hand[i])&&p.board.length>=boardLimit(p))return false;
    const target=plan.selfTarget?p.hand[i].uid:plan.target&&playTargets(p,p.hand[i]).some(u=>u.uid===plan.target)?plan.target:undefined;
    const result=playFor(state,p,i,plan.slot,target);if(result.ok){report.plays++;p.board=botOrder(p.board);}return result.ok;
  }
  function botChooseDiscovery(state,p,choices){
    if(!choices.length)return 0;const ctx=botContext(state,p);
    return choices.map((u,i)=>({i,plan:botPlanCard(ctx,p,u)})).sort((a,b)=>(b.plan?.quick||0)-(a.plan?.quick||0))[0].i;
  }
  const COMPOSITION_CATALOG=[{"id":"felinos-jogar","name":"Ao jogar / Felinos","mechanism":"ao-jogar","family":"felinos","menagerie":false,"keys":["sucuarana","sagui"]},{"id":"felinos-morte","name":"Ao morrer / Felinos","mechanism":"ao-morrer","family":"felinos","menagerie":false,"keys":["leoa","tatu"]},{"id":"canideos-turno","name":"Fim do turno / Canídeos","mechanism":"fim-turno","family":"canideos","menagerie":false,"keys":["lobo-alfa","fenrir","panda"]},{"id":"canideos-inicio","name":"Início do combate / Canídeos","mechanism":"inicio-combate","family":"canideos","menagerie":false,"keys":["cerbero","cervo"]},{"id":"canideos-morte","name":"Ao morrer / Canídeos","mechanism":"ao-morrer","family":"canideos","menagerie":false,"keys":["dingo","raposa-artica","tatu"]},{"id":"insetos-enxame","name":"Ao morrer / Insetos","mechanism":"ao-morrer","family":"insetos","menagerie":false,"keys":["escaravelho","tatu"]},{"id":"insetos-carapaca","name":"Início do combate / Insetos","mechanism":"inicio-combate","family":"insetos","menagerie":false,"keys":["aranha","mariposa","cervo"]},{"id":"insetos-jogar","name":"Ao jogar / Insetos","mechanism":"ao-jogar","family":"insetos","menagerie":false,"keys":["sagui","vaga-lume"]},{"id":"aquaticos-jogar","name":"Marés / Aquáticos","mechanism":"mares","family":"aquaticos","menagerie":false,"keys":["camarao","moreia","kraken"]},{"id":"aquaticos-morte","name":"Marés + Ao morrer / Aquáticos","mechanism":"ao-morrer","family":"aquaticos","menagerie":false,"keys":["baleia","leviata","tatu"]},{"id":"aves-ataque","name":"Início + Ataque duplo / Aves","mechanism":"inicio-combate","family":"aves","menagerie":false,"keys":["roc","pavao","cervo"]},{"id":"aves-retorno","name":"Invocação + Renascer / Aves","mechanism":"invocacao","family":"aves","menagerie":false,"keys":["abutre","garca"]},{"id":"dragoes-turno","name":"Fim do turno / Dragões","mechanism":"fim-turno","family":"dragoes","menagerie":false,"keys":["dragon-coral","dragon-ancestral","panda"]},{"id":"menagerie-dragoes-jogar","name":"Ao jogar / Menagerie · Dragões","mechanism":"ao-jogar","family":null,"menagerie":true,"keys":["dragon-tempestade","dragon-prismatico","sagui"]},{"id":"menagerie-dragoes-inicio","name":"Início do combate / Menagerie · Dragões","mechanism":"inicio-combate","family":null,"menagerie":true,"keys":["dragon-rubi","cervo"]},{"id":"menagerie-aves-retorno","name":"Renascer / Menagerie · Aves","mechanism":"invocacao","family":null,"menagerie":true,"keys":["garca","abutre"]},{"id":"menagerie-morte","name":"Ao morrer / Menagerie","mechanism":"ao-morrer","family":null,"menagerie":true,"keys":["bisao","tatu"]},{"id":"menagerie-turno","name":"Fim do turno / Menagerie","mechanism":"fim-turno","family":null,"menagerie":true,"keys":["panda"]},{"id":"menagerie-jogar","name":"Ao jogar / Menagerie","mechanism":"ao-jogar","family":null,"menagerie":true,"keys":["sagui"]},{"id":"formacao","name":"Tempo / Em formação","mechanism":"tempo","family":null,"menagerie":false,"keys":[]}];
  function classifyComposition(board,E){
 const has=id=>board.some(u=>u.cardId===id),fam=f=>board.filter(u=>E.hasFamily(u,f)).length;
 const any=ids=>ids.some(has),skills=u=>E.getCardSkills(u),death=f=>board.filter(u=>skills(u).includes('death')&&(!f||E.hasFamily(u,f))).length;
 const diversity=E.uniqueFamilies(board).length,ends=board.filter(u=>skills(u).includes('end'));
 const returns=board.filter(u=>skills(u).includes('death')&&['larva','larvae','queen','pup','coyote','spiritWolf','whale','flamingo'].includes(E.getCard(u).effect)||E.getCard(u).keywords.includes('reborn')).length;
 const conditions={
  'felinos-jogar':fam('felinos')>=3&&any(['sucuarana','sagui']),
  'felinos-morte':fam('felinos')>=3&&death('felinos')>=1&&any(['leoa','tatu']),
  'canideos-turno':fam('canideos')>=3&&any(['lobo-alfa','fenrir']),
  'canideos-inicio':fam('canideos')>=3&&has('cerbero'),
  'canideos-morte':fam('canideos')>=3&&death('canideos')>=1&&any(['dingo','raposa-artica','tatu']),
  'insetos-enxame':fam('insetos')>=3&&death('insetos')>=1&&any(['escaravelho','tatu']),
  'insetos-carapaca':fam('insetos')>=3&&any(['aranha','mariposa']),
  'insetos-jogar':fam('insetos')>=3&&has('sagui')&&has('vaga-lume')&&any(['louva-deus','besouro','casulo','aranha','mariposa']),
  'aquaticos-jogar':fam('aquaticos')>=3&&any(['camarao','arraia','kraken','moreia']),
  'aquaticos-morte':fam('aquaticos')>=3&&death('aquaticos')>=1&&any(['baleia','leviata','tatu']),
  'aves-ataque':fam('aves')>=3&&any(['roc','pavao']),
  'aves-retorno':fam('aves')>=3&&returns>=1&&any(['abutre','garca']),
  'dragoes-turno':fam('dragoes')>=3&&any(['dragon-coral','dragon-ancestral']),
  'menagerie-dragoes-jogar':diversity>=3&&any(['dragon-tempestade','dragon-prismatico']),
  'menagerie-dragoes-inicio':diversity>=3&&has('dragon-rubi'),
  'menagerie-aves-retorno':diversity>=3&&has('garca'),
  'menagerie-morte':diversity>=3&&(has('bisao')||(has('tatu')&&death()>=2&&new Set(board.filter(u=>skills(u).includes('death')).map(u=>E.getCard(u).family)).size>=2)),
  'menagerie-turno':diversity>=3&&has('panda')&&ends.length>=2&&new Set(ends.map(u=>E.getCard(u).family)).size>=2,
  'menagerie-jogar':diversity>=3&&has('sagui')&&board.filter(u=>['owl','hummingbird','mist','desertCat','pelican','pantherGift'].includes(E.getCard(u).effect)).length>=2
 };
 const candidates=COMPOSITION_CATALOG.filter(c=>conditions[c.id]).map(c=>{
  const keys=c.keys.filter(has),echo={ 'ao-jogar':'sagui','ao-morrer':'tatu','inicio-combate':'cervo','fim-turno':'panda'}[c.mechanism];
  const anchors=keys.filter(id=>!['sagui','tatu','cervo','panda'].includes(id));
  const score=anchors.reduce((n,id)=>n+(E.getCard(id).tier===6?5:3),0)+(has(echo)?3:0)+(c.family?Math.min(5,fam(c.family))*.6:Math.min(5,diversity)*.6);
  return {id:c.id,score,keys,synergy:!!(echo&&has(echo)),support:c.family?fam(c.family):diversity};
 }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 return {primary:candidates[0]?.id||'formacao',tags:candidates.map(c=>c.id),hybrid:candidates.length>1,evidence:candidates,diversity};
}
  function getCompositions(board){return classifyComposition(board,{hasFamily,getCardSkills,uniqueFamilies,getCard});}
  function botComposition(p){return getCompositions(p.board).primary;}
  function botUpgradeValue(state,p,ctx){
    if(p.level>=6||p.gold<p.upgradeCost)return -Infinity;
    if(p.upgradeCost===0)return 10000;
    if(p.level===1&&state.round===2&&p.board.length)return 24;
    if(p.board.length<Math.min(5,p.level+1))return -Infinity;
    const scale=ctx.scale;
    const readiness=ctx.enemies.length?botCombatValue(ctx,p)/scale:.5;
    if(p.hp<=12&&readiness<.25)return -Infinity;
    const danger=p.hp<=15?18:p.hp<=23?7:0;
    const pace=Math.max(-10,Math.min(12,(state.round-p.level*2)*3));
    return [0,9,12,18,24,30][p.level]+pace-p.upgradeCost*1.8-danger+Math.min(8,botGrowth(p).economy*.4)+Math.max(-5,Math.min(5,(readiness-.5)*10));
  }
  function botPosition(ctx,p,report){
    if(p.board.length<2)return;
    const original=p.board.slice(),initial=botValue(p)+botCombatValue(ctx,p),shortlist=[{board:original,value:initial}];report.orderBefore=original.map(u=>u.uid);
    const heuristic=botOrder(p.board);const candidates=[heuristic];
    for(let i=0;i<heuristic.length;i++)for(let j=i+1;j<heuristic.length;j++){const b=heuristic.slice();[b[i],b[j]]=[b[j],b[i]];candidates.push(b);}
    candidates.sort((a,b)=>botValue({...p,board:b})-botValue({...p,board:a}));
    // Include attack-order changes even when adjacency heuristics tie.
    for(const b of candidates.slice(0,ctx.state.difficulty==='hard'?8:4))shortlist.push({board:b,value:botValue({...p,board:b})+botCombatValue(ctx,{...p,board:b})});
    shortlist.sort((a,b)=>b.value-a.value);
    const chosen=shortlist[0];
    if(chosen.board.some((u,i)=>u.uid!==original[i].uid)){
      const samples=Math.max(8,ctx.samples*2),before=botValue(p)+botCombatValue(ctx,p,samples,195733),after=botValue({...p,board:chosen.board})+botCombatValue(ctx,{...p,board:chosen.board},samples,195733);
      if(after>before+.1){p.board=chosen.board;report.positionGain=after-before;}
    }
    report.reordered=p.board.some((u,i)=>u.uid!==original[i].uid);
  }
  function botRecruit(state,p){
    const difficulty=state.difficulty;
    try{if(['easy','normal','hard'].includes(p.botDifficulty))state.difficulty=p.botDifficulty;return botRecruitCore(state,p);}
    finally{state.difficulty=difficulty;}
  }
  function botRecruitCore(state,p){
    if(p.dead||state.phase!=='recruit')return null;
    const ctx=botContext(state,p),report={policy:'search-v2-cards',round:state.round,buys:0,plays:0,sales:0,rolls:0,upgrades:0,sequences:0,combats:0,evaluations:0,cards:[],positionGain:0,reordered:false,planBefore:botComposition(p)};
    p.frozen=false;let steps=0;
    while(steps++<90){
      const baseline=botEvaluate(ctx,p);
      if(p.hand.length){
        const plans=p.hand.map(u=>botPlanCard(ctx,p,u,true)).filter(Boolean).sort((a,b)=>b.quick-a.quick);
        const best=plans[0];
        if(best&&(p.board.length<boardLimit(p)||best.quick>baseline+.3||best.triple)){botApplyPlan(state,p,best,report);continue;}
        const discard=p.hand.findIndex(u=>!u.tripleReward&&(p.hand.length>=8||p.board.concat(p.hand).filter(v=>v.cardId===u.cardId&&!v.golden).length<2));
        if(discard>=0){const sold=p.hand.splice(discard,1)[0];onSale(state,p,sold);report.sales++;continue;}
      }
      const plans=p.shop.map(u=>botPlanCard(ctx,p,u)).filter(Boolean).sort((a,b)=>b.quick-a.quick);
      const financed=p.gold<3&&p.board.length<boardLimit(p)?plans.map(v=>botPlanCard(ctx,p,p.shop.find(u=>u.uid===v.cardUid),false,true)).filter(Boolean):[];
      const affordable=plans.concat(financed).filter(v=>p.hand.length<10&&(p.gold>=3||(v.remove&&p.gold+botSale(p.board.find(u=>u.uid===v.remove))>=3))).sort((a,b)=>b.quick-a.quick);
      let best=affordable[0],gain=best?best.quick-baseline:-Infinity;
      // Beam of two purchases: lets a weak enabling card earn its place through
      // a second offered card. No imaginary shop refreshes or future cards.
      if(p.level>=3&&p.gold>=5&&p.shop.length>=2){
        for(const first of affordable.slice(0,2)){
          if(p.gold-first.cost<3||first.triple)continue;
          const q=first.player;
          for(const card of p.shop.filter(u=>u.uid!==first.cardUid)){
            const second=botPlanCard(ctx,q,card);if(!second)continue;
            const delta=(second.quick+first.bonus-baseline)/1.65;
            if(delta>gain+1){best={...first,follow:card.uid};gain=delta;}
          }
        }
      }
      // Recheck the most promising replacements with repeated real combats.
      if(best&&p.board.length>=4&&gain>0&&!best.follow){
        const current=botCombatValue(ctx,p);
        const checked=affordable.slice(0,2).map(plan=>({...plan,gain:plan.quick-baseline+botCombatValue(ctx,plan.player)-current})).sort((a,b)=>b.gain-a.gain);
        best=checked[0];gain=best.gain;
      }
      const upgradeValue=botUpgradeValue(state,p,ctx);
      if(upgradeValue>Math.max(0,gain)&&upgradeValue>0){upgradeFor(state,p);report.upgrades++;continue;}
      if(best&&(best.player.board.length>p.board.length||gain>.6||best.triple)){
        if(!botApplyPlan(state,p,best,report))break;
        if(best.follow&&p.gold>=3&&p.hand.length<10){const card=p.shop.find(u=>u.uid===best.follow),second=card&&botPlanCard(ctx,p,card);if(second&&second.quick>baseline+.6&&botApplyPlan(state,p,second,report))report.sequences++;}
        continue;
      }
      const wanted=plans[0],freezeGain=wanted?wanted.quick-baseline:0;
      const valuable=wanted&&(wanted.triple||freezeGain>Math.max(8,botPower(p)*.055)&&(getCard(wanted.cardId).tier>=p.level||freezeGain>18));
      if(valuable&&(p.gold<3||p.hand.length>=10)){
        p.frozen=true;report.freezeCard=wanted.cardId;report.unspentReason='oferta valiosa preservada';
        if(p.level<6&&p.gold>=p.upgradeCost&&p.upgradeCost>0){upgradeFor(state,p);report.upgrades++;}
        break;
      }
      if(p.gold>=1||p.freeRefreshes>0){if(p.freeRefreshes>0){p.freeRefreshes--;report.freeRolls=(report.freeRolls||0)+1;}else p.gold--;fillShop(state,p);report.rolls++;continue;}
      break;
    }
    botPosition(ctx,p,report);
    report.planAfter=botComposition(p);p.botPlan=report.planAfter;report.goldLeft=p.gold;report.frozen=p.frozen;report.combats=ctx.combats;report.evaluations=ctx.evaluations;report.steps=steps;
    if(steps>90)report.unspentReason='limite de segurança';
    report.estimatedPower=botPower(p);report.growth=botGrowth(p);p.botReport=report;return report;
  }
  function simulateCombat(left,right,seed,options={}) {
    const previousSink=buffSink,pendingBuffs=[],capacity=normalizeRules({maxBoard:options.maxBoard??left.boardLimit??right.boardLimit}).maxBoard;
    const combatLevels=[left.level||6,right.level||6],earned=[[],[]],mobilized=[{attack:0,health:0},{attack:0,health:0}],measured=[new Set(),new Set()];
    const measureUnit=(side,u)=>{if(!options.measure||measured[side].has(u.uid))return;measured[side].add(u.uid);mobilized[side].attack+=u.attack;mobilized[side].health+=Math.max(0,u.health);};
    buffSink=change=>{
      if(options.record!==false)pendingBuffs.push(change);
      if(options.measure)for(let side=0;side<2;side++)if(measured[side].has(change.uid)){mobilized[side].attack+=Math.max(0,change.attack);mobilized[side].health+=Math.max(0,change.health);}
    };
    try{
    const random={rng:numberSeed(seed||1)};
    const boards=[clone(left.board||[]),clone(right.board||[])];
    for(const board of boards)for(const u of board){delete u.swarm;delete u.combatSummon;if(!getCard(u).keywords.includes('cleave'))delete u.cleave;captureBuffHistory(u);}
    boards.forEach((board,side)=>board.forEach(u=>measureUnit(side,u)));
    const permanentBonuses=boards.map(board=>new Map(board.map(u=>{const c=getCard(u),m=u.golden?2:1;return[u.uid,[Math.max(0,u.attack-c.attack*m),Math.max(0,u.health-c.health*m)]];})));
    const events=[];let serial=0;
    const queues=[[],[]],queueStarted=[false,false],cycles=[0,0];
    const record=(type,text,attackerUid,targetUid,origin,details)=>{
      if(options.record===false)return;const changes=new Map();
      for(const change of pendingBuffs.splice(0)){const total=changes.get(change.uid)||{uid:change.uid,attack:0,health:0};total.attack+=change.attack;total.health+=change.health;changes.set(change.uid,total);}
      events.push({type,text,attackerUid:attackerUid||null,targetUid:targetUid||null,...(origin?{origin}:{}),...details,...(changes.size?{buffChanges:[...changes.values()]}:{}),a:clone(boards[0]),b:clone(boards[1])});
    };
    const initialA=clone(boards[0]),initialB=clone(boards[1]);
    function hit(target,amount,source){
      if(!target||target.health<=0||amount<=0)return;
      if(target.shield){target.shield=false;record('shield',getCard(target).name+' perdeu o Escudo.',source&&source.uid,target.uid);return;}
      target.health-=amount;
      if(source&&source.poisonous)target.health=0;
    }
    const living=side=>boards[side].filter(u=>u.health>0);
    function insertSummon(side,u,index){
      const pos=Math.min(index,boards[side].length);boards[side].splice(pos,0,u);measureUnit(side,u);
      if(queueStarted[side]){
        const next=boards[side].slice(pos+1).find(v=>queues[side].includes(v.uid));
        queues[side].splice(next?queues[side].indexOf(next.uid):queues[side].length,0,u.uid);
      }
    }
    function onSummon(side,summoned,summoner){
      for(const source of living(side).filter(v=>v!==summoned)){const c=getCard(source),m=source.golden?2:1;withBuffSource(source,'summon','combat',()=>{
        if(c.effect==='dingo'&&hasFamily(summoned,'canideos'))buff(summoned,4*m,4*m);
        if(c.effect==='scarab'&&hasFamily(summoned,'insetos')){buff(summoned,7*m,7*m);grantKeyword(summoned,'shield');}
        if(c.effect==='vulture'){buff(source,6*m,4*m);buff(summoned,6*m,4*m);}
      });}
    }
    function summon(side,id,attack,health,index,origin='card',summoner){
      if(boards[side].length>=capacity)return false;
      const u=createUnit(id,'summon-'+side+'-'+(++serial));u.attack=attack;u.health=health;u.baseAttack=attack;u.baseHealth=health;u.buffHistory=[];u.combatSummon=true;
      // Only explicitly marked cards pass permanent stats to summons. Keywords and counters never transfer.
      const bonus=getCard(summoner)?.inheritSummonBuffs===true?(permanentBonuses[side].get(summoner.uid)||[0,0]):[0,0];withBuffSource({id:'inherit:'+(summoner?.cardId||id),name:'Herança de '+(summoner?getCard(summoner).name:getCard(u).name)},'inherit','combat',()=>buff(u,bonus[0],bonus[1]));
      insertSummon(side,u,index);onSummon(side,u,summoner);record('summon',(summoner?getCard(summoner).name+' · ':'')+(origin==='synergy'?'Sinergia dos insetos':'Último suspiro')+': invoca '+getCard(u).name+' '+u.attack+'/'+u.health+'.',summoner?.uid,u.uid,origin);return true;
    }
    function onDeath(side,dead){
      for(const source of living(side)){if(source.health<=0)continue;const c=getCard(source),m=source.golden?2:1;withBuffSource(source,'allyDeath','combat',()=>{switch(c.effect){
        case 'shark':buff(source,2*m,0);break;
        case 'lioness':{const bonus=permanentBonuses[side].get(source.uid)||[0,0],a=m*Math.ceil((c.attack*m+bonus[0])/6),h=m*Math.ceil((c.health*m+bonus[1])/6);shuffle(random,living(side).filter(v=>v!==source&&hasFamily(v,'felinos'))).slice(0,3).forEach(v=>buff(v,a,h));break;}
        case 'arcticFox':if(hasFamily(dead,'canideos')){const bonus=permanentBonuses[side].get(source.uid)||[0,0],a=m*Math.ceil((c.attack*m+bonus[0])/4),h=m*Math.ceil((c.health*m+bonus[1])/4);living(side).filter(v=>v!==source&&hasFamily(v,'canideos')).forEach(v=>buff(v,a,h));}break;
        case 'moray':{const target=pick(random,living(1-side));hit(target,2*m,null);break;}
        case 'boar':buffRandom(random,living(side).filter(v=>foreignTo(v,c.family)),2*m,m);break;
        case 'bison':uniqueFamilies(shuffle(random,living(side)),null,c.family).forEach(v=>buff(v,3*m,4*m));break;
      }});}
    }
    function deathrattle(side,u,index,right,left){return withBuffSource(u,'death','combat',()=>deathrattleBody(side,u,index,right,left));}
    function deathrattleBody(side,u,index,right,left){const c=getCard(u),m=u.golden?2:1;switch(c.effect){
      case 'larva':summon(side,'token-larva',m,m,index,'card',u);break;
      case 'larvae':for(let n=0;n<2;n++)summon(side,'token-larva',m,m,index+n,'card',u);break;
      case 'lion':living(side).filter(v=>hasFamily(v,'felinos')).forEach(v=>buff(v,3*m,3*m));record('buff','O último rugido fortaleceu os felinos.');break;
      case 'whale':for(let n=0;n<2;n++)summon(side,'token-peixe',3*m,3*m,index+n,'card',u);break;
      case 'queen':for(let n=0;n<3;n++)summon(side,'token-soldado',4*m,4*m,index+n,'card',u);break;
      case 'leviathan':{const damage=leviathanDamage(u);living(1-side).forEach(v=>hit(v,damage,null));record('effect','Leviatã atingiu todos os inimigos com '+damage+' de dano.',u.uid);break;}
      case 'ocelot':for(const ids of (u.golden?[right,left]:[right]))buff(ids.map(id=>living(side).find(v=>v.uid===id)).find(Boolean),2,2);break;
      case 'jaguar':uniqueFamilies(shuffle(random,living(side))).slice(0,2).forEach(v=>buff(v,4*m,4*m));break;
      case 'pup':summon(side,'token-lobinho',2*m,2*m,index,'card',u);break;
      case 'jackal':living(side).filter(v=>hasFamily(v,'canideos')).forEach(v=>buff(v,2*m,0));break;
      case 'coyote':for(let n=0;n<2;n++)summon(side,'token-lobinho',3*m,3*m,index+n,'card',u);break;
      case 'spiritWolf':for(let n=0;n<2;n++)summon(side,'token-espirito',7*m,7*m,index+n,'card',u);break;
      case 'tideJelly':
        for(let n=0;n<m;n++)if(earned[side].length<10)earned[side].push({kind:'spell',cardId:'spell-mare',source:c.name});
        record('reward',c.name+' preparou '+m+' Maré(s) para a próxima taverna.',u.uid);break;
      case 'sand':
        for(let n=0;n<m;n++)if(earned[side].length<10)earned[side].push(economicDiscovery(u,combatLevels[side]));
        record('reward',c.name+' preparou '+m+' descoberta(s) para a próxima taverna.',u.uid);break;
      case 'octopus':living(side).filter(v=>hasFamily(v,'aquaticos')).forEach(v=>buff(v,2*m,3*m));break;
      case 'flamingo':for(let n=0;n<2;n++)summon(side,'token-pluma',3*m,2*m,index+n,'card',u);break;
    }}
    function deaths(){
      let loop=0;
      while(loop++<50){const dead=[];
        for(let side=0;side<2;side++)boards[side].forEach((u,index)=>{if(u.health<=0)dead.push({side,u,index,right:boards[side].slice(index+1).map(v=>v.uid),left:boards[side].slice(0,index).reverse().map(v=>v.uid)});});
        if(!dead.length)return;
        for(let side=0;side<2;side++)boards[side]=boards[side].filter(u=>u.health>0);
        // Only auras surviving the simultaneous death batch can repeat its deathrattles.
        const repeats=boards.map(board=>triggerMultiplier(board,'echoDeath'));
        for(const {side,u,index,right,left} of dead){const c=getCard(u);
          record('death',c.name+' caiu.',null,u.uid);
          onDeath(side,u);
          if(u.reborn&&boards[side].length<capacity){const reborn=createUnit(u.cardId,'reborn-'+side+'-'+(++serial),u.golden);reborn.health=1;reborn.baseHealth=1;reborn.buffHistory=[];reborn.reborn=false;reborn.combatSummon=true;insertSummon(side,reborn,index);onSummon(side,reborn);record('reborn',c.name+' renasceu.',null,reborn.uid);}
          for(let n=0;n<repeats[side];n++)deathrattle(side,u,index,right,left);
        }
      }
    }
    record('start','O combate começou.');
    // Snapshot card auras before simultaneous opening effects.
    const openingRepeats=boards.map(board=>triggerMultiplier(board,'echoStart'));
    // Protection and resurrection are resolved before starting damage, for both sides.
    for(const effect of ['spider','heron','roc','moth','cerberus'])for(let side=0;side<2;side++)for(const u of boards[side]){
      if(getCard(u).effect!==effect)continue;const m=u.golden?2:1;
      for(let repeat=0;repeat<openingRepeats[side];repeat++)withBuffSource(u,'start','combat',()=>{
      if(effect==='spider')for(const next of (u.golden?adjacentAllies(boards[side],u):[boards[side][boards[side].indexOf(u)+1]]))if(next&&hasFamily(next,'insetos')){grantKeyword(next,'shield');grantKeyword(next,'poisonous');}
      if(effect==='heron')uniqueFamilies(eligible(boards[side],null,u).filter(v=>!v.reborn),null,'aves').slice(0,2).forEach(v=>{grantKeyword(v,'reborn');buff(v,5*m,5*m);});
      if(effect==='roc')eligible(boards[side],'aves',u).slice(0,2).forEach(v=>{grantKeyword(v,'shield');grantKeyword(v,'windfury');buff(v,3*m,3*m);});
      if(effect==='moth')eligible(boards[side],'insetos',u).forEach(v=>{buff(v,6*m,6*m);if(v.shield||v.poisonous)grantKeyword(v,'reborn');});
      if(effect==='cerberus')adjacentAllies(boards[side],u).filter(v=>hasFamily(v,'canideos')).forEach(v=>buff(v,4*m,4*m));
      record('buff',getCard(u).name+' preparou seus aliados'+(openingRepeats[side]>1?' · ativação '+(repeat+1)+'/'+openingRepeats[side]:'')+'.',u.uid);
      });
    }
    const rubyShots=[];
    for(let side=0;side<2;side++)for(const u of boards[side])if(getCard(u).effect==='ruby')for(let repeat=0;repeat<openingRepeats[side];repeat++)rubyShots.push({side,damage:Math.min(5,uniqueFamilies(boards[side]).length)*(u.golden?2:1),uid:u.uid});
    for(const shot of rubyShots){boards[1-shot.side].forEach(v=>hit(v,shot.damage,null));record('effect','Sopro de Rubi: '+shot.damage+' de dano aos inimigos.',shot.uid);}
    deaths();
    let turn=boards[0].length===boards[1].length?(nextRandom(random)<.5?0:1):(boards[0].length>boards[1].length?0:1);
    let attacks=0;
    while(boards[0].length&&boards[1].length&&attacks++<400){
      const side=turn,foe=1-side;
      queues[side]=queues[side].filter(id=>boards[side].some(u=>u.uid===id));
      // A survivor returns to the front only when every remaining ally has had its turn.
      if(!queues[side].length){queues[side]=boards[side].map(u=>u.uid);queueStarted[side]=true;cycles[side]++;}
      const nextAttackerUid=queues[side].shift();
      const attacker=boards[side].find(u=>u.uid===nextAttackerUid);
      if(!attacker){turn=foe;continue;}
      const swings=attacker.windfury?2:1;
      for(let swing=0;swing<swings;swing++){
        if(!boards[side].includes(attacker)||!boards[foe].length)break;
        const taunts=boards[foe].filter(u=>u.taunt),target=pick(random,taunts.length?taunts:boards[foe]);
        const position=boards[foe].indexOf(target),neighbors=attacker.cleave?[boards[foe][position-1],boards[foe][position+1]].filter(Boolean):[];
        const attackDetails={side,cycle:cycles[side],swing:swing+1,swings};
        record('attackStart',getCard(attacker).name+' avança contra '+getCard(target).name+(swings>1?' · Ataque duplo '+(swing+1)+'/2':'')+'.',attacker.uid,target.uid,null,attackDetails);
        // Damage is simultaneous: a killed defender still retaliates.
        const retaliation=target.attack,attack=attacker.attack;
        const attackerPoison=attacker.poisonous,targetPoison=target.poisonous;
        hit(target,attack,{uid:attacker.uid,poisonous:attackerPoison});
        // hit() normally skips corpses; the attacker has not taken retaliation yet.
        hit(attacker,retaliation,{uid:target.uid,poisonous:targetPoison});
        neighbors.forEach(n=>hit(n,attack,{uid:attacker.uid,poisonous:attackerPoison}));
        record('attack',getCard(attacker).name+' atacou '+getCard(target).name+'.',attacker.uid,target.uid,null,attackDetails);
        deaths();
      }
      turn=foe;
    }
    let result='tie';if(boards[0].length&&!boards[1].length)result='win';else if(boards[1].length&&!boards[0].length)result='loss';
    const winners=result==='win'?boards[0]:result==='loss'?boards[1]:[];
    const damage=result==='tie'?0:(result==='win'?(left.level||1):(right.level||1))+winners.reduce((sum,u)=>sum+getCard(u).tier,0);
    record('end',result==='win'?'Sua formação venceu!':result==='loss'?'Sua formação perdeu este combate.':'O combate terminou empatado.');
    return {opponentId:right.id||null,result,damage,events,initialA,initialB,finalA:clone(boards[0]),finalB:clone(boards[1]),maxBoard:capacity,rewardsA:earned[0],rewardsB:earned[1],...(options.measure?{mobilized}:{}),attackLimitReached:attacks>400};
    }finally{buffSink=previousSink;}
  }
  function endTurn(state,options={}){
    const error=recruitGuard(state);if(error)return error;
    const human=getHuman(state),aliveBefore=state.players.filter(p=>!p.dead).length;
    const healthBefore=new Map(state.players.map(p=>[p.id,p.hp]));
    if(options.recruit!==false)state.players.filter(p=>!p.dead&&p.id!==state.humanId).forEach(p=>botRecruit(state,p));
    state.players.filter(p=>!p.dead).forEach(p=>endEffects(state,p));
    let humanCombat=null;
    for(const pair of state.pairings){const a=state.players.find(p=>p.id===pair[0]),b=state.players.find(p=>p.id===pair[1]);if(!a||!b)continue;
      const humanInPair=a.id===human.id||(!pair[2]&&b.id===human.id);
      let left=a,right=b;if(humanInPair&&b.id===human.id){left=b;right=a;}
      const combat=simulateCombat(left,right,Math.floor(nextRandom(state)*4294967296),{...options,maxBoard:boardLimit(state)});
      // Commit only this real fight. A ghost cannot earn recruitment resources.
      for(const reward of combat.rewardsA)if(!pair[2]||left.id===a.id)queueTurnReward(state,left,reward);
      for(const reward of combat.rewardsB)if(!pair[2]||right.id===a.id)queueTurnReward(state,right,reward);
      const dealt=state.round<=5?Math.min(15,combat.damage):combat.damage;combat.damage=dealt;combat.ghost=!!pair[2];
      if(combat.result==='win'){if(!pair[2]||right.id===a.id)right.hp-=dealt;}
      else if(combat.result==='loss'){if(!pair[2]||left.id===a.id)left.hp-=dealt;}
      if(humanInPair){humanCombat=combat;state.lastOpponent=right.id;}
      if(options.onCombat)options.onCombat({round:state.round,leftId:left.id,rightId:right.id,ghost:!!pair[2],combat});
    }
    const eliminated=state.players.filter(p=>!p.dead&&p.hp<=0).sort((a,b)=>a.hp-b.hp||a.id.localeCompare(b.id));
    eliminated.forEach((p,i)=>{p.dead=true;p.rank=aliveBefore-i;appendLog(state,p.name+' terminou em '+p.rank+'º lugar.');});
    let alive=state.players.filter(p=>!p.dead);
    if(alive.length===1){alive[0].rank=1;if(alive[0].id===human.id)state.placement=1;}
    if(human.dead)state.placement=human.rank;
    if(state.round>=35&&(!state.placement||options.spectator)){
      const ranked=alive.slice().sort((a,b)=>b.hp-a.hp||b.board.reduce((s,u)=>s+u.attack+u.health,0)-a.board.reduce((s,u)=>s+u.attack+u.health,0)||a.id.localeCompare(b.id));
      ranked.forEach((p,i)=>{p.rank=i+1;if(i>0)p.dead=true;});state.placement=human.rank;state.tiebreak=true;
      appendLog(state,'Limite de 35 rodadas: desempate por vida e força do campo.');
    }
    state.combat=humanCombat||{opponentId:null,result:'tie',damage:0,events:[],initialA:clone(human.board),initialB:[],finalA:clone(human.board),finalB:[]};
    state.lastRound={round:state.round,result:state.combat.result,opponentId:state.combat.opponentId,ghost:!!state.combat.ghost,
      players:state.players.map(p=>({id:p.id,before:healthBefore.get(p.id),after:p.hp,damage:Math.max(0,healthBefore.get(p.id)-p.hp)}))};
    state.phase='combat';
    const c=state.combat;appendLog(state,'Rodada '+state.round+': '+(c.result==='win'?'vitória':c.result==='loss'?'derrota':'empate')+(c.damage?' · '+c.damage+' de dano.':'.'));
    return ok('O combate começou.');
  }
  function nextRound(state,options={}){
    if(state.phase!=='combat')return fail('O combate ainda não terminou.');
    if(state.placement&&(!options.spectator||state.players.filter(p=>!p.dead).length<=1||state.tiebreak)){state.phase='finished';return ok(state.placement===1?'Você é o campeão dos reinos!':'Você terminou em '+state.placement+'º lugar.');}
    delete state.recruitClock;state.round++;state.phase='recruit';state.combat=null;state.discovery=[];state.pendingRewards=0;state.rewardQueue=[];state.discoverySource='';
    for(const p of state.players.filter(p=>!p.dead)){p.gold=goldIncome(state,p);ensureTide(p).krakenUses=0;for(const u of p.board.concat(p.hand)){if(u.tideUses!==undefined)u.tideUses=0;if(u.birdUses!==undefined)u.birdUses=0;}if(p.level<6)p.upgradeCost=Math.max(0,p.upgradeCost-1);fillShop(state,p,p.frozen);p.frozen=false;deliverTurnRewards(state,p);}
    schedule(state);captureBotView(state);return ok('Rodada '+state.round+' · '+getHuman(state).gold+' moedas disponíveis.');
  }
  function validateState(state,options={}) {
    try {
      const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
      if(!state||state.version!==1||!['recruit','combat','finished'].includes(state.phase))return fail('Formato de partida incompatível.');
      if(!integer(state.round,1,35)||!integer(state.rng,1,4294967295)||!integer(state.uid,0,10000000))return fail('Dados de rodada inválidos.');
      if(!Array.isArray(state.players)||state.players.length!==8||state.humanId!=='human')return fail('Lista de jogadores inválida.');
      if(state.rules!==undefined&&(!state.rules||!integer(state.rules.maxBoard,5,10)||![0,60,120].includes(state.rules.recruitSeconds)))return fail('Opções de jogo inválidas.');
      const capacity=boardLimit(state),roomRules=normalizeRules(state.rules);
      if(state.rules?.startingHealth!==undefined&&!integer(state.rules.startingHealth,10,100)||state.rules?.maxGold!==undefined&&!integer(state.rules.maxGold,5,20))return fail('Vida ou ouro da partida inválidos.');
      if(state.recruitClock!==undefined&&(!state.recruitClock||state.recruitClock.round!==state.round||!integer(state.recruitClock.deadline,1,8640000000000000)))return fail('Cronômetro inválido.');
      const playerIds=new Set(),unitIds=new Set();
      const validHistory=u=>(u.baseAttack===undefined||integer(u.baseAttack,0,9999))&&(u.baseHealth===undefined||integer(u.baseHealth,1,9999))&&(u.buffHistory===undefined||(Array.isArray(u.buffHistory)&&u.buffHistory.length<=256&&u.buffHistory.every(b=>b&&typeof b.source==='string'&&b.source.length<=100&&typeof b.label==='string'&&b.label.length<=120&&['play','onPlay','end','start','family','summon','inherit','death','allyDeath','triple','legacy','spell','spellReaction'].includes(b.reason)&&['permanent','combat'].includes(b.scope)&&integer(b.attack,-99999,99999)&&integer(b.health,-99999,99999)&&Array.isArray(b.keywords)&&b.keywords.length<=7&&b.keywords.every(k=>['taunt','shield','reborn','poisonous','windfury','cleave','allFamilies'].includes(k)))));
      const validReward=r=>r&&typeof r.source==='string'&&r.source.length<=80&&(r.kind==='spell'?r.cardId==='spell-mare':r.kind==='card'?INDEX[r.cardId]&&!INDEX[r.cardId].token:integer(r.tier,1,6)&&(r.family===undefined||FAMILIES.some(f=>f.id===r.family))&&(r.atMost===undefined||typeof r.atMost==='boolean')&&(r.minTier===undefined||integer(r.minTier,1,r.tier))&&(r.exclude===undefined||(Array.isArray(r.exclude)&&r.exclude.length<=RECRUITS.length&&r.exclude.every(id=>INDEX[id]&&!INDEX[id].token))));
      const validUnit=(u,unique)=>{
        if(!u||!INDEX[u.cardId]||typeof u.uid!=='string'||u.uid.length>80||!integer(u.attack,0,9999)||!integer(u.health,1,9999)||typeof u.golden!=='boolean'||!validHistory(u)||u.buffHistory?.some(b=>b.scope!=='permanent'))return false;
        if(u.tidesReceived!==undefined&&(!integer(u.tidesReceived,0,9999)||isSpell(u)&&u.tidesReceived!==0))return false;
        if(u.tideUses!==undefined&&!integer(u.tideUses,0,3))return false;
        if(u.birdUses!==undefined&&!integer(u.birdUses,0,3))return false;
        if(isSpell(u)&&(u.attack!==0||u.health!==1||u.golden||u.tripleReward||u.buffHistory?.length||['taunt','shield','reborn','poisonous','cleave','windfury','allFamilies'].some(k=>u[k])))return false;
        if(unique){if(unitIds.has(u.uid))return false;unitIds.add(u.uid);}
        return ['taunt','shield','reborn','poisonous','cleave','windfury','allFamilies','tripleReward'].every(k=>u[k]===undefined||typeof u[k]==='boolean');
      };
      for(const p of state.players){
        if(!p||typeof p.id!=='string'||playerIds.has(p.id)||typeof p.name!=='string'||p.name.length>60||typeof p.avatar!=='string'||p.avatar.length>30||!FAMILIES.some(f=>f.id===p.family))return fail('Jogador inválido.');
        playerIds.add(p.id);
        if(p.strategy!==undefined&&!STRATEGIES.some(s=>s.id===p.strategy&&s.family===p.family))return fail('Estratégia de jogador inválida.');
        if(!integer(p.hp,-9999,roomRules.startingHealth)||!integer(p.level,1,6)||!integer(p.gold,0,1000)||!integer(p.upgradeCost,0,10)||typeof p.dead!=='boolean'||typeof p.frozen!=='boolean')return fail('Atributos de jogador inválidos.');
        if(p.tide!==undefined&&(!p.tide||!integer(p.tide.attack,1,9999)||!integer(p.tide.health,1,9999)||!integer(p.tide.krakenUses,0,3)))return fail('Melhorias de Maré inválidas.');
        if(p.boardLimit!==undefined&&p.boardLimit!==capacity)return fail('Limite do campo divergente.');
        if(p.freeRefreshes!==undefined&&!integer(p.freeRefreshes,0,9999))return fail('Renovações gratuitas inválidas.');
        if(p.baseGoldCap!==undefined&&p.baseGoldCap!==roomRules.maxGold)return fail('Ouro base divergente.');
        if(p.botDifficulty!==undefined&&!['easy','normal','hard'].includes(p.botDifficulty))return fail('Nível de bot inválido.');
        if(p.goldCap!==undefined&&!integer(p.goldCap,roomRules.maxGold,roomRules.maxGold+5))return fail('Limite de ouro inválido.');
        if(p.turnRewards!==undefined&&(!Array.isArray(p.turnRewards)||p.turnRewards.length>10||!p.turnRewards.every(r=>['card','discover','spell'].includes(r.kind)&&validReward(r))))return fail('Recompensas de fim do turno inválidas.');
        if(p.rank!==null&&!integer(p.rank,1,8))return fail('Classificação inválida.');
        for(const [key,slotCapacity] of [['board',capacity],['hand',10],['shop',6]])if(!Array.isArray(p[key])||p[key].length>slotCapacity||!p[key].every(u=>validUnit(u,true)&&(key==='hand'||!isSpell(u))))return fail('Cartas inválidas na partida.');
      }
      // Optional public snapshot: older saves remain valid without it. It
      // contains only public units, and has its own namespace for unit IDs.
      if(state.botView!==undefined){
        const v=state.botView,seen=new Set();
        if(!v||!integer(v.round,1,state.round)||!Array.isArray(v.players)||v.players.length!==8)return fail('Observação pública inválida.');
        for(const p of v.players){if(!p||!playerIds.has(p.id)||seen.has(p.id)||!integer(p.level,1,6)||!integer(p.hp,-9999,roomRules.startingHealth)||typeof p.dead!=='boolean'||!Array.isArray(p.board)||p.board.length>capacity||!p.board.every(u=>validUnit(u,false)&&!isSpell(u)))return fail('Observação pública inválida.');seen.add(p.id);}
      }
      if(!playerIds.has('human')||!Array.isArray(state.pairings)||state.pairings.length>4||state.pairings.some(pair=>!Array.isArray(pair)||!playerIds.has(pair[0])||!playerIds.has(pair[1])))return fail('Confrontos inválidos.');
      // Optional for compatibility with expeditions saved before damage summaries existed.
      if(state.lastRound!==undefined){
        const r=state.lastRound,seen=new Set();
        if(!r||!integer(r.round,1,state.round)||!['win','loss','tie'].includes(r.result)||!playerIds.has(r.opponentId)&&!(options.spectator&&r.opponentId===null)||typeof r.ghost!=='boolean'||!Array.isArray(r.players)||r.players.length!==8)return fail('Resumo da rodada inválido.');
        for(const p of r.players){
          if(!p||!playerIds.has(p.id)||seen.has(p.id)||!integer(p.before,-9999,roomRules.startingHealth)||!integer(p.after,-9999,roomRules.startingHealth)||!integer(p.damage,0,100)||p.damage!==Math.max(0,p.before-p.after))return fail('Dano da rodada inválido.');
          seen.add(p.id);
        }
      }
      if(!Array.isArray(state.discovery)||state.discovery.length>3||!state.discovery.every(u=>validUnit(u,true)&&!isSpell(u))||!integer(state.pendingRewards,0,10))return fail('Recompensa inválida.');
      if(state.rewardQueue!==undefined&&(!Array.isArray(state.rewardQueue)||state.rewardQueue.length!==state.pendingRewards||!state.rewardQueue.every(r=>(r.kind===undefined||r.kind==='discover')&&validReward(r))))return fail('Fila de descobertas inválida.');
      if(state.discoverySource!==undefined&&(typeof state.discoverySource!=='string'||state.discoverySource.length>80))return fail('Origem da descoberta inválida.');
      const human=getHuman(state);
      if(state.discovery.length&& (state.phase!=='recruit'||state.discovery.length!==3||!state.pendingRewards||human.hand.length>=10))return fail('A recompensa desta partida não pode ser recebida.');
      if(!state.discovery.length&&state.pendingRewards)return fail('Recompensa pendente sem opções.');
      if(state.players.some(p=>p.hp<=0&&!p.dead))return fail('Jogador eliminado ainda está ativo.');
      if((!playerIds.has(state.opponentId)||state.opponentId===state.humanId)&&!(options.spectator&&human.dead&&state.opponentId===null))return fail('Adversário inválido.');
      if(state.phase==='recruit'){
        if(!options.spectator&&(human.dead||human.hp<=0||state.placement!==null))return fail('Esta partida não pode continuar recrutando.');
        const seen=new Set();
        for(const pair of state.pairings){
          if((pair.length!==2&&pair.length!==3)||pair[0]===pair[1]||(pair.length===3&&pair[2]!=='ghost'))return fail('Confronto inválido.');
          const a=state.players.find(p=>p.id===pair[0]),b=state.players.find(p=>p.id===pair[1]);
          if(a.dead||seen.has(a.id)||(pair[2]? !b.dead : b.dead||seen.has(b.id)))return fail('Jogadores repetidos ou inativos nos confrontos.');
          seen.add(a.id);if(!pair[2])seen.add(b.id);
        }
        if(state.players.some(p=>!p.dead&&!seen.has(p.id)))return fail('Há jogadores sem confronto.');
        const humanPair=state.pairings.find(pair=>pair[0]===human.id||(!pair[2]&&pair[1]===human.id));
        if(!(options.spectator&&human.dead)&&(!humanPair||(humanPair[0]===human.id?humanPair[1]:humanPair[0])!==state.opponentId))return fail('Confronto do jogador inválido.');
      }
      if(!Array.isArray(state.log)||state.log.length>100||state.log.some(line=>typeof line!=='string'||line.length>500))return fail('Histórico inválido.');
      if(state.placement!==null&&!integer(state.placement,1,8))return fail('Resultado inválido.');
      if(state.phase==='finished'&&!state.placement)return fail('Partida finalizada sem classificação.');
      if(state.phase==='combat'){
        const c=state.combat;
        if(!c||!['win','loss','tie'].includes(c.result)||!integer(c.damage,0,100)||!Array.isArray(c.events)||c.events.length>5000)return fail('Repetição de combate inválida.');
        const combatUnit=u=>u&&!isSpell(u)&&INDEX[u.cardId]&&typeof u.uid==='string'&&integer(u.attack,0,9999)&&integer(u.health,-99999,9999)&&validHistory(u);
        for(const key of ['initialA','initialB','finalA','finalB'])if(!Array.isArray(c[key])||c[key].length>capacity||!c[key].every(combatUnit))return fail('Campo de combate inválido.');
        for(const event of c.events)if(!event||typeof event.text!=='string'||event.text.length>500||!Array.isArray(event.a)||!Array.isArray(event.b)||event.a.length>capacity||event.b.length>capacity||!event.a.every(combatUnit)||!event.b.every(combatUnit)||event.buffChanges!==undefined&&(!Array.isArray(event.buffChanges)||event.buffChanges.length>capacity*2||event.buffChanges.some(b=>!b||typeof b.uid!=='string'||b.uid.length>80||!integer(b.attack,-9999,9999)||!integer(b.health,-9999,9999))))return fail('Evento de combate inválido.');
      }
      return ok('Partida válida.');
    } catch (_) {return fail('Não foi possível ler esta partida.');}
  }
  function withRecruitPlayer(state,playerId,action){
    const p=state.players.find(p=>p.id===playerId);if(!p)throw Error('Jogador externo desconhecido.');
    const keys=['discovery','pendingRewards','rewardQueue','discoverySource'];
    const saved=Object.fromEntries(keys.map(k=>[k,{present:Object.hasOwn(state,k),value:state[k]}]));
    const previousId=state.humanId,previousActing=state.externalActing;
    const context=p.externalRecruit||{discovery:[],pendingRewards:0,rewardQueue:[],discoverySource:''};
    state.humanId=p.id;state.externalActing=p.id;
    for(const key of keys)state[key]=context[key];
    try{return action(p);}finally{
      p.externalRecruit=Object.fromEntries(keys.map(k=>[k,state[k]]));
      for(const key of keys){if(saved[key].present)state[key]=saved[key].value;else delete state[key];}
      state.humanId=previousId;
      if(previousActing===undefined)delete state.externalActing;else state.externalActing=previousActing;
    }
  }
  return {DEFAULT_RULES,SPELLS,isSpell,tidePower,leviathanDamage,castTideFor,normalizeRules,boardLimit,getCompositions,COMPOSITION_CATALOG,withRecruitPlayer,getBuffSummary,CARDS,FAMILIES,STRATEGIES,createGame,createUnit,getCard,getCardText,getCardSkills,getHuman,getOpponent,getFamilyCounts,getSynergies,familiesOf,hasFamily,uniqueFamilies,PLAY_EFFECTS,DEATH_EFFECTS,END_EFFECTS,START_EFFECTS,playTargets,bestPlayTarget,goldIncome,normalizeState,buy,play,sell,sellHand,reorder,refresh,freeze,upgrade,discover,endTurn,nextRound,simulateCombat,validateState,endEffects,deliverTurnRewards,botRecruit,botChooseDiscovery,botComposition,scoreUnit};
});



