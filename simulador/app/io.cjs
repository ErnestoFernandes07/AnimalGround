'use strict';
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto');
const clone=x=>JSON.parse(JSON.stringify(x)),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function atomic(file,value){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(value,null,2)+'\n');fs.renameSync(tmp,file);}
function writer(file){const fd=fs.openSync(file,'wx'),digest=crypto.createHash('sha256');let buffer='',seq=0,closed=false;function flush(){if(buffer){const data=z.gzipSync(buffer);fs.writeSync(fd,data);digest.update(data);buffer='';}}return {emit(event){if(closed)throw Error('Registro encerrado');buffer+=JSON.stringify({seq:seq++,...event})+'\n';if(buffer.length>=65536)flush();},flush,close(){if(closed)throw Error('Registro encerrado');flush();fs.fsyncSync(fd);fs.closeSync(fd);closed=true;return {sha256:digest.digest('hex'),records:seq};}};}
function readEvents(file){return z.gunzipSync(fs.readFileSync(file)).toString('utf8').trim().split('\n').filter(Boolean).map(JSON.parse);}
function cell(x){let s=typeof x==='object'&&x!==null?JSON.stringify(x):String(x??'');if(typeof x==='string')s=s.replace(/^[=+@\-\t\r]/,"'$&");return '"'+s.replaceAll('"','""')+'"';}
function csv(file,columns,rows){fs.writeFileSync(file,'\uFEFF'+columns.map(cell).join(';')+'\r\n'+rows.map(r=>columns.map(k=>cell(r[k])).join(';')).join('\r\n')+'\r\n');}
module.exports={clone,hash,atomic,writer,readEvents,csv};
