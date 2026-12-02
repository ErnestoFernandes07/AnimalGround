'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{promisify}=require('node:util');
const scrypt=promisify(crypto.scrypt),digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const params={N:32768,r:8,p:3,maxmem:64*1024*1024},lifetime=30*86400000;
class Accounts{
  constructor(file=null,{now=Date.now}={}){
    this.file=file;this.now=now;this.data={version:1,users:[],sessions:{}};this.busy=new Set();
    if(file&&fs.existsSync(file)){this.data=JSON.parse(fs.readFileSync(file,'utf8'));if(this.data.version!==1||!Array.isArray(this.data.users)||!this.data.sessions)throw Error('Banco de contas incompatível.');}
  }
  save(){if(!this.file)return;fs.mkdirSync(path.dirname(this.file),{recursive:true});fs.writeFileSync(this.file+'.tmp',JSON.stringify(this.data),{mode:0o600});fs.renameSync(this.file+'.tmp',this.file);}
  user(token){if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return null;const session=this.data.sessions[digest(token)];return session&&session.expires>this.now()?this.data.users.find(u=>u.id===session.userId)||null:null;}
  issue(user,old){if(old)delete this.data.sessions[digest(old)];for(const[k,s]of Object.entries(this.data.sessions))if(s.expires<=this.now())delete this.data.sessions[k];const token=crypto.randomBytes(32).toString('hex');this.data.sessions[digest(token)]={userId:user.id,expires:this.now()+lifetime};this.save();return token;}
  async authenticate(kind,input,old){
    const username=typeof input.username==='string'?input.username.trim():'';
    const password=typeof input.password==='string'?input.password:'';
    if(!/^[\p{L}\p{N}_-]{3,28}$/u.test(username))return {ok:false,message:'Use de 3 a 28 letras, números, _ ou - no nome de usuário.'};
    if(!password.length||Buffer.byteLength(password)>1024)return {ok:false,message:'Informe uma senha de 1 a 1024 bytes.'};
    const key=username.normalize('NFKC').toLowerCase();if(this.busy.size>=4||this.busy.has(key))return {ok:false,message:'Aguarde a tentativa em andamento.'};
    this.busy.add(key);
    try{
      let user=this.data.users.find(u=>u.key===key);
      if(kind==='register'){
        if(user)return {ok:false,message:'Este nome de usuário já está em uso.'};
        const salt=crypto.randomBytes(16).toString('hex'),hash=(await scrypt(password,salt,64,params)).toString('hex');
        user={id:crypto.randomUUID(),username,key,salt,hash,createdAt:new Date(this.now()).toISOString(),results:[]};this.data.users.push(user);
      }else{
        // Same expensive derivation even for an unknown username.
        const actual=await scrypt(password,user?.salt||'00000000000000000000000000000000',64,params);
        if(!user||!crypto.timingSafeEqual(actual,Buffer.from(user.hash,'hex')))return {ok:false,message:'Usuário ou senha incorretos.'};
      }
      return {ok:true,token:this.issue(user,old),profile:this.profile(user)};
    }finally{this.busy.delete(key);}
  }
  logout(token){if(token)delete this.data.sessions[digest(token)];this.save();}
  profile(user){
    if(!user)return null;const results=user.results,completed=results.filter(r=>!r.abandoned),counts=new Map();
    for(const r of completed){const k=r.composition||'formacao';counts.set(k,(counts.get(k)||0)+1);}
    const compositions=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    return {id:user.id,username:user.username,stats:{games:completed.length,wins:completed.filter(r=>r.rank===1).length,top4:completed.filter(r=>r.rank<=4).length,abandoned:results.length-completed.length,mostUsed:compositions[0]?{id:compositions[0][0],games:compositions[0][1]}:null},recent:results.slice(-10).reverse().map(r=>({rank:r.rank,composition:r.composition,at:r.at,abandoned:r.abandoned,rules:r.rules}))};
  }
  record(userId,result){const user=this.data.users.find(u=>u.id===userId);if(!user||user.results.some(r=>r.matchId===result.matchId))return false;if(!result.abandoned&&(!Number.isInteger(result.rank)||result.rank<1||result.rank>8))return false;user.results.push({...result,at:new Date(this.now()).toISOString()});this.save();return true;}
}
module.exports={Accounts};
