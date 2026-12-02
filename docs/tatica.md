# Espiar, posicionar e entender o combate

**3.4.0:** estimativas usam o novo dano do Leviatã e invocações básicas das cinco geradoras comuns. Herança só nas três exceções; não somar contador de Marés como atributo. O resumo continua atribuindo dano ao animal morto e separando herança de auras. [Regras](propostas/aquaticos-3.4.0.md).

**3.3.0:** Aranha dourada prevê Escudo/Peçonha em ambos os vizinhos Insetos; Jaguatirica dourada prevê +2/+2 condicional de cada lado, sem dobrar esse valor outra vez. Posições reais na morte usam a formação anterior ao lote de mortes simultâneas; invocações novas não se tornam alvos retrospectivos.

Guia autoral · 01/12/2026 · interface 2.9.1. Fontes: [módulo tático](../src/tactics.js), [interface](../src/app.js), [servidor](../server/rooms.cjs), [testes](../tests/tactics.test.cjs) e [QA de navegador](reports/verificacao-tatica.json). O motor de regras continua idêntico ao snapshot 2.8.0; não houve alteração de cartas, decisões dos bots ou resultados das partidas.

## Espiar o próximo adversário

Durante o recrutamento, toque em **Espiar [nome]**, no centro da mesa. A loja dá lugar à última formação conhecida, com contagem de Peçonha, Escudo, Varredura, Renascer, Ataque duplo e Provocar. Peçonha, Escudo e Varredura também recebem destaque nas cartas. A formação própria e a mão continuam acessíveis para reorganizar ou jogar cartas; **Voltar à loja** restaura as ofertas.

O registro é o do início da rodada indicada. Não representa compras, vendas, posições ou buffs que o oponente esteja realizando no recrutamento atual. Na primeira rodada normalmente está vazio. O texto das cartas continua importante: uma Aranha pode conceder Peçonha na abertura, mesmo que ela ainda não conste como habilidade ativa no registro. Clique numa pessoa na lateral para inspecionar também sua formação conhecida.

Offline, o módulo lê `botView`; online, recebe somente `knownBoard` e `knownRound`, derivados da mesma observação pública. A interface também aceita o servidor anterior: durante o recrutamento, seu campo público `board` já é a observação congelada. Durante o combate, se esses novos campos não estiverem disponíveis, a inspeção indica ausência de registro; não usa o campo da luta como se fosse a observação anterior. Tooltips da espionagem usam a mesma cópia mostrada, sem consultar atributos privados atuais.

## Prévia ao posicionar

Ao arrastar ou mover pelo teclado, uma linha marca a inserção; os destinatários ficam iluminados e exibem o bônus de posição previsto. A prévia se aplica a **Husky, Lobo Alfa, Cérbero, Aranha, Jaguatirica e Roc**, inclusive quando mover outro animal muda os vizinhos ou as duas primeiras Aves. Considera família, criaturas universais, douradas, ecos presentes e limite de atributos. Mostra separadamente Ao jogar, fim do turno, início e efeitos condicionais ao morrer.

Reposicionar um Husky que já está no campo não repete Ao jogar. Jaguatirica aponta o primeiro aliado à direita na formação proposta, mas a morte real pode atingir outro sobrevivente; o Tatu também precisa sobreviver para repetir o efeito. A prévia não sorteia alvos e não executa ações no motor. Não é uma projeção de todos os buffs da composição: reações a jogadas, efeitos sem posição e mudanças provocadas pela batalha continuam seguindo seus textos.

No celular, segure brevemente antes de arrastar; deslizar imediatamente continua rolando a fileira. **Escape**, soltar fora de um destino válido ou cancelar remove a prévia sem comprar, gastar, mover ou melhorar cartas. Durante a prévia, o aviso anterior é recolhido para não cobrir os bônus.

## Velocidade, pausa e avanço

Os controles ficam entre as formações, com **1×, 2× e 4×**, **Pausar/Continuar**, **Próximo ataque** e **Pular**. Em telas horizontais baixas ficam ao lado da estimativa. A velocidade é uma preferência local, independente do save, das regras e da velocidade escolhida pelos outros jogadores.

Pause e use **Próximo ataque** para resolver um golpe e suas consequências — escudos, mortes, invocações e buffs — antes de parar na próxima abertura de ataque. O segundo golpe de Ataque duplo é um passo próprio. Pausar durante um movimento interrompe também a animação; retomar ou avançar a conclui. Pular limpa efeitos pendentes e mostra o resultado já calculado. Áudio acompanha o impacto, e pausa/pular interrompem sons pendentes.

A preferência do sistema por movimento reduzido conserva o comportamento anterior: a luta vai diretamente ao resultado. No online, os controles afetam apenas o replay local; a sala mantém o limite de 90 segundos para avançar a fase. Eles não pausam o servidor nem mudam o resultado.

## Resumo da luta

O resultado permanece por **cinco segundos**, com a maior fonte de dano de cada lado, invocações, retornos por Renascer e até três destaques de habilidades. **Menu → Último combate** reabre os detalhes, incluindo outras fontes de dano, buffs por origem e descobertas futuras. Esse resumo fica disponível na sessão atual da página; iniciar outra partida ou recarregar a página não conserva um histórico de resumos.

Definições usadas pelo relatório:

- **Dano efetivo às criaturas:** vida retirada, limitada à vida que existia antes do golpe; inclui retaliações e a vida eliminada por Peçonha. Não é o dano ao guardião nem ataque impresso. Invocações também podem ser a maior fonte de dano. Uma criatura morta, como Leviatã, continua recebendo crédito pelo suspiro quando sua origem está registrada.
- **Abates por Peçonha:** mortes nas quais o dano normal daquele golpe seria insuficiente e a Peçonha foi necessária. Escudo bloqueado não conta.
- **Varredura:** apenas o dano efetivo aos vizinhos, excluindo o alvo principal.
- **Invocações / Renascer:** contadores separados, por evento realizado; não contam criaturas impedidas por campo cheio nem snapshots repetidos.
- **Melhorias:** deltas registrados na proveniência durante o combate, separados por fonte; excluem a herança dos atributos de recrutamento ao invocar. Não são atributos simultâneos nem parte do cálculo da chance de vitória.
- **Origem ausente:** replays que não identificam a fonte de algum dano, como reações de Moreia, conservam esse total como “sem fonte registrada”. Não atribuir o dano ao atacante seguinte. Replays sem eventos indicam cobertura insuficiente.

Os destaques descrevem eventos que ocorreram. Não são ablações nem demonstram que uma habilidade isolada causou a vitória. A [força mobilizada e as chances](opcoes-e-combate.md) continuam sendo estimativas calculadas antes da reprodução.

## Saldo de ouro

O orçamento por rodada não limita o saldo. **10 ouros + quatro vendas comuns = 14 ouros disponíveis**, online e offline. Na próxima rodada, a sobra é substituída pelo orçamento normal: 10 quando já atingido. Ganhos permanentes da Capivara continuam válidos, podendo elevar esse orçamento. Não há acúmulo automático dos quatro ouros extras.

## Verificação e manutenção

`node --test tests/*.test.cjs` cobre observações congeladas, privacidade, prévias, ecos, ouro, atribuição de dano, controles e economia. `node balance/verify-tactics.cjs --playwright CAMINHO` confere desktop, celular em pé e horizontal: espionagem, reordenação, mouse/toque CDP, cancelamento, passos, velocidades, resumo e reabertura. Capturas ficam em `outputs/tatica-290/interface`. Emulação de toque não substitui teste em aparelho físico.

Ao mudar efeitos posicionais, revise a lista acima e compare a prévia com o motor. Ao mudar eventos de combate, revise fontes, agrupamento de golpes e escudos, mortes simultâneas, retornos e deltas de buffs. Preserve o RNG e os estados originais. Não atualize os hashes de evidência de navegador sem executar a verificação pertinente; não repita simulações de equilíbrio por mudanças somente de apresentação.

## Interface 2.9.1 — 01/12/2026

- Dicionário: seletor Todos os níveis / 1–6, combinado com busca e família. O filtro de nível não se aplica ao glossário de habilidades.
- Estatísticas: botão recolhível à esquerda, dentro da mesa. Na compra exibe o último combate da sessão; durante a luta abre as estimativas. Mantém a escolha de aberto/fechado entre fases e os controles de velocidade acessíveis.
- Ao jogar direcionado: a carta aparece provisoriamente na posição escolhida, os alvos elegíveis recebem destaque e uma seta curva acompanha o ponteiro. Clique/toque confirma; botão direito, Escape ou Cancelar devolve a carta à mão sem aplicar o efeito. Tab/Enter também selecionam o alvo. Autoalvo continua permitido somente quando a regra da carta o permite.
- A colocação provisória existe apenas na apresentação: o estado real só muda ao confirmar. O servidor continua validando a ação completa. Não altera RNG, atributos, recursos, regras, cartas ou bots; nenhum novo estudo de equilíbrio é necessário. Durante a escolha, outras movimentações e ações econômicas ficam bloqueadas; o prazo da rodada continua correndo.

Revisão visual 2.9.2: queda de carta após jogada confirmada e auras em camada externa. Prévia, protocolo e regras não mudaram; a carta móvel de ataque/arraste mantém sua aura. [Escopo da conferência dirigida](reports/verificacao-movimento.json); os resultados integrais anteriores foram preservados, sem alegar nova execução do protocolo completo.

## Interface 2.9.3 — 01/12/2026 — consulta compacta

O painel Estatísticas mantém a preferência de aberto/fechado nas rodadas seguintes e ao recarregar o navegador, usando `tableStatsOpen` nas preferências locais. Não faz parte do save nem das regras da sala. O painel tem até 290 px de largura e 230 px de altura (150 px em telas baixas), com rolagem quando necessário. Durante a compra mostra dano total, invocações, retornos e principal fonte de dano de cada lado; **Ver detalhes** abre o relatório completo. Durante o combate mantém chances e força mobilizada expansível. A preferência não cria um resumo quando ainda não houve combate.

O Dicionário separa **Cartas** e **Composições**. As 14 sugestões têm duas ou três cartas obrigatórias e opções suplementares, com retratos pequenos clicáveis e nível. Obrigatórias significa núcleo da sugestão específica, não requisito para toda variante viável. Suplementares não devem ocupar todas as vagas simultaneamente: incluem peças de combate e cartas para jogar/vender. Busca por nome, carta, família ou plano funciona na aba; o filtro por nível continua exclusivo da consulta de cartas.

Os núcleos editoriais estão em `compositionKeys` no app. Não alteram `STRATEGIES`, classificação estatística, política dos bots ou motor. As sugestões menagerie continuam identificadas como misturas de famílias. Ao mudar habilidades, revisar a relevância de obrigatórias e suplementares, não apenas os nomes. Sem novas simulações de equilíbrio nesta revisão.


Integração 3.2.0: descrições recebem as cores das auras, sem alterar prévias/resumo/replay. As opções de vida e renda não criam novos efeitos posicionais. [QA dirigido e limites](contas-e-partidas.md); os protocolos integrais anteriores mantêm fontes históricas.

3.3.1: durante arraste, a prévia posicional só é reconstruída quando o destino muda. Maré usa alvo direto realçado em azul e não insere uma criatura nem exige espaço no campo. A regra de posição e os bônus das cartas permanecem os da 3.3.0.
