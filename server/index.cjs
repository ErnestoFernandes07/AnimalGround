'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os');
const {Rooms}=require('./rooms.cjs');
const root=path.resolve(__dirname,'..');
function createServer(options={}){
 const sessions=new Map(),streams=new Map(),rates=new Map();
 const rooms=new Rooms({...options,onChange:r=>{for(const s of r.seats)send(s.token);}});
 function send(token){const text='data: '+JSON.stringify(rooms.view(token))+'\n\n';for(const res of streams.get(token)||[])if(!res.destroyed&&!res.writableEnded)res.write(text);}
 const respond=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
 const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('X-Frame-Options','DENY');
  try{
   const url=new URL(req.url,'http://localhost'),api=url.pathname.startsWith('/api/');
   if(api){
    const ip=req.socket.remoteAddress,now=Date.now(),rate=rates.get(ip)||{at:now,n:0};if(now-rate.at>60000){rate.at=now;rate.n=0;}rate.n++;rates.set(ip,rate);
    if(rate.n>600)return respond(res,429,{ok:false,message:'Muitas ações. Aguarde alguns segundos.'});
    if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return respond(res,403,{ok:false,message:'Origem não autorizada.'});
    let token=/fauna_session=([a-f0-9]{64})/.exec(req.headers.cookie||'')?.[1];
    if(!token||!sessions.has(token)){token=crypto.randomBytes(32).toString('hex');sessions.set(token,Date.now());res.setHeader('Set-Cookie','fauna_session='+token+'; HttpOnly; SameSite=Strict; Path=/');}
    sessions.set(token,Date.now());
    if(req.method==='GET'&&url.pathname==='/api/rooms')return respond(res,200,{rooms:rooms.list()});
    if(req.method==='GET'&&url.pathname==='/api/session')return respond(res,200,rooms.view(token));
    if(req.method==='GET'&&url.pathname==='/api/events'){
     res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache','Connection':'keep-alive','X-Accel-Buffering':'no'});res.write('retry: 1500\n\n');
     const set=streams.get(token)||new Set();set.add(res);streams.set(token,set);rooms.connection(token,true);send(token);
     req.on('close',()=>{set.delete(res);if(!set.size){streams.delete(token);rooms.connection(token,false);}});return;
    }
    if(req.method!=='POST')return respond(res,404,{ok:false,message:'Rota não encontrada.'});
    if(!String(req.headers['content-type']).includes('application/json'))return respond(res,415,{ok:false,message:'Envie JSON.'});
    let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>16384){respond(res,413,{ok:false,message:'Pedido muito grande.'});req.destroy();return;}}
    let data;try{data=JSON.parse(body||'{}');}catch{return respond(res,400,{ok:false,message:'JSON inválido.'});}
    if(!data||Array.isArray(data)||typeof data!=='object')return respond(res,400,{ok:false,message:'Pedido inválido.'});
    const result=url.pathname==='/api/rooms/create'?rooms.create(token,data):url.pathname==='/api/rooms/join'?rooms.join(token,data):url.pathname==='/api/rooms/start'?rooms.start(token):url.pathname==='/api/rooms/leave'?rooms.leave(token):url.pathname==='/api/action'?rooms.action(token,data):{ok:false,message:'Rota não encontrada.'};
    if(streams.has(token))rooms.connection(token,true);
    return respond(res,result.ok||result.needsTarget?200:400,{...result,snapshot:rooms.view(token)});
   }
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
   const relative=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname).slice(1);
   // Serve only game assets; no saved games, server source, reports or local evidence.
   if(relative!=='index.html'&&!/^(src|assets)\/[a-zA-Z0-9_./-]+\.(js|css|svg|webp|png|woff2?)$/.test(relative)){res.writeHead(404);return res.end('Não encontrado');}
   const file=path.resolve(root,relative),allowed=file===path.join(root,'index.html')||['src','assets'].some(dir=>file.startsWith(path.join(root,dir)+path.sep));
   if(!allowed||!fs.existsSync(file)||!fs.lstatSync(file).isFile()){res.writeHead(404);return res.end('Não encontrado');}
   const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
  }catch(error){console.error('Servidor:',error.message);if(!res.headersSent)respond(res,500,{ok:false,message:'Não foi possível concluir esta ação.'});else res.end();}
 });
 const tick=setInterval(()=>{try{rooms.tick();}catch(error){console.error('Rodada:',error.stack);}},250);
 const heartbeat=setInterval(()=>{for(const set of streams.values())for(const res of set)res.write(': heartbeat\n\n');const now=Date.now();for(const [ip,r] of rates)if(now-r.at>120000)rates.delete(ip);for(const[token,at]of sessions)if(now-at>86400000&&!rooms.find(token)&&!streams.has(token))sessions.delete(token);},15000);
 const close=()=>{clearInterval(tick);clearInterval(heartbeat);for(const set of streams.values())for(const res of set)res.end();server.close();};
 return {server,rooms,close};
}
if(require.main===module){
 const port=Number(process.env.PORT||3000),host=process.env.HOST||'0.0.0.0';
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('PORT inválida.');
 const app=createServer();app.server.listen(port,host,()=>{console.log('Reinos da Fauna · servidor local\nNeste computador: http://localhost:'+port);for(const list of Object.values(os.networkInterfaces()))for(const n of list||[])if(n.family==='IPv4'&&!n.internal)console.log('Na mesma rede: http://'+n.address+':'+port);console.log('Mantenha esta janela aberta. Ctrl+C encerra as salas.');});
 app.server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Porta ocupada. Defina PORT com outro número.':e.message);app.close();process.exitCode=1;});
 process.on('SIGINT',()=>app.close());process.on('SIGTERM',()=>app.close());
}
module.exports={createServer};
