# Marés 3.0 — primeira referência de bots

Resumo autoral e dados estruturados de 64 lobbies completos, 512 participações; sementes 15000001–15000064. Oito Adaptativos Marés, campo 7, busca normal. 0 alertas nos invariantes auditados. Motor SHA-256: a0bf85338b294810ab88c944854d8099b216dada41e6051b148f8857ec97cf0f. [Dados completos](mares-3.0.0.json).

Esta amostra caracteriza a política atual. Não é comparação causal com os bots antigos, nem prova de equilíbrio humano. Frequência de carta mede associação, não quanto ela causou a vitória. Composições finais pequenas têm taxas instáveis. Early R1–4, mid R5–9, late R10+.

| Fase | Jogador/rodadas | Marés usadas | Ganho total médio por Maré | Gerações perdidas por capacidade | Vitórias do lado com menos atributos / confrontos desiguais |
| --- | ---: | ---: | ---: | ---: | ---: |
| early | 2048 | 58 | 2.17 | 0 | 83/845 |
| mid | 2524 | 554 | 2.69 | 0 | 354/1219 |
| late | 1492 | 162 | 3.02 | 0 | 259/660 |

Ganho por Maré inclui reações permanentes de Caranguejo, Tubarão, Arraia e Kraken em todo o campo. Não equivale ao valor escrito na habilidade. A comparação de atributos usa o campo inicial do combate; invocações e efeitos posteriores podem inverter o resultado.

| Composição final | Participações | Campeões | Vitória | Colocação média |
| --- | ---: | ---: | ---: | ---: |
| Ao morrer / Menagerie | 91 | 24 | 26.37% | 2.92 |
| Renascer / Menagerie · Aves | 59 | 13 | 22.03% | 2.98 |
| Ao jogar / Menagerie · Dragões | 62 | 10 | 16.13% | 4.44 |
| Ao morrer / Insetos | 67 | 6 | 8.96% | 3.60 |
| Fim do turno / Canídeos | 23 | 4 | 17.39% | 5.74 |
| Início do combate / Insetos | 30 | 3 | 10.00% | 4.17 |
| Ao morrer / Canídeos | 52 | 2 | 3.85% | 5.19 |
| Início do combate / Canídeos | 6 | 1 | 16.67% | 5.50 |
| Invocação + Renascer / Aves | 11 | 1 | 9.09% | 4.82 |
| Ao jogar / Felinos | 4 | 0 | 0.00% | 6.25 |
| Ao morrer / Felinos | 1 | 0 | 0.00% | 5.00 |
| Marés / Aquáticos | 0 | 0 | — | — |
| Marés + Ao morrer / Aquáticos | 4 | 0 | 0.00% | 5.50 |
| Início + Ataque duplo / Aves | 2 | 0 | 0.00% | 6.50 |
| Fim do turno / Dragões | 26 | 0 | 0.00% | 6.65 |
| Início do combate / Menagerie · Dragões | 17 | 0 | 0.00% | 5.71 |
| Fim do turno / Menagerie | 3 | 0 | 0.00% | 6.00 |
| Tempo / Em formação | 54 | 0 | 0.00% | 7.04 |

Taxas com pouca exposição não demonstram paridade com o topo. Avaliar a estratégia do bot antes de atribuir causalmente o resultado às cartas. Menagerie continua separada de família. Os dois rótulos Aquáticos distinguem Marés e Marés + Ao morrer. Soma permanente campeã média: 237.22; participação média da maior criatura: 38.01%. O JSON contém cada campo campeão, poder de Maré, exposição de cada carta por fase e frequência ponderada pelas rodadas do campeão/demais jogadores.

Registros integrais locais: `simulador/execucoes/gui/20261202051120134-d37e94`. Cada gzip conserva ações, mão/loja/campo, snapshots, RNG e combates; fontes/hash e catálogo estão no runtime. O JSON publicado inclui sementes e hashes dos arquivos, sem caminhos pessoais. Regenerar sem jogar: `node balance/mares/report.cjs simulador/execucoes/gui/20261202051120134-d37e94`. Nova coleta: `node balance/mares/run.cjs --games 64 --seed NOVA_SEED`. Não somar testes funcionais a esta amostra.
