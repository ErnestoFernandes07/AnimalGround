# Explorador v1 — desenvolvimento assistido e avaliação autônoma

01/12/2026. [Dashboard e glossário](reports/explorador.html), [dados publicados](reports/explorador.json) e [decisões com justificativas](reports/explorador-intervencoes.json). Laboratório separado do jogo normal. O bot não foi promovido às partidas abertas por `index.html`; Adaptativo, Tradicional, Arquiteto e snapshots históricos permanecem preservados.

## O que foi executado

Distribuição confirmada pelo usuário: **1 Explorador + 4 Adaptativos fortes + 3 Tradicionais fracos**, todos sob regras 2.8.0, campo sete, dificuldade normal. As simulações usaram Node, sem abrir o jogo em HTML. Cada lobby terminou com oito colocações distintas e um campeão. Descobertas são resolvidas pela política de cada participante; o observador não recebe decisões humanas especiais.

**Desenvolvimento: 200 lobbies**, seeds 12000001–12000200, dez lotes de vinte. O assistente examinou estados e candidatos nos checkpoints e escolheu **194 ações com justificativas**, uma por partida revisada. Seis Exploradores morreram antes do checkpoint; suas derrotas foram mantidas. As demais ações foram executadas pelos scripts. Portanto, isso não equivale a 200 partidas com cada ação decidida individualmente pelo modelo. Foram 46 vitórias do Explorador (23%), colocação média 3,18; Adaptativos 154/800 (19,25%), média 3,23125; Tradicionais 0/600, média 6,63167.

**Avaliação: 300 lobbies**, seeds 12100001–12100300, com código congelado antes da primeira partida. Sem intervenção, mudança de parâmetros ou seleção da melhor versão pelos resultados desse teste. O dashboard contém os resultados finais e intervalos. Os assentos rodam: desenvolvimento usa `seed % 8`; avaliação usa `índice % 8` (37 ou 38 participações por assento). Não são confrontos pareados com a mesma seed ou rotações completas por seed.

Não houve RL, redes neurais, gradientes ou épocas de treinamento. Há três revisões de uma política convencional e 500 partidas de experimento. Combates simulados internamente para decidir uma compra são buscas, não novas partidas de treino. O “treino” pedido foi implementado como desenvolvimento de código orientado pelas observações do assistente.

## Decisões e revisões

O Explorador herda a busca do Adaptativo 2.8: campos públicos capturados ao abrir a taverna, força/atributos/efeitos, alvos e substituições, triplas, descobertas, economia, evolução, congelamento, venda, renovação, reavaliação após compras e posicionamento. Não lê mão/loja privada dos adversários nem ofertas futuras. RNG de busca é separado do RNG da partida. Não impõe composição inicial ou cota de famílias: o campo e a oferta determinam pivôs.

| Revisão | Partidas de desenvolvimento | Alterações |
| --- | --- | --- |
| R0 | 1–40 | Base com oito sementes de busca e duas candidatas; instrumentação de opções legais e aplicação da decisão assistida. |
| R1 | 41–100 | Doze sementes e três candidatas, peso do crescimento ×1,05; descobertas avaliadas também em combate. Bloqueia evolução com vida ≤18, nível ≥4 e prontidão <0,4; bônus de evolução +3 com vida ≥30, seis corpos e nível <5. |
| R2 / v1 | 101–200; depois congelada para as 300 | Dezesseis sementes com vida ≤15. Penalidade para desmontar ciclos econômicos, limitada a oito pontos, somente com vida >18 e ouro ≥6. Resto da R1 preservado. |

Prontidão é a estimativa interna de força relativa da mesa. Proteção econômica = `min(8, max(0, ciclosAntes − ciclosDepois) × 0,5)`, com as condições acima. Esses coeficientes foram escritos manualmente; não são pesos aprendidos. O bot reavalia propostas após cada ação e pode abandonar um motor quando a sobrevivência pesa mais. Não herda o foco persistente em núcleo nem o cálculo de loja do Arquiteto; são experimentos diferentes.

Exemplos de supervisão: preservar renda em vez de trocá-la por ganho pequeno; jogar uma carta gratuita antes de gastar ouro; investir em evolução com vida alta; comprar invocadores quando estes apoiam Abutre; abandonar uma linha parcial de Felinos por mortes mais fortes; recusar compra que piora a luta com pouca vida. As observações, opções, IDs de ação, justificativas e colocação posterior estão no JSON de intervenções. Uma justificativa é a hipótese da decisão, não prova de que ela foi ótima.

## Medidas e interpretação

Resultado autônomo: **67/300 vitórias (22,33%)** do Explorador, contra **233/1.200 (19,42%)** dos Adaptativos e **0/900** dos Tradicionais. Colocações médias: **3,1967**, **3,2458** e **6,6067**. Ganho de colocação 0,0492, IC95 **−0,1925 a 0,3017**; diferença de vitória **+2,9167 pontos percentuais**, IC95 **−2,50 a +8,75**. A amostra **não demonstra superioridade** do Explorador. Ele ficou no top 4 em 217/300 (72,33%), abaixo dos 911/1.200 (75,92%) Adaptativos, apesar de mais campeões proporcionalmente.

Explorador: **17 rótulos finais reconhecidos**, mais “Em formação”; **133/300 (44,33%)** fecharam pelo menos um núcleo em alguma rodada e **103/300 (34,33%)** conservaram algum no campo final. Adaptativos conservaram núcleo em **451/1.200 (37,58%)**; Tradicionais em **50/900 (5,56%)**. Não foi medida a taxa “em alguma rodada” dos adversários. Há diversidade, porém concentração: 66 finais em Ao morrer/Menagerie e 42 em Renascer/Menagerie-Aves; essas duas categorias reuniram 41 das 67 vitórias. Isso não prova superioridade causal dessas composições.

Foram **17.705 turnos / 8.547 combates sem fantasmas** no desenvolvimento e **26.455 / 12.777** na avaliação, com zero alertas. O Explorador registrou 295.252 e 507.436 combates internos de busca nos turnos automáticos, respectivamente. Não incluem computação das inspeções/intervenções ou contextos de descoberta separados. Ouro médio após recrutamento na avaliação: **0,1171**; 1.183 turnos terminaram congelados. Não é necessário gastar todo ouro se há uma oferta valiosa preservada.

Validação: **235 testes passaram**; reprodução adicional da seed 12100001 teve JSON idêntico de turnos, combates e resultado, sem aumentar a amostra. Dashboard conferido em Edge headless 1440×980 e 390×844: filtros de etapa/bot, 60 linhas de composição, 42 de núcleos, dez lotes, download e ausência de erros/overflow externo. Capturas revisadas; tabelas têm rolagem horizontal própria no celular. Sem aparelho físico.

O dashboard traz denominadores e definições de todos os índices: vitórias/participações, top 4, média de colocação, IC95, ouro restante, turnos congelados, combates internos, frequência final, campeões condicionados, índice de combate, exposição por lobby, núcleos e revisões. O JSON mantém resultados de cada participante e semente.

IC95 usa 2.000 reamostragens de **lobbies completos** (seed do bootstrap 431080), conservando os oito adversários juntos. Diferença de colocação = Adaptativo menos Explorador; positivo favorece o novo bot. Taxa de vitória é individual: quatro Adaptativos têm quatro vezes mais participações. Não comparar seus campeões brutos com os de um único Explorador. Para grupos sem vitórias, não se publica intervalo bootstrap da taxa: reamostrar zeros produziria uma falsa impressão de certeza de chance zero.

Composição observada é o rótulo principal de `getCompositions`, incluindo “Em formação”; não significa fechamento. Núcleo fechado exige todas as obrigatórias de `balance/arquiteto/cores.json`, congeladas para este relatório, sem exigir suplementares. Essa definição pode ser mais estrita que o rótulo do detector. Campo final é medido para todos; fechamento em alguma rodada só para Explorador, porque apenas ele teve os IDs de todas as mesas registrados por turno. Não reconstruir mesas adversárias a partir do rótulo.

Índice de combate exclui fantasmas, mas o auditor verifica também esses combates. O rótulo é capturado do campo permanente antes da luta, não dos sobreviventes temporários. Frequências finais e campeões condicionados têm viés de sobrevivência. Composições com pouca exposição não fornecem chances confiáveis. Um participante pode fechar vários núcleos; essas linhas não se somam.

Busca do Explorador tem orçamento maior que a do Adaptativo. Não há ablação que isole efeito da supervisão, cada coeficiente, mais computação ou posicionamento. Desenvolvimento e avaliação usam seeds e assistência diferentes; a diferença entre suas taxas não mede aprendizado progressivo. As três políticas fracas tornam este ambiente particular. Não extrapolar para jogadores humanos ou equilíbrio geral das cartas.

## Integridade, arquivos e reprodução

Motor comum: `balance/baselines/2.8.0.cjs`, SHA-256 `54f2678415cd553bce5a0be190da3d783966e882cfe6cb959dc060a443860b89`. Tradicional: `balance/baselines/2.8.0-tradicional.cjs`, SHA-256 `b0ee6100aa6be04157533ed6becca9f2e67197fd5212a8b67c6b08a1c719db4a`. O manifesto [frozen-v1.json](../balance/explorador/frozen-v1.json) contém o código/configuração final, data de congelamento, hashes do runner, auditor e fontes, hashes dos dez lotes concluídos e reserva de 300 seeds. [frozen-v1.cjs](../balance/explorador/frozen-v1.cjs) é o snapshot executável da política.

Brutos locais preservados em `outputs/explorador`: `dev01.json` até `dev10.json`, `choices01.json` até `choices10.json`, `teste-300.json`, capturas e `sources/<sha256>.cjs`. Os arquivos de fontes preservam cada revisão efetivamente usada. Saídas brutas não entram no pacote. Os dados publicados são suficientes para consultar resultados e decisões, mas a reconstrução integral dos turnos de desenvolvimento exige os arquivos locais. Não sobrescrever evidências originais.

```text
node --test tests/explorer.test.cjs
node balance/explorador/session.cjs evaluate outputs/explorador/reproducao-300.json balance/explorador/frozen-v1.json
node balance/explorador/report.cjs outputs/explorador/teste-300.json
node balance/explorador/verify.cjs CAMINHO_DO_PLAYWRIGHT
node scripts/docs-check.cjs
```

A avaliação recusa uma saída já existente e verifica os hashes antes/depois. Reexecutar as mesmas seeds verifica reprodução; não aumenta a amostra independente. O gerador de relatório exige 200/300 completos, sementes distintas, distribuição correta, oito colocações, zero alertas, ausência de intervenções na reserva e hashes íntegros. Não alterar o runner/política congelados para uma próxima pesquisa: criar nova versão e novas seeds reservadas. Para desenvolver novos lotes, `prepare` recebe arquivo, seed, quantidade, configuração e rodada de revisão; `pending` lista opções e `finish` exige JSON de escolhas com motivo. `freeze` exige os dez lotes completos antes de gerar manifesto/snapshot.

O próximo chat deve começar por este documento e pelo dashboard, preservar esta referência e formular a hipótese antes de executar outra reserva. Não apresentar novas escolhas posteriores como parte das 300 autônomas já avaliadas. O laboratório atual não muda saves, identificadores, cartas ou bots de partidas normais.
