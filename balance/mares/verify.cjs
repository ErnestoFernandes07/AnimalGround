'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const E=require('../../src/engine.js'),{root,runtimeHashes,sha}=require('../../scripts/project-files.cjs');
const i=process.argv.indexOf('--playwright'),{chromium}=require(i<0?'playwright':process.argv[i+1]);
const executablePath=[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].filter(k=>process.env[k]).map(k=>path.join(process.env[k],'Microsoft/Edge/Application/msedge.exe'))].find(fs.existsSync);
async function run(){
 const browser=await chromium.launch({headless:true,executablePath}),errors=[],checks=[],out=path.join(root,'outputs/mares-ui');fs.mkdirSync(out,{recursive:true});
 try{for(const viewport of [{width:1440,height:980},{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
  const context=await browser.newContext({viewport,hasTouch:viewport.width<600}),s=E.createGame({seed:17501}),p=E.getHuman(s);p.board=Array.from({length:7},(_,i)=>E.createUnit(i===0?'caranguejo':'cao','target-'+i));p.hand=[E.createUnit('spell-mare','spell-qa')];p.tide={attack:4,health:5,krakenUses:0};
  await context.addInitScript(s=>localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(s)),s);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.click('#continue-btn');
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1'))),before=await saved();
  await page.locator('#hand .spell-card').click();await page.locator('#target-guide').waitFor({state:'visible'});assert.equal(await page.locator('#board .animal-card').count(),7);assert.equal(await page.locator('#hand .spell-card.target-source').count(),1);assert.equal(await page.locator('[data-choose-target]').count(),7);await page.screenshot({path:path.join(out,'alvo-'+viewport.width+'.png')});
  await page.keyboard.press('Escape');assert.deepEqual(await saved(),before);
  await page.locator('#hand .spell-card').click();await page.mouse.click(12,12,{button:'right'});assert.deepEqual(await saved(),before);assert.ok(await page.locator('#target-guide').isHidden());
  await page.locator('#hand .spell-card').click();await page.locator('[data-choose-target="target-0"]').click();const after=E.getHuman(await saved());assert.equal(after.board[0].attack,6);assert.equal(after.board[0].health,11);assert.equal(after.hand.length,0);assert.equal(after.gold,3);
  await page.locator('#board [data-uid="target-0"]').click();assert.match(await page.locator('#card-detail-content').innerText(),/Maré/);assert.match(await page.locator('#card-detail-content').innerText(),/Caranguejo/);await page.click('#close-card-detail');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await page.screenshot({path:path.join(out,'mare-'+viewport.width+'.png')});checks.push({viewport,fullBoard:true,cancelPreservesSave:true,spellStaysInHand:true,castAndReaction:true,buffSources:true});await context.close();
 }}finally{await browser.close();}
 assert.deepEqual(errors,[]);const report={sourceHashes:runtimeHashes(),engineSha256:sha('src/engine.js'),toolSha256:sha('balance/mares/verify.cjs'),checks,errors};fs.writeFileSync(path.join(root,'docs/reports/verificacao-mares.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({checks,errors}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
