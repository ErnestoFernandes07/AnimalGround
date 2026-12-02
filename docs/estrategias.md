# Estratégias de fim de jogo

**Atual 3.4.0:** Marés em volume: Camarão + Arraia + Kraken; melhoria antecipada com Polvo T3/Orca e geração constante com Moreia. Concentração: Baleia conserva herança; Leviatã exige Marés usadas nele, não vida recebida de outras fontes. Invocações fracas são básicas e dependem de suportes explícitos. [Mudanças](propostas/aquaticos-3.4.0.md) · [estatísticas](reports/aquaticos-3.4.0.md).

**Histórico da revisão 3.3.0:** Camarão antecipa a geração contínua de Marés. Polvo/Orca podem crescer além de cinco; Caranguejo dourado é um possível receptor. Aranha dourada deve ficar entre dois Insetos; Jaguatirica dourada entre sobreviventes úteis. Leoa/Raposa/Leviatã dourados valorizam atributos permanentes. São possibilidades, não paridade medida: [coorte 3.3](reports/douradas-mares-3.3.0.md), Aquáticos 0/22 campeões por formação final.

**Cartas 3.1.0 e busca adaptada:** as listas abaixo descrevem combinações possíveis, mas já não forçam as compras do computador. Os bots avaliam a mesa inteira, investigam substituições e duas compras consecutivas, simulam combates, decidem evolução/congelamento e podem mudar de composição. Consulte [como a busca funciona](bots.md) e [a comparação com os bots antigos](reports/bots.md).

Estas listas também orientam o prior inicial do [laboratório de aprendizado](../aprendizado/README.md). Os quatro aprendizes ajustam decisões por PPO; os quatro adversários mantêm a política tradicional. A referência publicada ainda usa o motor 2.4.3, com bônus automáticos; resultados dessa disputa histórica ficam no [relatório próprio](../aprendizado/resultados/index.html) e não alteram as recomendações ou demonstram equilíbrio humano.

Desde a versão 2.5.0, as famílias não dão bônus por quantidade. As combinações abaixo dependem exclusivamente das habilidades das cartas.

Cada família tem pelo menos duas linhas possíveis; a classificação estatística detalha 19 composições e um estado “Em formação”. São pontos de partida para escolher cartas oferecidas pela loja, não receitas obrigatórias. *Menagerie* significa combinar famílias diferentes para aproveitar efeitos de diversidade. Os núcleos completos e as cartas de rotação aparecem no dicionário do jogo e em `STRATEGIES`, no motor.

No padrão de sete vagas, uma composição pode guardar seis peças e usar a sétima vaga para jogar e vender apoios. Com a mesa cheia, venda antes de jogar outro animal. Marés podem ser usadas sem abrir espaço no campo. Comprar custa três ouros, vender devolve um e renovar custa um; três ciclos com uma renovação cada gastam nove ouros líquidos. Na partida, encontrar as cartas certas pode custar mais renovações.

| Família | Linha | Peças e funcionamento |
| --- | --- | --- |
| Felinos | Caçada coordenada | Suçuarana fortalece o grupo ao jogar felinos; Sagui repete entradas de Lince e Tigre. Lince e Pantera direcionam os buffs; Dente-de-Sabre é a única Varredura, enquanto Guepardo ataca duas vezes. Leoa valoriza as melhorias de recrutamento. |
| Felinos | Legado dos espíritos | Leão e Onça distribuem atributos ao morrer; Tatu repete seus efeitos. Leoa converte suas melhorias permanentes em buffs durante as mortes. Onça também ajuda formações mistas. |
| Canídeos | Matilha crescente | Lobo Alfa fortalece os vizinhos canídeos e Panda repete esse fim de turno. Cérbero fortalece vizinhos no início e Cervo repete o efeito. Fenrir fornece descobertas; Lobo Ancestral mantém presença com invocações. |
| Canídeos | Matilha ancestral | Dingo melhora as invocações de Coiote e Lobo Ancestral; Raposa Ártica fortalece a matilha quando outro canídeo morre. Tatu repete os suspiros, com Fenrir fornecendo descobertas de canídeos. |
| Insetos | Enxame nutrido | Rainha cria Soldados que herdam seus buffs permanentes; Escaravelho concede atributos e Escudo. Tatu repete a Rainha. Cupim dá atributos e Libélula descobre outro Inseto até o teto econômico da taverna; Vaga-lume fornece insetos para jogar, combinar ou vender. |
| Insetos | Carapaça venenosa | Aranha concede Escudo e Peçonha ao inseto imediatamente à direita; Mariposa melhora os demais e dá Renascer aos que têm Escudo ou Peçonha. Besouro, Casulo e Louva-a-deus completam a defesa. Cervo repete a preparação; palavras-chave não acumulam cargas. |
| Aquáticos | Marés de crescimento | Peixe/Moreia geram Marés, Orca e Polvo melhoram seu poder. Kraken amplia as primeiras três usadas em Aquáticos; Arraia, Tubarão e Caranguejo são receptores. As melhorias podem apoiar outras famílias. |
| Aquáticos | Profundezas explosivas | Use Marés em Baleia, cujas invocações herdam bônus permanentes uma vez, e Leviatã, que causa 3 + 2 de dano em área por Maré usada nele (dourado: 6 + 4). Água-Viva prepara Marés futuras; Tatu repete os suspiros. |
| Aves | Bando de assalto | Águia cresce com até três outras Aves jogadas por turno; Pavão melhora outra Ave de menor vida. Roc fornece um pivô por descoberta e prepara duas Aves com Escudo e Ataque duplo. Fênix concede Renascer; Coruja, Pardal e Pelicano alimentam os ciclos. |
| Aves | Ciclo das plumas | Fênix dá Renascer a outra Ave; Flamingo invoca duas Plumas. Abutre melhora cada retorno/invocação e Tatu repete suspiros. Garça continua sendo um motor separado de menagerie, com beneficiários de outras famílias. |
| Dragões | Ninhada ancestral | Esmeralda gera dragões; Ancestral melhora os outros Dragões ao jogar e no fim do turno; Coral cresce por outros Dragões, até dois. Panda repete o fim do turno. Rubi pressiona no início, repetido por Cervo. Use os dragões recebidos para entradas, triplas e vendas. |
| Dragões | Prisma dos reinos · menagerie | Tempestade e Prismático reagem a cartas de outras famílias. Rubi converte diversidade em dano inicial; Cervo repete o início do combate, e Roc e Ornitorrinco sustentam uma mesa mista. |
| Neutros | Jardim dos ecos · menagerie | Panda repete o crescimento de Coral, o suporte coletivo de Ancestral e o buff posicional do Lobo Alfa. Capivara financia compras até o limite de 15 de ouro; depois de alcançar o limite, sua vaga pode ser substituída. Ornitorrinco facilita os encaixes. |
| Neutros | Pacto dos retornos · menagerie | Bisão distribui atributos quando um aliado morre. Casulo, Rainha, Baleia e Flamingo alimentam o ciclo; Tatu repete os efeitos próprios de morte. |

## Estatísticas por composição

O [painel de composições](../simulador/resultados/composicoes.html) usa mecanismo / família: Ao jogar / Felinos, Ao morrer / Canídeos, Início do combate / Insetos etc. **Menagerie tem categoria própria**, com indicação de quem fornece seu motor: Dragões, Aves ou suportes de famílias diferentes. A família impressa de um Sagui não torna o campo uma composição de Neutros.

Também é possível buscar **Ao jogar / Insetos**: Sagui repete o buff do Cupim e as descobertas da Libélula para abastecer carregadores com Escudo, Peçonha ou Renascer, enquanto Vaga-lume fornece cartas de ciclagem. É uma possibilidade a medir; pouca presença dos bots não prova inviabilidade. O detector pede Sagui, Vaga-lume, pelo menos três insetos e uma peça carregadora. Neutros são suportes dessas composições; não se confundem com menagerie.

Campos híbridos recebem uma categoria principal para evitar contagem dupla e tags adicionais. A escolha usa chaves e parceiros, sem considerar o maior somatório de atributos. O [protocolo](../simulador/COMPOSICOES.md) expõe todas as condições. A [implementação numerada](propostas/implementacao-v1.md) explica os novos efeitos.

## Posicionamento e limites

- Proteja Sagui, Tatu e as auras frágeis. Se o Tatu morrer junto com o invocador, o suspiro não é duplicado.
- Ponha Varredura ou Ataque duplo cedo na ordem de ataque. Coloque canídeos ao lado de Lobo Alfa e Cérbero; o buff não procura alvos distantes. Para Aranha, confirme qual inseto está imediatamente à direita. Um Besouro que ainda não tem Peçonha costuma aproveitar melhor o efeito que um Louva-a-deus.
- Garça prefere alvos que ainda não têm Renascer e que representam outras famílias. Ela não concede múltiplas cargas de Renascer ao mesmo animal.
- Invocações só entram se houver espaço. Uma Rainha com Tatu pode perder parte do potencial se a mesa continuar lotada.
- Ornitorrinco e Quimera facilitam os encaixes, mas cada um conta como um único representante para diversidade. Eles têm atributos baixos por essa flexibilidade e não invocam Larvas por essa identidade.
- Crescimento de recrutamento permanece; buffs de combate desaparecem. Investir na Rainha aumenta seus futuros Soldados; usar Marés no Leviatã aumenta seu dano de morte; outros buffs de vida não aumentam esse dano. Renascer não preserva os buffs da criatura.

As [medições atuais](balanceamento.md) usam partidas com ofertas reais, incluindo ouro, geração de cartas, escolhas, ecos e a fila de ataques corrigida. As medições antigas estão identificadas como históricas. Não há garantia de que uma dessas listas vença qualquer adversário; adapte-se à loja e às ameaças.

## Economia atual

Coruja/Libélula oferecem escolhas imediatas; Água-Viva gera Maré futura; Areia gera uma descoberta cujo teto acompanha a taverna. Corpos reduzidos compensam o recurso, mas a amostra atual não isola causalmente o efeito dessas trocas. O bot atribui às descobertas de morte valor econômico futuro, sem contá-las como dano atual. Veja [antes/depois](propostas/economia-2.8.0.md). Todas as estatísticas de referência usam sete vagas; campos maiores abrem espaço para mais motores e menores tornam a ocupação mais cara.

Os motores listados são hipóteses de composição, não prova de força equivalente. Use a [amostra 3.1.0](reports/familias-3.1.0.md), mantendo os estudos 2.8.0 separados.
