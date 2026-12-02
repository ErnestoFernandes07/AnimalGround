# Composições: classificação, estatísticas e reprodução

**3.4.0:** classificações mantêm Menagerie separada de família. Marés/Aquáticos e Marés + Ao morrer/Aquáticos continuam distintas; Leviatã agora depende de Marés usadas nele. [Coorte atual](../docs/reports/aquaticos-3.4.0.md), sem reinterpretar as partidas antigas.

**3.3.0:** detector atual reconhece Camarão como gerador/âncora de Marés, junto de Moreia/Kraken. Isso pode alterar o rótulo de um campo; comparação entre versões não isola alterações de força. Menagerie continua categoria separada. Relatórios antigos mantêm os detectores/snapshots usados.

**Atualização 3.1.0 · 02/12/2026:** Na 3.1.0 os IDs Aquáticos foram preservados, com rótulos Marés / Aquáticos e Marés + Ao morrer / Aquáticos. Menagerie continua separada. O detector histórico 2.8 foi preservado e é usado com motores antigos; o motor atual e o detector externo têm equivalência testada.

Revisão autoral de 30/11/2026. O detector usa as peças presentes no campo. A preferência inicial do bot, a família mais numerosa e a criatura com mais atributos são informações diferentes; nenhuma delas determina sozinha uma composição.

## Contrato

`composicoes.cjs` exporta `CATALOG` e `classify(board, engine)`. O catálogo define IDs estáveis, rótulo, mecanismo, família e chaves. Menageries têm `menagerie:true` e `family:null`; a família que fornece o motor aparece no rótulo, por exemplo **Ao jogar / Menagerie · Dragões**. Neutros continuam sendo família das cartas de apoio, sem transformar todo grupo com eco em “classe Neutros”.

O retorno contém `primary`, `tags`, `hybrid`, `diversity` e `evidence`. `tags` lista todos os núcleos habilitados; `primary` escolhe um só. Para cada núcleo habilitado, a pontuação usa chaves específicas presentes (5 para T6, 3 para outras), 3 pelo eco compatível e 0,6 por corpo de apoio/diversidade, até cinco. O desempate usa o ID. A pontuação **não usa ataque + vida**, preferência do bot nem resultado da luta. São regras de classificação publicadas, sujeitas a revisão; não são uma prova de força ou de intenção do jogador.

Menagerie exige pelo menos três famílias representadas por corpos distintos **e** um motor que aproveite a diversidade: Tempestade/Prismático, Rubi, Garça, Bisão, múltiplos suspiros de famílias diferentes com Tatu, finais de turno de famílias diferentes com Panda, ou buffs mistos com Sagui. Ornitorrinco e Quimera ocupam um corpo cada. Uma mesa diversa comum fica **Tempo / Em formação**. Campos híbridos podem ter uma classificação principal de família e uma tag menagerie, ou o inverso; o painel de núcleos sobrepostos revela ambos.

## Possibilidades cobertas

- **Felinos:** ciclo de Ao jogar com Suçuarana/Sagui; mortes com Leoa/Tatu e suspiros felinos.
- **Canídeos:** crescimento e descobertas; abertura com Cérbero/Cervo; suspiros com Dingo/Raposa Ártica/Tatu.
- **Insetos:** enxame com Escaravelho/Tatu; abertura protegida com Aranha/Mariposa/Cervo; ciclo de buffs com Sagui + Vaga-lume e um carregador com Escudo, Peçonha ou Renascer.
- **Aquáticos:** ciclo com Arraia/Kraken/Sagui; mortes e dano com Moreia/Tatu e suspiros aquáticos.
- **Aves:** abertura/Ataque duplo com Roc/Pavão; invocações e retornos com Abutre/Garça.
- **Dragões:** fim do turno com Coral/Ancestral; os planos com Tempestade/Prismático/Rubi e diversidade são menageries próprias.
- **Menagerie:** Ao jogar com Dragões; abertura com Dragões; retorno com Aves; morte; fim do turno; buffs mistos ao jogar.

As combinações são hipóteses jogáveis, não promessas de viabilidade. Uma linha sem amostra fica sem estimativa. Não forçar vitória ou comprar uma família só para preencher o relatório.

## Unidade de observação e denominadores

`composicoes-relatorio.cjs` lê `fases.json` e o bruto `rodadas.jsonl.gz` referenciado, verifica os hashes e carrega o snapshot exato do motor. Não repete partidas ao reclassificar um bruto existente. Reconstrói cartas, atributos e douradas; as palavras-chave usadas para reconhecer retornos são as impressas no catálogo daquela versão. Habilidades temporariamente concedidas e ações entre snapshots não são inferidas.

1. **Composição principal por fase:** uma observação por jogador vivo/rodada, depois do recrutamento e dos finais de turno, antes dos efeitos de abertura. Early R1–4; mid R5–9; late R10+. Cada observação entra em exatamente uma linha.
2. **Índice de combate:** `(vitórias + 0,5 × empates) / confrontos`. Exclui ecos de eliminados. IC95 reamostra lobbies inteiros, 300 vezes; rodadas de uma mesma partida não são amostras independentes. Abaixo de 30 confrontos ou dez lobbies, o intervalo fica nulo e a linha é marcada como amostra pequena; não publicar 0–0% como certeza a partir de três derrotas.
3. **Núcleos sobrepostos:** uma observação pode entrar em várias linhas. Não somar essas exposições ou vitórias. Servem para estudar híbridos.
4. **Finais:** último campo permanente observado de cada um dos oito jogadores. Soma das participações = 8 × lobbies; soma dos campeões = lobbies. “Vitórias/finais” sofre viés de sobrevivência e duração; não substitui o índice por fase.
5. **Confrontos diretos:** composição principal dos dois lados naquela rodada. Um confronto entre composições iguais tem dois registros e, agregado, índice 50%; não são dois jogos independentes.
6. **Transições:** primeira rodada em que o jogador assume determinada composição principal, composição anterior, permanência como núcleo no último campo e colocação. São observações descritivas, sem atribuir causalidade a uma compra.
7. **Atributos:** soma permanente; concentração = maior carta / soma. Também se contam vitórias com soma menor. Não confundir o board permanente com sobreviventes e buffs temporários do combate.

Frequências individuais ponderadas por turnos, cartas usadas e vendidas pelos campeões, pivôs T6, oportunidades dos ecos e diagnósticos pareados continuam em `fases.json`/`fases.html`. O novo relatório acrescenta a composição, preservando essas medidas.

## Como reproduzir e integrar outro dashboard

```text
node simulador/composicoes-relatorio.cjs --phases simulador/resultados/fases.json --engine src/engine.js --out simulador/resultados
```

Para histórico, substitua `--engine` pelo snapshot cujo SHA coincide com o relatório. O comando falha se motor ou bruto não corresponder. Saídas: `composicoes.json` (schema 1), `composicoes-resumo.txt` e `composicoes.html` offline. O JSON expõe `catalog`, `phases`, `overlaps`, `finals`, `matchups`, `transitions`, `examples`, `counts` e hashes das fontes. A validação confere denominadores, índices e menagerie sem família. Ao mudar o detector, gere uma nova referência e reclassifique ambos os lados de qualquer comparação usando o mesmo detector.

O dashboard tem filtros por fase, menagerie/famílias, busca, núcleos sobrepostos, confrontos e exemplos de campeões. As imagens usam o caminho relativo padrão `../../assets/portraits`. Publicação em outra estrutura deve preservar ou adaptar essa raiz.

## Separar efeito das cartas e inteligência dos bots

A comparação com a política antiga mantém a escolha de compras para verificar o efeito das regras; a implementação da prévia recebe o contexto mínimo necessário às novas descobertas e vendas. Essa política tem limitações, como não planejar renovações gratuitas e não explorar todas as composições.

Resultados da busca adaptativa pertencem a outro protocolo. Ela estima o valor das combinações, simula combates em cópias e pode mudar de plano. Comparar uma versão antiga de cartas/bots com uma nova de ambos não isola o efeito de cada parte. Sempre publicar política, seeds, amostra, hash do motor e limites da interpretação.

## Revisão 2.8.0

A referência atual usa campo 7: 80 lobbies por fases (8400001–8400080), oito snapshots por carta/fase e quatro seeds por lado; 28 lobbies auditados separados (8200001–8200028). As quatro descobertas econômicas mudaram as regras; 2.7.0 é histórico. Campo 5–10 tem auditoria funcional separada, sem reunir taxas entre variantes. `parameters.rules` é aditivo, com defaults 7/sem tempo para arquivos antigos. Eventos de descoberta econômica têm tipo `reward`; recursos retornam em `rewardsA/B` e só são aplicados à partida real. O servidor humano é separado desses experimentos. Consulte [a interpretação atual](resultados/analise-fases.md) antes de citar números.
