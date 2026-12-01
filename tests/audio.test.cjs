'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const A=require('../src/audio.js'),E=require('../src/engine.js');
const digest=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer)).digest('hex');

test('all 90 cards have distinct, deterministic, short entry sounds and golden variants',()=>{
  const signatures=new Set();
  for(const card of E.CARDS){
    const samples=A.synthesize('play',card),signature=digest(samples);signatures.add(signature);
    assert.equal(digest(A.synthesize('play',card)),signature,card.id);
    assert.notEqual(digest(A.synthesize('play',{...card,golden:true})),signature,card.id);
    assert.ok(samples.length>=.15*44100&&samples.length<.75*44100,card.id);
    let energy=0;for(const sample of samples){assert.ok(Number.isFinite(sample)&&Math.abs(sample)<.7);energy+=sample*sample;}
    assert.ok(energy/samples.length>.0001,card.id);assert.equal(samples[0],0);assert.equal(samples.at(-1),0);
  }
  assert.equal(signatures.size,E.CARDS.length);
});

test('economy cues differ, stay bounded and preserve duration at 48 kHz',()=>{
  const types=['buy','sell','refresh','freeze','unfreeze','upgrade','discover','preview','attack'];
  assert.equal(new Set(types.map(t=>digest(A.synthesize(t)))).size,types.length);
  for(const type of types){
    const a=A.synthesize(type,{},48000),b=A.synthesize(type);
    assert.ok(Math.abs(a.length/48000-b.length/44100)<.0001);
    assert.ok(a.length<48000&&a.some(n=>Math.abs(n)>.1));
    assert.ok(a.every(n=>Number.isFinite(n)&&Math.abs(n)<.7));
  }
  assert.equal(A.synthesize('unknown').length,0);
});

function device(state='running'){
  const sources=[],param=()=>({value:0,setTargetAtTime(v){this.value=v;}}),node=()=>({connect(){},disconnect(){this.disconnected=true;}});
  const context={state,sampleRate:44100,currentTime:0,destination:{},resume(){this.state='running';return Promise.resolve();},
    createGain(){return {...node(),gain:param()};},createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()};},
    createBuffer(channels,length){const data=new Float32Array(length);return {getChannelData:()=>data};},
    createBufferSource(){const source={...node(),start(){this.started=true;},stop(){this.stopped=true;}};sources.push(source);return source;}};
  return {context,sources};
}

test('audio initializes only on demand and mute or zero volume stops current voices',()=>{
  const d=device();let created=0;const audio=A.create({enabled:false,createContext:()=>{created++;return d.context;}});
  assert.equal(created,0);assert.equal(audio.play('buy'),false);assert.equal(created,0);
  audio.setEnabled(true);assert.equal(audio.play('buy'),true);assert.equal(created,1);
  audio.setEnabled(false);assert.ok(d.sources.every(s=>s.stopped&&s.disconnected));assert.equal(audio.play('sell'),false);
  audio.setEnabled(true);audio.play('sell');audio.setVolume(0);assert.ok(d.sources.every(s=>s.stopped));assert.equal(audio.play('buy'),false);
  assert.equal(audio.setVolume(2),1);assert.equal(audio.setVolume(-2),0);assert.equal(audio.setVolume(NaN),0);
});

test('rapid effects have bounded polyphony, attack throttling and explicit cancellation',()=>{
  const d=device(),audio=A.create({createContext:()=>d.context});
  for(let i=0;i<20;i++)assert.equal(audio.play('freeze'),true);
  assert.equal(d.sources.filter(s=>!s.stopped).length,6);
  assert.equal(audio.play('attack'),true);assert.equal(audio.play('attack'),false);
  d.context.currentTime+=.1;assert.equal(audio.play('attack'),true);
  audio.stop();assert.ok(d.sources.every(s=>s.stopped&&s.disconnected));
});

test('unavailable or rejected audio never breaks gameplay or queues delayed sounds',async()=>{
  assert.equal(A.create({createContext:()=>null}).play('buy'),false);
  assert.equal(A.create({createContext:()=>{throw Error('unsupported');}}).play('buy'),false);
  const d=device('suspended');d.context.resume=()=>Promise.reject(Error('gesture required'));
  const audio=A.create({createContext:()=>d.context});assert.equal(audio.play('buy'),false);
  await new Promise(resolve=>setImmediate(resolve));assert.equal(d.sources.length,0);
  d.context.state='running';assert.equal(d.sources.length,0);assert.equal(audio.play('sell'),true);assert.equal(d.sources.length,1);
});
