'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../src/engine.js');
const {Environment,POINTS}=require('../aprendizado/ambiente.cjs');
const {Network,Random}=require('../aprendizado/rede.cjs');
const {STATE_SIZE,ACTION_SIZE,stateFeatures,actionFeatures}=require('../aprendizado/features.cjs');
const {playGame,makeNetworks,serialize,deserialize,checkConfig}=require('../aprendizado/treinar.cjs');
const {paired,aggregate}=require('../aprendizado/metricas.cjs');
const config=require('../aprendizado/config.json');

test('expanded environment exposes free rolls and a legal self-target with finite features',()=>{
 const env=new Environment({seed:4800901}),p=env.player;p.hand=[E.createUnit('cupim','self')];p.board=[];p.gold=0;p.freeRefreshes=1;
 const o=env.observe(),self=o.actions.find(a=>a.type==='play'&&a.target===-1);assert.ok(self);assert.ok(o.actions.some(a=>a.type==='refresh'));assert.equal(o.freeRefreshes,1);
 assert.ok(Array.from(actionFeatures(o,self)).every(Number.isFinite));assert.ok(new Network({hidden:4}).policy(o).logs.every(Number.isFinite));env.step(self.id);assert.equal(p.board[0].health,3);
});

test('external recruiting preserves the human context even on failure',()=>{
  const s=E.createGame({seed:4});s.discoverySource='original';const original=s.humanId;
  assert.throws(()=>E.withRecruitPlayer(s,'bot-1',p=>{assert.equal(E.getHuman(s),p);s.discoverySource='bot';throw Error('test');}));
  assert.equal(s.humanId,original);assert.equal(s.discoverySource,'original');assert.equal(s.externalActing,undefined);
  assert.equal(s.players[1].externalRecruit.discoverySource,'bot');
});
test('two external players have independent triple discoveries and selected rewards',()=>{
  const s=E.createGame({seed:32});s.externalPlayers=['human','bot-1'];
  for(const p of s.players.slice(0,2)){
    p.hand=[E.createUnit('cao',p.id+'-1'),E.createUnit('cao',p.id+'-2')];p.shop=[E.createUnit('cao',p.id+'-3')];
    E.withRecruitPlayer(s,p.id,()=>{assert.ok(E.buy(s,0).ok);assert.ok(E.play(s,0).ok);});
    assert.equal(p.externalRecruit.discovery.length,3);assert.equal(p.externalRecruit.pendingRewards,1);
  }
  const other=JSON.stringify(s.players[1].externalRecruit);
  E.withRecruitPlayer(s,'human',()=>assert.ok(E.discover(s,0).ok));
  assert.equal(s.players[0].externalRecruit.pendingRewards,0);assert.equal(JSON.stringify(s.players[1].externalRecruit),other);
  assert.deepEqual(s.discovery,[]);assert.ok(E.validateState(s).ok);
});
test('generated end-turn discoveries stay under external control',()=>{
  const s=E.createGame({seed:15}),p=s.players[2];s.externalPlayers=[p.id];p.level=6;p.board=[E.createUnit('fenrir','f')];
  E.endEffects(s,p);E.deliverTurnRewards(s,p);
  assert.equal(p.hand.length,0);assert.equal(p.externalRecruit.discovery.length,3);
  E.withRecruitPlayer(s,p.id,()=>assert.ok(E.discover(s,2).ok));assert.equal(p.hand.length,1);
});
test('external round resolution does not recruit the original bots a second time',()=>{
  const s=E.createGame({seed:7});const shops=s.players.map(p=>p.shop.map(u=>u.cardId));
  assert.ok(E.endTurn(s,{recruit:false,spectator:true,record:false}).ok);
  assert.ok(s.players.every(p=>p.board.length===0&&p.gold===3));assert.deepEqual(s.players.map(p=>p.shop.map(u=>u.cardId)),shops);
});
test('observations expose only allowed information and invalid actions do not mutate state',()=>{
  const env=new Environment({seed:4800002}),o=env.observe(),before=JSON.stringify(env.state);
  assert.equal(o.rng,undefined);assert.equal(o.seed,undefined);assert.ok(o.publicPlayers.every(p=>!p.shop&&!p.hand));
  assert.ok(o.actions.every(a=>!['play','sell','upgrade'].includes(a.type)));
  assert.throws(()=>env.step('buy:999::'));assert.equal(JSON.stringify(env.state),before);
  assert.equal(stateFeatures(o).length,STATE_SIZE);
  for(const a of o.actions){const f=actionFeatures(o,a);assert.equal(f.length,ACTION_SIZE);assert.ok(Array.from(f).every(Number.isFinite));}
});
test('action budget terminates free reorder loops and preserves valid lobby progression',()=>{
  const env=new Environment({seed:4800001,maxActions:8});env.player.board=[E.createUnit('cao','x'),E.createUnit('tartaruga','y')];
  for(let i=0;i<8;i++)env.step(env.legalActions().find(a=>a.type==='reorder').id);
  assert.deepEqual(env.legalActions().map(a=>a.type),['end']);env.step(env.legalActions()[0].id);assert.equal(env.forcedEnds,1);
});
test('PPO analytic gradients agree with finite differences, including hidden weights and critic',()=>{
  const env=new Environment({seed:4800004}),o=env.observe(),net=new Network({hidden:4}),rng=new Random(3);
  for(let i=net.first;i<net.size;i++)net.weights[i]=(rng.next()-.5)*.1;
  const p=net.policy(o),sample={observation:o,index:1,logp:p.logs[1],value:p.value,return:.6,advantage:.8};
  const g=net.gradient(sample),epsilon=1e-5;
  for(const i of [0,1,16,net.input,net.first,net.first+4,net.size-5,net.size-1]){
    const value=net.weights[i];net.weights[i]=value+epsilon;const plus=net.gradient(sample).loss;
    net.weights[i]=value-epsilon;const minus=net.gradient(sample).loss;net.weights[i]=value;
    assert.ok(Math.abs((plus-minus)/(2*epsilon)-g.grad[i])<2e-5,'gradient '+i);
  }
});
test('PPO clipping stops the actor gradient outside the beneficial trust region',()=>{
  const o=new Environment({seed:4800004}).observe(),net=new Network({hidden:4}),p=net.policy(o);
  const g=net.gradient({observation:o,index:1,logp:p.logs[1]-Math.log(1.5),return:0,advantage:1},{entropyCoef:0,valueCoef:0});
  assert.ok(Array.from(g.grad).every(v=>Math.abs(v)<1e-12));assert.equal(g.clipped,1);
});
test('a positive policy gradient raises the probability of the rewarded action',()=>{
  const o=new Environment({seed:4800004}).observe(),net=new Network({hidden:4}),p=net.policy(o),index=1;
  const g=net.gradient({observation:o,index,logp:p.logs[index],return:0,advantage:1},{entropyCoef:0,valueCoef:0});
  net.adam(g.grad,{learningRate:.001});assert.ok(net.policy(o).probabilities[index]>p.probabilities[index]);
});
test('network weights, optimizer moments and RNG restore reproducibly',()=>{
  const n=new Network({hidden:4}),o=new Environment({seed:4800004}).observe(),p=n.policy(o);
  n.adam(n.gradient({observation:o,index:1,logp:p.logs[1],return:.5,advantage:1}).grad);
  const restored=new Network({hidden:4,data:JSON.parse(JSON.stringify(n.toJSON()))});
  assert.deepEqual(restored.policy(o).probabilities,n.policy(o).probabilities);
  const g=new Float64Array(n.size).fill(.01);n.adam(g);restored.adam(g);assert.deepEqual(n.toJSON(),restored.toJSON());
});
test('complete mixed lobbies reproduce, audit events, and keep all ranks and individual rewards',()=>{
  const nets=makeNetworks(config),before=JSON.stringify(serialize(nets));
  const a=playGame(4800001,nets,{training:true,trace:true}),b=playGame(4800001,nets,{training:true,trace:false});
  assert.deepEqual(a.game.players,b.game.players);assert.equal(a.game.alerts,0);assert.equal(a.game.audited,a.game.combats);
  assert.equal(JSON.stringify(serialize(nets)),before,'collecting experience must not update parameters');
  assert.deepEqual(a.game.players.map(p=>p.rank).sort((x,y)=>x-y),[1,2,3,4,5,6,7,8]);
  assert.equal(a.game.players.filter(p=>p.agent.startsWith('rl-')).length,4);
  for(const p of a.game.players.filter(p=>p.agent.startsWith('rl-'))){assert.equal(p.points,POINTS[p.rank-1]);assert.ok(a.samples[p.agent].every(s=>s.return===p.points/100));}
  assert.ok(POINTS[0]>POINTS[1]&&POINTS[7]<0);
});
test('metrics use participation denominators, and paired CI clusters all four learners by lobby',()=>{
  const games=[playGame(4800001,makeNetworks(config)).game,playGame(4800002,makeNetworks(config)).game];
  const m=aggregate(games);assert.equal(m.learners.entries,8);assert.equal(m.fixed.entries,8);
  assert.equal(m.learners.wins+m.fixed.wins,2);assert.equal(m.learners.winRate,m.learners.wins/8);
  assert.equal(m.learners.lobbyWinShare,m.learners.wins/2);assert.equal(paired(games,games).rankImprovement,0);
  assert.deepEqual(paired(games,games).ci95,[0,0]);assert.throws(()=>checkConfig({...config,validationSeed:config.seed}));
});
