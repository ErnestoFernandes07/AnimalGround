(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.FaunaEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FAMILIES = [
    {id:'felinos',name:'Felinos',color:'#e9af5b',description:'2 / 4 / 6 felinos: +2 / +4 / +8 de ataque em combate.'},
    {id:'canideos',name:'Canídeos',color:'#a0c9cf',description:'2 / 4 / 6 canídeos: +1 / +2 / +4 de ataque e vida em combate.'},
    {id:'insetos',name:'Insetos',color:'#b2cc73',description:'2 / 4 / 6 insetos: cada inseto original invoca uma larva 1/1, 2/2 ou 3/3 ao morrer.'},
    {id:'aquaticos',name:'Aquáticos',color:'#79bade',description:'2 / 4 / 6 aquáticos: +2 / +5 / +9 de vida em combate.'},
    {id:'aves',name:'Aves',color:'#e1b2d9',description:'2 aves: a primeira recebe Escudo. Com 4 / 6, as primeiras 2 / 3 recebem Escudo.'},
    {id:'dragoes',name:'Dragões',color:'#c994ec',description:'2 / 4 / 6 dragões: causam 2 / 5 / 9 de dano a um inimigo no início do combate.'},
    {id:'neutros',name:'Neutros',color:'#c5c0ab',description:'Com 3 / 5 famílias diferentes no campo, neutros recebem +2/+2 ou +4/+4 em combate.'}
  ];
  const CARDS = [];
  function card(id,name,family,tier,attack,health,text,keywords,effect) {
    CARDS.push({id,name,family,tier,attack,health,text,keywords:keywords||[],effect:effect||null});
  }
  card('gatinho','Gatinho do Bosque','felinos',1,2,1,'Ao jogar: outro felino recebe +1 de ataque.',[],'catSmall');
  card('cao','Cão de Guarda','canideos',1,2,3,'Um companheiro leal. Fica mais forte com a matilha.');
  card('formiga','Formiga Operária','insetos',1,1,2,'Último suspiro: invoca uma Larva 1/1.',[],'larva');
  card('peixe','Peixe-Palhaço','aquaticos',1,1,3,'Ao jogar: outro aquático recebe +1/+1.',[],'fishSmall');
  card('pardal','Pardal Mensageiro','aves',1,2,2,'Ao jogar: outro aliado recebe +1 de vida.',[],'birdSmall');
  card('dragonete','Dragonete de Brasa','dragoes',1,1,3,'Fim do turno: recebe +1 de ataque.',[],'emberGrow');
  card('tartaruga','Tartaruga Anciã','neutros',1,1,4,'Provocar. Protege os aliados.', ['taunt']);
  card('lince','Lince das Neves','felinos',2,3,3,'Ao jogar: outro felino recebe +2/+1.',[],'catMedium');
  card('lobo','Lobo Cinzento','canideos',2,3,3,'Fim do turno: outro canídeo recebe +1/+1.',[],'wolfGrow');
  card('abelha','Abelha Sentinela','insetos',2,2,3,'Último suspiro: invoca duas Larvas 1/1.',[],'larvae');
  card('caranguejo','Caranguejo de Coral','aquaticos',2,2,5,'Provocar.', ['taunt']);
  card('coruja','Coruja Sábia','aves',2,3,3,'Ao jogar: um aliado de cada outra família recebe +1 de vida.',[],'owl');
  card('dragon-cobre','Dragão de Cobre','dragoes',2,3,4,'Ao jogar: outro dragão recebe +3 de ataque.',[],'copper');
  card('raposa','Raposa Mercadora','neutros',2,3,3,'Ao vender: recebe 2 moedas extras.',[],'merchant');
  card('pantera','Pantera da Sombra','felinos',3,4,3,'Varredura: também atinge os vizinhos do alvo.', ['cleave']);
  card('husky','Husky das Montanhas','canideos',3,3,5,'Ao jogar: outros canídeos recebem +1/+2.',[],'husky');
  card('besouro','Besouro de Âmbar','insetos',3,3,6,'Escudo: ignora o primeiro dano recebido.', ['shield']);
  card('tubarao','Tubarão de Recife','aquaticos',3,5,4,'Quando outro aliado morre em combate, recebe +2 de ataque.',[],'shark');
  card('pelicano','Pelicano Pescador','aves',3,3,5,'Ao jogar: seus aquáticos recebem +2/+2.',[],'pelican');
  card('dragon-ametista','Dragão de Ametista','dragoes',3,4,5,'Escudo.', ['shield']);
  card('capivara','Capivara Amigável','neutros',3,3,6,'Fim do turno: dois aliados de famílias diferentes recebem +1/+1.',[],'capybara');
  card('tigre','Tigre da Aurora','felinos',4,6,5,'Ao jogar: outros felinos recebem +3 de ataque.',[],'tiger');
  card('lobo-alfa','Lobo Alfa','canideos',4,5,7,'Fim do turno: dois outros canídeos recebem +2/+2.',[],'alpha');
  card('vaga-lume','Vaga-lume Solar','insetos',4,4,7,'Fim do turno: um inseto e um dragão recebem +2/+2.',[],'firefly');
  card('orca','Orca dos Mares','aquaticos',4,6,7,'Ao jogar: outros aquáticos recebem +3 de vida.',[],'orca');
  card('aguia','Águia Real','aves',4,5,5,'Ataque duplo: ataca duas vezes em sua vez.', ['windfury']);
  card('dragon-coral','Dragão de Coral','dragoes',4,5,6,'Fim do turno: recebe +1/+1 por outro dragão ou aquático aliado.',[],'coral');
  card('elefante','Elefante Guardião','neutros',4,4,10,'Provocar. Ao jogar: outros aliados recebem +2 de vida.', ['taunt'],'elephant');
  card('leao','Leão da Savana','felinos',5,7,7,'Último suspiro: seus felinos recebem +4/+4 neste combate.',[],'lion');
  card('cerbero','Cérbero Selvagem','canideos',5,6,8,'Varredura: também atinge os vizinhos do alvo.', ['cleave']);
  card('louva-deus','Louva-a-deus Jade','insetos',5,7,5,'Peçonha: qualquer dano letaliza o alvo.', ['poisonous']);
  card('baleia','Baleia Estelar','aquaticos',5,5,11,'Último suspiro: invoca dois Peixinhos 3/3.',[],'whale');
  card('fenix','Fênix do Alvorecer','aves',5,6,5,'Renascer: retorna uma vez com 1 de vida.', ['reborn']);
  card('dragon-esmeralda','Dragão de Esmeralda','dragoes',5,6,9,'Fim do turno: outros dragões recebem +2/+2.',[],'emerald');
  card('panda','Panda Jardineiro','neutros',5,5,9,'Fim do turno: um aliado de cada outra família recebe +1/+2.',[],'panda');
  card('dente-sabre','Dente-de-Sabre','felinos',6,9,8,'Escudo. Varredura.', ['shield','cleave']);
  card('fenrir','Fenrir da Lua','canideos',6,8,10,'Fim do turno: outros canídeos recebem +3/+3.',[],'fenrir');
  card('rainha','Rainha do Enxame','insetos',6,8,9,'Último suspiro: invoca três Soldados 4/4.',[],'queen');
  card('leviata','Leviatã Abissal','aquaticos',6,8,12,'Provocar. Último suspiro: causa 4 de dano a todos os inimigos.', ['taunt'],'leviathan');
  card('roc','Roc Celestial','aves',6,9,8,'Escudo. Ataque duplo.', ['shield','windfury']);
  card('dragon-ancestral','Dragão Ancestral','dragoes',6,10,10,'Ao jogar: outros dragões recebem +4/+4. Fim do turno: recebe +2/+2.',[],'ancient');
  card('cervo','Cervo das Estações','neutros',6,6,12,'Fim do turno: um aliado de cada outra família recebe +3/+3.',[],'stag');
  card('token-larva','Larva','insetos',1,1,1,'Invocação.');
  card('token-peixe','Peixinho','aquaticos',1,3,3,'Invocação.');
  card('token-soldado','Soldado do Enxame','insetos',1,4,4,'Invocação.');
  CARDS.filter(c=>c.id.indexOf('token-')===0).forEach(c=>c.token=true);
  const INDEX=Object.fromEntries(CARDS.map(c=>[c.id,c]));
  const SHORT_TEXT={
    cao:'Sem habilidade própria. Combina com a matilha.',tartaruga:'Provocar.',caranguejo:'Provocar.',
    gatinho:'Ao jogar: +1 ataque a outro felino.',peixe:'Ao jogar: +1/+1 a outro aquático.',pardal:'Ao jogar: +1 vida a outro aliado.',
    dragonete:'Fim do turno: +1 ataque.',lince:'Ao jogar: +2/+1 a outro felino.',lobo:'Fim do turno: +1/+1 a outro canídeo.',
    formiga:'Ao morrer: uma Larva 1/1.',abelha:'Ao morrer: duas Larvas 1/1.',coruja:'Ao jogar: +1 vida a um aliado de cada outra família.',
    'dragon-cobre':'Ao jogar: +3 ataque a outro dragão.',raposa:'Ao vender: +2 ouros extras.',pantera:'Varredura.',
    husky:'Ao jogar: +1/+2 aos outros canídeos.',besouro:'Escudo.',tubarao:'Aliado morre em combate: +2 ataque.',
    pelicano:'Ao jogar: +2/+2 aos aquáticos.',capivara:'Fim do turno: +1/+1 a dois aliados de famílias diferentes.',
    tigre:'Ao jogar: +3 ataque aos outros felinos.','lobo-alfa':'Fim do turno: +2/+2 a dois outros canídeos.',
    'vaga-lume':'Fim do turno: +2/+2 a outro inseto e outro dragão.',orca:'Ao jogar: +3 vida aos outros aquáticos.',aguia:'Ataque duplo.',
    'dragon-coral':'Fim do turno: +1/+1 por outro dragão ou aquático.',elefante:'Provocar. Ao jogar: +2 vida aos outros aliados.',
    leao:'Ao morrer: +4/+4 aos felinos em combate.',cerbero:'Varredura.','louva-deus':'Peçonha.',baleia:'Ao morrer: dois Peixinhos 3/3.',fenix:'Renascer.',
    'dragon-esmeralda':'Fim do turno: +2/+2 aos outros dragões.',panda:'Fim do turno: +1/+2 a um aliado de cada outra família.',
    fenrir:'Fim do turno: +3/+3 aos outros canídeos.',rainha:'Ao morrer: três Soldados 4/4.',
    leviata:'Provocar. Ao morrer: 4 de dano a cada inimigo.',
    'dragon-ancestral':'Ao jogar: +4/+4 aos outros dragões. Fim do turno: +2/+2.',
    cervo:'Fim do turno: +3/+3 a um aliado de cada outra família.'
  };
  function getCardText(value,compact=false){
    const c=getCard(value),text=compact?(SHORT_TEXT[c.id]||c.text):c.text;
    // Target/summon counts are spelled out. Golden effects double numerical strength,
    // not their target count, keyword charges or family composition bonuses.
    return value.golden&&c.effect?text.replace(/\d+/g,n=>String(Number(n)*2)):text;
  }
  const RECRUITS=CARDS.filter(c=>!c.token);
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
    c.keywords.forEach(k=>u[k]=true);return u;
  }
  function unit(state,cardId,golden) {return createUnit(cardId,'u'+(++state.uid),golden);}
  function getHuman(state){return state.players.find(p=>p.id===state.humanId);}
  function getOpponent(state){return state.players.find(p=>p.id===state.opponentId)||null;}
  function appendLog(state,text){state.log.push(text);if(state.log.length>90)state.log.splice(0,state.log.length-90);}
  function buff(u,a,h){if(!u)return;u.attack=Math.min(9999,u.attack+a);u.health=Math.min(9999,u.health+h);}
  function family(u){return getCard(u).family;}
  function eligible(board,f,exclude){return board.filter(u=>u!==exclude&&(!f||family(u)===f));}
  function buffRandom(state,items,a,h){const target=pick(state,items);buff(target,a,h);}
  function uniqueFamilies(board,exclude){const seen=new Set();return board.filter(u=>{if(u===exclude)return false;const f=family(u);if(seen.has(f))return false;seen.add(f);return true;});}
  function getSynergies(board) {
    const counts={};board.forEach(u=>counts[family(u)]=(counts[family(u)]||0)+1);
    const diversity=Object.keys(counts).length;
    return FAMILIES.filter(f=>counts[f.id]).map(f=>({family:f.id,count:counts[f.id],title:f.name,description:f.description,active:f.id==='neutros'?diversity>=3:counts[f.id]>=2,level:f.id==='neutros'?(diversity>=5?2:diversity>=3?1:0):(counts[f.id]>=6?3:counts[f.id]>=4?2:counts[f.id]>=2?1:0)}));
  }
  function recruitGuard(state,allowDiscovery){if(state.phase!=='recruit')return fail('Aguarde a fase de recrutamento.');if(!allowDiscovery&&state.discovery.length)return fail('Escolha primeiro a recompensa da tripla.');return null;}
  function fillShop(state,p){p.shop=[];const pool=RECRUITS.filter(c=>c.tier<=p.level);for(let i=0;i<SHOP_SIZE[p.level];i++)p.shop.push(unit(state,pick(state,pool).id));}
  function initPlayer(id,name,avatar,f){return {id,name,avatar,family:f,hp:40,level:1,gold:3,upgradeCost:5,board:[],hand:[],shop:[],frozen:false,dead:false,rank:null};}
  function createGame(options) {
    options=options||{};const seed=numberSeed(options.seed);
    const state={version:1,seed,rng:seed,uid:0,round:1,phase:'recruit',difficulty:['easy','normal','hard'].includes(options.difficulty)?options.difficulty:'normal',humanId:'human',opponentId:null,players:[initPlayer('human','Você','🧭','neutros'),...HEROES.map(h=>initPlayer(...h))],log:[],combat:null,discovery:[],pendingRewards:0,placement:null,pairings:[],lastOpponent:null};
    state.players.forEach(p=>fillShop(state,p));schedule(state);appendLog(state,'A taverna abriu. Recrute seu primeiro animal!');return state;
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
    for(const c of RECRUITS){let matches=p.board.concat(p.hand).filter(u=>u.cardId===c.id&&!u.golden);
      while(matches.length>=3){const selected=matches.slice(0,3),ids=new Set(selected.map(u=>u.uid));
        const g=unit(state,c.id,true);for(const u of selected){g.attack+=Math.max(0,u.attack-c.attack);g.health+=Math.max(0,u.health-c.health);}
        g.attack=Math.min(9999,g.attack);g.health=Math.min(9999,g.health);g.tripleReward=true;
        p.board=p.board.filter(u=>!ids.has(u.uid));p.hand=p.hand.filter(u=>!ids.has(u.uid));p.hand.push(g);made++;
        if(p.id===state.humanId)appendLog(state,'Tripla! '+c.name+' virou uma carta dourada. Jogue-a para descobrir uma carta.');matches=p.board.concat(p.hand).filter(u=>u.cardId===c.id&&!u.golden);
      }
    }return made;
  }
  function buyFor(state,p,index){const u=p.shop[index];if(!u)return fail('Esta oferta não está disponível.');if(p.gold<3)return fail('Você precisa de 3 moedas.');
    const duplicates=p.board.concat(p.hand).filter(v=>v.cardId===u.cardId&&!v.golden).length;
    if(p.hand.length>=10)return fail('Sua mão está cheia (10 cartas).');p.gold-=3;p.shop.splice(index,1);p.hand.push(u);checkTriples(state,p);return ok(getCard(u).name+' foi para sua mão.');}
  function buy(state,index){const error=recruitGuard(state);return error||buyFor(state,getHuman(state),index);}
  function battlecry(state,p,u){const c=getCard(u),m=u.golden?2:1,other=eligible(p.board,null,u);
    switch(c.effect){
      case 'catSmall':buffRandom(state,eligible(p.board,'felinos',u),m,0);break;
      case 'fishSmall':buffRandom(state,eligible(p.board,'aquaticos',u),m,m);break;
      case 'birdSmall':buffRandom(state,other,0,m);break;
      case 'catMedium':buffRandom(state,eligible(p.board,'felinos',u),2*m,m);break;
      case 'owl':uniqueFamilies(other.filter(v=>family(v)!==c.family)).forEach(v=>buff(v,0,m));break;
      case 'copper':buffRandom(state,eligible(p.board,'dragoes',u),3*m,0);break;
      case 'husky':eligible(p.board,'canideos',u).forEach(v=>buff(v,m,2*m));break;
      case 'pelican':eligible(p.board,'aquaticos',u).forEach(v=>buff(v,2*m,2*m));break;
      case 'tiger':eligible(p.board,'felinos',u).forEach(v=>buff(v,3*m,0));break;
      case 'orca':eligible(p.board,'aquaticos',u).forEach(v=>buff(v,0,3*m));break;
      case 'elephant':other.forEach(v=>buff(v,0,2*m));break;
      case 'ancient':eligible(p.board,'dragoes',u).forEach(v=>buff(v,4*m,4*m));break;
    }
  }
  function offerDiscovery(state,p){const tier=Math.min(6,p.level+1),options=shuffle(state,RECRUITS.filter(c=>c.tier===tier)).slice(0,3).map(c=>unit(state,c.id));if(p.id===state.humanId)state.discovery=options;return options;}
  function playFor(state,p,index,slot){const u=p.hand[index];if(!u)return fail('Escolha uma carta da mão.');if(p.board.length>=7)return fail('Seu campo está cheio. Venda um animal primeiro.');p.hand.splice(index,1);const pos=Number.isInteger(slot)?Math.max(0,Math.min(slot,p.board.length)):p.board.length;p.board.splice(pos,0,u);battlecry(state,p,u);if(u.tripleReward){delete u.tripleReward;if(p.id===state.humanId){state.pendingRewards++;if(!state.discovery.length)offerDiscovery(state,p);}else{const choices=offerDiscovery(state,p);choices.sort((a,b)=>scoreUnit(p,b)-scoreUnit(p,a));if(p.hand.length<10)p.hand.push(choices[0]);checkTriples(state,p);}}return ok(getCard(u).name+' entrou no campo.');}
  function play(state,index,slot){const error=recruitGuard(state);return error||playFor(state,getHuman(state),index,slot);}
  function discover(state,index){const error=recruitGuard(state,true);if(error)return error;const u=state.discovery[index];if(!u)return fail('Escolha uma das três cartas.');const p=getHuman(state);if(p.hand.length>=10)return fail('Sua mão está cheia.');p.hand.push(u);state.discovery=[];state.pendingRewards=Math.max(0,state.pendingRewards-1);checkTriples(state,p);if(state.pendingRewards)offerDiscovery(state,p);return ok('Você descobriu '+getCard(u).name+'.');}
  function sellFor(state,p,index){const u=p.board[index];if(!u)return fail('Selecione um animal do seu campo.');p.board.splice(index,1);const value=1+(getCard(u).effect==='merchant'?2*(u.golden?2:1):0);p.gold+=value;return ok(getCard(u).name+' vendido por '+value+' moeda'+(value===1?'':'s')+'.');}
  function sell(state,index){const error=recruitGuard(state);return error||sellFor(state,getHuman(state),index);}
  function sellHand(state,index){
    const error=recruitGuard(state);if(error)return error;
    const p=getHuman(state),u=p.hand[index];if(!u)return fail('Escolha uma carta da mão.');
    p.hand.splice(index,1);
    const value=1+(getCard(u).effect==='merchant'?2*(u.golden?2:1):0);
    p.gold+=value;return ok(getCard(u).name+' vendido por '+value+' moeda'+(value===1?'':'s')+'.');
  }
  function reorder(state,from,to){const error=recruitGuard(state);if(error)return error;const p=getHuman(state);if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=p.board.length||to>=p.board.length)return fail('Posição inválida.');p.board.splice(to,0,p.board.splice(from,1)[0]);return ok('Formação reorganizada.');}
  function refresh(state){const error=recruitGuard(state);if(error)return error;const p=getHuman(state);if(p.gold<1)return fail('Você precisa de 1 moeda.');p.gold--;p.frozen=false;fillShop(state,p);return ok('Novas ofertas na taverna.');}
  function freeze(state){const error=recruitGuard(state);if(error)return error;const p=getHuman(state);p.frozen=!p.frozen;return ok(p.frozen?'Ofertas congeladas para o próximo turno.':'Ofertas descongeladas.');}
  function upgradeFor(state,p){if(p.level>=6)return fail('A taverna já está no nível máximo.');if(p.gold<p.upgradeCost)return fail('Moedas insuficientes para evoluir a taverna.');p.gold-=p.upgradeCost;p.level++;p.upgradeCost=UPGRADE_COSTS[p.level];return ok('Taverna no nível '+p.level+'! Atualize para encontrar novas cartas.');}
  function upgrade(state){const error=recruitGuard(state);return error||upgradeFor(state,getHuman(state));}
  function endEffects(state,p){
    for(const u of p.board.slice()){const c=getCard(u),m=u.golden?2:1;switch(c.effect){
      case 'emberGrow':buff(u,m,0);break;
      case 'wolfGrow':buffRandom(state,eligible(p.board,'canideos',u),m,m);break;
      case 'capybara':shuffle(state,uniqueFamilies(shuffle(state,eligible(p.board,null,u)))).slice(0,2).forEach(v=>buff(v,m,m));break;
      case 'alpha':shuffle(state,eligible(p.board,'canideos',u)).slice(0,2).forEach(v=>buff(v,2*m,2*m));break;
      case 'firefly':buffRandom(state,eligible(p.board,'insetos',u),2*m,2*m);buffRandom(state,eligible(p.board,'dragoes',u),2*m,2*m);break;
      case 'coral':{const n=eligible(p.board,null,u).filter(v=>['dragoes','aquaticos'].includes(family(v))).length;buff(u,n*m,n*m);break;}
      case 'emerald':eligible(p.board,'dragoes',u).forEach(v=>buff(v,2*m,2*m));break;
      case 'panda':uniqueFamilies(shuffle(state,eligible(p.board,null,u).filter(v=>family(v)!==c.family))).forEach(v=>buff(v,m,2*m));break;
      case 'fenrir':eligible(p.board,'canideos',u).forEach(v=>buff(v,3*m,3*m));break;
      case 'ancient':buff(u,2*m,2*m);break;
      case 'stag':uniqueFamilies(shuffle(state,eligible(p.board,null,u).filter(v=>family(v)!==c.family))).forEach(v=>buff(v,3*m,3*m));break;
    }}
  }
  function scoreUnit(p,u){const c=getCard(u),same=p.board.filter(v=>family(v)===c.family).length;return u.attack+u.health*.9+c.tier*.7+(c.family===p.family?3+same*1.5:0)+(u.golden?8:0)+(u.shield?5:0)+(u.cleave?7:0)+(u.poisonous?10:0)+(u.reborn?4:0)+(u.windfury?4:0)+(['wolfGrow','alpha','emerald','fenrir','stag','panda','firefly','coral'].includes(c.effect)?4:0);}
  function botPlayHand(state,p){let safety=0;while(p.hand.length&&safety++<20){p.hand.sort((a,b)=>scoreUnit(p,b)-scoreUnit(p,a));if(p.board.length>=7){const weakest=p.board.reduce((best,u,i)=>scoreUnit(p,u)<scoreUnit(p,p.board[best])?i:best,0);if(scoreUnit(p,p.hand[0])<=scoreUnit(p,p.board[weakest])+1&&!p.hand[0].tripleReward)break;sellFor(state,p,weakest);}playFor(state,p,0);}}
  function botRecruit(state,p){
    botPlayHand(state,p);
    const eagerness=state.difficulty==='easy'?1:state.difficulty==='hard'?-1:0;
    const desired=Math.min(6,Math.max(1,Math.floor((state.round+2-eagerness)/3)+1));
    if(p.level<desired&&p.gold>=p.upgradeCost&&((p.board.length>=3)||state.round===2)&&p.upgradeCost<=p.gold-(p.board.length<4?3:0))upgradeFor(state,p);
    let budget=0;
    while(p.gold>=3&&budget++<20){
      const rated=p.shop.map((u,i)=>{const dupe=p.board.concat(p.hand).filter(v=>v.cardId===u.cardId&&!v.golden).length;return {i,u,value:scoreUnit(p,u)+(dupe>=2?45:dupe===1?5:0)};}).sort((a,b)=>b.value-a.value);
      const best=rated[0];const weakest=p.board.length?p.board.reduce((n,u)=>Math.min(n,scoreUnit(p,u)),Infinity):0;
      if(best&&(p.board.length<7||best.value>weakest+2||p.board.concat(p.hand).filter(v=>v.cardId===best.u.cardId&&!v.golden).length>=2)){
        const result=buyFor(state,p,best.i);if(!result.ok)break;botPlayHand(state,p);
      }else if(p.gold>=4){p.gold--;fillShop(state,p);}else break;
    }
    if(p.level<desired&&p.gold>=p.upgradeCost)upgradeFor(state,p);
    botPlayHand(state,p);
    p.board.sort((a,b)=>{const av=(a.cleave?100:0)+(a.poisonous?30:0)+a.attack-(a.taunt?10:0),bv=(b.cleave?100:0)+(b.poisonous?30:0)+b.attack-(b.taunt?10:0);return bv-av;});
    p.frozen=p.shop.some(u=>p.board.concat(p.hand).filter(v=>v.cardId===u.cardId&&!v.golden).length>=2);
  }
  function simulateCombat(left,right,seed) {
    const random={rng:numberSeed(seed||1)};
    const boards=[clone(left.board||[]),clone(right.board||[])];
    const events=[];let serial=0;
    const record=(type,text,attackerUid,targetUid)=>events.push({type,text,attackerUid:attackerUid||null,targetUid:targetUid||null,a:clone(boards[0]),b:clone(boards[1])});
    const initialA=clone(boards[0]),initialB=clone(boards[1]);
    function hit(target,amount,source){
      if(!target||target.health<=0||amount<=0)return;
      if(target.shield){target.shield=false;record('shield',getCard(target).name+' perdeu o Escudo.',source&&source.uid,target.uid);return;}
      target.health-=amount;
      if(source&&source.poisonous)target.health=0;
    }
    function summon(side,id,attack,health,index,origin='card'){
      if(boards[side].length>=7)return false;
      const u=createUnit(id,'summon-'+side+'-'+(++serial));u.attack=attack;u.health=health;u.combatSummon=true;
      boards[side].splice(Math.min(index,boards[side].length),0,u);record('summon',(origin==='synergy'?'Sinergia dos insetos':'Último suspiro')+': invoca '+getCard(u).name+' '+attack+'/'+health+'.',null,u.uid);events.at(-1).origin=origin;return true;
    }
    function deaths(){
      let loop=0;
      while(loop++<50){const dead=[];
        for(let side=0;side<2;side++)boards[side].forEach((u,index)=>{if(u.health<=0)dead.push({side,u,index});});
        if(!dead.length)return;
        for(let side=0;side<2;side++)boards[side]=boards[side].filter(u=>u.health>0);
        for(const {side,u,index} of dead){const c=getCard(u),m=u.golden?2:1,foes=boards[1-side];
          record('death',c.name+' caiu.',null,u.uid);
          boards[side].filter(v=>getCard(v).effect==='shark').forEach(v=>buff(v,2*(v.golden?2:1),0));
          if(u.reborn&&boards[side].length<7){const reborn=createUnit(u.cardId,'reborn-'+side+'-'+(++serial),u.golden);reborn.health=1;reborn.reborn=false;reborn.combatSummon=true;boards[side].splice(Math.min(index,boards[side].length),0,reborn);record('reborn',c.name+' renasceu.',null,reborn.uid);}
          switch(c.effect){
            case 'larva':summon(side,'token-larva',m,m,index);break;
            case 'larvae':for(let n=0;n<2;n++)summon(side,'token-larva',m,m,index+n);break;
            case 'lion':boards[side].filter(v=>family(v)==='felinos').forEach(v=>buff(v,4*m,4*m));record('buff','O último rugido fortaleceu os felinos.');break;
            case 'whale':for(let n=0;n<2;n++)summon(side,'token-peixe',3*m,3*m,index+n);break;
            case 'queen':for(let n=0;n<3;n++)summon(side,'token-soldado',4*m,4*m,index+n);break;
            case 'leviathan':foes.slice().forEach(v=>hit(v,4*m,u));record('effect','Leviatã atingiu todos os inimigos.',u.uid);break;
          }
          if(u.swarm&&!u.combatSummon&&!c.token)summon(side,'token-larva',u.swarm,u.swarm,index,'synergy');
        }
      }
    }
    const dragonShots=[];
    for(let side=0;side<2;side++){
      const synergy=getSynergies(boards[side]);
      for(const s of synergy){if(!s.active)continue;const units=boards[side].filter(u=>family(u)===s.family),level=s.level;
        switch(s.family){
          case 'felinos':units.forEach(u=>buff(u,[0,2,4,8][level],0));break;
          case 'canideos':units.forEach(u=>buff(u,[0,1,2,4][level],[0,1,2,4][level]));break;
          case 'insetos':units.forEach(u=>u.swarm=level);break;
          case 'aquaticos':units.forEach(u=>buff(u,0,[0,2,5,9][level]));break;
          case 'aves':units.slice(0,level).forEach(u=>u.shield=true);break;
          case 'dragoes':dragonShots.push({side,damage:[0,2,5,9][level]});break;
          case 'neutros':units.forEach(u=>buff(u,level*2,level*2));break;
        }
      }
    }
    record('start','As sinergias foram ativadas.');
    for(const shot of dragonShots){const target=pick(random,boards[1-shot.side]);if(target){hit(target,shot.damage,null);record('effect','Sopro dos dragões: '+shot.damage+' de dano.',null,target.uid);}}
    deaths();
    const queues=[[],[]];
    let turn=boards[0].length===boards[1].length?(nextRandom(random)<.5?0:1):(boards[0].length>boards[1].length?0:1);
    let attacks=0;
    while(boards[0].length&&boards[1].length&&attacks++<400){
      const side=turn,foe=1-side;
      queues[side]=queues[side].filter(id=>boards[side].some(u=>u.uid===id));
      if(!queues[side].length)queues[side]=boards[side].map(u=>u.uid);
      const attacker=boards[side].find(u=>u.uid===queues[side].shift());
      if(!attacker){turn=foe;continue;}
      const swings=attacker.windfury?2:1;
      for(let swing=0;swing<swings;swing++){
        if(!boards[side].includes(attacker)||!boards[foe].length)break;
        const taunts=boards[foe].filter(u=>u.taunt),target=pick(random,taunts.length?taunts:boards[foe]);
        const position=boards[foe].indexOf(target),neighbors=attacker.cleave?[boards[foe][position-1],boards[foe][position+1]].filter(Boolean):[];
        record('attackStart',getCard(attacker).name+' avança contra '+getCard(target).name+'.',attacker.uid,target.uid);
        // Damage is simultaneous: a killed defender still retaliates.
        const retaliation=target.attack,attack=attacker.attack;
        const attackerPoison=attacker.poisonous,targetPoison=target.poisonous;
        hit(target,attack,{uid:attacker.uid,poisonous:attackerPoison});
        // hit() normally skips corpses; the attacker has not taken retaliation yet.
        hit(attacker,retaliation,{uid:target.uid,poisonous:targetPoison});
        neighbors.forEach(n=>hit(n,attack,{uid:attacker.uid,poisonous:attackerPoison}));
        record('attack',getCard(attacker).name+' atacou '+getCard(target).name+'.',attacker.uid,target.uid);
        deaths();
      }
      turn=foe;
    }
    let result='tie';if(boards[0].length&&!boards[1].length)result='win';else if(boards[1].length&&!boards[0].length)result='loss';
    const winners=result==='win'?boards[0]:result==='loss'?boards[1]:[];
    const damage=result==='tie'?0:(result==='win'?(left.level||1):(right.level||1))+winners.reduce((sum,u)=>sum+getCard(u).tier,0);
    record('end',result==='win'?'Sua formação venceu!':result==='loss'?'Sua formação perdeu este combate.':'O combate terminou empatado.');
    return {opponentId:right.id||null,result,damage,events,initialA,initialB,finalA:clone(boards[0]),finalB:clone(boards[1])};
  }
  function endTurn(state){
    const error=recruitGuard(state);if(error)return error;
    const human=getHuman(state),aliveBefore=state.players.filter(p=>!p.dead).length;
    const healthBefore=new Map(state.players.map(p=>[p.id,p.hp]));
    state.players.filter(p=>!p.dead&&p.id!==state.humanId).forEach(p=>botRecruit(state,p));
    state.players.filter(p=>!p.dead).forEach(p=>endEffects(state,p));
    let humanCombat=null;
    for(const pair of state.pairings){const a=state.players.find(p=>p.id===pair[0]),b=state.players.find(p=>p.id===pair[1]);if(!a||!b)continue;
      const humanInPair=a.id===human.id||(!pair[2]&&b.id===human.id);
      let left=a,right=b;if(humanInPair&&b.id===human.id){left=b;right=a;}
      const combat=simulateCombat(left,right,Math.floor(nextRandom(state)*4294967296));
      const dealt=state.round<=5?Math.min(15,combat.damage):combat.damage;combat.damage=dealt;combat.ghost=!!pair[2];
      if(combat.result==='win'){if(!pair[2]||right.id===a.id)right.hp-=dealt;}
      else if(combat.result==='loss'){if(!pair[2]||left.id===a.id)left.hp-=dealt;}
      if(humanInPair){humanCombat=combat;state.lastOpponent=right.id;}
    }
    const eliminated=state.players.filter(p=>!p.dead&&p.hp<=0).sort((a,b)=>a.hp-b.hp||a.id.localeCompare(b.id));
    eliminated.forEach((p,i)=>{p.dead=true;p.rank=aliveBefore-i;appendLog(state,p.name+' terminou em '+p.rank+'º lugar.');});
    let alive=state.players.filter(p=>!p.dead);
    if(alive.length===1){alive[0].rank=1;if(alive[0].id===human.id)state.placement=1;}
    if(human.dead)state.placement=human.rank;
    if(state.round>=35&&!state.placement){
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
  function nextRound(state){
    if(state.phase!=='combat')return fail('O combate ainda não terminou.');
    if(state.placement){state.phase='finished';return ok(state.placement===1?'Você é o campeão dos reinos!':'Você terminou em '+state.placement+'º lugar.');}
    state.round++;state.phase='recruit';state.combat=null;state.discovery=[];state.pendingRewards=0;
    for(const p of state.players.filter(p=>!p.dead)){p.gold=Math.min(10,state.round+2);if(p.level<6)p.upgradeCost=Math.max(0,p.upgradeCost-1);if(p.frozen){p.frozen=false;}else fillShop(state,p);}
    schedule(state);return ok('Rodada '+state.round+' · '+getHuman(state).gold+' moedas disponíveis.');
  }
  function validateState(state) {
    try {
      const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
      if(!state||state.version!==1||!['recruit','combat','finished'].includes(state.phase))return fail('Formato de partida incompatível.');
      if(!integer(state.round,1,35)||!integer(state.rng,1,4294967295)||!integer(state.uid,0,10000000))return fail('Dados de rodada inválidos.');
      if(!Array.isArray(state.players)||state.players.length!==8||state.humanId!=='human')return fail('Lista de jogadores inválida.');
      const playerIds=new Set(),unitIds=new Set();
      const validUnit=(u,unique)=>{
        if(!u||!INDEX[u.cardId]||typeof u.uid!=='string'||u.uid.length>80||!integer(u.attack,0,9999)||!integer(u.health,1,9999)||typeof u.golden!=='boolean')return false;
        if(unique){if(unitIds.has(u.uid))return false;unitIds.add(u.uid);}
        return ['taunt','shield','reborn','poisonous','cleave','windfury','tripleReward'].every(k=>u[k]===undefined||typeof u[k]==='boolean');
      };
      for(const p of state.players){
        if(!p||typeof p.id!=='string'||playerIds.has(p.id)||typeof p.name!=='string'||p.name.length>60||typeof p.avatar!=='string'||p.avatar.length>30||!FAMILIES.some(f=>f.id===p.family))return fail('Jogador inválido.');
        playerIds.add(p.id);
        if(!integer(p.hp,-9999,40)||!integer(p.level,1,6)||!integer(p.gold,0,1000)||!integer(p.upgradeCost,0,10)||typeof p.dead!=='boolean'||typeof p.frozen!=='boolean')return fail('Atributos de jogador inválidos.');
        if(p.rank!==null&&!integer(p.rank,1,8))return fail('Classificação inválida.');
        for(const [key,capacity] of [['board',7],['hand',10],['shop',6]])if(!Array.isArray(p[key])||p[key].length>capacity||!p[key].every(u=>validUnit(u,true)))return fail('Cartas inválidas na partida.');
      }
      if(!playerIds.has('human')||!Array.isArray(state.pairings)||state.pairings.length>4||state.pairings.some(pair=>!Array.isArray(pair)||!playerIds.has(pair[0])||!playerIds.has(pair[1])))return fail('Confrontos inválidos.');
      // Optional for compatibility with expeditions saved before damage summaries existed.
      if(state.lastRound!==undefined){
        const r=state.lastRound,seen=new Set();
        if(!r||!integer(r.round,1,state.round)||!['win','loss','tie'].includes(r.result)||!playerIds.has(r.opponentId)||typeof r.ghost!=='boolean'||!Array.isArray(r.players)||r.players.length!==8)return fail('Resumo da rodada inválido.');
        for(const p of r.players){
          if(!p||!playerIds.has(p.id)||seen.has(p.id)||!integer(p.before,-9999,40)||!integer(p.after,-9999,40)||!integer(p.damage,0,100)||p.damage!==Math.max(0,p.before-p.after))return fail('Dano da rodada inválido.');
          seen.add(p.id);
        }
      }
      if(!Array.isArray(state.discovery)||state.discovery.length>3||!state.discovery.every(u=>validUnit(u,true))||!integer(state.pendingRewards,0,10))return fail('Recompensa inválida.');
      const human=getHuman(state);
      if(state.discovery.length&& (state.phase!=='recruit'||state.discovery.length!==3||!state.pendingRewards||human.hand.length>=10))return fail('A recompensa desta partida não pode ser recebida.');
      if(!state.discovery.length&&state.pendingRewards)return fail('Recompensa pendente sem opções.');
      if(state.players.some(p=>p.hp<=0&&!p.dead))return fail('Jogador eliminado ainda está ativo.');
      if(!playerIds.has(state.opponentId)||state.opponentId===state.humanId)return fail('Adversário inválido.');
      if(state.phase==='recruit'){
        if(human.dead||human.hp<=0||state.placement!==null)return fail('Esta partida não pode continuar recrutando.');
        const seen=new Set();
        for(const pair of state.pairings){
          if((pair.length!==2&&pair.length!==3)||pair[0]===pair[1]||(pair.length===3&&pair[2]!=='ghost'))return fail('Confronto inválido.');
          const a=state.players.find(p=>p.id===pair[0]),b=state.players.find(p=>p.id===pair[1]);
          if(a.dead||seen.has(a.id)||(pair[2]? !b.dead : b.dead||seen.has(b.id)))return fail('Jogadores repetidos ou inativos nos confrontos.');
          seen.add(a.id);if(!pair[2])seen.add(b.id);
        }
        if(state.players.some(p=>!p.dead&&!seen.has(p.id)))return fail('Há jogadores sem confronto.');
        const humanPair=state.pairings.find(pair=>pair[0]===human.id||(!pair[2]&&pair[1]===human.id));
        if(!humanPair||(humanPair[0]===human.id?humanPair[1]:humanPair[0])!==state.opponentId)return fail('Confronto do jogador inválido.');
      }
      if(!Array.isArray(state.log)||state.log.length>100||state.log.some(line=>typeof line!=='string'||line.length>500))return fail('Histórico inválido.');
      if(state.placement!==null&&!integer(state.placement,1,8))return fail('Resultado inválido.');
      if(state.phase==='finished'&&!state.placement)return fail('Partida finalizada sem classificação.');
      if(state.phase==='combat'){
        const c=state.combat;
        if(!c||!['win','loss','tie'].includes(c.result)||!integer(c.damage,0,100)||!Array.isArray(c.events)||c.events.length>5000)return fail('Repetição de combate inválida.');
        const combatUnit=u=>u&&INDEX[u.cardId]&&typeof u.uid==='string'&&integer(u.attack,0,9999)&&integer(u.health,-99999,9999);
        for(const key of ['initialA','initialB','finalA','finalB'])if(!Array.isArray(c[key])||c[key].length>7||!c[key].every(combatUnit))return fail('Campo de combate inválido.');
        for(const event of c.events)if(!event||typeof event.text!=='string'||event.text.length>500||!Array.isArray(event.a)||!Array.isArray(event.b)||event.a.length>7||event.b.length>7||!event.a.every(combatUnit)||!event.b.every(combatUnit))return fail('Evento de combate inválido.');
      }
      return ok('Partida válida.');
    } catch (_) {return fail('Não foi possível ler esta partida.');}
  }
  return {CARDS,FAMILIES,createGame,createUnit,getCard,getCardText,getHuman,getOpponent,getSynergies,buy,play,sell,sellHand,reorder,refresh,freeze,upgrade,discover,endTurn,nextRound,simulateCombat,validateState};
});



