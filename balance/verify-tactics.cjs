'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const E=require('../src/engine.js'),{root,sha,runtimeHashes}=require('../scripts/project-files.cjs');
const i=process.argv.indexOf('--playwright'),{chromium}=require(i<0?'playwright':process.argv[i+1]);
const out=path.join(root,'outputs/tatica-290/interface');fs.mkdirSync(out,{recursive:true});
const errors=[],checks=[],views=[{width:1440,height:980},{width:390,height:844},{width:360,height:640},{width:844,height:390}];
const unit=(id,uid=id)=>E.createUnit(id,uid);
function recruitment(){
 const s=E.createGame({seed:92}),p=E.getHuman(s),q=E.getOpponent(s);s.round=8;s.botView.round=8;p.gold=14;
 p.board=[unit('cao'),unit('lobo-alfa'),unit('formiga')];p.hand=[unit('husky')];
 s.botView.players.find(p=>p.id===q.id).board=[unit('louva-deus','seen-poison'),unit('dente-sabre','seen-sweep')];q.board=[unit('cao','secret')];return s;
}
function replay(){
 const s=E.createGame({seed:92}),p=E.getHuman(s),q=E.getOpponent(s);
 p.board=[{...unit('cao','ours'),attack:1,health:80}];q.board=[{...unit('cao','theirs'),attack:1,health:80}];
 s.combat={...E.simulateCombat(p,q,17),opponentId:q.id};s.phase='combat';return s;
}
async function load(browser,state,viewport){
 assert.ok(E.validateState(state).ok);const context=await browser.newContext({viewport,hasTouch:viewport.width<600,isMobile:viewport.width<600,reducedMotion:'no-preference'});
 await context.addInitScript(s=>localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(s)),state);
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.click('#continue-btn');return {context,page};
}
async function run(){
 const candidates=[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].flatMap(k=>process.env[k]?[path.join(process.env[k],'Microsoft/Edge/Application/msedge.exe')]:[])];
 const browser=await chromium.launch({headless:true,executablePath:candidates.find(p=>fs.existsSync(p))});let current;
 try{
  for(const viewport of views){
   const {context,page}=await load(browser,recruitment(),viewport);current=page;
   await page.locator('#phase-transition').waitFor({state:'hidden'});
   await page.click('#collection-btn');
   for(let tier=1;tier<=6;tier++){await page.selectOption('#dictionary-tier',String(tier));assert.equal(await page.locator('#dictionary-content [data-card-id]').count(),E.CARDS.filter(c=>!c.token&&c.tier===tier).length);}
   await page.click('[data-filter="canideos"]');assert.equal(await page.locator('#dictionary-content [data-card-id]').count(),E.CARDS.filter(c=>!c.token&&c.tier===6&&E.hasFamily(c.id,'canideos')).length);
   await page.selectOption('#dictionary-tier','0');
   assert.equal(await page.locator('.strategy-plans').count(),0);await page.click('#dictionary-compositions-tab');assert.equal(await page.locator('.composition-plan').count(),14);
   assert.equal(await page.locator('#dictionary-tier').isVisible(),false);assert.equal(await page.locator('#dictionary-filters').isVisible(),false);
   for(const plan of await page.locator('.composition-plan').all()){assert.ok(await plan.locator('.composition-list').first().locator('button').count()<=3);assert.equal(await plan.locator('h4').allTextContents().then(a=>a.join('|')),'Cartas obrigatórias|Cartas suplementares');}
   assert.ok(await page.locator('.composition-card img').first().evaluate(img=>img.complete&&img.naturalWidth>0));
   await page.screenshot({path:path.join(out,'composicoes-'+viewport.width+'.png')});await page.locator('.composition-card').first().click();await page.locator('#card-detail').waitFor({state:'visible'});await page.keyboard.press('Escape');
   await page.click('#dictionary-cards-tab');assert.equal(await page.locator('.composition-plan').count(),0);await page.click('#close-dictionary');await page.click('#next-opponent');
   assert.equal(await page.locator('#scout-board [data-card-id]').count(),2);assert.equal(await page.locator('#scout-board [data-uid="secret"]').count(),0);
   for(const t of ['Peçonha','Escudo','Varredura'])assert.ok((await page.locator('#scout-threats').innerText()).includes(t));
   assert.equal(await page.locator('#gold-value').textContent(),'14');
   await page.screenshot({path:path.join(out,'espiar-'+viewport.width+'.png')});
   await page.locator('#board [data-uid="cao"]').focus();await page.keyboard.press('Space');await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');
   let saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1')));assert.equal(saved.players[0].board[0].cardId,'lobo-alfa');assert.equal(await page.locator('#scout-zone').isVisible(),true);
   await page.locator('#board [data-uid="cao"]').scrollIntoViewIfNeeded();await page.locator('#hand [data-uid="husky"]').scrollIntoViewIfNeeded();
   const source=await page.locator('#hand [data-uid="husky"]').boundingBox(),target=await page.locator('#board [data-uid="cao"]').boundingBox();
   const start={x:source.x+source.width/2,y:source.y+source.height/2},end={x:target.x+12,y:target.y+target.height/2};
   const before=await page.evaluate(()=>localStorage.getItem('reinos-da-fauna-save-v1'));let touch;
   if(viewport.width<600){
    touch=await context.newCDPSession(page);await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});await page.waitForTimeout(260);await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[end]});
   }else{await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(end.x,end.y,{steps:10});}
   await page.locator('#position-preview').waitFor({state:'visible'});assert.ok(await page.locator('#board .position-badge').count());assert.ok((await page.locator('#board .position-badge').allTextContents()).some(t=>t.includes('Ao jogar: +1/+1')));
   await page.screenshot({path:path.join(out,'previa-'+viewport.width+'.png')});
   await page.keyboard.press('Escape');if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await page.mouse.up();
   assert.equal(await page.locator('#position-preview').isVisible(),false);assert.equal(await page.locator('.position-badge').count(),0);assert.equal(await page.evaluate(()=>localStorage.getItem('reinos-da-fauna-save-v1')),before);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));await context.close();
   const combat=await load(browser,replay(),viewport);current=combat.page;const fight=combat.page;
   await fight.click('#pause-btn');await fight.locator('#phase-transition').waitFor({state:'hidden'});
   const times=[];let attacks=0;
   for(const rate of [1,2,4]){
    await fight.selectOption('#combat-speed',String(rate));const at=Date.now();await fight.click('#step-btn');
    await fight.waitForFunction(()=>!document.getElementById('step-btn').disabled);times.push(Date.now()-at);attacks++;
    assert.equal(await fight.locator('#board [data-uid="ours"]').getAttribute('data-current-health'),String(80-attacks));
    await fight.waitForTimeout(240);assert.equal(await fight.locator('#board [data-uid="ours"]').getAttribute('data-current-health'),String(80-attacks));
   }
   for(const id of ['pause-btn','step-btn','skip-btn','combat-speed'])assert.ok(await fight.locator('#'+id).evaluate(el=>{const r=el.getBoundingClientRect();return r.width>20&&r.height>=30&&r.x>=0&&r.right<=innerWidth&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button,select')===el;}),id+' is not accessible');
   assert.ok(times[2]<times[0],'4× should finish one attack sooner than 1×');
   await fight.screenshot({path:path.join(out,'replay-'+viewport.width+'.png')});
   await fight.click('#table-stats > summary');await fight.waitForFunction(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-prefs-v1')).tableStatsOpen===true);
   await fight.click('#skip-btn');await fight.locator('#combat-report').waitFor({state:'visible'});assert.equal(await fight.locator('#combat-report .recap-side').count(),2);
   assert.ok((await fight.locator('#combat-report').textContent()).includes('80 dano efetivo'));await fight.screenshot({path:path.join(out,'resumo-'+viewport.width+'.png')});
   await fight.waitForFunction(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-save-v1')).phase==='recruit');
   assert.equal(await fight.locator('#table-stats').isVisible(),true);assert.equal(await fight.locator('#table-recap').isVisible(),true);
   assert.equal(await fight.locator('#table-recap .mini-side').count(),2);assert.equal(await fight.locator('#table-recap').isVisible(),true);
   const rect=await fight.locator('.table-stats-content').boundingBox();assert.ok(rect.x>=0&&rect.x+rect.width<=viewport.width&&rect.y>=0&&rect.y+rect.height<=viewport.height);assert.ok(rect.width<=290&&rect.height<=230);
   await fight.screenshot({path:path.join(out,'estatisticas-'+viewport.width+'.png')});await fight.click('#table-stats > summary');assert.equal(await fight.locator('#table-recap').isVisible(),false);await fight.waitForFunction(()=>JSON.parse(localStorage.getItem('reinos-da-fauna-prefs-v1')).tableStatsOpen===false);
   await fight.click('#menu-btn');await fight.click('#info-dialog [data-action="recap"]');assert.ok((await fight.locator('#info-content').textContent()).includes('Vida retirada')||(await fight.locator('#info-content').textContent()).includes('vida retirada'));assert.equal(await fight.locator('#info-content .recap-side').count(),2);
   assert.ok(await fight.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   checks.push({viewport,dictionaryTiers:true,tableStatsToggle:true,statsStayOpenAcrossPhases:true,compactStats:true,compositionTab:true,knownBoardOnly:true,threats:true,reorderWhileScouting:true,preview:viewport.width<600?'toque CDP':'mouse',cancelPreservesState:true,stepPerAttack:true,speeds:[1,2,4],stepMilliseconds:times,recap:true,reopenRecap:true,goldAboveBudget:true});
   await combat.context.close();
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(root,'docs/reports/verificacao-tatica.json'),JSON.stringify({date:'2026-12-02',sourceHashes:runtimeHashes(),serverHashes:Object.fromEntries(['server/index.cjs','server/rooms.cjs'].map(f=>[f,sha(f)])),toolSha256:sha('balance/verify-tactics.cjs'),checks,errors},null,2)+'\n');console.log(JSON.stringify({checks,errors}));
 }catch(error){if(current&&!current.isClosed())await current.screenshot({path:path.join(out,'falha.png')});console.error(errors);throw error;}finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
