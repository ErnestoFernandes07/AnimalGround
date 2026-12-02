'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {hash,atomic}=require('../../simulador/app/io.cjs');
const root=path.resolve(__dirname,'../..');
async function verify(modulePath){
 const {chromium}=require(modulePath||'playwright');
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const directory=path.join(root,'outputs/composition-lab-qa');fs.mkdirSync(directory,{recursive:true});
 const errors=[],checks=[];
 try{
  for(const width of [1440,390,320]){
   const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1});
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await page.goto(pathToFileURL(path.join(root,'docs/reports/laboratorio-composicoes.html')).href);
   await page.locator('#comparison tr').nth(3).waitFor();
   assert.equal(await page.locator('#comparison tr').count(),4);
   for(const scenario of ['direto','procura1','procura2']){
    await page.locator('[data-scenario="'+scenario+'"]').click();
    assert.equal(await page.evaluate(()=>window.LAB.getState().scenarioId),scenario);
    const expectedN=await page.evaluate(()=>window.LAB.data.scenarios.find(s=>s.id===window.LAB.getState().scenarioId).summaries[0].n);
    assert.ok((await page.locator('#comparison').innerText()).includes('/'+expectedN));
   }
   await page.locator('[data-comp="mortes"]').click();
   assert.ok((await page.locator('#detail-title').innerText()).includes('Mortes mistas'));
   await page.locator('#match-round').selectOption('16');
   await page.locator('#matrix [data-a="mares"][data-b="matilha"]').click();
   assert.ok((await page.locator('#matrix-detail').innerText()).includes('vitórias'));
   await page.locator('#board-round').fill('16');
   assert.ok((await page.locator('#board-summary').innerText()).includes('Taverna 6'));
   await page.locator('#formation img').first().scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>Array.from(document.querySelectorAll('#formation img')).every(i=>i.complete&&i.naturalWidth>0));
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
   assert.equal(overflow,false,'Overflow em '+width);
   const expected=await page.evaluate(()=>window.LAB.data.scenarios.find(s=>s.id==='procura2').summaries.find(r=>r.id==='mortes').projected.coreNet);
   assert.ok((await page.locator('#comparison tr.selected').innerText()).includes(String(expected)));
   await page.locator('[data-scenario="direto"]').click();
   await page.locator('[data-comp="mares"]').click();
   await page.locator('#match-round').selectOption('9');
   await page.locator('#board-round').fill('9');
   await page.waitForFunction(()=>Array.from(document.querySelectorAll('#formation img')).every(i=>i.complete&&i.naturalWidth>0));
   await page.evaluate(()=>scrollTo(0,0));
   await page.screenshot({path:path.join(directory,'dashboard-'+width+'.png'),fullPage:true});
   checks.push({width,rows:4,scenarios:3,matrix:true,formation:true,images:true,overflow});
   await page.close();
  }
 }finally{await browser.close();}
 assert.deepEqual(errors,[]);
 const files=['docs/reports/laboratorio-composicoes.html','docs/reports/laboratorio-composicoes.json','balance/laboratorio/verify.cjs'];
 const report={schema:1,date:'2026-12-02',checks,errors,sources:Object.fromEntries(files.map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]))};
 atomic(path.join(root,'docs/reports/laboratorio-composicoes-qa.json'),report);
 console.log(JSON.stringify(report,null,2));return report;
}
if(require.main===module)verify(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={verify};
