'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const arg=n=>{const i=process.argv.indexOf('--'+n);return i<0?null:process.argv[i+1];};
const {chromium}=require(arg('playwright')||'playwright'),E=require('../src/engine.js');
const {runtimeHashes}=require('../scripts/project-files.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'outputs/interface/audio');fs.mkdirSync(out,{recursive:true});
const errors=[],checks=[],sourceHashes=runtimeHashes(),unit=(id,uid=id,golden=false)=>E.createUnit(id,uid,golden);
const executablePath=arg('browser')||[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].flatMap(k=>process.env[k]?[path.join(process.env[k],'Microsoft/Edge/Application/msedge.exe'),path.join(process.env[k],'Google/Chrome/Application/chrome.exe')]:[])].find(p=>fs.existsSync(p));

async function load(browser,state,{viewport={width:1440,height:980},preferences,motion='reduce',unsupported=false}={}){
  assert.equal(E.validateState(state).ok,true);
  const context=await browser.newContext({viewport,reducedMotion:motion,isMobile:viewport.width<600,hasTouch:viewport.width<600});
  await context.addInitScript(({state,preferences,unsupported})=>{
    if(!localStorage.getItem('reinos-da-fauna-save-v1'))localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(state));
    if(preferences&&!localStorage.getItem('reinos-da-fauna-prefs-v1'))localStorage.setItem('reinos-da-fauna-prefs-v1',JSON.stringify(preferences));
    const qa=window.audioQA={calls:[],contexts:[],peaks:[],stops:0};
    if(unsupported){window.AudioContext=undefined;window.webkitAudioContext=undefined;}
    else{
      const Native=window.AudioContext;
      window.AudioContext=class extends Native{
        constructor(...args){
          super(...args);qa.contexts.push(this);
          const analyser=this.createAnalyser();analyser.fftSize=256;analyser.connect(this.destination);
          const gain=this.createGain.bind(this);this.createGain=()=>{const node=gain(),connect=node.connect.bind(node);node.connect=dest=>connect(dest===this.destination?analyser:dest);return node;};
          const source=this.createBufferSource.bind(this);this.createBufferSource=()=>{const node=source(),start=node.start.bind(node);node.start=(...a)=>{start(...a);setTimeout(()=>{const data=new Float32Array(256);analyser.getFloatTimeDomainData(data);qa.peaks.push(Math.max(...data.map(Math.abs)));},55);};return node;};
        }
      };
    }
    Object.defineProperty(window,'FaunaAudio',{configurable:true,set(api){
      Object.defineProperty(window,'FaunaAudio',{configurable:true,writable:true,value:{...api,create(options){
        const player=api.create(options);return {...player,play(type,card){const played=player.play(type,card);qa.calls.push({type,id:card?.id,golden:!!card?.golden,played,impact:!!document.querySelector('.impact')});return played;},stop(){qa.stops++;player.stop();}};
      }}});
    }});
  },{state,preferences,unsupported});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  assert.equal(await page.evaluate(()=>audioQA.contexts.length),0,'No audio before interaction');
  await page.click('#continue-btn');return {page,context};
}
const calls=page=>page.evaluate(()=>audioQA.calls.filter(c=>c.played));
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1')));
async function drop(page,selector,destination){await page.locator(selector).focus();await page.keyboard.press('Space');if(destination)await page.keyboard.press(destination);await page.keyboard.press('Enter');}

async function run(){
  const browser=await chromium.launch({headless:true,executablePath});
  try{
    {
      const s=E.createGame({seed:61}),p=E.getHuman(s);p.gold=10;p.shop=[unit('cao','offer')];p.board=[unit('tartaruga','guard')];p.hand=[unit('elefante','elephant'),unit('pardal','bird')];
      const {page,context}=await load(browser,s);
      await drop(page,'#shop [data-uid="offer"]');await drop(page,'#hand [data-uid="offer"]');
      assert.deepEqual((await calls(page)).map(c=>c.type),['buy','play']);assert.equal((await calls(page))[1].id,'cao');
      const count=(await calls(page)).length;
      await drop(page,'#board [data-uid="offer"]'); // Reorder, not a new entry.
      await page.locator('#hand [data-uid="bird"]').focus();await page.keyboard.press('Space');await page.keyboard.press('Escape');
      await drop(page,'#hand [data-uid="elephant"]');assert.equal((await calls(page)).length,count);
      await page.click('#cancel-target-btn');assert.equal((await calls(page)).length,count);
      await drop(page,'#hand [data-uid="elephant"]');await page.click('[data-choose-target="guard"]');
      assert.equal((await calls(page)).at(-1).id,'elefante');assert.equal((await calls(page)).length,count+1);
      await drop(page,'#hand [data-uid="bird"]','s');await drop(page,'#board [data-uid="offer"]','s');
      await page.click('#refresh-btn');await page.click('#freeze-btn');await page.click('#freeze-btn');await page.click('#upgrade-btn');
      assert.deepEqual((await calls(page)).map(c=>c.type),['buy','play','play','sell','sell','refresh','freeze','unfreeze','upgrade']);
      await page.waitForTimeout(120);
      assert.ok(await page.evaluate(()=>audioQA.contexts.some(c=>c.state==='running')));
      assert.ok(await page.evaluate(()=>Math.max(...audioQA.peaks)>0),'Web Audio graph emits a signal');
      const gameBefore=await saved(page);await page.click('#menu-btn');
      await page.locator('#sound-volume').fill('25');await page.locator('#sound-volume').dispatchEvent('change');
      assert.equal(await page.locator('#sound-volume-value').innerText(),'25%');assert.deepEqual(await saved(page),gameBefore);
      await page.screenshot({path:path.join(out,'volume-desktop.png')});
      await page.click('#close-info');await page.click('#sound-btn');
      const muted=(await calls(page)).length;await page.click('#freeze-btn');assert.equal((await calls(page)).length,muted);
      await page.reload();await page.click('#continue-btn');assert.equal(await page.locator('#sound-btn').getAttribute('aria-pressed'),'false');
      await page.click('#menu-btn');assert.equal(await page.locator('#sound-volume').inputValue(),'25');await page.click('#close-info');
      await page.click('#sound-btn');await page.click('#freeze-btn');assert.ok((await calls(page)).some(c=>c.type==='unfreeze'));
      checks.push({keyboardEconomy:true,cancelAndReorderSilent:true,targetOnlyOnCommit:true,realAudioSignal:true,muteAndVolumePersist:true});await context.close();
    }
    {
      const s=E.createGame({seed:62}),p=E.getHuman(s);p.gold=0;p.shop=[unit('cao','unaffordable')];p.hand=[Object.assign(unit('cao','golden',true),{tripleReward:true})];
      const {page,context}=await load(browser,s);await drop(page,'#shop [data-uid="unaffordable"]');assert.equal((await calls(page)).length,0);
      await drop(page,'#hand [data-uid="golden"]');assert.equal((await calls(page))[0].golden,true);
      await page.click('[data-discover="0"]');assert.equal((await calls(page)).at(-1).type,'discover');
      checks.push({rejectedPurchaseSilent:true,goldenAndDiscovery:true});await context.close();
    }
    for(const oldReplay of [false,true]){
      const s=E.createGame({seed:63}),p=E.getHuman(s),op=E.getOpponent(s);p.board=[Object.assign(unit('cao','fighter'),{health:30})];op.board=[Object.assign(unit('tartaruga','enemy'),{health:30})];
      s.combat=E.simulateCombat(p,op,63);s.phase='combat';if(oldReplay)s.combat.events=s.combat.events.filter(e=>e.type!=='attackStart');
      const {page,context}=await load(browser,s,{motion:'no-preference'});
      await page.waitForFunction(()=>audioQA.calls.some(c=>c.type==='attack'&&c.played));
      assert.ok((await calls(page)).filter(c=>c.type==='attack').every(c=>c.impact));
      await page.click('#pause-btn');await page.waitForTimeout(650);const paused=(await calls(page)).length;await page.waitForTimeout(350);assert.equal((await calls(page)).length,paused);
      await page.click('#pause-btn');await page.waitForFunction(n=>audioQA.calls.filter(c=>c.played).length>n,paused);
      await page.click('#skip-btn');const skipped=(await calls(page)).length;await page.waitForTimeout(650);assert.equal((await calls(page)).length,skipped);
      assert.ok(await page.evaluate(()=>audioQA.stops>=3));checks.push({oldReplay,impactSynchronized:true,pauseAndSkipStopAudio:true});await context.close();
    }
    for(const viewport of [{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
      const s=E.createGame({seed:64}),{page,context}=await load(browser,s,{viewport});
      if(viewport.width<600)await page.locator('#freeze-btn').tap();else await page.click('#freeze-btn');
      assert.equal((await calls(page)).at(-1).type,'freeze');
      await page.click('#menu-btn');await page.locator('#sound-volume').fill('0');
      assert.equal(await page.locator('#sound-btn').getAttribute('aria-pressed'),'false');
      const accessible=await page.locator('#sound-volume').evaluate(el=>{const r=el.getBoundingClientRect();return r.width>120&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;});assert.ok(accessible);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<3));
      await page.screenshot({path:path.join(out,'volume-'+viewport.width+'.png')});
      await page.click('#close-info');await page.click('#sound-btn');assert.equal(await page.locator('#sound-btn').getAttribute('aria-pressed'),'true');
      const button=await page.locator('#sound-btn').boundingBox();assert.ok(button&&button.x>=0&&button.x+button.width<=viewport.width);
      checks.push({viewport,volumeAccessible:true,touch:viewport.width<600,zeroVolumeAndReenable:true});await context.close();
    }
    {
      const s=E.createGame({seed:65}),p=E.getHuman(s);p.board=[unit('cao')];E.endTurn(s);
      const {page,context}=await load(browser,s,{preferences:{sound:true,volume:.45},motion:'reduce'});
      await page.locator('#combat-report').waitFor();assert.equal((await calls(page)).filter(c=>c.type==='attack').length,0);
      checks.push({reducedMotionNoBurst:true});await context.close();
    }
    {
      const {page,context}=await load(browser,E.createGame({seed:66}),{unsupported:true});
      await page.click('#refresh-btn');assert.equal(E.getHuman(await saved(page)).gold,2);assert.equal((await calls(page)).length,0);
      checks.push({unsupportedAudioDoesNotBlockGame:true});await context.close();
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(runtimeHashes(),sourceHashes,'As fontes mudaram durante a verificação de áudio.');
    fs.writeFileSync(path.join(root,'docs/reports/verificacao-audio.json'),JSON.stringify({date:'2026-12-02',sourceHashes,checks,errors,limitations:['Verificação de sinal e comportamento em Chromium; sem avaliação auditiva humana ou aparelho móvel físico.']},null,2)+'\n');
    console.log(JSON.stringify({checks,errors}));
  }catch(error){
    for(const [i,context]of browser.contexts().entries())for(const [j,page]of context.pages().entries()){
      console.error(JSON.stringify({url:page.url(),body:(await page.locator('body').innerText().catch(()=>'' )).slice(0,1200),errors}));
      await page.screenshot({path:path.join(out,`failure-${i}-${j}.png`)}).catch(()=>{});
    }
    throw error;
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
