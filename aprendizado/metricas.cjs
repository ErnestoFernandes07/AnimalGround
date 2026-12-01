'use strict';
const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:0;
function ci(values){const m=mean(values),n=values.length;if(n<2)return[m,m];const se=Math.sqrt(values.reduce((s,v)=>s+(v-m)**2,0)/(n-1)/n);return[m-1.96*se,m+1.96*se];}
function wilson(w,n){if(!n)return[0,0];const p=w/n,z=1.96,d=1+z*z/n,c=(p+z*z/(2*n))/d,m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[c-m,c+m];}
function compactGame(g){return {seed:g.seed,rounds:g.rounds,decisions:g.decisions,forcedEnds:g.forcedEnds,tiebreak:g.tiebreak,
  combats:g.combats,audited:g.audited,alerts:g.issues.length,actionCounts:g.actionCounts,
  players:g.players.map(p=>({agent:p.agent,seat:p.seat,rank:p.rank,points:p.points,strategy:p.strategy,dominant:p.dominant,level:p.level}))};}
function metrics(games,predicate){
  const players=games.flatMap(g=>g.players.filter(predicate)),wins=players.filter(p=>p.rank===1).length;
  const perLobby=games.map(g=>mean(g.players.filter(predicate).map(p=>p.rank)));
  return {entries:players.length,lobbies:games.length,meanRank:mean(players.map(p=>p.rank)),rankCI95:ci(perLobby),
    wins,winRate:players.length?wins/players.length:0,winCI95:wilson(wins,players.length),
    lobbyWinShare:games.length?wins/games.length:0,top4Rate:players.length?players.filter(p=>p.rank<=4).length/players.length:0,
    meanPoints:mean(players.map(p=>p.points)),ranks:Array.from({length:8},(_,i)=>players.filter(p=>p.rank===i+1).length)};
}
function aggregate(games){return {games:games.length,learners:metrics(games,p=>p.agent.startsWith('rl-')),fixed:metrics(games,p=>p.agent.startsWith('fixo-')),
  agents:Object.fromEntries([1,2,3,4].map(i=>['rl-'+i,metrics(games,p=>p.agent==='rl-'+i)])),
  rounds:games.reduce((s,g)=>s+g.rounds,0),decisions:games.reduce((s,g)=>s+g.decisions,0),
  forcedEnds:games.reduce((s,g)=>s+g.forcedEnds,0),alerts:games.reduce((s,g)=>s+g.alerts,0),
  audited:games.reduce((s,g)=>s+g.audited,0),combats:games.reduce((s,g)=>s+g.combats,0),
  actionCounts:games.reduce((s,g)=>{for(const [k,v]of Object.entries(g.actionCounts))s[k]=(s[k]||0)+v;return s;},{})};}
function paired(before,after){
  const old=new Map(before.map(g=>[g.seed,g]));
  const deltas=after.map(g=>{const b=old.get(g.seed);if(!b)throw Error('Avaliações não pareadas.');
    return mean(b.players.filter(p=>p.agent.startsWith('rl-')).map(p=>p.rank))-mean(g.players.filter(p=>p.agent.startsWith('rl-')).map(p=>p.rank));});
  const interval=ci(deltas);return {lobbies:deltas.length,rankImprovement:mean(deltas),ci95:interval,
    interpretation:interval[0]>0?'melhora nesta amostra':interval[1]<0?'piora nesta amostra':'inconclusivo nesta amostra',
    method:'Diferença pareada por lobby (inicial − treinado); IC95 normal descritivo, agrupando os quatro aprendizes.'};
}
module.exports={compactGame,aggregate,paired,metrics,ci,mean};
