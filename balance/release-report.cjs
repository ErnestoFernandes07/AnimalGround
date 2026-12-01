'use strict';
// Current release notes are derived from the published cohorts, never old totals.
const fs=require('node:fs'),{root,sha}=require('../scripts/project-files.cjs'),path=require('node:path');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8')),write=(f,t)=>fs.writeFileSync(path.join(root,f),t);
const f=read('simulador/resultados/fases.json'),c=read('simulador/resultados/composicoes.json'),l=read('simulador/resultados/dados.json'),b=read('docs/reports/bots.json'),limits=read('docs/reports/limites-campo.json'),revision=read('docs/propostas/economia-2.8.0.json');
for(const d of [f,c,l,b,limits])if(d.engineSha256!==sha('src/engine.js'))throw Error('Coorte de outro motor.');
const catalog=require('../simulador/composicoes.cjs').CATALOG,n=x=>Number(x).toLocaleString('pt-BR',{maximumFractionDigits:1}),name=id=>catalog.find(c=>c.id===id)?.name||id;
const menagerie=c.finals.filter(r=>catalog.find(v=>v.id===r.id)?.menagerie).reduce((v,r)=>v+r.wins,0);
write('docs/propostas/economia-2.8.0.md',`# Descobertas econômicas — 2.8.0

30/11/2026. Autorizado pelo pedido de mais habilidades econômicas, inclusive substituir habilidades existentes. Confirmação do usuário: receber **uma carta escolhendo entre três**. São quatro alterações, sem aumentar o catálogo (84 recrutáveis + sete fichas).

| Carta T2 | Antes | Depois | Nova habilidade |
| --- | --- | --- | --- |
${revision.entries.map(r=>`| ${r.after.name} | ${r.before.attack}/${r.before.health} | ${r.after.attack}/${r.after.health} | ${r.after.text} |`).join('\n')}

Coruja troca o pequeno buff de diversidade por acesso a Aves; Libélula troca dois buffs por escolha de Insetos. Água-Viva e Areia trocam dano ao morrer por recursos futuros. As duas primeiras pagam com corpo bem menor pelo recurso imediato; as duas últimas têm corpo 2/2 e dependem de morrer e sobreviver até outro recrutamento. Famílias elegíveis incluem cartas de todas as famílias.

Cada ativação normal permite uma escolha entre três opções distintas, até T2 e sem a própria geradora. Douradas dão duas descobertas independentes; Sagui repete Ao jogar e Tatu repete Último suspiro enquanto vivo. Renascer pode permitir outro suspiro, respeitando a capacidade do campo. O teto de tier não dobra. A mão reserva no máximo dez vagas; escolhas de mortes reais ficam para a próxima taverna. Simulações de bots e do painel nunca concedem essas recompensas à partida.

As outras 87 definições foram preservadas. [Dados antes/depois](economia-2.8.0.json), [referência 2.7.0](../../balance/baselines/2.7.0.cjs), [resultados atuais](../../simulador/resultados/analise-fases.md). As medições atuais conferem funcionamento e exposição; não há controle pareado que prove melhora de equilíbrio causada por estas quatro mudanças.
`);
write('simulador/resultados/analise-fases.md',`# Resultados atuais — 2.8.0

30/11/2026. As quatro descobertas econômicas e as regras novas estão no motor **${f.engineSha256}**. A coleta usa campo padrão de **sete** animais; tempo não limita os bots headless. [Dashboard por composição](composicoes.html), [cartas por fase](fases.html), [JSON](fases.json), [TXT](composicoes-resumo.txt). Menagerie é uma categoria própria, sem confusão com família predominante.

## Amostra e interpretação

${f.counts.games} lobbies, seeds ${f.parameters.seedStart}–${f.parameters.seedStart+f.counts.games-1}: ${n(f.counts.playerTurns)} jogador/rodadas, ${n(f.counts.combats)} combates e ${n(f.counts.rounds)} rodadas. ${f.counts.alerts} alertas de estado/limite e ${f.counts.tiebreaks} desempates. Outros ${n(f.counts.counterfactualCombats)} combates diagnósticos são separados. Early = R1–4, mid = R5–9, late = R10+.

Menageries foram ${menagerie}/${f.counts.games} campeões (${n(100*menagerie/f.counts.games)}%). A soma campeã média foi ${n(f.champions.total.mean)}; retirando a maior criatura, ${n(f.champions.withoutTop.mean)}. Isso não demonstra equilíbrio. Estratégias com pouca exposição continuam marcadas como insuficientes. Não comparar diretamente esses percentuais aos 400 lobbies 2.7.0: cartas, sementes e amostra são diferentes.

| Composição principal | Campeões | Índice late | Confrontos late |
| --- | ---: | ---: | ---: |
${c.finals.map(r=>{const v=c.phases.find(x=>x.id===r.id&&x.phase==='late');return `| ${name(r.id)} | ${r.wins} | ${v?.ci95?n(100*v.score)+'%':'amostra insuficiente'} | ${v?.combatTurns||0} |`;}).join('\n')}

Índice = (vitórias + meio empate) / confrontos. Campeões principais são categorias exclusivas; núcleos híbridos do dashboard se sobrepõem. Frequência de carta contempla o percurso, incluindo cartas vendidas antes do campo final. Não é contribuição causal. Atributos mobilizados do painel de combate são uma medida diferente dos atributos permanentes desta tabela.

## Protocolos separados

- ${l.stats.games} lobbies integralmente auditados, seeds ${l.parameters.seedStart}–${l.parameters.seedStart+l.stats.games-1}: ${n(l.stats.auditedCombats)} combates, ${l.stats.alerts} alertas. [Resultados](index.html).
- ${limits.games} lobbies, quatro por limite 5–10: ${n(limits.combats)} combates auditados, ${limits.alerts} alertas. [Dados dos limites](../../docs/reports/limites-campo.json). Cobertura funcional, sem conclusão de equilíbrio entre tamanhos.
- ${b.counts.lobbies} lobbies 4 × 4, seeds ${b.parameters.seed}–${b.parameters.seed+b.parameters.pairs-1}, lugares invertidos: ${b.stats.search.wins} campeões adaptativos e ${b.stats.legacy.wins} tradicionais. Mesmo catálogo 2.8.0; o tradicional não planeja renovações grátis. ${b.counts.auditedCombats} combates auditados, ${b.counts.alerts} alertas. [Relatório](../../docs/reports/bots.md). São somente ${b.parameters.pairs} pares de seeds; não evidência de equilíbrio humano.

O [histórico 2.7.0](../../docs/reports/historico/2.7.0/README.md) preserva a amostra anterior. A [comparação de cartas 2.5→2.7](../../docs/reports/cartas-comparacao.md) é histórica e não mede estas quatro descobertas. Nenhuma habilidade adicional foi ajustada para melhorar os números deste teste.

## Reprodução

~~~text
node simulador/analise-fases.cjs --games 80 --seed 8400001 --samples 8 --combat-seeds 4 --out simulador/execucoes/regras-280-8400001-80 --publish
node simulador/simular.cjs --games 28 --seed 8200001 --trace-games all --out simulador/execucoes/regras-280-8200001-28 --publish
node balance/verify-rule-lobbies.cjs
node simulador/composicoes-relatorio.cjs
node balance/release-report.cjs
~~~

Brutos compactos e motores executados ficam nas pastas de execução; não entram no pacote GitHub. [Protocolo](../METODO.md), [fases](../FASES.md) e [composições](../COMPOSICOES.md) orientam novas análises. Os rótulos iniciais dos bots não obrigam compras de uma família.
`);
console.log(JSON.stringify({version:'2.8.0',games:f.counts.games,menagerie,ruleLobbies:limits.games,audited:limits.combats}));
