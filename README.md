# Reinos da Fauna

**Atualização 3.4.0:** [Aquáticos e invocações](docs/propostas/aquaticos-3.4.0.md), [dashboard de presença](docs/reports/aquaticos-3.4.0-presenca.html) e 300 testes aprovados. Para jogar, abra JOGAR.cmd; para carregar as novas regras online, reinicie o servidor depois de encerrar as salas.

**3.3.0 — douradas e Marés:** [dez itens aplicados](docs/propostas/douradas-mares-v2.md), [habilidades atuais](docs/habilidades.md) e [64 lobbies arquivados](docs/reports/douradas-mares-3.3.0.md). Novo Camarão T2, Marés sem teto +5/+5, efeitos dourados explícitos e descoberta da tripla protegida. Abra por `JOGAR.cmd` ou `index.html`; reinicie o servidor para usar as regras novas online.

**3.2.0 — contas e partidas personalizadas:** [como entrar, consultar estatísticas e configurar vida/ouro/bots](docs/contas-e-partidas.md). Senhas simples são aceitas. Jogar offline continua disponível; contas usam o servidor. As habilidades agora têm as cores das auras.

Para desenvolver com outro agente, comece em [index.md](index.md). O mapa indica leitura seletiva, habilidades por ID e dependências de manutenção.

**Versão 3.1.0 — 02/12/2026:** [Aquáticos/economia](docs/propostas/mares-3.0.0.md), [Aves](docs/propostas/aves-3.1.0.md) e [estatísticas históricas 3.1](docs/reports/familias-3.1.0.md). As análises 2.8.0 são históricas.

**Interface 2.9.3:** queda suave ao jogar, auras acima das divisórias, ampulheta giratória e caveira com balanço; [detalhes e acessibilidade](docs/interface.md). [Espiar, prévia de bônus, resumo da luta e velocidades](docs/tatica.md). Regras e evidências de equilíbrio permanecem na referência 2.8.0.

**Histórico de aprendizado por reforço:** [laboratório 4 × 4](aprendizado/README.md) · [curvas e estatísticas 2.4.3](aprendizado/resultados/index.html). Os pesos foram preservados; os bots do jogo 2.8.0 usam busca convencional, sem treinamento.

**Continuar o desenvolvimento em outro chat:** [Comece aqui](COMECE_AQUI.md). **Simular X partidas, ver campeões e procurar bugs:** [Laboratório](simulador/README.md) · [último relatório visual](simulador/resultados/index.html).

**Analisar equilíbrio antes de alterar cartas:** [dashboard early/mid/late](simulador/resultados/fases.html) · [leitura dos 80 lobbies adaptativos](simulador/resultados/analise-fases.md). Mede frequência, cartas transitórias, chaves, pivôs e contribuição das habilidades. Os 1.400 lobbies da política anterior estão no [histórico 2.5.0](docs/reports/historico/2.5.0/README.md).

Um jogo de estratégia com recrutamento por turnos e batalhas automáticas. Você disputa a taverna com sete adversários: bots offline ou amigos e bots numa sala online hospedada no seu computador. Monte um grupo de animais, combine as habilidades das cartas e evolua a taverna até o nível 6.

A revisão aprovada inclui **85 recrutáveis**, 13 Aquáticos e 12 de cada outra família, e **sete fichas**, todos com ilustrações individuais. Cada família possui duas linhas de fim de jogo, incluindo grupos mistos. Sagui, Tatu, Panda e Cervo, neutros de nível 5, repetem Ao jogar, Últimos suspiros, fim do turno e início do combate; Ornitorrinco e Quimera pertencem a todas as famílias.

Os bots da versão **2.8.0** usam busca adaptativa, sem redes neurais: comparam compras e trocas na composição inteira, simulam combates, usam o ouro, avaliam evolução/congelamento e podem mudar de plano. A [validação 4 × 4](docs/reports/bots.md) registrou 24 vitórias dos bots atuais em 24 lobbies contra a política tradicional sob as mesmas regras, em 12 pares de seeds. Consulte [implementação e limites](docs/bots.md); isso não garante desempenho contra jogadores humanos.

Abra o [catálogo visual com filtros](docs/reports/catalogo.html), consulte as [14 estratégias](docs/estrategias.md) ou veja o [histograma e o relatório de balanceamento](docs/balanceamento.md). O relatório atual usa partidas completas com a fila de ataques corrigida, incluindo economia, geração e escolhas. As medições antigas estão identificadas como históricas.

A [lista de mudanças](docs/propostas/implementacao-v1.md) registra a aprovação e o antes/depois numerado. O [dashboard por composição](simulador/resultados/composicoes.html) separa mecanismos, famílias e menageries; o [controle antes/depois](docs/reports/cartas-comparacao.md) mede as cartas com política tradicional preservada.

## Jogar

1. Offline: dê dois cliques em `JOGAR.cmd` ou abra `index.html`. Online: execute **[SERVIDOR.cmd](SERVIDOR.cmd)**, abra **http://localhost:3000**, informe seu nome e crie/busque uma sala. Os amigos abrem o endereço do mesmo servidor; veja [como conectar](docs/online.md).
2. Inicie uma partida. Arraste uma oferta da loja até a mão, na parte inferior, para comprar. Depois arraste da mão até o campo para jogar. Habilidades que dizem **escolha** abrem uma seleção de aliado; cancelar mantém a carta na mão.
3. Use o botão no meio à direita para iniciar o combate. O resultado mostra os danos e o jogo volta automaticamente à taverna. Ouro, vida e nível ficam fixos no topo; a mesa ocupa a altura da janela.

O jogo, as ilustrações e os bots estão nesta pasta. O modo offline não exige instalar dependências, criar conta ou estar conectado à internet. Hospedar salas exige Node.js 22+; o iniciador reconhece o runtime local deste computador. Mantenha `index.html`, `src` e `assets` juntos, na mesma hierarquia.

Há sons curtos de compra, venda, renovação, congelamento/descongelamento, evolução da taverna, descoberta e impacto no combate. Cada carta tem uma assinatura sintetizada ao entrar em campo; douradas ganham um detalhe adicional. Use **♫** no topo para ligar/silenciar e **Menu → Volume dos efeitos** para ajustar. Começam ligados a 45% se não houver preferência anterior; o silêncio já escolhido é preservado. Tudo funciona offline. Veja [os efeitos e controles](docs/interface.md#efeitos-sonoros).

A partida offline é salva automaticamente no armazenamento local do navegador. Salas online ficam na memória do servidor e terminam quando ele é encerrado; atualizar o navegador reconecta. Abra sempre no mesmo navegador e mantenha a pasta no mesmo lugar para continuar. Limpar os dados do navegador, usar uma janela privada ou mudar o caminho pode impedir a recuperação desse salvamento.

Para experimentar o balanceamento da expansão desde o início, comece uma **nova expedição**. Salvamentos anteriores continuam sendo aceitos e conservam os atributos que já estavam gravados nas suas cartas.

No modo offline, use **Menu · Exportar partida** para guardar uma cópia em JSON. **Menu · Importar partida** permite recuperar essa cópia ou continuar em outro navegador ou computador.

Para vender, arraste uma carta da mão ou do campo até a loja. Soltar fora do destino cancela a ação, sem cobrar ouro. Arraste dentro do campo para mudar a ordem; uma linha dourada mostra onde a carta será inserida.

As habilidades resumidas ficam visíveis nas cartas, incluindo os valores ampliados das douradas. Passe o ponteiro (ou toque na carta) para consultar sua versão original, sem buffs, os atributos da cópia atual e as explicações das habilidades. O **Dicionário lateral** contém todas as cartas, famílias e habilidades, com busca e filtros. A descoberta de uma trinca pode ser recolhida em **Recolher e ver mesa** e reaberta em **Escolher recompensa**.

Atalhos durante o recrutamento: **R** renova, **F** congela e **U** evolui. Para arrastar pelo teclado, foque uma carta e pressione **Espaço**. **Tab** alterna os destinos; **Esquerda/Direita** escolhem a posição no campo; **Enter** solta e **Escape** cancela. **H**, **B** e **S** selecionam mão, campo e loja quando esses destinos são válidos.

As melhorias ao jogar e no fim do turno são permanentes. Buffs e dano durante o combate são temporários. Há transições entre recrutamento e combate, e as cartas se deslocam até seus alvos na batalha. A preferência do sistema por movimento reduzido é respeitada. O resultado continua visível por cinco segundos antes do retorno automático. Os danos da última rodada permanecem junto à vida de cada guardião.

Os controles **Evoluir, Renovar e Congelar** ficam juntos acima das ofertas. Congelar cobre as cartas de gelo; uma oferta que completa uma trinca recebe brilho dourado e a faixa **TRINCA**. A verificação conta cópias comuns na mão e no campo.

No celular, a tela mantém ouro, nível e ações visíveis. Deslize lateralmente para ver mais cartas; para reorganizar horizontalmente pelo toque, segure brevemente a carta antes de arrastar. Em telas horizontais baixas, loja e formação ficam lado a lado. No celular em pé, o dicionário funciona como uma segunda tela: deslize para a esquerda na faixa central vazia da mesa, ou toque em **Dicionário**. Deslize para a direita no dicionário, ou use **← Mesa**, para retornar. As fileiras de cartas mantêm seus próprios gestos, sem trocar de tela durante uma compra.

As regras completas estão em [docs/regras.md](docs/regras.md). O [índice de documentação](index.md) descreve os arquivos do projeto. Antes de alterar algo, consulte o [roteiro de manutenção](docs/MANUTENCAO.md) e o [progress log](docs/PROGRESS_LOG.md).

## Desenvolvimento e verificação

A estrutura foi preparada para o GitHub: `src` contém o código, `assets` as artes usadas pelo jogo, `art` os planos e originais, `docs` a documentação e `scripts` as ferramentas. PNGs originais e experimentos ficam preservados localmente e ignorados pelo Git. Veja [como gerar o pacote limpo e os lotes de upload](docs/github.md).

O [progress log](docs/PROGRESS_LOG.md) registra as mudanças. O [roteiro de manutenção](docs/MANUTENCAO.md) deve ser revisitado a cada alteração; `node scripts/docs-check.cjs` detecta dependências, hashes e links desatualizados.

A implementação usa HTML, CSS e JavaScript, sem bibliotecas externas. Para executar os testes, instale Node.js e rode na pasta do jogo:

```text
node --test tests/*.test.cjs
```

Os testes de áudio conferem as 92 assinaturas de animais, douradas, duração, sinal, cancelamento, mute e limite de vozes. `node balance/verify-audio.cjs --playwright CAMINHO_DO_PLAYWRIGHT` verifica o sinal no navegador, ações válidas/canceladas, alvo, preferências, teclado/toque, impacto, pausa, pular, replays antigos e ausência de Web Audio. Essa checagem não substitui avaliação auditiva humana.

Os testes verificam economia, destinos válidos de arraste, vendas da mão, inserção no campo, limites, triplas, buffs permanentes e temporários, quadros anteriores ao impacto, serialização e partidas completas com diferentes sementes. Também verificam todos os efeitos numéricos das douradas, a origem das invocações, os danos dos participantes, o retorno automático, cancelamento ao reiniciar, congelamento, indicação de trincas, retomada, recolhimento e reabertura da descoberta; esses testes de interface usam um ambiente mínimo e não substituem a revisão visual no navegador.

Os bots antigos estão preservados como **Bot Iniciante** e **Bot Intermediário**, versões v1/v2, com IDs e hashes fixos. O [guia de referências](docs/bots-referencias.md) mostra como selecioná-los em comparações 4 × 4 com regras compatíveis, sem depender das alterações do motor atual.

A expansão acrescenta verificações de multiplicadores, mortes simultâneas, todas as famílias sem contar o mesmo corpo várias vezes, herança de buffs das invocações, novas auras e equivalência do modo rápido de simulação. Os comandos de reprodução das análises estão no [relatório](docs/balanceamento.md). Os contornos, animações e origens dos buffs são descritos em [Interface](docs/interface.md). Para regenerar as versões WebP a partir dos PNGs já revisados, use `python scripts/art/finalize_portraits.py` (Pillow). As instruções usadas na geração estão em [art/portrait-prompts.json](art/portrait-prompts.json).

Este é um jogo original inspirado no gênero de batalhas automáticas e na estrutura de recrutamento dos primeiros Battlegrounds. Não inclui marcas, personagens, textos de cartas ou imagens de Hearthstone ou Teamfight Tactics.

As cartas mantêm seu formato original. As habilidades têm auras externas combináveis e luminosas: Provocar e Escudo projetam escudos prateado e dourado; Ao morrer tem um selo com caveira roxa; Peçonha tem gotas verdes; Renascer tem asas rosas. Ao jogar usa ondas; início do combate, labaredas; fim do turno, selo com ampulheta; Ataque duplo, correntes em espiral; Varredura, garras laterais. Os dez desenhos foram escolhidos pelo usuário e estão registrados em [auras aprovadas](docs/auras-aprovadas.json). Consulte **Dicionário → Habilidades** para a legenda. Habilidades consumidas removem apenas sua própria aura. As adquiridas em combate aparecem no replay e desaparecem ao retornar ao saguão; as permanentes são preservadas.

## Salas e regras 2.8.0

[Jogar online com amigos](docs/online.md): servidor no seu computador, pesquisa de sala, nome, até oito pessoas e preenchimento por bots. [Opções e leitura do combate](docs/opcoes-e-combate.md): 5–10 vagas, tempo opcional, probabilidades e força mobilizada. [Quatro descobertas econômicas](docs/propostas/economia-2.8.0.md). Retratos padronizados e descrição completa ao abrir a carta.

Correções 3.3.1: [recrutamento, fluidez e contas](docs/recrutamento-3.3.1.md). Coorte estatística 3.3.0 preservada, sem nova conclusão de equilíbrio.

Versão 3.4.0: Aquáticos fortalecidos e invocações básicas salvo três exceções escritas. [Mudanças](docs/propostas/aquaticos-3.4.0.md) · [estatísticas](docs/reports/aquaticos-3.4.0-presenca.html). JOGAR.cmd/index.html continuam offline; reinicie SERVIDOR.cmd ao atualizar o servidor.
