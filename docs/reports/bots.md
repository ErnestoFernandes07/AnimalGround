# Bots convencionais — validação 2.8.0

Quatro bots de busca adaptativa contra quatro bots com a política tradicional e adaptador de compatibilidade das novas regras, com **as mesmas cartas, economia e regras de combate**. A política tradicional conserva suas escolhas e não planeja créditos de renovação gratuita; este teste mede o conjunto das adaptações. Não houve aprendizado por reforço. [Implementação e continuidade](../bots.md), [dados compactos](bots.json).

## Resultado reservado

24 lobbies completos, 12 sementes 8800001–8800012, duas distribuições invertidas de lugares por semente. Cada política teve 96 participações. Os pilotos usaram outras sementes; estes resultados não foram usados para ajustar coeficientes.

| Medida | Busca nova | Bot anterior |
| --- | ---: | ---: |
| Colocação média, menor é melhor | 2,792 | 6,208 |
| Campeões de lobby | 24/24 | 0/24 |
| Top 4 por participação | 83,333% | 16,667% |
| Ouro restante por turno | 0,093 | 1,219 |
| Turnos com ouro restante sem congelar | 0/1229 | 663/884 |

Melhora média de **3,417 posições**, IC95 3,188 a 3,625. Reamostragem de 5.000 conjuntos de sementes, preservando os dois lobbies e todos os participantes de cada semente. Não tratar oito jogadores do mesmo lobby como observações independentes.

Foram 347 rodadas e 1.095 combates reais; 1.095 auditados, 0 alertas e 0 desempates por limite. 1.229 turnos dos novos bots empregaram 93.544 simulações de busca e 437.133 avaliações heurísticas. Estas simulações não são partidas de treinamento.

## Economia, estratégia e posição

2.880 compras, 1.897 renovações, 468 evoluções e 411 sequências concluídas de duas compras. 371 congelamentos; 101 preservaram uma oferta valiosa com ouro restante. Nenhum turno chegou ao limite de segurança.

O detector de composição registrou 146 mudanças entre núcleos reconhecidos; ele é uma descrição aproximada da mesa, não prova de intenção estratégica. A política pode montar composições mistas e não obedece à família inicial. Os dados incluem as composições finais e níveis por rodada; médias tardias têm viés de sobrevivência.

A busca mudou a ordem em 242 turnos. Para avaliar posicionamento separadamente das compras, foi escolhido um snapshot por lobby por amostragem de reservatório. Sobre **as mesmas cartas e atributos antes do fim do turno**, comparamos a ordem nova à ordenação antiga, reaplicando o fim do turno de cada formação. Foram 2.304 combates diagnósticos, com 24 sementes novas e ambos os lados; essas sementes não participam da busca.

Índice (vitória + meio empate): 70,356% na ordem nova e 69,792% na antiga. Diferença **0,564 pontos percentuais**, IC95 -0,738 a 2,604 pp. 14/24 snapshots tinham ordens diferentes. O intervalo inclui zero: a melhora de colocação do bot completo é clara, mas esta amostra não demonstra melhora isolada de posicionamento.

## Reprodução e limites

`node balance/bots-compare.cjs --pairs 12 --seed 8800001 --trace --out outputs/bots/validacao-8800001-12.json`

`node balance/bots-report.cjs outputs/bots/validacao-8800001-12.json`

Motor atual: `54f2678415cd553bce5a0be190da3d783966e882cfe6cb959dc060a443860b89`. Baseline executável: [cartas aprovadas com política tradicional](../../balance/baselines/2.8.0-tradicional.cjs), SHA `b0ee6100aa6be04157533ed6becca9f2e67197fd5212a8b67c6b08a1c719db4a`. O JSON vincula fontes e bruto por SHA-256; o bruto local fica fora do pacote. A regressão de 196 pares entre núcleos permanece histórica nas regras 2.7.0. A validação atual confere catálogo/regras idênticos entre políticas e audita os lobbies 2.8.0.

O RNG real é global: políticas diferentes mudam o número de renovações e ofertas posteriores. A inversão dos lugares reduz viés de posição, mas não produz lojas idênticas após decisões divergentes. A força foi demonstrada contra esta política anterior; não garante vitórias contra jogadores humanos ou estratégia ótima. Tempos do bruto foram coletados com outras simulações em execução; não são um benchmark isolado de dispositivo.
