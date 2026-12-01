'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,sha}=require('../scripts/project-files.cjs'),M=require('../simulador/fases-metricas.cjs');
const input=process.argv[2]||'outputs/bots/validacao-8800001-12.json',raw=JSON.parse(fs.readFileSync(path.resolve(root,input),'utf8'));
assert.equal(raw.engineSha256,sha('src/engine.js'));assert.equal(raw.toolSha256,sha('balance/bots-compare.cjs'));
const groups=new Map();for(const g of raw.games){const a=groups.get(g.seed)||[];a.push(g);groups.set(g.seed,a);}
for(const a of groups.values())assert.deepEqual(a.map(g=>g.flip).sort(),[0,1]);
const mean=M.mean,ci=blocks=>M.bootstrapRate(blocks,{samples:5000,seed:62217});
const reports=raw.games.flatMap(g=>g.reports),players=raw.games.flatMap(g=>g.players);
const placementBlocks=[...groups.values()].map(gs=>[mean(gs.flatMap(g=>g.players.filter(p=>p.policy==='legacy').map(p=>p.rank)))-mean(gs.flatMap(g=>g.players.filter(p=>p.policy==='search').map(p=>p.rank))),1]);
const positionBlocks=[...groups.values()].map(gs=>[mean(gs.map(g=>g.position.delta)),1]);
const position=raw.games.map(g=>g.position);
const counts={lobbies:raw.games.length,seedPairs:groups.size,rounds:raw.games.reduce((n,g)=>n+g.rounds,0),actualCombats:raw.games.reduce((n,g)=>n+g.combats,0),auditedCombats:raw.parameters.trace?raw.games.reduce((n,g)=>n+g.combats,0):0,alerts:raw.games.reduce((n,g)=>n+g.issues.length,0),tiebreaks:raw.games.filter(g=>g.tiebreak).length,searchTurns:reports.length,searchCombats:reports.reduce((n,r)=>n+r.combats,0),evaluations:reports.reduce((n,r)=>n+r.evaluations,0),buys:reports.reduce((n,r)=>n+r.buys,0),rolls:reports.reduce((n,r)=>n+r.rolls,0),upgrades:reports.reduce((n,r)=>n+r.upgrades,0),twoPurchases:reports.reduce((n,r)=>n+r.sequences,0),freezes:reports.filter(r=>r.frozen).length,unspentWithFreeze:reports.filter(r=>r.frozen&&r.goldLeft>0).length,safetyLimits:reports.filter(r=>r.steps>90).length,orderChanges:reports.filter(r=>r.reordered).length,detectedPlanChanges:reports.filter(r=>!['adaptativa','formacao'].includes(r.planBefore)&&!['adaptativa','formacao'].includes(r.planAfter)&&r.planBefore!==r.planAfter).length};
const data={schema:1,kind:'conventional-bot-comparison',date:'2026-11-30',engineSha256:raw.engineSha256,baselineSha256:raw.baselineSha256,sources:Object.fromEntries(['balance/bots-compare.cjs','balance/bots-report.cjs','simulador/fases-metricas.cjs'].map(p=>[p,sha(p)])),parameters:raw.parameters,raw:{file:input.replaceAll('\\','/'),sha256:sha(input)},counts,stats:raw.stats,placementImprovement:{mean:mean(placementBlocks.map(b=>b[0])),ci95:ci(placementBlocks)},position:{snapshots:position.length,changed:position.filter(p=>p.changed).length,combats:position.reduce((n,p)=>n+p.combats,0),newScore:mean(position.map(p=>p.newScore)),legacyScore:mean(position.map(p=>p.legacyScore)),delta:mean(position.map(p=>p.delta)),ci95:ci(positionBlocks)},rounds:Array.from({length:35},(_,i)=>i+1).map(round=>({round,...Object.fromEntries(['search','legacy'].map(policy=>{const turns=raw.games.flatMap(g=>g.turns.filter(t=>t.policy===policy&&t.round===round));return[policy,{n:turns.length,level:mean(turns.map(t=>t.level)),goldLeft:mean(turns.map(t=>t.gold)),body:mean(turns.map(t=>t.body))}];}))})).filter(r=>r.search.n||r.legacy.n),finalPlans:Object.fromEntries([...new Set(players.filter(p=>p.policy==='search').map(p=>p.plan))].map(plan=>[plan,players.filter(p=>p.policy==='search'&&p.plan===plan).length])),games:raw.games.map(g=>({seed:g.seed,flip:g.flip,rounds:g.rounds,players:g.players,position:g.position,alerts:g.issues.length,tiebreak:g.tiebreak}))};
assert.equal(counts.alerts,0);assert.equal(counts.safetyLimits,0);assert.equal(raw.stats.search.goldWithoutFreeze,0);
const output=path.join(root,'docs/reports');fs.writeFileSync(path.join(output,'bots.json'),JSON.stringify(data,null,2)+'\n');
const n=x=>Number(x).toLocaleString('pt-BR',{maximumFractionDigits:3}),pct=x=>n(x*100)+'%',s=data.stats.search,l=data.stats.legacy;
const md=`# Bots convencionais — validação 2.8.0

Quatro bots de busca adaptativa contra quatro bots com a política tradicional e adaptador de compatibilidade das novas regras, com **as mesmas cartas, economia e regras de combate**. A política tradicional conserva suas escolhas e não planeja créditos de renovação gratuita; este teste mede o conjunto das adaptações. Não houve aprendizado por reforço. [Implementação e continuidade](../bots.md), [dados compactos](bots.json).

## Resultado reservado

${counts.lobbies} lobbies completos, ${counts.seedPairs} sementes ${raw.parameters.seed}–${raw.parameters.seed+raw.parameters.pairs-1}, duas distribuições invertidas de lugares por semente. Cada política teve ${s.entries} participações. Os pilotos usaram outras sementes; estes resultados não foram usados para ajustar coeficientes.

| Medida | Busca nova | Bot anterior |
| --- | ---: | ---: |
| Colocação média, menor é melhor | ${n(s.placement)} | ${n(l.placement)} |
| Campeões de lobby | ${s.wins}/${counts.lobbies} | ${l.wins}/${counts.lobbies} |
| Top 4 por participação | ${pct(s.top4/s.entries)} | ${pct(l.top4/l.entries)} |
| Ouro restante por turno | ${n(s.goldLeft)} | ${n(l.goldLeft)} |
| Turnos com ouro restante sem congelar | ${s.goldWithoutFreeze}/${s.turns} | ${l.goldWithoutFreeze}/${l.turns} |

Melhora média de **${n(data.placementImprovement.mean)} posições**, IC95 ${data.placementImprovement.ci95.map(n).join(' a ')}. Reamostragem de 5.000 conjuntos de sementes, preservando os dois lobbies e todos os participantes de cada semente. Não tratar oito jogadores do mesmo lobby como observações independentes.

Foram ${n(counts.rounds)} rodadas e ${n(counts.actualCombats)} combates reais; ${n(counts.auditedCombats)} auditados, ${counts.alerts} alertas e ${counts.tiebreaks} desempates por limite. ${n(counts.searchTurns)} turnos dos novos bots empregaram ${n(counts.searchCombats)} simulações de busca e ${n(counts.evaluations)} avaliações heurísticas. Estas simulações não são partidas de treinamento.

## Economia, estratégia e posição

${n(counts.buys)} compras, ${n(counts.rolls)} renovações, ${n(counts.upgrades)} evoluções e ${n(counts.twoPurchases)} sequências concluídas de duas compras. ${n(counts.freezes)} congelamentos; ${n(counts.unspentWithFreeze)} preservaram uma oferta valiosa com ouro restante. Nenhum turno chegou ao limite de segurança.

O detector de composição registrou ${n(counts.detectedPlanChanges)} mudanças entre núcleos reconhecidos; ele é uma descrição aproximada da mesa, não prova de intenção estratégica. A política pode montar composições mistas e não obedece à família inicial. Os dados incluem as composições finais e níveis por rodada; médias tardias têm viés de sobrevivência.

A busca mudou a ordem em ${n(counts.orderChanges)} turnos. Para avaliar posicionamento separadamente das compras, foi escolhido um snapshot por lobby por amostragem de reservatório. Sobre **as mesmas cartas e atributos antes do fim do turno**, comparamos a ordem nova à ordenação antiga, reaplicando o fim do turno de cada formação. Foram ${n(data.position.combats)} combates diagnósticos, com 24 sementes novas e ambos os lados; essas sementes não participam da busca.

Índice (vitória + meio empate): ${pct(data.position.newScore)} na ordem nova e ${pct(data.position.legacyScore)} na antiga. Diferença **${n(data.position.delta*100)} pontos percentuais**, IC95 ${data.position.ci95.map(v=>n(v*100)).join(' a ')} pp. ${data.position.changed}/${data.position.snapshots} snapshots tinham ordens diferentes. ${data.position.ci95[0]>0?'O intervalo desta amostra favorece a nova ordenação.':'O intervalo inclui zero: a melhora de colocação do bot completo é clara, mas esta amostra não demonstra melhora isolada de posicionamento.'}

## Reprodução e limites

\`node balance/bots-compare.cjs --pairs ${raw.parameters.pairs} --seed ${raw.parameters.seed} --trace --out ${data.raw.file}\`

\`node balance/bots-report.cjs ${data.raw.file}\`

Motor atual: \`${data.engineSha256}\`. Baseline executável: [cartas aprovadas com política tradicional](../../balance/baselines/2.8.0-tradicional.cjs), SHA \`${data.baselineSha256}\`. O JSON vincula fontes e bruto por SHA-256; o bruto local fica fora do pacote. A regressão de 196 pares entre núcleos permanece histórica nas regras 2.7.0. A validação atual confere catálogo/regras idênticos entre políticas e audita os lobbies 2.8.0.

O RNG real é global: políticas diferentes mudam o número de renovações e ofertas posteriores. A inversão dos lugares reduz viés de posição, mas não produz lojas idênticas após decisões divergentes. A força foi demonstrada contra esta política anterior; não garante vitórias contra jogadores humanos ou estratégia ótima. Tempos do bruto foram coletados com outras simulações em execução; não são um benchmark isolado de dispositivo.
`;
fs.writeFileSync(path.join(output,'bots.md'),md);console.log(JSON.stringify({counts,stats:data.stats,placement:data.placementImprovement,position:data.position}));
