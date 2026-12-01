# Aprendizado por reforço — quatro aprendizes contra quatro bots atuais

**Integração 2.7.0:** os bots do jogo agora usam [busca convencional adaptativa](../docs/bots.md). Nenhuma rede foi treinada ou substituída nesta revisão. O experimento abaixo continua sendo a disputa histórica 2.4.3, com os adversários daquela versão; seus 512 treinos não medem os novos bots.

**Referência histórica — motor 2.4.3:** os bônus automáticos de família foram removidos na versão 2.5.0. Estes resultados e pesos preservam o treino anterior; não validam o equilíbrio atual. Retomar/avaliar o modelo antigo com o motor atual é bloqueado por hash. Para a versão atual, inicie um novo treino em outra pasta. Para conferir somente a integridade histórica: `node aprendizado/validar.cjs --historical`.

Laboratório local de Reinos da Fauna, criado em **30/11/2026**. Abra o [relatório visual](resultados/index.html), o [resumo TXT](resultados/resumo.txt) ou os [dados](resultados/dados.json). O treinamento é executável, salva os pesos e mede os resultados; a melhora não é presumida.

**Para outro chat continuar:** leia [CONTINUIDADE.md](CONTINUIDADE.md). As [estratégias programadas e os comportamentos observados](resultados/estrategias.md) estão documentados separadamente, com frequências reais do teste e limites de interpretação.

O ambiente atual reconhece créditos de renovação e o alvo `-1` como a própria carta, com máscara, observação e features correspondentes. A inclusão do Alevino e dos recursos produz **222 entradas de estado e 155 de ação**. Pesos antigos têm outra arquitetura: não podem ser carregados na rede atual. A validação histórica confere formas e valores finitos na arquitetura salva, usando snapshots de motor, ambiente e features; o modo estrito mantém a rejeição. Novo treino exige inicialização compatível em outra pasta, sem sobrescrever os pesos históricos.

## Primeira referência medida

Foram **512 lobbies de treino**, seeds 4800001–4800512, **2.048 participações dos aprendizes**, **8.036 rodadas**, **208.369 decisões**, **32 lotes**, **768 passos Adam por rede** e **196.608 amostras processadas pelo gradiente contando épocas**. O treinamento levou 381,2 segundos nesta execução local; isso não é uma estimativa para outras máquinas ou configurações.

Na validação, o checkpoint selecionado foi o de **448 lobbies** (672 passos Adam por rede): colocação média de **5,679 para 5,473**. O checkpoint mais recente, com 512 lobbies, ficou em 5,531. Os dois são preservados: `checkpoint.json` retoma o mais recente; `resultados/modelo.json` contém o selecionado.

No **teste reservado de 112 lobbies**, a colocação passou de **5,647 para 5,641**, ganho de **0,0067 posição**, IC95 **−0,1719 a +0,1853**. As vitórias dos quatro aprendizes passaram de **11 para 10** em 448 participações por versão; Top 4 permaneceu em **28,57%**. **Resultado inconclusivo: esta execução não demonstrou melhora consistente.** Os números da validação não substituem esse teste. A infraestrutura funciona e os pesos mudaram, mas melhorar o desempenho exigirá novos experimentos, mais dados ou mudanças de representação/treinamento, com novos testes reservados.

| Rede | Colocação inicial no teste | Colocação treinada no teste | Vitórias iniciais → treinadas |
| --- | ---: | ---: | ---: |
| rl-1 | 5,589 | 5,527 | 4 → 2 |
| rl-2 | 5,750 | 5,625 | 2 → 3 |
| rl-3 | 5,688 | 6,000 | 2 → 1 |
| rl-4 | 5,563 | 5,411 | 3 → 4 |

Cada rede teve 112 participações por versão. Essas diferenças individuais são descritivas e não foram usadas para selecionar uma mistura de redes após o teste. O hash do motor desta referência é `2da21ba37c4e460bd218a96bceedda187c843da24f549e03b52e0172ebc8207b`; os demais hashes estão nos dados e no modelo.

## Começar e continuar

Requer **Node.js 22 ou superior**. Não exige Python, PyTorch, instalação de pacotes, conta ou conexão com a internet. O jogo normal continua abrindo por `index.html`. A rede e o treinamento PPO foram implementados neste diretório com testes de gradientes e de integração.

```text
node aprendizado/treinar.cjs --games 512 --publish
```

Também é possível abrir `aprendizado/TREINAR.cmd`. O padrão está em [config.json](config.json). Cada execução cria uma pasta nova em `aprendizado/execucoes`, que fica local. `--publish` atualiza o relatório e o modelo em `resultados`; não envia nada à internet. Recarregue o HTML para ver o último checkpoint concluído. O processo termina após a quantidade pedida.

```text
node aprendizado/treinar.cjs --resume aprendizado/execucoes/referencia-001/checkpoint.json --games 512 --out aprendizado/execucoes/continuacao-001 --publish
```

Ao retomar, `--games` significa **partidas adicionais**. São recuperados pesos, momentos do Adam, contadores e RNG do otimizador. Os hashes das fontes precisam corresponder: uma mudança do motor, algoritmo ou configuração exige nova execução. O checkpoint é gravado ao fim de cada lote. Ctrl+C pede parada ao concluir o lote atual; se houver encerramento forçado do processo, retome o último checkpoint salvo. Não edite as fontes durante um treino.

Uma avaliação independente, sem alterar pesos:

```text
node aprendizado/avaliar.cjs --model aprendizado/resultados/modelo.json --games 56 --seed 9800001 --out aprendizado/execucoes/avaliacao-001
node aprendizado/validar.cjs
```

## Participantes e redes

- Cada lobby tem **quatro bots existentes**, que executam `botRecruit` sem aprendizado, e **quatro aprendizes independentes**, identificados como `rl-1` a `rl-4`.
- Os quatro aprendizes competem individualmente, inclusive entre si. Não compartilham recompensa, gradientes ou pesos.
- Assentos alternam por `seed % 8`. As 14 preferências iniciais seguem `(seed * 8 + assento) % 14`, permitindo comparação sobre as mesmas preferências e ofertas possíveis. As decisões continuam livres para comprar outras famílias.
- Há **uma rede actor-critic por aprendiz**: 219 entradas, uma camada de 32 neurônios tanh, 154 coeficientes de avaliação de ações e uma saída de valor. São **12.155 parâmetros treináveis por rede**, **48.620 no total**. Os momentos do Adam são estado do otimizador e não entram nessa contagem.
- A rede recebe estatísticas próprias, contagens de cartas do campo/mão, famílias, habilidades, fase econômica e resumo do último campo público do próximo oponente. Cada ação recebe identidade da carta, atributos, alvo, posição, duplicatas e contexto posicional. Não há leitura de imagens.

## O que é aprendido

A política calcula `logit(ação) = prior heurístico fixo + coeficientes neurais(estado) · atributos(ação)`. Softmax produz as probabilidades e somente ações válidas são consideradas. O prior está explicitamente em [features.cjs](features.cjs); ele usa valores e preferências do jogo para começar com algum comportamento útil. **Não é um resultado aprendido, nem uma cópia exata da política dos quatro bots fixos.** A camada de saída neural começa zerada; as camadas internas têm inicializações reproduzíveis diferentes.

PPO ajusta o termo neural a partir dos resultados. Cada aprendiz usa somente suas próprias trajetórias. A saída de valor estima o retorno final e serve como baseline, sem exigir um modelo diferenciável do motor. O gradiente de PPO, incluindo clipping e entropia, tem verificação por diferenças finitas em [learning.test.cjs](../tests/learning.test.cjs).

Padrões: lotes de 16 lobbies; no máximo 512 decisões amostradas por rede/lote; até três épocas; minibatches de 64; taxa Adam 0,0003; clipping 0,2; entropia 0,003; coeficiente de valor 0,5; norma máxima do gradiente 0,5. Uma época posterior é interrompida se o KL médio observado ultrapassar 0,06. O retorno Monte Carlo é terminal, **gamma=1**, e as vantagens são normalizadas por rede/lote. Não há replay de experiências de versões antigas.

Os pesos não mudam durante a coleta do lote ou durante as avaliações. O relatório diferencia lobbies, participações, decisões, lotes, amostras processadas com repetição e passos reais do Adam. Nem toda decisão coletada participa do gradiente, devido à amostragem máxima de 512; estados com uma única ação legal não entram na atualização.

## Recompensa

| Colocação | Pontos |
| --- | ---: |
| 1º | +100 |
| 2º | +50 |
| 3º | +25 |
| 4º | +10 |
| 5º | −10 |
| 6º | −25 |
| 7º | −50 |
| 8º | −100 |

A pontuação é dividida por 100 no cálculo do gradiente. Não se atribuem pontos extras por comprar cartas, fazer triplas, acumular ouro ou atributos. Não existe recompensa de equipe. A vitória é o maior retorno possível; uma derrota de combate isolada só afeta a pontuação por suas consequências sobre a colocação. A recompensa esparsa evita ensinar objetivos artificiais, mas torna o aprendizado mais lento.

## Interface com o jogo

[ambiente.cjs](ambiente.cjs) expõe `Environment`, `observe()`, `legalActions()`, `step(actionId)` e `result()`. O treinamento usa chamadas diretas no mesmo processo. O motor ganha somente dois pontos de integração: `withRecruitPlayer` isola as descobertas de cada jogador e `endTurn(..., {recruit:false})` resolve uma rodada já recrutada, sem executar os bots novamente. Sem essas opções, o jogo original mantém o fluxo anterior.

O controlador pode comprar, vender do campo/mão, jogar com posição e alvo explícitos, reorganizar, renovar, congelar/descongelar, evoluir, escolher descobertas e encerrar. O motor resolve combate, alvos aleatórios, mortes e efeitos conforme as regras reais. A lista `actions` é a máscara de legalidade: use apenas os IDs retornados na observação atual.

Há um limite de 48 ações por turno, além das descobertas obrigatórias, para impedir ciclos de reorganização/congelamento. Ao atingir o limite, somente encerrar fica disponível. O relatório conta encerramentos forçados. Isso é uma restrição do ambiente de treinamento, aplicada também nas avaliações, não uma regra nova da interface humana.

O transporte [api.cjs](api.cjs) permite integrar outros programas por **JSON Lines em stdin/stdout**:

```text
node aprendizado/api.cjs
```

Cada linha é uma requisição; cada resposta inclui o mesmo `id` e `result` ou `error`:

```json
{"id":1,"method":"reset","params":{"seed":4800001}}
{"id":2,"method":"observe"}
{"id":3,"method":"step","params":{"action":"buy:0::"}}
{"id":4,"method":"result"}
```

`result` só é válido depois do término. Após `step`, a observação pode pertencer a outro aprendiz. O exemplo de compra só é válido se constar em `actions`. O ambiente entrega apenas informações próprias e públicas; o estado do RNG, lojas/mãos adversárias e ofertas futuras não são expostos.

**MCP é opcional:** um adaptador futuro pode apresentar esses métodos como ferramentas para uma IA conversacional. O treinamento numérico não precisa dele; chamadas diretas evitam transporte e execução de uma ferramenta por decisão. Oito participantes simultâneos no jogo não exigem oito processos: este primeiro treinador percorre as decisões e os lobbies sequencialmente. Paralelizar lobbies é uma melhoria posterior de desempenho, não requisito para aprender.

## Como medir evolução

1. Avaliar a política inicial antes de treinar.
2. Treinar com seeds começando em **4800001**.
3. A cada 64 lobbies, avaliar os pesos congelados nas mesmas **56 seeds, 6800001–6800056**. Essa é a validação; ela escolhe o checkpoint com maior pontuação média.
4. Ao concluir, comparar a política inicial e o checkpoint escolhido em **112 seeds reservadas, 8800001–8800112**. Esse teste não escolhe pesos. Uma execução retomada usa um novo bloco de teste.

As curvas mostram somente validações, sem suavização. Os lotes de treino ficam separados nos dados. Cada avaliação mantém quatro bots atuais e quatro aprendizes; o checkpoint escolhido é o conjunto das quatro redes, e não uma mistura escolhida depois pelo teste.

Colocação menor é melhor. Vitórias por participação usam `campeões RL / (4 × lobbies)`; vitórias do grupo usam `campeões RL / lobbies`. Top 4 também usa participações. A melhora final é `colocação inicial − colocação treinada`, pareada por semente e agrupada por lobby, com intervalo normal descritivo de 95%. Isso evita tratar os quatro aprendizes do mesmo lobby como quatro observações independentes para a diferença principal. As taxas de Wilson por participação são descritivas e não removem a dependência dentro do lobby.

Limitações: uma inicialização/execução, número limitado de partidas, escolhas influenciadas pelo prior, representações resumidas das cartas, recompensa tardia e mudanças nos outros três aprendizes. Uma curva crescente na validação pode não se repetir no teste. Melhorar contra esta política não demonstra equilíbrio das cartas ou força contra humanos. O bot continua sem memória recorrente ou planejamento explícito por árvore de busca. As 14 preferências não são uma lista exaustiva de estratégias que a rede conseguirá descobrir.

## Arquivos e manutenção

| Arquivo | Função |
| --- | --- |
| [ambiente.cjs](ambiente.cjs) | Regras de controle, observação, máscara e partidas 4 × 4 |
| [features.cjs](features.cjs) | Representações numéricas e prior congelado |
| [rede.cjs](rede.cjs) | Rede, PPO, Adam, gradientes e serialização |
| [treinar.cjs](treinar.cjs) | Coleta, atualizações, validações, teste e retomada |
| [metricas.cjs](metricas.cjs) | Denominadores e comparação pareada |
| [api.cjs](api.cjs) | Transporte local para agentes externos |
| [avaliar.cjs](avaliar.cjs) | Novas avaliações sem treino |
| [relatorio.cjs](relatorio.cjs) | HTML, CSV e TXT |
| [validar.cjs](validar.cjs) | Integridade de fontes, pesos, contadores e métricas |
| [resultados/modelo.json](resultados/modelo.json) | Quatro redes do checkpoint selecionado |

O checkpoint local contém também as redes mais recentes e seu otimizador para retomar; o modelo publicado é o selecionado na validação, que pode ser anterior ao último lote. Não misture essas duas contagens. `resultados` entra no pacote; `execucoes` permanece local. Preserve execuções antigas.

Após alterar motor, política, recompensas ou representações, rode os testes, inicie uma nova referência, atualize este documento e [COMECE_AQUI.md](../COMECE_AQUI.md), valide os dados e a interface, revise as dependências com [MANUTENCAO.md](../docs/MANUTENCAO.md), registre os hashes e regenere o pacote. A simulação dos bots tradicionais e o laboratório RL são experimentos separados.

Referência do algoritmo: [Proximal Policy Optimization Algorithms](https://arxiv.org/abs/1707.06347). A implementação aqui usa retorno Monte Carlo terminal e prior residual explícito, não afirma reproduzir todas as escolhas experimentais do artigo.

## Compatibilidade 2.8.0

Os pesos/resultados 2.4.3 continuam históricos, sem novo treinamento. O motor atual tem quatro descobertas econômicas e opções de campo; o ambiente PPO mantém o padrão de sete vagas e não expõe regras variáveis. Não usar suas features normalizadas por sete para partidas de dez vagas sem revisar a representação e treinar/validar de novo. O contexto privado `externalRecruit` agora também é usado pelo servidor online, com testes próprios.
