# Interface, cartas e sons

**3.4.0:** detalhe do Leviatã mostra Marés recebidas e dano atual, normal/dourado. Glossário e guia esclarecem invocações básicas e três exceções escritas; buffs dados depois por aliados mantêm sua origem. Seis protocolos de navegador reexecutados; [QA atual](reports/verificacao-aquaticos-340.json).

**3.3.0:** prévias e descrições explícitas normais/douradas, retrato do Camarão e poder de Maré acima de cinco. O detalhe mostra herança/Renascer e origem do multiplicador do Caranguejo. Catálogo 93 definições. QA específico inclui a descoberta da tripla com a última vaga reservada; cancelamento preserva o save. [Verificação](reports/verificacao-douradas.json).

**Atualização 3.1.0 · 02/12/2026:** Maré fica na mão durante a seleção, funciona com campo cheio e é consumida ao confirmar um aliado (por clique ou, desde 3.3.1, por arraste direto). Escape/botão direito cancelam; a imagem é um SVG próprio. Descritivo mostra origem Maré e reações; a seção Marés no dicionário explica as melhorias do jogador. Pardal e Fênix usam a mesma seta de escolha de alvo dos animais.

Resumo autoral da interface 2.9.1, revisado em 01/12/2026. Fontes: [apresentação](../src/app.js), [áudio](../src/audio.js), [contornos](../src/card-ui.js), [motor](../src/engine.js) e [estilos](../src/style.css). As versões revisadas constam no [manifesto](manifest.json); as verificações estão em [telas](reports/verificacao-ui.json), [feedback](reports/verificacao-feedback.json) e [áudio](reports/verificacao-audio.json).

## Efeitos sonoros

Compra, venda, renovação, congelamento, descongelamento, evolução da taverna e escolha de descoberta têm efeitos próprios. Colocar uma carta da mão no campo toca uma assinatura curta daquela carta: as 91 definições, incluindo fichas, possuem variações determinísticas de altura, ritmo e textura. Felinos e canídeos usam pulsos graves, insetos têm vibração curta, aquáticos lembram bolhas, aves usam assobios, dragões têm graves e ruído de sopro, e neutros recebem toques suaves. São efeitos sintetizados estilizados, não gravações reais dos animais. Cópias mantêm a identidade sonora; douradas recebem um brilho adicional. Entradas comuns duram aproximadamente 0,23–0,52 segundo.

Os sons começam após uma interação do usuário. Para uma instalação sem preferência anterior, vêm ligados a 45%; o botão **♫** no topo liga/silencia e **Menu → Volume dos efeitos** ajusta de 0 a 100%. Uma preferência antiga de silêncio é respeitada. Volume e estado ficam na chave de preferências já existente, separados do save e da exportação da partida. Ativar pelo topo após volume zero restaura 45%. Ações continuam funcionando quando Web Audio não está disponível ou o navegador impede a reprodução.

O som só confirma uma ação aceita: soltar fora do destino, compra sem ouro, cancelar a escolha de alvo e reorganizar o campo ficam em silêncio. Ao escolher um alvo, a entrada toca uma única vez, depois da confirmação, mesmo com ecos. O golpe soa no instante do impacto visual, também em replays antigos sem `attackStart`. Não há um segundo som para a retaliação do mesmo golpe. Pausar interrompe os sons em curso; continuar não repete impactos anteriores. Pular, reiniciar, importar e ocultar a aba encerram o áudio pendente. Com movimento reduzido, o combate já é pulado pela interface e não dispara uma sequência de golpes inaudíveis na tela.

O [módulo de áudio](../src/audio.js) gera buffers mono localmente com Web Audio, sem arquivos externos, rede, bibliotecas ou uso do RNG do motor. Ataques rápidos são limitados; no máximo seis efeitos tocam juntos, com compressor e volume geral. O cache guarda até 128 buffers. Não há música contínua nem sons a cada melhoria ou morte, para evitar excesso durante combates longos. Alterar áudio não exige novas simulações de equilíbrio quando o motor permanece idêntico.

A referência sonora 2.5.1 passou por 153 testes, pelos verificadores completos de interface/feedback e pelo novo verificador de áudio em 1440×980, 390×844, 360×640 e 844×390. Há sinal real no grafo Web Audio, botões acessíveis, preferências persistentes e nenhum erro de JavaScript ou overflow externo nos cenários verificados. O motor dessa referência é `38f6129f…`; alterações paralelas de bots/cartas exigem outra validação de integração. Não houve avaliação auditiva humana nem teste em dispositivo móvel físico.

A integração **2.6.0** foi revalidada com os bots de busca, motor `9a2d9936…`: 165 testes passaram; os scripts completos de interface, feedback e áudio passaram novamente nos quatro tamanhos acima, com zero erros. Isso inclui compras/alvos, descobertas e retomada, buffs, pausa/pular, sinal de áudio, volume, movimento reduzido e falhas de Web Audio. Essa evidência está registrada no histórico; preservam-se as limitações de áudio humano e dispositivo físico.

## Integração das cartas 2.7.0

Renovar mostra o número de créditos gratuitos e custo zero enquanto houver crédito, inclusive com ouro zero. Autoalvos de Gatinho, Cupim e Peixe aparecem como “Esta carta” na seleção. O dicionário inclui o Alevino, totalizando 91 definições e sete fichas; sua arte e assinatura sonora são próprias. As descrições e animações usam os novos valores, incluindo +6/+6 da Mariposa. Veja os verificadores atuais no início deste documento para cobertura e hashes.

## Cartas e combate

A formação mostra somente contagens informativas de famílias, sem sinal de bônus ativo. Guia, glossário e tooltip não anunciam mais Escudo/Larvas automáticos. Efeitos concedidos explicitamente por cartas continuam visíveis nas auras.

As habilidades usam **auras externas luminosas**, sem recortar a arte ou alterar a silhueta da carta. As dez escolhas do usuário estão aplicadas e registradas em [auras aprovadas](auras-aprovadas.json):

| Efeito | Opção | Desenho |
| --- | --- | --- |
| Provocar | 1 | Escudo clássico |
| Escudo | 1 | Cúpula dourada |
| Ao jogar | 3 | Ondas de entrada |
| Ao morrer | 2 | Selo funerário, com caveira |
| Início do combate | 3 | Labaredas de abertura |
| Fim do turno | 2 | Selo do ciclo, com ampulheta |
| Renascer | 3 | Asas da renovação |
| Peçonha | 1 | Gotas venenosas |
| Ataque duplo | 3 | Correntes em espiral |
| Varredura | 1 | Garras laterais |

Os contornos usam as coordenadas originais aprovadas, transformadas proporcionalmente ao corpo da carta, com traço nítido de 2,6 px e halo difuso. A caveira e a ampulheta são marcas externas compactas; se coexistirem, ocupam posições separadas. As fileiras reservam espaço lateral e inferior, inclusive no celular. Camadas não capturam cliques ou arrastes. A legenda fica em **Dicionário → Habilidades**.

As auras são calculadas a partir do estado atual da cópia em cada quadro do replay. Ganhar uma habilidade em combate mostra sua aura imediatamente; consumir Escudo ou Renascer retira somente a aura correspondente. Ao retornar ao saguão, a interface usa o grupo permanente guardado pelo motor, retirando habilidades adquiridas apenas no combate e preservando habilidades originais ou concedidas permanentemente. Os ícones de palavras-chave também consideram habilidades concedidas, e não somente as impressas na carta. Multiplicadores como Sagui, Tatu, Panda e Cervo não recebem aura própria.

Ataque e vida contam até o novo valor e mostram `+N`. Isso vale para melhorias no recrutamento, encerramento e combate. O replay registra os ganhos separadamente do dano: ganhar vida e sofrer dano no mesmo quadro não oculta a melhoria. Com movimento reduzido, aparece o ganho sem movimento e o valor final é imediato.

Ao passar o ponteiro, focar pelo teclado ou tocar numa carta, o descritivo apresenta **Melhorias desta cópia**: quem concedeu, quanto, gatilho e duração. Aplicações repetidas da mesma origem são somadas; não há uma linha por ativação. A tripla reúne o histórico das três cópias. Invocações distinguem atributos próprios, herança e auras vivas; Renascer reinicia os bônus. Buffs gravados antes desta versão podem aparecer como “origem não registrada”.

Use **Pausar combate** para ler o descritivo sem avançar a batalha. **Continuar combate** retoma e **Pular animação** finaliza a reprodução, removendo os efeitos visuais pendentes. A pausa entra entre ações; o golpe em andamento pode terminar primeiro.

Para conceder Provocar, encontre **Elefante Guardião — Neutros, nível 4, 3/7**. Ao jogá-lo, escolha outro aliado para receber Provocar e +2 de vida. No dicionário, use **Conceder Provocar** ou busque **taunt**. Como as ofertas são aleatórias, a carta não é garantida em cada loja.

A revisão 2.4.3 conferiu seis exemplos de auras, incluindo cinco simultâneas e Peçonha + Renascer, em desktop e celular. A mesa foi verificada em 1440×980, 390×844, 360×640 e 844×390: controles visíveis, sem overflow horizontal externo nem texto de habilidade ultrapassando a carta nas formações observadas, e sem erros de JavaScript. O teste de interface com relógio controlado confirma ausência inicial de Escudo/Peçonha, presença no quadro do replay após a concessão e ausência no recrutamento seguinte, preservando Provocar permanente. Outro teste percorre endTurn/nextRound reais. As evidências de navegador anteriores permanecem no histórico; não se afirma reexecução integral dos scripts antigos nem teste em aparelho físico.

Verificação final 2.7.0: os três scripts completos passaram novamente, incluindo autoalvo e renovação gratuita com zero ouro. Cartas em telas de altura até 650 px têm texto mais largo para acomodar habilidades extensas sem cobrir atributos. Mantidas auras, áudio e formato geral. As contagens de créditos aparecem no texto complementar do botão; em layouts compactos, a informação visível é o custo zero.


Revisão visual 2.7.1: conferidas as dez auras e combinações de cinco habilidades e Peçonha + Renascer. Mesa verificada em 1440×980, 390×844, 360×640 e 844×390, com controles visíveis, sem overflow externo, sem habilidade ultrapassando o corpo das cartas observadas e sem erros JS. A marca inferior de Ao morrer permaneceu dentro da área da fileira. O ciclo de concessão/consumo/restauração é coberto pelos testes de interface e motor. Naquela revisão, a conferência foi dirigida; os três relatórios integrais da 2.7.0 foram preservados no histórico. A revisão 2.8.0 abaixo reexecuta os verificadores integrais. Áudio permanece respaldado pela evidência anterior e pela conferência de fontes/caminhos de execução inalterados; não houve nova medição do sinal sonoro nem teste em aparelho físico.

**Integração final:** depois da revisão dirigida acima, os três verificadores completos foram reexecutados nas fontes integradas, incluindo nova medição de sinal de áudio. Em desktop, o espaço inferior da fileira foi ajustado de 35 para 31 px para preservar os retratos de cartas com textos longos; as dez auras aprovadas permanecem iguais. Zero erros/overflow nos quatro tamanhos verificados. Esta evidência integral é a dos relatórios atuais; permanecem os limites de aparelho físico e avaliação auditiva humana.

## Integração 2.8.0

[Opções e painel](opcoes-e-combate.md) e [salas online](online.md) descrevem os novos fluxos. Retratos têm espaço reservado e altura uniforme por fileira; descrições são prévias recortadas, com “Ler carta”, sem invadir os atributos. Clique/toque abre modal com texto e histórico completos; hover permanece. Campos de dez cartas, mobile e telas baixas foram conferidos. No combate compacto, a mão fica recolhida para ampliar os retratos.

A esquerda mostra chances de 256 simulações e faixa de atributos mobilizados. Pessoas recebem borda/fundo dourados na classificação, bots usam fundo uniforme. O prazo local persiste ao recarregar; no online, o servidor o controla. A supressão do clique após arrastar não bloqueia uma descoberta recém-aberta. Duas sessões de navegador confirmaram sala, privacidade, sincronização e reconexão. [QA atual](reports/verificacao-opcoes-online.json); os quatro verificadores completos foram executados sobre as fontes integradas. Sem dispositivo físico ou teste entre provedores.


## Recursos táticos 2.9.0

[Espionar, posicionar e entender a luta](tatica.md): observação pública congelada, destaque de ameaças, reordenação enquanto espia, prévias de bônus por gatilho, resumo de cinco segundos/reabertura no Menu e controles 1×/2×/4×, pausa e próximo ataque. O motor continua 2.8.0, sem nova simulação de equilíbrio. [QA específico](reports/verificacao-tatica.json) complementa os verificadores integrais atuais.

## Interface 2.9.1 — 01/12/2026

- Dicionário: seletor Todos os níveis / 1–6, combinado com busca e família. O filtro de nível não se aplica ao glossário de habilidades.
- Estatísticas: botão recolhível à esquerda, dentro da mesa. Na compra exibe o último combate da sessão; durante a luta abre as estimativas. Mantém a escolha de aberto/fechado entre fases e os controles de velocidade acessíveis.
- Ao jogar direcionado: a carta aparece provisoriamente na posição escolhida, os alvos elegíveis recebem destaque e uma seta curva acompanha o ponteiro. Clique/toque confirma; botão direito, Escape ou Cancelar devolve a carta à mão sem aplicar o efeito. Tab/Enter também selecionam o alvo. Autoalvo continua permitido somente quando a regra da carta o permite.
- A colocação provisória existe apenas na apresentação: o estado real só muda ao confirmar. O servidor continua validando a ação completa. Não altera RNG, atributos, recursos, regras, cartas ou bots; nenhum novo estudo de equilíbrio é necessário. Durante a escolha, outras movimentações e ações econômicas ficam bloqueadas; o prazo da rodada continua correndo.


## Movimento e auras 2.9.2 — 01/12/2026

Jogar da mão para o campo, depois da confirmação, faz a carta cair e assentar em 440 ms. Comprar, reorganizar e cancelar não repetem essa entrada. A seleção provisória de alvo permanece sem animação até confirmar; no online, aguarda a resposta aceita. Movimento reduzido desliga a entrada e os movimentos ambientes.

As auras das fileiras usam uma camada visual externa (`src/aura-layer.js`): podem passar por cima das divisórias sem alterar a rolagem lateral, os cliques ou os alvos do arraste. Cópias fora da fileira são ocultadas; as parcialmente visíveis conservam o recorte horizontal. A camada acompanha posição, transformação e habilidades atuais, preserva os ciclos em redesenhos e é atualizada nos quadros de combate. Arraste e ataque levam a aura na própria carta móvel.

A ampulheta gira em um ciclo suave de 10 segundos, com pequenas pausas; a caveira balança em 7 segundos. **Os contornos de fim do turno e ao morrer permanecem estáticos.** Labaredas de início de combate ondulam em 5,6 segundos. As outras auras têm pulsações ou deslocamentos discretos e lentos; não modificam o corpo da carta.

Verificação dirigida em navegador: compra/jogada por teclado, uma luta e retorno automático, ampulheta/caveira com contornos estáticos e mesa em 1440×980, 390×844, 360×640 e 844×390. Sem overflow horizontal externo ou erros JS nesses cenários. Os testes automatizados cobrem entrada confirmada/cancelamento/movimento reduzido, atualização e descarte das camadas, rolagem e transferência ao ataque/arraste. Não houve nova medição sonora, partida online entre navegadores nem reexecução integral dos cinco verificadores visuais; seus resultados anteriores ficam identificados como herdados. [Escopo e fontes desta conferência](reports/verificacao-movimento.json). Sem aparelho físico.

## Interface 2.9.3 — 01/12/2026 — consulta compacta

O painel Estatísticas mantém a preferência de aberto/fechado nas rodadas seguintes e ao recarregar o navegador, usando `tableStatsOpen` nas preferências locais. Não faz parte do save nem das regras da sala. O painel tem até 290 px de largura e 230 px de altura (150 px em telas baixas), com rolagem quando necessário. Durante a compra mostra dano total, invocações, retornos e principal fonte de dano de cada lado; **Ver detalhes** abre o relatório completo. Durante o combate mantém chances e força mobilizada expansível. A preferência não cria um resumo quando ainda não houve combate.

O Dicionário separa **Cartas** e **Composições**. As 14 sugestões têm duas ou três cartas obrigatórias e opções suplementares, com retratos pequenos clicáveis e nível. Obrigatórias significa núcleo da sugestão específica, não requisito para toda variante viável. Suplementares não devem ocupar todas as vagas simultaneamente: incluem peças de combate e cartas para jogar/vender. Busca por nome, carta, família ou plano funciona na aba; o filtro por nível continua exclusivo da consulta de cartas.

Os núcleos editoriais estão em `compositionKeys` no app. Não alteram `STRATEGIES`, classificação estatística, política dos bots ou motor. As sugestões menagerie continuam identificadas como misturas de famílias. Ao mudar habilidades, revisar a relevância de obrigatórias e suplementares, não apenas os nomes. Sem novas simulações de equilíbrio nesta revisão.


A entrada 3.2.0 tem abas Jogar/Minha conta e opções recolhíveis com dropdowns. Vida/renda, níveis por bot, perfil persistente e palavras de habilidade coloridas: [guia completo e escopo de QA](contas-e-partidas.md). Os protocolos integrais 3.1.0 citados acima permanecem históricos; a 3.2.0 tem conferência dirigida e regressões automatizadas.

## Recrutamento 3.3.1

Arraste uma Maré da mão diretamente sobre a carta de um aliado: o alvo recebe um contorno azul. Soltar em uma lacuna ou fora do campo cancela, sem consumir a Maré. Campo cheio é permitido; clique/seleção de alvo e teclado continuam disponíveis. As descrições agora explicam o arraste.

A camada externa mantém auras sobre a divisória. Atualizações comuns usam um único quadro; somente transições de hover/queda acompanham vários quadros. Eventos entre filhos da mesma carta não reiniciam varreduras; geometria da pista é compartilhada e estilos/markup inalterados não são reescritos. A animação da aura original fica pausada, enquanto a cópia visível continua suave. O fantasma usa transform e a prévia só muda ao trocar destino. Não se mediu FPS no computador do usuário.
