'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const arg=n=>{const i=process.argv.indexOf('--'+n);return i<0?null:process.argv[i+1];};
const {chromium}=require(arg('playwright')||'playwright'),E=require('../src/engine.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'outputs/interface/feedback');fs.mkdirSync(out,{recursive:true});
const {runtimeHashes}=require('../scripts/project-files.cjs');
const unit=(id,uid=id,golden=false)=>E.createUnit(id,uid,golden),errors=[],checks=[];
const executablePath=arg('browser')||[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].flatMap(k=>process.env[k]?[path.join(process.env[k],'Microsoft/Edge/Application/msedge.exe'),path.join(process.env[k],'Google/Chrome/Application/chrome.exe')]:[])].find(p=>fs.existsSync(p));
async function load(browser,state,motion='no-preference',viewport={width:1440,height:980}){
  assert.equal(E.validateState(state).ok,true);const context=await browser.newContext({viewport,reducedMotion:motion,isMobile:viewport.width<600,hasTouch:viewport.width<600});
  await context.addInitScript(s=>{
    localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(s));
    window.qa={floats:[],stats:[],frames:[]};
    document.addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{
      for(const e of document.querySelectorAll('.buff-float'))window.qa.floats.push({uid:e.dataset.buffUid,stat:e.dataset.stat,text:e.textContent});
      for(const e of document.querySelectorAll('.stat-increasing'))window.qa.stats.push({uid:e.closest('[data-uid]').dataset.uid,value:Number(e.textContent),final:Number(e.closest('[data-uid]').dataset[e.classList.contains('attack')?'currentAttack':'currentHealth'])});
      const ant=document.querySelector('#board [data-uid="ant"]');if(ant)window.qa.frames.push([...ant.querySelectorAll('[data-outline]')].map(e=>e.dataset.outline));
    }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']}));
  },state);
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.click('#continue-btn');return{page,context};
}
async function run(){const browser=await chromium.launch({headless:true,executablePath});try{
  for(const motion of ['no-preference','reduce']){
    const s=E.createGame({seed:41}),p=E.getHuman(s);p.board=[unit('cao','dog'),unit('sagui','echo',true),unit('dragonete','dragon')];p.hand=[unit('elefante','elephant')];
    const {page,context}=await load(browser,s,motion);
    await page.locator('#hand [data-uid="elephant"]').focus();await page.keyboard.press('Space');await page.keyboard.press('Enter');await page.click('[data-choose-target="dog"]');
    await page.waitForFunction(()=>window.qa.floats.some(x=>x.uid==='dog'&&x.text==='♥ +6'));
    await page.waitForTimeout(700);const samples=(await page.evaluate(()=>window.qa.stats)).filter(x=>x.uid==='dog');
    assert.ok(samples.some(x=>x.value===9));if(motion==='no-preference')assert.ok(samples.some(x=>x.value<9));else assert.ok(samples.every(x=>x.value===9));
    await page.locator('#board [data-uid="dog"]').hover();await page.locator('#card-tooltip .buff-origin').waitFor({state:'visible'});
    assert.match(await page.locator('#card-tooltip .buff-origin').innerText(),/Elefante Guardião[\s\S]*\+6[\s\S]*Permanente/);
    assert.equal(await page.locator('#board [data-uid="dog"] [data-outline="taunt"]').count(),1);
    await page.screenshot({path:path.join(out,'origem-permanente-'+motion+'.png')});
    await page.mouse.move(1,1);await page.waitForTimeout(250);await page.click('#collection-btn');await page.click('[data-filter="grant-taunt"]');assert.equal(await page.locator('.dictionary-card').count(),1);assert.match(await page.locator('.dictionary-card').innerText(),/Elefante Guardião/);
    await page.click('[data-filter="all"]');await page.fill('#card-search','taunt');assert.ok((await page.locator('.dictionary-card').allTextContents()).some(t=>t.includes('Elefante Guardião')));
    checks.push({recruitMotion:motion,animatedNumbers:motion==='no-preference',permanentSource:true,tauntSearch:true});await context.close();
  }
  {
    const s=E.createGame({seed:42}),p=E.getHuman(s),op=E.getOpponent(s);s.round=8;
    p.board=[unit('aranha','spider'),unit('formiga','ant'),unit('mariposa','moth'),unit('cerbero','cerberus'),unit('cao','dog')];
    op.board=[unit('cao','enemy0'),unit('tartaruga','enemy1'),unit('besouro','enemy2')];op.board.forEach(u=>{u.attack=3;u.health=45;});
    s.combat=E.simulateCombat(p,op,42);s.phase='combat';assert.ok(s.combat.events.some(e=>e.type==='shield'&&e.targetUid==='ant'));
    const {page,context}=await load(browser,s);
    await page.waitForFunction(()=>document.querySelector('#board [data-uid="ant"] [data-outline="shield"]'));
    await page.click('#pause-btn');await page.waitForTimeout(550);
    assert.equal(await page.locator('#pause-btn').innerText(),'Continuar');
    const paused=await page.locator('#board').innerHTML();await page.waitForTimeout(250);assert.equal(await page.locator('#board').innerHTML(),paused);
    await page.locator('#board [data-uid="ant"]').hover();await page.locator('#card-tooltip .buff-origin').first().waitFor({state:'visible'});
    assert.match(await page.locator('#card-tooltip').innerText(),/Aranha Tecelã/);
    const paths=await page.locator('#board [data-uid="ant"] [data-outline]').evaluateAll(nodes=>nodes.map(n=>n.dataset.outline));assert.ok(paths.includes('shield')&&paths.includes('death')&&paths.includes('poisonous'));
    await page.screenshot({path:path.join(out,'contornos-sobrepostos.png')});await page.mouse.move(1,1);await page.waitForTimeout(200);await page.click('#pause-btn');
    await page.waitForFunction(()=>window.qa.floats.some(x=>x.uid==='ant'&&x.text==='♥ +6'));
    await page.waitForFunction(()=>{const a=window.qa.frames;const start=a.findIndex(x=>x.includes('shield'));return start>=0&&a.slice(start+1).some(x=>!x.includes('shield'));},undefined,{timeout:45000});
    await page.click('#skip-btn');await page.locator('#combat-report').waitFor({state:'visible'});assert.equal(await page.locator('.buff-float').count(),0);
    checks.push({combatSources:true,combatNumberGains:true,overlappingFrames:paths,shieldConsumed:true,pauseStable:true,skipCleansEffects:true});await context.close();
  }
  {
    const s=E.createGame({seed:43}),p=E.getHuman(s);p.board=[unit('cao','end-dog'),unit('lobo-alfa','alpha'),unit('dragonete','end-dragon')];
    const {page,context}=await load(browser,s);await page.click('#end-turn-btn');await page.waitForFunction(()=>window.qa.floats.some(x=>x.uid==='end-dog'&&x.text==='♥ +2'));
    await page.screenshot({path:path.join(out,'ganho-fim-do-turno.png')});await page.click('#skip-btn');await page.locator('#combat-report').waitFor({state:'visible'});await page.waitForTimeout(700);assert.equal(await page.locator('.strike-card').count(),0);assert.equal(await page.locator('.buff-float').count(),0);
    checks.push({endTurnGains:true,skipDuringGains:true});await context.close();
  }
  for(const viewport of [{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
    const s=E.createGame({seed:44}),p=E.getHuman(s),op=E.getOpponent(s);p.board=[unit('aranha','spider'),unit('formiga','ant'),unit('mariposa','moth')];op.board=[Object.assign(unit('cao','enemy'),{attack:3,health:80})];s.combat=E.simulateCombat(p,op,44);s.phase='combat';
    const {page,context}=await load(browser,s,'no-preference',viewport);await page.waitForFunction(()=>document.querySelector('#board [data-uid="ant"] [data-outline="shield"]'));await page.click('#pause-btn');await page.waitForTimeout(600);
    for(const id of ['pause-btn','skip-btn']){assert.ok(await page.locator('#'+id).evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el;}));}
    await page.screenshot({path:path.join(out,'combate-pausado-'+viewport.width+'.png')});await page.click('#skip-btn');await page.locator('#combat-report').waitFor({state:'visible'});checks.push({combatViewport:viewport,pauseAndSkipAccessible:true});await context.close();
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(root,'docs/reports/verificacao-feedback.json'),JSON.stringify({date:'2026-12-02',sourceHashes:runtimeHashes(),checks,errors},null,2)+'\n');console.log(JSON.stringify({checks,errors}));
}finally{await browser.close();}}
run().catch(e=>{console.error(e);process.exitCode=1;});
