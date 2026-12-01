# Cartas aprovadas — comparação controlada

30/11/2026. **Houve aproximação entre as composições de família, mas o equilíbrio geral ainda não está demonstrado.** A dispersão do índice de combate entre 12 composições com cobertura suficiente caiu de **9,2 para 7,3 pontos percentuais**, redução de 20%. IC95 da diferença: -2,9 a -0,7 pp. Incluindo cinco menageries com cobertura suficiente, passou de 10,1 para 9,8 pp; IC95 -1,4 a +0,7 pp, incluindo zero.

São **1.400 lobbies por versão**, mesmas seeds 2800001–2801400, com a política tradicional de compras. O adaptador posterior dá contexto às novas descobertas e executa os efeitos de venda; não incorpora a busca adaptativa. A política antiga não planeja créditos de renovação gratuita. Os [dados](cartas-comparacao.json) guardam hashes, contagens, todas as linhas e intervalos. A [implementação 1–91](../propostas/implementacao-v1.md) registra o que foi aprovado.

## Composições de família no late

Índice = (vitórias + meio empate) / confrontos, excluindo ecos de eliminados. A tabela usa a composição principal exclusiva observada em cada rodada 10+. N representa lados de confrontos, não lobbies independentes. IC95 reamostra lobbies pareados, 500 vezes; não há correção de múltiplas comparações. Índices condicionais sofrem mudanças na exposição e nos oponentes; não são efeitos causais de cada carta.

| Composição | Antes | Depois | N antes / depois | Diferença e IC95 · pp |
| --- | ---: | ---: | ---: | --- |
| Ao jogar / Felinos | 38,1% | 43,9% | 2.404 / 2.925 | +5,8 · [+2,7 a +8,8] |
| Ao morrer / Felinos | 39,9% | 45,3% | 642 / 725 | +5,4 · [+0,4 a +10,3] |
| Fim do turno / Canídeos | 60% | 62,3% | 3.031 / 3.081 | +2,4 · [-0,2 a +5,2] |
| Início do combate / Canídeos | 64,7% | 63,3% | 855 / 990 | -1,3 · [-5,8 a +3,2] |
| Ao morrer / Canídeos | 57,8% | 56,7% | 1.834 / 1.907 | -1,1 · [-4,4 a +2,2] |
| Ao morrer / Insetos | 59,3% | 55% | 1.141 / 1.181 | -4,3 · [-8,3 a -0] |
| Início do combate / Insetos | 55,9% | 53,4% | 1.842 / 1.835 | -2,6 · [-6 a +0,9] |
| Ao jogar / Insetos | 0% | 0% | 1 / 2 | 0 · [amostra pequena] |
| Ao jogar / Aquáticos | 50,2% | 54,6% | 3.389 / 3.390 | +4,5 · [+1,9 a +6,8] |
| Ao morrer / Aquáticos | 51,3% | 49,7% | 1.200 / 1.229 | -1,6 · [-5,5 a +2,3] |
| Início + Ataque duplo / Aves | 37,1% | 37,3% | 1.471 / 1.530 | +0,1 · [-3,3 a +3,5] |
| Invocação + Renascer / Aves | 46,3% | 52% | 724 / 762 | +5,7 · [+0,1 a +11,1] |
| Fim do turno / Dragões | 61,2% | 58,6% | 6.682 / 6.174 | -2,6 · [-4,1 a -1,1] |

## Menageries, separadas das famílias

| Composição | Antes | Depois | N antes / depois | Diferença e IC95 · pp |
| --- | ---: | ---: | ---: | --- |
| Ao jogar / Menagerie · Dragões | 52,4% | 51,8% | 1.833 / 1.959 | -0,6 · [-3,9 a +3] |
| Início do combate / Menagerie · Dragões | 68% | 70,4% | 577 / 680 | +2,3 · [-2,7 a +7,8] |
| Renascer / Menagerie · Aves | 61,5% | 63,6% | 330 / 345 | +2,1 · [-5,7 a +9,2] |
| Ao morrer / Menagerie | 54% | 54,5% | 919 / 1.107 | +0,5 · [-3,7 a +5,1] |
| Fim do turno / Menagerie | 32,4% | 29,4% | 754 / 641 | -3 · [-7,9 a +2,3] |
| Ao jogar / Menagerie | 20% | 58,3% | 10 / 12 | +38,3 · [amostra pequena] |

Ao jogar / Insetos e Ao jogar / Menagerie têm exposição insuficiente nesta política. Não interpretar seus extremos como força ou fraqueza comprovada. A dispersão usa o mesmo conjunto de linhas com pelo menos 300 confrontos nos dois lados; não inclui Em formação. Reamostragens preservam todos os participantes/rodadas de cada seed. Após decisões diferentes, o RNG global produz lojas e trajetórias diferentes, apesar da seed inicial pareada.

## Concentração e limites

Campeões com um Dragão sozinho acima de metade da soma caíram de **226/1400 (16,1%) para 116/1400 (8,3%)**. IC95 da diferença: -10,3 a -5,4 pp. A participação média da maior criatura caiu de 38% para 35,6%; IC95 da diferença -3,2 a -1,5 pp.

A soma campeã média foi 245 → 243,8; retirando a maior carta, 147 → 152,4. Essas medidas não substituem vitórias: invocações, Peçonha, Escudo, Renascer e ecos convertem corpos pequenos em força durante o combate.

Felinos/Ao jogar e Aquáticos/Ao jogar se aproximaram do centro sob esta política. Aves/Ataque duplo continuam abaixo; abertura de Menagerie com Dragões continua acima. Não houve ajuste adicional de habilidades para esconder esse resultado. Os [400 lobbies históricos com bots adaptados](historico/2.7.0/fases.json) são outra medição e ainda mostram concentração em menageries.

Antes: 22.749 rodadas / 73.332 combates; depois: 22.809 / 73.846. Zero alertas de estado/limite e desempates nas duas coletas; não houve auditoria integral de todos os eventos deste protocolo. Os diagnósticos de remoção de efeito são separados do resultado dos lobbies.

## Fontes e reprodução

- Motor anterior: [2.5.0](../../balance/baselines/2.5.0.cjs), SHA 38f6129ffff9edef08ae2dc7af734a5a12f1e6240bbafef8a1d15b7ad0845a31.
- Motor das cartas aprovadas com política tradicional: [controle](../../balance/baselines/cartas-v1-controle.cjs), SHA 62d6e0f321c7649c9ceb47955ee85a62a64377e5e553bdf15e52650d30b5c6da.
- Fases originais: [antes](historico/2.5.0/fases.json) e [depois](historico/cartas-v1-controle/fases.json). O JSON aponta os brutos locais e seus hashes. Coletores congelados ficam em balance/baselines/cartas-v1-collector.
- Reclassificação e intervalos: [compare-card-revision.cjs](../../balance/compare-card-revision.cjs); detector comum aos dois lados em [composicoes.cjs](../../simulador/composicoes.cjs).

~~~text
node balance/reproduce-card-control.cjs --version before --games 1400 --seed 2800001 --out outputs/controle-antes-novo
node balance/reproduce-card-control.cjs --version after --games 1400 --seed 2800001 --out outputs/controle-depois-novo
node balance/compare-card-revision.cjs --before outputs/controle-antes-novo/simulador/execucoes/reproducao/fases.json --after outputs/controle-depois-novo/simulador/execucoes/reproducao/fases.json
node balance/card-revision-notes.cjs
~~~

O reprodutor cria pastas novas e não substitui o motor jogável. O comparador atualiza o relatório controlado; preserve qualquer referência anterior antes de experimentar novos parâmetros. Para regenerar somente a interpretação acima, use o último comando com os JSON correspondentes. Os resultados medem estes bots e condições, sem demonstrar equilíbrio humano.
