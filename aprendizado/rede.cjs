'use strict';
const {STATE_SIZE,ACTION_SIZE,stateFeatures,actionFeatures,priorLogits}=require('./features.cjs');
class Random {
  constructor(seed=1){this.state=seed>>>0||1;}
  next(){let x=this.state;x^=x<<13;x^=x>>>17;x^=x<<5;this.state=x>>>0;return this.state/4294967296;}
  shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.next()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
}
function softmax(logits){const max=Math.max(...logits),p=logits.map(x=>Math.exp(x-max)),sum=p.reduce((a,b)=>a+b,0);return p.map(x=>x/sum);}
class Network {
  constructor({seed=1,hidden=32,data}={}){
    this.input=STATE_SIZE;this.hidden=hidden;this.output=ACTION_SIZE+1;
    this.first=(this.input+1)*hidden;this.size=this.first+(hidden+1)*this.output;
    this.weights=new Float64Array(this.size);this.m=new Float64Array(this.size);this.v=new Float64Array(this.size);this.steps=0;
    if(data){
      if(data.input!==this.input||data.hidden!==hidden||data.output!==this.output||data.weights.length!==this.size)throw Error('Arquitetura incompatível.');
      for(const key of ['weights','m','v']){
        if(!Array.isArray(data[key])||data[key].length!==this.size||!data[key].every(Number.isFinite))throw Error('Pesos/otimizador inválidos.');
        this[key].set(data[key]);
      }
      this.steps=data.steps;
    }else{
      const rng=new Random(seed),scale=Math.sqrt(6/(this.input+hidden));
      for(let h=0;h<hidden;h++)for(let i=0;i<this.input;i++)this.weights[h*(this.input+1)+i]=(rng.next()*2-1)*scale;
      // Zero output starts exactly at the documented heuristic prior, not a claim of training.
    }
  }
  forward(x){
    const hidden=new Float64Array(this.hidden),out=new Float64Array(this.output),w=this.weights;
    for(let h=0;h<this.hidden;h++){const off=h*(this.input+1);let a=w[off+this.input];for(let i=0;i<this.input;i++)a+=w[off+i]*x[i];hidden[h]=Math.tanh(a);}
    for(let j=0;j<this.output;j++){const off=this.first+j*(this.hidden+1);let a=w[off+this.hidden];for(let h=0;h<this.hidden;h++)a+=w[off+h]*hidden[h];out[j]=a;}
    return {x,hidden,out};
  }
  backward(cache,delta,grad){
    const dh=new Float64Array(this.hidden);
    for(let j=0;j<this.output;j++){const off=this.first+j*(this.hidden+1),d=delta[j];
      for(let h=0;h<this.hidden;h++){grad[off+h]+=d*cache.hidden[h];dh[h]+=d*this.weights[off+h];}grad[off+this.hidden]+=d;
    }
    for(let h=0;h<this.hidden;h++){const d=dh[h]*(1-cache.hidden[h]**2),off=h*(this.input+1);
      for(let i=0;i<this.input;i++)grad[off+i]+=d*cache.x[i];grad[off+this.input]+=d;
    }
  }
  policy(observation){
    const cache=this.forward(stateFeatures(observation)),features=observation.actions.map(a=>actionFeatures(observation,a)),prior=priorLogits(observation,observation.actions);
    const logits=features.map((f,j)=>{let n=prior[j];for(let k=0;k<ACTION_SIZE;k++)n+=cache.out[k]*f[k];return n;});
    const probabilities=softmax(logits),logs=probabilities.map(p=>Math.log(Math.max(1e-300,p)));
    return {cache,features,probabilities,logs,value:cache.out[ACTION_SIZE]};
  }
  choose(observation,rng,{greedy=false}={}){
    const p=this.policy(observation);let index=0;
    if(greedy)index=p.probabilities.indexOf(Math.max(...p.probabilities));
    else{let n=rng.next();for(;index<p.probabilities.length-1;index++){n-=p.probabilities[index];if(n<=0)break;}}
    return {index,action:observation.actions[index].id,logp:p.logs[index],value:p.value};
  }
  gradient(sample,{clip=.2,entropyCoef=.003,valueCoef=.5}={}){
    const p=this.policy(sample.observation),logRatio=p.logs[sample.index]-sample.logp,ratio=Math.exp(Math.max(-30,Math.min(30,logRatio))),adv=sample.advantage;
    const clamped=Math.max(1-clip,Math.min(1+clip,ratio));
    const active=!(adv>0&&ratio>1+clip||adv<0&&ratio<1-clip);
    const entropy=-p.probabilities.reduce((s,v,i)=>s+v*p.logs[i],0),d=new Float64Array(this.output);
    for(let j=0;j<p.probabilities.length;j++){
      const g=(active?-adv*ratio*((j===sample.index?1:0)-p.probabilities[j]):0)+entropyCoef*p.probabilities[j]*(p.logs[j]+entropy);
      for(let k=0;k<ACTION_SIZE;k++)d[k]+=g*p.features[j][k];
    }
    const error=p.value-sample.return;d[ACTION_SIZE]=valueCoef*error;
    const grad=new Float64Array(this.size);this.backward(p.cache,d,grad);
    return {grad,loss:-Math.min(ratio*adv,clamped*adv)-entropyCoef*entropy+.5*valueCoef*error*error,
      entropy,kl:ratio-1-logRatio,clipped:+!active,valueLoss:error*error};
  }
  adam(grad,{learningRate=.0003,maxNorm=.5}={}){
    let norm=0;for(const g of grad){if(!Number.isFinite(g))throw Error('Gradiente não finito.');norm+=g*g;}norm=Math.sqrt(norm);
    const scale=norm>maxNorm?maxNorm/norm:1,t=++this.steps,b1=1-.9**t,b2=1-.999**t;
    for(let i=0;i<this.size;i++){const g=grad[i]*scale;this.m[i]=.9*this.m[i]+.1*g;this.v[i]=.999*this.v[i]+.001*g*g;
      this.weights[i]-=learningRate*(this.m[i]/b1)/(Math.sqrt(this.v[i]/b2)+1e-8);
      if(!Number.isFinite(this.weights[i]))throw Error('Peso não finito.');
    }return norm;
  }
  train(samples,rng,{epochs=3,batchSize=64,maxSamples=512,...options}={}){
    const chosen=rng.shuffle(samples.slice()).slice(0,maxSamples);
    if(!chosen.length)return {samples:0,updates:0};
    const advantages=chosen.map(s=>s.return-s.value),mean=advantages.reduce((a,b)=>a+b,0)/advantages.length;
    const sd=Math.sqrt(advantages.reduce((s,a)=>s+(a-mean)**2,0)/advantages.length)+1e-8;
    chosen.forEach((s,i)=>s.advantage=(advantages[i]-mean)/sd);
    const totals={samples:chosen.length,updates:0,gradientSamples:0,loss:0,entropy:0,kl:0,clipped:0,valueLoss:0,gradNorm:0};
    for(let epoch=0;epoch<epochs;epoch++){
      rng.shuffle(chosen);let epochKL=0,epochN=0;
      for(let start=0;start<chosen.length;start+=batchSize){
        const batch=chosen.slice(start,start+batchSize),grad=new Float64Array(this.size);
        for(const sample of batch){const r=this.gradient(sample,options);for(let i=0;i<this.size;i++)grad[i]+=r.grad[i]/batch.length;
          for(const k of ['loss','entropy','kl','clipped','valueLoss'])totals[k]+=r[k];epochKL+=r.kl;epochN++;
        }
        totals.gradNorm+=this.adam(grad,options);totals.updates++;totals.gradientSamples+=batch.length;
      }
      if(epochKL/epochN>.06)break;
    }
    for(const k of ['loss','entropy','kl','clipped','valueLoss'])totals[k]/=totals.gradientSamples;
    totals.gradNorm/=totals.updates;return totals;
  }
  toJSON(){return {input:this.input,hidden:this.hidden,output:this.output,parameters:this.size,steps:this.steps,
    weights:Array.from(this.weights),m:Array.from(this.m),v:Array.from(this.v)};}
}
module.exports={Network,Random,softmax};
