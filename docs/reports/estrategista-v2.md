# Estrategista v2 — avaliação reservada

Regras Marés congeladas: `a0bf85338b294810ab88c944854d8099b216dada41e6051b148f8857ec97cf0f`. Desenvolvimento e avaliação separados; sem RL. Fontes e replays integrais nas execuções identificadas no JSON.

## reserve-mixed

160 lobbies; seeds 15100001–15100160.

| Bot | Campeões / participações | Vitória | Posição média | Top 4 |
|---|---:|---:|---:|---:|
|estrategista-v2|40/320|12.50%|4.672|150/320|
|adaptativo-mares|34/320|10.63%|4.753|144/320|
|explorador-v1|42/320|13.13%|4.350|168/320|
|arquiteto-v1|44/320|13.75%|4.225|178/320|

Contra adaptativo-mares: diferença de vitória 1.88 pp, IC95 [-3.44; 6.88]; ganho de colocação 0.081, IC95 [-0.300; 0.459].

Contra explorador-v1: diferença de vitória -0.63 pp, IC95 [-5.94; 4.69]; ganho de colocação -0.322, IC95 [-0.719; 0.087].

Contra arquiteto-v1: diferença de vitória -1.25 pp, IC95 [-6.88; 4.06]; ganho de colocação -0.447, IC95 [-0.847; -0.053].

## reserve-v1

80 lobbies; seeds 15200001–15200080.

| Bot | Campeões / participações | Vitória | Posição média | Top 4 |
|---|---:|---:|---:|---:|
|estrategista-v2|49/320|15.31%|4.269|175/320|
|estrategista-v1|31/320|9.69%|4.731|145/320|

Contra estrategista-v1: diferença de vitória 5.63 pp, IC95 [0.00; 10.63]; ganho de colocação 0.463, IC95 [0.081; 0.831].

**Conclusão:** A v2 teve melhor colocação que a v1 no confronto direto; a vantagem de vitórias tem IC95 tocando zero. Não demonstrou superioridade sobre os demais bots. Permanece experimental.

## Desenvolvimento, não reserva

| Variante | Lobbies | Vitórias / participações v2 | Média | Parâmetros |
|---|---:|---:|---:|---|
|dev01.json|32|2/64|5.078|`{"growth":1,"upgrade":1}`|
|dev02.json|32|10/64|4.438|`{"growth":1.5,"upgrade":1.15,"width":4,"cycles":true}`|
|dev03.json|32|6/64|4.656|`{"growth":3,"upgrade":1.25,"width":4,"cycles":true}`|
|dev04.json|32|6/64|4.406|`{"growth":0.75,"upgrade":0.85,"width":4,"cycles":true}`|
|dev05.json|32|8/64|4.313|`{"growth":1.5,"upgrade":1.15,"width":4,"cycles":true,"refine":true}`|
|dev06.json|32|7/64|4.516|`{"growth":1.05,"upgrade":1.8,"width":4,"cycles":true,"refine":true}`|
|dev07.json|32|6/64|4.234|`{"growth":1.5,"upgrade":1.15,"width":4,"cycles":true,"refine":true,"opportunity":true}`|

## Leitura dos índices

- **group**: mixed: dois de cada política forte; v1: quatro v2 contra quatro v1.
- **decisions**: Comparações registradas de compras; não são treinos.
- **turns**: Turnos vivos dos Estrategistas v2 avaliados.
- **cycleSales**: Vendas efetivas no ramo explícito de ciclagem. Só uma ocorreu nesta reserva; não houve evidência de uso frequente desse mecanismo.
- **sequences**: Compras seguintes efetivamente executadas após a primeira.
- **reordered**: Turnos em que a busca final mudou a ordem do campo; não demonstra ganho causal de posição.
- **n**: Participações de jogadores, não lobbies. Cada lobby tem oito participantes e um campeão.
- **wins**: Participantes que terminaram em primeiro.
- **winRate**: wins dividido por n; igualdade entre oito bots corresponde a 12,5%.
- **meanRank**: Colocação média; menor é melhor.
- **top4**: Participantes nos quatro primeiros lugares.
- **deltaWin**: Taxa v2 menos taxa adversária em pontos proporcionais (multiplicar por 100 para pp).
- **deltaRank**: Colocação adversária menos colocação v2; positivo favorece v2.
- **CI95**: Bootstrap percentil, 2.000 reamostragens por lobby; jogadores do mesmo lobby permanecem juntos. Intervalos individuais, sem ajuste por comparações múltiplas.
- **composition**: Rótulo observado no campo final; não é meta, nem fechamento garantido, nem efeito causal.
- **internalCombats**: Simulações internas de decisão; não são partidas completas nem treinos neurais.
- **labelChanges**: Mudanças de rótulo no recrutamento; não comprovam pivôs estratégicos.

- turns: 7448
- decisions: 22712
- cycleSales: 1
- sequences: 3003
- internalCombats: 1827352
- labelChanges: 1448
- reordered: 1793

Mudanças avaliadas em conjunto, sem ablação causal. Amostras de desenvolvimento foram reutilizadas para escolher parâmetros. A reserva não recebeu ajustes. Orçamentos de computação diferentes; resultados não medem eficiência com tempo igual. Não extrapolar para regras futuras nem jogadores humanos.
