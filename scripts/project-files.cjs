'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
function walk(relative){const abs=path.join(root,relative);if(!fs.existsSync(abs))return[];if(fs.statSync(abs).isFile())return[relative.replaceAll('\\','/')];return fs.readdirSync(abs).sort().flatMap(n=>walk(path.join(relative,n)));}
// Mesmo conjunto de exclusões locais do .gitignore, também no pacote sem Git instalado.
function isPublishable(file){
  const parts=file.replaceAll('\\','/').split('/'),name=parts.at(-1);
  return !/^(outputs|archive|dist)\/|^art\/(originals|legacy)\/|^(simulador|aprendizado)\/execucoes\//.test(file)
    &&!parts.some(p=>['.git','.local','.codex','.agents','.aws','.ssh','.vscode','.idea','node_modules','__pycache__','.venv','venv','.cache','.pytest_cache','coverage','playwright-report','test-results'].includes(p))
    &&!/^\.env(?:\.|$)/.test(name)&&!['.DS_Store','Thumbs.db'].includes(name)&&! /\.(pyc|tmp|log|pem|key|pfx|pid|bak)$/.test(name);
}
function publishFiles(){return [...['.gitattributes','.gitignore','AGENTS.md','COMECE_AQUI.md','README.md','index.md','index.html','JOGAR.cmd','SERVIDOR.cmd','package.json'],...['src','assets','server','balance','docs','scripts','tests'].flatMap(walk),...walk('simulador').filter(p=>!p.startsWith('simulador/execucoes/')),...walk('aprendizado').filter(p=>!p.startsWith('aprendizado/execucoes/')),...walk('art').filter(p=>!/^art\/(originals|legacy)\//.test(p))].filter(isPublishable).sort();}
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const hashes=files=>Object.fromEntries(files.map(p=>[p,sha(p)]));
// Índices Markdown documentam o runtime, mas não são executados pelo jogo.
const runtimeHashes=()=>hashes(['index.html',...walk('src'),...walk('assets')].filter(p=>!p.endsWith('.md')));
module.exports={root,walk,isPublishable,publishFiles,sha,hashes,runtimeHashes};
