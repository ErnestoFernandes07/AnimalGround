# Laboratório de composições sem decisões de bots

Método autoral v1 · 02/12/2026. [Dashboard offline](reports/laboratorio-composicoes.html), [resumo](reports/laboratorio-composicoes.md), [JSON](reports/laboratorio-composicoes.json), [CSV](reports/laboratorio-composicoes.csv), [ferramentas](../balance/laboratorio/index.md).

## Objetivo e alcance

Comparar investimento, sobrevivência durante a preparação e crescimento de quatro roteiros: Marés, Matilha crescente, Enxame e Mortes mistas. Nenhuma alteração nas cartas, regras ou propostas pendentes. A evidência pertence ao motor arquivado na execução (SHA-256 7a865ae6f86d73f81a5c4a3e0e402775a655176127e62a305064761713d3f3bd). Alterações posteriores do checkout, inclusive as realizadas em paralelo, não estão incorporadas.

Os roteiros são escolhas editoriais explícitas, portanto ainda introduzem pressupostos. Não representam o melhor jogador possível. O controlador não usa busca, avaliação de poder ou adaptação ao adversário. Chamadas às funções de decisão dos bots são bloqueadas no runtime isolado. Alvos e posição seguem listas fixas; quando uma descoberta ocorre, a primeira opção é escolhida sem pontuação.

## Três protocolos separados

1. **Sobrevivência:** 24 lobbies por condição, 72 no total, dois participantes de cada roteiro, assentos rotacionados, até o campeão. Vida inicial 40, renda máxima 10, sete vagas. Operações e combate usam as regras reais. Vida não é restaurada. Recompensas de combate são entregues na rodada correta. O relatório conserva os oito resultados, inclusive eliminações antes do núcleo.
2. **Preparo sem combate:** 16 rodadas com compras, limites, economia, melhorias e fins de turno reais, mas transições sem combates. Cada transição artificial é registrada. Não há dano, eliminações ou recompensas por mortes. Fornece custo e crescimento condicionais; não é contado como lobby ou sobrevivência.
3. **Confrontos isolados:** formações das rodadas 5, 9, 13 e 16, seis pares, 32 sementes por par, duas ordens de lado. São 1.536 combates por cenário, 4.608 no total. Recursos desses combates não retornam à bancada. As duas ordens da mesma seed não são observações totalmente independentes.

## Acesso às peças

As ofertas respeitam nível e tamanho da loja, mas são substituídas por ofertas controladas, com registro de antes/depois. Nenhuma carta entra gratuitamente em mão ou campo. Compras custam três, vendas devolvem o valor real e evoluções usam o custo do motor.

- **Acesso direto:** peças elegíveis aparecem na primeira loja controlada.
- **Uma renovação:** a partir da R3, uma renovação paga precede cada rodada de compras.
- **Duas renovações:** a partir da R3, duas renovações pagas precedem cada rodada de compras.

Procura é por rodada de compras, não por carta. Só começa com orçamento para as renovações e uma compra. Evoluções são tentadas antes da procura. Compras pendentes aguardam nível, rodada mínima e ouro. Cartas animais geradas são vendidas da mão; Marés são utilizadas nos alvos prescritos. Essa escolha limita o aproveitamento estratégico de descobertas e geração.

As condições se aplicam aos oito participantes. Maior procura pode enfraquecer os adversários e reduzir o dano em certos casos. Os cenários usam seeds diferentes; comparações entre eles são descritivas, sem estimador causal pareado. Não são percentis de sorte nem custos esperados de lojas naturais.

## Roteiros e estágios

Compras, alvos e posições: [config.cjs](../balance/laboratorio/config.cjs). Evoluções são tentadas em R2, R4, R6, R8 e R10; quando falta ouro, ficam pendentes.

| Roteiro | Núcleo considerado pronto | Versão forte |
| --- | --- | --- |
| Marés | Caranguejo, Tubarão, Arraia, Polvo | Tubarão, Arraia, Polvo, Moreia, Kraken |
| Matilha | Cão, Dingo, Lobo Alfa | Lobo Alfa, Panda, Lobo Ancestral |
| Enxame | Abelha, Escaravelho | Rainha, Escaravelho, Tatu |
| Mortes mistas | Flamingo, Casulo, Tatu | Bisão, Baleia, Tatu |

Essas definições são editoriais e têm tamanhos diferentes. O custo inclui tudo comprado até a rodada em que o núcleo está presente, e não apenas as peças obrigatórias. Não é custo mínimo otimizado. O campo completo fica visível. A bancada não força douradas. A partir da R12, após concluir as compras, tenta até dois ciclos por turno: Peixe, Husky, Cupim ou Elefante, respectivamente; a última carta do ciclo permanece no campo.

## Métricas e denominadores

- **Custo líquido projetado até núcleo:** compras + evoluções + renovações − vendas, no término do recrutamento da primeira rodada com o núcleo, na bancada sem combate. Ouro não gasto não conta como custo. Não estima custo de oportunidade nem procura natural.
- **Custo observado:** mesma conta nos participantes dos lobbies que chegaram vivos. Disponível no JSON, separado da projeção.
- **Vida perdida até núcleo:** 40 menos a vida no término do recrutamento da primeira rodada com o núcleo, antes do combate daquela rodada. Mediana e p10–p90 incluem somente quem chegou vivo. Quem morreu antes não recebe valor zero; mortes e encerramentos antes da montagem são separados.
- **Chegaram ao núcleo / forte:** participantes que satisfizeram cada definição ao menos uma vez, sobre os 48 daquele roteiro/cenário. O marco continua registrado se uma peça for vendida depois.
- **Escala em três rodadas:** soma dos ganhos positivos de ataque e vida nas criaturas com o mesmo UID que permaneceram de uma rodada para a seguinte, nas três rodadas posteriores ao núcleo, sem combate. Exclui corpos de novas compras e cartas já vendidas. Janela explícita; resultado nulo quando falta uma rodada. Não mede perdas por substituição, invocações, bônus temporários ou utilidade econômica.
- **Curva de atributos:** ataque + vida do campo permanente após o fim do turno, incluindo corpos comprados. Não inclui sobreviventes ou buffs temporários de combate. Não equivale à métrica de escala ou ao poder total.
- **Confrontos:** (vitórias + 0,5 × empates) / 64, linha contra coluna. Células espelhadas são complementares. Vitórias, empates, derrotas e denominadores ficam disponíveis. Não há meta de 50% em todos os pares.
- **Incerteza:** JSON inclui IC95 percentil de 1.000 bootstraps de lobbies inteiros, mantendo os dois membros de cada composição. Sem correção por múltiplas comparações. Intervalo degenerado reflete somente a amostra. p10–p90 de vida é dispersão observada, não intervalo de confiança.

## Registro integral e reanálise

Contrato próprio schema 1: [schema](../balance/laboratorio/schema.json), [validador](../balance/laboratorio/validate.cjs). Preserva runtime, catálogo, configuração, sementes, hashes, estados, mão/loja/campo, ações antes/depois, operações internas, lojas controladas, transições, combates completos, resultados e marcador final. Falhas conservam parciais; arquivos não são sobrescritos.

Brutos locais em simulador/execucoes/laboratorio-v1-16100001, excluídos do pacote. Sementes dos lobbies: 16100001–16100024, 16110001–16110024 e 16120001–16120024. Seeds das bancadas/combates constam no manifesto e eventos. Identidade: execução + fontes com hashes + seed.

Reanalisar sem novas partidas:

    node balance/laboratorio/report.cjs simulador/execucoes/laboratorio-v1-16100001

Nova coleta, apenas para um novo estudo autorizado, com pasta e semente novas:

    node balance/laboratorio/run.cjs --games 24 --seed NOVA_SEMENTE --out NOVA_PASTA

Não ajustar roteiros pelas mesmas seeds e reapresentar a coleta como validação independente. Receita nova requer nova coorte.

## Manutenção e verificação

Alterar roteiro/motor requer testes de ações legais, nova coleta integral, relatório, QA, índices e log. Alterar apenas dashboard/métricas requer reanálise dos registros, sem partidas novas.

Testes verificam equivalência com/sem instrumentação, preservação de registros, pagamentos, limites, oito colocações e separação das bancadas. [QA](reports/laboratorio-composicoes-qa.json) verifica cenários, seleção, matriz, slider, retratos e larguras 1440/390/320. [Fontes do relatório](reports/laboratorio-composicoes-fontes.json) registra hashes dos dados, HTML, CSV e gerador.
