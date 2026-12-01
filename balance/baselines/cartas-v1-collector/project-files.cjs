'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
function walk(relative){const abs=path.join(root,relative);if(!fs.existsSync(abs))return[];if(fs.statSync(abs).isFile())return[relative.replaceAll('\\','/')];return fs.readdirSync(abs).sort().flatMap(n=>walk(path.join(relative,n)));}
function publishFiles(){return [...['.gitattributes','.gitignore','AGENTS.md','COMECE_AQUI.md','README.md','index.md','index.html','JOGAR.cmd','package.json'],...['src','assets','balance','docs','scripts','tests'].flatMap(walk),...walk('simulador').filter(p=>!p.startsWith('simulador/execucoes/')),...walk('aprendizado').filter(p=>!p.startsWith('aprendizado/execucoes/')),...walk('art').filter(p=>!/^art\/(originals|legacy)\//.test(p))].filter(p=>!p.includes('__pycache__')&&!p.endsWith('.pyc')).sort();}
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const hashes=files=>Object.fromEntries(files.map(p=>[p,sha(p)]));
const runtimeHashes=()=>hashes(['index.html',...walk('src'),...walk('assets')]);
module.exports={root,walk,publishFiles,sha,hashes,runtimeHashes};
