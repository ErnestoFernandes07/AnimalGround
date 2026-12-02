# Balanceamento — referência 3.3.0 e histórico

**Referência 3.4.0 — 02/12/2026.** [128 lobbies](reports/aquaticos-3.4.0.md), 1.024 participantes, 1780 rodadas e zero alertas. Aquáticos: 12/123 campeões por formação final (8 Marés, 4 Marés + Ao morrer); menageries 85/128. Soma campeã permanente média 233.63; maior criatura representa em média 35.73%. [Presença por carta/fase](reports/aquaticos-3.4.0-presenca.md) normaliza pelo tamanho da amostra. [Controles](reports/aquaticos-3.4.0-controlado.md) permanecem separados.

Leviatã extremo: seed 15410056, rodada 15, dourado com 32 Marés, 134 de dano nominal por inimigo. A tripla somou 23 + 3 + 0 = 26, depois recebeu mais seis Marés. É consequência da fórmula, não evidência de contador dobrado. Caso para acompanhar no próximo balanceamento; não ajustar por um único máximo.

**Referência atual 3.3.0:** [64 lobbies completos](reports/douradas-mares-3.3.0.md) e [histograma das 93 definições](reports/catalogo.html). Camarão gerou 417 Marés; 1.052 foram usadas. Aquáticos: zero campeões em 22 formações finais; menageries: 42/64. Soma permanente campeã média 229,25; concentração média na maior criatura 36,17%. No late, o lado com menos atributos venceu 243/632 confrontos desiguais. Não é experimento causal nem prova de equilíbrio humano; não aplicar mais buffs sem analisar os registros e aprovar outra revisão.

**Histórico 3.1.0 a seguir:**

Resumo autoral · 02/12/2026. [Mudanças Aquáticos/economia](propostas/mares-3.0.0.md), [Aves](propostas/aves-3.1.0.md), [histograma das 92 cartas](reports/catalogo.html) e [64 lobbies com registros integrais](reports/familias-3.1.0.md). Os resultados ainda não demonstram equilíbrio entre classes: Aves/retorno ganhou 6 de suas 32 participações finais; Aquáticos teve somente oito participações finais, sem campeão. Não interpretar menagerie como uma classe.

Os corpos dos motores e geradores foram reduzidos; ciclos de Marés, Águia e Pavão têm limites explícitos. A avaliação por fase e os campos campeões estão no JSON. A soma permanente campeã média foi 233,84, com 35,77% em média na maior criatura. Vitória não depende apenas desses atributos.

## Histórico 2.8.0 preservado

Todo o texto e resultados abaixo se referem às regras 2.8.0. Os gráficos de coleção atuais acima foram regenerados na 3.1.0; os gráficos antigos estão em [histórico 2.9.3](reports/historico/2.9.3/README.md).

# Balanceamento — 2.8.0, descobertas econômicas e opções de regras

Experimento posterior, separado destas coortes: [Explorador, 200 + 300 lobbies](explorador.md), com [dashboard e glossário](reports/explorador.html). Mede uma política nova sob regras preservadas; não substitui os resultados de equilíbrio do jogo normal. Suíte completa após esta adição: 235 testes passaram; contagens menores nas coortes abaixo são históricas.

Quatro cartas T2 agora oferecem descobertas econômicas; corpos foram reduzidos. São 84 recrutáveis e sete fichas, sem novas cartas nesta revisão. Veja o [antes/depois](propostas/economia-2.8.0.md). Campos variam de 5 a 10, com padrão 7. As medições abaixo usam o padrão; limites alternativos têm auditoria funcional separada. O painel durante a luta estima chances e atributos mobilizados, sem usar o resultado real como previsão.

Os resultados abaixo foram recalculados. A [comparação reservada 4 × 4](reports/bots.md) mede diretamente os novos bots contra os antigos, com regras iguais. O [histórico 2.5.0](reports/historico/2.5.0/README.md) conserva a política anterior; o [2.4.3](reports/historico/2.4.3/README.md) conserva os bônus automáticos de família. A [comparação histórica 2.5→2.7](reports/cartas-comparacao.md) isola a revisão anterior de cartas sob a política tradicional; não mede as quatro descobertas 2.8.0. O [dashboard de composições](../simulador/resultados/composicoes.html) separa mecanismos, famílias e menageries na versão integrada. Não somar protocolos como um experimento único.

## Habilidades próprias e atributos

![Habilidades em todas as cartas](reports/histograma-habilidades.png)

Cada barra conta cartas com aquela habilidade própria; uma carta pode aparecer em mais de uma barra. Os atributos foram ajustados junto aos efeitos, conforme a proposta aprovada. Varredura continua somente no Dente-de-Sabre T6. Os quatro ecos permanecem no T5; Elefante Guardião T4 continua concedendo Provocar e +2 de vida a outro aliado escolhido.

![Ataque mais vida por nível](reports/atributos-por-tier.png)

A soma ataque + vida ajuda a comparar corpos, mas não mede sozinha Escudo, Peçonha, invocações, recursos ou multiplicação. As [propostas numeradas](propostas/cartas-v1.md) discutem o custo de cada habilidade no corpo sem atribuir a essa soma uma fórmula universal de poder.

![Diversidade dos efeitos de fim do turno](reports/fim-do-turno.png)

| Efeito de fim do turno | Histórico 2.0 | Atual |
| --- | ---: | ---: |
| Atributos para outros aliados | 8 | 2 |
| Atributos para si | 3 | 2 |
| Limite de ouro | 0 | 1 |
| Geração de cartas | 0 | 3 |
| Descoberta | 0 | 1 |

Fim do turno continua em nove cartas: duas melhoram outros aliados, duas crescem a si mesmas e cinco geram recursos. Lobo, Vaga-lume e Esmeralda geram cartas; Fenrir descobre; Capivara aumenta o limite de ouro até 15. Recompensas chegam na taverna seguinte e reservam espaço na mão. Panda repete esses efeitos, respeitando os limites. Os dados de distribuição comparam habilidades impressas à expansão 2.0; a comparação da remoção de bônus está no relatório por fases.

## O que deixou de acontecer

Felinos e canídeos não recebem atributos automáticos; aquáticos não ganham vida automática; aves não ganham ataque ou Escudo automático; dragões não causam o disparo automático de abertura; neutros não recebem atributos só pela diversidade. Insetos e cartas de todas as famílias não produzem Larvas pela composição.

Formiga e Abelha continuam gerando suas Larvas por habilidade; Tatu pode repetir esses suspiros. Aranha, Mariposa, Cérbero e Rubi continuam aplicando efeitos próprios de família/diversidade. Ornitorrinco e Quimera continuam elegíveis para habilidades de qualquer família, representando um único corpo para diversidade. Campos antigos de enxame são descartados ao normalizar saves e iniciar novos combates.

## Avaliação focal com loja e economia reais

Foram **64 partidas**, uma política adaptativa, sementes 8600001–8600064, **738 rodadas**, **0 estados inválidos** e **0 desempates por limite**. Esse método encerra na colocação do focal; os lobbies completos continuam até o campeão. As seeds não foram repetidas sob 14 rótulos que deixaram de controlar decisões.

![Colocação média por estratégia](reports/estrategias-validacao.png)

| Política | Colocação média ↓ | IC95 | Top 4 |
| --- | ---: | ---: | ---: |
| Busca adaptativa | 3,98 | 3,43–4,54 | 67,2% |

O intervalo usa a variação das 64 partidas com aproximação normal de 95%. Todos os participantes usam a política adaptativa. Esta medição confere o fluxo focal com ofertas, economia, triplas e descobertas reais; a melhora sobre o bot antigo é medida no experimento 4 × 4 separado.

As antigas tabelas por preferência não descrevem partidas forçadas com aquela família na nova política. A [análise por fases](../simulador/resultados/analise-fases.md) usa núcleos presentes no campo e distingue acesso à composição, contribuição e força de combate. Não ajustar cartas somente porque um bot as escolhe com frequência.

## Verificação e reprodução

**235 testes passaram, 0 falharam.** Incluem ausência de bônus automáticos, efeitos explícitos, fila, ecos, invocações, saves, proveniência, áudio e busca dos bots, além dos laboratórios Arquiteto/Explorador. Os 196 pares de núcleos são uma regressão histórica 2.7.0. Testes atuais cobrem 5–10 vagas, descobertas, tempo, servidor, estimador, espionagem, prévia de posição, atribuição de dano, velocidades/passos e ouro acima do orçamento. O teste histórico 2.1→2.4.3 continua separado. Interface conferida em 4 tamanhos de tela, com 0 erros de JavaScript.

Comandos: `node --test --test-reporter=tap tests/*.test.cjs`, `node balance/full-games.cjs --samples 64 --seed 8600001 --out docs/reports/partidas-completas.json`, `node balance/turn-report.cjs` e `python balance/plots.py --revision turns`.

Motor SHA-256: `54f2678415cd553bce5a0be190da3d783966e882cfe6cb959dc060a443860b89`. [Dados completos](reports/dados-finais.json), [partidas](reports/partidas-completas.json), [catálogo](reports/catalogo.html). As medições refletem os bots, não demonstram equilíbrio humano nem ausência de todo bug. Um combate já gravado num save antigo conserva seu replay; novos combates seguem a regra atual.

A interface 2.9.0 adiciona [recursos táticos](tatica.md), sem alterar o motor ou repetir estas coletas estatísticas. A regressão de ouro confirma comportamento já existente. [QA tático](reports/verificacao-tatica.json).


## Cartas durante a trajetória — 01/12/2026

[Histogramas por carta](reports/cartas-percurso.html) reutilizam 80 lobbies Adaptativos e 200/300 Exploradores, em coortes separadas, sem novas partidas. Taxas por participante exposto, presença antes do campo final, mão quando disponível e filtros por fase. Compra exata e causalidade não são medidas. [Fontes, gerador e registro integral futuro](cartas-percurso.md). Três testes novos de agregação/gravação sintética passaram; a suíte completa de 235 da entrega anterior não foi repetida, pois inclui simulações.

## Estrategista v2 — coorte Marés congelada

[Resultados reservados](reports/estrategista-v2.md) e [dashboard](reports/estrategista-v2.html) separam desenvolvimento, comparação mista e confronto com a v1 sob regras comuns. Não misturar estas taxas com as amostras antigas da 2.8; nenhuma carta foi balanceada por este experimento. A metodologia e as fontes externas estão em [Estrategista v2](estrategista-v2.md).


3.2.0: catálogo e atributos das cartas permanecem iguais à 3.1.0; foram adicionadas regras opcionais de vida/renda e nível por bot. Quatro lobbies funcionais têm registros integrais e não estimam equilíbrio. A coorte 3.1.0 foi vinculada ao snapshot `balance/baselines/3.1.0.cjs`, preservando resultados e hashes. [Configuração e verificação](contas-e-partidas.md).


## Laboratório controlado separado

[Dashboard de custo, escala e vida](reports/laboratorio-composicoes.html) · [método](laboratorio-composicoes.md). Quatro roteiros sem decisões dos bots, 72 lobbies e 4.608 confrontos isolados com fonte congelada própria. Ofertas garantidas e crescimento sem combate são condições explícitas; não extrapolar para lojas naturais ou versões posteriores. Nenhuma carta foi alterada por esse estudo.

Correção 3.3.1: motor atual repõe vagas da loja congelada. A referência de 64 lobbies permanece 3.3.0, sob snapshot, e o laboratório de composições conserva suas fontes próprias. Os dois lobbies novos de recrutamento são regressão funcional integral, não nova estimativa de equilíbrio.
