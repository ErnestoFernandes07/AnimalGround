# Continuidade do treinamento — leitura para outro chat

**3.4.0:** contador `tidesReceived` integra features por unidade e soma dos Leviatãs no campo; corpo de features passa a 24 posições. Dados/pesos PPO anteriores permanecem históricos e incompatíveis, sem novo treino. Contadores ausentes de saves antigos significam zero conhecido, não estimativa retrospectiva.

**3.3.0:** Maré não tem teto cinco; as duas features de poder usam transformação logarítmica. O catálogo ganhou Camarão, alterando também a dimensão. Pesos históricos não são carregáveis nas regras atuais; manifesto de compatibilidade atualizado, sem treino novo. Posições de Aranha dourada consideram os dois lados.

**Atualização 3.1.0 · 02/12/2026:** A 3.1.0 amplia o catálogo de features com Maré e poder global de Marés, e oferece ações legais de habilidade mesmo com campo cheio. Não houve treino; pesos/resultados PPO publicados permanecem da 2.4.3 e são rejeitados como compatíveis com regras novas.

**Integração 2.7.0:** o usuário pediu fortalecer os bots convencionais, sem RL. A [busca adaptativa](../docs/bots.md) e a [comparação 4 × 4](../docs/reports/bots.md) são experimentos separados deste laboratório. Nenhum treino novo ocorreu e os pesos abaixo foram preservados. `compatibilidade.json` registra o motor novo apenas para comprovar que a referência continua histórica, sem remapear o hash de treinamento.

**Referência histórica — motor 2.4.3:** os bônus automáticos de família foram removidos na versão 2.5.0. Estes resultados e pesos preservam o treino anterior; não validam o equilíbrio atual. Retomar/avaliar o modelo antigo com o motor atual é bloqueado por hash. Para a versão atual, inicie um novo treino em outra pasta. Para conferir somente a integridade histórica: `node aprendizado/validar.cjs --historical`.

**Atualizado em 30/11/2026.** Este documento permite continuar o trabalho sem conhecer a conversa original. Estado: primeira infraestrutura implementada, executada e verificada; treinamento encerrado e salvo. **Não há treinamento rodando em segundo plano.**

O ambiente atual reconhece créditos de renovação e o alvo `-1` como a própria carta, com máscara, observação e features correspondentes. A inclusão do Alevino e dos recursos produz **222 entradas de estado e 155 de ação**. Pesos antigos têm outra arquitetura: não podem ser carregados na rede atual. A validação histórica confere formas e valores finitos na arquitetura salva, usando snapshots de motor, ambiente e features; o modo estrito mantém a rejeição. Novo treino exige inicialização compatível em outra pasta, sem sobrescrever os pesos históricos.

## Pedido e escopo atendidos

O usuário pediu uma pasta dentro de `animalGround` com **quatro bots já existentes contra quatro bots que aprendem por reforço**, estatísticas da evolução, dimensões das redes, quantidade de treinamentos, pesos, pontos positivos/negativos e interface para os agentes jogarem. Depois pediu documentação suficiente para outro chat continuar, inclusive das estratégias utilizadas.

Foi criado o laboratório `aprendizado`. O jogo normal continua offline por `index.html`, com seus sete bots tradicionais. As redes jogam no laboratório; não substituem automaticamente os bots da interface humana. A integração é por API direta/JSON Lines; não foi instalado servidor MCP. Também não se usou uma IA conversacional para escolher cada compra.

## Ordem de leitura, sem carregar arquivos enormes

1. [COMECE_AQUI.md](../COMECE_AQUI.md), [AGENTS.md](../AGENTS.md), [MANUTENCAO.md](../docs/MANUTENCAO.md) e a última entrada do [progress log](../docs/PROGRESS_LOG.md).
2. [Resumo TXT da execução](resultados/resumo.txt): contadores e conclusão do teste.
3. [README do laboratório](README.md): arquitetura, regras de controle, recompensa, algoritmo, seeds, reprodução e limitações.
4. [Estratégias programadas e observadas](resultados/estrategias.md): o que vem de heurísticas, o que foi medido e o que não foi demonstrado.
5. [Relatório visual](resultados/index.html) para as curvas; [CSV](resultados/metricas.csv) para uma tabela curta. Consultar somente os campos relevantes de [dados.json](resultados/dados.json); não colar todo o modelo ou checkpoint no contexto.
6. Código apenas da área que será alterada. As funções e dependências estão mapeadas abaixo.

## Estado concreto que deve ser preservado

| Item | Situação ao encerrar esta entrega |
| --- | --- |
| Aprendizes | Quatro redes independentes: `rl-1` a `rl-4` |
| Adversários | Quatro instâncias da política tradicional `botRecruit`, sem treinamento |
| Arquitetura por rede | 219 entradas → 32 tanh → 154 coeficientes de ação + 1 valor |
| Parâmetros | 12.155 por rede; 48.620 no total |
| Treinamento | 512 lobbies, 2.048 participações dos aprendizes, 8.036 rodadas |
| Decisões | 208.369 decisões dos aprendizes, incluindo encerrar e escolhas obrigatórias |
| Atualizações | 32 lotes; 768 passos Adam por rede; 196.608 amostras de gradiente contando épocas |
| Inicialização | Camada de saída neural zerada, camada interna aleatória reproduzível, prior heurístico congelado |
| Recompensa | Colocações 1–8: +100, +50, +25, +10, −10, −25, −50, −100 |
| Algoritmo | PPO residual actor-critic, retorno terminal Monte Carlo, gamma=1 |
| Execução | Node.js; redes/gradientes em JavaScript, sem PyTorch ou pacotes externos |
| Paralelismo | Oito participantes no mesmo lobby; decisões e lobbies executados sequencialmente nesta versão |
| Testes | 138 passaram no estado compartilhado, incluindo 12 específicos do aprendizado |

O código do PPO foi conferido com diferenças finitas dos gradientes, clipping, aumento da probabilidade de ação premiada e restauração de pesos/momentos do Adam. Isso valida aspectos da implementação; não prova que a representação ou hiperparâmetros sejam os melhores para o jogo.

## O que os resultados permitem afirmar

- **Validação:** nove checkpoints, 56 lobbies por checkpoint, seeds 6800001–6800056. A pontuação média escolheu o conjunto das quatro redes após **448 lobbies**. Sua colocação foi 5,473 contra 5,679 no início. Esse modelo tem **672 passos Adam por rede**.
- **Último conjunto treinado:** após 512 lobbies, 768 passos por rede; colocação 5,531 na validação. Ele está no checkpoint de retomada, mas não foi o selecionado para distribuição.
- **Teste reservado:** 112 lobbies por versão, seeds 8800001–8800112; quatro aprendizes por lobby, portanto 448 participações por versão. Colocação inicial 5,647321 → selecionada 5,640625. Ganho 0,006696, IC95 descritivo −0,171865 a +0,185258. Vitórias 11 → 10; Top 4 igual em 28,57%.
- **Conclusão:** os pesos foram treinados e mudaram; **a melhora consistente não foi demonstrada**. Não descrever a melhora da validação como uma melhora comprovada no teste. Também não afirmar que os bots aprenderam combos inéditos.
- O relatório comportamental mostra reordenações 10.363 → 13.903 e encerramentos pelo limite 52 → 71 no teste. Isso sugere uma investigação de ações redundantes/exploração; não prova a causa do desempenho.

As 14 composições existentes orientam o prior inicial; não são 14 estratégias descobertas pelas redes. `strategy` nos dados é a preferência inicial, `dominant` é a família predominante no campo final. Ambos são conceitos diferentes de uma estratégia aprendida. As redes não emitem nomes de estratégias ou explicações de intenção.

## Onde estão os pesos e como retomar

**Checkpoint completo local mais recente:**

```text
aprendizado/execucoes/referencia-001/checkpoint.json
```

Contém `networks` (pesos e Adam de 512 lobbies), `best` (pesos selecionados de 448), configuração, RNG do otimizador, histórico e resultados. **Modelo publicado para avaliação:** [resultados/modelo.json](resultados/modelo.json), conjunto selecionado de 448 lobbies. Não confundir os dois ao relatar quantidade de treino.

Para continuar por mais 512 lobbies **em outra pasta**, preservando intacta a primeira referência:

```text
node aprendizado/treinar.cjs --resume aprendizado/execucoes/referencia-001/checkpoint.json --games 512 --out aprendizado/execucoes/continuacao-001 --publish
```

Nesse exemplo, o total chegará a 1.024 lobbies; a primeira seed nova será 4800513. O código reserva automaticamente um novo bloco de teste após o já usado. `--publish` substitui a referência compacta em `resultados`, mas a primeira execução local permanece na pasta original. A história mantém os checkpoints de validação; o teste final anterior deve ser consultado no `dados.json` preservado da execução original.

Sem `--out`, a retomada grava na pasta do checkpoint. Esse modo funciona, mas sobrescreve o resumo e o teste final anterior daquela pasta. Preferir uma pasta nova quando for importante preservar a sequência experimental.

Para verificar o modelo sem treinar:

```text
node aprendizado/avaliar.cjs --model aprendizado/resultados/modelo.json --games 56 --seed 9900001 --out aprendizado/execucoes/avaliacao-9900001
```

Os hashes das fontes precisam corresponder. **Não editar os hashes para forçar a retomada após modificar o algoritmo/motor.** Uma experiência com código diferente deve começar como nova referência ou ter migração explícita, testada e documentada. As fontes críticas são listadas em `sources` no modelo e nos dados; o manifesto geral cobre as demais ferramentas/documentos.

`execucoes` é local e não entra no pacote GitHub. Se outro chat estiver em outro computador, transferir também a pasta `referencia-001` para retomar exatamente. O modelo publicado permite avaliação, mas sozinho não contém todo o histórico e estado de retomada.

## Inventário dos experimentos já existentes

| Pasta local em `aprendizado/execucoes` | Finalidade | Uso correto |
| --- | --- | --- |
| `referencia-001` | 512 lobbies, validações e teste final | Referência principal e origem da retomada |
| `piloto-001` | 16 lobbies para conferir o primeiro ciclo | Diagnóstico inicial; fontes anteriores à representação final |
| `teste-retomada` | Execução curta de 4 + 4 lobbies | Evidência de retomada, contadores e novo bloco de teste |
| `teste-modelo-publicado` | Quatro lobbies de avaliação do arquivo exportado | Smoke test de carregamento/inferência, não evidência de evolução |

Pilotos compartilham algumas sementes e não são replicações independentes. Não somar suas amostras à referência. Os lobbies de equilíbrio (1.792 focais, 140 completos e 1.400 por fases) pertencem a outros experimentos, com bots tradicionais e métodos distintos.

## Mapa técnico e invariantes

| Área | Fonte / responsabilidade |
| --- | --- |
| Regras | [engine.js](../src/engine.js); não duplicar o combate no treinador |
| Descobertas e controle externo | `withRecruitPlayer`, `externalPlayers`, `externalRecruit`; `endTurn` com `recruit:false` |
| Ambiente | [ambiente.cjs](ambiente.cjs): quatro aprendizes, quatro fixos, máscara, observações, orçamento de 48 ações |
| Representação e ponto de partida | [features.cjs](features.cjs): `stateFeatures`, `actionFeatures`, `priorLogits` |
| Rede e otimizador | [rede.cjs](rede.cjs): `Network`, `gradient`, `adam`, `train`, serialização |
| Experimento | [treinar.cjs](treinar.cjs): coleta com pesos congelados, atualização, escolha por validação e teste separado |
| Estatísticas | [metricas.cjs](metricas.cjs): denominadores por participação/lobby e diferença pareada |
| Interface externa | [api.cjs](api.cjs): JSON Lines `reset`, `observe`, `step`, `result` |
| Documentação comportamental | [documentar.cjs](documentar.cjs): agrega o teste já salvo sem simular |
| Verificação | [learning.test.cjs](../tests/learning.test.cjs), [validar.cjs](validar.cjs), [verificar-ui.cjs](verificar-ui.cjs) |

Invariantes: cada jogador tem suas descobertas; a ação anuncia seu alvo/posição; o motor decide resultados; RNG e informações privadas adversárias não são observações; combate não transforma buffs temporários em permanentes; o lobby continua até o campeão; os quatro bots fixos não recebem atualizações; teste final não escolhe pesos. IDs das cartas, chave de salvamento e arquivos exportados do jogo normal permanecem compatíveis.

Oito jogadores não exigem oito redes. Aqui foram escolhidas quatro redes independentes para medir cada aprendiz. Uma experiência futura com pesos compartilhados seria outra configuração, não uma descrição retroativa desta referência.

## Próximos trabalhos que fazem sentido

1. Reproduzir os contadores e verificar os artefatos antes de mudar o método. Começar pelo relatório comportamental, não por dezenas de milhares de números dos pesos.
2. Investigar excesso de reordenações e a quantidade desigual de variantes por tipo de ação. Uma política hierárquica pode mudar a exploração, mas ainda precisa ser implementada e comparada; não consta como recurso pronto.
3. Instrumentar decisões e ganhos por carta para distinguir combos realmente utilizados de preferências de compra. O resultado compacto atual não guarda a explicação de cada decisão nem todos os replays.
4. Comparar uma inicialização por imitação da política existente, representações posicionais mais completas ou um orçamento de treino maior. Registrar cada mudança como experimento; mais treino sozinho pode não resolver.
5. Só depois de medir o gargalo, paralelizar lobbies em workers isolados. O motor usa contexto síncrono de buffs; não compartilhar objetos de estado entre execuções concorrentes.

Os itens acima são **hipóteses/próximos passos, não implementações já concluídas**. O escopo novo deve seguir o pedido do usuário. Não alterar automaticamente cartas/recompensas para fazer o gráfico parecer melhor.

## Verificação e encerramento de uma nova entrega

```text
node --test tests/*.test.cjs
node aprendizado/validar.cjs
node aprendizado/documentar.cjs
node scripts/docs-check.cjs
```

Se alterar apenas documentação, não repetir simulações. Se alterar política, regras ou treinamento, medir novamente com fontes registradas; atualizar os derivados afetados conforme o roteiro. Regenerar o relatório se seus dados mudarem, executar `aprendizado/verificar-ui.cjs --playwright CAMINHO_DO_PLAYWRIGHT`, atualizar a passagem de trabalho, revisar documentos dependentes e somente então executar `node scripts/docs-check.cjs --write` e `node scripts/package.cjs`.

Prompt curto para retomar em outro chat:

> Leia COMECE_AQUI.md e aprendizado/CONTINUIDADE.md. Preserve a referência de 512 lobbies e os quatro bots fixos. Confira os resultados e hashes antes de continuar. A melhora no teste reservado ainda é inconclusiva; diferencie preferências programadas, mudanças observadas e estratégias efetivamente demonstradas. Continue a partir do próximo pedido do usuário, sem depender do histórico deste chat.

## Compatibilidade 2.8.0

Os pesos/resultados 2.4.3 continuam históricos, sem novo treinamento. O motor atual tem quatro descobertas econômicas e opções de campo; o ambiente PPO mantém o padrão de sete vagas e não expõe regras variáveis. Não usar suas features normalizadas por sete para partidas de dez vagas sem revisar a representação e treinar/validar de novo. O contexto privado `externalRecruit` agora também é usado pelo servidor online, com testes próprios.


3.2.0: vida/renda configuráveis e níveis por adversário acrescentados ao jogo. O registro de compatibilidade identifica o novo motor; pesos e dados históricos continuam preservados, sem retreino ou alegação de validade para essas opções.

3.3.1 completa vagas em lojas congeladas; hash corrente registrado na compatibilidade. Nenhuma alteração nos pesos/coortes históricas e nenhum novo treino.
