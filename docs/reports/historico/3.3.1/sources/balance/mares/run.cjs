'use strict';
// Every lobby is archived by the GUI collector, including all recruitment operations.
const path=require('node:path'),{Jobs}=require('../../simulador/app/jobs.cjs');
const args=process.argv.slice(2),arg=(k,d)=>args.includes(k)?Number(args[args.indexOf(k)+1]):d;
const version=require('../../package.json').version;
const jobs=new Jobs(),manifest=jobs.create({name:'Douradas + Marés '+version+' · referência inicial',games:arg('--games',64),seed:arg('--seed',15300001),workers:arg('--workers',2),rules:'current',bots:Array(8).fill('adaptativo-mares'),difficulty:'normal',board:7,rotation:true});
console.log('Execução integral: '+manifest.id);
const timer=setInterval(()=>{const m=jobs.get(manifest.id);console.log(m.status+': '+m.matches.length+'/'+m.config.games);if(!jobs.active){clearInterval(timer);if(m.status!=='complete'){console.error(m.message);process.exitCode=1;}else console.log('Relatório: node balance/mares/report.cjs '+path.relative(process.cwd(),path.join(jobs.base,m.id)));}},10000);
