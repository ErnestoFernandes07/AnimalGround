'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,publishFiles}=require('./project-files.cjs');
function check(){
 const map=JSON.parse(fs.readFileSync(path.join(root,'docs/indices.json'),'utf8')),files=publishFiles(),selected=new Set(files);
 assert.equal(map.schema,1);const indexes=new Set(map.entries.map(e=>e.path));assert.equal(indexes.size,map.entries.length,'Índice duplicado.');assert.ok(indexes.has('index.md'));
 for(const e of map.entries){
  assert.ok(/^(?:[a-z0-9/-]+\/)?index\.md$/.test(e.path),'Caminho de índice inválido.');assert.ok(selected.has(e.path),'Índice ausente do pacote: '+e.path);
  const text=fs.readFileSync(path.join(root,e.path),'utf8');assert.ok(text.startsWith('# ')&&text.length>150,'Índice sem orientação: '+e.path);
  if(e.parent){assert.ok(indexes.has(e.parent),'Pai não catalogado: '+e.path);const link=path.posix.relative(path.posix.dirname(e.parent),e.path);assert.ok(fs.readFileSync(path.join(root,e.parent),'utf8').includes(']('+link+')'),'Índice pai não aponta para '+e.path);}
 }
 for(const f of files.filter(f=>f==='index.md'||f.endsWith('/index.md')))assert.ok(indexes.has(f),'Índice não registrado no mapa: '+f);
 for(const c of map.covered)assert.ok(indexes.has(c.index),'Cobertura sem índice: '+c.prefix);
 const dirs=new Map();for(const f of files){const dir=path.posix.dirname(f);if(dir!=='.')dirs.set(dir,(dirs.get(dir)||0)+1);}
 for(const [dir,count]of dirs)if(count>=2&&!indexes.has(dir+'/index.md')&&!map.covered.some(c=>dir===c.prefix||dir.startsWith(c.prefix+'/')))assert.fail('Pasta relevante sem índice/cobertura: '+dir+'. Atualize docs/indices.json e o índice pai.');
 return {indexes:indexes.size,covered:map.covered.length};
}
module.exports={check};
if(require.main===module){try{console.log(JSON.stringify(check()));}catch(e){console.error(e.message);process.exitCode=1;}}
