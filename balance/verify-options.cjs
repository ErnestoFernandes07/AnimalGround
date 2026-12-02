'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const E=require('../src/engine.js'),{createServer}=require('../server/index.cjs'),{root,runtimeHashes,sha}=require('../scripts/project-files.cjs');
const arg=process.argv.indexOf('--playwright'),{chromium}=require(arg<0?'playwright':process.argv[arg+1]);
const out=path.join(root,'outputs/regras-280/interface');fs.mkdirSync(out,{recursive:true});
const checks=[],errors=[];let debugPages=[];
const candidates=[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].flatMap(k=>process.env[k]?[path.join(process.env[k],'Microsoft/Edge/Application/msedge.exe'),path.join(process.env[k],'Google/Chrome/Application/chrome.exe')]:[])];
async function run(){
 const browser=await chromium.launch({headless:true,executablePath:candidates.find(p=>fs.existsSync(p))});const app=createServer({seed:()=>1725});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+app.server.address().port;
 try{
  for(const viewport of [{width:1440,height:980},{width:390,height:844},{width:360,height:640},{width:844,height:390}]){
   const context=await browser.newContext({viewport,reducedMotion:'no-preference',hasTouch:viewport.width<600});
   const state=E.createGame({seed:81,rules:{maxBoard:10}}),p=E.getHuman(state);state.round=12;p.level=6;
   p.board=['fenrir','leoa','leviata','garca','mariposa','dragon-ancestral','roc','panda','sagui','tatu'].map((id,i)=>E.createUnit(id,'preview-'+i));p.hand=[E.createUnit('fenrir','hand')];
   await context.addInitScript(s=>localStorage.setItem('reinos-da-fauna-save-v1',JSON.stringify(s)),state);
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(root,'index.html')).href);await page.click('#continue-btn');
   assert.equal(await page.locator('#board-count').textContent(),'10/10');
   const geometry=await page.locator('#board .animal-card').evaluateAll(cards=>cards.map(c=>{const img=c.querySelector('.card-art').getBoundingClientRect(),ability=c.querySelector('.card-ability').getBoundingClientRect();return {image:img.height,ability:ability.height,clamp:getComputedStyle(c.querySelector('.card-ability')).webkitLineClamp};}));
   assert.ok(Math.max(...geometry.map(g=>g.image))-Math.min(...geometry.map(g=>g.image))<1,'portrait height depends on text');assert.ok(geometry.every(g=>g.image>=35));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await page.locator('#board .animal-card').first().click();assert.ok(await page.locator('#card-detail').isVisible());assert.equal(await page.locator('#card-detail .tooltip-text').textContent(),E.getCard('fenrir').text);await page.click('#close-card-detail');
   await page.screenshot({path:path.join(out,'cartas-'+viewport.width+'.png')});
   await page.click('#end-turn-btn');await page.locator('#pause-btn').waitFor({state:'visible'});await page.click('#pause-btn');await page.locator('#phase-transition').waitFor({state:'hidden'});
   await page.waitForFunction(()=>document.getElementById('estimate-samples').textContent==='256 lutas');
   const combatArt=await page.locator('#board .card-art').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));assert.ok(combatArt.every(h=>h>=35));
   await page.click('#table-stats > summary');
   const fits=await page.locator('#combat-odds').evaluate(el=>[...el.querySelectorAll('span')].every(c=>c.getBoundingClientRect().right<=el.getBoundingClientRect().right+2));assert.ok(fits,'odds overflow');
   await page.screenshot({path:path.join(out,'combate-'+viewport.width+'.png')});
   checks.push({viewport,capacity:10,uniformPortraits:true,minimumPortrait:Math.min(...geometry.map(g=>g.image)),minimumCombatPortrait:Math.min(...combatArt),fullTextOnClick:true,oddsFit:true});await context.close();
  }
  const contexts=await Promise.all([browser.newContext({viewport:{width:1440,height:980}}),browser.newContext({viewport:{width:390,height:844},hasTouch:true})]);
  const pages=await Promise.all(contexts.map(c=>c.newPage()));for(const p of pages)p.on('pageerror',e=>errors.push(e.message));
  await Promise.all(pages.map(p=>p.goto(url)));const [host,guest]=pages;debugPages=pages;
  await host.click('#online-btn');await host.fill('#online-name','Ana');await host.fill('#new-room-name','Mesa de teste');await host.selectOption('#online-max-board','10');await host.click('#create-room-btn');await host.locator('#start-online-btn').waitFor({state:'visible'});
  await guest.click('#online-btn');await guest.fill('#online-name','Beto');await guest.fill('#room-search','teste');await guest.locator('[data-join-room]').click();await guest.locator('#waiting-host').waitFor({state:'visible'});
  assert.equal(await host.locator('#room-roster .human-seat').count(),2);assert.equal(await host.locator('#room-roster .bot-seat').count(),6);await host.screenshot({path:path.join(out,'sala.png')});
  await host.click('#start-online-btn');await Promise.all(pages.map(p=>p.locator('#end-turn-btn').waitFor({state:'visible'})));await guest.waitForFunction(()=>!document.getElementById('welcome-dialog').open);
  assert.equal(await host.locator('.standing.human-player').count(),2);assert.equal(await guest.locator('.standing:not(.human-player)').count(),6);
  // Server-created pending choice proves that only the acting human sees its modal.
  const room=[...app.rooms.rooms.values()][0],player=room.state.players[0];player.hand=[E.createUnit('coruja','qa-owl')];app.rooms.changed(room);
  const source=await host.locator('#hand [data-uid="qa-owl"]').boundingBox(),target=await host.locator('#board').boundingBox();
  await host.mouse.move(source.x+source.width/2,source.y+source.height/2);await host.mouse.down();await host.mouse.move(target.x+target.width/2,target.y+target.height/2,{steps:12});await host.mouse.up();
  await host.locator('#discover-dialog').waitFor({state:'visible'});assert.equal(await guest.locator('#discover-dialog').isVisible(),false);await host.locator('[data-discover]').first().click();
  await host.click('#end-turn-btn');await host.waitForFunction(()=>document.getElementById('end-turn-btn').textContent.includes('Pronto'));await guest.click('#end-turn-btn');
  await host.locator('#pause-btn').waitFor({state:'visible'});await host.click('#pause-btn');await guest.locator('#pause-btn').waitFor({state:'visible'});await guest.click('#pause-btn');
  await host.waitForFunction(()=>document.getElementById('estimate-samples').textContent==='256 lutas');await guest.waitForFunction(()=>document.getElementById('estimate-samples').textContent==='256 lutas');
  assert.equal(await host.locator('#combat-odds span').count(),3);assert.ok(await guest.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await host.locator('#phase-transition').waitFor({state:'hidden'});await guest.locator('#phase-transition').waitFor({state:'hidden'});
  await host.screenshot({path:path.join(out,'online-combate-desktop.png')});await guest.screenshot({path:path.join(out,'online-combate-celular.png')});
  await host.click('#skip-btn');await guest.click('#skip-btn');await Promise.all(pages.map(p=>p.waitForFunction(()=>document.getElementById('round-title').textContent==='Rodada 2')));
  await guest.reload();await guest.waitForFunction(()=>!document.getElementById('welcome-dialog').open&&document.getElementById('round-title').textContent==='Rodada 2');assert.equal(await guest.locator('.standing.human-player').count(),2);
  checks.push({online:true,people:2,bots:6,privateDiscovery:true,roomSearch:true,readySync:true,reconnect:true,predictions:256});
  for(const context of contexts)await context.close();assert.deepEqual(errors,[]);
  const report={date:'2026-12-02',sourceHashes:runtimeHashes(),serverHashes:Object.fromEntries(['server/index.cjs','server/rooms.cjs'].map(f=>[f,sha(f)])),checks,errors};fs.writeFileSync(path.join(root,'docs/reports/verificacao-opcoes-online.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({checks,errors}));
 }catch(error){console.error('PAGE ERRORS',errors);console.error('ROOMS',[...app.rooms.rooms.values()].map(r=>({phase:r.state?.phase,ready:[...r.ready],seats:r.seats.map(s=>({id:s.id,connected:s.connected})),discoveries:r.state?.players.map(p=>({id:p.id,pending:p.externalRecruit?.pendingRewards}))})));for(const [i,p]of debugPages.entries()){try{await p.screenshot({path:path.join(out,'failure-'+i+'.png')});console.error(await p.evaluate(()=>({body:document.body.className,modals:[...document.querySelectorAll('dialog[open]')].map(e=>e.id),button:document.querySelector('#end-turn-btn').outerHTML,status:document.querySelector('#toast').textContent})));}catch{}}throw error;}finally{app.close();app.server.closeAllConnections();await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
