# Cartas aprovadas — controle com política tradicional

Referência de 30/11/2026, independente dos bots adaptativos 2.7.0. [Fases](fases.json): 1.400 lobbies seeds 2800001–2801400, 142.967 jogador/rodadas, 22.809 rodadas, 73.846 combates e zero alertas de estado/limite/desempates. Não houve auditoria integral de eventos. 13.952 diagnósticos pareados são separados da taxa dos lobbies.

O [motor executado](../../../../balance/baselines/cartas-v1-controle.cjs) contém as 34 alterações e Alevino, com decisões tradicionais e adaptações mínimas de contexto de descoberta/venda. Não planeja renovação gratuita. O [comparativo](../../cartas-comparacao.md) usa o mesmo detector e as mesmas seeds da referência 2.5.0. Coletores congelados em balance/baselines/cartas-v1-collector; [reprodutor isolado](../../../../balance/reproduce-card-control.cjs).

Bruto local: simulador/execucoes/cartas-controle-2800001-1400/rodadas.jsonl.gz. Fases registra SHA e localização; o arquivo completo não entra no pacote. Não usar esta taxa como resultado dos bots adaptativos atuais.
