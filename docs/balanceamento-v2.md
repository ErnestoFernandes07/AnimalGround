> Histórico da expansão anterior. A fila de ataques e os efeitos foram revisados; estes números não representam a versão atual. Consulte [o relatório atual](balanceamento.md).

# Expansão e balanceamento — Reinos da Fauna

O catálogo passou de **42 para 84 recrutáveis**, com **12 por família**, e de três para seis criaturas invocadas. São **90 ilustrações individuais**. Cada família tem duas linhas de fim de jogo; algumas misturam famílias (menagerie). As composições estão em [Estratégias](estrategias.md) e no dicionário do jogo.

## Distribuição das habilidades

![Histograma das habilidades](reports/historico/histograma-habilidades.png)

O gráfico inclui todas as 90 cartas; as cores separam recrutáveis e invocações. Uma carta pode aparecer em várias barras. Conta habilidades próprias impressas, não os bônus gerais da família nem habilidades concedidas por outra carta. Tecnicamente é um gráfico de frequências categóricas.

**Fim do turno:** 11/42 (26,2%) antes; 11/84 (13,1%) agora. A frequência isolada não mede força: repetição gratuita, alvos e permanência dos buffs também importam.

| Habilidade | Recrutáveis | Invocações | Total |
| --- | ---: | ---: | ---: |
| Ao jogar | 20 | 0 | 20 |
| Ao morrer / último suspiro | 16 | 0 | 16 |
| Fim do turno | 11 | 0 | 11 |
| Sempre que jogar | 6 | 0 | 6 |
| Reação à morte de aliado | 6 | 0 | 6 |
| Início do combate | 4 | 0 | 4 |
| Aura / reação à invocação | 3 | 0 | 3 |
| Provocar | 5 | 1 | 6 |
| Escudo | 5 | 0 | 5 |
| Varredura | 3 | 0 | 3 |
| Ataque duplo | 3 | 0 | 3 |
| Renascer | 2 | 0 | 2 |
| Peçonha | 1 | 0 | 1 |
| Todas as famílias | 2 | 0 | 2 |
| Multiplica Ao jogar | 1 | 0 | 1 |
| Multiplica Ao morrer | 1 | 0 | 1 |
| Ao vender | 1 | 0 | 1 |
| Sem habilidade própria | 1 | 5 | 6 |

## Atributos e efeitos

22 das 42 cartas antigas tiveram ataque ou vida ajustados. Suportes que multiplicam eventos ou fortalecem muitos aliados receberam corpos menores; atacantes precisam de atributos para executar sua função. Isso é um orçamento de projeto, não uma equivalência universal entre um ponto de habilidade e um ponto de atributo.

![Atributos por nível](reports/historico/atributos-por-tier.png)

| Exemplo | Nível | Ataque/vida | Soma | Ganho contextual da habilidade |
| --- | ---: | ---: | ---: | ---: |
| Sagui dos Ecos | 5 | 2/4 | 6 | 19,7 p.p. |
| Tatu Ancestral | 5 | 2/5 | 7 | 5,5 p.p. |
| Mariposa de Jade | 6 | 2/4 | 6 | 47,9 p.p. |
| Escaravelho Nutriz | 4 | 2/4 | 6 | 33,5 p.p. |
| Leoa Matriarca | 6 | 3/5 | 8 | 17,8 p.p. |
| Kraken das Marés | 6 | 4/6 | 10 | 25,1 p.p. |
| Pavão Inspirador | 4 | 2/3 | 5 | 10,7 p.p. |
| Fenrir da Lua | 6 | 5/7 | 12 | 26,4 p.p. |
| Dente-de-Sabre | 6 | 7/7 | 14 | 36,4 p.p. |

O ganho da última coluna vem de **129.024 combates de ablação**: carta completa contra uma versão com os mesmos atributos, mas sem efeito nem palavras-chave. Foram usadas duas composições relevantes, quatro oponentes sem a carta, lados alternados e 48 sementes (1200001 em diante). Os horizontes de uma, três e seis rodadas foram alternados. O valor mede contribuição nesses cenários, não força universal nem eficiência no nível em que a carta aparece. Não é uma taxa de vitória individual. Os intervalos e todos os 84 resultados estão no [catálogo](reports/catalogo.html) e no [JSON da auditoria](reports/historico/auditoria-cartas.json).

## Composições prontas: teste controlado

Foram feitos **139.776 combates**, com 256 sementes novas (1100001 em diante), todos contra todos, ambos os lados e três momentos de maturação. Pontuação = vitória + metade dos empates. Os intervalos normais de 95% usam médias por bloco de semente, agrupando confrontos, lados e horizontes correlacionados.

Antes dos ajustes, as mesmas listas de cartas variavam de **0,3–95,1%**; depois, **43,0–59,8%**. O teste inicial tem 48 sementes de calibração; o final usa uma amostra independente maior. A comparação também inclui correções de regras e invocações, além dos atributos. Não foram misturados resultados de rodadas de ajuste com a validação final.

![Pontuação das estratégias](reports/historico/estrategias-validacao.png)

| Estratégia | Média | IC95 | 1 rodada | 3 rodadas | 6 rodadas |
| --- | ---: | ---: | ---: | ---: | ---: |
| Caçada coordenada | 43,2% | 42,5–43,9% | 38,1% | 42,9% | 48,5% |
| Legado dos espíritos | 59,8% | 59,0–60,6% | 64,8% | 58,3% | 56,3% |
| Matilha crescente | 43,0% | 41,8–44,2% | 42,0% | 40,7% | 46,3% |
| Matilha ancestral | 47,4% | 46,3–48,5% | 54,1% | 46,9% | 41,2% |
| Enxame nutrido | 51,0% | 49,7–52,2% | 62,4% | 52,4% | 38,0% |
| Carapaça venenosa | 55,6% | 54,7–56,5% | 77,4% | 57,3% | 32,2% |
| Marés de crescimento | 48,6% | 47,2–49,9% | 44,1% | 47,7% | 53,9% |
| Profundezas explosivas | 55,4% | 54,1–56,7% | 66,9% | 55,3% | 44,0% |
| Asas de assalto | 46,4% | 45,5–47,3% | 33,6% | 47,0% | 58,6% |
| Ciclo das plumas | 55,1% | 54,3–56,0% | 66,7% | 55,0% | 43,7% |
| Ninhada ancestral | 46,7% | 44,9–48,4% | 24,7% | 45,9% | 69,4% |
| Prisma dos reinos | 48,8% | 47,6–50,0% | 40,5% | 46,7% | 59,2% |
| Jardim das alianças | 46,2% | 44,9–47,5% | 19,8% | 50,0% | 68,9% |
| Pacto dos retornos | 52,9% | 51,9–53,9% | 65,0% | 53,9% | 39,8% |

Cada grupo já começa no nível 6 com seis peças fixas e uma vaga de rotação. Cada rodada permite três ciclos pagos de vender, renovar, comprar e jogar, com gasto líquido de nove ouros. As ofertas dentro da lista de apoio são garantidas. Não há douradas. **Portanto, esse teste não mede a facilidade de montar o grupo.**

O equilíbrio depende do momento: enxames, veneno e retornos têm força imediata; dragões e neutros de fim do turno precisam acumular melhorias. Os extremos nas colunas de uma e seis rodadas são uma limitação real; a média não os apaga. O resultado indica menor concentração de poder entre essas 14 composições, sem provar equilíbrio de todas as combinações possíveis.

## Partidas desde o primeiro turno

Uma segunda verificação jogou **1.792 partidas completas** (128 por preferência, sementes 1000001 em diante), com loja aleatória, ouro normal, evolução, triplas e descobertas. O jogador observado usa a mesma heurística dos outros sete bots. A preferência influencia compras, mas não garante a composição. Foram 22.510 rodadas, 0 estados inválidos e 0 desempates por limite de rodadas.

| Preferência do bot | Colocação média ↓ | IC95 | Top 4 | Núcleo reunido ao sair |
| --- | ---: | ---: | ---: | ---: |
| Caçada coordenada | 4,62 | 4,28–4,95 | 47,7% | 49,2% |
| Legado dos espíritos | 4,48 | 4,14–4,81 | 53,9% | 34,8% |
| Matilha crescente | 4,11 | 3,73–4,49 | 53,1% | 52,1% |
| Matilha ancestral | 3,94 | 3,54–4,34 | 56,3% | 43,1% |
| Enxame nutrido | 3,71 | 3,27–4,15 | 62,5% | 41,8% |
| Carapaça venenosa | 3,70 | 3,28–4,11 | 63,3% | 52,3% |
| Marés de crescimento | 4,49 | 4,16–4,82 | 53,1% | 43,5% |
| Profundezas explosivas | 4,37 | 4,03–4,70 | 54,7% | 38,0% |
| Asas de assalto | 5,31 | 4,97–5,65 | 35,9% | 30,2% |
| Ciclo das plumas | 5,20 | 4,86–5,55 | 40,6% | 31,6% |
| Ninhada ancestral | 4,53 | 4,11–4,96 | 49,2% | 46,1% |
| Prisma dos reinos | 4,40 | 3,99–4,81 | 50,8% | 36,1% |
| Jardim das alianças | 4,38 | 4,01–4,75 | 53,1% | 35,9% |
| Pacto dos retornos | 4,31 | 3,94–4,68 | 52,3% | 36,1% |

Esses números refletem a política dos bots e a disponibilidade de peças. Ela ainda não usa todas as estratégias como um jogador experiente. As primeiras medições revelaram aves frágeis na progressão e canídeos consistentes demais: aumentamos modestamente os corpos das aves iniciais, melhoramos a avaliação dos suportes e reduzimos o bônus de seis canídeos, Lobo Alfa e Dingo. Os resultados de diagnóstico foram preservados em arquivos separados. Diferenças residuais na tabela precisam ser acompanhadas em partidas humanas; não foram escondidas atrás da média dos combates prontos.

## Regras que evitam multiplicações descontroladas

- **Sagui dos Ecos**, neutro de nível 5, 2/4: Ao jogar ativa duas vezes; dourado, três. Vale só o maior multiplicador. Não repete “Sempre que jogar”.
- **Tatu Ancestral**, neutro de nível 5, 2/5: Últimos suspiros ativam duas vezes; dourado, três. Deve sobreviver ao lote de mortes simultâneas. Não multiplica Renascer, reações à morte ou a larva da sinergia.
- **Ornitorrinco Curioso**, nível 2, 1/1, e **Quimera dos Reinos**, nível 4, 3/3: pertencem a todas as famílias. Para diversidade e buffs de um representante por família, cada corpo ocupa só uma família e recebe o efeito uma vez.
- Invocações herdam uma vez os bônus permanentes do invocador. Não copiam bônus temporários de família ou de combate. Isso permite às estratégias de invocação progredir; Renascer continua retornando a versão básica com um de vida.
- Leoa, Raposa Ártica e Leviatã usam atributos de recrutamento, evitando crescimento recursivo com os próprios efeitos de combate.

## Verificação da implementação

Último registro automático: **94 testes passaram, 0 falharam**. Cobrem economia, triplas, efeitos dourados, multiplicadores, mortes simultâneas, diversidade, invocações, salvamentos e equivalência do combate rápido com o replay. A [verificação no navegador](reports/historico/verificacao-ui.json) inspecionou 4 tamanhos de tela, compra por arraste, combate, retorno à taverna, filtros e carregamento das 90 imagens. Os resultados e capturas ficam em `outputs/expansao/revisao-ui`.

Para avaliar os atributos da expansão desde a primeira rodada, inicie uma nova expedição. Salvamentos antigos continuam aceitos e mantêm os atributos já gravados nas cartas.

## Reprodução

Execute na raiz do projeto, com Node.js. Para os gráficos, Python com Matplotlib.

```text
node --test tests/*.test.cjs
node balance/simulate.cjs --engine outputs/expansao/candidato-inicial.cjs --presets engine.js --samples 48 --seed 1 --out outputs/expansao/antes-comparavel.json
node balance/simulate.cjs --samples 256 --seed 1100001 --out outputs/expansao/validacao-final.json
node balance/card-audit.cjs --samples 48 --seed 1200001
node balance/full-games.cjs --samples 128 --seed 1000001
node balance/report.cjs
python balance/plots.py
```

Fonte: motor local, SHA-256 `929f012c48f40d87d1dc21b348cc37bffef91a3eb8ee62be65096465d72af0dc`. Os dados e a arte são locais; não há coleta de partidas reais. Os PNGs originais ficam em `assets/portraits`; o jogo usa cópias WebP otimizadas. Os prompts e as revisões anatômicas dos dragões estão em [portrait-prompts.json](../art/portrait-prompts.json).
