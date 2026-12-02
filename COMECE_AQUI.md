# Comece aqui — continuidade do projeto

**02/12/2026 · versão 3.4.0.** [Aquáticos fortalecidos e invocações revisadas](docs/propostas/aquaticos-3.4.0.md). Polvo T3, Orca +1/+1, Moreia duas Marés por efeito, Arraia sem limite e Kraken +2/+2. Leviatã causa 3 + 2 por Maré usada nele (dourado 6 + 4). Formiga/Abelha/Filhote/Coiote/Flamingo invocam corpos básicos; somente Baleia/Rainha/Lobo Ancestral declaram herança.

[128 lobbies de bots](docs/reports/aquaticos-3.4.0.md): 12 campeões Aquáticos em 123 formações finais; menageries 85/128. 3995 Marés usadas; zero alertas auditados. [Presença por carta/fase](docs/reports/aquaticos-3.4.0-presenca.html) inclui compras, jogadas e participação no percurso dos campeões. [36 controles](docs/reports/aquaticos-3.4.0-controlado.md) separados, com 4608 confrontos de bancada. 300 testes e seis protocolos de interface passaram. Nenhuma afirmação de equilíbrio humano ou de efeito causal de uma carta.

Entrada atual para outro chat: índice da área → proposta 3.4 → relatório pertinente. Históricos 3.3.1/3.3/anteriores permanecem com suas fontes. Saves sem contagem de Marés são aceitos e não recebem contagem retroativa inventada.

**02/12/2026 · versão 3.3.0.** Dez [propostas de douradas/Marés](docs/propostas/douradas-mares-v2.md) aplicadas. Camarão T2 gera uma Maré por outro Aquático jogado (duas dourado); Orca/Polvo não param em +5/+5. Caranguejo, Aranha, Jaguatirica, Leoa, Raposa Ártica e Leviatã têm douradas próprias. A descoberta da tripla reserva a vaga antes das gerações. [Todas as habilidades](docs/habilidades.md) · [evidência funcional](docs/reports/verificacao-douradas.json).

[Referência estatística 3.3](docs/reports/douradas-mares-3.3.0.md): 64 lobbies, seeds 15300001–15300064, execução `20261202141549703-1c87f8`, 512 participações, zero alertas. Camarão entregou 417 Marés. Aquáticos: zero campeões em 22 formações finais; menageries 42/64. Não há paridade demonstrada. Soma campeã permanente média 229,25; maior criatura 36,17%. Não atribuir causalidade comparando diretamente as seeds diferentes da 3.1.

284 testes passaram. Nova arte, catálogo/histogramas e prévias atualizados. IDs antigos e save v1 preservados; pesos PPO e estudos anteriores continuam históricos. Nenhum treino novo. As seções seguintes incluem histórico identificado por versão.

**02/12/2026 · versão 3.2.0.** [Contas, estatísticas e criação de partidas](docs/contas-e-partidas.md): abas Jogar/Minha conta, usuário/senha (aceita `123`), vida padrão 40, renda padrão 10 e níveis individuais dos sete bots. Habilidades usam as cores das auras. Login exige o servidor; `index.html` continua offline. Reinicie o servidor para carregar as rotas novas.

Validação: 268 testes e quatro lobbies funcionais integralmente arquivados; uma seed pareada reproduziu cada estado da versão anterior nos padrões 40/10. [QA dirigido histórico 3.2](docs/reports/verificacao-contas.json). Na entrega 3.2, os seis protocolos visuais 3.1 foram herdados como históricos. A 3.3 os reexecutou; suas cópias anteriores permanecem em docs/reports/historico/3.2.0.

## Situação atual e pendências

**Laboratório controlado, 02/12:** [dashboard de custo, escala e vida](docs/reports/laboratorio-composicoes.html), [resumo](docs/reports/laboratorio-composicoes.md) e [método](docs/laboratorio-composicoes.md). Quatro roteiros sem decisões dos bots, 72 lobbies integrais e 4.608 confrontos de bancada. Ofertas garantidas com custo de procura declarado; vida dos lobbies e escala sem combate são separadas. Motor congelado SHA 7a865ae6f86d73f81a5c4a3e0e402775a655176127e62a305064761713d3f3bd, anterior às alterações paralelas posteriores. Não substitui as coortes de bots nem valida equilíbrio humano.

Entrada curta para outro chat: [índice raiz](index.md) → índice da área → seção pertinente de [manutenção](docs/MANUTENCAO.md). A versão local e a coorte de bots atuais são 3.4.0. Estudos 3.0/3.1 e QA de contas 3.2 mantêm suas fontes originais; não misturar coortes.

- [Habilidades vigentes](docs/habilidades.md): 93 definições normais/douradas, geradas do motor e consultáveis por ID. `node scripts/cards-reference.cjs --card caranguejo` evita ler o catálogo inteiro.
- [Revisão de triplas/Marés](docs/propostas/douradas-mares-v2.md): dez itens **aprovados e implementados**. C01–C92 preservam a fotografia anterior. A próxima revisão deve partir das habilidades atuais, não da coluna histórica.
- Organização documental: 26 índices, [mapa de cobertura](docs/indices.json), atualização seletiva e verificação automática. Consulte apenas o assunto necessário.
- Preserve contas/opções 3.2. Há também um laboratório de composições separado, em `balance/laboratorio`; não misturar seus protocolos controlados com a coleta de bots 3.3.

Os tópicos seguintes são consulta detalhada e histórica; não precisam ser carregados a cada tarefa.

**02/12/2026 · versão 3.1.0.** Leia [AGENTS.md](AGENTS.md), [manutenção](docs/MANUTENCAO.md) e o último [progress log](docs/PROGRESS_LOG.md). Aquáticos usam Marés; Aves têm abertura útil, crescimento por jogadas e pivôs. IDs, save offline, entrada index.html e retratos foram preservados.

**Histórico — 01/12/2026 · versão 2.9.3.** Leia [AGENTS.md](AGENTS.md), [manutenção](docs/MANUTENCAO.md) e o último [progress log](docs/PROGRESS_LOG.md). Esta versão compacta as estatísticas, preserva sua preferência de exibição e separa composições em uma aba com obrigatórias/suplementares, preservando a espionagem da formação conhecida, prévias de posição, resumo de combate e reprodução 1×/2×/4× com avanço por ataque. Regras, cartas e política dos bots permanecem idênticas à 2.8.0; as estatísticas dessa referência foram preservadas.

## Referência anterior — 3.1.0

[Alterações dos Aquáticos/economia](docs/propostas/mares-3.0.0.md) · [alterações das Aves](docs/propostas/aves-3.1.0.md) · [64 lobbies integrados](docs/reports/familias-3.1.0.md) · [histograma e catálogo](docs/reports/catalogo.html). Foram 262 testes aprovados; seis protocolos de navegador verificam jogo, áudio, tática, salas e Marés em desktop/celular emulado.

Os registros completos estão em `simulador/execucoes/gui/20261202052956877-6edbb1`: 64 lobbies, seeds 15100001–15100064, 512 participações, zero alertas auditados. Oito bots Adaptativos Famílias, sete vagas. Aves/retorno: 6 campeões em 32 composições finais; Aquáticos: oito composições finais, nenhuma campeã. Isso não prova paridade com o topo. A baixa exposição exige analisar decisões dos bots e os registros antes de alterar mais números.

A coleta [Marés 3.0, anterior às Aves](docs/reports/mares-3.0.0.md) permanece separada. Os estudos 2.8.0 abaixo são históricos e não representam as regras novas. Snapshots e hashes estão preservados. Não iniciar novos estudos com os coletores antigos: usar a [GUI integral](simulador/GUI.md) ou `node balance/mares/run.cjs`.

## Jogar

**Estrategista v2 (02/12):** [pesquisa e continuidade](docs/estrategista-v2.md), [resultados e intervalos](docs/reports/estrategista-v2.md) e [dashboard](docs/reports/estrategista-v2.html). 224 lobbies de desenvolvimento e 240 reservados, com regras Marés congeladas e replays integrais. Melhor colocação contra a v1, sem superioridade sobre todos os fortes; permanece experimental. Esta coorte não valida as alterações posteriores de Aves/Famílias.


**Estrategista v1 (02/12):** sexta política na [GUI](simulador/GUI.md), sequências e ciclos sem composição-alvo. [Regras e continuidade](docs/estrategista.md); [avaliação reservada de 160 lobbies](docs/reports/estrategista.md). Oito pilotos separados, fontes e partidas integrais preservadas. Resultado desfavorável frente ao Adaptativo; não promover esta v1. Sem substituir o bot do jogo normal.

**Simulador com GUI (01/12):** abra [ABRIR_SIMULADOR.cmd](simulador/ABRIR_SIMULADOR.cmd). Escolha oito bots entre oito políticas, quantidade de lobbies, seeds, regras, campo e paralelismo. Sem IA/tokens durante a execução; registros integrais, TXT/CSV, métricas por bot/carta, histogramas e inspetor de rodada. [Guia e significado de cada índice](simulador/GUI.md). Três testes focados passaram, incluindo parada/retomada e equivalência sem instrumentação; QA visual/funcional em desktop/celular. Somente partidas de verificação, sem novo estudo de equilíbrio. Fontes e replays por execução em `simulador/execucoes/gui`, preservados localmente.

**Cartas no percurso (01/12):** [histogramas individuais](docs/reports/cartas-percurso.html) e [método/continuidade](docs/cartas-percurso.md). Reanálise dos 80 lobbies com mão/campo e dos 200 + 300 Exploradores com campo, sem novas partidas. Taxas por exposto e campeões que já não tinham a carta no final; compras exatas não estão nos registros antigos. Gerador/base portáteis preservados. Próximas coletas devem salvar a partida inteira.

**Explorador v1 (01/12):** [dashboard 200 + 300](docs/reports/explorador.html) e [método/continuidade](docs/explorador.md). Um novo bot, quatro Adaptativos e três Tradicionais. Desenvolvimento: 46/200 vitórias, 194 decisões explícitas do assistente; demais ações por scripts. Avaliação congelada: **67/300 (22,33%)**, frente a 19,42% por participação Adaptativa; diferença ainda inconclusiva. Dezessete composições finais reconhecidas, 133/300 fecharam algum núcleo; **235 testes passaram**. Não é RL; política experimental separada do jogo normal.

**Laboratório Arquiteto v1 (01/12):** [dashboard 3/3/2](docs/reports/arquiteto.html) e [método/continuidade](docs/arquiteto.md). Foram 80 lobbies reservados e 233 testes passaram. A política nova foca núcleos, expectativa de loja e ciclos econômicos, mas ficou pior que o Adaptativo atual nesta amostra. Ela permanece experimental; regras e bots normais da versão publicada estão preservados.

- Offline: [index.html](index.html) ou [JOGAR.cmd](JOGAR.cmd), sem servidor.
- Online: [SERVIDOR.cmd](SERVIDOR.cmd), depois http://localhost:3000 → Jogar online com amigos. Criar/buscar sala, informar nome, esperar amigos e iniciar; vagas restantes são bots. [Conexão pela rede/internet e limitações](docs/online.md).
- Campo de 5 a 10 animais, padrão 7. Recrutamento de 60 s, 120 s ou sem tempo, padrão. Escolhas expiradas são resolvidas automaticamente. [Regras e estimador](docs/opcoes-e-combate.md).

A revisão de movimento 2.9.2 foi preservada; seu [relatório dirigido](docs/reports/verificacao-movimento.json) é histórico. A 2.9.3 reexecuta os cinco protocolos integrais de interface, incluindo a nova consulta.

Esta atualização inclui filtro por nível, estatísticas recolhíveis na mesa e seleção de Ao jogar diretamente no campo com seta curva/cancelamento. Consulte [interface](docs/interface.md).

## Histórico anterior à 3.1.0

**Interface 2.9.0:** Espiar troca a loja pela formação conhecida no início da rodada, mantendo seu campo editável. Bônus de posição aparecem durante o arraste. O resumo de cinco segundos destaca fontes de dano, invocações e habilidades e pode ser reaberto no Menu. Há 1×/2×/4×, pausa real e próximo ataque. Ouro acima do orçamento já funcionava; o exemplo 10 + quatro vendas = 14, retornando a 10, agora tem regressão online/offline e texto explícito. [Guia, definições e limites](docs/tatica.md). Motor sem alterações; nenhuma nova coleta de equilíbrio.

**Regras 2.8.0, preservadas:**

Coruja e Libélula descobrem ao jogar; Água-Viva e Dragão de Areia preparam descobertas ao morrer para a próxima taverna. Sempre escolher uma entre três, até T2 da família, sem a própria geradora. Douradas/eco repetem escolhas e respeitam dez vagas de mão. [Antes/depois das quatro cartas](docs/propostas/economia-2.8.0.md). Mantidos 84 recrutáveis + sete fichas; as outras 87 definições não mudaram. A [revisão v1](docs/propostas/implementacao-v1.md) e a [comparação 2.5→2.7](docs/reports/cartas-comparacao.md) são históricas.

Imagens têm espaço reservado; descrições longas são prévias com “Ler carta”. Clique/toque abre o texto inteiro e as origens dos buffs. As dez auras aprovadas permanecem. Em combate, o canto esquerdo mostra chances e menor/maior soma mobilizada observada em 256 simulações, incluindo invocações e buffs. Não são limites garantidos, dano causado nem soma permanente.

O servidor Node usa o mesmo motor. Compras, recursos, prazos e resultados são autoritativos; mão/loja/descobertas ficam privadas. Pessoas têm borda dourada, bots têm fundo uniforme. Atualizar a página reconecta; sair entrega a vaga a um bot. Salas são mantidas em memória; reiniciar o processo as encerra. O save offline não é sobrescrito.

## Evidências históricas 2.8.0 — protocolos separados

| Protocolo | Amostra |
| --- | --- |
| [Fases e composições](simulador/resultados/analise-fases.md) | 80 lobbies, seeds 8400001–8400080; 7.223 jogador/rodadas, 1.131 rodadas e 3.710 combates. Zero alertas; 13.936 diagnósticos separados. |
| [Lobbies auditados](simulador/resultados/index.html) | 28 lobbies, seeds 8200001–8200028; 396 rodadas e 1.291 combates integralmente auditados, zero alertas/desempates. |
| [Limites 5–10](docs/reports/limites-campo.json) | Quatro lobbies por limite, 24 no total, seeds 9000001–9000024; 1.116 combates auditados, zero alertas. Cobertura funcional. |
| [Bots 4 × 4](docs/reports/bots.md) | 12 pares de seeds 8800001–8800012, 24 lobbies; regras iguais, 1.095 combates auditados. 24 campeões adaptativos, zero tradicionais. Amostra menor que a histórica; não demonstra equilíbrio entre classes. |
| [Focal](docs/reports/partidas-completas.json) | 64 partidas, seeds 8600001–8600064; 738 rodadas, zero estados inválidos/desempates. Encerra na colocação do observador. |
| Testes históricos | 230 testes passaram na referência 2.8.0; a saída atual foi substituída pelos 262 testes da 3.1.0. Incluem partidas online completas, privacidade, prazos, reconexão, capacidades, regras de cartas e estimador. |
| [Tática](docs/reports/verificacao-tatica.json) | Quatro telas; espionagem sem revelar mudanças, reordenação, prévia por mouse/toque emulado, cancelamento, 1×/2×/4× e passos, resumo e reabertura. |
| [Interface/online](docs/reports/verificacao-opcoes-online.json) | Quatro tamanhos; dez cartas, imagens uniformes, texto integral, chances e duas sessões reais de navegador. Sem erro JS/overflow nos cenários. |

64/80 campeões foram menagerie (80%). Soma campeã média 251,1; ainda há concentração. Os números não provam melhora causada pelas quatro descobertas nem equilíbrio humano. A amostra usa sete vagas; variantes 5–10 só têm validação funcional. [Painel](simulador/resultados/composicoes.html) separa mecanismo/família, menagerie e núcleos híbridos; [cartas por fase](simulador/resultados/fases.html) inclui participação antes da venda.

## Arquivos e reprodução

Motor histórico 2.8.0, inalterado na interface 2.9.0: [snapshot 2.8.0](balance/baselines/2.8.0.cjs). O SHA está nos relatórios. Baseline tradicional com as mesmas regras: [2.8.0-tradicional.cjs](balance/baselines/2.8.0-tradicional.cjs). Não misturar com o controle histórico 2.7.0.

Brutos locais: `simulador/execucoes/regras-280-8200001-28`, `regras-280-8400001-80`, `limites-280-9000001`; comparação de bots em `outputs/bots/validacao-8800001-12.json`. Cada coleta conserva o motor executado. [Método](simulador/METODO.md), [fases](simulador/FASES.md) e [composições](simulador/COMPOSICOES.md) descrevem formatos e denominadores. [Histórico 2.7.0](docs/reports/historico/2.7.0/README.md) preserva as amostras maiores anteriores.

Ferramentas: `node --test tests/*.test.cjs`, `node balance/verify-rule-lobbies.cjs`, `node balance/verify-options.cjs --playwright CAMINHO`, verificadores de UI/feedback/áudio, `node scripts/docs-check.cjs`. Depois da revisão documental: `node scripts/docs-check.cjs --write` e `node scripts/package.cjs`. Catálogo/histogramas: `node balance/turn-report.cjs` e `python balance/plots.py --revision turns`. Interpretação atual: `node balance/release-report.cjs`.

O [PPO](aprendizado/CONTINUIDADE.md) continua histórico 2.4.3, sem novo treino. Pesos antigos não são atuais. Servidor e simulador não compartilham o estado das partidas reais; a previsão não concede recompensas. O próximo chat deve começar pelos resumos, preservar históricos e não interpretar os novos testes como autorização para outras mudanças de balanceamento.

Não foi configurado acesso público, túnel, domínio ou firewall. Teste real entre redes/provedores continua dependente da conexão escolhida pelo usuário. O código e o iniciador estão prontos para hospedar; [instruções](docs/online.md). Originais, replays, experimentos e pesos históricos permanecem locais, fora do pacote limpo do GitHub.

Envio ao GitHub: [guia passo a passo](docs/github.md); use a pasta original com `.gitignore` para Git e `dist/upload` para upload manual. Auditoria: `node scripts/github-check.cjs`.
