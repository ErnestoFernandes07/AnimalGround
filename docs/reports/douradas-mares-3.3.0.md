# Douradas + Marés 3.3.0 — primeira referência de bots

Resumo autoral e dados estruturados de 64 lobbies completos, 512 participações; sementes 15300001–15300064. Oito Adaptativos Famílias, campo 7, busca normal. 0 alertas nos invariantes auditados. Motor SHA-256: e4dafb2485e80ac730fe5e6ac1452a15432192c8b4ffdf67987eb94360d0190b. [Dados completos](douradas-mares-3.3.0.json).

Esta amostra caracteriza a política atual. Não é comparação causal com os bots antigos, nem prova de equilíbrio humano. Frequência de carta mede associação, não quanto ela causou a vitória. Composições finais pequenas têm taxas instáveis. Early R1–4, mid R5–9, late R10+.

| Fase | Jogador/rodadas | Marés usadas | Ganho total médio por Maré | Gerações perdidas por capacidade | Vitórias do lado com menos atributos / confrontos desiguais |
| --- | ---: | ---: | ---: | ---: | ---: |
| early | 2048 | 69 | 2.41 | 0 | 82/845 |
| mid | 2510 | 780 | 2.83 | 0 | 323/1197 |
| late | 1413 | 203 | 3.41 | 0 | 243/632 |

Ganho por Maré inclui reações permanentes de Caranguejo, Tubarão, Arraia e Kraken em todo o campo. Não equivale ao valor escrito na habilidade. A comparação de atributos usa o campo inicial do combate; invocações e efeitos posteriores podem inverter o resultado.

| Composição final | Participações | Campeões | Vitória | Colocação média |
| --- | ---: | ---: | ---: | ---: |
| Ao morrer / Menagerie | 91 | 20 | 21.98% | 3.10 |
| Renascer / Menagerie · Aves | 49 | 13 | 26.53% | 2.96 |
| Ao jogar / Menagerie · Dragões | 50 | 8 | 16.00% | 4.70 |
| Ao morrer / Canídeos | 51 | 6 | 11.76% | 4.75 |
| Início do combate / Insetos | 31 | 5 | 16.13% | 4.00 |
| Ao morrer / Insetos | 67 | 4 | 5.97% | 3.82 |
| Invocação + Renascer / Aves | 20 | 4 | 20.00% | 3.80 |
| Início + Ataque duplo / Aves | 14 | 2 | 14.29% | 4.21 |
| Fim do turno / Canídeos | 14 | 1 | 7.14% | 5.79 |
| Início do combate / Menagerie · Dragões | 18 | 1 | 5.56% | 4.28 |
| Ao jogar / Felinos | 2 | 0 | 0.00% | 6.50 |
| Início do combate / Canídeos | 7 | 0 | 0.00% | 5.43 |
| Marés / Aquáticos | 21 | 0 | 0.00% | 7.19 |
| Marés + Ao morrer / Aquáticos | 1 | 0 | 0.00% | 8.00 |
| Fim do turno / Dragões | 24 | 0 | 0.00% | 6.21 |
| Fim do turno / Menagerie | 1 | 0 | 0.00% | 7.00 |
| Tempo / Em formação | 51 | 0 | 0.00% | 7.08 |

Taxas com pouca exposição não demonstram paridade com o topo. Avaliar a estratégia do bot antes de atribuir causalmente o resultado às cartas. Menagerie continua separada de família. Os dois rótulos Aquáticos distinguem Marés e Marés + Ao morrer. Soma permanente campeã média: 229.25; participação média da maior criatura: 36.17%. O JSON contém cada campo campeão, poder de Maré, exposição de cada carta por fase e frequência ponderada pelas rodadas do campeão/demais jogadores.

Registros integrais locais: `simulador/execucoes/gui/20261202141549703-1c87f8`. Cada gzip conserva ações, mão/loja/campo, snapshots, RNG e combates; fontes/hash e catálogo estão no runtime. O JSON publicado inclui sementes e hashes dos arquivos, sem caminhos pessoais. Regenerar sem jogar: `node balance/mares/report.cjs simulador/execucoes/gui/20261202141549703-1c87f8`. Nova coleta: `node balance/mares/run.cjs --games 64 --seed NOVA_SEED`. Não somar testes funcionais a esta amostra.

## Escala das Marés usadas

Valores da habilidade antes das reações; as duas colunas de máximos podem vir de jogadas diferentes.

| Fase | Usos | Ataque médio / P90 / máximo | Vida média / P90 / máximo | Usos em Caranguejo dourado |
| --- | ---: | ---: | ---: | ---: |
| early | 69 | 1.00 / 1 / 1 | 1.00 / 1 / 1 | 0 |
| mid | 780 | 1.02 / 1 / 4 | 1.11 / 1 / 3 | 13 |
| late | 203 | 1.50 / 3 / 6 | 1.42 / 2 / 5 | 1 |

| Origem da geração | Solicitadas | Recebidas | Perdidas por capacidade/reserva |
| --- | ---: | ---: | ---: |
| entrega-de-recompensas | 496 | 496 | 0 |
| peixe | 23 | 23 | 0 |
| camarao | 417 | 417 | 0 |
| moreia | 52 | 52 | 0 |
| kraken | 64 | 64 | 0 |

Entregas incluem as recompensas futuras de Água-Viva e Moreia. Gerações diretas e entregas são contadas quando tentam entrar na mão; não somar novamente a criação da recompensa futura. Camarão não depende de Sagui. P90 usa a posição inteira inferior no vetor ordenado.
