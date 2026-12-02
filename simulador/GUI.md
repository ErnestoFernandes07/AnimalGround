# Simulador com interface — guia e dicionário dos dados

**Referência 3.4.0:** regras atuais incluem os Aquáticos revisados e invocações básicas por padrão. Cada execução congela seu motor; contagem `tidesReceived` acompanha operações, estados e combates. [Presença e usos por fase](../docs/reports/aquaticos-3.4.0-presenca.html). Coortes anteriores continuam reproduzíveis por suas fontes.

**Referência 3.3.0:** [Douradas + Marés, 64 lobbies](../docs/reports/douradas-mares-3.3.0.md), execução `20261202141549703-1c87f8`, seeds 15300001–15300064. Adaptativo Famílias usa as cartas atuais; composições Aquáticas podem incluir Camarão. Reportar poder da Maré, geração/recebimento/perdas, fases, exposição por rodada e campo campeão. Coortes 3.0/3.1 e políticas congeladas permanecem históricas.

Referência: **01/12/2026**, aplicativo local, formato GUI 1. Entrada para usar e manter `simulador/app`. O motor do jogo e os experimentos antigos são preservados. Este formato é separado de `simulador/schema.json`, que descreve a CLI histórica.

## Abrir e executar

1. Abra `simulador/ABRIR_SIMULADOR.cmd`. Ele inicia o servidor e abre `http://127.0.0.1:3210` no navegador. Mantenha a janela do servidor aberta.
2. Escolha uma política em cada uma das oito vagas, ou uma predefinição. Informe nome, quantidade de partidas e semente inicial.
3. Confira regras, tamanho do campo, orçamento de busca, rotação de assentos e paralelismo. Clique em **Iniciar simulação**.
4. **Parar após partidas em andamento** conclui os lobbies já iniciados e deixa os demais pendentes. Com quatro workers, até quatro partidas podem terminar depois do clique.
5. Consulte **Bots e cartas**, clique no nome de uma carta para seu histograma ou escolha partida/jogador/rodada no inspetor. Os downloads contêm os mesmos dados da pasta da execução.

Alternativa no terminal, a partir da raiz do projeto:

```text
node simulador/app/server.cjs --open
```

Requer **Node.js 22+**, sem instalar pacotes. O iniciador Windows também procura o Node distribuído pelo Codex. O navegador mostra somente o painel; as partidas são calculadas no Node, sem abrir `index.html` ou animações do jogo. **As execuções não chamam IA, MCP ou serviços externos e não consomem tokens.** Usam CPU, memória e disco. Fechar a aba não para o servidor; fechar o processo pode interromper partidas.

Para outra porta, defina `FAUNA_SIM_PORT` antes de iniciar. O servidor aceita somente conexões locais. Uma trava impede dois servidores sobre a mesma pasta de execuções. Não altera o save do jogo.

## Configuração e políticas

| Campo | Significado |
| --- | --- |
| Partidas completas | 1–10.000 lobbies, cada um com oito bots até o campeão. Não são rodadas, decisões, treinos ou combates internos da busca. |
| Semente inicial | Inteiro de 1 a 4.294.957.295. A partida de índice `i`, começando em zero, usa `seed + i`. Repetir configuração/fontes/seeds repete o experimento; não cria evidência independente. |
| Alternar assentos | Rotação `i % 8`: assento `j` recebe a política configurada em `(j + i) % 8`. Não executa oito réplicas da mesma seed. |
| Regras | **Atual** arquiva `src/engine.js`; **congelada 2.8** arquiva `balance/baselines/2.8.0.cjs`. Todos os bots do lobby usam o mesmo catálogo, economia e combate. |
| Vagas no campo | 5–10, padrão 7; mão segue o limite do motor. Capacidades diferentes são coortes distintas. |
| Orçamento de busca | `easy`, `normal`, `hard`: reduzido, normal e ampliado. Ajustam o que cada política prevê; o Explorador tem orçamento próprio. Custos de CPU não ficam iguais entre bots. |
| Partidas simultâneas | 1–4 workers isolados. Altera velocidade/recursos, não índices/seeds. Comece com 1 ou 2. |

| ID gravado | Nome na interface | Origem da decisão |
| --- | --- | --- |
| `tradicional-280` | Iniciante · Tradicional 2.8 | Pontuação simples, `balance/baselines/2.8.0-tradicional.cjs`. |
| `intermediario-280` | Intermediário · busca 2.7 adaptada | Decisões 2.7 sob as regras escolhidas; não usa automaticamente cartas antigas 2.7. |
| `adaptativo-280` | Avançado · Adaptativo 2.8 | Busca convencional de compras, vendas, evolução e posicionamento da referência 2.8. |
| `arquiteto-v1` | Arquiteto v1 · composições | Snapshot experimental com núcleos, expectativa da loja e ciclos econômicos. |
| `explorador-v1` | Explorador v1 · busca ampliada | Snapshot experimental com busca ampliada e proteção de motores de crescimento. |

**Adição 02/12/2026:** `estrategista-v1` — Estrategista v1 · sequências flexíveis. Sexta política, com planejamento de compras/ciclos sem composição-alvo. Construída sobre as regras escolhidas; detalhes em `docs/estrategista.md`. Runtimes antigos preservam seu catálogo de cinco bots.

As políticas são versões identificadas, não pesos que aprendem durante a execução. “Avançado” identifica uma política; uma amostra pequena não demonstra superioridade. Referências adicionais continuam em `balance/bots-registry.json`, sem remoção/renomeação global. O catálogo da GUI é separado. Para outra política, adapte/teste as decisões sob regras comuns e dê outro ID; preserve snapshots.

## Pastas e preservação

Execuções normais: `simulador/execucoes/gui/ID`, locais e fora do pacote GitHub. Testes funcionais: `outputs/simulator-gui-tests`, separados de estudos de equilíbrio.

```text
ID/
  manifest.json          parâmetros, status, fontes, hashes, conclusões
  LEIA-ME.md             cópia deste guia na criação
  resumo.txt             primeira leitura da execução
  bots.csv / cartas.csv  agregados por política e carta
  relatorio.json         agregados com proveniência
  runtime/               fontes executadas, catálogo e exportador
  partidas/
    00001-tentativa-1/
      eventos.jsonl.gz   registro integral, fonte primária
      resultado.json    resultado e integridade
      metricas.json     resumo para agregação
      consulta.json     dados do inspetor
      partida.txt
      jogadas.csv / rodadas.csv / cartas-por-rodada.csv
      combates.csv / eventos-combate.csv / dano-cartas.csv
```

Um registro completo exige o evento final `complete`. JSON Lines é comprimido incrementalmente em **membros gzip concatenados**, com flush por rodada e hash SHA-256 ao fechar. Node/zlib e leitores gzip com suporte a múltiplos membros leem tudo. Uma queda abrupta pode deixar apenas os blocos gravados; parcial não é partida concluída.

`manifest.matches` lista conclusões aceitas; `index` começa em zero, pastas/GUI começam em um. `attempts` conta tentativas agendadas, podendo haver lacunas se um worker não chegou a começar. Status: `ready`, `running`, `stopping`, `complete`, `stopped`, `interrupted`, `error`. Falha permanece visível; partidas incompletas não viram derrotas ou vitórias.

**Retomar pendentes** usa fontes arquivadas e pula índices concluídos. Uma partida interrompida recomeça com a mesma seed numa nova tentativa, preservando a pasta parcial; não continua no meio da luta. Fontes arquivadas alteradas impedem retomada. Transfira toda a pasta, inclusive `runtime`, para outro computador/chat.

Detalhes podem ocupar vários MB por partida, sobretudo o CSV de eventos com formações a cada evento. Milhares podem ocupar GB. Agregados atualizam nas primeiras conclusões, depois a cada dez e ao parar/terminar; durante a execução podem ficar alguns lobbies atrás do progresso.

## Convenções

- CSV: **ponto e vírgula**, UTF-8 com BOM, campos entre aspas; importe com `;` e ponto decimal. Taxas **0–1** podem ser formatadas como porcentagem. Vazio significa ausente/não aplicável.
- Arrays/objetos nas células usam JSON. Textos que poderiam iniciar fórmulas recebem apóstrofo de proteção; números negativos continuam números.
- `jogador`: assento; `bot`: política. Unidade estatística: **jogador-partida**. Comprar a mesma carta dez vezes é um comprador e dez transações.
- `carta`/`cardId`: definição; `uid`: cópia individual. IDs de combate pertencem àquela luta; não junte todos os `a1` de lutas diferentes.
- `posicao`: índice começando em **zero** na zona ou escolha. Preserve a ordem do campo para analisar posicionamento.
- Rodadas começam em 1. `fase`: `inicio` R1–4; `meio` R5–9; `final` R10+. Resultado final da partida é distinto da fase `final`.
- Recrutamento/buffs permanentes ficam separados de cópias temporárias e vida restante de combate. Não somar ambos como crescimento permanente.

## `bots.csv`

| Coluna | Definição |
| --- | --- |
| `bot`, `participacoes` | Política e quantidade de jogadores-partida; quatro bots iguais por lobby geram quatro participações. |
| `campeoes`, `taxa_vitoria` | Primeiros lugares; campeões/participações. Compare taxas entre grupos de tamanhos diferentes. |
| `top4` | Quantidade nos lugares 1–4, não porcentagem. |
| `colocacao_media` | Média dos lugares 1–8; menor é melhor. |
| `dano_recebido_medio` | Redução acumulada da vida do jogador, por participação. Pode superar 40 por dano excedente na eliminação. |
| `dano_causado_jogadores_medio` | Vida retirada de adversários reais, por participação; exclui dano hipotético a fantasmas. |
| `compras_media` | Transações `buyFor` bem-sucedidas por participação, contando repetições. |
| `ouro_restante_por_turno` | Soma de ouro no fim do recrutamento/turnos vivos. Não é receita nem prova automática de desperdício. |

## `cartas.csv`

Uma linha por carta × política. `bot=todos` reúne a execução; **não some** essas linhas às linhas por política. Fichas/cartas sem compras também aparecem; denominador zero gera taxa vazia/`null`.

| Coluna | Definição |
| --- | --- |
| `carta`, `nome`, `familia`, `nivel`, `ficha` | Catálogo arquivado, não o catálogo atual ao consultar. |
| `ofertada_participantes` | Participantes que tiveram a carta na loja alguma vez; não quantidade de cópias/renovações. |
| `compradores` | Participantes com compra confirmada, inclusive se imediatamente completa tripla. Geração/descoberta não é compra. |
| `campeoes_compradores` | Quantos compradores venceram o lobby. |
| `taxa_vitoria_compradores` | Campeões compradores/compradores. Exemplo: 20/100 = 0,20 = 20%. |
| `possuidores`, `campeoes_possuidores` | Participantes com carta em mão/campo em algum ponto registrado, incluindo geração/descoberta/compras; quantos venceram. |
| `campeoes_compraram_sem_final` | Campeões compradores sem a definição no último campo permanente. Pode ter sido vendida ou ficar na mão. Dourada mantém o `cardId`. |
| `jogaram` | Participantes com `playFor` bem-sucedido; invocação em combate não é jogar da mão. |
| `rodada_primeira_compra_media` | Média da primeira compra por comprador, não de todas as transações. |
| `dano_unidades_atribuido` | Vida removida de unidades atribuída à carta, incluindo lutas contra fantasmas. Exclui dano ao jogador; não mede valor de buffs/economia. |
| `colocacoes` | Oito contagens de compradores, do 1º ao 8º. Soma = compradores; primeiro valor = campeões compradores. Alimenta o histograma. |

Menos de 30 compradores recebe aviso de amostra pequena; não é teste de significância. A GUI **não calcula intervalos de confiança** nem correção por comparações múltiplas. Um grupo sem campeões não prova que suas cartas sejam ruins.

## Arquivos por partida

| Arquivo | Campos e momento |
| --- | --- |
| `jogadas.csv` | `seq` é ordem no JSONL; rodada, jogador, bot, ação, carta/UID, alvo, posição, ouro e listas de mão/campo antes/depois. `sucesso` é o retorno quando disponível. Operações aninhadas não são decisões independentes. |
| `rodadas.csv` | Fotografia por jogador vivo no **fim do recrutamento**, antes dos efeitos compartilhados de fim de turno. Vida, nível, ouro, congelada, renovações, combates de busca, mão/campo/loja. Contadores de busca vêm do `botReport`, quando disponíveis; vazio no tradicional; não são treinos. |
| `cartas-por-rodada.csv` | Expande a fotografia: zona (`hand`, `board`, `shop`), posição, UID, carta, ataque, vida, dourada, habilidades e origens dos buffs. |
| `combates.csv` | Rodada, lados, fantasma, resultado da esquerda, `dano_combate` já limitado nas rodadas iniciais, dano efetivamente recebido por lado, dano a unidades sem origem por lado atacante, número de eventos e seed do combate. |
| `eventos-combate.csv` | Cada evento: índice local desde zero, tipo, atacante, alvo, texto e formações temporárias completas. Vários tipos não têm atacante/alvo. |
| `dano-cartas.csv` | Por unidade contribuinte/combate: rodada, jogador, bot, carta, UID, dano a unidades, fantasma e origem parcial. Parcial marca cobertura incompleta de atribuição naquela luta. |
| `resultado.json` | Seed, índice, rotação, rodadas, ranks 1–8, HP, composição detectada, último campo, alertas, desempate e hash/quantidade de registros. |
| `metricas.json` | Resultado mais conjuntos de compra/posse/jogada/oferta, contadores, dano e primeira compra; dano agregado por carta/bot para atualização eficiente do painel. |
| `consulta.json` | Resultado, turnos, ações e combates para GUI; é derivado. Fonte primária: `eventos.jsonl.gz`. |

Ações estáveis: `buyFor` compra; `playFor` jogar; `onSale` efeito/crédito da venda; `upgradeFor` evolução; `fillShop` preencher loja; `enqueueDiscovery` descoberta; `checkTriples` tripla formada; `position` avaliar/reordenar campo; `discovery-choice` opção escolhida; `freeze-at-end` loja congelada no fim do turno. A última é uma condição observada, não o instante interno de congelar. Posição do tradicional também está nos estados de início/fim, mesmo sem `botPosition`.

`fillShop` também ocorre na troca de rodada; cobrar renovação pode ocorrer **antes** da função. Seu delta de ouro não é o preço do reroll. `onSale` recebe a carta já retirada da zona; a unidade vendida está nos argumentos do JSONL. Escolha de descoberta tem células de ouro vazias intencionalmente. Para auditar economia, leia contexto/transições; não some deltas de todas as operações aninhadas.

## Registro integral e regeneração

Eventos: `manifest`, `initial`, `round-start`, início/fim do recrutamento de cada jogador, antes/depois dos combates, fim da rodada e `complete`. Checkpoints guardam **todos os jogadores**, mãos, lojas, campos, ouro, vida, recompensas/descobertas, RNG e contador UID. `operation` registra antes/depois, função, argumentos/resultado, jogador e contexto. `engine + call` identifica uma chamada; `parent` relaciona chamadas aninhadas; `seq` é global ao arquivo.

Além das transações, observa geração de loja, evolução, descobertas, triplas, Ao jogar, fim de turno, posições e escolhas. Estados/jogadores clonados da busca hipotética ficam excluídos. Não grava cada ramo de busca; grava as ações realmente executadas e relatórios disponíveis. Combates reais guardam todos os eventos do motor, incluindo fantasmas, auditoria e estados temporários separados.

`sources.originals`: hashes dos arquivos de origem. `sources.runtime`: hashes de regras, políticas adaptadas, gravador, runner, exportador, auditor, analisador e catálogo executáveis. Adaptação normaliza finais de linha e combina decisões com regras escolhidas; hashes podem diferir dos snapshots históricos. `trace.cjs`, arquivado, instrumenta em memória. Não altere arquivos originais para reproduzir referência antiga.

Para **regenerar TXT/CSV/JSON sem jogar**, use o exportador arquivado e a pasta contendo `manifest.json`:

```text
node simulador/execucoes/gui/ID/runtime/export.cjs simulador/execucoes/gui/ID
```

Verifica hashes de fontes/registros, extrai apenas partidas concluídas e reconstrói agregados. Não importa workers nem chama `play`. Sobrescreve derivados, nunca eventos/fontes. Para análise nova, escreva outro derivado preservando os brutos e o exportador arquivado.

## Analisar para balancear

Comece por `resumo.txt`: configuração, N, políticas e alertas. Escolha cartas com exposição suficiente, compare compradores da mesma política e o conjunto, rodada de aquisição, campeões sem a carta no campo final e distribuição das colocações. Inspecione seeds/rodadas para entender economia, suporte e posição. Não envie todos os replays a um modelo para investigar uma única ação.

A taxa condicional é **associação, não influência causal**. Política, composição, ofertas e sobrevivência confundem resultados; cartas avançadas exigem sobreviver. Os oito jogadores de um lobby são dependentes; várias cartas pertencem ao mesmo campeão. Não somar taxas de cartas nem tratar participantes como lobbies independentes. Dano acumulado favorece permanência longa e não valoriza adequadamente geradores de ouro/buffs.

Para mudanças futuras, preserve a referência e crie novo lote com fontes/parâmetros identificados. Seeds iguais ajudam comparações controladas, mas decisões divergentes podem consumir RNG diferente. Reserve seeds novas depois dos ajustes. Dados de bots não demonstram equilíbrio humano, aprendizado neural ou melhoria automática.

## Continuidade técnica

| Módulo | Responsabilidade |
| --- | --- |
| `app/catalog.cjs` | Parâmetros e políticas sob regras comuns. |
| `app/trace.cjs`, `app/match.cjs` | Instrumentação, ciclo de lobby, descobertas, checkpoints, auditoria. |
| `app/io.cjs` | gzip incremental, JSON atômico, CSV. |
| `app/worker.cjs`, `app/jobs.cjs` | Isolamento, fontes, fila, parada/retomada. |
| `app/export.cjs` | Extração, agregados e regeneração sem jogar. |
| `app/server.cjs`, `app/web` | Servidor local, downloads e interface. |
| `app/verify.cjs`, `tests/simulator-gui.test.cjs` | QA visual/funcional e regressões de registro/retomada/equivalência. |

Leia continuidade, manutenção e progress log antes de alterar. Ao mudar funções do motor, valide o adaptador: marcadores ausentes causam erro, mas compilar sozinho não prova compatibilidade. Comandos:

```text
node --test tests/simulator-gui.test.cjs
node simulador/app/verify.cjs CAMINHO_DO_PLAYWRIGHT
node scripts/docs-check.cjs
```

Os dois primeiros executam **poucos lobbies de QA**, separados de balanceamento. O teste confere compras/dano, parada/retomada, preservação e equivalência com controle sem instrumentação. O controle não observado não entra nas taxas. O QA da GUI verifica configuração, relatório, histograma, downloads, acesso local e layout desktop/celular. Evidência: `docs/reports/simulador-gui-qa.json`; brutos/capturas em `outputs`.

Dashboards antigos de Arquiteto, Explorador e cartas no percurso continuam históricos. Compras exatas novas não completam retroativamente lacunas antigas. Revise documentos dependentes antes de `docs-check --write` e de gerar o pacote. Mudança apenas documental não exige repetir simulações.

## Políticas adicionadas com Marés — 02/12/2026

O catálogo atual tem oito políticas, preservando os seis IDs anteriores. `adaptativo-mares` usa a busca do motor atual; `estrategista-v2` é a revisão convencional do Estrategista, com avaliação de compras, sequência visível e ciclos restritos a vaga livre. Ambos exigem regras atuais. O padrão atual da GUI é Adaptativo Famílias (`adaptativo-mares`); a v2 é selecionável explicitamente. [Regras, pesquisa e limites da v2](../docs/estrategista-v2.md).

O runner específico da v2 substitui a origem `current` por um snapshot declarado; leia `ruleFile`/hashes no manifesto, não somente o nome do seletor. Esses experimentos aparecem no histórico e têm todos os eventos, como as demais execuções. Novas partidas iniciadas diretamente pela GUI usam o `src/engine.js` vigente e constituem outra coorte se o hash diferir.

## Regras atuais 3.1.0

A predefinição atual usa oito Adaptativos Famílias (`adaptativo-mares`). As demais políticas preservam seus snapshots e recebem somente adaptação de legalidade para Marés quando as regras atuais forem escolhidas. O bot atual exige regras atuais; escolha os IDs históricos ao selecionar frozen280. Maré aparece separada no catálogo de execução (`spells`), e nas próximas exportações também na tabela de cartas: ela é recebida/usada, nunca comprada. Portanto, taxa de compradores não se aplica a ela.

Cada arquivo inclui estado global de melhorias e contadores. `castTideFor` identifica cada uso real; `generateTides` permite medir capacidade e cartas geradas. O novo relatório portátil por fases é produzido por `node balance/mares/report.cjs PASTA_DA_EXECUCAO`; o comando apenas lê registros existentes. Não somar as amostras 3.0 e 3.1 como um experimento único.


Integração 3.2.0: o jogo principal permite vida/renda e nível por bot; a GUI de pesquisa continua criando partidas com 40 de vida e teto base 10. Seu catálogo de políticas experimentais é separado dos três níveis da tela do jogo. Os testes da GUI passaram no motor novo; isso não revalida as coortes históricas para configurações diferentes.

Correção 3.3.1: motor atual repõe vagas da loja congelada. A referência de 64 lobbies permanece 3.3.0, sob snapshot, e o laboratório de composições conserva suas fontes próprias. Os dois lobbies novos de recrutamento são regressão funcional integral, não nova estimativa de equilíbrio.
