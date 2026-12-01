# Estratégias programadas e comportamento observado

**Referência histórica — motor 2.4.3:** os bônus automáticos de família foram removidos na versão 2.5.0. Estes resultados e pesos preservam o treino anterior; não validam o equilíbrio atual. Retomar/avaliar o modelo antigo com o motor atual é bloqueado por hash. Para a versão atual, inicie um novo treino em outra pasta. Para conferir somente a integridade histórica: `node aprendizado/validar.cjs --historical`.

Derivado automaticamente de [dados.json](dados.json), pelo [gerador documental](../documentar.cjs). Este documento não executa partidas ou atualiza pesos. Os valores completos e hashes estão em [estrategias.json](estrategias.json).

## O que é programado e o que foi aprendido

Os quatro adversários usam a política tradicional: pontuação de cartas/núcleo, busca de triplas, prévia de buffs, evolução, venda de excedentes e posicionamentos de Aranha e líderes canídeos. Eles não aprendem.

Os quatro aprendizes começam com um prior diferente, definido em `priorLogits`: preferência por peças de valor, triplas, presença de campo, jogar cartas da mão, trocar a unidade mais fraca, evoluir por rodada, renovar e posicionar. O prior permanece congelado. As redes aprendem uma correção nos logits de cada ação e uma estimativa de retorno. Nenhum nome de composição é uma saída da rede.

**Não há evidência suficiente para afirmar que uma rede descobriu e dominou um combo novo.** Os dados registram a preferência inicial, a família predominante no campo final e as ações tomadas. É possível constatar mudanças de frequência; atribuir uma intenção estratégica exige replays ou instrumentação adicional.

As listas `cycle` descrevem apoios sugeridos e não comandam diretamente a rotação dos aprendizes. A regra de “seis peças fixas e uma vaga de ciclo” também não é imposta. A família inicial influencia o prior, mas ações de outras famílias permanecem disponíveis.

## As 14 preferências de partida

A contagem de participações por versão aparece em cada linha. As médias são descritivas de subgrupos pequenos, não um ranking causal das estratégias.

| Preferência | Participações por versão | Plano programado | Colocação inicial ↓ | Colocação treinada ↓ | Vitórias inicial → treinado |
| --- | ---: | --- | ---: | ---: | ---: |
| Caçada coordenada (felinos) | 32 | ao jogar | 6,313 | 6,031 | 0 → 0 |
| Legado dos espíritos (felinos) | 32 | morte | 5,813 | 5,656 | 0 → 1 |
| Matilha crescente (canideos) | 32 | fim do turno e descobertas | 6,063 | 5,750 | 1 → 1 |
| Matilha ancestral (canideos) | 32 | invocação | 5,594 | 5,188 | 0 → 1 |
| Enxame nutrido (insetos) | 32 | invocação | 5,656 | 5,563 | 1 → 1 |
| Carapaça venenosa (insetos) | 32 | escudo, peçonha e início do combate | 5,031 | 5,406 | 3 → 2 |
| Marés de crescimento (aquaticos) | 32 | ao jogar | 5,563 | 5,031 | 2 → 0 |
| Profundezas explosivas (aquaticos) | 32 | morte | 5,500 | 6,031 | 0 → 0 |
| Asas de assalto (aves) | 32 | escudos e menagerie | 5,313 | 6,094 | 0 → 0 |
| Ciclo das plumas (aves) | 32 | renascer e menagerie | 5,375 | 5,563 | 1 → 0 |
| Ninhada ancestral (dragoes) | 32 | fim do turno e geração de cartas | 5,875 | 6,094 | 0 → 0 |
| Prisma dos reinos (dragoes) | 32 | ao jogar, início do combate e menagerie | 5,531 | 5,406 | 2 → 2 |
| Jardim dos ecos (neutros) | 32 | fim do turno, economia e menagerie | 5,313 | 5,281 | 1 → 1 |
| Pacto dos retornos (neutros) | 32 | morte e menagerie | 6,125 | 5,875 | 0 → 1 |

Os núcleos completos permanecem em [STRATEGIES](../../src/engine.js) e os efeitos em [estrategias.md](../../docs/estrategias.md). O JSON acompanhante preserva IDs de núcleo e rotação para consultas sem reler o motor.

## Ações realmente tomadas pelos aprendizes

Comparação do teste reservado: 112 lobbies e 448 participações por versão. Houve 4.979 turnos de recrutamento dos aprendizes na versão inicial e 5.018 na treinada. A coluna por turno controla essa diferença de duração.

| Ação | Total inicial | Total treinado | Por turno inicial | Por turno treinado |
| --- | ---: | ---: | ---: | ---: |
| Comprar | 9.744 | 10.015 | 1,957 | 1,996 |
| Jogar | 8.639 | 8.832 | 1,735 | 1,760 |
| Encerrar | 4.979 | 5.018 | 1,000 | 1,000 |
| Evoluir | 1.799 | 1.800 | 0,361 | 0,359 |
| Reordenar | 10.363 | 13.903 | 2,081 | 2,771 |
| Descobrir | 277 | 325 | 0,056 | 0,065 |
| Vender do campo | 5.008 | 5.151 | 1,006 | 1,027 |
| Vender da mão | 1.707 | 1.945 | 0,343 | 0,388 |
| Renovar | 918 | 1.073 | 0,184 | 0,214 |
| Congelar/descongelar | 19 | 26 | 0,004 | 0,005 |

Encerramentos pelo limite de ações: **52 → 71**. Reordenações aumentaram de **10.363 para 13.903**. Isso não demonstra melhor posicionamento: a comparação principal continuou inconclusiva. É um ponto concreto para investigar exploração e ações redundantes.

Hipótese para um experimento futuro: há muitas ações completas de reordenar/jogar e apenas uma de encerrar; a soma das probabilidades de várias variantes pode favorecer essas categorias. Medir uma escolha hierárquica tipo → parâmetros ou reduzir redundâncias, comparando uma nova política inicial e usando novos testes. Esta hipótese não foi testada nesta entrega.

## Família predominante nos campos finais

Conta todos os aprendizes, incluindo eliminados. Empates entre famílias são mistos; cartas universais não votam em sete famílias. Estes números não medem um núcleo completo nem a causa da vitória.

| Predominância | Campos iniciais | Campos treinados |
| --- | ---: | ---: |
| felinos | 39 | 43 |
| canideos | 45 | 48 |
| insetos | 59 | 55 |
| aquaticos | 45 | 46 |
| aves | 30 | 32 |
| dragoes | 64 | 77 |
| neutros | 24 | 18 |
| misto | 142 | 129 |

## O que preservar na interpretação

O conjunto selecionado foi treinado por 448 lobbies; o último conjunto recebeu 512. O teste comparou **5,647 → 5,641** de colocação média, com ganho 0,007 e IC95 -0,172 a 0,185: **inconclusivo nesta amostra**. As vitórias foram 11 → 10.

Não transformar o ganho observado na validação em prova de generalização. Não somar pilotos, avaliação de retomada, avaliação avulsa e teste principal. Não deduzir uma regra como “a rede prefere dragões” apenas da predominância final: a família inicial, ofertas, sobrevivência e outros participantes também mudam essa frequência.

Motor: `2da21ba37c4e460bd218a96bceedda187c843da24f549e03b52e0172ebc8207b`. Fonte dos dados: `d8ee3b0a3e292894f912b01f0835b2e53757a9ba02f44f1449814bc578133f7c`.
