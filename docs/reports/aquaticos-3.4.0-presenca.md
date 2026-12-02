# Aquáticos 3.4.0 — presença e comparação com 3.3.0

[Dashboard](aquaticos-3.4.0-presenca.html) · [Dados de todas as cartas/fases](aquaticos-3.4.0-presenca.json) · [Composições e campeões](aquaticos-3.4.0.md). Reanálise dos registros integrais, sem novas partidas nesta etapa.

| Métrica | 3.3.0 | 3.4.0 |
| --- | ---: | ---: |
| Lobbies | 64 | 128 |
| Participantes | 512 | 1024 |
| Marés usadas | 1052 | 3995 |
| Marés por 1.000 jogador/rodadas | 176.18 | 351.39 |
| Aquáticos — formações finais | 22 | 123 |
| Aquáticos — campeões | 0 | 12 |
| Menageries — campeões | 42/64 | 85/128 |

## Presença durante a partida

Cada participante conta uma vez por carta, mesmo após vender ou formar tripla. As frequências de campo usam 1.000 jogador/rodadas para comparar amostras de tamanhos diferentes.

| Carta | Participantes expostos antes → agora | Campo por 1.000 rodadas antes → agora | Compras / jogadas atuais | Campeões expostos / sem ela no campo final |
| --- | ---: | ---: | ---: | ---: |
| Peixe-Palhaço | 4.30% → 5.66% | 4.19 → 4.40 | 65 / 65 | 19 / 18 |
| Caranguejo de Coral | 47.46% → 49.12% | 185.73 → 210.31 | 763 / 763 | 55 / 46 |
| Camarão das Correntes | 30.47% → 31.64% | 97.64 → 121.65 | 509 / 509 | 41 / 35 |
| Tubarão de Recife | 26.76% → 27.15% | 54.09 → 63.59 | 339 / 364 | 29 / 25 |
| Orca dos Mares | 8.01% → 12.50% | 3.68 → 6.42 | 134 / 159 | 22 / 22 |
| Baleia Estelar | 29.10% → 23.73% | 50.24 → 47.23 | 292 / 314 | 55 / 27 |
| Leviatã Abissal | 16.41% → 14.36% | 17.42 → 15.74 | 154 / 180 | 50 / 33 |
| Cavalo-Marinho | 51.37% → 53.03% | 197.62 → 208.02 | 766 / 766 | 49 / 47 |
| Água-Viva Luminosa | 31.25% → 34.28% | 80.56 → 120.15 | 490 / 490 | 39 / 35 |
| Arraia da Maré | 24.80% → 27.83% | 46.39 → 71.95 | 357 / 376 | 37 / 25 |
| Polvo dos Abismos | 9.38% → 12.70% | 7.87 → 17.06 | 148 / 149 | 17 / 17 |
| Moreia das Profundezas | 8.01% → 15.72% | 5.69 → 21.99 | 180 / 201 | 42 / 33 |
| Kraken das Marés | 5.66% → 5.96% | 1.00 → 8.88 | 81 / 97 | 28 / 19 |

O dashboard separa early (R1–4), mid (R5–9) e late (R10+), famílias e cartas geradas. Em fases tardias o denominador inclui apenas quem chegou à fase. “Campeões sem ela no final” conta campeões que já tiveram a carta, sem afirmar que ela causou a vitória.

## Leviatã

Dano nominal por inimigo, por ativação; Escudo e mortes podem reduzir o dano efetivo. Renascer começa sem contagem de Marés.

| Fase | Ativações | Dano médio | Máximo |
| --- | ---: | ---: | ---: |
| early | 0 | — | — |
| mid | 22 | 3.64 | 15 |
| late | 225 | 6.54 | 134 |

## Limites da comparação

- Comparação descritiva de versões, sementes e bots distintos; não isola o efeito de cada ajuste.
- A versão 3.3.1 corrigiu lojas congeladas entre as duas coortes. A 3.4 também revisou invocações de outras famílias.
- Presença e taxa entre expostos são associações, não efeito causal. Contagem de compras não equivale à exposição por geração/descoberta.
- Mão/campo no percurso inclui operações entre combates. Presença por rodada usa apenas a fotografia anterior ao combate; cópias iguais contam uma vez por jogador/rodada.
- Marés já gastas não aparecem na fotografia da mão; usos exatos são contados nas operações. Menagerie permanece separada de família.

Fontes/execuções/sementes e hashes estão no JSON. Reproduzir: `node balance/mares/compare.cjs`. Brutos permanecem locais.
