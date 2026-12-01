# Resultados atuais — 2.8.0

30/11/2026. As quatro descobertas econômicas e as regras novas estão no motor **54f2678415cd553bce5a0be190da3d783966e882cfe6cb959dc060a443860b89**. A coleta usa campo padrão de **sete** animais; tempo não limita os bots headless. [Dashboard por composição](composicoes.html), [cartas por fase](fases.html), [JSON](fases.json), [TXT](composicoes-resumo.txt). Menagerie é uma categoria própria, sem confusão com família predominante.

## Amostra e interpretação

80 lobbies, seeds 8400001–8400080: 7.223 jogador/rodadas, 3.710 combates e 1.131 rodadas. 0 alertas de estado/limite e 0 desempates. Outros 13.936 combates diagnósticos são separados. Early = R1–4, mid = R5–9, late = R10+.

Menageries foram 64/80 campeões (80%). A soma campeã média foi 251,1; retirando a maior criatura, 150,4. Isso não demonstra equilíbrio. Estratégias com pouca exposição continuam marcadas como insuficientes. Não comparar diretamente esses percentuais aos 400 lobbies 2.7.0: cartas, sementes e amostra são diferentes.

| Composição principal | Campeões | Índice late | Confrontos late |
| --- | ---: | ---: | ---: |
| Ao jogar / Felinos | 0 | amostra insuficiente | 5 |
| Ao morrer / Felinos | 0 | amostra insuficiente | 0 |
| Fim do turno / Canídeos | 3 | 47,8% | 46 |
| Início do combate / Canídeos | 0 | amostra insuficiente | 13 |
| Ao morrer / Canídeos | 1 | 40,6% | 69 |
| Ao morrer / Insetos | 2 | 38,1% | 172 |
| Início do combate / Insetos | 7 | 55,2% | 115 |
| Ao jogar / Insetos | 0 | amostra insuficiente | 0 |
| Ao jogar / Aquáticos | 0 | amostra insuficiente | 18 |
| Ao morrer / Aquáticos | 1 | amostra insuficiente | 17 |
| Início + Ataque duplo / Aves | 0 | amostra insuficiente | 15 |
| Invocação + Renascer / Aves | 2 | amostra insuficiente | 23 |
| Fim do turno / Dragões | 0 | amostra insuficiente | 26 |
| Ao jogar / Menagerie · Dragões | 18 | 55,4% | 212 |
| Início do combate / Menagerie · Dragões | 4 | 64,1% | 78 |
| Renascer / Menagerie · Aves | 18 | 61,1% | 211 |
| Ao morrer / Menagerie | 24 | 51,6% | 312 |
| Fim do turno / Menagerie | 0 | amostra insuficiente | 1 |
| Ao jogar / Menagerie | 0 | amostra insuficiente | 0 |
| Tempo / Em formação | 0 | 15,7% | 35 |

Índice = (vitórias + meio empate) / confrontos. Campeões principais são categorias exclusivas; núcleos híbridos do dashboard se sobrepõem. Frequência de carta contempla o percurso, incluindo cartas vendidas antes do campo final. Não é contribuição causal. Atributos mobilizados do painel de combate são uma medida diferente dos atributos permanentes desta tabela.

## Protocolos separados

- 28 lobbies integralmente auditados, seeds 8200001–8200028: 1.291 combates, 0 alertas. [Resultados](index.html).
- 24 lobbies, quatro por limite 5–10: 1.116 combates auditados, 0 alertas. [Dados dos limites](../../docs/reports/limites-campo.json). Cobertura funcional, sem conclusão de equilíbrio entre tamanhos.
- 24 lobbies 4 × 4, seeds 8800001–8800012, lugares invertidos: 24 campeões adaptativos e 0 tradicionais. Mesmo catálogo 2.8.0; o tradicional não planeja renovações grátis. 1095 combates auditados, 0 alertas. [Relatório](../../docs/reports/bots.md). São somente 12 pares de seeds; não evidência de equilíbrio humano.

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
