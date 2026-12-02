# Aquáticos e invocações 3.4.0 — primeira referência de bots

Resumo autoral e dados estruturados de 128 lobbies completos, 1024 participações; sementes 15410001–15410128. Oito Adaptativos Famílias, campo 7, busca normal. 0 alertas nos invariantes auditados. Motor SHA-256: 9d8540826604177835b24014648e56b26865f7724d45c646fe8fc316f48026f6. [Dados completos](aquaticos-3.4.0.json).

Esta amostra caracteriza a política atual. Não é comparação causal com os bots antigos, nem prova de equilíbrio humano. Frequência de carta mede associação, não quanto ela causou a vitória. Composições finais pequenas têm taxas instáveis. Early R1–4, mid R5–9, late R10+.

| Fase | Jogador/rodadas | Marés usadas | Ganho total médio por Maré | Gerações perdidas por capacidade | Vitórias do lado com menos atributos / confrontos desiguais |
| --- | ---: | ---: | ---: | ---: | ---: |
| early | 4096 | 155 | 2.30 | 0 | 182/1682 |
| mid | 4992 | 2482 | 4.18 | 0 | 634/2404 |
| late | 2281 | 1358 | 8.78 | 0 | 428/1012 |

Ganho por Maré inclui reações permanentes de Caranguejo, Tubarão, Arraia e Kraken em todo o campo. Não equivale ao valor escrito na habilidade. A comparação de atributos usa o campo inicial do combate; invocações e efeitos posteriores podem inverter o resultado.

| Composição final | Participações | Campeões | Vitória | Colocação média |
| --- | ---: | ---: | ---: | ---: |
| Ao morrer / Menagerie | 138 | 35 | 25.36% | 2.86 |
| Renascer / Menagerie · Aves | 104 | 29 | 27.88% | 2.41 |
| Ao jogar / Menagerie · Dragões | 105 | 12 | 11.43% | 4.76 |
| Início do combate / Menagerie · Dragões | 47 | 9 | 19.15% | 3.74 |
| Marés / Aquáticos | 114 | 8 | 7.02% | 6.03 |
| Ao morrer / Insetos | 82 | 7 | 8.54% | 3.72 |
| Ao morrer / Canídeos | 93 | 6 | 6.45% | 4.95 |
| Fim do turno / Canídeos | 40 | 5 | 12.50% | 5.08 |
| Invocação + Renascer / Aves | 30 | 5 | 16.67% | 3.10 |
| Marés + Ao morrer / Aquáticos | 9 | 4 | 44.44% | 3.00 |
| Início do combate / Insetos | 30 | 3 | 10.00% | 4.10 |
| Início + Ataque duplo / Aves | 26 | 3 | 11.54% | 4.65 |
| Início do combate / Canídeos | 20 | 1 | 5.00% | 4.65 |
| Fim do turno / Dragões | 61 | 1 | 1.64% | 5.52 |
| Ao jogar / Felinos | 13 | 0 | 0.00% | 6.00 |
| Ao morrer / Felinos | 1 | 0 | 0.00% | 5.00 |
| Tempo / Em formação | 111 | 0 | 0.00% | 6.80 |

Taxas com pouca exposição não demonstram paridade com o topo. Avaliar a estratégia do bot antes de atribuir causalmente o resultado às cartas. Menagerie continua separada de família. Os dois rótulos Aquáticos distinguem Marés e Marés + Ao morrer. Soma permanente campeã média: 233.63; participação média da maior criatura: 35.73%. O JSON contém cada campo campeão, poder de Maré, exposição de cada carta por fase e frequência ponderada pelas rodadas do campeão/demais jogadores.

Registros integrais locais: `simulador/execucoes/gui/20261202170153327-cee072`. Cada gzip conserva ações, mão/loja/campo, snapshots, RNG e combates; fontes/hash e catálogo estão no runtime. O JSON publicado inclui sementes e hashes dos arquivos, sem caminhos pessoais. Regenerar sem jogar: `node balance/mares/report.cjs simulador/execucoes/gui/20261202170153327-cee072`. Nova coleta: `node balance/mares/run.cjs --games 64 --seed NOVA_SEED`. Não somar testes funcionais a esta amostra.

## Escala das Marés usadas

Valores da habilidade antes das reações; as duas colunas de máximos podem vir de jogadas diferentes.

| Fase | Usos | Ataque médio / P90 / máximo | Vida média / P90 / máximo | Usos em Caranguejo dourado |
| --- | ---: | ---: | ---: | ---: |
| early | 155 | 1.00 / 1 / 1 | 1.00 / 1 / 1 | 0 |
| mid | 2482 | 1.34 / 2 / 6 | 1.17 / 2 / 5 | 106 |
| late | 1358 | 2.19 / 5 / 7 | 1.68 / 3 / 5 | 81 |

| Origem da geração | Solicitadas | Recebidas | Perdidas por capacidade/reserva |
| --- | ---: | ---: | ---: |
| camarao | 1512 | 1512 | 0 |
| entrega-de-recompensas | 1784 | 1784 | 0 |
| moreia | 420 | 420 | 0 |
| kraken | 212 | 212 | 0 |
| peixe | 67 | 67 | 0 |

Entregas incluem as recompensas futuras de Água-Viva e Moreia. Gerações diretas e entregas são contadas quando tentam entrar na mão; não somar novamente a criação da recompensa futura. Camarão não depende de Sagui. P90 usa a posição inteira inferior no vetor ordenado.
