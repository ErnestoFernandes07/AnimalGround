# Estrategista v1 — avaliação reservada

02/12/2026. 160 lobbies, 80 pareados 4×4 e 80 mistos. Piloto separado de oito partidas. Referência congelada do motor 2.8 (SHA 54f26784…), anterior às alterações paralelas de Marés/economia. Estes resultados não validam essas regras novas. Replays integrais e fontes nas execuções listadas no JSON.

## 4×4 contra Adaptativo

| Bot | Campeões / participações | Vitória | Posição média | Top 4 |
| --- | --- | --- | --- | --- |
| estrategista-v1 | 34/320 | 10.63% | 4.853 | 140/320 |
| adaptativo-280 | 46/320 | 14.37% | 4.147 | 180/320 |

Contra adaptativo-280: diferença de vitória -3.75 pp, IC95 [-9.38; 1.88]; ganho de colocação -0.706, IC95 [-1.119; -0.294]. Positivo favorece Estrategista.

## Dois de cada política

| Bot | Campeões / participações | Vitória | Posição média | Top 4 |
| --- | --- | --- | --- | --- |
| estrategista-v1 | 11/160 | 6.88% | 4.975 | 63/160 |
| adaptativo-280 | 25/160 | 15.63% | 4.162 | 92/160 |
| explorador-v1 | 22/160 | 13.75% | 4.388 | 86/160 |
| arquiteto-v1 | 22/160 | 13.75% | 4.475 | 79/160 |

Contra adaptativo-280: diferença de vitória -8.75 pp, IC95 [-16.25; -1.88]; ganho de colocação -0.813, IC95 [-1.281; -0.356]. Positivo favorece Estrategista.

Contra explorador-v1: diferença de vitória -6.88 pp, IC95 [-13.75; 0.00]; ganho de colocação -0.588, IC95 [-1.100; -0.087]. Positivo favorece Estrategista.

Contra arquiteto-v1: diferença de vitória -6.88 pp, IC95 [-14.37; -0.63]; ganho de colocação -0.500, IC95 [-0.994; 0.019]. Positivo favorece Estrategista.

## Comportamento observado

{
  "turns": 5272,
  "decisions": 16769,
  "cycleSales": 1544,
  "uncertain": 11795,
  "changesOfLabel": 921,
  "internalCombats": 1196032
}

`turns`: turnos vivos; `decisions`: comparações de sequências; `cycleSales`: vendas executadas pelo ramo de ciclagem, incluindo recursos; `uncertain`: decisões com validação adicional; `changesOfLabel`: mudança de rótulo durante recrutamento, não número de pivôs estratégicos comprovados; `internalCombats`: buscas internas, não partidas/treinos.

Composições por bot em `estrategista-composicoes.csv`: `n` participantes com aquele rótulo final; `wins` campeões entre eles. Não interpretar presença como causa da vitória.

- Política convencional sem RL; não há composição-alvo.
- Projeções econômicas usam um cenário de RNG de busca; não são garantia de renda.
- Mais computação e todas as mudanças avaliadas juntas; não há ablação de componentes.
- Composições finais são rótulos observados, não metas nem prova de fechamento.
- Intervalos bootstrap por seed pareada ou lobby misto; não extrapolar para humanos.
