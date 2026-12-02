'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const E=require('../../src/engine.js'),{root,runtimeHashes,sha}=require('../../scripts/project-files.cjs');
const i=process.argv.indexOf('--playwright'),{chromium}=require(i<0?'playwright':process.argv[i+1]);
const executablePath=[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].filter(k=>process.env[k]).map(k=>path.join(process.env[k],'Microsoft/Edge/Application/msedge.exe'))].find(fs.existsSync);
async function run(){
 const browser=await chromium.launch({headless:true,executablePath}),errors=[],checks=[],out=path.join(root,'outputs/mares-ui');fs.mkdirSync(out,{recursive:true});
 try{for(const viewport of [{width:1440,height:980},{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
  const context=await browser.newContext({viewport,hasTouch:viewport.width<600}),s=E.createGame({seed:17501}),p=E.getHuman(s);p.board=Array.from({length:7},(_,i)=>E.createUnit(i===0?'caranguejo':i===1?'camarao':'cao','target-'+i,i===0));p.hand=[E.createUnit('spell-mare','spell-qa')];p.tide={attack:7,health:9,krakenUses:0};
  await context.addInitScript(s=>localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(s)),s);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.click('#continue-btn');
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1'))),before=await saved();
  await page.locator('#hand .spell-card').click();await page.locator('#target-guide').waitFor({state:'visible'});assert.equal(await page.locator('#board .animal-card').count(),7);assert.equal(await page.locator('#hand .spell-card.target-source').count(),1);assert.equal(await page.locator('[data-choose-target]').count(),7);await page.screenshot({path:path.join(out,'alvo-'+viewport.width+'.png')});
  await page.keyboard.press('Escape');assert.deepEqual(await saved(),before);
  await page.locator('#hand .spell-card').click();await page.mouse.click(12,12,{button:'right'});assert.deepEqual(await saved(),before);assert.ok(await page.locator('#target-guide').isHidden());
  await page.locator('#hand .spell-card').click();await page.locator('[data-choose-target="target-0"]').click();const after=E.getHuman(await saved());assert.equal(after.board[0].attack,18);assert.equal(after.board[0].health,30);assert.equal(after.hand.length,0);assert.equal(after.gold,3);
  await page.locator('#board [data-uid="target-0"]').click();assert.match(await page.locator('#card-detail-content').innerText(),/Maré/);assert.match(await page.locator('#card-detail-content').innerText(),/Caranguejo/);await page.click('#close-card-detail');
  assert.ok(await page.locator('#board [data-card-id="camarao"] img').evaluate(img=>img.complete&&img.naturalWidth>0));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.screenshot({path:path.join(out,'mare-'+viewport.width+'.png')});checks.push({viewport,fullBoard:true,cancelPreservesSave:true,spellStaysInHand:true,castAndReaction:true,buffSources:true,goldenCrab:true,uncappedTide:true,shrimpPortrait:true});await context.close();
 }
 const context=await browser.newContext({viewport:{width:1280,height:800}}),s=E.createGame({seed:17502}),p=E.getHuman(s);p.board=[E.createUnit('camarao','shrimp')];p.hand=[Object.assign(E.createUnit('peixe','triple-fish',true),{tripleReward:true}),...Array.from({length:9},(_,i)=>E.createUnit('spell-mare','held-'+i))];p.level=3;
 await context.addInitScript(s=>localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(s)),s);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.click('#continue-btn');
 // Keyboard placement exercises the same transactional path as mouse/touch.
 await page.locator('#hand [data-uid="triple-fish"]').focus();await page.keyboard.press('Space');await page.locator('#board').focus();await page.keyboard.press('Enter');
 await page.locator('#discover-dialog').waitFor({state:'visible'});assert.equal(await page.locator('#discover-source').innerText(),'Tripla dourada');assert.equal(await page.locator('[data-discover]').count(),3);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1')));assert.equal(saved.pendingRewards,1);assert.equal(E.getHuman(saved).hand.length,9);await page.screenshot({path:path.join(out,'tripla-reservada.png')});await page.locator('[data-discover="0"]').click();const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1')));assert.equal(E.getHuman(after).hand.length,10);assert.equal(after.pendingRewards,0);await context.close();
 for(const golden of [false,true]){
  const c=await browser.newContext({viewport:{width:390,height:844}}),state=E.createGame({seed:17503}),owner=E.getHuman(state);
  owner.board=[Object.assign(E.createUnit('leviata','levi-ui',golden),{tidesReceived:2})];owner.hand=[E.createUnit('spell-mare','levi-tide')];
  await c.addInitScript(s=>localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(s)),state);const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(path.join(root,'index.html')).href);await p.click('#continue-btn');
  await p.locator('#hand .spell-card').click();await p.locator('[data-choose-target="levi-ui"]').click();await p.locator('#board [data-uid="levi-ui"]').click();
  const text=await p.locator('#card-detail-content').innerText();assert.match(text,/Marés recebidas: 3/);assert.ok(text.includes('Dano atual: '+(golden?18:9)));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await p.screenshot({path:path.join(out,'leviata-'+(golden?'dourado':'normal')+'.png')});await c.close();
 }
 }finally{await browser.close();}
 assert.deepEqual(errors,[]);const report={version:require('../../package.json').version,sourceHashes:runtimeHashes(),engineSha256:sha('src/engine.js'),toolSha256:sha('balance/mares/verify.cjs'),checks,tripleDiscoveryReserved:true,leviathanCounter:true,errors};fs.writeFileSync(path.join(root,'docs/reports/verificacao-mares.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({checks,tripleDiscoveryReserved:true,leviathanCounter:true,errors}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
