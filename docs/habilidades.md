# Habilidades de todas as cartas — referência atual

Tipo: extração estruturada de [src/engine.js](../src/engine.js), versão 3.4.0, 2026-12-02. Gerador: [cards-reference.cjs](../scripts/cards-reference.cjs). SHA-256 do motor: `93878456cd410b9f95114abddd9f3b43344fa7032866971125d96e1bac37406d`. [JSON pesquisável](habilidades.json).

93 definições: 85 recrutáveis, 7 animais/fichas gerados e 1 habilidade. Textos normais e dourados são os exibidos pelo motor; descrições podem omitir condições internas. Consulte a [revisão de triplas](propostas/douradas-mares-v2.md) para observações, propostas e seu status. Este catálogo descreve apenas os textos do motor consultado.

**Consulta econômica para agentes:** `node scripts/cards-reference.cjs --card caranguejo` devolve somente uma carta. `--list` mostra IDs, famílias e níveis. Para localizar texto, use `rg -n "caranguejo|tideCrab" docs/habilidades.md src/engine.js` e leia só o trecho encontrado. Não ler este catálogo inteiro para alterar uma carta.

Regenerar: `node scripts/cards-reference.cjs`. Conferir sem escrever: `node scripts/cards-reference.cjs --check`. Este comando não simula partidas. A fusão conserva buffs permanentes além dos atributos básicos abaixo; invocações dependem da fonte, e Maré não possui atributos de combate. [Regras gerais](regras.md) · [manutenção](MANUTENCAO.md).

[Felinos](#felinos) · [Canídeos](#canideos) · [Insetos](#insetos) · [Aquáticos](#aquaticos) · [Aves](#aves) · [Dragões](#dragoes) · [Neutros](#neutros) · [Gerados e Maré](#gerados)

<a id="felinos"></a>

## Felinos

### Gatinho do Bosque — `gatinho`

Nível 1 · base 2/2 · base dourada 4/4

- **Normal:** Ao jogar: escolha um Felino para receber +1 de ataque. Pode escolher este animal.
- **Dourada:** Ao jogar: escolha um Felino para receber +2 de ataque. Pode escolher este animal.
- **Efeito no código:** `catSmall`.

### Gato do Deserto — `gato-deserto`

Nível 1 · base 2/3 · base dourada 4/6

- **Normal:** Ao jogar: escolha um aliado de outra família para receber +1/+1.
- **Dourada:** Ao jogar: escolha um aliado de outra família para receber +2/+2.
- **Efeito no código:** `desertCat`.

### Lince das Neves — `lince`

Nível 2 · base 2/3 · base dourada 4/6

- **Normal:** Ao jogar: escolha outro Felino para receber +2/+2.
- **Dourada:** Ao jogar: escolha outro Felino para receber +4/+4.
- **Efeito no código:** `catMedium`.

### Jaguatirica dos Ecos — `jaguatirica`

Nível 2 · base 2/3 · base dourada 4/6

- **Normal:** Último suspiro: o primeiro aliado sobrevivente à sua direita recebe +2/+2 neste combate.
- **Dourada:** Último suspiro: o primeiro aliado sobrevivente de cada lado recebe +2/+2 neste combate. Considera os lados antes das mortes simultâneas; não redistribui o bônus se faltar um lado.
- **Efeito no código:** `ocelot`.

### Pantera da Sombra — `pantera`

Nível 3 · base 3/3 · base dourada 6/6

- **Normal:** Ao jogar: escolha outro aliado para receber +3/+2.
- **Dourada:** Ao jogar: escolha outro aliado para receber +6/+4.
- **Efeito no código:** `pantherGift`.

### Guepardo Veloz — `guepardo`

Nível 3 · base 4/4 · base dourada 8/8

- **Normal:** Ataque duplo.
- **Dourada:** Ataque duplo.
- **Efeito no código:** `sem efeito adicional` · palavras-chave: `windfury`.

### Tigre da Aurora — `tigre`

Nível 4 · base 4/4 · base dourada 8/8

- **Normal:** Ao jogar: seus outros Felinos recebem +2/+1.
- **Dourada:** Ao jogar: seus outros Felinos recebem +4/+2.
- **Efeito no código:** `tiger`.

### Suçuarana Mentora — `sucuarana`

Nível 4 · base 3/5 · base dourada 6/10

- **Normal:** Depois que você jogar um Felino, dê +1/+1 aos dois outros Felinos com menor vida que já estavam no campo.
- **Dourada:** Depois que você jogar um Felino, dê +2/+2 aos dois outros Felinos com menor vida que já estavam no campo.
- **Efeito no código:** `catMentor`.

### Leão da Savana — `leao`

Nível 5 · base 3/6 · base dourada 6/12

- **Normal:** Último suspiro: seus Felinos recebem +3/+3 neste combate.
- **Dourada:** Último suspiro: seus Felinos recebem +6/+6 neste combate.
- **Efeito no código:** `lion`.

### Onça dos Espíritos — `onca`

Nível 5 · base 3/5 · base dourada 6/10

- **Normal:** Último suspiro: dois aliados de famílias diferentes recebem +4/+4 neste combate.
- **Dourada:** Último suspiro: dois aliados de famílias diferentes recebem +8/+8 neste combate.
- **Efeito no código:** `jaguar`.

### Dente-de-Sabre — `dente-sabre`

Nível 6 · base 5/6 · base dourada 10/12

- **Normal:** Escudo. Varredura. Ao jogar: descubra um Felino de nível três a cinco.
- **Dourada:** Escudo. Varredura. Ao jogar: descubra dois Felinos de nível três a cinco.
- **Efeito no código:** `catDiscovery` · palavras-chave: `shield`, `cleave`.

### Leoa Matriarca — `leoa`

Nível 6 · base 3/5 · base dourada 6/10

- **Normal:** Quando outro aliado morre, três outros felinos recebem um sexto do ataque e da vida de recrutamento desta Leoa, arredondado para cima.
- **Dourada:** Quando outro aliado morre, até três outros Felinos recebem o dobro de um sexto do ataque e da vida de recrutamento desta Leoa, arredondando cada fração para cima antes de dobrar. Bônus apenas neste combate.
- **Efeito no código:** `lioness`.

<a id="canideos"></a>

## Canídeos

### Cão de Guarda — `cao`

Nível 1 · base 3/3 · base dourada 6/6

- **Normal:** Sem habilidade própria.
- **Dourada:** Sem habilidade própria.
- **Efeito no código:** `sem efeito adicional`.

### Filhote da Matilha — `filhote`

Nível 1 · base 1/2 · base dourada 2/4

- **Normal:** Último suspiro: invoca um Lobinho 2/2. As invocações são básicas, sem herdar buffs.
- **Dourada:** Último suspiro: invoca um Lobinho 4/4. As invocações são básicas, sem herdar buffs.
- **Efeito no código:** `pup`.

### Lobo Cinzento — `lobo`

Nível 2 · base 1/3 · base dourada 2/6

- **Normal:** Fim do turno: receba um Canídeo aleatório de até um nível abaixo da taverna, mínimo um, exceto Lobo Cinzento. Entrega na próxima taverna.
- **Dourada:** Fim do turno: receba dois Canídeos aleatórios de até um nível abaixo da taverna, mínimo um, exceto Lobo Cinzento. Entrega na próxima taverna.
- **Efeito no código:** `wolfSupply`.

### Chacal do Ocaso — `chacal`

Nível 2 · base 2/3 · base dourada 4/6

- **Normal:** Último suspiro: seus canídeos recebem +2 de ataque neste combate.
- **Dourada:** Último suspiro: seus Canídeos recebem +4 de ataque neste combate.
- **Efeito no código:** `jackal`.

### Husky das Montanhas — `husky`

Nível 3 · base 3/4 · base dourada 6/8

- **Normal:** Ao jogar: seus até dois vizinhos Canídeos recebem +1/+1.
- **Dourada:** Ao jogar: seus até dois vizinhos Canídeos recebem +2/+2.
- **Efeito no código:** `husky`.

### Dingo Protetor — `dingo`

Nível 3 · base 2/3 · base dourada 4/6

- **Normal:** Seus canídeos invocados recebem +4/+4 neste combate.
- **Dourada:** Seus Canídeos invocados recebem +8/+8 neste combate.
- **Efeito no código:** `dingo`.

### Lobo Alfa — `lobo-alfa`

Nível 4 · base 2/4 · base dourada 4/8

- **Normal:** Fim do turno: seus vizinhos canídeos recebem +2/+2.
- **Dourada:** Fim do turno: seus vizinhos Canídeos recebem +4/+4.
- **Efeito no código:** `alpha`.

### Coiote dos Ecos — `coiote`

Nível 4 · base 3/5 · base dourada 6/10

- **Normal:** Último suspiro: invoca dois Lobinhos 3/3. As invocações são básicas, sem herdar buffs.
- **Dourada:** Último suspiro: invoca dois Lobinhos 6/6. As invocações são básicas, sem herdar buffs.
- **Efeito no código:** `coyote`.

### Cérbero Selvagem — `cerbero`

Nível 5 · base 5/6 · base dourada 10/12

- **Normal:** Início do combate: seus vizinhos canídeos recebem +4/+4.
- **Dourada:** Início do combate: seus vizinhos Canídeos recebem +8/+8.
- **Efeito no código:** `cerberus`.

### Raposa Ártica — `raposa-artica`

Nível 5 · base 4/6 · base dourada 8/12

- **Normal:** Quando outro canídeo morre, outros canídeos recebem um quarto do ataque e da vida de recrutamento desta Raposa, arredondado para cima.
- **Dourada:** Quando outro Canídeo morre, outros Canídeos recebem o dobro de um quarto do ataque e da vida de recrutamento desta Raposa, arredondando cada fração para cima antes de dobrar. Bônus apenas neste combate.
- **Efeito no código:** `arcticFox`.

### Fenrir da Lua — `fenrir`

Nível 6 · base 3/5 · base dourada 6/10

- **Normal:** Ao jogar: descubra um Canídeo de nível três até o nível da taverna (ou inferior se obtido cedo), exceto Fenrir. Fim do turno: prepare a mesma descoberta para a próxima taverna.
- **Dourada:** Ao jogar: descubra dois Canídeos de nível três até o nível da taverna (ou inferior se obtido cedo), exceto Fenrir. Fim do turno: prepare duas dessas descobertas para a próxima taverna.
- **Efeito no código:** `wolfDiscovery`.

### Lobo Ancestral — `lobo-ancestral`

Nível 6 · base 5/7 · base dourada 10/14

- **Normal:** Último suspiro: invoca dois Lobos Espirituais 7/7 com Provocar. Cada invocação herda uma vez os buffs permanentes do invocador.
- **Dourada:** Último suspiro: invoca dois Lobos Espirituais 14/14 com Provocar. Cada invocação herda uma vez os buffs permanentes do invocador.
- **Efeito no código:** `spiritWolf`.

<a id="insetos"></a>

## Insetos

### Formiga Operária — `formiga`

Nível 1 · base 1/2 · base dourada 2/4

- **Normal:** Último suspiro: invoca uma Larva 1/1. As invocações são básicas, sem herdar buffs.
- **Dourada:** Último suspiro: invoca uma Larva 2/2. As invocações são básicas, sem herdar buffs.
- **Efeito no código:** `larva`.

### Cupim Construtor — `cupim`

Nível 1 · base 1/2 · base dourada 2/4

- **Normal:** Ao jogar: escolha um Inseto para receber +1/+1. Pode escolher este animal.
- **Dourada:** Ao jogar: escolha um Inseto para receber +2/+2. Pode escolher este animal.
- **Efeito no código:** `termite`.

### Abelha Sentinela — `abelha`

Nível 2 · base 2/3 · base dourada 4/6

- **Normal:** Último suspiro: invoca duas Larvas 1/1. As invocações são básicas, sem herdar buffs.
- **Dourada:** Último suspiro: invoca duas Larvas 2/2. As invocações são básicas, sem herdar buffs.
- **Efeito no código:** `larvae`.

### Libélula das Pontes — `libelula`

Nível 2 · base 1/1 · base dourada 2/2

- **Normal:** Ao jogar: descubra um Inseto até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Libélula das Pontes.
- **Dourada:** Ao jogar: descubra dois Insetos até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Libélula das Pontes.
- **Efeito no código:** `dragonfly`.

### Besouro de Âmbar — `besouro`

Nível 3 · base 2/5 · base dourada 4/10

- **Normal:** Escudo: ignora o primeiro dano recebido.
- **Dourada:** Escudo: ignora o primeiro dano recebido.
- **Efeito no código:** `sem efeito adicional` · palavras-chave: `shield`.

### Casulo Guardião — `casulo`

Nível 3 · base 1/5 · base dourada 2/10

- **Normal:** Provocar. Renascer. Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.
- **Dourada:** Provocar. Renascer. Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.
- **Efeito no código:** `sem efeito adicional` · palavras-chave: `taunt`, `reborn`.

### Vaga-lume Solar — `vaga-lume`

Nível 4 · base 2/3 · base dourada 4/6

- **Normal:** Fim do turno: receba um Inseto aleatório de até o nível da taverna, exceto Vaga-lume Solar. Entrega na próxima taverna.
- **Dourada:** Fim do turno: receba dois Insetos aleatórios de até o nível da taverna, exceto Vaga-lume Solar. Entrega na próxima taverna.
- **Efeito no código:** `insectSupply`.

### Escaravelho Nutriz — `escaravelho`

Nível 4 · base 2/4 · base dourada 4/8

- **Normal:** Seus insetos invocados recebem +7/+7 e Escudo neste combate.
- **Dourada:** Seus Insetos invocados recebem +14/+14 e Escudo neste combate.
- **Efeito no código:** `scarab`.

### Louva-a-deus Jade — `louva-deus`

Nível 5 · base 3/4 · base dourada 6/8

- **Normal:** Peçonha: qualquer dano letaliza o alvo.
- **Dourada:** Peçonha: qualquer dano letaliza o alvo.
- **Efeito no código:** `sem efeito adicional` · palavras-chave: `poisonous`.

### Aranha Tecelã — `aranha`

Nível 5 · base 4/6 · base dourada 8/12

- **Normal:** Início do combate: o vizinho imediato à sua direita, se for Inseto, recebe Escudo e Peçonha.
- **Dourada:** Início do combate: cada vizinho imediato, à esquerda e à direita, que for Inseto recebe Escudo e Peçonha.
- **Efeito no código:** `spider`.

### Rainha do Enxame — `rainha`

Nível 6 · base 5/7 · base dourada 10/14

- **Normal:** Último suspiro: invoca três Soldados 4/4. Cada invocação herda uma vez os buffs permanentes do invocador.
- **Dourada:** Último suspiro: invoca três Soldados 8/8. Cada invocação herda uma vez os buffs permanentes do invocador.
- **Efeito no código:** `queen`.

### Mariposa de Jade — `mariposa`

Nível 6 · base 2/4 · base dourada 4/8

- **Normal:** Início do combate: seus outros Insetos recebem +6/+6. Os que tiverem Escudo ou Peçonha também recebem Renascer. Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.
- **Dourada:** Início do combate: seus outros Insetos recebem +12/+12. Os que tiverem Escudo ou Peçonha também recebem Renascer. Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.
- **Efeito no código:** `moth`.

<a id="aquaticos"></a>

## Aquáticos

### Peixe-Palhaço — `peixe`

Nível 1 · base 1/2 · base dourada 2/4

- **Normal:** Ao jogar: receba uma Maré.
- **Dourada:** Ao jogar: receba duas Marés.
- **Efeito no código:** `tideFish`.

### Cavalo-Marinho — `cavalo-marinho`

Nível 1 · base 2/1 · base dourada 4/2

- **Normal:** Ao vender: adicione um Alevino 2/2 sem habilidade à sua mão.
- **Dourada:** Ao vender: adicione dois Alevinos 2/2 sem habilidade à sua mão.
- **Efeito no código:** `sellFry`.

### Caranguejo de Coral — `caranguejo`

Nível 2 · base 2/4 · base dourada 4/8

- **Normal:** Provocar. A primeira Maré recebida por turno também concede +2 de vida permanente.
- **Dourada:** Provocar. Cada Maré aplicada a este animal concede o dobro dos atributos. A primeira por turno também concede +4 de vida permanente.
- **Efeito no código:** `tideCrab` · palavras-chave: `taunt`.

### Camarão das Correntes — `camarao`

Nível 2 · base 1/3 · base dourada 2/6

- **Normal:** Depois que você jogar outro animal Aquático, receba uma Maré. Respeita as vagas da mão.
- **Dourada:** Depois que você jogar outro animal Aquático, receba duas Marés. Respeita as vagas da mão.
- **Efeito no código:** `tideShrimp`.

### Água-Viva Luminosa — `agua-viva`

Nível 2 · base 1/3 · base dourada 2/6

- **Normal:** Último suspiro: prepare uma Maré para a próxima taverna.
- **Dourada:** Último suspiro: prepare duas Marés para a próxima taverna.
- **Efeito no código:** `tideJelly`.

### Tubarão de Recife — `tubarao`

Nível 3 · base 4/3 · base dourada 8/6

- **Normal:** Ao receber uma Maré, ganha também +2 de ataque permanente, até três vezes por turno.
- **Dourada:** Ao receber uma Maré, ganha também +4 de ataque permanente, até três vezes por turno.
- **Efeito no código:** `tideShark`.

### Arraia da Maré — `arraia`

Nível 3 · base 2/4 · base dourada 4/8

- **Normal:** Sempre que você usar uma Maré em outro Aquático, recebe +1/+1 permanente.
- **Dourada:** Sempre que você usar uma Maré em outro Aquático, recebe +2/+2 permanente.
- **Efeito no código:** `tideRay`.

### Polvo dos Abismos — `polvo`

Nível 3 · base 1/4 · base dourada 2/8

- **Normal:** Fim do turno: suas Marés concedem +1 de ataque adicional pelo resto da partida.
- **Dourada:** Fim do turno: suas Marés concedem +2 de ataque adicional pelo resto da partida.
- **Efeito no código:** `tideOctopus`.

### Orca dos Mares — `orca`

Nível 4 · base 3/4 · base dourada 6/8

- **Normal:** Ao jogar: suas Marés concedem +1/+1 adicional pelo resto da partida.
- **Dourada:** Ao jogar: suas Marés concedem +2/+2 adicional pelo resto da partida.
- **Efeito no código:** `tideOrca`.

### Baleia Estelar — `baleia`

Nível 5 · base 4/8 · base dourada 8/16

- **Normal:** Último suspiro: invoca dois Peixinhos 3/3. Cada invocação herda uma vez os buffs permanentes do invocador.
- **Dourada:** Último suspiro: invoca dois Peixinhos 6/6. Cada invocação herda uma vez os buffs permanentes do invocador.
- **Efeito no código:** `whale`.

### Moreia das Profundezas — `moreia`

Nível 5 · base 3/5 · base dourada 6/10

- **Normal:** Ao jogar: receba duas Marés. Fim do turno: prepare duas Marés para a próxima taverna.
- **Dourada:** Ao jogar: receba quatro Marés. Fim do turno: prepare quatro Marés para a próxima taverna.
- **Efeito no código:** `tideMoray`.

### Leviatã Abissal — `leviata`

Nível 6 · base 3/9 · base dourada 6/18

- **Normal:** Provocar. Último suspiro: causa 3 de dano a todos os inimigos, mais 2 por Maré usada neste animal.
- **Dourada:** Provocar. Último suspiro: causa 6 de dano a todos os inimigos, mais 4 por Maré usada neste animal. A tripla soma as Marés das três cópias. Marés recebidas: 0. Dano atual: 6.
- **Efeito no código:** `leviathan` · palavras-chave: `taunt`.

### Kraken das Marés — `kraken`

Nível 6 · base 3/5 · base dourada 6/10

- **Normal:** Ao jogar: receba duas Marés. Nas primeiras três Marés usadas em Aquáticos por turno, os Aquáticos além do alvo recebem +2/+2, incluindo este Kraken. Apenas o Kraken mais forte reage.
- **Dourada:** Ao jogar: receba quatro Marés. Nas primeiras três Marés usadas em Aquáticos por turno, os Aquáticos além do alvo recebem +4/+4, incluindo este Kraken. Apenas o Kraken mais forte reage.
- **Efeito no código:** `tideKraken`.

<a id="aves"></a>

## Aves

### Pardal Mensageiro — `pardal`

Nível 1 · base 2/2 · base dourada 4/4

- **Normal:** Ao jogar: escolha um aliado, inclusive este, para receber +1 de vida.
- **Dourada:** Ao jogar: escolha um aliado, inclusive este, para receber +2 de vida.
- **Efeito no código:** `birdSmall`.

### Pica-Pau Ritmista — `pica-pau`

Nível 1 · base 2/2 · base dourada 4/4

- **Normal:** Ao jogar: o custo da sua evolução atual diminui em 1. Não acumula para o próximo nível.
- **Dourada:** Ao jogar: reduza em 2 o custo da evolução atual da sua taverna, até o mínimo de zero. Não acumula para o próximo nível.
- **Efeito no código:** `upgradeDiscount`.

### Coruja Sábia — `coruja`

Nível 2 · base 1/2 · base dourada 2/4

- **Normal:** Ao jogar: descubra uma Ave até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Coruja Sábia.
- **Dourada:** Ao jogar: descubra duas Aves até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Coruja Sábia.
- **Efeito no código:** `owl`.

### Beija-Flor Viajante — `beija-flor`

Nível 2 · base 2/3 · base dourada 4/6

- **Normal:** Ao jogar: receba uma renovação gratuita. Se houver pelo menos três famílias no seu campo, um aliado de cada outra família recebe +1 de ataque.
- **Dourada:** Ao jogar: receba duas renovações gratuitas. Se houver pelo menos três famílias no seu campo, um aliado de cada outra família recebe +2 de ataque.
- **Efeito no código:** `hummingbird`.

### Pelicano Pescador — `pelicano`

Nível 3 · base 3/4 · base dourada 6/8

- **Normal:** Ao jogar: escolha outro aliado para receber +2 de vida. Se ele for Ave ou Aquático, também recebe +2 de ataque.
- **Dourada:** Ao jogar: escolha outro aliado para receber +4 de vida. Se ele for Ave ou Aquático, também recebe +4 de ataque.
- **Efeito no código:** `pelican`.

### Flamingo das Lagoas — `flamingo`

Nível 3 · base 2/4 · base dourada 4/8

- **Normal:** Último suspiro: invoca duas Plumas 3/2. As invocações são básicas, sem herdar buffs.
- **Dourada:** Último suspiro: invoca duas Plumas 6/4. As invocações são básicas, sem herdar buffs.
- **Efeito no código:** `flamingo`.

### Águia Real — `aguia`

Nível 4 · base 4/4 · base dourada 8/8

- **Normal:** Ataque duplo. Depois que você jogar outra Ave, recebe +2/+1 permanente, até três vezes por turno.
- **Dourada:** Ataque duplo. Depois que você jogar outra Ave, recebe +4/+2 permanente, até três vezes por turno.
- **Efeito no código:** `eagleFlock` · palavras-chave: `windfury`.

### Pavão Inspirador — `pavao`

Nível 4 · base 2/4 · base dourada 4/8

- **Normal:** Nas primeiras três outras Aves jogadas por turno, sua outra Ave de menor vida que já estava no campo recebe +2/+2. Se ela tiver Escudo ou Ataque duplo, também recebe +1 de ataque. Empates seguem a ordem do campo.
- **Dourada:** Nas primeiras três outras Aves jogadas por turno, sua outra Ave de menor vida que já estava no campo recebe +4/+4. Se ela tiver Escudo ou Ataque duplo, também recebe +2 de ataque. Empates seguem a ordem do campo.
- **Efeito no código:** `peacock`.

### Fênix do Alvorecer — `fenix`

Nível 5 · base 3/4 · base dourada 6/8

- **Normal:** Renascer. Ao jogar: escolha outra Ave para receber +2/+2 e Renascer permanentes. Renascer não acumula cargas. Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.
- **Dourada:** Renascer. Ao jogar: escolha outra Ave para receber +4/+4 e Renascer permanentes. Renascer não acumula cargas. Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.
- **Efeito no código:** `phoenixGift` · palavras-chave: `reborn`.

### Abutre do Retorno — `abutre`

Nível 5 · base 3/4 · base dourada 6/8

- **Normal:** Quando outro aliado é invocado ou renasce, ele e este recebem +6/+4 neste combate.
- **Dourada:** Quando outro aliado é invocado ou renasce, ele e este recebem +12/+8 neste combate.
- **Efeito no código:** `vulture`.

### Roc Celestial — `roc`

Nível 6 · base 3/5 · base dourada 6/10

- **Normal:** Ataque duplo. Ao jogar: descubra uma Ave de nível três até sua taverna, sem ultrapassá-la, exceto Roc. Início do combate: as duas primeiras outras Aves recebem Escudo, +3/+3 e Ataque duplo neste combate.
- **Dourada:** Ataque duplo. Ao jogar: descubra duas Aves de nível três até sua taverna, sem ultrapassá-la, exceto Roc. Início do combate: as duas primeiras outras Aves recebem Escudo, +6/+6 e Ataque duplo neste combate.
- **Efeito no código:** `roc` · palavras-chave: `windfury`.

### Garça dos Ciclos — `garca`

Nível 6 · base 4/6 · base dourada 8/12

- **Normal:** Início do combate: os dois primeiros aliados sem Renascer, de outras famílias diferentes, recebem Renascer e +5/+5. Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.
- **Dourada:** Início do combate: os dois primeiros aliados sem Renascer, de outras famílias diferentes, recebem Renascer e +10/+10. Renascer: volta com ataque básico normal/dourado e 1 de vida, sem buffs permanentes; uma carga.
- **Efeito no código:** `heron`.

<a id="dragoes"></a>

## Dragões

### Dragonete de Brasa — `dragonete`

Nível 1 · base 1/3 · base dourada 2/6

- **Normal:** Fim do turno: recebe +1 de ataque.
- **Dourada:** Fim do turno: recebe +2 de ataque.
- **Efeito no código:** `emberGrow`.

### Dragão de Musgo — `dragon-musgo`

Nível 1 · base 1/3 · base dourada 2/6

- **Normal:** Ao jogar: receba uma renovação gratuita.
- **Dourada:** Ao jogar: receba duas renovações gratuitas.
- **Efeito no código:** `moss`.

### Dragão de Cobre — `dragon-cobre`

Nível 2 · base 3/3 · base dourada 6/6

- **Normal:** Ao jogar: escolha outro Dragão para receber +2/+2.
- **Dourada:** Ao jogar: escolha outro Dragão para receber +4/+4.
- **Efeito no código:** `copper`.

### Dragão de Areia — `dragon-areia`

Nível 2 · base 2/2 · base dourada 4/4

- **Normal:** Último suspiro: na próxima taverna, descubra um Dragão até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Dragão de Areia.
- **Dourada:** Último suspiro: na próxima taverna, descubra dois Dragões até o teto econômico: nível dois nas tavernas dois e três; depois um nível abaixo da taverna, sem ultrapassá-la, exceto Dragão de Areia.
- **Efeito no código:** `sand`.

### Dragão de Ametista — `dragon-ametista`

Nível 3 · base 4/5 · base dourada 8/10

- **Normal:** Escudo.
- **Dourada:** Escudo.
- **Efeito no código:** `sem efeito adicional` · palavras-chave: `shield`.

### Dragão de Névoa — `dragon-nevoa`

Nível 3 · base 3/4 · base dourada 6/8

- **Normal:** Ao jogar: escolha um aliado de outra família para receber +2/+2.
- **Dourada:** Ao jogar: escolha um aliado de outra família para receber +4/+4.
- **Efeito no código:** `mist`.

### Dragão de Coral — `dragon-coral`

Nível 4 · base 3/5 · base dourada 6/10

- **Normal:** Escudo. Fim do turno: recebe +1/+1 por outro Dragão aliado, até dois.
- **Dourada:** Escudo. Fim do turno: recebe +2/+2 por outro Dragão aliado, até dois.
- **Efeito no código:** `coral` · palavras-chave: `shield`.

### Dragão da Tempestade — `dragon-tempestade`

Nível 4 · base 3/5 · base dourada 6/10

- **Normal:** Sempre que jogar um animal de outra família, recebe +2/+2.
- **Dourada:** Sempre que jogar um animal de outra família, recebe +4/+4.
- **Efeito no código:** `storm`.

### Dragão de Esmeralda — `dragon-esmeralda`

Nível 5 · base 3/5 · base dourada 6/10

- **Normal:** Fim do turno: receba 1 dragão aleatório de até o nível da sua taverna na próxima rodada.
- **Dourada:** Fim do turno: receba dois Dragões aleatórios de até o nível da sua taverna na próxima rodada.
- **Efeito no código:** `dragonSupply`.

### Dragão de Rubi — `dragon-rubi`

Nível 5 · base 2/5 · base dourada 4/10

- **Normal:** Início do combate: causa 1 de dano a todos os inimigos por família diferente no grupo, até cinco famílias.
- **Dourada:** Início do combate: causa 2 de dano a todos os inimigos por família diferente no grupo, até cinco famílias.
- **Efeito no código:** `ruby`.

### Dragão Ancestral — `dragon-ancestral`

Nível 6 · base 3/6 · base dourada 6/12

- **Normal:** Ao jogar: seus outros Dragões recebem +2/+2. Fim do turno: seus outros Dragões recebem +1/+1.
- **Dourada:** Ao jogar: seus outros Dragões recebem +4/+4. Fim do turno: seus outros Dragões recebem +2/+2.
- **Efeito no código:** `ancient`.

### Dragão Prismático — `dragon-prismatico`

Nível 6 · base 3/5 · base dourada 6/10

- **Normal:** Depois que você jogar um animal de outra família, dê +1/+1 a um aliado que já estava no campo de cada família diferente, até cinco aliados.
- **Dourada:** Depois que você jogar um animal de outra família, dê +2/+2 a um aliado que já estava no campo de cada família diferente, até cinco aliados.
- **Efeito no código:** `prismatic`.

<a id="neutros"></a>

## Neutros

### Tartaruga Anciã — `tartaruga`

Nível 1 · base 1/3 · base dourada 2/6

- **Normal:** Provocar. Ao jogar: reduza em 1 o custo da evolução atual da sua taverna, até o mínimo de zero.
- **Dourada:** Provocar. Ao jogar: reduza em 2 o custo da evolução atual da sua taverna, até o mínimo de zero. Não acumula para o próximo nível.
- **Efeito no código:** `upgradeDiscount` · palavras-chave: `taunt`.

### Raposa Mercadora — `raposa`

Nível 2 · base 3/3 · base dourada 6/6

- **Normal:** Ao vender: recebe 2 moedas extras.
- **Dourada:** Ao vender: recebe 4 moedas extras.
- **Efeito no código:** `merchant`.

### Ornitorrinco Curioso — `ornitorrinco`

Nível 2 · base 1/1 · base dourada 2/2

- **Normal:** Todas as famílias. Conta como uma criatura para diversidade.
- **Dourada:** Todas as famílias. Conta como uma criatura para diversidade.
- **Efeito no código:** `sem efeito adicional` · palavras-chave: `allFamilies`.

### Capivara Amigável — `capivara`

Nível 3 · base 2/3 · base dourada 4/6

- **Normal:** Fim do turno: aumente seu limite de ouro em 1, até quinze. O ouro adicional é reposto nas próximas rodadas.
- **Dourada:** Fim do turno: aumente seu limite de ouro em 2, até cinco acima do limite inicial da sala. O ouro adicional é reposto nas próximas rodadas.
- **Efeito no código:** `goldReserve`.

### Javali dos Encontros — `javali`

Nível 3 · base 3/4 · base dourada 6/8

- **Normal:** Quando outro aliado morre, um aliado de outra família recebe +2/+1 neste combate.
- **Dourada:** Quando outro aliado morre, um aliado de outra família recebe +4/+2 neste combate.
- **Efeito no código:** `boar`.

### Elefante Guardião — `elefante`

Nível 4 · base 3/7 · base dourada 6/14

- **Normal:** Provocar. Ao jogar: escolha outro aliado para receber Provocar e +2 de vida.
- **Dourada:** Provocar. Ao jogar: escolha outro aliado para receber Provocar e +4 de vida.
- **Efeito no código:** `elephant` · palavras-chave: `taunt`.

### Quimera dos Reinos — `quimera`

Nível 4 · base 3/4 · base dourada 6/8

- **Normal:** Todas as famílias. Provocar. Conta como uma criatura para diversidade.
- **Dourada:** Todas as famílias. Provocar. Conta como uma criatura para diversidade.
- **Efeito no código:** `sem efeito adicional` · palavras-chave: `allFamilies`, `taunt`.

### Panda dos Ecos — `panda`

Nível 5 · base 2/4 · base dourada 4/8

- **Normal:** Seus efeitos de fim do turno ativam duas vezes. Apenas o maior multiplicador se aplica.
- **Dourada:** Seus efeitos de fim do turno ativam três vezes. Apenas o maior multiplicador se aplica.
- **Efeito no código:** `echoEnd`.

### Cervo da Alvorada — `cervo`

Nível 5 · base 2/5 · base dourada 4/10

- **Normal:** Seus efeitos de início do combate ativam duas vezes. Apenas o maior multiplicador se aplica.
- **Dourada:** Seus efeitos de início do combate ativam três vezes. Apenas o maior multiplicador se aplica.
- **Efeito no código:** `echoStart`.

### Sagui dos Ecos — `sagui`

Nível 5 · base 2/4 · base dourada 4/8

- **Normal:** Seus efeitos Ao jogar ativam duas vezes. Apenas o maior multiplicador se aplica.
- **Dourada:** Seus efeitos Ao jogar ativam três vezes. Apenas o maior multiplicador se aplica.
- **Efeito no código:** `echoPlay`.

### Tatu Ancestral — `tatu`

Nível 5 · base 2/5 · base dourada 4/10

- **Normal:** Seus Últimos suspiros ativam duas vezes enquanto este aliado vive. Apenas o maior multiplicador se aplica.
- **Dourada:** Seus Últimos suspiros ativam três vezes enquanto este aliado vive. Apenas o maior multiplicador se aplica.
- **Efeito no código:** `echoDeath`.

### Bisão das Alianças — `bisao`

Nível 6 · base 3/6 · base dourada 6/12

- **Normal:** Quando outro aliado morre, um aliado de cada outra família recebe +3/+4 neste combate.
- **Dourada:** Quando outro aliado morre, um aliado de cada outra família recebe +6/+8 neste combate.
- **Efeito no código:** `bison`.

<a id="gerados"></a>

## Animais gerados, fichas e Maré

### Larva — `token-larva`

Nível 1 · base 1/1 · ficha gerada; atributos finais dependem do invocador.

- **Normal:** Invocação.
- **Dourada:** Não forma tripla. O invocador dourado define a força da ficha.
- **Efeito no código:** `sem efeito adicional`.

### Peixinho — `token-peixe`

Nível 1 · base 3/3 · ficha gerada; atributos finais dependem do invocador.

- **Normal:** Invocação.
- **Dourada:** Não forma tripla. O invocador dourado define a força da ficha.
- **Efeito no código:** `sem efeito adicional`.

### Soldado do Enxame — `token-soldado`

Nível 1 · base 4/4 · ficha gerada; atributos finais dependem do invocador.

- **Normal:** Invocação.
- **Dourada:** Não forma tripla. O invocador dourado define a força da ficha.
- **Efeito no código:** `sem efeito adicional`.

### Lobinho — `token-lobinho`

Nível 1 · base 2/2 · ficha gerada; atributos finais dependem do invocador.

- **Normal:** Invocação.
- **Dourada:** Não forma tripla. O invocador dourado define a força da ficha.
- **Efeito no código:** `sem efeito adicional`.

### Lobo Espiritual — `token-espirito`

Nível 1 · base 7/7 · ficha gerada; atributos finais dependem do invocador.

- **Normal:** Invocação. Provocar.
- **Dourada:** Não forma tripla. O invocador dourado define a força da ficha.
- **Efeito no código:** `sem efeito adicional` · palavras-chave: `taunt`.

### Pluma — `token-pluma`

Nível 1 · base 3/2 · ficha gerada; atributos finais dependem do invocador.

- **Normal:** Invocação.
- **Dourada:** Não forma tripla. O invocador dourado define a força da ficha.
- **Efeito no código:** `sem efeito adicional`.

### Alevino — `token-alevino`

Nível 1 · base 2/2 · base dourada 4/4

- **Normal:** Criatura gerada na mão. Sem habilidade. Não aparece na loja.
- **Dourada:** Criatura gerada na mão. Sem habilidade. Não aparece na loja.
- **Efeito no código:** `sem efeito adicional`.

### Maré — `spell-mare`

Habilidade gerada, sem nível de recrutamento.

- **Normal:** Habilidade de custo zero. Escolha um aliado de qualquer família para receber atributos permanentes. Começa em +1/+1; Orca e Polvo aprimoram suas Marés sem teto de balanceamento. Não é animal, não forma tripla e descartar não concede ouro.
- **Dourada:** Não forma tripla. É um recurso da mão.
- **Efeito no código:** `tideSpell`.

