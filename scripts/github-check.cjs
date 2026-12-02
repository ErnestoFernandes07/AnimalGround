'use strict';
const fs=require('node:fs'),{spawnSync}=require('node:child_process'),assert=require('node:assert/strict');
const {root,publishFiles,isPublishable}=require('./project-files.cjs');
function git(args,input){const r=spawnSync('git',args,{cwd:root,input,encoding:'utf8',maxBuffer:8*1024*1024});if(r.status!==0)throw Error(r.stderr||'Git indisponível');return r.stdout;}
const selected=[...new Set(git(['ls-files','--cached','--others','--exclude-standard','-z']).split('\0').filter(Boolean))].sort();
const packaged=publishFiles();
assert.deepEqual(selected,packaged,'Git e pacote divergem. Revise os caminhos extras/ausentes antes de enviar.');
const excluded=['.local/accounts.json','art/originals/a.png','art/legacy/a.svg','outputs/a.txt','archive/a.txt','dist/github/index.html','simulador/execucoes/a.json','aprendizado/execucoes/a.json','server/.env.local','server/node_modules/a.js','docs/private.key','.codex/settings.json','.aws/credentials','scripts/__pycache__/a.pyc','server/a.log'];
const ignored=git(['check-ignore','--no-index','--stdin'],excluded.join('\n')+'\n').trim().split(/\r?\n/);
assert.deepEqual(ignored,excluded,'Exclusões esperadas não reconhecidas pelo Git');
assert.ok(excluded.every(f=>!isPublishable(f)),'O pacote inclui um arquivo reservado ao ambiente local');
let bytes=0,largest={file:'',bytes:0};
for(const file of packaged){const size=fs.statSync(file).size;assert.ok(size<25*1024*1024,'Arquivo acima de 25 MiB: '+file);bytes+=size;if(size>largest.bytes)largest={file,bytes:size};}
console.log(JSON.stringify({files:packaged.length,MiB:+(bytes/1024/1024).toFixed(2),largest,gitMatchesPackage:true,exclusionChecks:excluded.length},null,2));
