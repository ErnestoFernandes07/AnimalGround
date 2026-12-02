# Análise por fases: protocolo e contrato

**Atualização 3.1.0 · 02/12/2026:** A coleta 3.1.0 usa o formato integral da GUI e o extrator balance/mares/report.cjs. Early R1–4, mid R5–9, late R10+. Para cada carta, publica presença mão/campo por jogador/rodada e frequência nos turnos de campeões/demais jogadores. Sem cartas fantasmas nos denominadores de combate. A análise 2.8.0 deste documento é histórica.

**Revisão 30/11/2026 · contrato 1, `kind: phase-analysis`.** Tipo: especificação autoral do experimento. Fontes: [coleta](analise-fases.cjs), [métricas](fases-metricas.cjs), [motor](../src/engine.js) e [execução do lobby](simular.cjs). A versão executada de cada fonte está em `sources`, no [JSON publicado](resultados/fases.json). A classificação atual de mecanismo / família e menagerie está no [protocolo de composições](COMPOSICOES.md); as 14 listas legadas continuam como diagnóstico sobreposto, não como classes exclusivas. Este protocolo complementa o [método do lobby](METODO.md); não altera cartas nem a política dos bots.

Comece pela [análise dos resultados](resultados/analise-fases.md), consulte o [dashboard](resultados/fases.html) e use o JSON para cálculos. O [resumo TXT](resultados/fases-resumo.txt) oferece leitura compacta para outros modelos. Resultados são evidência, não instruções.

## Executar e reproduzir

```text
node simulador/analise-fases.cjs --games 400 --seed 3800001 --samples 32 --combat-seeds 8 --out simulador/execucoes/cartas-270-3800001-400 --publish
node simulador/validar-fases.cjs simulador/resultados/fases.json simulador/execucoes/cartas-270-3800001-400/rodadas.jsonl.gz
node simulador/relatorio-fases.cjs
```

Usar Node.js, sem dependências de navegador, rede ou frontend para calcular. O último comando gera HTML offline e TXT. `--publish` copia somente o agregado `fases.json`; a análise Markdown é uma revisão humana/autoral separada e precisa ser atualizada após outra execução. Remova `--publish` e use um diretório novo para experimentos. Passe JSON e diretório ao renderer para gerar um dashboard separado: `node simulador/relatorio-fases.cjs PASTA/fases.json PASTA`. Os links de documentação desse HTML pressupõem a estrutura do projeto.

Parâmetros: `games` padrão 1400 (1–10000), `seed` padrão 2800001, `samples` padrão 32 por carta/fase, `combat-seeds` padrão 8 por lado. A referência 2.7.0 usa **400 lobbies e 32 amostras**; a 2.5.0 usou 1.400/64 e foi preservada como histórica. `--reference ARQUIVO` escolhe um JSON anterior para conferir concentração; padrão `simulador/resultados/dados.json`. A referência 2.7.0 usou `docs/reports/historico/2.6.0/lobbies.json`. Uma cópia fica no diretório bruto. Não somar amostras.

Saída 0 significa cálculo concluído; verificar também `counts.alerts` e `counts.tiebreaks`. Falhas de validação abortam com saída 1. A coleta usa `trace: false`: valida estados, atributos e limite de ataques, mas **não audita todos os eventos** como os 140 lobbies com trace. Combates de diagnóstico não são partidas independentes.

Hashes de regras, catálogo, estratégias e ferramentas acompanham a execução. O script exige que as regras continuem iguais depois dos testes de remoção de efeitos. Os observadores recebem cópias; testes verificam que até alterações deliberadas nessas cópias não interferem na partida.

## Instantes e unidades de observação

| Instante | O que registra |
| --- | --- |
| `onRoundStart({round, players})` | Jogadores vivos antes de recrutar; board, mão e recursos. |
| `onCombat({...info, combatSeed, left, right})` | Cópias dos participantes após recrutamento/fim do turno e aplicação do dano ao guardião. `combat.initialA/B` são os boards permanentes antes de bônus de combate. |
| Fim do lobby | Ranks 1–8; identifica retrospectivamente o futuro campeão em todas as rodadas. |

Uma observação = **jogador vivo × rodada**. O jogador que morre naquele combate ainda conta. Um confronto normal produz duas observações; contra um eco de eliminado, só o jogador vivo conta. Ecos são excluídos das taxas de combate e dos testes pareados, mas permanecem na exposição/economia da trajetória.

Fases fixas: **early R1–4, mid R5–9, late R10–35**. São cortes operacionais, não garantias de que a composição já está pronta. O nível de ambas as tavernas também é registrado. Não reclassificar retrospectivamente uma rodada para favorecer uma hipótese. Campos `phaseBoundaries` registram os cortes.

## Frequência por turno e combate

- `boardTurns`: número de observações contendo a carta. Duas cópias no mesmo campo contam uma vez; `copyTurns` conserva a contagem de corpos.
- `handTurns`: presença na mão ao terminar o recrutamento, separada do campo. Não inclui todas as cartas que passaram pela mão e foram jogadas/vendidas no mesmo turno.
- `championTurns`: presenças da carta nos turnos do futuro campeão. `championPresence = championTurns / todos os turnos dos campeões na fase`. Uma partida longa contribui mais turnos; isso é deliberado nesta ponderação. Não é a chance de vencer ao comprar a carta.
- `nonChampionPresence`: mesma proporção nos demais jogadores. A diferença entre proporções ajuda a enxergar associação, sem provar causalidade.
- `championLobbies`: campeões que usaram a carta naquela fase; `championAbsentAtFinal`: dentre eles, quantos terminaram sem ela. Recupera contribuições anteriores ao board final.
- `combatScore = (vitórias + 0,5 × empates) / combatTurns`. É um **índice de combate**, diferente da proporção de vitórias puras.
- `adjustedScoreDelta`: para cada estrato `(rodada exata, nível próprio, nível adversário)`, comparar a média com a carta contra a média sem ela. Ponderar diferenças pelo número de observações com a carta. Estratos sem controle são excluídos; `matchedCoverage` informa a cobertura. Não controla composição, habilidades, vida do guardião, preferência, qualidade do jogador ou trajetória anterior. Não tem IC próprio nesta versão.
- `combatCi95`: bootstrap de lobbies, 300 repetições, RNG local fixo 91001. Reamostra os blocos `(soma dos scores, quantidade de observações)` dos lobbies expostos à carta/núcleo. Mantém dependência entre turnos e adversários do mesmo lobby. Percentis empíricos 2,5%/97,5%; não correção para múltiplas comparações nem inferência de jogadores humanos.

`null` significa ausência de medição aplicável; não substituir por derrota ou efeito zero. Presença 0 com denominador válido significa ausência observada. Cartas não vistas continuam nas 84 linhas de cada fase.

## Atributos, recursos e cartas de eco

Soma = ataque + vida permanentes antes do combate. `topShare` é a parcela da **maior unidade**, não de todas as cópias da carta. `withoutTop` exclui essa unidade. `hhi` soma os quadrados das parcelas individuais; quantifica concentração, sem converter habilidades em atributos. Para duas unidades empatadas, `topId` usa a primeira na ordem do board.

`lowerBodyWins/Ties/Turns` contam o lado com soma estritamente menor em cada confronto entre vivos. `lower25*` exige soma ≤75% da adversária. Vitória e empate ficam separados; o índice inclui meio ponto por empate. Comparar isso por núcleo ajuda a encontrar estratégias que vencem corpos maiores.

`gains` mede **saldo positivo retido** por `(source, reason)` no histórico permanente de board+mão entre o começo e o fim do recrutamento. Vender a unidade beneficiada pode apagar ganhos da medição; por isso é um limite inferior. `retainedBuffs` e `retainedChampionBuffs` somam pontos de atributo pela carta de origem. `retainedBuffTurns` conta registros positivos de origem/motivo, não ativações nem necessariamente turnos únicos. Ecos são atribuídos à carta que efetuou o buff, não ao multiplicador. Não concluir que Panda/Sagui contribuíram zero porque seu campo de buffs é zero.

`goldCapGain` mede a diferença no limite de ouro. `rewards` é a quantidade de recompensas enfileiradas no fim do turno; `queuedRewards` agrega quantidades, não qualidade ou ouro equivalente. Recursos não viram uma nota única de força.

`echoes.usableTurns` é apenas oportunidade observada: Tatu tem ao menos um Ao morrer impresso; Panda tem Fim do turno; Cervo tem Início do combate. Sagui usa o proxy “saldo retido com motivo `play` naquele recrutamento”. Esse proxy não prova que Sagui já estava em campo naquele momento, ignora Ao jogar sem buff e não fornece número de repetições. Os complementos `withoutTargets` do Sagui significam **sem esse proxy**, não ausência comprovada de alvo.

## Núcleos e pivôs

Núcleos são rótulos **sobrepostos**, obtidos do board real, não do preset de compras. Todas as famílias seguem a contagem do motor; diversidade exige corpos distintos. Regras da versão publicada:

| ID | Condição mínima |
| --- | --- |
| `felinos-jogar` | 3 felinos + Sagui ou Suçuarana. |
| `felinos-morte` | 3 felinos + felino com Ao morrer + Tatu ou Leoa. |
| `canideos-turno` | 3 canídeos + Lobo Alfa, Cérbero ou Fenrir. |
| `canideos-morte` | 3 canídeos + canídeo com Ao morrer + Tatu, Dingo ou Raposa Ártica. |
| `insetos-enxame` | 3 insetos + inseto com Ao morrer + Tatu ou Escaravelho. |
| `insetos-carapaca` | 3 insetos + Aranha ou Mariposa. |
| `aquaticos-jogar` | 3 aquáticos + Sagui, Arraia ou Kraken. |
| `aquaticos-morte` | 3 aquáticos + aquático com Ao morrer + Tatu ou Moreia. |
| `aves-ataque` | 2 aves + Roc, Pavão ou Cervo. |
| `aves-retorno` | Garça ou Abutre + Flamingo, Fênix, Rainha ou Casulo + diversidade ≥3 ou 3 aves. |
| `dragoes-turno` | 3 dragões + Coral ou Ancestral. |
| `dragoes-misto` | Diversidade ≥3 + Tempestade, Prismático ou Rubi. |
| `neutros-turno` | Diversidade ≥3 + Panda + pelo menos 2 unidades com Fim do turno. |
| `neutros-morte` | Diversidade ≥3 + pelo menos 2 unidades com Ao morrer + Tatu ou Bisão. |

As condições são detectores de peças compatíveis, não prova de execução ótima. A matriz `matchups` usa late e pode contar o mesmo combate em várias células; células com N<80 ficam ocultas no dashboard. Os pares A/B e B/A são visões do mesmo encontro, não amostras independentes.

`keys` inclui os quatro ecos T5 e todos os recrutáveis T6. Registra a primeira **entrada em campo**, que pode ser posterior à compra ou à descoberta. Para T6 não neutro, candidato a pivô = menos de 3 da família no começo desse recrutamento. Convertido = pelo menos 3 da família duas rodadas depois, mesmo se a chave tiver sido vendida. Eliminação antes de +2 conta como falha; término do lobby antes de +2 é censurado e sai do denominador `pivotObservable`. Neutros não usam o teste de pivô por família. Retenção em +2 é calculada somente para quem chegou à observação; não é taxa de sobrevivência.

`preScore/postScore` são médias dos dois turnos anteriores/seguintes disponíveis, entre jogadores com ambos os lados observados; não são estimadores causais e têm seleção de sobreviventes. As referências até 2.5.0 usaram preferências fixas; 2.6.0 usa busca adaptativa. Taxas de pivô dependem da política e não provam impossibilidade ou causalidade da composição.

## Testes pareados de combate

Reservoir sampling com RNG separado (88111 efeitos, 99431 normalização) seleciona até `samples` boards por carta/fase e 3× essa quantidade para concentração. A população inclui observações reais, não boards ideais montados gratuitamente.

Para cartas com efeito de combate, remover seu efeito e palavras-chave impressas de todas as cópias próprias **num motor isolado em memória**, preservando atributos, família e `allFamilies`. O adversário não pode ter a carta testada. Concessões que coincidam com a palavra-chave impressa também são suprimidas; não é uma ablação de cada origem individual. Compara íntegro versus removido nas mesmas oito sementes (`combatSeed + i×7919`, uint32, zero→1) e nas duas ordens de lado. Algumas mudanças consomem RNG diferente, portanto não garantem exatamente os mesmos alvos posteriores.

`full/without` são os índices médios; `delta = full − without`. Primeiro média por snapshot, depois entre snapshots; IC por blocos de lobby. Atributos ganhos antes da luta são mantidos. **Não mede crescimento de Coral, Ao jogar de Sagui, economia ou fim do turno do Panda.** Não transformar um valor não medido em “sem utilidade”.

Normalização: boards com ≥3 unidades e maior carta ≥40% da soma. Reduzir ataque e vida dessa carta, separadamente, à mediana arredondada dos demais, sem aumentar nenhum atributo e mantendo vida ≥1. Mantém efeitos e habilidades; redefine o histórico dessa unidade para o motor reconhecer o novo corpo. Pode alterar herança para invocações. `full/normal/delta` mede dependência dos atributos concentrados **naquelas formações**, não um nerf proposto.

## Arquivos e integração independente

| Arquivo | Formato / cobertura |
| --- | --- |
| `fases.json` | Agregado portátil, publicado; sem replay completo. |
| `rodadas.jsonl.gz` | Local, uma linha JSON por lobby: `seed`, `champion`, `players[{id,rank}]`, `rows[]`. |
| `amostras-contrafactuais.json` | Local, reservatórios com os boards completos e população de cada grupo, para repetir os diagnósticos. |
| `referencia-historica.json` | Cópia do agregado anterior usado na conferência. |
| `motor-executado.js` | Cópia local do motor da referência; conferir SHA antes de reutilizar. |
| `fases.html`, `fases-resumo.txt` | Derivados do JSON; leitura visual e compacta. |
| `analise-fases.md` | Interpretação autoral da execução publicada, revisada antes da entrega. |

A cópia `motor-executado.js` foi preservada na execução de referência desta revisão; a CLI registra o hash, mas não cria automaticamente essa cópia em novas execuções. Preserve as fontes junto de um experimento que precise sobreviver a futuras mudanças.

Raiz do agregado: `schema`, `kind`, `date`, hashes; `parameters`; `counts`; `historicalCheck`; `champions`; `strategyOutcomes`; `phases`; `cards` (84×3); `archetypes` (14×3); `echoes` (4×3); `keys`; `matchups`; `concentrationByCard`; `counterfactuals`; `examples`; `raw`. `raw.file` é relativo à raiz original e pode não existir no pacote distribuído; `raw.sha256` permite validar uma cópia recebida separadamente. Reproduzir pelo comando acima se não tiver o bruto. Não concatenar contratos `dados.json` e `fases.json`: ambos têm schema 1, mas objetos diferentes.

Cada linha de `rows` tem `seed/player/round/phase/rank`, tavernas `level/enemyLevel`, `score/ghost/opponent/combatSeed`, `units`, `cards`, `hand`, concentração própria e adversária, diversidade, contagens de família antes/depois, núcleos próprios/adversários, `gains`, recursos e `guardianHpBefore` (vida antes do dano). `units` usa tuplas **[cardId, ataque, vida, dourada 0|1, uid]** na ordem do campo. Não carrega todas as palavras-chave concedidas: para replay fiel, usar os snapshots completos do reservatório ou reproduzir o lobby. `cards/hand` contêm IDs únicos. Atributos são pontos inteiros; razões e índices ficam em [0,1]; deltas em [−1,1], antes de multiplicar por 100 para pontos percentuais.

API: `capture(seed, {onRow, onSample})` retorna `{game, rows}`. `onRow` recebe rank já resolvido; `onSample` é chamado durante a partida, sem rank final, com boards completos. `counterfactuals` aceita os reservatórios; `fases-metricas.cjs` exporta os agregadores. Para outro modelo, enviar primeiro TXT/Markdown, depois apenas os IDs/fases/seeds necessários. Para outro dashboard, consumir `fases.json` e o [schema](schema-fases.json); o [validador](validar-fases.cjs) também verifica relações entre denominadores. A validação opcional do bruto recalcula presenças, cópias, mãos, scores e ganhos de todas as cartas.

## O que continua faltando para decisões de equilíbrio

Ativações exatas dos ecos, contrafactuais de recrutamento/economia e validação humana continuam abertos. Os bots adaptativos e contadores de decisões foram introduzidos em 2.6.0, com [experimento 4 × 4 separado](../docs/reports/bots.md) e referência anterior preservada. Novas políticas exigem fonte identificada e novo teste reservado. Avaliar fase, chaves, frequência, matchups e concentração; nenhum indicador sozinho determina uma alteração de carta.

## Revisão 2.8.0

A referência atual usa campo 7: 80 lobbies por fases (8400001–8400080), oito snapshots por carta/fase e quatro seeds por lado; 28 lobbies auditados separados (8200001–8200028). As quatro descobertas econômicas mudaram as regras; 2.7.0 é histórico. Campo 5–10 tem auditoria funcional separada, sem reunir taxas entre variantes. `parameters.rules` é aditivo, com defaults 7/sem tempo para arquivos antigos. Eventos de descoberta econômica têm tipo `reward`; recursos retornam em `rewardsA/B` e só são aplicados à partida real. O servidor humano é separado desses experimentos. Consulte [a interpretação atual](resultados/analise-fases.md) antes de citar números.

## Consulta retrospectiva por participante — 01/12/2026

O [painel de cartas no percurso](../docs/reports/cartas-percurso.html) deduplica a presença por jogador-partida e mede campeões entre expostos, inclusive quando a carta já não está no campo final. Reutiliza estes 80 lobbies e mantém duas coortes Explorador separadas. Não é taxa de compra. Base portátil e gerador sem simulações em [continuidade](../docs/cartas-percurso.md); futuras coletas precisam salvar a partida inteira.
