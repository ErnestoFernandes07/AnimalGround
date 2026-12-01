# Revisão carta a carta — proposta v1

**30/11/2026 · jogo 2.5.0. Registro histórico da proposta. Aprovada pelo usuário e implementada na versão 2.7.0: 34 alterações, 56 mantidas e uma ficha nova. Veja o [antes/depois numerado](implementacao-v1.md) e a [comparação controlada](../reports/cartas-comparacao.md).**

Tipo: análise autoral de design registrada na versão 2.5.0. Fonte preservada: [motor 2.5.0](../../balance/baselines/2.5.0.cjs). Evidência usada nesta proposta: [fases históricas 2.5.0](../reports/historico/2.5.0/fases.json). [Dados estruturados desta proposta](cartas-v1.json). A revisão 2.6.0 manteve estas cartas e mudou os bots; sua [referência histórica](../reports/historico/2.6.0/README.md) não deve ser confundida com a evidência original da proposta. Numeração e valores propostos permanecem preservados.

Motor SHA-256: `38f6129ffff9edef08ae2dc7af734a5a12f1e6240bbafef8a1d15b7ad0845a31`. Agregado das fases SHA-256: `1a3ed41596f41985a3806b2b9e5987f65f13ba6d943a6280a28a62cd42685aa1`. IDs e numeração 1–91 são fixos nesta revisão; preservar os números quando o usuário comentar.

## Critérios e referências

No primeiro recrutamento existem três moedas, compra custa três, mão e campo começam vazios. Oito dos treze T1 têm Ao jogar que exige outro aliado, portanto não fazem efeito na primeira compra. Isso não implica que os oito sejam fracos: Pardal e Pica-Pau já têm corpos competitivos.

T1 deve oferecer tempo, economia ou preparação justificável. No meio, apoios precisam encontrar alvos e peças de transição. T6 deve fornecer crescimento coletivo, seleção de peças, preparo decisivo de combate ou converter um investimento anterior em resultado. Um carregador não precisa ser o próprio motor: Leoa, Lobo Ancestral e Leviatã podem escalar pelos apoios.

Felinos têm muito ataque e pouca vida transferível. Os gatilhos atuais de Mentora/Kraken/Pavão/Prismático podem melhorar a própria carta de rotação, depois vendida. Kraken T6 tem o mesmo +1/+1 para dois alvos que Mentora T4; Roc T6 oferece pouca função nova além da Águia T4. A revisão trata a função das cartas, não somente sua taxa observada.

Mecânicas genéricas adaptadas: desconto de evolução inspirado em [Deck Swabbie](https://hearthstone.blizzard.com/en-gb/battlegrounds/61055-deck-swabbie/); venda que gera uma ficha sem o mesmo efeito inspirada em [Sellemental](https://hearthstone.blizzard.com/en-us/news/24077473/29-2-patch-notes); renovação gratuita inspirada em [Refreshing Anomaly](https://hearthstone.blizzard.com/en-us/news/23523062). São referências de mecânicas, não afirmações sobre o meta ou disponibilidade atual. Nomes, números e encaixes propostos são do jogo local.

## Identidade proposta por família

| Família | Linha 1 / chave | Linha 2 / chave | Suporte econômico |
| --- | --- | --- | --- |
| Felinos | Ao jogar direcionado; Dente-de-Sabre seleciona apoio e aproveita buffs | Mortes; Leoa converte investimento permanente | Desconto/renovações neutras e descoberta do Dente |
| Canídeos | Crescimento posicional e seleção; Fenrir | Invocação; Lobo Ancestral | Lobo fornece T1; Fenrir escolhe peças T3–6 |
| Insetos | Enxame; Rainha + Escaravelho | Carapaça; Mariposa + Aranha | Vaga-lume |
| Aquáticos | Ciclagem e vida; Kraken | Mortes e dano em área; Leviatã | Venda do Cavalo-Marinho gera Alevino |
| Aves | Escudos e ataques; Roc | Retornos/menagerie; Garça + Abutre | Beija-Flor ajuda a procurar peças |
| Dragões | Fim do turno coletivo; Ancestral | Menagerie por jogadas; Prismático | Musgo renova; Esmeralda gera Dragões |
| Neutros | Economia e eco de fim do turno; Panda | Mortes mistas; Bisão/Tatu | Tartaruga, Raposa e Capivara acessíveis a todos |

As quatro cartas de eco continuam neutras e podem apoiar mais de uma linha. Não distribuo ouro igual para todas as famílias: geração, desconto, renovação, corpo e defesa são formas diferentes de pagar a transição.

## Referências numeradas

### Felinos

**1. Gatinho do Bosque — T1 · 2/2 — MUDAR**

Atual: Ao jogar: outro felino recebe +1 de ataque.

Proposta: **2/2**. Ao jogar: escolha um Felino para receber +1 de ataque. Pode escolher este animal.

Motivo: Hoje o primeiro Gatinho não tem alvo. Poder escolher a si mesmo dá uma abertura 3/2 e conserva sua função de buff barato no late.

**2. Gato do Deserto — T1 · 2/2 — MUDAR**

Atual: Ao jogar: um aliado de outra família recebe +1/+1.

Proposta: **2/3**. Ao jogar: escolha um aliado de outra família para receber +1/+1.

Motivo: O efeito continua exigindo outra família, mas o corpo 2/3 compensa a primeira compra. É a ponte dos Felinos para grupos mistos, com escolha do alvo.

**3. Lince das Neves — T2 · 3/3 — MUDAR**

Atual: Ao jogar: escolha outro felino para receber +2/+1.

Proposta: **2/3**. Ao jogar: escolha outro Felino para receber +2/+2.

Motivo: Trocar um ponto de corpo por um ponto de vida transferível mantém o orçamento total de atributos. A classe concentra seus buffs próprios em ataque e precisa sustentar os carregadores.

**4. Jaguatirica dos Ecos — T2 · 2/3 — MUDAR**

Atual: Último suspiro: um aliado de outra família recebe +2/+2 neste combate.

Proposta: **2/3**. Último suspiro: o primeiro aliado sobrevivente à sua direita recebe +2/+2 neste combate.

Motivo: Hoje exige outra família e escolhe aleatoriamente. O posicionamento passa a apoiar tanto a Leoa quanto uma composição mista; não salva aliados que morreram simultaneamente.

**5. Pantera da Sombra — T3 · 4/4 — MUDAR**

Atual: Ao jogar: escolha outro aliado para receber +3 de ataque.

Proposta: **3/3**. Ao jogar: escolha outro aliado para receber +3/+2.

Motivo: Hoje 4/4 transfere só ataque. O novo corpo menor paga os dois pontos extras de vida do buff, preservando a soma total e melhorando o alvo escolhido.

**6. Guepardo Veloz — T3 · 4/4 — MANTER**

Atual: Ataque duplo.

Proposta: conservar atributos e habilidade.

Motivo: Ataque duplo 4/4 é um bom receptor de buffs de recrutamento e dos suspiros. Precisa dos apoios de vida propostos; não precisa ganhar também crescimento próprio.

**7. Tigre da Aurora — T4 · 5/5 — MUDAR**

Atual: Ao jogar: outros felinos recebem +2 de ataque.

Proposta: **4/4**. Ao jogar: seus outros Felinos recebem +2/+1.

Motivo: O buff atual só de ataque reforça uma abundância da família. Um ponto de vida coletiva melhora a sustentação; reduzir o corpo de 5/5 paga parte da ampliação.

**8. Suçuarana Mentora — T4 · 3/5 — MUDAR**

Atual: Sempre que jogar um felino, dois outros felinos recebem +1/+1.

Proposta: **3/5**. Depois que você jogar um Felino, dê +1/+1 aos dois outros Felinos com menor vida que já estavam no campo.

Motivo: Hoje pode melhorar a carta recém-jogada que será vendida. Excluir essa carta e priorizar menor vida torna o crescimento útil e previsível, sem aumentar os números.

**9. Leão da Savana — T5 · 5/6 — MUDAR**

Atual: Último suspiro: seus felinos recebem +2/+2 neste combate.

Proposta: **3/6**. Último suspiro: seus Felinos recebem +3/+3 neste combate.

Motivo: O +2/+2 atual é pequeno para T5 e inferior em vida ao Polvo T4. Retirar ataque do corpo e ampliar o rugido fortalece a rota de mortes.

**10. Onça dos Espíritos — T5 · 4/6 — MUDAR**

Atual: Último suspiro: dois aliados de famílias diferentes recebem +3/+3 neste combate.

Proposta: **3/5**. Último suspiro: dois aliados de famílias diferentes recebem +4/+4 neste combate.

Motivo: Mantém a ponte para menagerie. Menos corpo próprio e mais valor transferido aos sobreviventes, sem espalhar o buff por todas as famílias.

**11. Dente-de-Sabre — T6 · 7/7 — MUDAR**

Atual: Escudo. Varredura.

Proposta: **5/6**. Escudo. Varredura. Ao jogar: descubra um Felino de nível três a cinco.

Motivo: Hoje é frequentemente uma peça avulsa. A descoberta ajuda a encontrar Mentora, Tigre ou Leão para começar a transição; reduzir 7/7 para 5/6 cobra esse recurso. Não descobre outro Dente-de-Sabre.

**12. Leoa Matriarca — T6 · 3/5 — MANTER**

Atual: Quando outro aliado morre, três outros felinos recebem um sexto do ataque e da vida de recrutamento desta Leoa, arredondado para cima.

Proposta: conservar atributos e habilidade.

Motivo: Seu crescimento vem dos buffs permanentes recebidos: cada morte redistribui um sexto do seu ataque/vida a três Felinos. Com Lince/Pantera/Tigre dando vida, passa a ter alimentação coerente; manter 3/5 e a fração antes de testar novos aumentos.

### Canídeos

**13. Cão de Guarda — T1 · 2/3 — MUDAR**

Atual: Um companheiro leal. Fica mais forte com a matilha.

Proposta: **3/3**. Sem habilidade própria.

Motivo: É a referência de tempo: bom primeiro corpo, pouco valor econômico e sem motor de late. O 2/3 atual oferece pouca compensação por não ter efeito.

**14. Filhote da Matilha — T1 · 1/2 — MANTER**

Atual: Último suspiro: invoca um Lobinho 2/2.

Proposta: conservar atributos e habilidade.

Motivo: O suspiro funciona mesmo sozinho e fornece dois corpos sucessivos. Já mostrou bom early; conservar 1/2 e Lobinho 2/2, sem acrescentar renda.

**15. Lobo Cinzento — T2 · 2/3 — MUDAR**

Atual: Fim do turno: receba 1 canídeo aleatório de até nível dois na próxima taverna.

Proposta: **2/3**. Fim do turno: receba um Canídeo aleatório de nível um na próxima taverna.

Motivo: Produção recorrente já é forte em T2. Limitar os presentes a T1 mantém ciclagem e ouro, deixando geração de peças melhores para Fenrir.

**16. Chacal do Ocaso — T2 · 2/3 — MANTER**

Atual: Último suspiro: seus canídeos recebem +2 de ataque neste combate.

Proposta: conservar atributos e habilidade.

Motivo: 2/3 e suspiro de +2 ataque à matilha criam um apoio barato de mortes. No T2 é razoável precisar de outro aliado; colocá-lo cedo na fila ajuda o restante do grupo.

**17. Husky das Montanhas — T3 · 3/4 — MUDAR**

Atual: Ao jogar: dois outros canídeos recebem +1/+1.

Proposta: **3/4**. Ao jogar: seus até dois vizinhos Canídeos recebem +1/+1.

Motivo: A posição permite alimentar Raposa Ártica e Lobo Ancestral em vez de desperdiçar buffs aleatórios. Mantém números e oferece uma decisão simples de encaixe.

**18. Dingo Protetor — T3 · 2/3 — MANTER**

Atual: Seus canídeos invocados recebem +4/+4 neste combate.

Proposta: conservar atributos e habilidade.

Motivo: O +4/+4 nas invocações é a peça intermediária que conecta Filhote/Coiote ao Lobo Ancestral. Corpo 2/3 cobra sua presença; depende de invocadores reais e de sobreviver até a invocação.

**19. Lobo Alfa — T4 · 2/4 — MANTER**

Atual: Fim do turno: seus vizinhos canídeos recebem +2/+2.

Proposta: conservar atributos e habilidade.

Motivo: O +2/+2 permanente dos vizinhos sustenta a rota de crescimento e exige posição. Corpo 2/4 e apenas dois alvos são custos claros; não ampliaria para toda a matilha.

**20. Coiote dos Ecos — T4 · 3/5 — MANTER**

Atual: Último suspiro: invoca dois Lobinhos 3/3.

Proposta: conservar atributos e habilidade.

Motivo: Dois Lobinhos 3/3 estabelecem a rota de invocação antes do T6. Recebem Dingo e herança dos buffs; aumentar a quantidade agravaria o problema de espaço.

**21. Cérbero Selvagem — T5 · 5/6 — MANTER**

Atual: Início do combate: seus vizinhos canídeos recebem +4/+4.

Proposta: conservar atributos e habilidade.

Motivo: O início de combate com +4/+4 nos vizinhos funciona imediatamente e combina com Cervo. É preparação temporária, não substitui Lobo Alfa nem aumenta a herança permanente dos Lobos.

**22. Raposa Ártica — T5 · 4/6 — MANTER**

Atual: Quando outro canídeo morre, outros canídeos recebem um quarto do ataque e da vida de recrutamento desta Raposa, arredondado para cima.

Proposta: conservar atributos e habilidade.

Motivo: Converte investimento permanente em buffs a cada morte de Canídeo. A fração de um quarto e o corpo 4/6 já definem um motor; melhorias recebidas durante o combate não devem alimentar uma recursão.

**23. Fenrir da Lua — T6 · 4/6 — MUDAR**

Atual: Fim do turno: prepare 1 descoberta de canídeo de até o nível da sua taverna. Escolha entre três na próxima taverna.

Proposta: **3/5**. Ao jogar: descubra um Canídeo de nível três a seis, exceto Fenrir. Fim do turno: prepare a mesma descoberta para a próxima taverna.

Motivo: Hoje só paga valor depois de esperar e pode oferecer peças baixas. Uma escolha imediata viabiliza transição, outra sustenta a rota; corpo 3/5 paga a seleção.

**24. Lobo Ancestral — T6 · 5/7 — MANTER**

Atual: Último suspiro: invoca dois Lobos Espirituais 7/7 com Provocar.

Proposta: conservar atributos e habilidade.

Motivo: Já entrega dois 7/7 com Provocar, herda buffs e aproveita Dingo. É uma chave de invocação mesmo sem crescer sozinho; manter 5/7 e valorizar espaço livre e proteção do Tatu.

### Insetos

**25. Formiga Operária — T1 · 1/2 — MANTER**

Atual: Último suspiro: invoca uma Larva 1/1.

Proposta: conservar atributos e habilidade.

Motivo: Seu suspiro é útil na primeira compra e cresce com herança e auras de invocação. A larva agora é exclusiva da própria habilidade; conservar 1/2 mais uma Larva 1/1 para medir o início sem bônus automático.

**26. Cupim Construtor — T1 · 1/2 — MUDAR**

Atual: Ao jogar: outro inseto recebe +1/+2.

Proposta: **1/2**. Ao jogar: escolha um Inseto para receber +1/+1. Pode escolher este animal.

Motivo: O efeito atual de +1/+2 some no primeiro campo. Autoalvo cria uma abertura 2/3; retirar um ponto do buff evita melhorar ainda mais a herança dos insetos no late.

**27. Abelha Sentinela — T2 · 2/3 — MANTER**

Atual: Último suspiro: invoca duas Larvas 1/1.

Proposta: conservar atributos e habilidade.

Motivo: Duas Larvas são uma ponte clara para o enxame e seus suportes. Seu limite é espaço no campo, não falta de mais corpos no texto.

**28. Libélula das Pontes — T2 · 2/2 — MANTER**

Atual: Ao jogar: dois outros insetos recebem +1/+1.

Proposta: conservar atributos e habilidade.

Motivo: T2 já pode encontrar dois aliados; +1/+1 a dois Insetos permite preparar invocadores. Corpo 2/2 é o pagamento e não justifica um buff adicional antes de revisar as auras.

**29. Besouro de Âmbar — T3 · 2/5 — MANTER**

Atual: Escudo: ignora o primeiro dano recebido.

Proposta: conservar atributos e habilidade.

Motivo: 2/5 com Escudo é um suporte defensivo e receptor da Aranha. Não deve ganhar também Peçonha natural ou crescimento; isso apagaria a necessidade da combinação.

**30. Casulo Guardião — T3 · 1/5 — MANTER**

Atual: Provocar. Renascer.

Proposta: conservar atributos e habilidade.

Motivo: Provocar e Renascer com ataque baixo organizam as mortes e protegem suportes. Continua funcionando com auras de invocação, mas já perdeu a Larva automática; manter 1/5.

**31. Vaga-lume Solar — T4 · 2/4 — MANTER**

Atual: Fim do turno: receba 1 inseto aleatório de até nível três na próxima taverna.

Proposta: conservar atributos e habilidade.

Motivo: A geração de um Inseto até T3 financia a classe e busca cópias/apoios, mas demora uma rodada e ocupa espaço. Não precisa ganhar um buff de atributos junto.

**32. Escaravelho Nutriz — T4 · 2/4 — MANTER**

Atual: Seus insetos invocados recebem +7/+7 e Escudo neste combate.

Proposta: conservar atributos e habilidade.

Motivo: Manter +7/+7 e Escudo às invocações por enquanto. A remoção das Larvas automáticas já restringiu muito seus alvos: índice late 48,5% nos grupos que o usam. Ele deve continuar sendo uma chave do enxame com Formiga, Abelha e Rainha; não cortá-lo junto com a Mariposa.

**33. Louva-a-deus Jade — T5 · 3/4 — MANTER**

Atual: Peçonha: qualquer dano letaliza o alvo.

Proposta: conservar atributos e habilidade.

Motivo: Peçonha é uma resposta deliberada a unidades gigantes. Corpo 3/4, possibilidade de perder para escudos e necessidade de proteger a peça já criam contrajogo; não lhe dar Escudo próprio.

**34. Aranha Tecelã — T5 · 4/6 — MANTER**

Atual: Início do combate: o inseto à sua direita recebe Escudo e Peçonha.

Proposta: conservar atributos e habilidade.

Motivo: Escudo e Peçonha num único inseto à direita exigem posição e um alvo. Cervo não deve criar cargas adicionais dessas palavras-chave; reavaliar depois da Mariposa, sem cortar os dois apoios de uma vez.

**35. Rainha do Enxame — T6 · 5/7 — MANTER**

Atual: Último suspiro: invoca três Soldados 4/4.

Proposta: conservar atributos e habilidade.

Motivo: Três Soldados herdam os buffs permanentes da Rainha: ela já escala e viabiliza a rota de invocação. Sem Larvas automáticas, invocadores explícitos ficaram mais importantes; manter 5/7 e Soldados 4/4 nesta etapa.

**36. Mariposa de Jade — T6 · 2/4 — MUDAR**

Atual: Início do combate: outros insetos recebem +9/+9; aqueles com Escudo ou Peçonha também recebem Renascer.

Proposta: **2/4**. Início do combate: seus outros Insetos recebem +6/+6. Os que tiverem Escudo ou Peçonha também recebem Renascer.

Motivo: Mesmo sem bônus de família, formações com ela têm índice late de 81,6%; retirar seu efeito nos snapshots pareados reduz 57,3 pontos. Proponho testar primeiro +9/+9 para +6/+6, conservando o Renascer e o corpo 2/4. Não cortar simultaneamente as duas funções nem o Escaravelho; a chegada da classe ao late está mais difícil.

### Aquáticos

**37. Peixe-Palhaço — T1 · 1/3 — MUDAR**

Atual: Ao jogar: outro aquático recebe +1/+1.

Proposta: **1/3**. Ao jogar: escolha um Aquático para receber +1/+1. Pode escolher este animal.

Motivo: O primeiro Peixe passa a ser 2/4, uma abertura defensiva. Continua sendo um buff barato para ciclagem; o ponto de corpo acima de alguns T1 deve ser conferido contra a fragilidade do novo Cavalo-Marinho.

**38. Cavalo-Marinho — T1 · 2/2 — MUDAR**

Atual: Ao jogar: outro aquático recebe +1 de ataque.

Proposta: **2/1**. Ao vender: adicione um Alevino 2/2 sem habilidade à sua mão.

Motivo: Substitui um +1 ataque frequentemente morto por economia no estilo Sellemental. A venda ainda dá a moeda normal; o Alevino não gera outro ao ser vendido, impedindo uma cadeia infinita.

**39. Caranguejo de Coral — T2 · 2/5 — MANTER**

Atual: Provocar.

Proposta: conservar atributos e habilidade.

Motivo: 2/5 com Provocar faz o trabalho defensivo que a família de vida precisa. Bom alvo de melhorias; não precisa virar também gerador ou motor de crescimento.

**40. Água-Viva Luminosa — T2 · 2/3 — MANTER**

Atual: Último suspiro: causa 3 de dano a um inimigo aleatório.

Proposta: conservar atributos e habilidade.

Motivo: Três de dano no suspiro ajudam a remover escudos e unidades pequenas no começo/meio. O alvo aleatório é aceitável numa carta ofensiva barata; não toda habilidade precisa ser direcionável.

**41. Tubarão de Recife — T3 · 5/4 — MANTER**

Atual: Quando outro aliado morre em combate, recebe +2 de ataque.

Proposta: conservar atributos e habilidade.

Motivo: 5/4 ganha ataque nas mortes, enquanto Peixe, Polvo e a Orca proposta fornecem vida. Essa divisão de tarefas é coerente; evitar dar crescimento de vida próprio também.

**42. Arraia da Maré — T3 · 3/4 — MANTER**

Atual: Sempre que jogar outro aquático, recebe +1/+2.

Proposta: conservar atributos e habilidade.

Motivo: É o receptor que cresce ao ciclar Aquáticos: +1/+2 por jogada. A nova economia do Cavalo-Marinho aumenta suas oportunidades, então não aumentaria os números simultaneamente.

**43. Orca dos Mares — T4 · 6/7 — MUDAR**

Atual: Ao jogar: dois outros aquáticos recebem +2 de vida.

Proposta: **4/5**. Ao jogar: escolha outro Aquático para receber +6 de vida.

Motivo: Hoje carrega 6/7 no próprio corpo e distribui só quatro de vida. Transferir o poder para um alvo permite preparar Leviatã ou Tubarão; a soma corpo+buff cai de 17 para 15, compensando a precisão.

**44. Polvo dos Abismos — T4 · 3/6 — MANTER**

Atual: Último suspiro: seus aquáticos recebem +2/+3 neste combate.

Proposta: conservar atributos e habilidade.

Motivo: O +2/+3 temporário aos Aquáticos sustenta os sobreviventes e a linha de mortes. Diferencia-se da Orca permanente; não deve aumentar o dano calculado pela vida de recrutamento do Leviatã.

**45. Baleia Estelar — T5 · 5/11 — MANTER**

Atual: Último suspiro: invoca dois Peixinhos 3/3.

Proposta: conservar atributos e habilidade.

Motivo: Manter 5/11 e dois Peixinhos 3/3. Já perdeu a vida automática de família; o índice late de 52,8% não sustenta outro corte neste momento. É uma peça de tempo e mortes que precisa de apoios para escalar.

**46. Moreia das Profundezas — T5 · 4/6 — MANTER**

Atual: Quando outro aliado morre, causa 2 de dano a um inimigo aleatório.

Proposta: conservar atributos e habilidade.

Motivo: Dois de dano por morte aliada valorizam invocações e ajudam contra enxames/escudos. Manter 4/6 e dano baixo por evento; aumentar muito essa reação pode iniciar limpezas em cadeia.

**47. Leviatã Abissal — T6 · 4/7 — MUDAR**

Atual: Provocar. Último suspiro: causa a todos os inimigos dano igual a um quarto da sua vida de recrutamento, arredondado para cima.

Proposta: **3/9**. Provocar. Último suspiro: causa a todos os inimigos dano igual a um quarto da sua vida de recrutamento, arredondado para cima.

Motivo: Redistribuir 4/7 para 3/9 dá três de dano base em vez de dois e reduz ataque. É um investimento de vida permanente alimentado por Orca/Kraken; buffs temporários, como os do Polvo, continuam fora do cálculo.

**48. Kraken das Marés — T6 · 4/6 — MUDAR**

Atual: Sempre que jogar um aquático, dois outros aquáticos recebem +1/+1.

Proposta: **3/5**. Depois que você jogar um Aquático, seus Aquáticos que já estavam no campo recebem +1/+1.

Motivo: O T6 atual melhora só dois aliados, como a Mentora T4. Escalar o grupo anterior inteiro cria uma chave de classe; corpo 3/5 paga a ampliação e evita gastar o buff na carta de rotação.

### Aves

**49. Pardal Mensageiro — T1 · 2/3 — MANTER**

Atual: Ao jogar: outro aliado recebe +1 de vida.

Proposta: conservar atributos e habilidade.

Motivo: Embora o Ao jogar não encontre alvo sozinho, 2/3 já é um corpo inicial competitivo e o +1 de vida genérico continua útil depois. Não fortalecer todos os T1 que têm um efeito condicional.

**50. Pica-Pau Ritmista — T1 · 3/2 — MANTER**

Atual: Ao jogar: outro aliado recebe +1 de ataque.

Proposta: conservar atributos e habilidade.

Motivo: 3/2 oferece ataque de tempo na primeira compra; +1 ataque a outro aliado é utilidade posterior. Dar economia além desse corpo forte deixaria aves com uma abertura excessivamente eficiente.

**51. Coruja Sábia — T2 · 3/4 — MANTER**

Atual: Ao jogar: um aliado de cada outra família recebe +1 de vida.

Proposta: conservar atributos e habilidade.

Motivo: 3/4 e +1 vida por outra família são uma entrada flexível de menagerie em T2. A limitação por corpos distintos evita multiplicar sete vezes um Ornitorrinco; conservar.

**52. Beija-Flor Viajante — T2 · 2/3 — MUDAR**

Atual: Ao jogar: um aliado de cada outra família recebe +1 de ataque.

Proposta: **2/3**. Ao jogar: receba uma renovação gratuita. Se houver pelo menos três famílias no seu campo, um aliado de cada outra família recebe +1 de ataque.

Motivo: Hoje é quase a cópia ofensiva da Coruja. A renovação ajuda a procurar peças de diversidade; o antigo buff passa a exigir o grupo misto, pagando a utilidade econômica.

**53. Pelicano Pescador — T3 · 3/4 — MUDAR**

Atual: Ao jogar: dois aquáticos recebem +1/+1.

Proposta: **3/4**. Ao jogar: escolha outro aliado para receber +2 de vida. Se ele for Aquático, também recebe +2 de ataque.

Motivo: Hoje uma Ave só ajuda dois Aquáticos. Um alvo útil em qualquer grupo dá sentido à carta na família de origem e mantém a recompensa extra para a ponte com Aquáticos.

**54. Flamingo das Lagoas — T3 · 2/4 — MANTER**

Atual: Último suspiro: invoca duas Plumas 3/2.

Proposta: conservar atributos e habilidade.

Motivo: As duas Plumas alimentam Abutre e a rota de retornos. Corpo 2/4 e limite de espaço já restringem o efeito; não precisa ganhar renda adicional.

**55. Águia Real — T4 · 5/5 — MANTER**

Atual: Ataque duplo: ataca duas vezes em sua vez.

Proposta: conservar atributos e habilidade.

Motivo: Ataque duplo 5/5 é a peça de dano intermediária que recebe buffs do Pavão. Não recebe mais Escudo automático; o Roc proposto pode protegê-la. Funciona como receptor, sem precisar também de crescimento próprio.

**56. Pavão Inspirador — T4 · 2/3 — MUDAR**

Atual: Sempre que jogar outra ave, um aliado com Escudo ou Ataque duplo recebe +2/+2.

Proposta: **2/3**. Depois que você jogar outra Ave, o aliado com menor vida que já estava no campo e tem Escudo ou Ataque duplo recebe +2/+2.

Motivo: Mantém o valor do buff, mas o direciona a um receptor vulnerável e exclui a carta de rotação. Também prepara os alvos do novo Roc em grupos de aves ou mistos.

**57. Fênix do Alvorecer — T5 · 6/5 — MANTER**

Atual: Renascer: retorna uma vez com 1 de vida.

Proposta: conservar atributos e habilidade.

Motivo: Renascer reutiliza o ataque 6 e, com Abutre, retorna mais forte. Ela é uma peça de retorno, não deve ter crescimento próprio obrigatório; a combinação dá sentido ao T5.

**58. Abutre do Retorno — T5 · 3/4 — MANTER**

Atual: Quando outro aliado é invocado ou renasce, ele e este recebem +6/+4 neste combate.

Proposta: conservar atributos e habilidade.

Motivo: O +6/+4 a si e ao invocado/renascido já sustenta a rota de retornos. Corpo 3/4 é vulnerável e a formação precisa gerar eventos; não aumentar esse motor enquanto se revisam os concorrentes.

**59. Roc Celestial — T6 · 7/7 — MUDAR**

Atual: Escudo. Ataque duplo.

Proposta: **4/6**. Ataque duplo. Início do combate: as duas primeiras outras Aves, da esquerda para a direita, recebem Escudo, +3/+3 e Ataque duplo neste combate.

Motivo: O 7/7 atual se parece com uma Águia maior. Sem proteção automática de família, proponho que esta carta seja a fonte explícita: prepara dois atacantes para um pivô de Aves. Perde Escudo próprio e quatro pontos de corpo; Cervo repete os atributos dos mesmos alvos, sem criar cargas de Escudo.

**60. Garça dos Ciclos — T6 · 4/6 — MANTER**

Atual: Início do combate: dois aliados de outras famílias diferentes recebem Renascer e +5/+5.

Proposta: conservar atributos e habilidade.

Motivo: Dois aliados de outras famílias recebem +5/+5 e Renascer: já é uma chave real de menagerie e retorno. Manter 4/6, exigência de famílias distintas e limite de alvos; alto efeito isolado não implica nerf numa linha ainda mediana.

### Dragões

**61. Dragonete de Brasa — T1 · 1/3 — MANTER**

Atual: Fim do turno: recebe +1 de ataque.

Proposta: conservar atributos e habilidade.

Motivo: O primeiro fim do turno já o transforma de 1/3 em 2/3. Cresce sem depender de outro animal, mas só em ataque; ótima referência de T1 com identidade de classe.

**62. Dragão de Musgo — T1 · 2/2 — MUDAR**

Atual: Ao jogar: outro dragão recebe +1 de vida.

Proposta: **1/3**. Ao jogar: receba uma renovação gratuita.

Motivo: O +1 de vida em outro Dragão é perdido na primeira compra. Uma renovação funciona mesmo com zero ouro e ajuda a preparar a loja seguinte; corpo 1/3 paga a economia.

**63. Dragão de Cobre — T2 · 3/4 — MUDAR**

Atual: Ao jogar: outro dragão recebe +3 de ataque.

Proposta: **3/3**. Ao jogar: escolha outro Dragão para receber +2/+2.

Motivo: Hoje 3/4 transfere só +3 ataque. Corpo menor e buff de ataque/vida mantêm dez pontos no total e dão sustentação a receptores da classe.

**64. Dragão de Areia — T2 · 2/3 — MUDAR**

Atual: Último suspiro: causa 2 de dano a um inimigo aleatório.

Proposta: **2/3**. Último suspiro: causa 2 de dano ao inimigo sobrevivente com menor vida. Empates usam a ordem do campo.

Motivo: Hoje perde a comparação com Água-Viva, que dá três de dano. A precisão de finalização justifica o dano menor e reduz RNG, sem criar outra Varredura.

**65. Dragão de Ametista — T3 · 4/5 — MANTER**

Atual: Escudo.

Proposta: conservar atributos e habilidade.

Motivo: 4/5 com Escudo é um receptor de buffs que já tem utilidade imediata. Não precisa de cristais, crescimento automático ou outra palavra-chave; a habilidade defensiva é sua função.

**66. Dragão de Névoa — T3 · 3/4 — MANTER**

Atual: Ao jogar: escolha um aliado de outra família para receber +2/+2.

Proposta: conservar atributos e habilidade.

Motivo: O +2/+2 direcionado a outra família é uma ponte clara para menagerie e para os gatilhos de jogar cartas. Manter 3/4 e a restrição: não duplicar Cobre como buff tribal.

**67. Dragão de Coral — T4 · 3/5 — MUDAR**

Atual: Escudo. Fim do turno: recebe +1/+1 por outro dragão ou aquático aliado, até três aliados.

Proposta: **3/5**. Escudo. Fim do turno: recebe +1/+1 por outro Dragão aliado, até dois.

Motivo: Hoje cresce com Dragões ou Aquáticos até três e funciona bem como gigante avulso. Restringir a Dragões e reduzir o teto preserva o carregador tribal, sem retirar Escudo de imediato.

**68. Dragão da Tempestade — T4 · 3/5 — MANTER**

Atual: Sempre que jogar um animal de outra família, recebe +2/+2.

Proposta: conservar atributos e habilidade.

Motivo: Seu +2/+2 exige jogar outra família e consumir recursos, diferentemente do crescimento passivo de Coral. Mantém um receptor claro de menagerie; tamanho grande por investimento não é motivo suficiente para nerfar.

**69. Dragão de Esmeralda — T5 · 3/5 — MANTER**

Atual: Fim do turno: receba 1 dragão aleatório de até o nível da sua taverna na próxima rodada.

Proposta: conservar atributos e habilidade.

Motivo: Gera um Dragão até o nível atual, mas só na próxima rodada e sem escolha. Isso sustenta ciclagem/triplas e custa um corpo 3/5; não juntaria buff de grupo e geração na mesma carta.

**70. Dragão de Rubi — T5 · 4/6 — MUDAR**

Atual: Início do combate: causa 1 de dano a todos os inimigos por família diferente no grupo, até cinco famílias.

Proposta: **2/5**. Início do combate: causa 1 de dano a todos os inimigos por família diferente no grupo, até cinco famílias.

Motivo: O efeito já mostrou contribuição alta e oferece a identidade de dano inicial. Reduzir 4/6 para 2/5 cobra esse poder no corpo, mantendo a recompensa por diversidade para testar primeiro.

**71. Dragão Ancestral — T6 · 6/8 — MUDAR**

Atual: Ao jogar: outros dragões recebem +2/+2. Fim do turno: recebe +2/+2.

Proposta: **3/6**. Ao jogar: seus outros Dragões recebem +2/+2. Fim do turno: seus outros Dragões recebem +1/+1.

Motivo: Hoje o fim do turno aumenta só o próprio Ancestral. Passa a ser motor coletivo de uma composição de Dragões, com corpo menor e sem crescimento próprio automático.

**72. Dragão Prismático — T6 · 5/7 — MUDAR**

Atual: Sempre que jogar um animal de outra família, dois aliados de famílias diferentes recebem +1/+1.

Proposta: **3/5**. Depois que você jogar um animal de outra família, dê +1/+1 a um aliado que já estava no campo de cada família diferente, até cinco aliados.

Motivo: Hoje o T6 distribui o mesmo total que a Tempestade T4 recebe sozinha. Recompensar diversidade real faz dele a chave da linha mista; excluir a carta recém-jogada evita desperdício.

### Neutros

**73. Tartaruga Anciã — T1 · 1/4 — MUDAR**

Atual: Provocar. Protege os aliados.

Proposta: **1/3**. Provocar. Ao jogar: reduza em 1 o custo da evolução atual da sua taverna, até o mínimo de zero.

Motivo: Adapta o desconto do Deck Swabbie para uma carta neutra acessível a todas as classes. Corpo menor paga a aceleração; o desconto não vira ouro nem passa à evolução seguinte.

**74. Raposa Mercadora — T2 · 3/3 — MANTER**

Atual: Ao vender: recebe 2 moedas extras.

Proposta: conservar atributos e habilidade.

Motivo: Venda por três moedas no total torna a compra/ciclagem gratuita, fora o custo de procurar outra. É economia universal já existente; manter 3/3 e não adicionar mais renda ao efeito.

**75. Ornitorrinco Curioso — T2 · 1/1 — MANTER**

Atual: Todas as famílias. Conta como uma criatura para diversidade.

Proposta: conservar atributos e habilidade.

Motivo: Todas as famílias já ativam muitas combinações com um único slot. Corpo 1/1 paga a flexibilidade; não aumentar atributos por parecer pequeno, nem contar o mesmo corpo como sete famílias na diversidade.

**76. Capivara Amigável — T3 · 2/3 — MANTER**

Atual: Fim do turno: aumente seu limite de ouro em 1, até quinze. O ouro adicional é reposto nas próximas rodadas.

Proposta: conservar atributos e habilidade.

Motivo: O limite de ouro até quinze serve à transição mesmo quando a carta sai do campo final. Manter 2/3 e deixar a venda após completar a função ser uma decisão correta; a frequência por turno captura seu uso melhor que apenas o board campeão.

**77. Javali dos Encontros — T3 · 3/4 — MANTER**

Atual: Quando outro aliado morre, um aliado de outra família recebe +2/+1 neste combate.

Proposta: conservar atributos e habilidade.

Motivo: A reação de +2/+1 a outra família é o apoio intermediário de menagerie/mortes. Manter 3/4 e o ganho temporário; transformar tudo em permanente favoreceria acumulação excessiva.

**78. Elefante Guardião — T4 · 3/7 — MANTER**

Atual: Provocar. Ao jogar: escolha outro aliado para receber Provocar e +2 de vida.

Proposta: conservar atributos e habilidade.

Motivo: Provocar concedido a um alvo e +2 vida viabilizam proteger suportes ou provocar um suspiro. A carta já resolve uma necessidade transversal; manter 3/7 e o alvo escolhido.

**79. Quimera dos Reinos — T4 · 3/3 — MUDAR**

Atual: Todas as famílias. Conta como uma criatura para diversidade.

Proposta: **3/4**. Todas as famílias. Provocar. Conta como uma criatura para diversidade.

Motivo: Hoje é basicamente um Ornitorrinco maior, dois tiers acima. Provocar cria a função de tanque universal; ainda tem corpo pequeno em comparação com tanques comuns.

**80. Panda dos Ecos — T5 · 2/4 — MANTER**

Atual: Seus efeitos de fim do turno ativam duas vezes. Apenas o maior multiplicador se aplica.

Proposta: conservar atributos e habilidade.

Motivo: Dobrar fim do turno já é uma habilidade de composição. Manter T5 2/4, máximo multiplicador sem acumular cópias; equilibrar seus parceiros em vez de acrescentar atributos ao multiplicador.

**81. Cervo da Alvorada — T5 · 2/5 — MANTER**

Atual: Seus efeitos de início do combate ativam duas vezes. Apenas o maior multiplicador se aplica.

Proposta: conservar atributos e habilidade.

Motivo: Dobrar início do combate já sustenta aberturas de várias famílias. Manter T5 2/5; repetição de uma palavra-chave não cria uma carga extra.

**82. Sagui dos Ecos — T5 · 2/4 — MANTER**

Atual: Seus efeitos Ao jogar ativam duas vezes. Apenas o maior multiplicador se aplica.

Proposta: conservar atributos e habilidade.

Motivo: Baixo desempenho observado não prova que o multiplicador é fraco: faltam bons alvos e execução de ciclagem. Manter T5 2/4 e melhorar o pacote de Ao jogar; ele não deve repetir também todo “Sempre que jogar”.

**83. Tatu Ancestral — T5 · 2/5 — MANTER**

Atual: Seus Últimos suspiros ativam duas vezes enquanto este aliado vive. Apenas o maior multiplicador se aplica.

Proposta: conservar atributos e habilidade.

Motivo: Dobrar suspiros é chave real, mas depende de sobreviver e de espaço para invocações. Manter T5 2/5; não repetir Renascer ou reações a mortes como se fossem suspiros próprios.

**84. Bisão das Alianças — T6 · 3/6 — MANTER**

Atual: Quando outro aliado morre, um aliado de cada outra família recebe +3/+4 neste combate.

Proposta: conservar atributos e habilidade.

Motivo: Manter 3/6 e +3/+4 a um aliado de cada outra família por morte. A contribuição da chave é alta, mas a linha de mortes mistas tem índice late de 49,2% após a remoção dos bônus automáticos. Uma chave forte pode ser necessária para sustentar uma composição; não a cortar apenas por seu ganho marginal.

### Fichas existentes

**85. Larva — T1 · 1/1 — MANTER**

Atual: Invocação.

Proposta: conservar atributos e habilidade.

Motivo: Manter base 1/1, gerada por Formiga ou Abelha e suas repetições. Douradas dessas cartas criam Larvas 2/2; herança e auras acrescentam seus próprios bônus. Não existe mais Larva automática por família.

**86. Peixinho — T1 · 3/3 — MANTER**

Atual: Invocação.

Proposta: conservar atributos e habilidade.

Motivo: Manter 3/3 para a invocação da Baleia. Não reutilizar este ID para o Alevino da venda: funções e atributos diferentes precisam permanecer claros.

**87. Soldado do Enxame — T1 · 4/4 — MANTER**

Atual: Invocação.

Proposta: conservar atributos e habilidade.

Motivo: Manter 4/4. A Rainha e seus buffs herdados já determinam a escala; aumentar a ficha junto com mudanças de aura confundiria a avaliação.

**88. Lobinho — T1 · 2/2 — MANTER**

Atual: Invocação.

Proposta: conservar atributos e habilidade.

Motivo: Manter base 2/2 do Filhote e a versão invocada 3/3 do Coiote. Ambos recebem os mesmos apoios, mas conservam o salto de tier dos invocadores.

**89. Lobo Espiritual — T1 · 7/7 — MANTER**

Atual: Invocação. Provocar.

Proposta: conservar atributos e habilidade.

Motivo: Manter 7/7 e Provocar. Fornece proteção/tempo à matilha e recebe a herança do Lobo Ancestral; não acrescentar Renascer natural.

**90. Pluma — T1 · 3/2 — MANTER**

Atual: Invocação.

Proposta: conservar atributos e habilidade.

Motivo: Manter 3/2. Seu valor é multiplicar eventos de invocação e receber Abutre, sem virar um atacante grande por atributos impressos.

### Nova ficha proposta

**91. Alevino — nova · 2/2 — ADICIONAR**

Atual: não existe no catálogo.

Proposta: **2/2**. Criatura gerada na mão. Sem habilidade. Não aparece na loja.

Motivo: Ficha distinta gerada ao vender Cavalo-Marinho. Pode ser jogada, vendida por uma moeda ou combinada; nunca gera outra ficha na venda.

## Regras de combinação desta proposta

- Todos os atributos descritos são ataque/vida da versão normal. Buffs de recrutamento são permanentes; início de combate, morte, invocação e Renascer continuam temporários. Manter tiers e os 84 recrutáveis; a proposta acrescentaria somente a ficha Alevino.
- Autoalvo só nas cartas que o declaram: Gatinho, Cupim e Peixe. Demais escolhas respeitam “outro”. Nos gatilhos de ciclagem, “já estavam no campo” exclui o recém-jogado; Mentora também exclui a si mesma. Kraken e Prismático podem beneficiar o próprio corpo se ele já estava presente. Em empates de menor vida, usar a ordem esquerda→direita.
- Cada efeito de diversidade escolhe corpos distintos. Todos os gêneros não multiplica a mesma carta por sete nem ignora o limite de alvos.
- Sagui repete Ao jogar, incluindo descobertas/descontos/renovações que usem esse gatilho. Não repete reações “depois que você jogar”, nem Ao vender. Panda repete fim do turno; Cervo apenas início do combate. Tatu apenas suspiros próprios enquanto vivo, não Renascer ou reações a mortes.
- O desconto da Tartaruga acumula somente na evolução atual, com custo mínimo zero. Evoluir descarta qualquer excesso; não devolve ouro e não reduz a evolução seguinte. No T6, o desconto não tem utilidade, uma obsolescência aceitável para uma peça de economia inicial.
- Renovação gratuita é um crédito que reduz o custo de uma renovação de um para zero; pode ser usado com zero ouro. Guarda créditos não usados para a rodada seguinte, não renova a loja automaticamente e não gera moedas. Musgo e Beija-Flor dão um crédito por ativação normal.
- Descoberta do Dente só oferece Felinos T3–5: não gera a si mesmo. Fenrir oferece Canídeos T3–6, exceto Fenrir, independentemente da taverna que o encontrou. Descobertas de Ao jogar resolvem antes de continuar o recrutamento; as de fim do turno chegam na próxima taverna. A família usa os critérios do motor; os curingas elegíveis continuam possíveis.
- O Cavalo-Marinho vendido dá a moeda normal e um Alevino 2/2 na mão. Vender também o Alevino devolve outra moeda: compra três, recupera duas, custo líquido um, sem renovações. Ele não devolve um Cavalo-Marinho nem outro Alevino. Venda da mão também aplica o efeito; sem espaço, a venda é permitida, mas a ficha excedente é perdida com aviso explícito. Alevinos de mesmo ID podem formar tripla pelas regras normais.
- Douradas: dobrar corpo e valores numéricos de buffs/danos/recursos; não dobrar tiers permitidos, frações, número de famílias, limites de alvo ou cargas de palavras-chave. Descobertas propostas de Dente/Fenrir e o Alevino de venda passam a duas cartas por ativação dourada; Alevinos gerados continuam 2/2, não dourados. Renovação passa a dois créditos e desconto a duas moedas. Os quatro multiplicadores dourados continuam três ativações, sem empilhar cópias. É necessário texto dourado explícito para condições/limites, não uma substituição indiscriminada de dígitos. Leoa, Raposa Ártica e Leviatã continuam calculando a partir dos atributos de recrutamento: não dobrar novamente o resultado da fórmula.
- Escaravelho fica com a regra atual: toda invocação de Inseto recebe +7/+7 e Escudo por fonte viva; dourado, +14/+14. Múltiplas fontes somam atributos, não cargas de Escudo. Sem Larvas de família, sua alimentação depende de invocadores explícitos.
- Mariposa: conservar a seleção atual, outros Insetos com Escudo ou Peçonha recebem Renascer. A proposta reduz apenas +9/+9 para +6/+6; dourada, +12/+12. Cervo repete atributos, sem criar múltiplas cargas de Renascer.
- Roc: escolher as duas primeiras outras Aves em ordem de campo, mesmo que já tenham Escudo ou Ataque duplo. O início concede a proteção antes do dano inicial; Cervo repete +3/+3 nos mesmos alvos. Dourado concede +6/+6, ainda a duas Aves. Não tem Escudo próprio. Nenhuma palavra-chave acumula cargas.
- Invocação continua respeitando sete espaços. Renascer ocorre antes dos suspiros no motor atual; Tatu pode repetir um efeito sem conseguir preencher novos espaços. Não converter invocações bloqueadas em atributos ou ouro nesta proposta.

## Prioridade e validação após discussão

Não aplicar tudo como um único pacote. Ordem sugerida: (1) T1 e ferramentas econômicas; (2) sustentação e direcionamento de Felinos/Aquáticos; (3) função dos T6; (4) teste isolado do valor de atributos da Mariposa. Escaravelho, Baleia e Bisão ficam preservados após considerar a remoção dos bônus automáticos. Reexecutar amostras controladas entre lotes e também usar sementes novas. Corpo mais baixo não compensa automaticamente uma habilidade sem limite.

Verificar isoladamente: primeira compra e curva de evolução; vendas sem lucro infinito; interação dos créditos com ouro zero; autoalvos; desperdício de buff na carta vendida; limites de mão/campo; douradas/elos de eco; múltiplas cópias e Renascer; investimento permanente contra bônus temporários; diferenças por fase, recursos, utilização das chaves, pivôs e matchups. Comparar também política adaptativa, mantendo separada a referência dos bots fixos.

A referência sem bônus automáticos não mede as habilidades propostas. Os 1.400 lobbies indicam onde investigar; não validam os números novos. Não retreinar redes nem atualizar estatísticas publicadas como se essas mudanças já estivessem no motor. Para responder, o usuário pode citar números (por exemplo: “11 manter como está; 38 aprovado; 59 diminuir o bônus”).
