'use strict';
// Selected interpretation of the approved revision; raw measurements remain separate.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,sha}=require('../scripts/project-files.cjs'),E=require('../src/engine.js');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8')),write=(f,s)=>fs.writeFileSync(path.join(root,f),s);
const d=read('docs/reports/cartas-comparacao.json'),c=read('simulador/resultados/composicoes.json'),p=read('simulador/resultados/fases.json'),l=read('simulador/resultados/dados.json'),b=read('docs/reports/bots.json');
const before=read(d.sources.before.phase),after=read(d.sources.after.phase);
for(const v of [c,p,l,b])assert.equal(v.engineSha256,sha('src/engine.js'));
const n=(x,dec=1)=>x==null?'—':Number(x).toLocaleString('pt-BR',{maximumFractionDigits:dec}),pct=x=>x==null?'—':n(x*100)+'%',pp=x=>x==null?'—':(x>0?'+':'')+n(x*100),ci=x=>x?x.map(pp).join(' a '):'amostra pequena';
const table=men=>d.rows.filter(r=>r.menagerie===men&&r.id!=='formacao').map(r=>`| ${r.name} | ${pct(r.before.score)} | ${pct(r.after.score)} | ${n(r.before.combatTurns,0)} / ${n(r.after.combatTurns,0)} | ${pp(r.delta)} · [${ci(r.deltaCi95)}] |`).join('\n');
const family=d.dispersion.find(x=>!x.includeMenagerie),all=d.dispersion.find(x=>x.includeMenagerie);
write('docs/reports/cartas-comparacao.md',`# Cartas aprovadas — comparação controlada

30/11/2026. **Houve aproximação entre as composições de família, mas o equilíbrio geral ainda não está demonstrado.** A dispersão do índice de combate entre 12 composições com cobertura suficiente caiu de **${n(family.before*100)} para ${n(family.after*100)} pontos percentuais**, redução de ${pct(1-family.after/family.before)}. IC95 da diferença: ${ci(family.ci95)} pp. Incluindo cinco menageries com cobertura suficiente, passou de ${n(all.before*100)} para ${n(all.after*100)} pp; IC95 ${ci(all.ci95)} pp, incluindo zero.

São **${n(d.gamesPerVersion,0)} lobbies por versão**, mesmas seeds ${d.seedStart}–${d.seedEnd}, com a política tradicional de compras. O adaptador posterior dá contexto às novas descobertas e executa os efeitos de venda; não incorpora a busca adaptativa. A política antiga não planeja créditos de renovação gratuita. Os [dados](cartas-comparacao.json) guardam hashes, contagens, todas as linhas e intervalos. A [implementação 1–91](../propostas/implementacao-v1.md) registra o que foi aprovado.

## Composições de família no late

Índice = (vitórias + meio empate) / confrontos, excluindo ecos de eliminados. A tabela usa a composição principal exclusiva observada em cada rodada 10+. N representa lados de confrontos, não lobbies independentes. IC95 reamostra lobbies pareados, 500 vezes; não há correção de múltiplas comparações. Índices condicionais sofrem mudanças na exposição e nos oponentes; não são efeitos causais de cada carta.

| Composição | Antes | Depois | N antes / depois | Diferença e IC95 · pp |
| --- | ---: | ---: | ---: | --- |
${table(false)}

## Menageries, separadas das famílias

| Composição | Antes | Depois | N antes / depois | Diferença e IC95 · pp |
| --- | ---: | ---: | ---: | --- |
${table(true)}

Ao jogar / Insetos e Ao jogar / Menagerie têm exposição insuficiente nesta política. Não interpretar seus extremos como força ou fraqueza comprovada. A dispersão usa o mesmo conjunto de linhas com pelo menos 300 confrontos nos dois lados; não inclui Em formação. Reamostragens preservam todos os participantes/rodadas de cada seed. Após decisões diferentes, o RNG global produz lojas e trajetórias diferentes, apesar da seed inicial pareada.

## Concentração e limites

Campeões com um Dragão sozinho acima de metade da soma caíram de **${d.concentration.before.dragonOverHalf}/${d.gamesPerVersion} (${pct(d.concentration.before.dragonOverHalf/d.gamesPerVersion)}) para ${d.concentration.after.dragonOverHalf}/${d.gamesPerVersion} (${pct(d.concentration.after.dragonOverHalf/d.gamesPerVersion)})**. IC95 da diferença: ${ci(d.concentration.dragonOverHalfDeltaCi95)} pp. A participação média da maior criatura caiu de ${pct(d.concentration.before.topShare.mean)} para ${pct(d.concentration.after.topShare.mean)}; IC95 da diferença ${ci(d.concentration.topShareDeltaCi95)} pp.

A soma campeã média foi ${n(d.concentration.before.total.mean)} → ${n(d.concentration.after.total.mean)}; retirando a maior carta, ${n(d.concentration.before.withoutTop.mean)} → ${n(d.concentration.after.withoutTop.mean)}. Essas medidas não substituem vitórias: invocações, Peçonha, Escudo, Renascer e ecos convertem corpos pequenos em força durante o combate.

Felinos/Ao jogar e Aquáticos/Ao jogar se aproximaram do centro sob esta política. Aves/Ataque duplo continuam abaixo; abertura de Menagerie com Dragões continua acima. Não houve ajuste adicional de habilidades para esconder esse resultado. Os [400 lobbies com bots adaptados](../../simulador/resultados/analise-fases.md) são outra medição e ainda mostram concentração em menageries.

Antes: ${n(before.counts.rounds,0)} rodadas / ${n(d.counts.before.combats,0)} combates; depois: ${n(after.counts.rounds,0)} / ${n(d.counts.after.combats,0)}. Zero alertas de estado/limite e desempates nas duas coletas; não houve auditoria integral de todos os eventos deste protocolo. Os diagnósticos de remoção de efeito são separados do resultado dos lobbies.

## Fontes e reprodução

- Motor anterior: [2.5.0](../../balance/baselines/2.5.0.cjs), SHA ${d.beforeEngineSha256}.
- Motor das cartas aprovadas com política tradicional: [controle](../../balance/baselines/cartas-v1-controle.cjs), SHA ${d.afterEngineSha256}.
- Fases originais: [antes](historico/2.5.0/fases.json) e [depois](historico/cartas-v1-controle/fases.json). O JSON aponta os brutos locais e seus hashes. Coletores congelados ficam em balance/baselines/cartas-v1-collector.
- Reclassificação e intervalos: [compare-card-revision.cjs](../../balance/compare-card-revision.cjs); detector comum aos dois lados em [composicoes.cjs](../../simulador/composicoes.cjs).

~~~text
node balance/reproduce-card-control.cjs --version before --games 1400 --seed 2800001 --out outputs/controle-antes-novo
node balance/reproduce-card-control.cjs --version after --games 1400 --seed 2800001 --out outputs/controle-depois-novo
node balance/compare-card-revision.cjs --before outputs/controle-antes-novo/simulador/execucoes/reproducao/fases.json --after outputs/controle-depois-novo/simulador/execucoes/reproducao/fases.json
node balance/card-revision-notes.cjs
~~~

O reprodutor cria pastas novas e não substitui o motor jogável. O comparador atualiza o relatório controlado; preserve qualquer referência anterior antes de experimentar novos parâmetros. Para regenerar somente a interpretação acima, use o último comando com os JSON correspondentes. Os resultados medem estes bots e condições, sem demonstrar equilíbrio humano.
`);
const currentTable=men=>c.catalog.filter(x=>x.menagerie===men&&x.id!=='formacao').map(x=>{const r=c.phases.find(v=>v.phase==='late'&&v.id===x.id),f=c.finals.find(v=>v.id===x.id),tags=c.examples.filter(v=>v.tags.includes(x.id)).length;return `| ${x.name} | ${f.wins} | ${tags} | ${n(r.combatTurns,0)} | ${pct(r.score)} | ${r.ci95?r.ci95.map(pct).join('–'):'insuficiente'} |`;}).join('\n');
const menWins=c.finals.filter(f=>c.catalog.find(x=>x.id===f.id).menagerie).reduce((n,f)=>n+f.wins,0),hybrids=c.examples.filter(x=>x.tags.length>1).length,late=p.phases.find(x=>x.id==='late');
const topCards=p.cards.filter(r=>r.phase==='late').sort((a,b)=>b.championPresence-a.championPresence).slice(0,8);
const phaseRows=p.phases.map(r=>`| ${r.name} | ${n(r.playerTurns,0)} | ${n(r.meanTier)} | ${n(r.meanBody)} | ${pct(r.lowerBodyWins/r.lowerBodyTurns)} (${n(r.lowerBodyTurns,0)}) |`).join('\n');
write('simulador/resultados/analise-fases.md',`# Resultados 2.7.0 — cartas aprovadas e bots adaptados

30/11/2026. **As composições continuam desiguais nesta política.** ${menWins}/${c.counts.games} campeões (${pct(menWins/c.counts.games)}) foram classificados como menagerie. Isso fica separado de família predominante; ${hybrids} campeões apresentaram mais de um núcleo reconhecido. O [dashboard de composições](composicoes.html) permite ver categoria principal e tags híbridas; o [dashboard de cartas](fases.html) mantém frequência por turno, uso antes da venda, chaves e pivôs.

Motor SHA-256: ${p.engineSha256}. Fontes: [JSON por fases](fases.json), [JSON de composições](composicoes.json), [TXT de composições](composicoes-resumo.txt), [protocolo](../COMPOSICOES.md) e [conferência do bruto](verificacao-coleta.json). Os [históricos 2.6.0](../../docs/reports/historico/2.6.0/README.md) e [2.5.0](../../docs/reports/historico/2.5.0/README.md) não são resultados deste motor.

## Amostra

**${c.counts.games} lobbies**, seeds ${p.parameters.seedStart}–${p.parameters.seedStart+c.counts.games-1}; **${n(p.counts.playerTurns,0)} jogador/rodadas, ${n(p.counts.rounds,0)} rodadas e ${n(p.counts.combats,0)} combates**. Zero alertas de estado/limite/desempates. Outros ${n(p.counts.counterfactualCombats,0)} combates diagnósticos usam até 32 snapshots por carta/fase, oito sementes e ambos os lados. São diagnósticos separados, não novos lobbies.

Esta amostra não audita todos os eventos. Os [${l.stats.games} lobbies auditados](index.html), seeds ${l.parameters.seedStart}–${l.parameters.seedStart+l.stats.games-1}, tiveram ${n(l.stats.rounds,0)} rodadas e ${n(l.stats.auditedCombats,0)} combates auditados, zero alertas. Os [${b.counts.lobbies} lobbies reservados dos bots](../../docs/reports/bots.md) tiveram outros ${n(b.counts.auditedCombats,0)} auditados. Não somar protocolos para produzir uma taxa única.

## Resultado por composição

Índice = vitória + meio empate, dividido pelo número de confrontos no late. Categoria principal é exclusiva; “como núcleo” inclui híbridos e não pode ser somada entre linhas. As colunas de campeões são exposição final, não taxa de sucesso de uma estratégia imposta. IC95 reamostra lobbies, 300 vezes. Abaixo de 30 confrontos ou dez lobbies, a estimativa é marcada como insuficiente.

| Composição de família | Campeões principais | Campeões como núcleo | N late | Índice late | IC95 |
| --- | ---: | ---: | ---: | ---: | --- |
${currentTable(false)}

| Menagerie | Campeões principais | Campeões como núcleo | N late | Índice late | IC95 |
| --- | ---: | ---: | ---: | ---: | --- |
${currentTable(true)}

**Retornos / Menagerie · Aves** é a categoria principal mais frequente, seguida de **Ao morrer / Menagerie**. Garça, Bisão, invocadores e ecos aparecem em combinações híbridas; não são uma “classe Neutros”. A abertura de Rubi/Cervo também tem índice alto. Felinos/Ao jogar, Felinos/Ao morrer e Insetos/Ao jogar tiveram pouca exposição; a busca curta pode subestimar ciclos futuros. Aquáticos/Ao jogar têm mais exposição, mas índice baixo nesta amostra. Essas evidências pedem separar qualidade das decisões, custo de montagem e força das cartas, antes de outro balanceamento.

A [comparação controlada das cartas](../../docs/reports/cartas-comparacao.md) usou 1.400 lobbies por versão com outra política e mostrou aproximação entre famílias. Não transferir aqueles índices para esta tabela: o adversário, as escolhas e as trajetórias mudaram.

## Early, mid e late

| Fase | Jogador/rodadas | Taverna média | Soma média | Vitórias com menor soma · N |
| --- | ---: | ---: | ---: | --- |
${phaseRows}

No late, campos com menos atributos venceram **${n(late.lowerBodyWins,0)}/${n(late.lowerBodyTurns,0)} (${pct(late.lowerBodyWins/late.lowerBodyTurns)})** dos confrontos desiguais. Com pelo menos 25% menos atributos, venceram ${n(late.lower25Wins,0)}/${n(late.lower25Turns,0)} (${pct(late.lower25Wins/late.lower25Turns)}). Atributos não bastam para comparar invocação, Peçonha, Escudo, Renascer e multiplicadores.

Soma permanente campeã média **${n(p.champions.total.mean)}**, mediana ${n(p.champions.total.median)}; sem a maior carta, média ${n(p.champions.withoutTop.mean)}. A maior criatura responde em média por ${pct(p.champions.topShare.mean)}. Dragão foi a maior em ${p.champions.dragonLargest}/${c.counts.games} e sozinho passou de metade em **${p.champions.dragonOverHalf}/${c.counts.games} (${pct(p.champions.dragonOverHalf/c.counts.games)})**. A queda observada sob a política tradicional não deve ser confundida com este número dos bots adaptativos.

## Cartas no percurso campeão

Presença conta jogador/rodadas no campo, uma vez por carta mesmo com múltiplas cópias. Inclui cartas que saíram antes da formação final. Cada fase tem seu denominador; campeões vivem mais, e o indicador não mede contribuição causal.

| Carta · late | Presença nos turnos campeões | Nos demais | Usada e ausente no final / campeões que usaram |
| --- | ---: | ---: | ---: |
${topCards.map(r=>`| ${E.getCard(r.id).name} | ${pct(r.championPresence)} | ${pct(r.nonChampionPresence)} | ${r.championAbsentAtFinal}/${r.championLobbies} |`).join('\n')}

O JSON de fases conserva as **252 linhas recrutável/fase**, frequências na mão/campo, deltas ajustados por rodada/taverna, buffs retidos por origem, oportunidades dos quatro ecos, entrada de T6 e permanência após duas rodadas. O ajuste não elimina composição, qualidade do jogador ou sobrevivência. Para Sagui, buff Ao jogar retido é somente proxy de oportunidade, sem contagem completa de ativações/geração.

## Próximas investigações, sem novos ajustes aplicados

1. Medir ciclos de Felinos, Aquáticos e Insetos com recrutamento dirigido e adversários variados, distinguindo acesso à composição de força quando montada.
2. Examinar Garça/Bisão e parceiros com remoção pareada, incluindo efeitos temporários e invocações; não usar apenas soma final ou presença entre campeões.
3. Comparar custo, momento do pivô e tempo de retorno dos T6. Preferir seeds novas e amostras por composição antes de alterar coeficientes/cartas.
4. Preservar classificação exclusiva e tags híbridas, publicar cobertura e conferir escolhas mal avaliadas nos TXT. Não forçar o bot a ganhar com uma classe para preencher o relatório.

As 34 mudanças aprovadas e o Alevino foram implementados; não houve outro rebalanceamento a partir deste teste reservado. Zero alertas cobre apenas os invariantes verificados. A evidência é de bots, não de jogadores humanos ou estratégia ótima.
`);
console.log(JSON.stringify({controlledFamilySpread:[family.before,family.after],menagerieChampions:menWins,hybridChampions:hybrids,lowerBodyWins:late.lowerBodyWins,lateLowerBodyTurns:late.lowerBodyTurns}));
