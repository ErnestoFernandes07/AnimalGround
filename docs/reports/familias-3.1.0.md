# Aves + Marés 3.1 — primeira referência de bots

Resumo autoral e dados estruturados de 64 lobbies completos, 512 participações; sementes 15100001–15100064. Oito Adaptativos Famílias, campo 7, busca normal. 0 alertas nos invariantes auditados. Motor SHA-256: b38c6e02ee1951b90268af4e5a2023f1dcc574388da9912e8082e2f237e54323. [Dados completos](familias-3.1.0.json).

Esta amostra caracteriza a política atual. Não é comparação causal com os bots antigos, nem prova de equilíbrio humano. Frequência de carta mede associação, não quanto ela causou a vitória. Composições finais pequenas têm taxas instáveis. Early R1–4, mid R5–9, late R10+.

| Fase | Jogador/rodadas | Marés usadas | Ganho total médio por Maré | Gerações perdidas por capacidade | Vitórias do lado com menos atributos / confrontos desiguais |
| --- | ---: | ---: | ---: | ---: | ---: |
| early | 2048 | 41 | 2.10 | 0 | 79/841 |
| mid | 2524 | 591 | 2.59 | 0 | 369/1220 |
| late | 1308 | 187 | 2.81 | 0 | 269/588 |

Ganho por Maré inclui reações permanentes de Caranguejo, Tubarão, Arraia e Kraken em todo o campo. Não equivale ao valor escrito na habilidade. A comparação de atributos usa o campo inicial do combate; invocações e efeitos posteriores podem inverter o resultado.

| Composição final | Participações | Campeões | Vitória | Colocação média |
| --- | ---: | ---: | ---: | ---: |
| Ao morrer / Menagerie | 93 | 23 | 24.73% | 2.91 |
| Renascer / Menagerie · Aves | 45 | 15 | 33.33% | 2.56 |
| Início do combate / Insetos | 25 | 6 | 24.00% | 3.48 |
| Invocação + Renascer / Aves | 32 | 6 | 18.75% | 3.28 |
| Ao jogar / Menagerie · Dragões | 48 | 6 | 12.50% | 4.81 |
| Início do combate / Menagerie · Dragões | 17 | 4 | 23.53% | 4.65 |
| Fim do turno / Canídeos | 26 | 3 | 11.54% | 5.58 |
| Ao morrer / Insetos | 53 | 1 | 1.89% | 3.85 |
| Ao jogar / Felinos | 3 | 0 | 0.00% | 7.00 |
| Ao morrer / Felinos | 1 | 0 | 0.00% | 7.00 |
| Início do combate / Canídeos | 10 | 0 | 0.00% | 6.20 |
| Ao morrer / Canídeos | 45 | 0 | 0.00% | 5.16 |
| Marés / Aquáticos | 6 | 0 | 0.00% | 7.00 |
| Marés + Ao morrer / Aquáticos | 2 | 0 | 0.00% | 6.00 |
| Início + Ataque duplo / Aves | 14 | 0 | 0.00% | 4.86 |
| Fim do turno / Dragões | 31 | 0 | 0.00% | 6.00 |
| Fim do turno / Menagerie | 1 | 0 | 0.00% | 8.00 |
| Tempo / Em formação | 60 | 0 | 0.00% | 7.15 |

Taxas com pouca exposição não demonstram paridade com o topo. Avaliar a estratégia do bot antes de atribuir causalmente o resultado às cartas. Menagerie continua separada de família. Os dois rótulos Aquáticos distinguem Marés e Marés + Ao morrer. Soma permanente campeã média: 233.84; participação média da maior criatura: 35.77%. O JSON contém cada campo campeão, poder de Maré, exposição de cada carta por fase e frequência ponderada pelas rodadas do campeão/demais jogadores.

Registros integrais locais: `simulador/execucoes/gui/20261202052956877-6edbb1`. Cada gzip conserva ações, mão/loja/campo, snapshots, RNG e combates; fontes/hash e catálogo estão no runtime. O JSON publicado inclui sementes e hashes dos arquivos, sem caminhos pessoais. Regenerar sem jogar: `node balance/mares/report.cjs simulador/execucoes/gui/20261202052956877-6edbb1`. Nova coleta: `node balance/mares/run.cjs --games 64 --seed NOVA_SEED`. Não somar testes funcionais a esta amostra.
