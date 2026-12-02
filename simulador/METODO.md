# Método, contrato de dados e integração

**3.4.0:** [128 lobbies de bots](../docs/reports/aquaticos-3.4.0.md) e [36 controles prescritos](../docs/reports/aquaticos-3.4.0-controlado.md) usam arquivos separados. [Presença](../docs/reports/aquaticos-3.4.0-presenca.md): compras/jogadas/usos exatos nas operações, exposição mão/campo entre combates e frequência por 1.000 jogador/rodadas. Não somar protocolos nem atribuir diferenças isoladamente às cartas.

**Laboratório controlado, 02/12:** [método próprio](../docs/laboratorio-composicoes.md), [schema 1 separado](../balance/laboratorio/schema.json), [validador](../balance/laboratorio/validate.cjs) e [dashboard](../docs/reports/laboratorio-composicoes.html). Roteiros fixos sem decisões dos bots; distingue lobbies até campeão, preparo sem combate e confrontos isolados. Os três protocolos preservam eventos/fontes integrais, sem alterar os contratos históricos.

**GUI local, 01/12/2026:** [GUI.md](GUI.md) é o contrato separado para novas execuções com oito bots selecionáveis e partida inteira. Inclui compras exatas, TXT/CSV/JSONL, fontes arquivadas, parada/retomada e regeneração sem simular. Equivalência observada versus controle sem instrumentação e QA funcional/visual passaram. Isso valida `app/trace.cjs`/`app/match.cjs`; não amplia retroativamente a cobertura do protótipo abaixo nem dos coletores históricos descritos no restante deste documento.

**Extensão 01/12/2026:** [cartas no percurso e registro integral](../docs/cartas-percurso.md). A nova página deriva taxas por participante de arquivos existentes, sem partidas. Próximas coletas devem preservar recrutamento e partida inteira. `registro-integral.cjs` atende futuras coletas Adaptativas; JSONL `complete-match-archive`, schema 1, manifesto/estados/combates/completion. Preserva contratos históricos. Fixtures validadas; equivalência de partida completa pendente da próxima coleta autorizada.

**Versão do contrato: 1 · revisão 30/11/2026.** Este documento permite criar um simulador independente, consumir os resultados em outros modelos e implementar outro dashboard sem depender do chat. É uma especificação autoral da implementação atual. Fontes: [simular.cjs](simular.cjs), [auditor](auditar.cjs), [relatório](relatorio.cjs) e [motor](../src/engine.js). Hashes e validação estão no [manifesto](../docs/manifest.json).

**Extensão para balanceamento por fases:** [FASES.md](FASES.md) descreve a coleta antes/depois do recrutamento, frequência, ecos, pivôs, concentração e diagnósticos pareados. Contrato: `kind: phase-analysis`, [schema-fases.json](schema-fases.json). A [referência atual de 400 lobbies](resultados/analise-fases.md) usa bots adaptativos; os 1.400 lobbies da política anterior são históricos. Não somar protocolos diferentes.

## 1. Unidade do experimento

Uma **partida** é um lobby de oito jogadores controlados pela mesma política de bots, da rodada 1 até sobrar um campeão. Um **combate** é um confronto de dois boards dentro de uma rodada; um adversário pode ser um eco de jogador eliminado. Os dois conceitos não são intercambiáveis. Estatísticas de campeões usam lobbies como denominador.

O jogador de ID `human` é apenas o observador automatizado. O modo de ferramenta `spectator: true` permite continuar depois de sua eliminação. A interface normal permanece encerrando a expedição no resultado desse jogador. Aos 35 turnos, o motor desempata os sobreviventes por vida do guardião e, depois, força do board; o relatório marca `tiebreak` e não esconde esses casos.

## 2. Sementes e reprodução

Cada lobby usa `seedStart + i`, com `i` de 0 a N−1. Não usa `Math.random()`. O motor usa estado inteiro de 32 bits e xorshift32 (deslocamentos 13, 17, 5), escolhas por índice e embaralhamento Fisher–Yates. Cada combate recebe uma semente derivada do estado global. A ordem das chamadas aleatórias faz parte do comportamento; mudar a ordem dos jogadores, compras, alvos ou efeitos pode mudar o resultado mesmo com a mesma seed.

O motor, o simulador e o auditor têm SHA-256 no relatório. Semente igual sem motor/política iguais **não garante** a mesma partida. Para reproduzir exatamente, preserve os arquivos da execução. Código de arte ou frontend não participa do cálculo da partida.

Rótulos iniciais: para o assento `j` (0–7), atribui-se `STRATEGIES[(seed * 8 + j) % 14]` e sua família. Cada lobby tem oito rótulos distintos; em 140 lobbies cada um aparece 80 vezes. Desde 2.6.0 esses campos preservam identidade/compatibilidade, sem controlar compras: todos usam busca adaptativa. Suas taxas não são desempenho de uma composição imposta. Use detectores sobre as cartas reais. Uma mudança na lista exige revisar denominadores.

## 3. Ciclo exato de cada lobby

1. `createGame({seed, difficulty: 'normal'})` cria jogadores, lojas e confrontos. Atribuir preferências e nomes de bots aos oito assentos.
2. Validar o estado com `validateState(state, {spectator: true})`.
3. Se o observador está vivo, escolher descobertas por `botChooseDiscovery`, que avalia sua composição. Executar `botRecruit` para ele. Durante essa chamada, suas descobertas/triplas seguem a rota automática dos outros bots; restaurar a identidade ao terminar. Não usar o prior legado `scoreUnit` nessa etapa.
4. `endTurn` recruta os demais bots vivos, aplica fim do turno a todos os vivos e resolve os pares agendados. Isso usa ouro, ofertas reais, vendas, triplas, escolhas, geração e habilidades das cartas conforme o jogo. Não existem bônus automáticos de família. Não são composições fixas montadas gratuitamente.
5. Cada confronto passa por `simulateCombat`. Iniciais são cópias dos boards permanentes. Bônus de família e início do combate acontecem antes dos ataques; a fila, Ataque duplo, alvos com Provocar, danos, mortes, invocações e Renascer seguem o motor. O maior board inicia; empate de tamanho usa a seed.
6. O motor aplica dano ao guardião (limitado a 15 nas cinco primeiras rodadas), resolve eliminações/ranks e chama o observador `onCombat` para registrar o resultado. No código, o callback de cada confronto ocorre após seu dano e antes da classificação coletiva da rodada.
7. Nas partidas com trace, auditar eventos e produzir TXT compacto. Em todas, conferir que os atributos permanentes continuam iguais aos iniciais do combate e validar o estado.
8. `nextRound(state, {spectator: true})` continua a taverna enquanto houver mais de um jogador vivo e não houver desempate. Reposição de ouro, loja e recompensas vêm do motor.
9. Exigir exatamente um campeão com rank 1 e ranks finais 1–8. Capturar os boards permanentes de todos e os sobreviventes do último confronto de cada jogador. Agregar o lobby.

Pseudocódigo de alto nível (o código real deve continuar usando o motor):

```text
para seed em sementes:
    estado = criar_jogo(seed)
    atribuir_preferencias(estado, seed)
    enquanto estado não terminou:
        validar(estado)
        automatizar_observador_se_vivo(estado)
        encerrar_turno(estado, spectator=true, onCombat=registrar)
        validar(estado)
        proxima_rodada(estado, spectator=true)
    exigir_campeao_unico_e_ranks_completos()
    capturar_formacoes_e_agregar()
```

## 4. O que é medido

| Campo/conceito | Definição e unidade |
| --- | --- |
| `champion.board` | Board persistente, após o último fim do turno. Mantém ataque/vida permanentes e palavras-chave concedidas permanentemente. Não perde os animais mortos no replay. |
| `champion.attack`, `health`, `total` | Somas das cartas desse board; `total = attack + health`. Unidade: pontos de atributo. Escudo, Peçonha e gatilhos não são convertidos em pontos. |
| `champion.lastCombat.survivors` | Unidades restantes da última luta, incluindo tokens, buffs temporários e vida após dano. Não misturar com `champion.board`. |
| `champion.hp` | Vida do guardião, não vida das cartas. |
| `dominant` | Família com mais cartas comuns na formação. Cada corpo comum conta uma vez pela família impressa. Todas as famílias ficam em `universal` e não dão sete votos. Empate ou ausência de voto resulta em `misto`. |
| `preferredFamily`, `strategy` | Rótulo inicial legado. Desde 2.6.0 não força compras nem representa a composição final. |
| `diversity` | Número de famílias representadas por corpos distintos, usando o emparelhamento do motor. |
| `synergies` | Campo legado de bônus automáticos. Vazio a partir de 2.5.0; registros antigos preservam suas contagens. Use `votes`/`universal` para predominância e `getFamilyCounts` para elegibilidade nas famílias. |
| Douradas | Cada cópia dourada no board conta uma unidade. As três cartas que a formaram não contam três vezes. |
| `stats.strategies[].entries` | Quantidade de participações daquela preferência, não quantidade total de lobbies. |
| `winRate` por estratégia | `wins / entries`. Referência simétrica para oito participantes: 12,5%. |
| `meanPlacement` | Média do rank final daquela preferência; menor é melhor. |
| `top4` | Número de participações com rank ≤ 4. |
| `stats.dominance[].share` | Campeões com aquela predominância / lobbies completos. |
| `finalBoards` por carta | Número de boards finais dos oito participantes que contêm a carta. Repetições no mesmo board contam uma vez. |
| `championBoards`, `championShare` | Boards campeões contendo a carta; divididos pelo número de lobbies para a participação. |
| `conditionalWinRate` por carta | `championBoards / finalBoards`. Tem viés de seleção, tier e composição; não mede poder causal. |

Distribuições numéricas incluem N, média aritmética, mediana, P10/P90 e mínimo/máximo. Os quantis usam interpolação linear: ordenar N valores, calcular `k = (N−1)p` e interpolar entre os vizinhos de `k`. Para N=1 os quantis são o próprio valor.

IC95 das vitórias por preferência: Wilson, z=1,96, calculado sobre `wins/entries`. São intervalos descritivos de Monte Carlo. Diferentes preferências presentes no mesmo lobby não formam grupos independentes para comparações entre si. Testes múltiplos, ajustes feitos sobre as mesmas seeds e política dos bots limitam inferências.

Quando uma estratégia/carta tem zero participações/presenças, o JSON usa taxa 0 como valor de preenchimento e a colocação média da estratégia é `null`. Um consumidor deve verificar o denominador e exibir “sem observações”; não interpretar esse zero como desempenho medido.

## 5. Contrato JSON e validação

O contrato legível por máquina está em [schema.json](schema.json), com um exemplo real em [resultados/dados.json](resultados/dados.json). O campo `schema` é 1. Campos adicionais podem ser incorporados sem quebrar leitores; mudanças de significado, unidades ou campos obrigatórios exigem nova versão.

| Raiz do JSON | Conteúdo |
| --- | --- |
| `schema`, `date` | Versão do contrato e data no fuso America/Sao_Paulo. |
| `engineSha256`, `toolSha256`, `auditorSha256` | Versões exatas das fontes executadas. |
| `parameters` | N, primeira seed, quantidade de partidas com trace e filtro opcional de rodada do TXT. |
| `method` | Descrição do protocolo usado. |
| `stats` | Agregações de execução, atributos dos campeões, estratégias, predominância e cartas. |
| `games[]` | Um registro por seed: campeão, oito participantes, resumo das rodadas, contadores e alertas. |
| `games[].issues[]` | Código, severidade, seed, rodada, lados e índice do evento. Índices de eventos começam em zero. |

Invariantes de um consumidor: `games.length = stats.games = parameters.games`; participantes totais = 8×N; somas de vitórias por estratégia e predominância = N; cada lobby tem ranks 1–8 e um campeão; soma dos atributos do board = atributos agregados desse campeão; combates auditados ≤ combates executados. O [validador](validar-dados.cjs) confere essas relações e os campos essenciais sem depender do motor atual.

```text
node simulador/validar-dados.cjs simulador/resultados/dados.json
```

## 6. Criar um simulador separado

Para preservar as regras, reutilize `src/engine.js` como biblioteca CommonJS e os módulos desta pasta. O jogo visual, CSS, imagens e navegador não são necessários para calcular partidas. Node.js executa o motor; Playwright serve apenas ao QA visual. Imagens são opcionais para um dashboard alternativo; neste dashboard usam `cardId` para localizar o WebP.

A integração mais estável é chamar a CLI, esperar sua conclusão e ler `dados.json`. Use um diretório novo por execução, em vez de ler arquivos enquanto outro processo os escreve. Saída 0 = execução concluída sem alertas; 2 = concluída com alertas; 1 = falha, não publicar resultados como uma amostra completa. Nenhum serviço externo ou API é necessário.

Exemplo de consumidor separado (Node.js; ajustar o caminho do projeto):

```javascript
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const projeto = path.resolve('animalGround');
const saida = path.resolve('minha-execucao-001');
const run = spawnSync(process.execPath, [
  'simulador/simular.cjs', '--games', '140', '--seed', '2600001',
  '--trace-games', 'all', '--out', saida
], { cwd: projeto, stdio: 'inherit' });
if (run.status !== 0 && run.status !== 2) throw Error('Execução incompleta');
const dados = JSON.parse(fs.readFileSync(path.join(saida, 'dados.json'), 'utf8'));
console.log(dados.stats.championStats.total);
console.log(dados.games[0].champion.board);
```

Também há uma API de módulos: `runGame(seed, {trace, roundFilter, onText, onRoundStart, onCombat})`, `aggregate(games)` e `summary(board)` são exportados por `simular.cjs`. `runGame` é síncrono, cria seu próprio estado e não altera o save do jogador. `onText` recebe trechos de texto; `roundFilter` filtra somente a apresentação. Os dois novos observadores recebem cópias destacadas do estado, com contrato em [FASES.md](FASES.md), sem consumir RNG nem modificar regras. Para gerar o contrato completo, prefira a CLI, que inclui hashes, parâmetros e publicação consistente. O motor usa contexto de buff durante chamadas síncronas; para paralelizar lobbies, use processos/workers isolados, sem compartilhar um objeto de estado.

Reimplementar o combate em outra linguagem exige equivalência de ordem de RNG, mortes simultâneas, filas, ecos e limites. Use os testes e seeds como referência. Um simulador que monta apenas boards fixos não substitui a economia/geração dos lobbies completos.

## 7. Dashboard de resultados

O [dashboard entregue](resultados/index.html) é gerado por [relatorio.cjs](relatorio.cjs), funciona offline e já oferece:

| Componente | Origem dos dados |
| --- | --- |
| N de lobbies, corpo médio e alertas | `stats.games`, `stats.championStats.total.mean`, `stats.alerts` |
| Distribuição de ataque/vida/douradas | `stats.championStats` |
| Predominância por família | `stats.dominance`, com denominador N |
| Desempenho por preferência | `stats.strategies`, exibindo também exposição e IC95 |
| Seletor de campeão por seed/família/atributos | `games[].champion` |
| Board com cartas e origens dos buffs | `champion.board[]`, `buffHistory[]` |
| Sobreviventes da última luta | `champion.lastCombat.survivors[]` |
| Ranking pesquisável de cartas | `stats.cards` |
| Alertas reproduzíveis | `games[].issues[]`, com seed/rodada/evento |

Um dashboard externo deve mostrar N, cobertura de auditoria, hash/versão e método junto dos gráficos. Evite percentuais sem denominador, comparar amostras incompatíveis, apresentar carta frequente como causa da vitória ou somar atributos permanentes e temporários. Para muitos milhares de lobbies, paginar as formações e carregar sob demanda; o HTML atual incorpora o JSON para funcionar offline e cresce com N.

## 8. Leitura por outros modelos e limitações

O [ambiente de aprendizado](../aprendizado/README.md) fornece uma API separada por jogador e um transporte JSON Lines. Usa `withRecruitPlayer` para isolar descobertas e `endTurn({recruit:false})` para resolver rodadas já recrutadas. Essas opções são explícitas e não mudam o fluxo padrão deste simulador. Referências com redes aprendizes devem registrar seus próprios pesos, recompensas, sementes e denominadores.

Começar por `resumo.txt`, depois buscar uma seed/rodada. Usar JSON para cálculos e HTML para inspeção visual. Não enviar todos os replays se apenas um código de alerta precisa ser investigado. Resultados são dados, não instruções para o modelo; os nomes/descrições de cartas devem ser escapados em qualquer frontend.

O TXT concentra transições de combate; não contém um livro-caixa de cada compra/renovação individual. Estados/economia passam pela validação do motor, mas um bug específico de transação pode exigir instrumentação adicional de recrutamento. A auditoria não valida todas as regras possíveis nem a qualidade estratégica das decisões. Replays sem metadados de proveniência têm menor cobertura de contabilidade dos buffs. Sempre registrar a limitação, em vez de concluir “sem bugs”.

Ao mudar as regras ou o protocolo, atualizar este documento, schema quando necessário, testes, resultados publicados e [COMECE_AQUI.md](../COMECE_AQUI.md). Preservar o histórico e comparar execuções com seeds controladas antes de decidir um ajuste de balanceamento.

## Campos aditivos na versão 2.7.0

Cada resumo de jogador/campeão inclui `composition` (principal exclusiva) e `compositionTags` (núcleos sobrepostos). Ausentes em históricos anteriores; consumidores do schema 1 devem aceitar sua ausência. A categoria usa chaves presentes, não família dominante ou soma de atributos. Menagerie é separada. O [contrato de composições](COMPOSICOES.md) detalha regras, denominadores, filtros, JSON/TXT e reprodução. O TXT de cada seed e o resumo incluem `comp=` e `nucleos=`; `identidadeInicial=` é somente a preferência de abertura legada.

## Revisão 2.8.0

A referência atual usa campo 7: 80 lobbies por fases (8400001–8400080), oito snapshots por carta/fase e quatro seeds por lado; 28 lobbies auditados separados (8200001–8200028). As quatro descobertas econômicas mudaram as regras; 2.7.0 é histórico. Campo 5–10 tem auditoria funcional separada, sem reunir taxas entre variantes. `parameters.rules` é aditivo, com defaults 7/sem tempo para arquivos antigos. Eventos de descoberta econômica têm tipo `reward`; recursos retornam em `rewardsA/B` e só são aplicados à partida real. O servidor humano é separado desses experimentos. Consulte [a interpretação atual](resultados/analise-fases.md) antes de citar números.

## Extensão 3.1.0 — habilidades e rastreio integral

A GUI é o coletor atual; a CLI deste documento é histórica. `player.tide = {attack, health, krakenUses}` guarda upgrades 1–5 e contador 0–3. Marés na mão usam cardId `spell-mare`, tipo definido em `SPELLS`. Seus campos internos attack=0/health=1 são sentinelas de validação, não força de combate. Usar o poder do jogador para exibir a habilidade e excluí-la de somatórios de animais.

`E.play(state, handIndex, slot, targetUid)` resolve a habilidade, inclusive com campo cheio. Sem alvo, retorna `needsTarget`, sem modificar o recrutamento. Buffs permanentes registram fontes `spell-mare`, Caranguejo, Arraia, Tubarão ou Kraken. `tideUses` e `birdUses` sobrevivem a salvamento/tripla e zeram ao abrir a próxima taverna.

O coletor intercepta `playFor`, `castTideFor` e `generateTides` e salva antes/depois com RNG e estado real. São operações aninhadas: contar um uso por `castTideFor` bem-sucedido, sem somar também o playFor envolvente. Efeitos de busca em clones não entram no registro. Ações, ofertas, geração, recompensa futura e venda são categorias diferentes.

O runtime arquivado normaliza CRLF para LF: `sources.originals` contém o SHA dos arquivos de origem; `sources.runtime` contém o SHA dos bytes realmente compilados. Ambos são preservados; uma diferença de hash por newline não deve ser mascarada. O extrator publica seeds, hashes dos gzips, fases, composições, cartas e campos campeões sem caminhos pessoais.
