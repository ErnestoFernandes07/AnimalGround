# Arquiteto v1 — composição, renovação e economia

Experimento de 01/12/2026. Abra o [dashboard offline](reports/arquiteto.html) ou os [dados agregados](reports/arquiteto.json). O laboratório joga **3 Arquitetos, 3 Adaptativos 2.8 e 2 Intermediários adaptados**, todos no normal, sete vagas, até um campeão. O jogo normal conserva sua política publicada; este lobby de oito bots é executado pelo laboratório.

## Referências e preservação

- **Arquiteto v1:** busca adaptativa acrescida de núcleo persistente, expectativa de renovação e jogadas de ciclagem. Implementação em [policy.cjs](../balance/arquiteto/policy.cjs).
- **Adaptativo 2.8:** bot mais recente do jogo, carregado do snapshot 2.8.0 intacto.
- **Intermediário 2.7 adaptado:** seção de decisões do `intermediario-v2` histórico, executada sobre as regras 2.8.0. Isso evita misturar habilidades antigas e atuais. Não é o snapshot histórico integral: esse permanece preservado no [registro anterior](bots-referencias.md). A amostra usa sete vagas, compatíveis com esse controlador.

O módulo constrói os controladores em contextos JavaScript isolados. Não substitui fontes históricas nem modifica combate/cartas/economia. Os testes comparam os catálogos e eventos de combate. Descobertas automáticas do motor comum são despachadas para a política do participante. Os hashes do gerador, das chaves e de ambos os snapshots ficam no resultado; não usar um resultado depois de alterar essas fontes.

## Decisões novas

As 14 listas de obrigatórias foram copiadas do dicionário para [cores.json](../balance/arquiteto/cores.json). Uma composição fecha quando todas as chaves estão simultaneamente no campo. Dourada satisfaz a mesma chave. Suplementares não são obrigatórias nem recebem bônus por constar na lista.

O alvo precisa ter pelo menos uma chave presente. A escolha considera proporção e quantidade de chaves, apoios do núcleo e pequena preferência pelo alvo anterior, permitindo pivôs. A pontuação da formação recebe **2 por chave e 4 pelo núcleo completo**, reduzidos com vida inferior a 20. Isso complementa força, crescimento, economia, simulações e sobrevivência do adaptativo; não substitui essas avaliações.

Com núcleo completo, mais de 12 de vida e pelo menos quatro ouros, avalia todas as definições elegíveis na loja atual pelo nível. Calcula quais compras superariam a melhoria disponível. Como o motor sorteia uniformemente com reposição, a chance de ao menos uma melhoria é `1 − (1 − boas/elegíveis)^(ofertas × renovações)`. O orçamento reserva três ouros para comprar e inclui renovações gratuitas. Essa probabilidade assume a formação e o nível constantes; não inclui vendas ou renda futura incerta.

A decisão de renovar usa expectativa de **uma** renovação: probabilidade de encontrar melhoria × ganho médio estimado, menos dois pontos pelo ouro gasto (zero com crédito gratuito). Exige vantagem sobre a compra atual com margem de três pontos e mínimo quatro. Recalcula após cada ação, preserva triplas, congelamento e os limites de segurança. A expectativa é do avaliador heurístico, não uma probabilidade calculada de vitória.

Para ciclar, projeta comprar, jogar e vender, incluindo buffs reais, multiplicadores de Ao jogar, cartas descobertas e custo de remover uma peça. Pode usar cartas fora da composição. Descobertas destinadas à revenda favorecem valor de venda e variedade para reduzir triplas involuntárias. A execução usa compras, entradas, descobertas e vendas reais; não cria ouro pela projeção. Triplas ainda possíveis são preservadas para decisão normal, e a renda projetada não é garantida. Cartas já possuídas e mãos quase cheias restringem a busca de ciclos.

Sagui normal repete Ao jogar duas vezes; dourado, três. Os ecos não somam multiplicadores. Ao morrer, início/fim de turno, invocações e crescimento mantêm a avaliação e as simulações herdadas. Não foi criado um planejador completo de várias rodadas ou de toda sequência econômica possível. Há no máximo duas compras encadeadas da loja visível, mais a nova projeção de jogar/vender.

## Protocolo e leitura dos números

Pilotos separados: seeds 10000001 e 10000101, oito rotações cada; serviram para reduzir excesso de compromisso e de renovação. Não integram o resultado reservado. Teste reservado: **10100001–10100010**, oito rotações por seed, **80 lobbies / 640 participações**. Cada assento recebe cada política proporcionalmente ao 3/3/2. Lojas posteriores divergem conforme as ações; não são ofertas futuras idênticas.

O dashboard mostra colocação, campeões por participação (denominador corrige os grupos 3/3/2), top 4 no JSON, qualquer núcleo fechado ao longo da partida e núcleo mantido no campo final. Por composição: número de participantes que fecharam, taxa sobre todas as participações da política, primeira rodada média, campeões entre quem fechou, combates com aquele núcleo presente e índice vitória + meio empate. Núcleos sobrepostos contam em mais de uma linha.

Intervalos por bootstrap de **1.500 reamostragens de sementes**, mantendo juntas as oito rotações. Dez sementes são uma amostra limitada. Combates do mesmo lobby não são independentes; núcleos em menos de dez lobbies ficam sem IC de combate. Taxas condicionadas a fechar sofrem seleção e sobrevivência; não demonstram que uma carta/composição causou a vitória. Não equiparar equilíbrio dos bots ao de pessoas.

Todos os combates, inclusive fantasmas, passam pelo auditor; fantasmas são excluídos das taxas por composição. Estados são verificados após recrutamento e combate; limites de ataque, ações e rodada são alertas. Nenhum dado de treino ou rede neural é produzido.

## Reproduzir e recalibrar

O [snapshot executável Arquiteto v1](../balance/arquiteto/arquiteto-v1.cjs) preserva esta implementação completa. Não o sobrescrever quando criar uma política v2.

Resultado reservado: Arquiteto 30 campeões/240 participações, colocação 4,4875 e 92/240 núcleos fechados; Adaptativo 35/240, 4,2792 e 100/240; Intermediário 15/160, 4,85 e 49/160. O Arquiteto ficou **0,2083 posição pior** que o Adaptativo; IC95 da piora 0,0125–0,4167. Não recomendar esta v1 como substituição superior do bot atual. Houve 264 renovações por expectativa e apenas um ciclo econômico executado: os testes dirigidos confirmam o mecanismo, mas a amostra não demonstra ganho geral dessa ciclagem. Investigar separadamente compromisso com núcleo, margem de renovação e acesso às peças econômicas usando novas sementes.

Validação: 233 testes passaram; zero alertas nos 80 lobbies, 7.348 turnos. O índice por composição inclui 3.558 combates sem fantasmas. Dashboard conferido em 1440×980 e 390×844, filtros e download funcionando, sem erros JavaScript ou overflow externo. Em celular a tabela tem rolagem horizontal.

```text
node --test tests/architect.test.cjs
node balance/arquiteto/run.cjs --seeds 10 --seed 10100001 --out outputs/arquiteto/nova-reproducao.json
node balance/arquiteto/report.cjs outputs/arquiteto/nova-reproducao.json
```

Brutos ficam em `outputs/arquiteto`, com turnos, probabilidades consideradas, alvos, ciclos e resultados. O dashboard e JSON compacto entram no pacote. O relatório recusa fontes divergentes. Para recalibrar, preserve código e resultado v1, altere uma cópia versionada, use sementes de desenvolvimento novas e reserve outras para avaliação. Não escolher pesos pelo resultado reservado aqui publicado. Revise `cores.json` quando mudar o dicionário; preserve definições antigas para reprodutibilidade.
