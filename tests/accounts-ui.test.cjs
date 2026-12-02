'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
async function fixture(fetch,protocol='http:'){
 const nodes=new Map(),timers=new Map();let serial=0;
 const get=id=>{if(!nodes.has(id))nodes.set(id,{id,dataset:{},listeners:{},value:'',setAttribute(){},replaceChildren(){},appendChild(){},addEventListener(t,f){this.listeners[t]=f;},reportValidity:()=>true});return nodes.get(id);};
 const window={FaunaEngine:{COMPOSITION_CATALOG:[]}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../src/accounts-ui.js'),'utf8'),{window,document:{getElementById:get,createElement:()=>({})},location:{protocol},fetch,AbortController,TypeError,setTimeout:f=>{timers.set(++serial,f);return serial;},clearTimeout:id=>timers.delete(id)});
 const api=window.FaunaAccounts.create();const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};await flush();
 return {api,get,timers,flush};
}
const response=(data,status=200,type='application/json')=>({ok:status===200,status,headers:{get:()=>type},json:async()=>data});
test('missing accounts API explains restart instead of exposing a JSON parse error',async()=>{
 const f=await fixture(async()=>response(null,404,'text/plain'));
 assert.match(f.get('account-status').textContent,/servidor antigo/);assert.match(f.get('account-status').textContent,/SERVIDOR.cmd/);assert.equal(f.get('new-game-btn').disabled,false);assert.equal(f.timers.size,0);
});
test('registration sends password 123 unchanged and displays the resulting profile',async()=>{
 let sent;const f=await fixture(async(url,options)=>{if(url.endsWith('/register')){sent=JSON.parse(options.body);return response({ok:true,profile:{username:sent.username,stats:{games:0,wins:0,top4:0},recent:[]}});}return response({ok:true,profile:null});});
 f.get('account-username').value='Teste';f.get('account-password').value='123';f.get('account-register').listeners.click();await f.flush();
 assert.deepEqual(sent,{username:'Teste',password:'123'});assert.equal(f.get('account-profile').hidden,false);assert.equal(f.get('account-name').textContent,'Teste');assert.equal(f.get('account-password').value,'');
});
test('offline accounts show server instructions without making requests',async()=>{
 const f=await fixture(()=>{throw Error('Unexpected request');},'file:');assert.equal(f.get('account-offline').hidden,false);assert.equal(f.get('account-form').hidden,true);
});
test('network errors and timeouts unlock the form and preserve entered credentials',async()=>{
 const offline=await fixture(async()=>{throw new TypeError('Failed to fetch');});assert.match(offline.get('account-status').textContent,/conectar ao servidor/);assert.equal(offline.get('account-register').disabled,false);
 const f=await fixture((url,{signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Object.assign(Error('timeout'),{name:'AbortError'})))));
 f.get('account-password').value='123';[...f.timers.values()][0]();await f.flush();assert.match(f.get('account-status').textContent,/demorou/);assert.equal(f.get('account-password').value,'123');assert.equal(f.get('new-game-btn').disabled,false);
});
