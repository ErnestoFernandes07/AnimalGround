# Cartas no caminho da vitória — continuidade

01/12/2026. [Página](reports/cartas-percurso.html), [base portátil](reports/cartas-percurso-base.json), [dados/fontes](reports/cartas-percurso.json), [QA](reports/cartas-percurso-qa.json). **Zero novas partidas ou combates nesta entrega.**

## Pergunta respondida

Entre os jogadores que tiveram uma carta registrada durante a partida, quantos foram campeões? Cada jogador-partida conta uma vez por carta, mesmo com várias cópias ou rodadas. Há histograma dos oito lugares, taxa sem registro, diferença em pontos percentuais, média de colocação e campeões que já não tinham a carta no último campo.

Não é taxa exata de compradores: os arquivos não guardam todas as transações. Cartas podem ser geradas/descobertas; compras seguidas de jogada/venda entre fotografias podem faltar. Ausência de registro não prova ausência de compra. Ausência final não prova venda: triplas e outras saídas não são diferenciadas.

Exemplo: nos 80 lobbies, Cavalo-Marinho apareceu em **403 participações**, das quais **53 campeãs (13,15%)**. Os 53 campeões já não o tinham no último campo. Olhar só o campo final esconderia essa passagem, mas isso não prova influência causal.

## Fontes separadas

| Amostra | Participantes | Cobertura | Bruto local |
| --- | --- | --- | --- |
| 80 lobbies, seeds 8400001–8400080 | 640 Adaptativos, 80 campeões | Campo e mão entre recrutamento e combate | `simulador/execucoes/regras-280-8400001-80/rodadas.jsonl.gz` |
| 300 autônomas, seeds 12100001–12100300 | 300 Exploradores, 67 campeões | Campo por rodada e campo final | `outputs/explorador/teste-300.json` |
| 200 assistidas, seeds 12000001–12000200 | 200 Exploradores, 46 campeões | Campo por rodada e campo final | `outputs/explorador/dev01.json` até `dev10.json` |

São 580 lobbies existentes, sem misturar suas taxas. Adversários do Explorador não têm IDs das cartas por turno e ficam excluídos. Arquiteto também não oferece trajetória suficiente. As 194 intervenções e R0/R1/R2 continuam identificadas no [protocolo Explorador](explorador.md).

Motor SHA-256 `54f2678415cd553bce5a0be190da3d783966e882cfe6cb959dc060a443860b89`. A base contém hashes dos brutos/snapshots, seeds, políticas, comandos originais e catálogo congelado de 91 cartas. A página mostra 84 recrutáveis e permite sete fichas. Referências: [fases](../simulador/FASES.md) e [manifesto Explorador](../balance/explorador/frozen-v1.json).

## Contrato e índices

Base schema 1: `cards` contém ID/nome/família/tier/texto/token. Cada `dataset` tem nome/seeds/política/fontes/comando original e `players`. Participantes têm `seed`, `id`, `rank`, `final` e `observations`: união deduplicada de IDs por fase e zona (`board`, `hand`). Mão indisponível é `null`, não lista vazia. Early R1–4, mid R5–9, late R10+. Essa base permite regenerar o painel sem brutos, mas não conserva ações nem a ordem exata das rodadas.

O relatório schema 1 inclui a base, hashes do gerador/métricas/template/base, `newGames:0` e agregados do período inteiro/campo ou mão. Node e navegador usam a mesma função `summarize`.

- Elegíveis: participantes com observação na fase; período inteiro inclui todos.
- `n`: expostos à carta na zona/fase; `wins`: expostos de colocação 1; `rate = wins/n`.
- `without`, `otherWins`, `otherRate`: complemento sem registro. `delta = rate − otherRate`, não um efeito causal.
- `champions`: campeões elegíveis; `wins/champions`: participação entre campeões.
- `absentFinal`: campeões expostos sem a carta no último campo; `final`: os que a mantiveram. Soma = `wins`.
- `rankCounts`: oito contagens cuja soma é `n`; `meanRank`: colocação média; `lobbies`: seeds distintas entre expostos.
- Denominador zero: `null`/“—”. Amostra pequena: menos de 30 expostos ou dez lobbies, limiar de leitura sem garantia estatística. Não há IC neste painel.

Na coorte de 80, final é o último campo permanente observado antes de combate; no Explorador, o campo do resultado. Fotografias de mão não capturam toda passagem. Viés de sobrevivência favorece cartas avançadas; ofertas, política e composição confundem associação. Não converter diferenças em nerf/buff automático nem somar taxas entre cartas.

## Regenerar sem simular

```text
node balance/cartas-percurso/generate.cjs
node --test tests/card-journey.test.cjs tests/match-archive.test.cjs
node balance/cartas-percurso/verify.cjs CAMINHO_DO_PLAYWRIGHT
node scripts/docs-check.cjs
```

O gerador padrão só lê a base portátil e gera JSON/HTML, sem importar runners ou chamar combates. `--import` reextrai dos brutos antigos com hashes, também sem simular; exige os arquivos locais. Comandos originais de coleta são referências históricas: **não executá-los para regenerar a página**.

Página offline, sem CDN, download de dados, busca, família, tier, fase, zona, coortes e paginação. Três testes focados passaram com fixtures sintéticas. A suíte completa não foi repetida porque contém partidas. QA Edge 1440×1050 e 390×844: filtros, 84/91 cartas, histograma, paginação/download, zero erro/overflow externo; capturas revisadas.

## Partida inteira nas próximas coletas

**Atualização posterior, 01/12:** novas execuções podem usar o [simulador com GUI](../simulador/GUI.md), cinco políticas selecionáveis, compras exatas e exportação integral. Seu coletor separado em `simulador/app` passou por lobbies funcionais, equivalência sem instrumentação e QA visual. As limitações/testes do protótipo descrito abaixo continuam válidas. Nenhuma compra faltante das 580 partidas históricas foi inventada ou preenchida com esses testes.

Por solicitação do usuário, **novas coletas devem salvar a partida inteira**. [registro-integral.cjs](../simulador/registro-integral.cjs) instrumenta o motor em memória, sem editar regras/snapshots: estado inicial, antes/depois das operações reais de recrutamento, limites de decisões, posição, transições e combates completos. Inclui mão/loja/campo, ouro, atributos, IDs, RNG, compras, jogadas, vendas, descobertas, triplas e geração de loja. Projeções em estados clonados ficam excluídas.

Grava JSONL incremental, gzip ao concluir, marcador `complete`, manifesto/hashes e cópias de motor/runner/auditor/coletor. Falha conserva parcial e marcador de interrupção quando possível. Combates temporários separados do campo permanente. Exige pasta nova, recusa sobrescrita. Brutos em `simulador/execucoes` ficam locais, fora do pacote; preservar após gerar relatórios.

Comando futuro, **não executado nesta entrega**:

```text
node simulador/registro-integral.cjs --games N --seed SEMENTE_NOVA --out simulador/execucoes/NOVA_REFERENCIA
```

Validado por compilação da instrumentação e fixtures de transições/gravação/gzip/recusa de sobrescrita, **não por partida completa**. Antes da próxima coleta autorizada, verificar equivalência com o motor correspondente. Cobre Adaptativos do runner atual; outras políticas precisam integrar esse contrato antes de coletar. Coletores históricos ficam intactos por seus hashes, mas não satisfazem automaticamente a nova exigência. Não substituir o Explorador congelado nem alegar histórico retroativo inexistente.
