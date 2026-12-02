# Bots preservados para testes futuros

**Atualização 3.1.0 · 02/12/2026:** A GUI acrescenta adaptativo-mares, exibido como Adaptativo Famílias, para as regras atuais. IDs e snapshots históricos continuam preservados. O adaptador tide-adapter.cjs dá legalidade de habilidades às políticas antigas sem editar seus arquivos; não presume que a avaliação antiga entenda plenamente o novo meta.

Seleção visual adicional: [GUI do simulador](../simulador/GUI.md), com catálogo próprio de cinco políticas e regras comuns por lobby. Seus IDs `tradicional-280`, `intermediario-280`, `adaptativo-280`, `arquiteto-v1`, `explorador-v1` não substituem os IDs históricos abaixo. A adaptação de decisões às regras escolhidas é arquivada por execução.

Referência experimental adicional: [Explorador v1](explorador.md), snapshot `balance/explorador/frozen-v1.cjs` e manifesto com hashes/configuração. O runner próprio executa 1 Explorador, 4 Adaptativos 2.8 e 3 Tradicionais 2.8. Não há novo alias no registro histórico; use os comandos do experimento. Os IDs abaixo permanecem intactos.

O [laboratório Arquiteto v1](arquiteto.md) adiciona uma referência experimental e compara 3 novos, 3 Adaptativos 2.8 e 2 Intermediários 2.7 adaptados às regras 2.8. Os quatro IDs históricos abaixo continuam apontando exatamente para seus snapshots; a adaptação não substitui `intermediario-v2`.

Os bots antigos continuam executáveis. O [registro](../balance/bots-registry.json) dá um nome, um ID fixo e um SHA-256 a cada política. Alterar o jogo em `src/engine.js` não altera essas referências.

| Nome | ID para os testes | Política preservada | Regras compatíveis |
| --- | --- | --- | --- |
| Bot Iniciante v1 | `iniciante-v1` | Tradicional da 2.5.0 | Cartas 2.5.0, sem bônus automáticos de família; 90 definições |
| Bot Intermediário v1 | `intermediario-v1` | Primeira busca adaptativa, 2.6.0 | As mesmas do Iniciante v1 |
| Bot Iniciante v2 | `iniciante-v2` | Tradicional adaptado às cartas aprovadas | Cartas 2.7.0, com Alevino; 91 definições |
| Bot Intermediário v2 | `intermediario-v2` | Busca `search-v2-cards`, 2.7.0 | As mesmas do Iniciante v2 |

**Iniciante** é a política antiga: pontuação individual das cartas e decisões mais simples de compra, evolução e ordem. **Intermediário** é a busca que avalia a composição, crescimento, compras combinadas, oportunidades de pivô e múltiplos combates antes de algumas decisões. Esses nomes identificam famílias de código; não são uma graduação validada contra jogadores humanos. Nenhum deles aprende ou altera seus próprios pesos.

`v1` e `v2` distinguem referências e conjuntos de cartas. Não se pode concluir que um v2 é melhor que um v1 apenas pelo número. Também não são os ajustes `easy`, `normal` e `hard`: a dificuldade é outro parâmetro, aplicado igualmente aos oito participantes e salvo no resultado.

## Executar uma comparação

Na pasta do projeto, com Node.js:

```text
node balance/bots-registry.cjs
node balance/bots-benchmark.cjs --a intermediario-v2 --b iniciante-v2 --pairs 8 --seed 7100001 --out outputs/bots/meu-teste-v2.json
node balance/bots-benchmark.cjs --a intermediario-v1 --b iniciante-v1 --pairs 8 --seed 7200001 --out outputs/bots/meu-teste-v1.json
```

Cada semente produz **dois lobbies completos, até o campeão**, com quatro bots A e quatro bots B. No segundo lobby, cada assento troca de política. Portanto, `--pairs 8` significa oito sementes e **16 lobbies**. A distribuição inicial das estratégias permanece igual nos dois lados. O sorteio durante o recrutamento pode divergir porque políticas diferentes tomam ações diferentes; os pares não têm ofertas idênticas garantidas.

O resultado registra nomes, IDs, código e hashes, regras, dificuldade, sementes, assentos, colocações, vitórias, top 4, ouro restante, congelamento e contagem de combates hipotéticos. As linhas de turno guardam nível e soma permanente de ataque/vida antes do combate; essa soma não mede força estratégica sozinha. `searchCombats` conta busca, **não treinamento**. Não há medição isolada de posicionamento neste executor.

O executor confere o estado após recrutamento e combate, acompanha limites de ações/ataques/rodadas e exige as oito colocações finais. Não executa a auditoria completa dos eventos dos replays: `fullReplayAudit` permanece explicitamente `false`. Uma execução com alerta salva a evidência e termina com código de erro. Duração e data variam entre execuções; decisões e resultados são reproduzíveis com as mesmas fontes e parâmetros.

Selecione um nome de saída novo: o comando recusa sobrescrever evidências. Sem `--out`, gera um arquivo novo em `outputs/bots`. Brutos ficam locais. `--list` lista referências e `--help` exibe os parâmetros. IDs desconhecidos ou mistura v1/v2 são rejeitados antes da simulação.

## Reutilizar em outro simulador

```javascript
const { loadMatchup } = require('./balance/bots-registry.cjs');
const { benchmark } = require('./balance/bots-benchmark.cjs');
const match = loadMatchup('intermediario-v2', 'iniciante-v2');
// match.engine: regras comuns congeladas; match.sides.a/b: políticas e metadados.
const report = benchmark({ a: 'intermediario-v2', b: 'iniciante-v2', pairs: 10, seed: 7400001 });
```

Usar apenas `botRecruit` de um motor antigo dentro de um jogo com regras novas pode executar efeitos incompatíveis. O par carregado fornece o motor comum aprovado. Para integrar a outro ambiente, preserve também a resolução de descobertas, o campo `botPolicy`, a observação pública e a ordem das fases. O [executor completo](../balance/bots-benchmark.cjs) é a implementação de referência.

## Manter as referências

1. Nunca substituir o conteúdo de um snapshot ou reutilizar seu ID para uma política diferente. O carregador verifica os hashes e recusa alterações silenciosas.
2. Para uma política nova, preservar outro snapshot, acrescentar outro ID e registrar sua estratégia. Se as cartas/regras mudarem, criar um conjunto de regras separado e adaptar o controle explicitamente; não misturar regras apenas porque os IDs das cartas coincidem.
3. Conferir igualdade dos catálogos e regras de combate/economia, testes de descoberta, reprodutibilidade e assentos invertidos. A igualdade do catálogo, sozinha, não prova compatibilidade dos efeitos.
4. Publicar evidências com sementes novas e intervalos apropriados antes de afirmar ganho. Preservar resultados anteriores e suas limitações.
5. Atualizar este documento, [guia dos bots](bots.md), [progress log](PROGRESS_LOG.md), [continuidade](../COMECE_AQUI.md), testes, manifesto e pacote quando a integração estiver pronta.

As referências 2.4.3 do [laboratório de RL](../aprendizado/CONTINUIDADE.md), 2.0, 2.1 e protótipo permanecem em `balance/baselines`; não foram apagadas nem reclassificadas. Elas têm regras próprias e não são opções deste comparador.

## Escopo desta entrega

Foram acrescentados catálogo, carregamento validado, parâmetros de comparação e documentação. Os snapshots, a política dos bots do jogo normal e os saves não foram alterados por esta entrega. Os nomes são usados no laboratório; não foi acrescentado um seletor de bots à interface da partida.

Os [testes de referências](../tests/bot-references.test.cjs) verificam integridade, incompatibilidades, isolamento do motor editável, reprodução de uma semente publicada, lobbies v1 determinísticos e a comparação da mesma política nos dois lados. A reprodução de uma semente reservada serve como regressão, não como nova amostra de desempenho.

## Verificação de 30/11/2026

Os [sete testes específicos](reports/bots-referencias-testes.txt) passaram. Foram executados mais dois lotes pequenos para conferir o executor, na dificuldade `normal`:

| Par de referências | Sementes | Lobbies | Rodadas / combates reais | Vitórias Intermediário / Iniciante | Colocação média Intermediário / Iniciante |
| --- | --- | --- | --- | --- | --- |
| v1 | 7200101–7200104 | 8 | 118 / 377 | 7 / 1 | 3,09375 / 5,90625 |
| v2 | 7100101–7100104 | 8 | 119 / 385 | 8 / 0 | 2,75 / 6,25 |

Total: **16 lobbies, 237 rodadas, 762 combates reais, 1.482 turnos de jogadores**, sem alertas nos invariantes conferidos. As buscas fizeram **62.192 combates hipotéticos**; não houve treinamento. Nenhum turno dos Intermediários terminou com ouro positivo sem congelamento ou atingiu o limite operacional. Amostras pequenas de funcionamento, sem intervalo inferencial e sem auditoria completa de replay; não substituem as comparações reservadas de 200 lobbies, nem comparam v1 contra v2.

Reproduza com os comandos acima, trocando `--pairs` para `4` e `--seed` para o início de cada faixa. Brutos locais: `outputs/bots/referencias-v1-7200101-4.json` (SHA-256 `1fcdad9f4ca2d4c2c325263be7032a129d92e2b3c656ff2c158f6fc3b854407f`) e `outputs/bots/referencias-v2-7100101-4.json` (`f0b67c5d36582f67e5d13ba1b5a2a55986c2b9d2140222cd0c102eda13d4d170`). Eles incluem hashes do executor e do registro, além dos motores preservados. Data e duração não são determinísticas; por isso um novo bruto pode ter hash diferente com as mesmas decisões.

## Estrategista v1 — 02/12/2026

Sexta política na GUI, ID `estrategista-v1`, com sequências e ciclos sem meta de composição. [Regras, adaptação a mudanças e evidência reservada](estrategista.md). O construtor usa as regras selecionadas; o snapshot testado e o manifesto congelado estão em `balance/estrategista`. Referências anteriores permanecem intactas.

## Estrategista v2 — 02/12/2026

ID `estrategista-v2` na GUI, sem substituir referências anteriores ou o bot padrão do jogo. Requer regras atuais com Marés; avaliação usa snapshot próprio comum a todos os participantes. [Política, fontes da pesquisa e critérios](estrategista-v2.md); [reserva independente](reports/estrategista-v2.md). Novas regras exigem nova validação.
