'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const args=process.argv.slice(2),get=(key,d)=>{const i=args.indexOf('--'+key);return i<0?d:args[i+1];};
const {chromium}=require(get('playwright','playwright')),folder=path.resolve(get('report',path.join(__dirname,'resultados')));
const out=path.resolve(__dirname,'../outputs/interface/aprendizado');fs.mkdirSync(out,{recursive:true});
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(folder,file))).digest('hex');
async function main(){
  const executablePath=[chromium.executablePath(),...['ProgramFiles','ProgramFiles(x86)'].flatMap(k=>process.env[k]?[path.join(process.env[k],'Microsoft/Edge/Application/msedge.exe'),path.join(process.env[k],'Google/Chrome/Application/chrome.exe')]:[])].find(p=>fs.existsSync(p));
  const browser=await chromium.launch({headless:true,executablePath}),errors=[],checks=[];
  try{for(const viewport of [{width:1440,height:1080},{width:390,height:844}]){
    const page=await browser.newPage({viewport});page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.join(folder,'index.html')).href);
    assert.equal(await page.locator('#chart polyline').count(),2);
    await page.selectOption('#group','agents');assert.equal(await page.locator('#chart polyline').count(),4);
    for(const metric of ['winRate','top4Rate','meanPoints','meanRank']){await page.selectOption('#metric',metric);assert.equal(await page.locator('#chart polyline').count(),4);}
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<3),'Overflow');
    assert.equal(await page.getByRole('heading',{name:'O que há em cada rede'}).locator('..').locator('tbody tr').count(),4);
    await page.screenshot({path:path.join(out,'relatorio-'+viewport.width+'.png'),fullPage:true});
    await page.locator('#chart').screenshot({path:path.join(out,'grafico-'+viewport.width+'.png')});
    checks.push({viewport,metricSelectors:true,fourNetworks:true,noOverflow:true,charts:true});await page.close();
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(folder,'verificacao-ui.json'),JSON.stringify({htmlSha256:sha('index.html'),dataSha256:sha('dados.json'),checks,errors},null,2)+'\n');console.log(JSON.stringify({checks,errors}));
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
