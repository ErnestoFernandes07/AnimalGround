# Roteiro obrigatório de manutenção

**Revisão 3.4.0:** invocações básicas por padrão; herança exige `inheritSummonBuffs: true` e descrição própria normal/dourada (Baleia, Rainha e Lobo Ancestral). Nunca acrescentar herança genericamente pelo gatilho. Testar todas as geradoras, douradas, auras vivas e Renascer. `tidesReceived` conta usos reais, soma na tripla, não transfere a invocações e zera no Renascer; saves sem contador não têm passado inventado. Polvo é T3; Arraia não usa mais o limite de três. [Contrato aplicado](propostas/aquaticos-3.4.0.md).

**Revisão 3.3.0:** dez propostas aplicadas; [registro](propostas/douradas-mares-v2.md). Normal/dourada: manter `GOLDEN_TEXT` por efeito, nunca substituir todos os números por regex. Triplas reservam uma vaga temporária antes de efeitos próprios; testar humanos, projeções e recrutamento externo. Marés podem chegar ao limite técnico 9999; preservar limites de reação. Novas douradas posicionais exigem atualizar `tactics`, estimadores/ordenação do bot e testes de mortes simultâneas.

Tipo: orientação autoral. Revisão: **02/12/2026 · 3.2.0**. Consulte este arquivo antes e depois de cada alteração. As [instruções do projeto](../AGENTS.md) exigem essa consulta; o [manifesto](manifest.json) registra as fontes e versões revisadas. Não há monitoramento em segundo plano: a próxima execução do verificador identifica divergências.

## Consulta econômica e índices para outros agentes

Comece no [índice raiz](../index.md) e depois no índice da área. Leia apenas a seção pertinente deste roteiro e as últimas entradas relevantes do log; o histórico completo não é etapa obrigatória. Use IDs estáveis de cartas/funções e `rg -n` nos arquivos selecionados. Para uma carta, `node scripts/cards-reference.cjs --card ID`; para descobrir o ID, `--list`. [Todas as habilidades](habilidades.md) é um derivado de consulta, não uma segunda implementação.

Após alterar algo, revise o índice local: finalidade, arquivos de entrada, dependências, status de proposta/versão e limitações. Se mudar a navegação, atualize também o pai. Não copie tabelas completas para os índices nem reescreva um índice sem mudança necessária. Registre novas áreas em [indices.json](indices.json); pastas homogêneas e snapshots podem ser cobertos pelo pai. `node scripts/indexes-check.cjs` verifica cobertura e links entre pais/filhos. O `docs-check` resume falhas por padrão; use `--details` somente para investigar a diferença completa.

Os índices são autorais e curtos; o catálogo de habilidades é extraído automaticamente. Ao mudar o motor, execute `node scripts/cards-reference.cjs`, revise os textos normais/dourados e o JSON, depois `node scripts/cards-reference.cjs --check`. Ao mudar só a documentação, não rodar partidas, treinos ou protocolos de navegador. Atualize o progress log e o manifesto após revisar os derivados pertinentes. Não use `--write` para esconder mudanças simultâneas de outro chat; registre a pendência se o verificador global não passar.

| Mudança | Revisar também |
| --- | --- |
| Carta, habilidade, tripla ou Maré | Motor; textos normal/dourado e habilidades.md; alvo e cancelamento; auras; prévia de posição; save/exportação; servidor; bot/adaptadores; testes; estratégias; catálogo e estatísticas por fase. |
| Quantidade de cartas/novo animal | Além da linha anterior: ID/compatibilidade, arte e manifesto, geradores, universo de loja/descoberta, features de aprendizado e contagens derivadas. |
| Ouro base, vida inicial, tamanho do campo ou tempo | Normalização e saves; HUD/opções offline/online; limite da Capivara quando ouro base muda; política dos bots; estimador; protocolo de simulação e interpretação das estatísticas. |
| Bot ou classificador de composição | Regras comuns, orçamento/privacidade/RNG, treinamento separado, snapshots, novas seeds, menagerie separada e registros integrais. |
| Arte/interface | Direção visual, enquadramento, contornos/estados, acessibilidade e QA dos cenários afetados; o índice Markdown em src/assets não altera a assinatura executável do jogo. |
| Apenas índices/documentação | Links, cobertura, origem/hash, status de aprovação, índices pai/filho e progress log. Não repetir simulações. |

A lista detalhada abaixo continua sendo a referência de implementação. Leituras em `docs/propostas` exigem conferir o status: **pendente** é sugestão, **aprovado** autoriza somente os itens aceitos e **implementado** deve apontar para os efeitos/testes reais.

## Antes de editar

Para novas coletas com interface, revisar [GUI.md](../simulador/GUI.md), `simulador/app` e seus testes. A GUI tem contrato próprio e políticas versionadas sob regras comuns, snapshots por execução, compras reais e retomada sem sobrescrita. Os testes incluem lobbies funcionais, controle sem instrumentação e regeneração sem jogar; isso não é nova evidência de equilíbrio. Ao mudar o motor, conferir os adaptadores e preservar os runtimes anteriores. Ao mudar só relatórios/documentação, reextrair registros existentes, sem repetir partidas.

Para estatísticas individuais históricas, consultar [percurso das cartas](cartas-percurso.md), base portátil e gerador. Não chamar presença antiga de compra. Regenerar pela base não requer partidas. Toda nova coleta deve preservar recrutamento, transições, combates, RNG, fontes e hashes. O protótipo `registro-integral.cjs` foi validado somente com fixtures; a GUI posterior usa outro coletor, validado com partidas funcionais.

Para o Explorador, revisar [protocolo 200 + 300](explorador.md), manifesto/snapshot congelados, configurações R0/R1/R2, decisões assistidas e dashboard. Preservar os hashes das fontes; uma pesquisa posterior requer outra versão e novas sementes reservadas. Não ajustar pelos 300 resultados nem chamar buscas internas de treinamento neural. Os arquivos brutos e fontes arquivadas ficam em `outputs/explorador`; alterações apenas no relatório não exigem repetir partidas.

Para a política experimental Arquiteto, revisar [método](arquiteto.md), chaves congeladas, gerador e snapshot v1, runner 3/3/2, relatório e QA. Não sobrescrever o snapshot v1 nem ajustar pelos testes reservados; preservar sementes, regras comuns e denominadores por participação/combate. O experimento não substitui o relatório da política normal.

1. Leia as últimas entradas do [progress log](PROGRESS_LOG.md) e o documento da área afetada.
2. Localize a regra com `rg` em `src/engine.js` e a apresentação em `src/app.js`/`src/card-ui.js`. Confira saves antigos, douradas, ecos e efeitos temporários antes de escolher a implementação.
3. Execute `node scripts/docs-check.cjs` para identificar documentação ou dados já desatualizados. Não confunda uma pendência anterior com a mudança atual.
4. Preserve as imagens originais e resultados históricos. Confirme o caminho antes de mover arquivos. O ponto de entrada `index.html` deve continuar abrindo offline.
5. Ao discutir balanceamento, consulte a [proposta numerada v1](propostas/cartas-v1.md). Ela foi aprovada e aplicada na 2.7.0; o [registro de implementação](propostas/implementacao-v1.md) conserva o antes/depois. Preserve os números usados pelo usuário, registre decisões e separe hipóteses de mudanças implementadas; não reapresente simulações antigas como validação dos números propostos.

## Dependências que precisam ser revisitadas

| Alteração | Revisar e atualizar |
| --- | --- |
| Ambiente de aprendizado, pesos, recompensas ou PPO | Máscaras e privacidade, descobertas por jogador, gradientes, retomada, quatro bots fixos, sementes separadas de treino/validação/teste, contadores reais, relatório e modelo compatível. Não publicar resultados de outra versão como atuais nem escolher pesos pelo teste final. Preserve dados/pesos históricos com snapshot verificável do motor, aviso no relatório e incompatibilidade explícita; não retreine nem remapeie hashes para esconder uma mudança de regras. |
| Nova carta, atributo, tier, família ou habilidade | Motor, descrições normal/dourada, estratégia e bot, testes relevantes, catálogo, histogramas, atributos por tier e simulação de partidas. |
| Gatilho, multiplicador, escolha ou invocação | Ordem das ativações, cancelamento, capacidade de mão/campo, limites, duração, histórico de buffs e eventos do replay. |
| Combate, economia ou política dos bots | Regressões, partidas completas com novas evidências, hash do motor, intervalos e ressalvas no relatório. |
| Busca dos bots convencionais | Revisar [bots.md](bots.md): privacidade, RNG isolado, projeções, financiamento, triplas/descobertas, posição, limite de ações e tempo. Preservar baseline; comparar 4 × 4 com lugares invertidos, mesmas regras e sementes reservadas. Não converter simulações de busca em contadores de treinamento. |
| Nomes, versões ou seleção de bots de referência | Revisar [catálogo e comandos](bots-referencias.md), registro JSON, hashes dos snapshots e `tests/bot-references.test.cjs`. IDs existentes não podem apontar para código novo. Uma nova regra requer um conjunto compatível e controle explicitamente adaptado. O comparador histórico não depende do motor editável da raiz. |
| Nova habilidade básica | Glossário e marcadores em `src/card-ui.js`, auras externas sem alterar o formato da carta, camadas combinadas e estados concedidos/consumidos, efeitos em telas pequenas. Ecos não precisam de contorno. |
| Melhoria de ataque/vida ou habilidade concedida | Fonte e duração no motor, deltas reais do replay, animação, descritivo, triplas, invocações e salvamento. |
| Nova arte ou alteração da imagem | Prompt/overrides, PNG local, revisão visual, WebP, manifesto de arte, enquadramento e catálogo. |
| Espionagem, prévia e resumo de combate | [Tática](tatica.md), `src/tactics.js`, observações públicas antigas versus compras atuais, tooltip da mesma cópia, gatilhos/douradas/ecos/capacidade, atribuição de dano simultâneo e de fontes mortas, sobrevida da fonte, origem desconhecida, etapas e cancelamento do replay. Ao adicionar efeito de posição, revisar a prévia e compará-la com o motor. |
| Layout, controles ou acessibilidade | Desktop, celular em pé e deitado, teclado, toque, movimento reduzido, pausa/pular, ausência de sobreposição e erros de JavaScript. |
| Sons e preferências de áudio | Assinaturas das cartas/douradas, confirmação só após ação aceita, teclado/toque, cancelamento/alvo, impacto único, replay antigo, pausa/pular, aba oculta, desbloqueio por gesto, mute/volume persistentes, ausência de Web Audio, limite de vozes e pacote offline. Manter áudio separado do RNG e do save. |
| Simulador ou nova medição | Lobbies completos até o campeão, exposição das estratégias, permanente versus combate, definicão de predominância, teste do auditor, TXT curto, fonte/hash/seed, relatório e ponto de entrada do próximo chat. |
| Equilíbrio por fase, chaves ou pivôs | Revisar [FASES.md](../simulador/FASES.md), detectores dos 14 núcleos legados e das 19 composições observadas, frequência por turno, cartas vendidas, concentração, oportunidades dos ecos, denominadores/censura e testes pareados. Não tratar presença ou soma de atributos como poder causal. |
| Classificação de composições | Atualizar `simulador/composicoes.cjs` e o catálogo/detector embarcado no motor; manter testes de equivalência. Menagerie tem `family:null`, exige motor e diversidade real. Preservar tags híbridas, publicar denominadores e reclassificar ambos os lados de comparações com o mesmo detector. |
| Formato dos resultados ou dashboard | Atualizar `simulador/METODO.md`, `schema.json` e validador; preservar versão/unidades ou incrementar `schema` quando a compatibilidade mudar. |
| Mudança de pastas ou ferramentas | Imports, scripts do package.json, URLs HTML/CSS, testes, links Markdown, scripts de arte/relatório e pacote limpo. |
| Qualquer entrega | Progress log, documentos afetados, índice quando necessário, manifesto revisado e novo pacote. |

## Lista para adicionar cartas

- [ ] ID único e estável, nome, família, tier, ataque/vida, efeito, palavras-chave e descrições normal/dourada coerentes.
- [ ] Verificar ao menos duas estratégias viáveis por família; atualizar `STRATEGIES`, escolhas dos bots e [estratégias](estrategias.md) quando necessário. Menagerie deve contar corpos distintos, sem duplicar a mesma criatura de todas as famílias.
- [ ] Comparar ataque + vida com pares do mesmo tier. Efeitos fortes têm custo de corpo; a soma sozinha não mede poder. Registrar a justificativa e medir a estratégia completa.
- [ ] Conferir ecos normais/dourados, múltiplas cópias, alvos inválidos, cancelar sem mutação, efeitos sem alvo e espaço cheio. O maior multiplicador prevalece.
- [ ] Usar a trilha de buffs do motor: source, label, reason e scope. Registrar o ganho efetivo após o limite 9.999. Separar bônus permanentes, combate, herança e dano; não copiar bônus temporários ao invocar ou Renascer.
- [ ] Atualizar contornos de habilidades básicas, texto curto, glossário, filtro e origem no descritivo. Efeitos especiais de multiplicação não ganham contorno próprio.
- [ ] Produzir retrato individual; conferir anatomia e leitura em tamanho de carta, não apenas em tamanho grande. Atualizar `art/portrait-prompts.json`, overrides e manifestos. Regenerar o WebP e revisar o crop.
- [ ] Atualizar contagens de recrutáveis e tokens nos testes, gráficos e textos. Usar contagens derivadas do catálogo; a referência 2.8.0 tem 91 definições.
- [ ] Regenerar catálogo e relatórios; medir economia, cartas geradas e descobertas em partidas completas. Cenários de combate isolado não medem esses efeitos.
- [ ] Regenerar análise early/mid/late quando cartas, habilidades ou política mudarem. Verificar cobertura de todas as cartas, chaves T5/T6, detectores de núcleos e matchups. Atualizar `schema-fases.json`, validador, Markdown interpretativo, TXT e dashboard conforme necessário; Ao jogar/fim do turno não são avaliados apenas por remoção de efeito no combate.
- [ ] Verificar save/exportação e funcionamento do pacote offline. Atualizar os documentos e o progress log.

## Regras que não podem desaparecer por acidente

- Sobreviventes esperam a fila de aliados; Ataque duplo dá dois golpes, não ataques até morrer. Varredura é rara (atualmente apenas Dente-de-Sabre T6).
- Elefante Guardião T4 concede Provocar a **outro aliado escolhido**. Sagui repete no mesmo alvo; a melhoria e Provocar sobrevivem à tripla.
- Famílias não concedem bônus automáticos por quantidade/diversidade. Larvas vêm de Formiga/Abelha ou repetições explícitas desses suspiros; Ornitorrinco e Quimera não invocam Larvas por terem todas as famílias. Marcas `swarm` de saves antigos são descartadas.
- Fim do turno deve oferecer variedade: crescimento próprio, posicionamento, ouro, geração e descoberta. Não converter todos os efeitos em buffs aleatórios de aliados.
- Cervo repete início **do combate**. Panda repete fim do turno. Não recriar bônus automáticos de família nem empilhar cargas de Escudo.
- Dragões são wyverns reptilianos: duas patas traseiras, duas asas como membros anteriores, membranas e articulações plausíveis. Variar poses e enquadramentos; conferir dedos, patas extras, asas e ligação ao corpo. Nomes de gemas indicam cores de escamas, não cristais estruturais. Ver [direção de arte](../art/README.md).

## Verificação e fechamento

```text
node --test tests/*.test.cjs
node balance/full-games.cjs --samples 64 --seed 8600001 --out docs/reports/partidas-completas.json
node balance/turn-report.cjs
python balance/plots.py --revision turns
node balance/verify-ui.cjs --playwright CAMINHO_DO_PLAYWRIGHT
node balance/verify-feedback.cjs --playwright CAMINHO_DO_PLAYWRIGHT
node balance/verify-audio.cjs --playwright CAMINHO_DO_PLAYWRIGHT
node simulador/simular.cjs --games 28 --seed 8200001 --trace-games all --publish
node simulador/verificar-relatorio.cjs --playwright CAMINHO_DO_PLAYWRIGHT
node balance/verify-options.cjs --playwright CAMINHO_DO_PLAYWRIGHT
node balance/verify-tactics.cjs --playwright CAMINHO_DO_PLAYWRIGHT
node balance/verify-rule-lobbies.cjs
node simulador/analise-fases.cjs --games 80 --seed 8400001 --samples 8 --combat-seeds 4 --publish
node simulador/composicoes-relatorio.cjs
node balance/release-report.cjs
node scripts/docs-check.cjs
node scripts/docs-check.cjs --write
node scripts/package.cjs
```

Execute apenas as verificações pertinentes à alteração. A simulação completa é exigida ao mudar regras, atributos ou política dos bots; não por uma correção de texto. Grave a saída dos testes em `docs/reports/testes.txt` antes de regenerar o relatório. O verificador de interface publica os resultados compactos, preservando capturas locais em `outputs`. Playwright e navegador são dependências apenas da verificação visual; Python, matplotlib/numpy e Pillow são usados nas ferramentas de gráficos/arte, não no jogo. Ao publicar resultados do laboratório, atualize também [COMECE_AQUI.md](../COMECE_AQUI.md) e [simulador/README.md](../simulador/README.md). Comece a investigação pelo resumo TXT e abra somente as rodadas necessárias.

`--write` declara que os documentos dependentes foram **revisados**, registra hashes e só deve ser usado após resolver links, arte ausente e resultados incompatíveis. Sem mudanças, não reescreve o manifesto. A verificação posterior deve passar. Se uma fonte mudar e o derivado não puder ser atualizado, mantenha a pendência explícita e não apresente o relatório como atual.

## Limitações acompanhadas

As partidas automáticas medem a política dos bots. A revisão 2.8.0 muda quatro cartas econômicas e permite limites opcionais. A base de sete vagas tem amostras separadas de fases, bots e lobbies; 5–10 tem auditoria funcional, sem inferência de equilíbrio. A comparação controlada tradicional separa cartas de política; o painel atual mede a integração. Conclusões não se transferem automaticamente entre políticas. Os 14 rótulos iniciais já não obrigam compras. O catálogo de composições tem 13 linhas de família, seis menageries e uma categoria de formação; manter o detector separado coerente com o embarcado no motor. Ganho do bot inteiro não prova ganho de cada componente; o diagnóstico isolado de posição ainda inclui zero no intervalo. Os resultados 2.0 precedem a correção dos ataques. A origem de buffs antigos pode ser desconhecida; não inventar uma carta de origem. PNGs originais permanecem locais e precisam de transferência separada.

Cenários de composições já montadas (`balance/simulate.cjs` / `card-audit.cjs`) descartam descobertas, fichas geradas e créditos gratuitos para manter o ciclo artificial fixo. Não usar esse protocolo para julgar as novas cartas de economia ou disponibilidade. Para isso, usar lobbies completos.

## Dependências adicionadas na 2.8.0

- Campo: testar 5, 7 e 10 no recrutamento, fila, invocação, Renascer, bot, replay e importação; novos coletores registram `rules`. Não usar 7 como capacidade fixa. A mão permanece 10.
- Tempo: prazo absoluto, retomada, aba oculta, alvo cancelado e descoberta automática; no online, servidor é autoridade.
- Economia de combate: simular não pode conceder recursos; recompensas somente do combate real, sem prêmio para fantasma, com reserva na mão e contexto privado.
- Estimador: sementes independentes, sem mutação, contagem de corpos/ganhos sem duplicação, descartes e extremos observados explícitos. Não confundir com soma permanente dos relatórios.
- Online: conferir privacidade, sessão, origem, UID/rodada, prontidão, reconexão, saída→bot, oito vagas, host, timers e duas sessões reais de navegador. Atualizar docs/online.md, testes e QA. Não servir arquivos privados.
- Layout: verificar imagem de mesma altura em cartas longas/curtas, texto completo por clique/toque, auras e ausência de transbordamento do painel em 360 px.
- Registros aprovados são históricos: implementação-v1 confere contra snapshot 2.7.0; economia-2.8.0 confere as quatro mudanças atuais. Nunca atualizar o passado para parecer que habilidades antigas já eram as novas.

Ao modificar seleção de Ao jogar, verificar colocação provisória versus estado real, autoalvo, confirmação única, cancelamento por botão direito/Escape/toque, seta, prazo e autorização do servidor. Ao mudar layout, conferir filtro combinado do dicionário e estatísticas recolhíveis sem sobrepor controles de combate.

Auras móveis: revisar `src/aura-layer.js`, posição após resize/scroll, atualização de habilidades, remoção de cópias antigas, arraste e clone de ataque sem herdar `has-floating-aura`. Preservar os contornos estáticos de fim do turno/ao morrer e movimento reduzido. Conferir entrada somente após jogada aceita, inclusive alvo e online. As evidências integrais anteriores devem conservar seus hashes originais quando a revisão nova for dirigida; o relatório deve separar verificações herdadas das reexecutadas.

Consulta 2.9.3: revisar `compositionKeys` quando habilidades mudarem. Testar persistência de Estatísticas entre fases e no navegador, dimensões compactas, abas independentes, busca e miniaturas. Núcleos editoriais não substituem os detectores do simulador.

Antes de enviar ao GitHub, execute `node scripts/github-check.cjs`: mudanças nas exclusões devem manter a seleção de Git e pacote consistente. Não desenvolver dentro de `dist/github`, pois essa saída é regenerada.

## Política Estrategista v1

Revisar [regras e protocolo](estrategista.md), construtor, snippet de decisões, snapshot e lock antes de alterar. Não ajustar pelos 160 lobbies reservados. O construtor recebe o motor escolhido, mas avaliações de novos efeitos/economia ainda exigem revisão. Sem composição-alvo; rótulos finais são apenas estatística. Preservar registros integrais e avaliar mudanças futuras em nova versão/seeds.

## Política Estrategista v2

[Pesquisa, regras e continuidade](estrategista-v2.md). Preservar `balance/estrategista-v2/lock.json`, snapshot e replays. Parâmetros foram escolhidos em desenvolvimento; não reajustar pela reserva. O construtor usa o motor recebido, mas requer o contrato de Marés. As opções experimentais `refine` e `opportunity` existem no código e estão desativadas na configuração selecionada; não documentá-las como comportamento ativo. A expectativa de loja assume sorteio uniforme com reposição e precisa mudar junto de `fillShop`. O relatório lê fontes arquivadas, sem novas partidas.

## Dependências de Marés e Aves — atualizadas em 3.3.0

- `CARDS` mantém 92 animais; `SPELLS` contém Maré. Contagens completas usam ambas; arte de animais contém 92 retratos. Maré usa `assets/mare.svg`, sem entrar no manifesto de retratos.
- Toda geração precisa respeitar vagas reservadas de mão. Maré não é animal, não tem valor de venda, não pode entrar em loja/campo/tripla e não ativa Ao jogar/reação a animal.
- Melhorias do jogador ficam em `player.tide`; limites por carta em `tideUses`/`birdUses`, e limite do Kraken é compartilhado. Testar recarga, tripla, venda/substituição e nova rodada. Renascer concedido pela Fênix deve sobreviver à tripla e continuar com uma carga.
- Bot normal, políticas compostas da GUI e ações legais do ambiente precisam reconhecer habilidades. Não editar snapshots congelados; adaptar somente o runtime. Os pesos PPO antigos são incompatíveis e continuam históricos.
- Nova coleta: `node balance/mares/run.cjs --games 64 --seed NOVA_SEED`; reanálise, sem jogar: `node balance/mares/report.cjs CAMINHO_DA_EXECUCAO`. A GUI arquiva fontes, catálogo, regras e todas as ações/estados/combates. Coletores antigos descritos acima são históricos e não atendem sozinhos ao contrato integral.
- Catálogo atual: `node balance/mares/catalog.cjs`, depois `python balance/plots.py --revision turns`. Os gráficos incluem 85 recrutáveis, sete invocações e uma habilidade.
- Validar `tests/mares.test.cjs`, `tests/aves.test.cjs`, suíte geral, seis protocolos de navegador e `scripts/docs-check.cjs`. Só depois registrar o manifesto e empacotar. Os hashes históricos precisam de snapshot explícito; nunca remapear resultados antigos para o motor novo.

QA atual do simulador: `node simulador/app/verify.cjs CAMINHO_PLAYWRIGHT` escreve `docs/reports/simulador-gui-qa-atual.json`. Preservar `simulador-gui-qa.json`, que está vinculado ao manifesto histórico 2.9.3. A predefinição Explorador usa uma lista explícita, independente dos bots padrão. Testes devem obter o número de cartas/recursos do catálogo vigente.


## Laboratório controlado de composições

Revisar [método e denominadores](laboratorio-composicoes.md), [fontes](../balance/laboratorio/index.md) e [dashboard](reports/laboratorio-composicoes.html). Roteiro/motor novo exige nova coorte, pasta e seeds, preservando a partida inteira. Apenas relatórios/interface devem ser regenerados dos registros existentes. O motor reference-engine.cjs é congelado: não atualizá-lo para disfarçar coleta antiga. Custo de ofertas controladas não estima procura natural; escala permanente não mede invocações; vida perdida exclui quem não chegou e exige mostrar essas eliminações. Rodar os testes próprios, QA offline/responsivo, validador e documentação. O contrato schema 1 é separado dos formatos históricos.

## Contas e configuração — 3.2.0

Antes de alterar contas, revisar [contrato e limitações](contas-e-partidas.md), cookies, identidade no servidor, sessões persistentes, limite de tentativas, banco privado e resultados idempotentes. Senhas não vazias simples são uma preferência explícita do usuário. Não adicionar exigência de complexidade. Nunca publicar `.local` nem aceitar vitória enviada pelo navegador.

Vida/renda: testar todos os jogadores, início, próximas rodadas, Capivara, validação/exportação, saves sem campos e descrição contextual. Bots: preservar dificuldade global ao aplicar override por jogador. Configurações não padrão precisam de partida funcional integral, sem reapresentar dados de equilíbrio antigos como atuais. `balance/verify-setup.cjs` preserva arquivos e recusa sobrescrita; escolher outra pasta/seed para repetir.

A conferência 3.2.0 é dirigida. `scripts/release-qa.cjs` verifica seus hashes, testes, lobbies e fontes; `scripts/historical-sources.cjs` continua exigindo snapshots exatos para evidências antigas. Os seis protocolos integrais 3.1.0 não foram reexecutados; seus arquivos não foram regravados. Não transformar esse mecanismo em dispensa de validar alterações novas. Naquela entrega as propostas de douradas ainda eram pendentes; foram aprovadas e aplicadas depois, na 3.3.0.

## Correção 3.3.1

`fillShop(state,p,keep)` preserva ofertas congeladas e gera apenas vagas; validar ordem/UID/buffs, todos os tiers, loja vazia e evolução. Não atribuir a coorte 3.3.0 ao motor corrigido. `balance/verify-recruit.cjs` arquiva dois lobbies funcionais integrais com congelamento após cada recrutamento. Não repetir em pasta existente.

Auras: `refresh()` invalida markup e agenda um quadro; duração positiva só para animações finitas. Eventos de hover ignoram filhos da mesma carta. Cópias originais na pista pausam animações; a camada externa e os fantasmas mantêm movimento. Preservar clipping horizontal, passagem vertical, mudanças de habilidades em combate e movimento reduzido. Maré: hit test por carta, cancelamento em lacuna, alvo inválido/transacional, campo cheio e alternativa por teclado.
