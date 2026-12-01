'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{root,sha}=require('../scripts/project-files.cjs');
const args=process.argv.slice(2),i=args.indexOf('--playwright'),{chromium}=require(i>=0?args[i+1]:'playwright');
const report=require('./resultados/dados.json'),out=path.join(root,'outputs/interface/simulador-ui');fs.mkdirSync(out,{recursive:true});
async function run(){
  const executablePath=[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].flatMap(k=>process.env[k]?[path.join(process.env[k],'Microsoft/Edge/Application/msedge.exe'),path.join(process.env[k],'Google/Chrome/Application/chrome.exe')]:[])].find(p=>fs.existsSync(p));
  const browser=await chromium.launch({headless:true,executablePath}),checks=[],errors=[];
  try{for(const viewport of [{width:1440,height:980},{width:390,height:844}]){
    const page=await browser.newPage({viewport});page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(__dirname,'resultados/index.html')).href);
    assert.equal(await page.locator('#game option').count(),report.games.length);assert.equal(await page.locator('#cards tr').count(),84);
    const family=report.stats.dominance.find(d=>d.wins).family;await page.selectOption('#family',family);assert.equal(await page.locator('#game option').count(),report.games.filter(g=>g.champion.dominant===family).length);await page.selectOption('#sort','total');
    const expected=report.games.filter(g=>g.champion.dominant===family).sort((a,b)=>b.champion.total-a.champion.total)[0];assert.equal(Number(await page.locator('#game').inputValue()),expected.seed);
    assert.equal(await page.locator('#champion>.board .card').count(),expected.champion.board.length);
    await page.locator('img').evaluateAll(nodes=>nodes.forEach(n=>n.loading='eager'));await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<3));
    await page.screenshot({path:path.join(out,'relatorio-'+viewport.width+'.png')});await page.locator('#champion').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,'campeao-'+viewport.width+'.png')});
    await page.fill('#card-search','Elefante');assert.equal(await page.locator('#cards tr').count(),1);
    checks.push({viewport,championFilter:true,boardStats:true,images:true,noOverflow:true});await page.close();
  }assert.deepEqual(errors,[]);fs.writeFileSync(path.join(__dirname,'resultados/verificacao-ui.json'),JSON.stringify({htmlSha256:sha('simulador/resultados/index.html'),dataSha256:sha('simulador/resultados/dados.json'),checks,errors},null,2)+'\n');console.log(JSON.stringify({checks,errors}));}finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
