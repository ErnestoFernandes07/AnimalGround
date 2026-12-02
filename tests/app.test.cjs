'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const E=require('../src/engine.js');
const C=require('../src/controls.js');
const root=path.resolve(__dirname,'..');

// Minimal browser surface for persistence and modal lifecycle behavior.
// Layout, pointer interaction and rendering remain covered by browser QA.
function app(savedState,reduce=true,preferences){
  class Element {
    constructor(id){this.id=id;this.open=false;this.hidden=false;this.value='normal';this.style={};this.listeners={};this.classList={toggle(){},remove(){},add(){}};}
    addEventListener(type,fn){(this.listeners[type]||=[]).push(fn);}
    setAttribute(){}
    querySelectorAll(){return [];}
    appendChild(){}
    remove(){}
    before(){}
    showModal(){this.open=true;}
    close(){this.open=false;}
    click(){for(const fn of this.listeners.click||[])fn({target:this,preventDefault(){}});}
  }
  const ids=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  const elements=Object.fromEntries(ids.map(id=>[id,new Element(id)]));
  for(const tag of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g))if(/\bhidden\b/.test(tag[0]))elements[tag[1]].hidden=true;
  elements['max-board'].value='7';elements['recruit-seconds'].value='0';
  const brand=new Element('brand');
  const listeners={};
  const document={getElementById:id=>elements[id],body:new Element('body'),activeElement:{tagName:'BODY'},addEventListener(type,fn){(listeners[type]||=[]).push(fn);},
    querySelector:q=>q==='.brand'?brand:q==='dialog[open]'?Object.values(elements).find(e=>e.open):null,querySelectorAll:()=>[]};
  const storage=new Map();if(savedState)storage.set('reinos-da-fauna-save-v1',JSON.stringify(savedState));if(preferences)storage.set('reinos-da-fauna-prefs-v1',JSON.stringify(preferences));
  const localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)};
  const sounds=[];let soundOptions;
  const window={FaunaEngine:E,FaunaControls:C,FaunaTactics:require('../src/tactics.js'),FaunaCardUI:require('../src/card-ui.js'),FaunaAudio:{DEFAULT_VOLUME:.45,create(options){soundOptions=options;return {play:(type,card)=>sounds.push({type,card}),unlock(){},stop(){},setVolume(){},setEnabled(){}};}},matchMedia:()=>({matches:reduce}),addEventListener(){}};
  let now=0,serial=0;const timers=new Map();
  const setTimeout=(fn,ms=0)=>{const id=++serial;timers.set(id,{fn,at:now+ms});return id;};
  const clearTimeout=id=>timers.delete(id);
  const setInterval=(fn,ms)=>{const again=()=>{fn();setTimeout(again,ms);};return setTimeout(again,ms);};
  class ClockDate extends Date{static now(){return 1700000000000+now;}}
  const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve();};
  const advance=async ms=>{await flush();const end=now+ms;let count=0;while(true){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;if(count++>3000)throw Error('Unbounded timers');now=next[1].at;timers.delete(next[0]);next[1].fn();await flush();}now=end;await flush();};
  const context=vm.createContext({document,window,localStorage,console,setTimeout,clearTimeout,setInterval,Date:ClockDate});
  vm.runInContext(fs.readFileSync(path.join(root,'src/app.js'),'utf8'),context,{filename:'app.js'});
  return {elements,advance,sounds,soundOptions,preferences:()=>JSON.parse(storage.get('reinos-da-fauna-prefs-v1')||'{}'),dispatch:(type,event)=>{for(const fn of listeners[type]||[])fn(event);},stored:()=>JSON.parse(storage.get('reinos-da-fauna-save-v1'))};
}
function pendingDiscovery(){
  const s=E.createGame({seed:101});const p=E.getHuman(s);
  p.board=[E.createUnit('cao','modal-a'),E.createUnit('cao','modal-b')];
  p.shop=[E.createUnit('cao','modal-offer')];
  assert.equal(E.buy(s,0).ok,true);assert.equal(E.play(s,0).ok,true);
  assert.equal(s.discovery.length,3);assert.equal(E.validateState(s).ok,true);
  return s;
}

test('lobby options persist; sixty-second deadline resolves choices and begins combat once',async()=>{
  const ui=app();ui.elements['max-board'].value='10';ui.elements['recruit-seconds'].value='60';ui.elements['new-game-btn'].click();
  assert.deepEqual(ui.stored().rules,{maxBoard:10,recruitSeconds:60,startingHealth:40,maxGold:10});
  const deadline=ui.stored().recruitClock.deadline;
  await ui.advance(59000);assert.equal(ui.stored().phase,'recruit');assert.equal(ui.elements['recruit-timer'].textContent,'0:01');
  await ui.advance(1000);assert.equal(ui.stored().phase,'combat');assert.equal(ui.stored().round,1);
  await ui.advance(5200);assert.equal(ui.stored().round,2);assert.ok(ui.stored().recruitClock.deadline>deadline);
});
test('two-minute mode, no-time default and expired saved discovery have separate behavior',async()=>{
  const unlimited=app();unlimited.elements['new-game-btn'].click();await unlimited.advance(120000);assert.equal(unlimited.stored().phase,'recruit');assert.equal(unlimited.stored().recruitClock,undefined);
  const timed=app();timed.elements['recruit-seconds'].value='120';timed.elements['new-game-btn'].click();await timed.advance(60000);assert.equal(timed.stored().phase,'recruit');assert.equal(timed.elements['recruit-timer'].textContent,'1:00');
  const saved=pendingDiscovery();saved.rules.recruitSeconds=60;saved.recruitClock={round:1,deadline:1699999999000};
  const resumed=app(saved);resumed.elements['continue-btn'].click();await resumed.advance(0);
  assert.equal(resumed.stored().phase,'combat');assert.equal(resumed.stored().pendingRewards,0);assert.equal(resumed.elements['discover-dialog'].open,false);
});

test('starting a new game from a saved discovery leaves no stale mandatory modal',()=>{
  const ui=app(pendingDiscovery());
  assert.equal(ui.elements['welcome-dialog'].open,true);
  ui.elements['new-game-btn'].click();
  assert.equal(ui.elements['welcome-dialog'].open,false);
  assert.equal(ui.elements['discover-dialog'].open,false);
  assert.equal(ui.stored().phase,'recruit');
  assert.equal(ui.stored().round,1);
  assert.equal(ui.stored().discovery.length,0);
});

test('continuing a saved discovery preserves the choices and opens the choice modal',()=>{
  const saved=pendingDiscovery();const ui=app(saved);
  ui.elements['continue-btn'].click();
  assert.equal(ui.elements['welcome-dialog'].open,false);
  assert.equal(ui.elements['discover-dialog'].open,true);
  assert.deepEqual(ui.stored().discovery,saved.discovery);
});

test('a malformed saved game is ignored and a fresh game can start',()=>{
  const ui=app({version:1,phase:'combat',players:null});
  assert.equal(ui.elements['continue-btn'].hidden,true);
  ui.elements['new-game-btn'].click();
  assert.equal(E.validateState(ui.stored()).ok,true);
  assert.equal(ui.stored().round,1);
});

test('discovery can be minimized and reopened without consuming choices or enabling combat',()=>{
  const original=pendingDiscovery(),ui=app(original);
  ui.elements['continue-btn'].click();
  ui.elements['minimize-discovery-btn'].click();
  assert.equal(ui.elements['discover-dialog'].open,false);
  assert.equal(ui.elements['resume-discovery-btn'].hidden,false);
  assert.equal(ui.elements['end-turn-btn'].disabled,true);
  assert.deepEqual(ui.stored().discovery,original.discovery);
  ui.elements['resume-discovery-btn'].click();
  assert.equal(ui.elements['discover-dialog'].open,true);
  assert.deepEqual(ui.stored().discovery,original.discovery);
});

test('new game clears a minimized discovery instead of inheriting its pending choice',()=>{
  const ui=app(pendingDiscovery());ui.elements['continue-btn'].click();
  ui.elements['minimize-discovery-btn'].click();ui.elements['new-game-btn'].click();
  assert.equal(ui.elements['resume-discovery-btn'].hidden,true);
  assert.equal(ui.stored().discovery.length,0);
  assert.equal(ui.elements['end-turn-btn'].disabled,false);
});

test('combat displays damage then returns automatically exactly once, even with reduced motion',async()=>{
  const s=E.createGame({seed:22}),ui=app(s);ui.elements['continue-btn'].click();ui.elements['end-turn-btn'].click();
  await ui.advance(0);
  assert.equal(ui.stored().phase,'combat');assert.equal(ui.elements['combat-report'].hidden,false);
  assert.match(ui.elements['combat-report'].innerHTML,/dano/);assert.equal(ui.elements['end-turn-btn'].disabled,true);
  await ui.advance(4999);assert.equal(ui.stored().phase,'combat');
  await ui.advance(1);assert.equal(ui.stored().phase,'recruit');assert.equal(ui.stored().round,2);
  assert.equal(ui.elements['combat-report'].hidden,true);assert.equal(ui.elements['end-turn-btn'].disabled,false);
  await ui.advance(6000);assert.equal(ui.stored().round,2);
});

test('restarting while the result is displayed cancels the old automatic return',async()=>{
  const ui=app(E.createGame({seed:22}));ui.elements['continue-btn'].click();ui.elements['end-turn-btn'].click();await ui.advance(0);
  ui.elements['new-game-btn'].click();await ui.advance(6000);
  assert.equal(ui.stored().phase,'recruit');assert.equal(ui.stored().round,1);assert.equal(ui.elements['combat-report'].hidden,true);
});

test('resuming an eliminated combat goes to the final result automatically',async()=>{
  const s=E.createGame({seed:22});E.getHuman(s).hp=1;E.endTurn(s);assert.ok(s.placement);
  const ui=app(s);ui.elements['continue-btn'].click();await ui.advance(7500);
  assert.equal(ui.stored().phase,'finished');assert.equal(ui.elements['result-dialog'].open,true);
});

test('shop highlights a pair across hand and board and freezes every offer',()=>{
  const s=E.createGame({seed:8}),p=E.getHuman(s);p.board=[E.createUnit('abelha','bee-board')];p.hand=[E.createUnit('abelha','bee-hand')];p.shop=[E.createUnit('abelha','bee-shop'),E.createUnit('cao','dog-shop')];
  const ui=app(s);ui.elements['continue-btn'].click();
  assert.equal((ui.elements.shop.innerHTML.match(/triple-ready/g)||[]).length,1);
  assert.match(ui.elements.shop.innerHTML,/card-ability.*Último suspiro<\/strong>: invoca duas Larvas 1\/1/);
  ui.elements['freeze-btn'].click();assert.equal((ui.elements.shop.innerHTML.match(/frozen-card/g)||[]).length,2);
  assert.equal((ui.elements.shop.innerHTML.match(/triple-ready/g)||[]).length,1);
  ui.elements['freeze-btn'].click();assert.equal((ui.elements.shop.innerHTML.match(/frozen-card/g)||[]).length,0);
});

test('a golden copy does not count as two copies for a future triple, and shows its actual effect',()=>{
  const s=E.createGame({seed:8}),p=E.getHuman(s);p.board=[E.createUnit('abelha','bee-gold',true)];p.hand=[E.createUnit('abelha','bee-hand')];p.shop=[E.createUnit('abelha','bee-shop')];
  const ui=app(s);ui.elements['continue-btn'].click();assert.doesNotMatch(ui.elements.shop.innerHTML,/triple-ready/);
  assert.match(ui.elements.board.innerHTML,/Último suspiro: invoca duas Larvas 2\/2/);
});

test('phone swipes switch between table and dictionary without changing the expedition',()=>{
  const ui=app(E.createGame({seed:8}));ui.elements['continue-btn'].click();const before=ui.stored();
  const swipe=(surface,from,to)=>{
    const target={closest:selector=>selector.includes(surface)?target:null};
    ui.dispatch('pointerdown',{target,button:0,pointerType:'touch',pointerId:3,clientX:from,clientY:350});
    ui.dispatch('pointerup',{target,button:0,pointerType:'touch',pointerId:3,clientX:to,clientY:355});
  };
  assert.equal(ui.elements.dictionary.hidden,true);
  swipe('.table-divider',280,100);assert.equal(ui.elements.dictionary.hidden,false);
  swipe('#dictionary',80,270);assert.equal(ui.elements.dictionary.hidden,true);
  swipe('.table-divider',200,180);assert.equal(ui.elements.dictionary.hidden,true);
  assert.deepEqual(ui.stored(),before);
});

test('combat frames gain skill auras immediately and recruitment restores the permanent card',async()=>{
  const s=E.createGame({seed:3}),p=E.getHuman(s);const ant=E.createUnit('formiga','ant');ant.taunt=true;
  p.board=[E.createUnit('aranha','spider'),ant];s.combat=E.simulateCombat(p,{...E.getOpponent(s),board:[]},3);s.phase='combat';
  const ui=app(s,false);ui.elements['continue-btn'].click();
  assert.doesNotMatch(ui.elements.board.innerHTML,/data-aura="shield"/);
  await ui.advance(1400);
  assert.match(ui.elements.board.innerHTML,/data-aura="shield"/);assert.match(ui.elements.board.innerHTML,/data-aura="poisonous"/);
  await ui.advance(7500);
  assert.equal(ui.stored().phase,'recruit');assert.doesNotMatch(ui.elements.board.innerHTML,/data-aura="shield"/);assert.doesNotMatch(ui.elements.board.innerHTML,/data-aura="poisonous"/);assert.match(ui.elements.board.innerHTML,/data-aura="taunt"/);
});

test('successful economy actions get their own sound and rejected economy actions stay silent',()=>{
  const state=E.createGame({seed:8});E.getHuman(state).gold=1;
  const ui=app(state);ui.elements['continue-btn'].click();
  ui.elements['freeze-btn'].click();ui.elements['freeze-btn'].click();ui.elements['refresh-btn'].click();
  ui.elements['refresh-btn'].click();ui.elements['upgrade-btn'].click();
  assert.deepEqual(ui.sounds.map(s=>s.type),['freeze','unfreeze','refresh']);
});

test('sound preferences preserve an existing mute and other preferences separately from the save',()=>{
  const state=E.createGame({seed:8}),ui=app(state,true,{sound:false,volume:.25,other:'preserved'});
  ui.elements['continue-btn'].click();const before=ui.stored();assert.equal(ui.soundOptions.enabled,false);assert.equal(ui.soundOptions.volume,.25);
  ui.elements['sound-btn'].click();assert.deepEqual(ui.preferences(),{sound:true,volume:.25,other:'preserved',combatSpeed:1});assert.deepEqual(ui.stored(),before);
  assert.equal(app(state).soundOptions.enabled,true);
});

test('card landing starts only after a confirmed play and respects reduced motion',()=>{
  for(const reduce of [false,true]){
    const s=E.createGame({seed:8}),p=E.getHuman(s);p.hand=[E.createUnit('formiga','landing-ant')];
    const ui=app(s,reduce);ui.elements['continue-btn'].click();const motions=[];
    const card={dataset:{uid:'landing-ant',zone:'hand'},classList:{add(){},remove(){}},closest(){return card;},animate(frames,options){const a={cancel(){this.oncancel?.();}};motions.push({frames,options,a});return a;}};
    ui.elements.board.querySelectorAll=q=>q==='[data-uid]'&&ui.elements.board.innerHTML.includes('landing-ant')?[card]:[];
    const key=key=>ui.dispatch('keydown',{key,target:card,preventDefault(){}});
    key(' ');key('Escape');assert.equal(motions.length,0);assert.equal(E.getHuman(ui.stored()).hand.length,1);
    key(' ');key('Enter');assert.equal(E.getHuman(ui.stored()).board[0].uid,'landing-ant');assert.equal(motions.length,reduce?0:1);
    if(!reduce){assert.equal(motions[0].options.duration,440);ui.elements['freeze-btn'].click();assert.equal(motions.length,1);}
  }
});

function longReplay(){
 const s=E.createGame({seed:8}),p=E.getHuman(s),q=E.getOpponent(s);
 p.board=[{...E.createUnit('cao','ours'),attack:1,health:20}];q.board=[{...E.createUnit('cao','theirs'),attack:1,health:20}];
 s.combat={...E.simulateCombat(p,q,17),opponentId:q.id};s.phase='combat';return s;
}
test('paused playback advances exactly one attack and waits at the next attack boundary',async()=>{
 const ui=app(longReplay(),false);ui.elements['continue-btn'].click();ui.elements['pause-btn'].click();
 await ui.advance(2000);const initial=ui.elements.board.innerHTML;assert.equal(ui.elements['step-btn'].disabled,false);
 ui.elements['step-btn'].click();await ui.advance(1800);const first=ui.elements.board.innerHTML;assert.notEqual(first,initial);assert.equal(ui.elements['step-btn'].disabled,false);
 await ui.advance(8000);assert.equal(ui.elements.board.innerHTML,first);assert.equal(ui.stored().phase,'combat');
 ui.elements['step-btn'].click();await ui.advance(1800);assert.notEqual(ui.elements.board.innerHTML,first);
 ui.elements['skip-btn'].click();assert.equal(ui.elements['combat-report'].hidden,false);await ui.advance(5000);assert.equal(ui.stored().phase,'recruit');
});
test('combat speed accelerates replay, persists separately and keeps the same combat outcome',async()=>{
 const s=longReplay(),slow=app(s,false,{combatSpeed:1,sound:false}),fast=app(s,false,{combatSpeed:4,sound:false});
 slow.elements['continue-btn'].click();fast.elements['continue-btn'].click();await slow.advance(5000);await fast.advance(5000);
 assert.notEqual(slow.elements.board.innerHTML,fast.elements.board.innerHTML);assert.deepEqual(slow.stored().combat,fast.stored().combat);
 slow.elements['combat-speed'].value='2';slow.elements['combat-speed'].listeners.change[0]();assert.equal(slow.preferences().combatSpeed,2);assert.equal(slow.preferences().sound,false);
 assert.equal(app(s,false,{combatSpeed:8}).elements['combat-speed'].value,'1');
});
test('the next opponent view leaves the live board and gold untouched',()=>{
 const s=E.createGame({seed:8}),q=E.getOpponent(s);s.botView.players.find(p=>p.id===q.id).board=[E.createUnit('louva-deus','seen')];q.board=[E.createUnit('cao','private')];
 const ui=app(s);ui.elements['continue-btn'].click();const before=ui.stored();ui.elements['next-opponent'].click();
 assert.equal(ui.elements['shop-zone'].hidden,true);assert.equal(ui.elements['scout-zone'].hidden,false);assert.match(ui.elements['scout-threats'].innerHTML,/Peçonha/);assert.doesNotMatch(ui.elements['scout-board'].innerHTML,/private/);assert.deepEqual(ui.stored(),before);
 ui.elements['next-opponent'].click();assert.equal(ui.elements['shop-zone'].hidden,false);
});
