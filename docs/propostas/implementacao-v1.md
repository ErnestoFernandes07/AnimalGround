# Implementação aprovada — proposta v1

30/11/2026 · versão 2.7.0. Autorização do usuário: “Gostei, pode fazer as mudanças”. Aplicadas **34 alterações e um Alevino novo**; mantidas as outras 56 cartas. São 84 recrutáveis e sete fichas, 91 definições. A numeração 1–91 foi preservada.

A [proposta original](cartas-v1.md) registra o estado anterior e o raciocínio. O [registro estruturado](implementacao-v1.json) guarda antes/depois, IDs e hash do motor implementado. A [comparação controlada](../reports/cartas-comparacao.md) separa efeito das cartas da revisão dos bots; o [dashboard por composição](../../simulador/resultados/composicoes.html) mostra a versão integrada.

| Nº | Carta | Ataque/vida | Habilidade implementada |
| --- | --- | --- | --- |
| 1 | Gatinho do Bosque | 2/2 → 2/2 | Ao jogar: escolha um Felino para receber +1 de ataque. Pode escolher este animal. |
| 2 | Gato do Deserto | 2/2 → 2/3 | Ao jogar: escolha um aliado de outra família para receber +1/+1. |
| 3 | Lince das Neves | 3/3 → 2/3 | Ao jogar: escolha outro Felino para receber +2/+2. |
| 4 | Jaguatirica dos Ecos | 2/3 → 2/3 | Último suspiro: o primeiro aliado sobrevivente à sua direita recebe +2/+2 neste combate. |
| 5 | Pantera da Sombra | 4/4 → 3/3 | Ao jogar: escolha outro aliado para receber +3/+2. |
| 7 | Tigre da Aurora | 5/5 → 4/4 | Ao jogar: seus outros Felinos recebem +2/+1. |
| 8 | Suçuarana Mentora | 3/5 → 3/5 | Depois que você jogar um Felino, dê +1/+1 aos dois outros Felinos com menor vida que já estavam no campo. |
| 9 | Leão da Savana | 5/6 → 3/6 | Último suspiro: seus Felinos recebem +3/+3 neste combate. |
| 10 | Onça dos Espíritos | 4/6 → 3/5 | Último suspiro: dois aliados de famílias diferentes recebem +4/+4 neste combate. |
| 11 | Dente-de-Sabre | 7/7 → 5/6 | Escudo. Varredura. Ao jogar: descubra um Felino de nível três a cinco. |
| 13 | Cão de Guarda | 2/3 → 3/3 | Sem habilidade própria. |
| 15 | Lobo Cinzento | 2/3 → 2/3 | Fim do turno: receba um Canídeo aleatório de nível um na próxima taverna. |
| 17 | Husky das Montanhas | 3/4 → 3/4 | Ao jogar: seus até dois vizinhos Canídeos recebem +1/+1. |
| 23 | Fenrir da Lua | 4/6 → 3/5 | Ao jogar: descubra um Canídeo de nível três a seis, exceto Fenrir. Fim do turno: prepare a mesma descoberta para a próxima taverna. |
| 26 | Cupim Construtor | 1/2 → 1/2 | Ao jogar: escolha um Inseto para receber +1/+1. Pode escolher este animal. |
| 36 | Mariposa de Jade | 2/4 → 2/4 | Início do combate: seus outros Insetos recebem +6/+6. Os que tiverem Escudo ou Peçonha também recebem Renascer. |
| 37 | Peixe-Palhaço | 1/3 → 1/3 | Ao jogar: escolha um Aquático para receber +1/+1. Pode escolher este animal. |
| 38 | Cavalo-Marinho | 2/2 → 2/1 | Ao vender: adicione um Alevino 2/2 sem habilidade à sua mão. |
| 43 | Orca dos Mares | 6/7 → 4/5 | Ao jogar: escolha outro Aquático para receber +6 de vida. |
| 47 | Leviatã Abissal | 4/7 → 3/9 | Provocar. Último suspiro: causa a todos os inimigos dano igual a um quarto da sua vida de recrutamento, arredondado para cima. |
| 48 | Kraken das Marés | 4/6 → 3/5 | Depois que você jogar um Aquático, seus Aquáticos que já estavam no campo recebem +1/+1. |
| 52 | Beija-Flor Viajante | 2/3 → 2/3 | Ao jogar: receba uma renovação gratuita. Se houver pelo menos três famílias no seu campo, um aliado de cada outra família recebe +1 de ataque. |
| 53 | Pelicano Pescador | 3/4 → 3/4 | Ao jogar: escolha outro aliado para receber +2 de vida. Se ele for Aquático, também recebe +2 de ataque. |
| 56 | Pavão Inspirador | 2/3 → 2/3 | Depois que você jogar outra Ave, o aliado com menor vida que já estava no campo e tem Escudo ou Ataque duplo recebe +2/+2. |
| 59 | Roc Celestial | 7/7 → 4/6 | Ataque duplo. Início do combate: as duas primeiras outras Aves, da esquerda para a direita, recebem Escudo, +3/+3 e Ataque duplo neste combate. |
| 62 | Dragão de Musgo | 2/2 → 1/3 | Ao jogar: receba uma renovação gratuita. |
| 63 | Dragão de Cobre | 3/4 → 3/3 | Ao jogar: escolha outro Dragão para receber +2/+2. |
| 64 | Dragão de Areia | 2/3 → 2/3 | Último suspiro: causa 2 de dano ao inimigo sobrevivente com menor vida. Empates usam a ordem do campo. |
| 67 | Dragão de Coral | 3/5 → 3/5 | Escudo. Fim do turno: recebe +1/+1 por outro Dragão aliado, até dois. |
| 70 | Dragão de Rubi | 4/6 → 2/5 | Início do combate: causa 1 de dano a todos os inimigos por família diferente no grupo, até cinco famílias. |
| 71 | Dragão Ancestral | 6/8 → 3/6 | Ao jogar: seus outros Dragões recebem +2/+2. Fim do turno: seus outros Dragões recebem +1/+1. |
| 72 | Dragão Prismático | 5/7 → 3/5 | Depois que você jogar um animal de outra família, dê +1/+1 a um aliado que já estava no campo de cada família diferente, até cinco aliados. |
| 73 | Tartaruga Anciã | 1/4 → 1/3 | Provocar. Ao jogar: reduza em 1 o custo da evolução atual da sua taverna, até o mínimo de zero. |
| 79 | Quimera dos Reinos | 3/3 → 3/4 | Todas as famílias. Provocar. Conta como uma criatura para diversidade. |
| 91 | Alevino | nova → 2/2 | Criatura gerada na mão. Sem habilidade. Não aparece na loja. |

## Regras de combinação conferidas

- Gatinho, Cupim e Peixe podem escolher a si mesmos. Sozinhos entram com o buff; com outros alvos elegíveis, a escolha pode ser cancelada sem alterar a partida.
- Renovação gratuita é crédito persistente: consumido antes de ouro, inclusive com saldo zero. Tartaruga reduz apenas a evolução atual, sem crédito excedente ou reembolso.
- Cavalo-Marinho devolve o ouro normal e gera Alevino na mão, inclusive ao ser vendido da mão. Dourado gera dois Alevinos comuns 2/2. Mão cheia avisa a perda. Alevino pode ser vendido e formar tripla; não gera outra ficha, não aparece na loja.
- Dente-de-Sabre descobre Felinos T3–5; Fenrir descobre Canídeos T3–6 sem Fenrir, independentemente do nível atual da taverna. Douradas dão duas descobertas por ativação; Sagui e Panda repetem seus respectivos momentos, respeitando reservas da mão.
- Suçuarana, Kraken, Pavão e Prismático não melhoram a carta recém-jogada. Suçuarana também exclui a si mesma; Kraken e Prismático podem melhorar a si mesmos. Menor vida desempata pela ordem do campo; corpos de todas as famílias não duplicam destinatários.
- Jaguatirica respeita quem estava à direita antes das mortes simultâneas. Areia escolhe o inimigo sobrevivente com menor vida. Roc melhora as mesmas duas primeiras outras Aves quando Cervo repete o efeito. Mariposa mantém todos os alvos elegíveis para Renascer e muda somente o buff para +6/+6.
- Efeitos fortes continuam pagando com corpo menor. Não houve nerf adicional de Escaravelho, Baleia ou Bisão: permaneceram como aprovados.

Motor: `e6405856b5999671852bf8caadec26c72187a04c6f78c79730300cc77e19145a`. Números de equilíbrio e limitações ficam nos relatórios; implementar uma proposta não demonstra por si só equilíbrio entre todas as composições.
