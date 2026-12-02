# Jogar online com amigos

**Atualização 3.1.0 · 02/12/2026:** A visão privada do próprio jogador inclui suas melhorias de Maré; outros jogadores não recebem esse campo nem a mão. O servidor aplica alvos, custo, reações e limites autoritativamente. Um servidor já aberto mantém o motor carregado: conclua as salas e reinicie SERVIDOR.cmd para usar regras novas. Reiniciar encerra salas em memória.

Revisão 2.9.0 · 30/11/2026. Implementação: [servidor HTTP](../server/index.cjs), [salas e regras](../server/rooms.cjs), [cliente](../src/online.js). Sem dependências npm adicionais; Node.js 22 ou mais recente. O modo offline continua abrindo por `index.html`.

## Abrir o servidor no seu computador

1. Execute **[SERVIDOR.cmd](../SERVIDOR.cmd)**. Também funciona `npm run server` ou `node server/index.cjs` na raiz do projeto.
2. Abra **http://localhost:3000**, escolha **Jogar online com amigos**, informe seu nome e crie uma sala.
3. Deixe o servidor aberto. Ele mostra os endereços da sua rede. Amigos no mesmo Wi-Fi/rede abrem esse endereço, por exemplo `http://IP_LOCAL_DO_ANFITRIAO:3000`; cada um informa seu nome, pesquisa a sala e entra.
4. O anfitrião escolhe **Começar com os jogadores presentes**. A partida sempre tem oito participantes; vagas restantes viram bots. Auras douradas identificam pessoas, enquanto os bots têm a mesma cor de fundo.

`localhost` só funciona no próprio computador. Se o Windows solicitar permissão de rede para Node, permita a conexão na rede usada pelos amigos. Nenhuma regra de firewall ou roteador foi alterada automaticamente. O servidor escuta em `0.0.0.0:3000`; `HOST` e `PORT` podem ser definidos antes de iniciar. O endereço de escuta segue a [API oficial do Node](https://nodejs.org/api/net.html#serverlistenport-host-backlog-callback).

## Amigos fora da sua rede

O servidor já aceita conexões remotas; ainda é necessário que os amigos consigam alcançar seu computador. Uma opção é uma rede privada com Tailscale: instalar nos dispositivos envolvidos, compartilhar a máquina do anfitrião e acessar seu endereço Tailscale na porta 3000. O procedimento de compartilhamento está na [documentação oficial](https://tailscale.com/docs/features/sharing).

Outra opção é disponibilizar o servidor por encaminhamento de porta ou um proxy/túnel que preserve o cabeçalho Host. Isso depende da rede, do roteador e do provedor. O projeto não criou domínio, túnel, conta externa ou acesso público. A lista de salas é a deste servidor; não há um diretório mundial de partidas. Para jogar por nome, todos precisam abrir o mesmo endereço primeiro.

## Regras da sala

- Até oito pessoas, entrada por nome, sem conta. O anfitrião define 5–10 animais por campo e recrutamento de 60 s, 120 s ou sem cronômetro; padrões 7 e sem tempo.
- Ao ficar pronto, compras e movimentos ficam bloqueados até o combate. Quando todos os humanos ativos ficam prontos, o servidor recruta os bots e calcula as lutas.
- No prazo final, descobertas pendentes são escolhidas automaticamente. Sem cronômetro, aguarda-se a confirmação dos humanos conectados.
- Cada cliente pode pausar ou pular seu replay. A próxima rodada espera todos concluírem, com limite de 90 segundos para a exibição do combate.
- Atualizar a página reconecta a mesma pessoa no mesmo navegador/perfil. A identidade fica num cookie de sessão HttpOnly. Outro navegador ou janela anônima cria outra pessoa.
- Uma desconexão tem 60 segundos de tolerância. Depois, o servidor conclui turnos com decisões do bot para a vaga ausente; reconectar recupera o controle. **Sair da sala** libera o vínculo e um bot assume definitivamente durante a partida.
- O anfitrião que sai de uma sala ainda em espera transfere a liderança ao próximo participante. Não há entrada de novos jogadores depois do início.
- Pessoas eliminadas acompanham a partida até o campeão. Ao terminar, saem pelo Menu para abrir outra sala.

Salas e sessões ficam na memória do processo. Encerrar/reiniciar o servidor encerra essas partidas; o arquivo de save offline continua separado e não é sobrescrito pelo online. Salas sem ninguém conectado são removidas após 30 minutos sem atualização. Duas abas do mesmo perfil controlam a mesma vaga.

## Continuidade técnica e teste

O servidor é a autoridade: valida origem, sessão, rodada, proprietário da carta e ações pelo motor. Nunca aceita atributos, ouro, resultado de combate ou identidade de jogador enviados pelo cliente. Mão, loja e descobertas de terceiros não são transmitidas. O RNG real e as próximas ofertas ficam no servidor. Estimativas usam cópias e outro fluxo de sementes no navegador.

Transporte: `GET /api/session`, `GET /api/rooms`, SSE em `GET /api/events`; comandos JSON em `POST /api/rooms/create`, `/join`, `/start`, `/leave` e `/api/action`. Ações usam UID da carta e rodada, evitando que índices antigos operem em outra carta. `revision` ordena snapshots; compras de outra pessoa não reiniciam o replay nem cancelam um arraste local. `externalRecruit` mantém escolhas privadas por participante; o observador canônico do motor permanece `human`.

Arquivos servidos: somente `index.html`, `src` e `assets`. Documentos, código do servidor, saves, fontes de treinamento e evidências locais não são publicados pela rota estática. São aplicados limites de corpo/requisições e verificação de origem; não existe execução remota de comandos. O servidor de amigos é HTTP e não implementa contas, ranking persistente ou hospedagem pública com TLS.

Testes: `node --test tests/online.test.cjs`; navegador: `node balance/verify-options.cjs --playwright CAMINHO`. [Evidência de dois navegadores](reports/verificacao-opcoes-online.json). Inclui busca, entrada, seis bots, descoberta privada, botão pronto, perspectivas de combate, estimativa e reconexão. A conectividade de outro computador/provedor precisa ser conferida nessa rede; testes locais não a demonstram.


Para uma execução iniciada em segundo plano durante o desenvolvimento, o PID e a saída ficam em `outputs/regras-280/servidor.pid` e `servidor.log`. Para encerrá-la, leia o PID e confira que é o processo Node do jogo antes de usar `Stop-Process -Id NUMERO`. O iniciador manual mantém uma janela aberta e pode ser encerrado com Ctrl+C. Encerrar o processo encerra todas as suas salas.


### Leitura tática 2.9.0

`knownBoard` e `knownRound` carregam a observação pública usada pela espionagem; nenhuma compra ou reposicionamento privado atual é transmitido. A interface aceita o servidor 2.8.0 já em execução, cujo `board` durante o recrutamento contém a mesma observação congelada. Assim não é necessário encerrar salas ativas para usar a interface atualizada; o próximo início do servidor fornece também os novos campos. As velocidades e passos são locais, respeitando o limite de 90 segundos da sala. [Guia tático](tatica.md).

Interface 2.9.1 (01/12/2026): a seleção direcionada ocorre diretamente na mesa, com colocação provisória e seta. O cliente envia a jogada completa com alvo ao confirmar; cancelar antes disso não envia o efeito ao servidor. O prazo de recrutamento continua valendo. Estatísticas podem ser abertas/recolhidas dentro da mesa.

Revisão visual 2.9.2: queda de carta após jogada confirmada e auras em camada externa. Prévia, protocolo e regras não mudaram; a carta móvel de ataque/arraste mantém sua aura. [Escopo da conferência dirigida](reports/verificacao-movimento.json); os resultados integrais anteriores foram preservados, sem alegar nova execução do protocolo completo.


Contas 3.2.0: usuário/senha e resultados ficam no servidor, em `.local/accounts.json`, que deve ser preservado nas atualizações e excluído de publicação. Partidas individuais autenticadas também usam sala privada no servidor. [Cadastro, estatísticas, cookies/HTTPS e limitações](contas-e-partidas.md). Reinicie SERVIDOR.cmd para carregar as rotas novas; parar o servidor encerra salas em andamento.

3.3.1: reinicie o servidor após encerrar as salas para carregar a reposição de lojas congeladas e as rotas de contas. O cliente atualizado detecta ausência da API de contas e explica o reinício. Arraste de Maré envia `targetUid` pelo comando de drop já validado pelo servidor; não altera o protocolo nem aceita alvos de outro jogador.

Revisão 3.4.0: motor compartilhado passou a usar Marés por unidade e herança explícita. Contas, opções, privacidade e protocolo de salas preservados; testes e protocolos online atuais passaram. Reiniciar o servidor após atualizar os arquivos.
