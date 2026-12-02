# Revisão de habilidades e triplas — proposta v2

Implementação: [habilidades vigentes](../habilidades.md), [64 lobbies completos](../reports/douradas-mares-3.3.0.md), [QA](../reports/verificacao-douradas.json). 85 recrutáveis + sete gerados + Maré; 92 retratos. Camarão T2 1/3 (dourado 2/6), Marés sem teto +5/+5, douradas revistas e descoberta reservada. Nenhum ajuste numérico adicional fora dos dez itens. Contas/regras da 3.2 preservadas. A amostra ainda não prova equilíbrio: Aquáticos 0/22 formações finais campeãs; menageries 42/64 campeões.

**02/12/2026 · itens 1–10 aprovados e aplicados na versão 3.3.0.** Aprovação do usuário: “pode aplicar as propostas”. C01–C92 e os diagnósticos preservam a auditoria original do motor 3.1.0; não representam os textos atuais. [Dados e hashes](douradas-mares-v2.json).

Fonte preservada: [motor 3.1.0](../../balance/baselines/3.1.0.cjs), SHA `f01da6bce0480e8104274c47dc01ba76d1f568ad64b907cd5ac7153f40749873`. Durante a organização, outro trabalho começou a alterar opções de sala/interface. Esta revisão permanece vinculada à versão examinada e não valida essas alterações paralelas; [habilidades.md](../habilidades.md) é a extração separada do checkout consultado. A Capivara descrita abaixo usa as regras padrão (ouro base dez, teto quinze); regras personalizadas de ouro exigem rever esse texto e o teto efetivo.

## Constatações históricas na referência 3.1.0

- Caranguejo: uma Maré +2/+3 acrescentou +2/+5 no normal e +2/+7 na dourada, na primeira aplicação. Só o bônus próprio de vida dobra hoje.
- Aranha: normal e dourada concederam Escudo/Peçonha somente ao Inseto da direita; esquerda ficou sem o efeito.
- Leviatã com 100 de vida de recrutamento: 25 de dano em ambas as versões. Leoa e Raposa usam igualmente o mesmo divisor no código dourado. São limitações do desenho atual, não falhas em cumprir esses textos.
- A descoberta da tripla desapareceu ao jogar Peixe dourado com nove cartas restantes na mão: a Maré ocupou a décima vaga e a recompensa não foi reservada. Essa é uma falha funcional.
- 45 testes existentes pertinentes passaram. Eles verificam regras atuais, não comprovam as propostas e ainda não cobriam a perda de recompensa. Diagnósticos isolados usaram seed 17301; não foram lobbies nem nova estatística de equilíbrio.

## 1. Camarão das Correntes — novo Aquático T2, 1/3

**Normal proposto:** Depois que você jogar outro animal Aquático, receba uma Maré.

**Dourado proposto:** Depois que você jogar outro animal Aquático, receba duas Marés.

Dourado 2/6. Sem limite de ativações por turno; respeita as dez vagas de mão e recompensas reservadas. Não reage à própria entrada nem a usar Maré, que é habilidade, não animal. Ornitorrinco/Quimera e Alevino jogado da mão contam como Aquáticos. Cada Camarão em campo reage uma vez por animal; Sagui repete Ao jogar do animal, não essa reação. Geração direta na mão, sem ouro por descarte. Corpo baixo paga pelo recurso contínuo.

**Motivo:** Oferece um gerador permanente acessível antes de Moreia/Kraken. Comprar e vender animais continua custando recursos; a Maré não gera outra Maré sozinha.

## 2. Retirar o teto de +5/+5 das Marés

**Normal proposto:** Orca: +1 de vida permanente às suas Marés ao jogar. Polvo: +1 de ataque permanente às suas Marés no fim do turno. Sem teto de +5/+5.

**Dourado proposto:** Orca: +2 de vida por ativação. Polvo: +2 de ataque por ativação. Sem teto de +5/+5.

Melhora Marés já guardadas e futuras, persistindo após vender a fonte. Manter os limites atuais de reação de Arraia, Tubarão e Kraken: três por turno, com bônus dobrado na dourada. O pedido remove o teto de força da Maré; esses outros limites são uma decisão separada. Permanece apenas a proteção técnica geral de 9.999 atributos do motor, explicitada no método; não um novo teto de balanceamento específico da família.

**Motivo:** Orca e Polvo deixam de se tornar inúteis ao atingir cinco. Novo volume de Marés e crescimento sem teto exigem medição após aprovação; não estão validados pelos dados 3.1.0.

## 3. Caranguejo dourado dobrar os atributos recebidos de Marés

**Normal proposto:** Provocar. A primeira Maré recebida por turno também concede +2 de vida permanente.

**Dourado proposto:** Provocar. Marés usadas neste concedem o dobro de ataque e vida. A primeira por turno também concede +4 de vida permanente.

Hoje a dourada dobra apenas +2 de vida extra para +4, não a Maré inteira. A proposta dobra o valor da habilidade recebida em todas as Marés usadas neste Caranguejo. Uma Maré +2/+3 dá +2/+5 no normal e daria +4/+10 na dourada na primeira aplicação do turno. Continua sendo uma única Maré usada: Arraia/Kraken reagem uma vez, sem dobrar suas reações. Contadores consumidos antes da tripla não são reiniciados.

**Motivo:** Torna explícita a melhoria solicitada. É um fortalecimento novo, não apenas correção do texto. Corpo permanece 2/4 → 4/8; tanque cresce, mas continua sujeito a Peçonha.

## 4. Aranha dourada afetar esquerda e direita

**Normal proposto:** Início do combate: o Inseto imediatamente à sua direita recebe Escudo e Peçonha.

**Dourado proposto:** Início do combate: os Insetos imediatamente à sua esquerda e à sua direita recebem Escudo e Peçonha.

Não salta uma carta que não seja Inseto. Cada vizinho elegível recebe uma carga de Escudo e Peçonha; repetir com Cervo não empilha cargas. Atualizar a prévia ao arrastar, o bot, o replay e os textos.

**Motivo:** A Aranha atual tem exatamente o mesmo alcance nas duas versões. A dourada passa a premiar o posicionamento entre dois alvos.

## 5. Jaguatirica dourada distribuir seu bônus entre os dois lados

**Normal proposto:** Último suspiro: o primeiro aliado sobrevivente à sua direita recebe +2/+2 neste combate.

**Dourado proposto:** Último suspiro: o primeiro aliado sobrevivente de cada lado recebe +2/+2 neste combate.

Substitui o atual +4/+4 em um alvo à direita. Mantém o total máximo de atributos, distribuindo entre dois aliados. Se só houver sobrevivente de um lado, somente ele recebe +2/+2; não redistribuir o bônus faltante. É uma escolha de desenho opcional, não um bug do efeito atual.

**Motivo:** Cria uma dourada de posicionamento sem quadruplicar o total de buff. Os lados são definidos antes da remoção do lote de mortes; não beneficiar criaturas invocadas depois no lugar do alvo.

## 6. Leoa dourada duplicar o resultado do legado

**Normal proposto:** Quando outro aliado morre, até três outros Felinos recebem ceil(ataque de recrutamento/6) e ceil(vida de recrutamento/6).

**Dourado proposto:** Mesmo gatilho e mesmos até três alvos; conceder 2 × ceil(atributo de recrutamento/6).

Arredondar primeiro, dobrar depois. Não usar atributos temporários do combate e não aumentar o número de alvos. Com 120/120 de recrutamento, o efeito passa de +20/+20 no normal para +40/+40 na dourada de mesmos atributos.

**Motivo:** Hoje, com os mesmos atributos de recrutamento, normal e dourada concedem o mesmo bônus. O corpo básico maior não melhora a taxa de conversão dos buffs acumulados.

## 7. Raposa Ártica dourada duplicar o resultado da herança

**Normal proposto:** Quando outro Canídeo morre, os outros Canídeos recebem ceil(ataque de recrutamento/4) e ceil(vida de recrutamento/4) desta Raposa.

**Dourado proposto:** Mesmo gatilho e alvos; conceder 2 × ceil(atributo de recrutamento/4).

Arredondar primeiro, dobrar depois; a fonte precisa sobreviver e não recebe o próprio bônus. Só mortes de Canídeos ativam. Atributos temporários continuam excluídos.

**Motivo:** Valor percentual atual não melhora na dourada. Conversão maior permite que investir na tripla melhore o motor da composição, além de liberar campo.

## 8. Leviatã dourado duplicar o dano calculado

**Normal proposto:** Provocar. Último suspiro: causa ceil(vida de recrutamento/4) a todos os inimigos.

**Dourado proposto:** Provocar. Último suspiro: causa 2 × ceil(vida de recrutamento/4) a todos os inimigos.

Com 100 de vida de recrutamento, normal causa 25 e dourado causaria 50. Hoje os dois causam 25. Calcular antes dos ecos de Tatu; cada ativação repete esse dano, sem reaplicar multiplicadores dentro do cálculo. Escudo segue bloqueando uma ocorrência de dano.

**Motivo:** Cria ganho real de eficiência para o finalizador Aquático. Com Marés sem teto e Tatu, é uma das mudanças que mais exigirá acompanhamento por matchup após aprovação.

## 9. Preservar a descoberta da tripla com mão cheia

**Normal proposto:** Ao jogar uma tripla, reservar a capacidade para sua descoberta antes de conceder recursos gerados pela própria carta.

**Dourado proposto:** Uma descoberta de tripla por fusão, até um nível acima da taverna, máximo seis. Essa recompensa não é multiplicada por Sagui.

Foi reproduzida a perda: duas cópias de Peixe no campo, nove cartas distintas na mão, compra da terceira cópia; ao jogar o dourado, a Maré preenche a vaga e a descoberta desaparece. Propor prioridade da recompensa da tripla sobre gerações excedentes, com aviso de mão cheia. Preservar a ordem restante dos efeitos e a transação de cancelar/alvo; rever descobertas próprias de Coruja/Fenrir/Roc junto da reserva.

**Motivo:** É uma falha funcional confirmada, independente do balanceamento. Não deve exigir que o jogador adivinhe que perderá a recompensa da fusão.

## 10. Descrições e regras comuns de douradas

**Normal proposto:** Mostrar descrição própria para o efeito normal, incluindo condições, origem da escala, herança das invocações e limites.

**Dourado proposto:** Mostrar descrição própria para a dourada, especificando exatamente números, alvos e recursos que mudam.

Explicitar: invocações herdam uma vez os buffs permanentes do invocador; Renascer volta com atributos básicos dourados/normais e um de vida, sem esses buffs. Garça escolhe aliados sem Renascer, de outras famílias diferentes; ecos podem alcançar os próximos elegíveis. Kraken beneficia Aquáticos além do alvo da Maré, podendo incluir o próprio Kraken. Corrigir plural de Esmeralda e alinhar prévia/texto completo. O esquema atual de substituir números automaticamente é frágil para futuros limites; preferir definição explícita por efeito.

**Motivo:** Separar mudanças de balanceamento de explicações do que o motor já faz. Não aumentar todos os números, alvos, limites e cargas ao mesmo tempo.

## Regras de fusão que recomendo manter

- Três cópias normais formam uma dourada com duas vezes os atributos básicos, mais a soma dos buffs permanentes das três cópias. Não dobrar novamente os buffs já somados.
- Preservar Provocar/Renascer concedidos e histórico das fontes. Não transportar buffs de combate para o recrutamento. Contadores usados no turno não são reiniciados pela fusão; reiniciam na rodada seguinte.
- A fusão libera campo e leva a carta à mão. A descoberta é recebida ao jogar a tripla, uma vez, até um nível acima da taverna (máximo seis). Proposta 9 garante sua vaga.
- Escudo, Provocar, Peçonha e Renascer não recebem cargas adicionais só pela dourada. Ataque duplo continua dois ataques. Cartas com apenas essas palavras-chave ganham corpo maior.
- Invocadores dobram atributos básicos das fichas, mantendo a quantidade. Cada ficha herda uma vez os buffs permanentes da fonte. Não dobrar quantidade, corpo e herança juntos. Renascer é separado e disputa as mesmas vagas; no motor atual ocorre antes do Último suspiro.
- Sagui/Panda/Cervo/Tatu passam de duas para três ativações totais; cópias não se multiplicam entre si. Geração do Camarão é reação a animal jogado, não Ao jogar próprio. Maré usada não conta como animal.

## Limites e plano registrados antes da implementação

A [referência 3.1.0](../reports/familias-3.1.0.md) teve zero campeões Aquáticos em apenas oito composições finais. Isso não isola falta de geração, preferência do bot ou poder das cartas. Não foram simuladas partidas das regras propostas e não há promessa de taxa de vitória.

Após aprovação: preservar snapshot 3.1.0; implementar somente os itens aceitos; criar arte do Camarão e atualizar o catálogo (85 recrutáveis + sete gerados + Maré = 93 definições), textos, atributos, auras, prévias, bot/adaptadores, saves e online. Testar douradas/eco, múltiplas fontes, mão cheia, alvos, limites técnicos, fusão e cancelamento. Medir novas coortes integrais por fases/composições, geração efetiva, perdas por capacidade, escala das Marés e concentração de atributos; arquivar tudo com sementes e hashes antes de publicar. Preservar estudos e políticas históricas.

## Auditoria de todas as cartas atuais

Atributos abaixo são os básicos normais; a dourada usa o dobro e conserva buffs pela regra de fusão. Textos “atuais” são a fotografia do motor, inclusive as ambiguidades identificadas. Números C01–C92 pertencem apenas a esta revisão; não substituem números de propostas anteriores.

### Felinos

**C01 — Gatinho do Bosque · T1 · 2/2**

- Normal atual: Ao jogar: escolha um Felino para receber +1 de ataque. Pode escolher este animal.
- Dourada atual: Ao jogar: escolha um Felino para receber +2 de ataque. Pode escolher este animal.
- Parecer: Manter: alvo pode ser o próprio animal, útil na primeira compra; +1 → +2 ataque.

**C02 — Gato do Deserto · T1 · 2/3**

- Normal atual: Ao jogar: escolha um aliado de outra família para receber +1/+1.
- Dourada atual: Ao jogar: escolha um aliado de outra família para receber +2/+2.
- Parecer: Manter como abertura de menagerie, assumindo que é mais fraco se comprado sozinho. Bônus dirigido +1/+1 → +2/+2; não transformar toda abertura em auto-buff.

**C03 — Lince das Neves · T2 · 2/3**

- Normal atual: Ao jogar: escolha outro Felino para receber +2/+2.
- Dourada atual: Ao jogar: escolha outro Felino para receber +4/+4.
- Parecer: Manter: suporte a outro Felino e ciclo com Sagui; +2/+2 → +4/+4 já distingue a dourada.

**C04 — Jaguatirica dos Ecos · T2 · 2/3**

- Normal atual: Último suspiro: o primeiro aliado sobrevivente à sua direita recebe +2/+2 neste combate.
- Dourada atual: Último suspiro: o primeiro aliado sobrevivente à sua direita recebe +4/+4 neste combate.
- Parecer: Proposta 5: dois lados com +2/+2 cada, mantendo o orçamento máximo de atributos da dourada atual.

**C05 — Pantera da Sombra · T3 · 3/3**

- Normal atual: Ao jogar: escolha outro aliado para receber +3/+2.
- Dourada atual: Ao jogar: escolha outro aliado para receber +6/+4.
- Parecer: Manter: buff dirigido universal +3/+2 → +6/+4; serve à transição sem exigir composição fechada.

**C06 — Guepardo Veloz · T3 · 4/4**

- Normal atual: Ataque duplo.
- Dourada atual: Ataque duplo.
- Parecer: Manter: Ataque duplo continua dois golpes; corpo 4/4 → 8/8 melhora os dois ataques. Não conceder quatro golpes.

**C07 — Tigre da Aurora · T4 · 4/4**

- Normal atual: Ao jogar: seus outros Felinos recebem +2/+1.
- Dourada atual: Ao jogar: seus outros Felinos recebem +4/+2.
- Parecer: Manter: buff de bando +2/+1 → +4/+2 a todos os outros Felinos; nenhuma ampliação de alvos necessária.

**C08 — Suçuarana Mentora · T4 · 3/5**

- Normal atual: Depois que você jogar um Felino, dê +1/+1 aos dois outros Felinos com menor vida que já estavam no campo.
- Dourada atual: Depois que você jogar um Felino, dê +2/+2 aos dois outros Felinos com menor vida que já estavam no campo.
- Parecer: Manter: os dois alvos existentes de menor vida recebem +1/+1 → +2/+2. Manter exclusão da fonte e do animal recém-jogado.

**C09 — Leão da Savana · T5 · 3/6**

- Normal atual: Último suspiro: seus Felinos recebem +3/+3 neste combate.
- Dourada atual: Último suspiro: seus Felinos recebem +6/+6 neste combate.
- Parecer: Manter: Último suspiro +3/+3 → +6/+6; Tatu repete. Temporário, sem preservar em recrutamento.

**C10 — Onça dos Espíritos · T5 · 3/5**

- Normal atual: Último suspiro: dois aliados de famílias diferentes recebem +4/+4 neste combate.
- Dourada atual: Último suspiro: dois aliados de famílias diferentes recebem +8/+8 neste combate.
- Parecer: Manter: dois alvos de famílias diferentes +4/+4 → +8/+8; menagerie já tem forte presença, sem aumentar também para quatro alvos.

**C11 — Dente-de-Sabre · T6 · 5/6**

- Normal atual: Escudo. Varredura. Ao jogar: descubra um Felino de nível três a cinco.
- Dourada atual: Escudo. Varredura. Ao jogar: descubra dois Felinos de nível três a cinco.
- Parecer: Manter: uma → duas descobertas; Escudo e Varredura não ganham cargas extras. Continua única Varredura recrutável.

**C12 — Leoa Matriarca · T6 · 3/5**

- Normal atual: Quando outro aliado morre, três outros felinos recebem um sexto do ataque e da vida de recrutamento desta Leoa, arredondado para cima.
- Dourada atual: Quando outro aliado morre, três outros felinos recebem um sexto do ataque e da vida de recrutamento desta Leoa, arredondado para cima.
- Parecer: Proposta 6: a conversão percentual é idêntica hoje. Dobrar o resultado calculado na dourada, mantendo até três alvos.

### Canídeos

**C13 — Cão de Guarda · T1 · 3/3**

- Normal atual: Sem habilidade própria.
- Dourada atual: Sem habilidade própria.
- Parecer: Manter como referência de corpo T1: 3/3 → 6/6, sem inventar habilidade só por formar tripla.

**C14 — Filhote da Matilha · T1 · 1/2**

- Normal atual: Último suspiro: invoca um Lobinho 2/2.
- Dourada atual: Último suspiro: invoca um Lobinho 4/4.
- Parecer: Manter uma invocação 2/2 → 4/4. Explicitar herança de buffs; quantidade não dobra. A herança existente será explicitada no item 10.

**C15 — Lobo Cinzento · T2 · 1/3**

- Normal atual: Fim do turno: receba um Canídeo aleatório de até um nível abaixo da taverna, mínimo um, exceto Lobo Cinzento. Entrega na próxima taverna.
- Dourada atual: Fim do turno: receba dois Canídeos aleatórios de até um nível abaixo da taverna, mínimo um, exceto Lobo Cinzento. Entrega na próxima taverna.
- Parecer: Manter geração uma → duas cartas até taverna−1, excluindo a si mesmo. Corpo baixo compensa renda recorrente.

**C16 — Chacal do Ocaso · T2 · 2/3**

- Normal atual: Último suspiro: seus canídeos recebem +2 de ataque neste combate.
- Dourada atual: Último suspiro: seus canídeos recebem +4 de ataque neste combate.
- Parecer: Manter ataque temporário +2 → +4 aos Canídeos; bom suporte barato a mortes, sem aumentar vida também.

**C17 — Husky das Montanhas · T3 · 3/4**

- Normal atual: Ao jogar: seus até dois vizinhos Canídeos recebem +1/+1.
- Dourada atual: Ao jogar: seus até dois vizinhos Canídeos recebem +2/+2.
- Parecer: Manter os mesmos até dois vizinhos Canídeos; +1/+1 → +2/+2. Já funciona nos dois lados quando ambos são elegíveis.

**C18 — Dingo Protetor · T3 · 2/3**

- Normal atual: Seus canídeos invocados recebem +4/+4 neste combate.
- Dourada atual: Seus canídeos invocados recebem +8/+8 neste combate.
- Parecer: Manter +4/+4 → +8/+8 nas invocações Canídeas; o ganho já escala com cada corpo e os ecos do invocador.

**C19 — Lobo Alfa · T4 · 2/4**

- Normal atual: Fim do turno: seus vizinhos canídeos recebem +2/+2.
- Dourada atual: Fim do turno: seus vizinhos canídeos recebem +4/+4.
- Parecer: Manter vizinhos +2/+2 → +4/+4 por fim de turno; posicionamento e Panda já amplificam o motor.

**C20 — Coiote dos Ecos · T4 · 3/5**

- Normal atual: Último suspiro: invoca dois Lobinhos 3/3.
- Dourada atual: Último suspiro: invoca dois Lobinhos 6/6.
- Parecer: Manter dois Lobinhos 3/3 → 6/6; quatro invocações desperdiçariam capacidade com frequência. A herança existente será explicitada no item 10.

**C21 — Cérbero Selvagem · T5 · 5/6**

- Normal atual: Início do combate: seus vizinhos canídeos recebem +4/+4.
- Dourada atual: Início do combate: seus vizinhos canídeos recebem +8/+8.
- Parecer: Manter +4/+4 → +8/+8 nos vizinhos Canídeos. Já afeta esquerda e direita; não é a carta com alcance dourado ausente.

**C22 — Raposa Ártica · T5 · 4/6**

- Normal atual: Quando outro canídeo morre, outros canídeos recebem um quarto do ataque e da vida de recrutamento desta Raposa, arredondado para cima.
- Dourada atual: Quando outro canídeo morre, outros canídeos recebem um quarto do ataque e da vida de recrutamento desta Raposa, arredondado para cima.
- Parecer: Proposta 7: dobrar a conversão dos atributos de recrutamento na dourada; manter fonte viva e gatilho Canídeo.

**C23 — Fenrir da Lua · T6 · 3/5**

- Normal atual: Ao jogar: descubra um Canídeo de nível três até o nível da taverna (ou inferior se obtido cedo), exceto Fenrir. Fim do turno: prepare a mesma descoberta para a próxima taverna.
- Dourada atual: Ao jogar: descubra dois Canídeos de nível três até o nível da taverna (ou inferior se obtido cedo), exceto Fenrir. Fim do turno: prepare duas dessas descobertas para a próxima taverna.
- Parecer: Manter uma → duas descobertas em cada gatilho; teto acompanha a taverna e exclui Fenrir. Rever prioridade da descoberta de tripla no item 9.

**C24 — Lobo Ancestral · T6 · 5/7**

- Normal atual: Último suspiro: invoca dois Lobos Espirituais 7/7 com Provocar.
- Dourada atual: Último suspiro: invoca dois Lobos Espirituais 14/14 com Provocar.
- Parecer: Manter dois Espíritos 7/7 → 14/14 com Provocar; herança permanente precisa aparecer no descritivo. A herança existente será explicitada no item 10.

### Insetos

**C25 — Formiga Operária · T1 · 1/2**

- Normal atual: Último suspiro: invoca uma Larva 1/1.
- Dourada atual: Último suspiro: invoca uma Larva 2/2.
- Parecer: Manter uma Larva 1/1 → 2/2, fonte explícita de invocação; a família por si só não cria larvas. A herança existente será explicitada no item 10.

**C26 — Cupim Construtor · T1 · 1/2**

- Normal atual: Ao jogar: escolha um Inseto para receber +1/+1. Pode escolher este animal.
- Dourada atual: Ao jogar: escolha um Inseto para receber +2/+2. Pode escolher este animal.
- Parecer: Manter +1/+1 → +2/+2 com alvo próprio permitido; abertura funcional.

**C27 — Abelha Sentinela · T2 · 2/3**

- Normal atual: Último suspiro: invoca duas Larvas 1/1.
- Dourada atual: Último suspiro: invoca duas Larvas 2/2.
- Parecer: Manter duas Larvas 1/1 → 2/2 cada; Escaravelho e Tatu fornecem progressão sem aumentar também a contagem. A herança existente será explicitada no item 10.

**C28 — Libélula das Pontes · T2 · 1/1**

- Normal atual: Ao jogar: descubra um Inseto até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Libélula das Pontes.
- Dourada atual: Ao jogar: descubra dois Insetos até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Libélula das Pontes.
- Parecer: Manter uma → duas descobertas até o teto econômico da taverna; corpo fraco paga pelas escolhas.

**C29 — Besouro de Âmbar · T3 · 2/5**

- Normal atual: Escudo: ignora o primeiro dano recebido.
- Dourada atual: Escudo: ignora o primeiro dano recebido.
- Parecer: Manter uma carga de Escudo: corpo 2/5 → 4/10 já aumenta sua utilidade. Dourada não recebe dois escudos.

**C30 — Casulo Guardião · T3 · 1/5**

- Normal atual: Provocar. Renascer.
- Dourada atual: Provocar. Renascer.
- Parecer: Manter Provocar e um Renascer; corpo 1/5 → 2/10 e sinergia de invocação bastam. Renascer não repete buffs permanentes.

**C31 — Vaga-lume Solar · T4 · 2/3**

- Normal atual: Fim do turno: receba um Inseto aleatório de até o nível da taverna, exceto Vaga-lume Solar. Entrega na próxima taverna.
- Dourada atual: Fim do turno: receba dois Insetos aleatórios de até o nível da taverna, exceto Vaga-lume Solar. Entrega na próxima taverna.
- Parecer: Manter uma → duas cartas até a taverna, excluindo a si próprio; geração não fica obsoleta no fim.

**C32 — Escaravelho Nutriz · T4 · 2/4**

- Normal atual: Seus insetos invocados recebem +7/+7 e Escudo neste combate.
- Dourada atual: Seus insetos invocados recebem +14/+14 e Escudo neste combate.
- Parecer: Manter +7/+7 → +14/+14 e um Escudo por Inseto invocado. Motor já forte, sem dobrar cargas.

**C33 — Louva-a-deus Jade · T5 · 3/4**

- Normal atual: Peçonha: qualquer dano letaliza o alvo.
- Dourada atual: Peçonha: qualquer dano letaliza o alvo.
- Parecer: Manter Peçonha; não há um segundo grau de letalidade. Dourada melhora corpo 3/4 → 6/8.

**C34 — Aranha Tecelã · T5 · 4/6**

- Normal atual: Início do combate: o inseto à sua direita recebe Escudo e Peçonha.
- Dourada atual: Início do combate: o inseto à sua direita recebe Escudo e Peçonha.
- Parecer: Proposta 4: ampliar para os dois vizinhos imediatos; hoje o efeito da dourada é idêntico ao normal.

**C35 — Rainha do Enxame · T6 · 5/7**

- Normal atual: Último suspiro: invoca três Soldados 4/4.
- Dourada atual: Último suspiro: invoca três Soldados 8/8.
- Parecer: Manter três Soldados 4/4 → 8/8. Campo limitado torna duplicar a quantidade pouco confiável; herança fica explícita. A herança existente será explicitada no item 10.

**C36 — Mariposa de Jade · T6 · 2/4**

- Normal atual: Início do combate: seus outros Insetos recebem +6/+6. Os que tiverem Escudo ou Peçonha também recebem Renascer.
- Dourada atual: Início do combate: seus outros Insetos recebem +12/+12. Os que tiverem Escudo ou Peçonha também recebem Renascer.
- Parecer: Manter +6/+6 → +12/+12 aos outros Insetos; Renascer segue condicionado a Escudo/Peçonha e não acumula cargas.

### Aquáticos

**C37 — Peixe-Palhaço · T1 · 1/2**

- Normal atual: Ao jogar: receba uma Maré.
- Dourada atual: Ao jogar: receba duas Marés.
- Parecer: Manter uma → duas Marés; o novo Camarão adiciona geração por jogar o animal. Proteger a recompensa da tripla antes da geração.

**C38 — Cavalo-Marinho · T1 · 2/1**

- Normal atual: Ao vender: adicione um Alevino 2/2 sem habilidade à sua mão.
- Dourada atual: Ao vender: adicione dois Alevinos 2/2 sem habilidade à sua mão.
- Parecer: Manter um → dois Alevinos 2/2 ao vender; são animais sem efeito de venda, evitando cadeia recursiva de Alevinos.

**C39 — Caranguejo de Coral · T2 · 2/4**

- Normal atual: Provocar. A primeira Maré recebida por turno também concede +2 de vida permanente.
- Dourada atual: Provocar. A primeira Maré recebida por turno também concede +4 de vida permanente.
- Parecer: Proposta 3: hoje apenas +2 vida extra → +4. A nova dourada duplicaria a Maré recebida, mantendo o bônus da primeira.

**C40 — Água-Viva Luminosa · T2 · 1/3**

- Normal atual: Último suspiro: prepare uma Maré para a próxima taverna.
- Dourada atual: Último suspiro: prepare duas Marés para a próxima taverna.
- Parecer: Manter uma → duas Marés preparadas por morte, com ecos de Tatu. Fonte de combate complementa o novo gerador de recrutamento.

**C41 — Tubarão de Recife · T3 · 4/3**

- Normal atual: Ao receber uma Maré, ganha também +2 de ataque permanente, até três vezes por turno.
- Dourada atual: Ao receber uma Maré, ganha também +4 de ataque permanente, até três vezes por turno.
- Parecer: Manter ataque extra +2 → +4 nas primeiras três Marés no próprio Tubarão. Limite de reações separado do teto de força da Maré.

**C42 — Arraia da Maré · T3 · 2/4**

- Normal atual: Nas primeiras três Marés usadas em outros Aquáticos por turno, recebe +1/+1 permanente.
- Dourada atual: Nas primeiras três Marés usadas em outros Aquáticos por turno, recebe +2/+2 permanente.
- Parecer: Manter +1/+1 → +2/+2 nas primeiras três Marés em outros Aquáticos; nova geração deve permitir consumir o limite com mais regularidade.

**C43 — Orca dos Mares · T4 · 3/4**

- Normal atual: Ao jogar: suas Marés concedem +1 de vida adicional pelo resto da partida, até cinco de vida por Maré.
- Dourada atual: Ao jogar: suas Marés concedem +2 de vida adicional pelo resto da partida, até cinco de vida por Maré.
- Parecer: Proposta 2: remover teto cinco, mantendo melhoria +1 → +2 de vida. Carta de ciclo continua valiosa no late game.

**C44 — Polvo dos Abismos · T4 · 2/5**

- Normal atual: Fim do turno: suas Marés concedem +1 de ataque adicional pelo resto da partida, até cinco de ataque por Maré.
- Dourada atual: Fim do turno: suas Marés concedem +2 de ataque adicional pelo resto da partida, até cinco de ataque por Maré.
- Parecer: Proposta 2: remover teto cinco, mantendo +1 → +2 de ataque por fim de turno; Panda multiplica as ativações.

**C45 — Baleia Estelar · T5 · 4/8**

- Normal atual: Último suspiro: invoca dois Peixinhos 3/3.
- Dourada atual: Último suspiro: invoca dois Peixinhos 6/6.
- Parecer: Manter dois Peixinhos 3/3 → 6/6 e herança dos buffs. Marés maiores já fortalecem cada Peixinho; não dobrar também a herança. A herança existente será explicitada no item 10.

**C46 — Moreia das Profundezas · T5 · 3/5**

- Normal atual: Ao jogar: receba uma Maré. Fim do turno: prepare uma Maré para a próxima taverna.
- Dourada atual: Ao jogar: receba duas Marés. Fim do turno: prepare duas Marés para a próxima taverna.
- Parecer: Manter uma → duas Marés ao jogar e uma → duas no fim para a próxima taverna. Camarão reduz a dependência de encontrar T5.

**C47 — Leviatã Abissal · T6 · 3/9**

- Normal atual: Provocar. Último suspiro: causa a todos os inimigos dano igual a um quarto da sua vida de recrutamento, arredondado para cima.
- Dourada atual: Provocar. Último suspiro: causa a todos os inimigos dano igual a um quarto da sua vida de recrutamento, arredondado para cima.
- Parecer: Proposta 8: dourada duplica o dano calculado; hoje o coeficiente é o mesmo. Monitorar interação com vida de Marés e Tatu.

**C48 — Kraken das Marés · T6 · 3/5**

- Normal atual: Ao jogar: receba duas Marés. Nas primeiras três Marés usadas em Aquáticos por turno, seus outros Aquáticos recebem +1/+1. Apenas o Kraken mais forte reage.
- Dourada atual: Ao jogar: receba quatro Marés. Nas primeiras três Marés usadas em Aquáticos por turno, seus outros Aquáticos recebem +2/+2. Apenas o Kraken mais forte reage.
- Parecer: Manter duas → quatro Marés ao entrar e +1/+1 → +2/+2 por reação, três ativações compartilhadas e maior cópia. Esclarecer que exclui o alvo da Maré, não obrigatoriamente o próprio Kraken.

### Aves

**C49 — Pardal Mensageiro · T1 · 2/2**

- Normal atual: Ao jogar: escolha um aliado, inclusive este, para receber +1 de vida.
- Dourada atual: Ao jogar: escolha um aliado, inclusive este, para receber +2 de vida.
- Parecer: Manter +1 → +2 vida com alvo próprio permitido; primeiro animal continua aproveitando a habilidade.

**C50 — Pica-Pau Ritmista · T1 · 2/2**

- Normal atual: Ao jogar: o custo da sua evolução atual diminui em 1. Não acumula para o próximo nível.
- Dourada atual: Ao jogar: o custo da sua evolução atual diminui em 2. Não acumula para o próximo nível.
- Parecer: Manter desconto da evolução atual 1 → 2; não carregar sobra para nível seguinte. Não gerar ouro ao chegar a zero.

**C51 — Coruja Sábia · T2 · 1/2**

- Normal atual: Ao jogar: descubra uma Ave até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Coruja Sábia.
- Dourada atual: Ao jogar: descubra duas Aves até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Coruja Sábia.
- Parecer: Manter uma → duas descobertas escaláveis; preservar o teto econômico e prioridade da recompensa de tripla.

**C52 — Beija-Flor Viajante · T2 · 2/3**

- Normal atual: Ao jogar: receba uma renovação gratuita. Se houver pelo menos três famílias no seu campo, um aliado de cada outra família recebe +1 de ataque.
- Dourada atual: Ao jogar: receba duas renovações gratuitas. Com pelo menos três famílias, um aliado de cada outra família recebe +2 de ataque.
- Parecer: Manter uma → duas renovações e bônus +1 → +2 ataque quando há diversidade. O requisito de três famílias não dobra.

**C53 — Pelicano Pescador · T3 · 3/4**

- Normal atual: Ao jogar: escolha outro aliado para receber +2 de vida. Se ele for Ave ou Aquático, também recebe +2 de ataque.
- Dourada atual: Ao jogar: escolha outro aliado para receber +4 de vida. Se ele for Ave ou Aquático, também recebe +4 de ataque.
- Parecer: Manter +2 → +4 vida e +2 → +4 ataque se Ave/Aquático; um alvo escolhido, apoio flexível.

**C54 — Flamingo das Lagoas · T3 · 2/4**

- Normal atual: Último suspiro: invoca duas Plumas 3/2.
- Dourada atual: Último suspiro: invoca duas Plumas 6/4.
- Parecer: Manter duas Plumas 3/2 → 6/4; Abutre já amplia cada invocação. Herança e disputa de vagas com Renascer devem ficar claras. A herança existente será explicitada no item 10.

**C55 — Águia Real · T4 · 4/4**

- Normal atual: Ataque duplo. Depois que você jogar outra Ave, recebe +2/+1 permanente, até três vezes por turno.
- Dourada atual: Ataque duplo. Depois que você jogar outra Ave, recebe +4/+2 permanente, até três vezes por turno.
- Parecer: Manter +2/+1 → +4/+2 por outra Ave, até três por turno. Dourada já dobra o crescimento, sem quatro golpes nem seis ativações.

**C56 — Pavão Inspirador · T4 · 2/4**

- Normal atual: Nas primeiras três outras Aves jogadas por turno, sua outra Ave de menor vida que já estava no campo recebe +2/+2. Se ela tiver Escudo ou Ataque duplo, também recebe +1 de ataque. Empates seguem a ordem do campo.
- Dourada atual: Nas primeiras três outras Aves jogadas por turno, sua outra Ave de menor vida que já estava no campo recebe +4/+4. Se ela tiver Escudo ou Ataque duplo, também recebe +2 de ataque. Empates seguem a ordem do campo.
- Parecer: Manter +2/+2 → +4/+4 e extra +1 → +2 ataque, três outras Aves jogadas por turno. Montar um alvo antes de ciclar: jogada sem alvo ainda conta nas três primeiras.

**C57 — Fênix do Alvorecer · T5 · 3/4**

- Normal atual: Renascer. Ao jogar: escolha outra Ave para receber +2/+2 e Renascer permanentes. Renascer não acumula cargas.
- Dourada atual: Renascer. Ao jogar: escolha outra Ave para receber +4/+4 e Renascer permanentes. Renascer não acumula cargas.
- Parecer: Manter +2/+2 → +4/+4 e um Renascer permanente ao alvo. Aumentar também alvos fortaleceria bastante uma linha de retorno já vitoriosa.

**C58 — Abutre do Retorno · T5 · 3/4**

- Normal atual: Quando outro aliado é invocado ou renasce, ele e este recebem +6/+4 neste combate.
- Dourada atual: Quando outro aliado é invocado ou renasce, ele e este recebem +12/+8 neste combate.
- Parecer: Manter +6/+4 → +12/+8 em si e na criatura que chega. Já é um motor forte de invocação/menagerie, sem novo aumento.

**C59 — Roc Celestial · T6 · 3/5**

- Normal atual: Ataque duplo. Ao jogar: descubra uma Ave de nível três até sua taverna, sem ultrapassá-la, exceto Roc. Início do combate: as duas primeiras outras Aves recebem Escudo, +3/+3 e Ataque duplo neste combate.
- Dourada atual: Ataque duplo. Ao jogar: descubra duas Aves de nível três até sua taverna, sem ultrapassá-la, exceto Roc. Início do combate: as duas primeiras outras Aves recebem Escudo, +6/+6 e Ataque duplo neste combate.
- Parecer: Manter uma → duas descobertas e +3/+3 → +6/+6 nas mesmas duas primeiras outras Aves; Escudo/Ataque duplo não acumulam cargas.

**C60 — Garça dos Ciclos · T6 · 4/6**

- Normal atual: Início do combate: dois aliados de outras famílias diferentes recebem Renascer e +5/+5.
- Dourada atual: Início do combate: dois aliados de outras famílias diferentes recebem Renascer e +10/+10.
- Parecer: Manter dois alvos e +5/+5 → +10/+10. Explicitar escolha de aliados sem Renascer; ecos podem alcançar os próximos elegíveis. Não ampliar também alvos na menagerie forte.

### Dragões

**C61 — Dragonete de Brasa · T1 · 1/3**

- Normal atual: Fim do turno: recebe +1 de ataque.
- Dourada atual: Fim do turno: recebe +2 de ataque.
- Parecer: Manter crescimento próprio +1 → +2 ataque por fim; abre a linha de tempo.

**C62 — Dragão de Musgo · T1 · 1/3**

- Normal atual: Ao jogar: receba uma renovação gratuita.
- Dourada atual: Ao jogar: receba duas renovações gratuitas.
- Parecer: Manter uma → duas renovações gratuitas; recurso útil mesmo quando o próprio corpo não fica na composição.

**C63 — Dragão de Cobre · T2 · 3/3**

- Normal atual: Ao jogar: escolha outro Dragão para receber +2/+2.
- Dourada atual: Ao jogar: escolha outro Dragão para receber +4/+4.
- Parecer: Manter +2/+2 → +4/+4 em outro Dragão escolhido; não tornar todo suporte uma fonte de buff próprio.

**C64 — Dragão de Areia · T2 · 2/2**

- Normal atual: Último suspiro: na próxima taverna, descubra um Dragão até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Dragão de Areia.
- Dourada atual: Último suspiro: na próxima taverna, descubra dois Dragões até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Dragão de Areia.
- Parecer: Manter uma → duas descobertas por morte até o teto econômico do dono; Tatu repete e entrega na próxima taverna.

**C65 — Dragão de Ametista · T3 · 4/5**

- Normal atual: Escudo.
- Dourada atual: Escudo.
- Parecer: Manter um Escudo e corpo 4/5 → 8/10. Não adicionar cargas só pela tripla.

**C66 — Dragão de Névoa · T3 · 3/4**

- Normal atual: Ao jogar: escolha um aliado de outra família para receber +2/+2.
- Dourada atual: Ao jogar: escolha um aliado de outra família para receber +4/+4.
- Parecer: Manter alvo de outra família e +2/+2 → +4/+4; promove transição/menagerie sem bônus automático de espécie.

**C67 — Dragão de Coral · T4 · 3/5**

- Normal atual: Escudo. Fim do turno: recebe +1/+1 por outro Dragão aliado, até dois.
- Dourada atual: Escudo. Fim do turno: recebe +2/+2 por outro Dragão aliado, até dois.
- Parecer: Manter +1/+1 → +2/+2 por outro Dragão, no máximo dois. O limite de dois parceiros não dobra.

**C68 — Dragão da Tempestade · T4 · 3/5**

- Normal atual: Sempre que jogar um animal de outra família, recebe +2/+2.
- Dourada atual: Sempre que jogar um animal de outra família, recebe +4/+4.
- Parecer: Manter +2/+2 → +4/+4 por animal de outra família. Maré não é animal e não deve ativar isso.

**C69 — Dragão de Esmeralda · T5 · 3/5**

- Normal atual: Fim do turno: receba 1 dragão aleatório de até o nível da sua taverna na próxima rodada.
- Dourada atual: Fim do turno: receba 2 dragão aleatório de até o nível da sua taverna na próxima rodada.
- Parecer: Manter uma → duas cartas até a taverna, incluindo chance de outra Esmeralda. Corrigir apenas plural da dourada; fonte recorrente já forte.

**C70 — Dragão de Rubi · T5 · 2/5**

- Normal atual: Início do combate: causa 1 de dano a todos os inimigos por família diferente no grupo, até cinco famílias.
- Dourada atual: Início do combate: causa 2 de dano a todos os inimigos por família diferente no grupo, até cinco famílias.
- Parecer: Manter 1 → 2 de dano por família, teto de cinco famílias. Não dobrar o número máximo de famílias para dez.

**C71 — Dragão Ancestral · T6 · 3/6**

- Normal atual: Ao jogar: seus outros Dragões recebem +2/+2. Fim do turno: seus outros Dragões recebem +1/+1.
- Dourada atual: Ao jogar: seus outros Dragões recebem +4/+4. Fim do turno: seus outros Dragões recebem +2/+2.
- Parecer: Manter Ao jogar +2/+2 → +4/+4 e fim +1/+1 → +2/+2. Ecos de cada fase permanecem independentes.

**C72 — Dragão Prismático · T6 · 3/5**

- Normal atual: Depois que você jogar um animal de outra família, dê +1/+1 a um aliado que já estava no campo de cada família diferente, até cinco aliados.
- Dourada atual: Depois que você jogar um animal de outra família, dê +2/+2 a um aliado que já estava no campo de cada família diferente, até cinco aliados.
- Parecer: Manter +1/+1 → +2/+2 por aliado representante, máximo cinco corpos distintos. Já há suporte forte para menagerie.

### Neutros

**C73 — Tartaruga Anciã · T1 · 1/3**

- Normal atual: Provocar. Ao jogar: reduza em 1 o custo da evolução atual da sua taverna, até o mínimo de zero.
- Dourada atual: Provocar. Ao jogar: reduza em 2 o custo da evolução atual da sua taverna, até o mínimo de zero.
- Parecer: Manter desconto 1 → 2 e Provocar; mínimo zero na evolução atual, sem crédito para próxima.

**C74 — Raposa Mercadora · T2 · 3/3**

- Normal atual: Ao vender: recebe 2 moedas extras.
- Dourada atual: Ao vender: recebe 4 moedas extras.
- Parecer: Manter ouro extra 2 → 4; venda total é 3 → 5, pois o ouro básico de venda não dobra. Tornar isso claro no descritivo.

**C75 — Ornitorrinco Curioso · T2 · 1/1**

- Normal atual: Todas as famílias. Conta como uma criatura para diversidade.
- Dourada atual: Todas as famílias. Conta como uma criatura para diversidade.
- Parecer: Manter todas as famílias e corpo 1/1 → 2/2; conta como um só corpo para diversidade, inclusive na dourada.

**C76 — Capivara Amigável · T3 · 2/3**

- Normal atual: Fim do turno: aumente seu limite de ouro em 1, até quinze. O ouro adicional é reposto nas próximas rodadas.
- Dourada atual: Fim do turno: aumente seu limite de ouro em 2, até quinze. O ouro adicional é reposto nas próximas rodadas.
- Parecer: Manter aumento do limite de ouro 1 → 2, teto quinze. O pedido de tirar teto refere-se às Marés, não à economia geral.

**C77 — Javali dos Encontros · T3 · 3/4**

- Normal atual: Quando outro aliado morre, um aliado de outra família recebe +2/+1 neste combate.
- Dourada atual: Quando outro aliado morre, um aliado de outra família recebe +4/+2 neste combate.
- Parecer: Manter um aliado de outra família com +2/+1 → +4/+2 por morte; preservar necessidade da fonte viva e duração de combate.

**C78 — Elefante Guardião · T4 · 3/7**

- Normal atual: Provocar. Ao jogar: escolha outro aliado para receber Provocar e +2 de vida.
- Dourada atual: Provocar. Ao jogar: escolha outro aliado para receber Provocar e +4 de vida.
- Parecer: Manter um alvo escolhido com Provocar e +2 → +4 vida; não duplicar cargas de Provocar nem trocar alvo entre ecos.

**C79 — Quimera dos Reinos · T4 · 3/4**

- Normal atual: Todas as famílias. Provocar. Conta como uma criatura para diversidade.
- Dourada atual: Todas as famílias. Provocar. Conta como uma criatura para diversidade.
- Parecer: Manter todas as famílias, Provocar e corpo 3/4 → 6/8. Não contar como vários corpos na diversidade.

**C80 — Panda dos Ecos · T5 · 2/4**

- Normal atual: Seus efeitos de fim do turno ativam duas vezes. Apenas o maior multiplicador se aplica.
- Dourada atual: Seus efeitos de fim do turno ativam três vezes. Apenas o maior multiplicador se aplica.
- Parecer: Manter repetição total 2× → 3×; múltiplas cópias usam o maior valor. Subir para 4× ampliaria todos os motores simultaneamente.

**C81 — Cervo da Alvorada · T5 · 2/5**

- Normal atual: Seus efeitos de início do combate ativam duas vezes. Apenas o maior multiplicador se aplica.
- Dourada atual: Seus efeitos de início do combate ativam três vezes. Apenas o maior multiplicador se aplica.
- Parecer: Manter repetição total 2× → 3× do início de combate. Repetir Escudo/Peçonha no mesmo alvo não cria cargas.

**C82 — Sagui dos Ecos · T5 · 2/4**

- Normal atual: Seus efeitos Ao jogar ativam duas vezes. Apenas o maior multiplicador se aplica.
- Dourada atual: Seus efeitos Ao jogar ativam três vezes. Apenas o maior multiplicador se aplica.
- Parecer: Manter Ao jogar 2× → 3×. Não multiplicar reações ao jogar outro animal nem recompensa de tripla.

**C83 — Tatu Ancestral · T5 · 2/5**

- Normal atual: Seus Últimos suspiros ativam duas vezes enquanto este aliado vive. Apenas o maior multiplicador se aplica.
- Dourada atual: Seus Últimos suspiros ativam três vezes enquanto este aliado vive. Apenas o maior multiplicador se aplica.
- Parecer: Manter Últimos suspiros 2× → 3× enquanto vivo; fontes mortas no mesmo lote não repetem. Não multiplicar reações de morte como Leoa/Raposa.

**C84 — Bisão das Alianças · T6 · 3/6**

- Normal atual: Quando outro aliado morre, um aliado de cada outra família recebe +3/+4 neste combate.
- Dourada atual: Quando outro aliado morre, um aliado de cada outra família recebe +6/+8 neste combate.
- Parecer: Manter +3/+4 → +6/+8 em um representante de cada outra família, sem ampliar também representantes. Menagerie já domina a referência.

### Fichas, animais gerados e habilidade

**C85 — Larva**

Manter ficha de combate. Normalmente 1/1 ou 2/2 por invocador dourado, mais herança/suportes; não forma tripla na taverna.

**C86 — Peixinho**

Manter ficha 3/3 ou 6/6 por Baleia dourada, mais herança/suportes; não entra na loja.

**C87 — Soldado do Enxame**

Manter ficha 4/4 ou 8/8 por Rainha dourada, mais herança/suportes.

**C88 — Lobinho**

Manter ficha: Filhote cria 2/2 (4/4 dourado); Coiote cria 3/3 (6/6 dourado), antes da herança. O atributo do catálogo sozinho não descreve toda invocação.

**C89 — Lobo Espiritual**

Manter ficha 7/7 ou 14/14 com Provocar, mais herança/suportes.

**C90 — Pluma**

Manter ficha 3/2 ou 6/4, mais herança/suportes e interações de Abutre.

**C91 — Alevino**

Manter animal gerado na mão 2/2, tripla 4/4 e recompensa ao jogar. Sem habilidade de venda; não gera outro Alevino.

**C92 — Maré**

Proposta 2: remover teto cinco. Habilidade não pode ficar dourada, formar tripla, atacar ou ser vendida por ouro.


Revisão de integração 3.2.0: esta proposta continua pendente, sem aplicação. As mudanças de conta/opções não alteram os efeitos normais/dourados auditados; o catálogo foi comparado com o snapshot 3.1.0. A Capivara usa teto base + 5 nas configurações opcionais. Fontes originais da proposta permanecem preservadas por hash.
