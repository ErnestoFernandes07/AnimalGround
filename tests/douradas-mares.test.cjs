'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../src/engine.js'),T=require('../src/tactics.js');
let serial=0;const unit=(id,g=false)=>E.createUnit(id,'golden-'+(++serial),g),copy=x=>JSON.parse(JSON.stringify(x)),stats=u=>[u.attack,u.health];
function setup(board=[],hand=[]){const s=E.createGame({seed:17301}),p=E.getHuman(s);p.board=board.map(v=>typeof v==='string'?unit(v):v);p.hand=hand.map(v=>typeof v==='string'?unit(v):v);return{s,p};}
function play(s,index=0){const p=E.getHuman(s);return E.play(s,index,undefined,E.bestPlayTarget(p,p.hand[index])?.uid);}
function cast(s,target){const p=E.getHuman(s);p.hand.push(unit('spell-mare'));assert.ok(E.play(s,p.hand.length-1,0,target.uid).ok);}
const fight=(board,foes,seed=19)=>E.simulateCombat({level:6,board},{level:6,board:foes},seed);
const giant=()=>Object.assign(unit('cao'),{attack:9999,health:9999});
function sourceGains(combat,source){const seen=new Map(),out=[];for(const e of combat.events)for(const u of e.a.concat(e.b)){const entry=u.buffHistory?.find(b=>b.source===source&&b.scope==='combat');if(!entry)continue;const old=seen.get(u.uid)||0;if(entry.attack>old)out.push({uid:u.uid,attack:entry.attack-old});seen.set(u.uid,entry.attack);}return out;}

test('shrimp rewards animal plays, independently of battlecry echoes and without self/spell loops',()=>{
 const {s,p}=setup([] ,['camarao']);assert.ok(play(s).ok);assert.equal(p.hand.length,0);const first=p.board[0];
 p.hand=[unit('camarao',true)];assert.ok(play(s).ok);assert.equal(p.hand.length,1);p.hand=[];
 p.board.push(unit('sagui',true));p.hand=[unit('peixe')];assert.ok(play(s).ok);assert.equal(p.hand.length,6); // 3 battlecries + 1 normal + 2 golden watcher
 const before=p.hand.length;assert.ok(E.play(s,0,0,first.uid).ok);assert.equal(p.hand.length,before-1);
 for(const id of ['ornitorrinco','quimera','token-alevino']){const f=setup(['camarao'],[id]);assert.ok(play(f.s).ok);assert.equal(f.p.hand.length,1,id);}
 const f=setup(['camarao'],['cao']);assert.ok(play(f.s).ok);assert.equal(f.p.hand.length,0);
 assert.equal(E.PLAY_EFFECTS.has(E.getCard('camarao').effect),false);assert.ok(E.getCardSkills('camarao').includes('onPlay'));
});

test('shrimp has no per-turn cap but respects hand and already reserved future rewards',()=>{
 const {s,p}=setup([unit('camarao',true)],[]);
 for(let i=0;i<5;i++){p.hand=[unit('token-alevino')];assert.ok(play(s).ok);assert.equal(p.hand.length,2);assert.ok(E.sell(s,1).ok);}
 p.hand=Array.from({length:9},()=>unit('spell-mare'));p.hand.push(unit('token-alevino'));assert.ok(play(s,9).ok);assert.equal(p.hand.length,10);assert.match(s.log.at(-1),/1 Maré/);
 const f=setup(['camarao'],['token-alevino']);f.p.turnRewards=Array.from({length:10},()=>({kind:'spell',cardId:'spell-mare',source:'Moreia'}));assert.ok(play(f.s).ok);assert.equal(f.p.hand.length,0);
});

test('uncapped tides survive saves and sales, and technical bound clamps safely',()=>{
 const {s,p}=setup([unit('panda',true),unit('polvo',true),unit('sagui',true)],[unit('orca',true)]);
 for(let i=0;i<4;i++)E.endEffects(s,p);assert.equal(p.tide.attack,25);assert.ok(play(s).ok);assert.equal(p.tide.health,7);
 while(p.board.length>1)E.sell(s,1);const restored=E.normalizeState(copy(s));assert.deepEqual(E.tidePower(E.getHuman(restored)),{attack:31,health:7});assert.ok(E.validateState(restored).ok);
 p.tide.attack=p.tide.health=9998;p.board.push(unit('polvo',true));p.hand=[unit('orca',true)];assert.ok(play(s).ok);E.endEffects(s,p);assert.deepEqual(E.tidePower(p),{attack:9999,health:9999});
 const target=p.board[0];cast(s,target);assert.deepEqual(stats(target),[9999,9999]);assert.ok(E.validateState(s).ok);
});

test('golden Crab doubles every spell once; only first gets extra life, reactions fire once',()=>{
 const {s,p}=setup([unit('caranguejo',true),'arraia','kraken']);p.tide={attack:2,health:3,krakenUses:0};const [crab,ray,kraken]=p.board,old=stats(crab);
 cast(s,crab);assert.deepEqual(stats(crab),[old[0]+4,old[1]+10]);assert.equal(ray.tidesReceived,0);assert.equal(p.tide.krakenUses,1);
 cast(s,crab);assert.deepEqual(stats(crab),[old[0]+8,old[1]+16]);assert.equal(ray.tidesReceived,0);assert.equal(p.tide.krakenUses,2);assert.equal(crab.tideUses,1);
 const h=E.getBuffSummary(crab).history;assert.equal(h.find(v=>v.source==='spell-mare').attack,4);assert.equal(h.find(v=>v.source==='caranguejo').attack,4);
 const f=setup(['caranguejo']);f.p.tide={attack:2,health:3,krakenUses:0};cast(f.s,f.p.board[0]);assert.deepEqual(stats(f.p.board[0]),[4,9]);
 assert.ok(kraken.attack>3);assert.ok(E.validateState(s).ok);
});

test('triple keeps buffs and used Crab counter; new golden multiplier applies without refreshing first-cast bonus',()=>{
 const {s,p}=setup(['caranguejo','caranguejo'],['caranguejo']);const a=p.board[0];cast(s,a);p.shop=[unit('cao')];p.gold=3;E.buy(s,0); // every buy checks all available triples
 const g=p.hand.find(u=>u.cardId==='caranguejo');assert.ok(g.golden);assert.equal(g.tideUses,1);assert.deepEqual(stats(g),[5,11]);assert.ok(play(s,p.hand.indexOf(g)).ok);while(s.pendingRewards)E.discover(s,0);
 const before=stats(g);cast(s,g);assert.deepEqual(stats(g),before.map(n=>n+2));assert.equal(g.tideUses,1);
});

test('golden Spider protects immediate Insect neighbors only; preview agrees and echoes add no charges',()=>{
 for(const golden of [false,true]){
  const a=unit('formiga'),spider=unit('aranha',golden),b=unit('cupim'),echo=unit('cervo',true),board=[a,spider,b,echo];
  const r=fight(board,[]);assert.equal(!!r.finalA[0].poisonous,golden);assert.ok(r.finalA[2].poisonous&&r.finalA[2].shield);assert.equal(typeof r.finalA[2].shield,'boolean');
  const {s}=setup(board);const preview=T.placement(s,{zone:'board',uid:spider.uid},{zone:'board',beforeUid:b.uid});assert.equal(preview.effects.filter(e=>e.sourceUid===spider.uid).length,golden?2:1);
 }
 const b=[unit('formiga'),unit('cao'),unit('aranha',true),unit('cao'),unit('formiga')],r=fight(b,[]);assert.ok(r.finalA.every(v=>!v.poisonous&&!v.shield));
});

test('golden Ocelot splits +2/+2 across original sides; one side does not get the missing bonus',()=>{
 for(const golden of [false,true])for(const atEdge of [false,true]){
  const left=Object.assign(unit('cao'),{health:9999}),cat=Object.assign(unit('jaguatirica',golden),{health:1}),right=Object.assign(unit('cao'),{health:9999});
  const board=atEdge?[cat,right]:[left,cat,right],foe=unit('dragon-rubi'),r=fight(board,[foe]);
  const applied=sourceGains(r,'jaguatirica');
  assert.deepEqual(applied.map(e=>[e.uid,e.attack]).sort(),(golden&&!atEdge?[[left.uid,2],[right.uid,2]]:[[right.uid,2]]).sort());
  const {s}=setup(board),p=T.placement(s,{zone:'board',uid:cat.uid},{zone:'board',beforeUid:right.uid});assert.ok(p.effects.filter(e=>e.sourceUid===cat.uid).every(e=>e.attack===2&&e.conditional));
 }
});

test('Ocelot skips simultaneously dead neighbors and never buffs their reborn replacement',()=>{
 const left=Object.assign(unit('cao'),{health:9999}),pup=Object.assign(unit('filhote'),{health:1,reborn:true}),cat=Object.assign(unit('jaguatirica',true),{health:1}),right=Object.assign(unit('cao'),{health:9999}),r=fight([left,pup,cat,right],[unit('dragon-rubi')]);
 const targets=new Set(sourceGains(r,'jaguatirica').map(e=>e.uid));assert.deepEqual(targets,new Set([left.uid,right.uid]));
});

test('golden Leoa and Arctic Fox double after rounding recruitment stats, without combat snowballing',()=>{
 for(const [id,recipient,fraction]of [['leoa','gatinho',6],['raposa-artica','cao',4]])for(const golden of [false,true]){
  const source=Object.assign(unit(id,golden),{attack:25,health:25}),victim=Object.assign(unit('cao'),{health:1}),target=Object.assign(unit(recipient),{health:9999}),r=fight([victim,source,target],[unit('dragon-rubi')]);
  const entries=sourceGains(r,id).filter(e=>e.uid===target.uid);assert.ok(entries.length>0);assert.equal(entries[0].attack,Math.ceil(25/fraction)*(golden?2:1));
  assert.ok(entries.every(e=>e.attack===entries[0].attack));assert.deepEqual(stats(source),[25,25]);assert.ok(!sourceGains(r,id).some(e=>e.uid===source.uid));
 }
});

test('Leviathan uses received tides and golden multiplier; death echo repeats computed damage',()=>{
 for(const golden of [false,true]){
  const levi=Object.assign(unit('leviata',golden),{health:100,tidesReceived:11}),echo=Object.assign(unit('tatu'),{health:9999}),r=fight([levi,echo],[giant()]);
  const shots=r.events.filter(e=>e.type==='effect'&&e.attackerUid===levi.uid);assert.equal(shots.length,2);assert.ok(shots.every(e=>e.text.includes((golden?'50':'25')+' de dano')));
 }
});

test('triple discovery owns its slot before generated tides; own discoveries cannot steal it',()=>{
 for(const id of ['peixe','coruja','fenrir','roc']){
  const g=unit(id,true);g.tripleReward=true;const {s,p}=setup(['sagui'],[g,...Array.from({length:9},()=>unit('spell-mare'))]);p.level=5;
  assert.ok(play(s).ok);assert.equal(p.hand.length,9);assert.equal(s.pendingRewards,1);assert.equal(s.discoverySource,'Tripla dourada');assert.ok(s.discovery.every(v=>E.getCard(v).tier===6));
  assert.equal(g.tripleReward,undefined);assert.ok(E.discover(s,0).ok);assert.equal(p.hand.length,10);assert.equal(s.pendingRewards,0);assert.ok(E.validateState(s).ok);
 }
 const {s,p}=setup(['peixe','peixe'],['cao','gatinho','cupim','pardal','raposa','lince','lobo','besouro','quimera']);p.shop=[unit('peixe')];p.gold=3;assert.ok(E.buy(s,0).ok);const gold=p.hand.findIndex(v=>v.cardId==='peixe');assert.ok(play(s,gold).ok);assert.equal(s.pendingRewards,1);assert.equal(p.hand.length,9);assert.match(s.log.at(-1),/Mão cheia/);
});

test('triple reservation works for external recruitment and canceling targeting is still transactional',()=>{
 const {s,p}=setup(['cao'],[]),g=unit('lince',true);g.tripleReward=true;p.hand=[g];const before=JSON.stringify(s);assert.equal(E.play(s,0,0,'missing').ok,false);assert.equal(JSON.stringify(s),before);
 p.hand=[Object.assign(unit('peixe',true),{tripleReward:true}),...Array.from({length:9},()=>unit('spell-mare'))];s.externalPlayers=[p.id];assert.ok(E.withRecruitPlayer(s,p.id,()=>play(s)).ok);assert.equal(p.externalRecruit.pendingRewards,1);assert.equal(p.hand.length,9);
});

test('explicit golden descriptions keep counts/caps/keywords and document the new exceptions',()=>{
 for(const c of E.CARDS.concat(E.SPELLS))for(const golden of [false,true]){const v={cardId:c.id,golden};assert.equal(E.getCardText(v,true),E.getCardText(v));assert.ok(E.getCardText(v).length>0);}
 assert.match(E.getCardText({cardId:'aranha',golden:true}),/esquerda e à direita/);assert.match(E.getCardText({cardId:'jaguatirica',golden:true}),/\+2\/\+2/);
 assert.match(E.getCardText({cardId:'dragon-esmeralda',golden:true}),/dois Dragões aleatórios/);assert.match(E.getCardText({cardId:'baleia',golden:true}),/dois Peixinhos 6\/6/);assert.match(E.getCardText('baleia'),/herda uma vez/);
 assert.match(E.getCardText('garca'),/sem Renascer/);assert.match(E.getCardText('fenix'),/sem buffs permanentes/);assert.match(E.getCardText('kraken'),/além do alvo/);
 assert.match(E.getCardText({cardId:'pavao',golden:true}),/primeiras três/);assert.match(E.getCardText({cardId:'dragon-rubi',golden:true}),/até cinco famílias/);
 assert.match(E.getCardText({cardId:'panda',golden:true}),/três vezes/);assert.match(E.getCardText({cardId:'roc',golden:true}),/duas primeiras outras Aves/);
});
