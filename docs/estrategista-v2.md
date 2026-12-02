# Pesquisa e revisão do Estrategista v2

Pesquisa e avaliação em 02/12/2026. Esta é uma nova política convencional, sem RL e sem composição final obrigatória. As taxas históricas da v1 não servem como controle direto: aquela reserva usou regras 2.8; esta experiência usa uma fotografia do motor com Marés. Não confundir resultados de bots com equilíbrio humano.

## Referências primárias e decisões

- [AutoTavern](https://github.com/MCG-NJU/AutoTavern): referência de ambiente reproduzível para partidas completas de oito jogadores e tarefas de decisão. O agente treinado e seus pesos não estão incluídos na distribuição pública consultada. Aproveitar o desenho dos testes, não supor que há um campeão pronto para importar.
- [Arquitetura TavernGym](https://github.com/MCG-NJU/AutoTavern/blob/main/docs/ARCHITECTURE.md): separar regras, observação pública e ações legais. Clonar o estado pode copiar o RNG; a busca deve usar aleatoriedade própria para não conhecer o futuro real. Aplicação local: projeções isoladas, sementes de busca e regras comuns entre políticas.
- [Hearthstone Battleground: An AI Assistant with Monte Carlo Tree Search](https://easychair.org/publications/paper/Kftf), 2022: demonstra busca com simulações em um recorte de seis turnos. Não demonstra superioridade em lobbies completos de oito jogadores. Aplicação proposta: limitar o orçamento da busca e validar no lobby inteiro; não transportar percentuais do artigo para este jogo.
- [Optimizing Hearthstone Agents using an Evolutionary Algorithm](https://arxiv.org/abs/2410.19681): otimiza mecanismos de decisão por coevolução no Hearthstone tradicional. Motiva testar coeficientes offline, mas não prova que a mesma configuração funcione em autobattlers. Aqui usamos comparação explícita de variantes, não implementamos o algoritmo evolutivo do artigo.

Nenhum código externo foi instalado ou incorporado. A implementação local é própria. MCTS integral, redes neurais e treinamento durante a partida não fazem parte desta revisão. Minha conclusão técnica: antes de aprofundar a árvore, corrigir a função de avaliação; uma busca maior pode amplificar um critério errado.

## Defeitos investigados

- A v1 desconta ouro gasto e pode preferir conservar recursos a melhorar o campo. O dinheiro não deve receber uma segunda penalidade em compras normais.
- A projeção real não conserva automaticamente o bônus heurístico de pares e recompensas de descoberta; removê-lo muda indevidamente a comparação com evolução e compras comuns.
- Uma segunda compra pode valorizar a primeira sem ser executada. Revalidar e tentar executar o seguimento visível após a ação real; nunca depender de uma loja futura conhecida.
- Comprar, remover uma peça permanente e vender a compra pode deixar o campo enfraquecido. O ciclo explícito só compete com vaga livre, preservando as peças existentes.
- Comparar duas candidatas com mais amostras e as demais com menos mistura estimativas. A revisão usa orçamento consistente nas compras avaliadas.

## Experimentos e rastreabilidade

`balance/estrategista-v2/run.cjs` usa regras e adversários congelados em `balance/estrategista-v2/sources-start.json` (cópia bruta também em `outputs/estrategista-v2`), com cópia do motor em `balance/estrategista-v2/engine-reference.cjs`. Isso isola alterações paralelas em `src/engine.js`. Cada execução salva também fontes executáveis completas no próprio runtime; não depende do arquivo vivo para reanalisar. A configuração do simulador se chama `current`, mas a origem efetiva desta experiência é o snapshot declarado e seus hashes.

`dev*.json` são índices de desenvolvimento, não avaliação reservada. Cada um aponta para `simulador/execucoes/gui/ID`: manifestos, JSONL gzip de toda a partida, mãos, lojas, operações, estados, combates, exportações e relatório. Os replays não entram no pacote; não apagá-los. O primeiro protótipo e seus fontes auxiliares também estão em `outputs/estrategista-v2/dev01-source`.

Desenvolvimento misto: dois Estrategistas v2, dois Adaptativos Marés, dois Exploradores v1 e dois Arquitetos v1, sete posições de campo, orçamento normal e assentos rotativos. Reutilizar seeds no desenvolvimento permite comparação exploratória; resultados de variantes selecionadas nessa amostra não são prova de superioridade.

## Regra de renovação experimental

A variante dev07 calcula, sobre o catálogo recrutável do nível atual, os ganhos heurísticos das compras e a distribuição do melhor ganho de uma nova loja. Como `fillShop` nesta referência sorteia cartas uniformemente com reposição, usa a CDF desse catálogo para o máximo dos slots. Isso é uma expectativa do avaliador, não probabilidade calibrada de vencer. Não consulta lojas futuras nem requer composição fechada. Limites: campo cheio, mais de 18 de vida, pelo menos seis moedas, até duas renovações planejadas por turno; mantém verba de compra. Evolução com ganho superior é decidida antes. Alterar a distribuição da loja exige rever este cálculo.

A variante com refinamento compara até três substituições/alvos por compra já pré-selecionada usando combates. A ampliação não enumera todas as sequências possíveis. O teste de regressão contém uma situação em que trocar a peça escolhida pela heurística melhora a avaliação de combate.

## Política selecionada e ordem ativa das decisões

Congelada em `lock.json` antes da reserva: **dev02**, escolhida pela maior taxa de campeões no desenvolvimento (desempate por colocação média). As sete variantes reutilizaram as mesmas 32 seeds; são 224 lobbies executados, mas somente 32 sementes distintas de desenvolvimento. Isso envolve seleção e não deve ser tratado como teste independente.

Configuração: `growth=1.5`, `upgrade=1.15`, `width=4`, `cycles=true`, `refine=false`, `opportunity=false`. **Refinamento adicional das substituições e expectativa de renovação estão desativados na referência final**, apesar de existirem como experimentos no código. Não apresentar essas opções como melhorias comprovadas.

1. Usar cartas da mão quando melhoram a formação, resolver triplas/descobertas e vender recursos descartáveis, seguindo os alvos e regras do motor.
2. Avaliar até quatro compras candidatas: força, crescimento, pares, descobertas e resultado de combate. Crescimento permanente recebe fator 1,5 sobre a estimativa herdada. Compras comuns não recebem a penalidade adicional de ouro da v1.
3. Examinar uma segunda compra já visível quando há verba; o ganho de duas compras é descontado por 1,65. Após executar a primeira, revalidar a segunda com o estado real e executá-la somente se ainda legal e útil. Não assume futuras cartas da loja.
4. Considerar usar e vender uma carta com campo de pelo menos três unidades e vaga livre. A projeção usa operações reais em estado isolado. Não remover peça existente para abrir o ciclo. Cartas geradas normais podem ser vendidas; pares, douradas, recompensas e Marés ficam protegidos. O ramo compete apenas se melhora o valor do campo/recursos ou recupera o ouro.
5. Comparar evolução com a melhor compra usando fator 1,15 sobre a avaliação herdada de ritmo, vida e prontidão. Preservar uma oferta valiosa inacessível por congelamento; nas demais situações, usar o orçamento restante para procurar melhorias.
6. Avaliar descobertas também por combate; usar 12 amostras por avaliação normal (16 com vida baixa, duas no orçamento reduzido). As amostras usam campos públicos da abertura da rodada. Não há acesso às mãos ou lojas inimigas.
7. No posicionamento, examinar oito alternativas no normal e doze no difícil, e confirmar uma troca com outras sementes.

As estimativas específicas das habilidades continuam herdadas do motor e precisam de manutenção quando efeitos mudam. Não existe consulta a uma receita de composição para dirigir a compra. Os rótulos de composição servem para os relatórios.

## Reserva e reprodução

- `reserve-mixed`: 160 lobbies, seeds 15100001–15100160; dois de cada: v2, Adaptativo Marés, Explorador v1 e Arquiteto v1.
- `reserve-v1`: 80 lobbies, seeds 15200001–15200080; quatro v2 versus quatro v1, sob as mesmas regras Marés. É a comparação direta entre versões; não comparar com a taxa histórica da v1 na 2.8.
- Campo sete, normal, assentos rotativos, dois workers por execução. Parâmetros congelados; nenhum ajuste após consultar a reserva. Fontes e protocolos em `lock.json`. Cada índice de reserva tem o ID da pasta com replay integral.

Reanalisar sem jogar: `node balance/estrategista-v2/report.cjs`. O gerador verifica hashes dos runtimes e dos replays, separa coortes, calcula taxas e bootstrap por lobby (2.000 amostras), e escreve JSON, Markdown, CSV por composição e dashboard HTML. Intervalos individuais, sem correção por comparações múltiplas. As mesmas seeds não são novo aprendizado.

Para novo estudo, use outro rótulo e sementes em `node balance/estrategista-v2/run.cjs NOME QUANTIDADE SEED mixed` ou `v1`. O comando recusa sobrescrever índices existentes. Não editar esta v2 congelada; para ajustar, criar nova versão. Construção da GUI usa o motor atual recebido; resultados desta reserva validam somente o snapshot indicado pelo hash.

## Resultado e decisão de uso

A v2 venceu 49 dos 80 lobbies 4×4 contra a v1 (49/320 participações, 15,31%; v1: 31/320, 9,69%). No misto, venceu 40/320 participações (12,50%), contra 34/320 Adaptativos Marés (10,63%), 42/320 Exploradores (13,13%) e 44/320 Arquitetos (13,75%). Houve melhora sobre a v1 nesta comparação direta, mas **a meta de superar todos os bots não foi demonstrada**. Não promover a v2 a bot padrão nem interpretar a diferença nominal sobre o Adaptativo como superioridade estabelecida. Intervalos e colocação em [relatório completo](reports/estrategista-v2.md); [dashboard](reports/estrategista-v2.html).

As alterações paralelas posteriores em Aves/Famílias não estão nesta reserva. O ID `adaptativo-mares` foi renomeado na GUI para Adaptativo Famílias durante o trabalho, mas os adversários deste experimento continuam os fontes Marés congelados no início. A fotografia de regras, hashes e executáveis completos prevalece sobre o nome exibido.

Os nove testes pertinentes passaram. Uma reprodução funcional da seed 15000001 confirmou métricas idênticas às da variante dev02 selecionada; o hash bruto difere por metadados de execução. Não somar essa reprodução à amostra independente. QA GUI atual fica em `docs/reports/simulador-gui-qa-atual.json`; `simulador-gui-qa.json` continua histórico e foi preservado.

Na comparação direta, a diferença de vitórias foi +5,625 pontos percentuais por participação, IC95 [0; 10,625]; o intervalo toca zero. A melhora de colocação foi 0,4625 lugar, IC95 [0,08125; 0,83125]. No misto, todos os intervalos de diferenças de vitória incluem zero; o Arquiteto teve melhor colocação média. Os dados sustentam uma revisão útil frente à v1, não o título de melhor bot. O ramo explícito de ciclagem realizou somente uma venda em toda a reserva; não afirmar que ele explorou ciclos econômicos de maneira eficaz.
