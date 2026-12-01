'use strict';
// JSON Lines transport for external agents. Engine errors do not kill the server.
const readline=require('node:readline');
const {Environment}=require('./ambiente.cjs');
let env;
function handle(request){
  switch(request.method){
    case 'reset':env=new Environment(request.params);return env.observe();
    case 'observe':if(!env)throw Error('Use reset primeiro.');return env.observe();
    case 'step':if(!env)throw Error('Use reset primeiro.');env.step(request.params.action);return env.done?{done:true,result:env.result()}:env.observe();
    case 'result':if(!env)throw Error('Use reset primeiro.');return env.result();
    default:throw Error('Método desconhecido: reset, observe, step, result.');
  }
}
if(require.main===module){const input=readline.createInterface({input:process.stdin,crlfDelay:Infinity});input.on('line',line=>{
  let request;try{request=JSON.parse(line);process.stdout.write(JSON.stringify({id:request.id??null,result:handle(request)})+'\n');}
  catch(e){process.stdout.write(JSON.stringify({id:request?.id??null,error:e.message})+'\n');}
});}
module.exports={handle};
