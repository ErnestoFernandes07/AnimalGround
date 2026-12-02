(function(root,factory){
  'use strict';
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.FaunaAudio=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
  'use strict';

  // Original, short synthesized effects. No downloads, samples or game RNG.
  const DEFAULT_VOLUME=.45, MAX_VOICES=6, MAX_CACHE=128;
  const families={
    felinos:{pitch:240,length:.30,wave:'triangle',air:850,flutter:28,fall:.64},
    canideos:{pitch:185,length:.24,wave:'triangle',air:650,flutter:16,fall:.58},
    insetos:{pitch:550,length:.18,wave:'triangle',air:2800,flutter:65,fall:.90},
    aquaticos:{pitch:410,length:.22,wave:'sine',air:1100,flutter:0,fall:1.72},
    aves:{pitch:1150,length:.18,wave:'sine',air:3200,flutter:8,fall:1.35},
    dragoes:{pitch:100,length:.43,wave:'triangle',air:420,flutter:22,fall:.48},
    neutros:{pitch:310,length:.23,wave:'sine',air:950,flutter:0,fall:.74}
  };
  function hash(text){let h=2166136261;for(const c of String(text))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
  const tone=(at,duration,from,to,gain=.3,wave='sine',flutter=0)=>({at,duration,from,to,gain,wave,flutter});
  const air=(at,duration,from,to,gain=.18)=>tone(at,duration,from,to,gain,'noise');
  function recipe(type,card={}){
    switch(type){
      case 'buy':return [air(0,.10,2400,800,.12),tone(.015,.16,1046,1000,.23),tone(.09,.22,1568,1500,.19)];
      case 'sell':return [tone(0,.16,1568,1480,.20),tone(.085,.22,784,740,.25),air(.08,.11,1800,500,.13)];
      case 'refresh':return [air(0,.24,650,3800,.32),air(.12,.22,3200,450,.23),tone(.19,.14,440,660,.10)];
      case 'freeze':return [air(0,.23,4800,1700,.19),tone(0,.25,1318,1318,.16),tone(.055,.28,1976,1976,.14),tone(.12,.28,2637,2637,.08)];
      case 'unfreeze':return [tone(0,.15,1976,988,.14),air(.035,.26,3400,600,.26),tone(.07,.18,988,494,.12)];
      case 'upgrade':return [tone(0,.24,523,523,.22),tone(.11,.25,659,659,.21),tone(.22,.32,784,784,.22),tone(.31,.32,1046,1046,.13)];
      case 'discover':return [tone(0,.18,659,659,.19),tone(.075,.23,988,988,.19)];
      case 'preview':return [tone(0,.16,660,660,.22),tone(.09,.20,880,880,.18)];
      case 'attack':{
        const weight=Math.max(1,Math.min(6,Number(card.tier)||1));
        return [air(0,.09,3000,650,.28),tone(.022,.20,130-weight*7,48,.48,'triangle'),air(.025,.17,1500,180,.36)];
      }
      case 'play':{
        const id=card.id||card.cardId||'animal',h=hash(id),p=families[card.family]||families.neutros;
        // Stable pitch, spacing and contour per ID; copies retain their identity.
        const pitch=p.pitch*Math.pow(2,((h%13)-6)/12)/(1+Math.max(0,(Number(card.tier)||1)-1)*.045);
        const spacing=.065+((h>>>8)%6)*.014,duration=p.length+((h>>>16)%5)*.012;
        const second=[.75,1,1.125,1.25,1.5][(h>>>4)%5];
        const layers=[air(0,.10,1600,350,.14),tone(.015,.13,145,70,.16,'triangle'),
          tone(.025,duration,pitch,pitch*p.fall,.30,p.wave,p.flutter),
          tone(.025+spacing,duration*.72,pitch*second,pitch*second*p.fall,.21,p.wave,p.flutter),
          air(.025,duration,p.air,p.air*.55,p.wave==='triangle'?.15:.07)];
        if(card.golden)layers.push(tone(.18,.25,1568,1568,.09),tone(.24,.23,2093,2093,.07));
        return layers;
      }
      default:return [];
    }
  }

  // Also usable from Node for checking every cue without an audio device.
  function synthesize(type,card={},sampleRate=44100){
    const layers=recipe(type,card);
    if(!layers.length)return new Float32Array(0);
    const length=Math.ceil((Math.max(...layers.map(n=>n.at+n.duration))+.015)*sampleRate),samples=new Float32Array(length);
    let seed=hash(type+':'+(card.id||card.cardId||''))||1;
    const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/2147483648-1;};
    for(const n of layers){
      const offset=Math.round(n.at*sampleRate),count=Math.floor(n.duration*sampleRate);
      let phase=0,low=0;
      for(let i=0;i<count;i++){
        const t=i/sampleRate,progress=i/count,f=n.from*Math.pow(n.to/n.from,progress);
        phase+=f/sampleRate;
        let value;
        if(n.wave==='noise'){const k=1-Math.exp(-2*Math.PI*f/sampleRate);low+=k*(random()-low);value=low*1.7;}
        else if(n.wave==='triangle')value=1-4*Math.abs((phase%1)-.5);
        else value=Math.sin(phase*2*Math.PI);
        // Rounded attack/release prevent clicks, including between rapid actions.
        const envelope=Math.min(1,t/.009)*Math.exp(-3.8*progress)*Math.min(1,(n.duration-t)/.018);
        const flutter=n.flutter ? .78+.22*Math.sin(2*Math.PI*n.flutter*t) : 1;
        samples[offset+i]+=value*envelope*n.gain*flutter;
      }
    }
    for(let i=0;i<samples.length;i++)samples[i]=Math.tanh(samples[i]*1.35)*.7;
    return samples;
  }

  function create(options={}){
    let enabled=options.enabled!==false,volume=DEFAULT_VOLUME,context=null,master=null,compressor=null,resuming=null;
    const voices=new Set(),cache=new Map();let lastAttack=-Infinity;
    const visible=()=>!root.document?.hidden;
    const contextFactory=options.createContext||(()=>{const Audio=root.AudioContext||root.webkitAudioContext;return Audio?new Audio():null;});
    function stop(){
      for(const voice of [...voices]){try{voice.stop();}catch(_){}voice.disconnect();voices.delete(voice);}
      lastAttack=-Infinity;
    }
    function setVolume(value){
      if(Number.isFinite(Number(value)))volume=Math.max(0,Math.min(1,Number(value)));
      if(master)master.gain.setTargetAtTime(enabled?volume:0,context.currentTime,.015);
      if(!volume)stop();
      return volume;
    }
    function setEnabled(value){enabled=!!value;if(!enabled)stop();if(master)master.gain.setTargetAtTime(enabled?volume:0,context.currentTime,.015);return enabled;}
    function unlock(){
      if(!enabled||!volume||!visible())return false;
      try{
        if(!context){
          const next=contextFactory();if(!next)return false;
          const gain=next.createGain(),limit=next.createDynamicsCompressor();
          gain.gain.value=volume;
          limit.threshold.value=-14;limit.knee.value=12;limit.ratio.value=8;limit.attack.value=.003;limit.release.value=.12;
          limit.connect(gain);gain.connect(next.destination);context=next;master=gain;compressor=limit;
        }
        if(context.state==='suspended'&&!resuming){
          // No delayed cue queue: a blocked tab must never replay old actions.
          resuming=Promise.resolve(context.resume()).catch(()=>{}).finally(()=>{resuming=null;});
        }
        return context.state==='running';
      }catch(_){return false;}
    }
    function play(type,card={}){
      if(!unlock())return false;
      try{
        const now=context.currentTime;
        if(type==='attack'&&now-lastAttack<.07)return false;
        const key=type+':'+(card.id||card.cardId||'')+':'+!!card.golden;
        let buffer=cache.get(key);
        if(!buffer){
          const samples=synthesize(type,card,context.sampleRate);if(!samples.length)return false;
          buffer=context.createBuffer(1,samples.length,context.sampleRate);buffer.getChannelData(0).set(samples);
          if(cache.size>=MAX_CACHE)cache.delete(cache.keys().next().value);
        }else cache.delete(key);
        cache.set(key,buffer);
        if(voices.size>=MAX_VOICES){const oldest=voices.values().next().value;oldest.stop();oldest.disconnect();voices.delete(oldest);}
        const source=context.createBufferSource();source.buffer=buffer;source.connect(compressor);voices.add(source);
        source.onended=()=>{source.disconnect();voices.delete(source);};source.start();
        if(type==='attack')lastAttack=now;
        return true;
      }catch(_){return false;}
    }
    setVolume(options.volume??DEFAULT_VOLUME);
    return {play,unlock,stop,setEnabled,setVolume};
  }
  return {create,synthesize,DEFAULT_VOLUME};
});
