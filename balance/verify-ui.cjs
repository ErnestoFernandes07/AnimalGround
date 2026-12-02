'use strict';
// Run with an installed Playwright, or --playwright <path to its package>.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const i=process.argv.indexOf('--playwright'),{chromium}=require(i>=0?process.argv[i+1]:'playwright');
const E=require('../src/engine.js'),root=path.resolve(__dirname,'..'),out=path.join(root,'outputs/interface/revisao-ui');
const {runtimeHashes}=require('../scripts/project-files.cjs');
fs.mkdirSync(out,{recursive:true});
const state=E.createGame({seed:451});state.round=13;const human=E.getHuman(state);human.level=6;human.gold=10;
const units=(ids,zone)=>ids.map((id,n)=>E.createUnit(id,`qa-${zone}-${n}`));
human.board=units(['fenrir','lobo-ancestral','leviata','dragon-ancestral','mariposa','garca','quimera'],'board');
human.shop=units(['ornitorrinco','sagui','tatu','dragon-prismatico','aranha','leoa'],'shop');
human.hand=units(['lobo-alfa','dragon-coral','kraken'],'hand');
assert.ok(E.validateState(state).ok);
const errors=[],checks=[];
async function imageCheck(page){
  await page.locator('img').evaluateAll(images=>images.forEach(img=>img.loading='eager'));
  await page.waitForFunction(()=>[...document.images].filter(img=>img.getAttribute('src')).every(img=>img.complete),undefined,{timeout:15000});
  const broken=await page.locator('img').evaluateAll(images=>images.filter(img=>img.getAttribute('src')&&!img.naturalWidth).map(img=>img.src));
  assert.deepEqual(broken,[]);return (await page.locator('img').count());
}
async function run(){
const j=process.argv.indexOf('--browser');
const candidates=[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].flatMap(key=>process.env[key]?[path.join(process.env[key],'Microsoft/Edge/Application/msedge.exe'),path.join(process.env[key],'Google/Chrome/Application/chrome.exe')]:[])];
const executablePath=j>=0?process.argv[j+1]:candidates.find(p=>fs.existsSync(p));
assert.ok(executablePath,'Install a browser or pass --browser <executable>.');
const browser=await chromium.launch({headless:true,executablePath});
try{
  for(const viewport of [{width:1440,height:980},{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
    const context=await browser.newContext({viewport,reducedMotion:viewport.width===1440?'no-preference':'reduce',isMobile:viewport.width<600,hasTouch:viewport.width<600});
    await context.addInitScript(s=>localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(s)),state);
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(root,'index.html')).href);
    await page.click('#continue-btn');await imageCheck(page);await page.mouse.move(4,4);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(overflow<3,`Overflow ${viewport.width}: ${overflow}`);
    const art=await page.locator('#board .card-art').evaluateAll(nodes=>nodes.map(n=>Math.round(n.getBoundingClientRect().height)));
    const obscured=await page.locator('#board .animal-card').evaluateAll(cards=>cards.filter(c=>{const range=document.createRange();range.selectNodeContents(c.querySelector('.card-ability'));const stats=[...c.querySelectorAll('.stat')].map(s=>s.getBoundingClientRect()),clip=c.querySelector('.card-ability').getBoundingClientRect();return [...range.getClientRects()].some(a=>stats.some(s=>Math.min(a.right,s.right,clip.right)-Math.max(a.left,s.left,clip.left)>2&&Math.min(a.bottom,s.bottom,clip.bottom)-Math.max(a.top,s.top,clip.top)>2));}).map(c=>c.dataset.cardId));
    await page.screenshot({path:path.join(out,`mesa-${viewport.width}.png`)});
    assert.ok(art.every(n=>n>=15),`Portrait too small ${viewport.width}: ${art}`);
    assert.deepEqual(obscured,[],`Ability overlaps stats at ${viewport.width}`);
    await page.click('#collection-btn');await page.click('[data-filter="dragoes"]');
    assert.equal(await page.locator('.dictionary-card').count(),14);assert.equal(await page.locator('.strategy-plans article').count(),0);
    await imageCheck(page);
    await page.screenshot({path:path.join(out,`dicionario-${viewport.width}.png`)});
    await page.click('[data-filter="tokens"]');assert.equal(await page.locator('.dictionary-card').count(),E.CARDS.filter(c=>c.token).length);await imageCheck(page);
    await page.click('[data-filter="all"]');assert.equal(await page.locator('.dictionary-card').count(),E.CARDS.filter(c=>!c.token).length);await imageCheck(page);
    await page.click('#close-dictionary');
    if(viewport.width===1440){
      const source=await page.locator('#shop [data-index="0"]').boundingBox(),dest=await page.locator('#hand').boundingBox();
      await page.mouse.move(source.x+source.width/2,source.y+source.height/2);await page.mouse.down();await page.mouse.move(dest.x+dest.width/2,dest.y+dest.height/2,{steps:15});await page.mouse.up();
      assert.equal((await page.locator('#gold-value').innerText()).trim(),'7');
      await page.click('#end-turn-btn');await page.locator('#skip-btn').waitFor({state:'visible'});await page.click('#skip-btn');
      await page.locator('#combat-report').waitFor({state:'visible'});await page.screenshot({path:path.join(out,'combate.png')});
      await page.waitForFunction(()=>document.getElementById('round-title').textContent.includes('14'),undefined,{timeout:15000});
      const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1')));assert.ok(E.validateState(saved).ok);
    }
    checks.push({viewport,overflow,minimumArtHeight:Math.min(...art),recruits:E.CARDS.filter(c=>!c.token).length,dragonFilter:14,tokens:E.CARDS.filter(c=>c.token).length});await context.close();
  }
  for(const viewport of [{width:1440,height:980},{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
    const s=E.createGame({seed:451}),p=E.getHuman(s);s.round=12;p.level=6;p.gold=10;
    p.board=units(['cao','dragonete','gatinho','sagui','fenrir','panda'],'targets');p.board[3]=E.createUnit('sagui','qa-targets-3',true);
    p.hand=[E.createUnit('elefante','target-source')];
    const context=await browser.newContext({viewport,reducedMotion:'reduce',isMobile:viewport.width<600,hasTouch:viewport.width<600});
    await context.addInitScript(value=>{if(!localStorage.getItem('reinos-da-fauna-save-v1'))localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(value));},s);
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.click('#continue-btn');
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1')));
    const before=await saved();
    const playWithKeyboard=async()=>{await page.locator('#hand [data-uid="target-source"]').focus();await page.keyboard.press('Space');await page.keyboard.press('Enter');await page.locator('#target-guide').waitFor({state:'visible'});};
    await playWithKeyboard();assert.equal(await page.locator('[data-choose-target]').count(),6);await imageCheck(page);await page.mouse.move(1,1);
    assert.equal(await page.locator('#hand [data-uid="target-source"]').count(),0);assert.equal(await page.locator('#board .target-source').count(),1);assert.match(await page.locator('#target-curve').getAttribute('d'),/ Q /);assert.equal(await page.locator('#target-arrow').isVisible(),true);
    await page.screenshot({path:path.join(out,`escolher-alvo-${viewport.width}.png`)});
    await page.keyboard.press('Escape');assert.deepEqual(await saved(),before);
    await playWithKeyboard();await page.mouse.click(10,200,{button:'right'});assert.deepEqual(await saved(),before);assert.equal(await page.locator('#hand [data-uid="target-source"]').count(),1);
    await playWithKeyboard();await page.click('[data-choose-target="qa-targets-0"]');
    const recipient=E.getHuman(await saved()).board.find(u=>u.uid==='qa-targets-0');assert.equal(recipient.taunt,true);assert.equal(recipient.health,9);
    assert.match(await page.locator('#board [data-uid="qa-targets-0"] .card-keywords').innerText(),/◆/);
    await page.click('#end-turn-btn');await page.locator('#combat-report').waitFor({state:'visible'});
    await page.locator('#discover-dialog').waitFor({state:'visible',timeout:15000});
    assert.equal((await saved()).pendingRewards,2);assert.equal(await page.locator('#discover-source').innerText(),'Fenrir da Lua');
    await imageCheck(page);await page.screenshot({path:path.join(out,`descoberta-fenrir-${viewport.width}.png`)});
    const choices=(await saved()).discovery;await page.reload();await page.click('#continue-btn');assert.deepEqual((await saved()).discovery,choices);
    await page.click('[data-discover="0"]');assert.equal((await saved()).pendingRewards,1);await page.click('[data-discover="1"]');
    const final=await saved();assert.equal(final.pendingRewards,0);assert.equal(E.validateState(final).ok,true);
    checks.push({targetViewport:viewport,cancelPreservesState:true,chosenTauntHealth:9,echoedDiscoveries:2,reloadPreservesChoices:true});await context.close();
  }
  for(const viewport of [{width:1440,height:980},{width:390,height:844}]){
    const s=E.createGame({seed:452}),p=E.getHuman(s);p.gold=0;p.freeRefreshes=1;
    p.board=[E.createUnit('gatinho','self-ally')];p.hand=[E.createUnit('gatinho','self-source')];
    const context=await browser.newContext({viewport,reducedMotion:'reduce'});
    await context.addInitScript(value=>localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(value)),s);
    const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.click('#continue-btn');
    assert.equal(await page.locator('#refresh-btn').isEnabled(),true);assert.match(await page.locator('#refresh-btn').textContent(),/1 grátis/);assert.match(await page.locator('#refresh-btn').innerText(),/0 ✦/);
    await page.click('#refresh-btn');assert.equal(await page.locator('#refresh-btn').isDisabled(),true);
    await page.locator('#hand [data-uid="self-source"]').focus();await page.keyboard.press('Space');await page.keyboard.press('Enter');
    await page.locator('#target-guide').waitFor({state:'visible'});assert.equal(await page.locator('[data-choose-target]').count(),2);
    assert.equal(await page.locator('#board [data-choose-target="self-source"].target-source').count(),1);
    await page.screenshot({path:path.join(out,`autoalvo-${viewport.width}.png`)});await page.click('[data-choose-target="self-source"]');
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1'))),result=E.getHuman(saved);
    assert.equal(result.gold,0);assert.equal(result.freeRefreshes,0);assert.equal(result.board.find(u=>u.uid==='self-source').attack,3);
    assert.equal(result.board.find(u=>u.uid==='self-ally').attack,2);assert.ok(E.validateState(saved).ok);
    checks.push({selfTargetViewport:viewport,selfTarget:true,freeRefreshAtZeroGold:true});await context.close();
  }
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(root,'docs/reports/catalogo.html')).href);assert.equal(await page.locator('.card').count(),(E.CARDS.length+(E.SPELLS?.length||0)));await imageCheck(page);
  assert.match(await page.locator('[data-view="pantera"]').locator('..').locator('.stats').innerText(),/3\s+.*3\s+.*6/);
  await page.screenshot({path:path.join(out,'catalogo.png'),fullPage:false});
  await page.selectOption('#family','dragoes');assert.equal(await page.locator('.card').count(),14);
  await page.locator('[data-view="dragon-esmeralda"]').click();await imageCheck(page);await page.screenshot({path:path.join(out,'dragao-ampliado.png')});
  await page.click('#close');await page.selectOption('#family','all');await page.selectOption('#skill','end');assert.equal(await page.locator('.card').count(),E.CARDS.filter(c=>E.getCardSkills(c).includes('end')).length);
  await page.selectOption('#skill','cleave');assert.equal(await page.locator('.card').count(),1);await page.selectOption('#skill','target');const targets=E.CARDS.filter(c=>E.getCardSkills(c).includes('target')).length;assert.equal(await page.locator('.card').count(),targets);
  assert.deepEqual(errors,[]);checks.push({catalog:(E.CARDS.length+(E.SPELLS?.length||0)),dragonFilter:14,endTurnFilter:E.CARDS.filter(c=>E.getCardSkills(c).includes('end')).length,cleaveFilter:1,targetFilter:targets,consoleErrors:0});
  const report={date:'2026-12-02',sourceHashes:runtimeHashes(),checks,errors};
  fs.writeFileSync(path.join(out,'verificacao.json'),JSON.stringify(report,null,2)+'\n');fs.writeFileSync(path.join(root,'docs/reports/verificacao-ui.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({checks,errors}));await context.close();
}finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
