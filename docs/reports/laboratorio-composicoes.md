# Laboratório de composições sem decisões de bots

Referência controlada v1 · 72 lobbies completos, 576 participações e 4608 confrontos isolados. 0 alertas auditados; 0 chamadas de decisões de bots.

[Abrir dashboard](laboratorio-composicoes.html) · [Dados](laboratorio-composicoes.json) · [CSV](laboratorio-composicoes.csv) · [Método e limites](../laboratorio-composicoes.md)

Motor SHA-256: 7a865ae6f86d73f81a5c4a3e0e402775a655176127e62a305064761713d3f3bd. Execução local: simulador/execucoes/laboratorio-v1-16100001. Coorte distinta dos estudos de bots 3.1. Não altera cartas, regras ou propostas pendentes.

| Cenário | Composição | Ouro líquido projetado até núcleo | Rodada projetada | Chegaram vivos | Vida perdida mediana entre quem chegou | Ganho permanente em 3 rodadas sem combate |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Acesso direto | Marés | 36 | 7 | 48/48 | 19 | 19 |
| Acesso direto | Matilha crescente | 33 | 7 | 48/48 | 4 | 40 |
| Acesso direto | Enxame | 30 | 7 | 48/48 | 12.5 | 0 |
| Acesso direto | Mortes mistas | 43 | 9 | 48/48 | 25.5 | 4 |
| 1 renovação | Marés | 36 | 7 | 48/48 | 18 | 19 |
| 1 renovação | Matilha crescente | 36 | 7 | 48/48 | 4 | 40 |
| 1 renovação | Enxame | 33 | 7 | 48/48 | 14.5 | 0 |
| 1 renovação | Mortes mistas | 47 | 9 | 48/48 | 19.5 | 4 |
| 2 renovações | Marés | 36 | 7 | 48/48 | 16 | 0 |
| 2 renovações | Matilha crescente | 36 | 7 | 48/48 | 5 | 40 |
| 2 renovações | Enxame | 36 | 7 | 48/48 | 10 | 0 |
| 2 renovações | Mortes mistas | 51 | 9 | 48/48 | 15 | 4 |

Vida perdida e escala pertencem a protocolos diferentes. Ganho permanente baixo não implica combate fraco; invocações e efeitos temporários estão nos confrontos.

- Ofertas garantidas após a procura prescrita; os cenários não representam frequências de lojas naturais.
- O custo de procura se aplica aos oito participantes e pode enfraquecer também os adversários. Os cenários usam sementes distintas; suas diferenças de vida são descritivas, não efeitos causais pareados.
- Roteiros fixos, sem pivôs, avaliação ou busca. A escolha editorial de cartas, ordem, alvos e evolução influencia os resultados.
- Vida perdida é medida no início do combate da primeira rodada com o núcleo. Mediana e faixa p10–p90 incluem somente quem chegou vivo; eliminações e encerramentos antes do núcleo aparecem separados.
- Escala é a soma de ganhos positivos de ataque e vida em criaturas mantidas de uma rodada para a seguinte, por três rodadas após o núcleo, em projeção sem combate. Não inclui o valor de invocações e bônus temporários.
- A bancada sem combate não gera recompensas de morte. Os lobbies aplicam as recompensas reais, preservando a diferença entre os protocolos.
- Confrontos isolados usam campos de uma trajetória editorial por composição/cenário, 32 sementes e duas ordens de lado. Não cobrem toda variação de montagens.
- Vida inicial 40, renda máxima 10 e sete vagas. Resultados não demonstram equilíbrio humano nem o máximo teórico de uma composição.
- Intervalos de 95% por 1.000 bootstraps de lobbies; não corrigidos por múltiplas comparações. Intervalos degenerados refletem apenas a amostra.
