# Estrategista v1 — regras, teste e continuidade

02/12/2026. Política convencional experimental, selecionável na GUI como **Estrategista v1 · sequências flexíveis**. ID `estrategista-v1`. Não substitui o bot do jogo normal, não aprende durante a partida e não muda os snapshots anteriores. [Resultados reservados](reports/estrategista.md) e [dados](reports/estrategista.json).

**Resultado:** a v1 ficou pior que o Adaptativo na reserva 4×4 e teve a menor taxa de campeões no misto. Não recomendar sua promoção; manter como experimento para investigar as decisões.

## Objetivo e ordem das decisões

Melhorar a formação disponível e a economia sem perseguir uma receita final. Não existe família-alvo, lista de cartas obrigatórias, recompensa por fechar composição ou compromisso persistente com uma composição. Os rótulos do dicionário são usados para relatar o campo; não são metas do planejador novo.

1. Herdar do Adaptativo atual a avaliação da formação inteira, crescimento, recursos, alvos legais, triplas, descartes, evolução, renovação e congelamento. A informação adversária continua sendo a fotografia pública da abertura da rodada; mãos/lojas adversárias permanecem privadas.
2. A partir do nível 2, examinar até três compras promissoras da loja **já visível**, com as substituições propostas pelo avaliador. Para cada uma, projetar comprar/jogar e, quando legal, usar/vender a carta e recursos novos. A retirada de uma peça importante reduz o valor da formação projetada: não há proteção fixa por pertencer a uma receita.
3. Projetar uma segunda compra entre até duas candidatas restantes da loja, se houver ouro e mão disponível. As etapas usam operações reais do motor em cópias: ouro, espaço, vendas, habilidades, multiplicadores e descobertas. Podem corresponder a várias ações primitivas, mas há somente **duas etapas de compra**, não um planejador ilimitado de seis decisões arbitrárias.
4. Comparar valor da formação + recursos + ouro restante (peso 1,25, limitado a 12 moedas) + resultado de combates contra campos públicos. O peso do dinheiro ajuda a reconhecer ciclos rentáveis; não obriga guardar ouro. A busca herdada continua renovando quando não há melhoria e congelando ofertas valiosas inacessíveis.
5. Se as duas melhores alternativas estiverem a menos de dois pontos, ou houver até 15 de vida, reavaliá-las com 16 sementes de combate e outro deslocamento de seed. Risco de dano/eliminação vem da avaliação herdada. A decisão de evolução conserva a comparação heurística do Adaptativo; **não foi implementado planejamento integral de múltiplas rodadas ou de lojas futuras**.
6. Executar somente a primeira etapa selecionada e replanejar após o resultado real. A segunda compra projetada não é uma ordem obrigatória. Cartas geradas que formam pares, douradas ou recompensas de tripla não são vendidas automaticamente pelo ciclo.
7. No posicionamento, ampliar de quatro para oito candidatas no normal; difícil de oito para doze. Confirmar a melhoria com sementes diferentes, como no método herdado. A combinação completa foi testada; não foi isolada a contribuição do posicionamento.

`botReport.decisions` registra as três melhores alternativas, carta, ramo de ciclo, ganho estimado, possível compra seguinte e ouro projetado. `uncertainDecisions` conta validações adicionais; `sequenceActions` conta vendas do ramo de ciclo, inclusive recursos. Esses campos ficam nos checkpoints integrais das partidas. Uma alternativa registrada pode perder para a evolução, que é comparada depois; `selected` é a melhor compra proposta, não necessariamente a ação final. A ação efetiva deve ser conferida no log de transações.

**Compatibilidade desta evidência:** durante a finalização, o motor recebeu alterações paralelas de Marés/economia. As 160 partidas usaram o motor anterior, SHA `54f2678415cd553bce5a0be190da3d783966e882cfe6cb959dc060a443860b89`, preservado em `balance/baselines/2.8.0.cjs` e nos runtimes. Não usar estas taxas como validação do motor novo. A verificação documental/pacote global ficou pendente pela mudança externa; fontes e resultados desta reserva foram preservados.

## Adaptar a mudanças de regras

`balance/estrategista/build.cjs` recebe o motor escolhido e injeta `decisions.js`. A GUI constrói a política sobre o motor atual ou sobre a referência 2.8, sem copiar definições antigas de cartas para o novo jogo. Não importa `cores.json` nem consulta receitas para escolher compras. Habilidades reais, vendas e capacidade são resolvidas pelo motor carregado.

Isso **não garante adaptação automática a toda regra futura**. A avaliação de força/crescimento herdada ainda possui estimativas específicas de efeitos; uma nova habilidade precisa ser reconhecida por esse avaliador. Mudanças de preço, API, sorteio, filas ou estrutura das funções precisam de revisão e testes. Marcadores estruturais ausentes causam erro explícito de construção. Alterar só o texto das composições não deve orientar compras.

O snapshot `frozen-v1.cjs` e `lock.json` preservam exatamente a referência testada. Novas execuções com regras modificadas são outra coorte, identificada pelos hashes de `runtime`, mesmo que usem o mesmo algoritmo. Não apresentar as taxas desta reserva como validação de cartas futuras. Uma alteração do algoritmo pede outro ID/versão; não editar a v1 congelada.

## Limites da busca

As candidatas iniciais ainda passam pelo filtro heurístico herdado; uma oportunidade descartada nesse filtro pode ficar invisível. A projeção econômica usa um cenário de RNG de busca, reinicializado em cada projeção; não integra todas as possibilidades de descobertas/efeitos aleatórios, nem garante a renda prevista. A confirmação com várias seeds vale para os combates. Não existe acesso ao RNG futuro real da partida. Planejamento é curto; uma sinergia de longo prazo ainda pode ser subestimada.

Ouro, economia e combate são combinados por coeficientes manuais, não probabilidades calibradas de vitória. A classificação final é descritiva; diversidade de rótulos não prova que todas as estratégias sejam boas. Melhor desempenho global também não demonstra ganho isolado de cada alteração. Para investigar, fazer ablações futuras, preservando esta referência.

## Protocolo congelado

- Piloto funcional: oito lobbies, seeds 13990001–13990008, dois Estrategistas, dois Adaptativos, dois Exploradores e dois Arquitetos. Zero alertas. Não integra a reserva; nenhuma revisão da política após esse piloto.
- Reserva 4×4: 40 seeds 14000001–14000040 em duas distribuições invertidas, total **80 lobbies**, quatro Estrategistas versus quatro Adaptativos. Oito ranks por lobby. Agrupar as duas distribuições da mesma seed ao estimar incerteza.
- Reserva mista: **80 lobbies**, seeds 14010001–14010080, dois de cada política acima, assentos rotativos. Não mistura bots fracos para inflar a taxa dos fortes.
- Campo sete, regras atuais, orçamento normal, dois workers. Nenhuma regra/cartas/bot do jogo normal mudou. Computação da busca difere entre políticas; o teste mede o conjunto, não eficiência por orçamento igual.
- Código e protocolos em `lock.json` antes da primeira partida reservada. Não ajustar pelos resultados da reserva. Bootstrap com 2.000 reamostragens por seed pareada ou lobby misto; jogadores de uma partida permanecem juntos. Não extrapolar equilíbrio de bots para humanos.

Fontes, mãos, lojas, transações, combate e estados completos ficam em `simulador/execucoes/gui/ID`. `pilot-runs.json` e `evaluation-runs.json` listam os IDs; execuções aparecem no histórico da GUI. Brutos não entram no pacote. Não apagar após gerar estatísticas. As seeds repetidas do protocolo pareado são réplicas de comparação controlada, não 80 sementes independentes.

## Reproduzir análises sem jogar

```text
node balance/estrategista/report.cjs
```

Lê a reserva concluída, confere hashes das fontes e de cada replay, agrega resultados/composições e extrai os contadores do novo planejador. Não joga novas partidas. Gera `docs/reports/estrategista.json`, `estrategista.md` e `estrategista-composicoes.csv`. No CSV: `bot` é política; `composition` rótulo principal final; `n` participantes, `wins` campeões entre eles. Não é taxa causal de uma composição nem fechamento de obrigatórias.

Os comandos `node balance/estrategista/run.cjs pilot` e `evaluation` executam partidas e recusam índice de fase já existente. Para outro experimento, criar outra versão/protocolo/índice; não apagar o anterior para reutilizar o nome. O relatório guarda tempos por lote (incluem gravação/exportação), parâmetros e caminhos relativos. Registro integral e formato da GUI em [GUI.md](../simulador/GUI.md).

## Verificação e continuidade

`tests/strategist.test.cjs`: catálogo/combate comuns, construção recusa motor incompatível, ausência de receitas no planejador novo, projeção sem alterar estado/RNG e execução com atributos do catálogo alterados. Lobbies do piloto/reserva passam por validação de estado e auditor de combates. Não confundir zero alertas com prova de ausência de qualquer bug.

Consultar resultados reservados, este documento e progress log antes de alterar a política. Preservar as fontes/índices, usar novas seeds de desenvolvimento, comparar componentes separadamente e reservar outra avaliação para uma eventual v2.
