# Documentação — Reinos da Fauna

**Versão 3.1.0 — 02/12/2026:** [Aquáticos/economia](docs/propostas/mares-3.0.0.md), [Aves](docs/propostas/aves-3.1.0.md) e [estatísticas atuais](docs/reports/familias-3.1.0.md). As análises 2.8.0 são históricas.

[Estrategista v1](docs/estrategista.md): sequências sem composição-alvo; [resultados reservados](docs/reports/estrategista.md).

[Simulador com interface](simulador/GUI.md): oito bots selecionáveis, lobbies completos sem IA/tokens, registros integrais e métricas por bot/carta em TXT/CSV. [Iniciador](simulador/ABRIR_SIMULADOR.cmd).

[Cartas no caminho da vitória](docs/reports/cartas-percurso.html): reanálise sem partidas, histogramas e trajetória. [Método e continuidade](docs/cartas-percurso.md).

[Explorador v1 — 200 assistidas + 300 autônomas](docs/reports/explorador.html): resultados, composições, núcleos e glossário dos índices. [Método, código congelado e continuidade](docs/explorador.md).

[Arquiteto v1 — dashboard experimental](docs/reports/arquiteto.html): 3 bots novos, 3 adaptativos e 2 intermediários, composição por composição. [Método e resultado](docs/arquiteto.md).

Jogo de animais com taverna, compra e venda, batalhas automáticas, modo offline e salas online hospedadas pelo usuário.

**Novo chat:** abra [COMECE_AQUI.md](COMECE_AQUI.md) para a última atualização, resultados e instruções de continuidade. Para análise de partidas, entre no [laboratório](simulador/README.md).

| Começar por | Conteúdo |
| --- | --- |
| [Bots adaptativos](docs/bots.md) | Busca convencional sem RL; compras, ouro, evolução, congelamento, pivôs e posição. |
| [Bots de referência](docs/bots-referencias.md) | Iniciante e Intermediário v1/v2; versões preservadas e selecionáveis nos testes. |
| [Comparação dos bots](docs/reports/bots.md) | 24 lobbies reservados, quatro bots atuais contra quatro tradicionais, 12 pares com lugares invertidos. |
| [Aprendizado por reforço](aprendizado/README.md) | Quatro redes PPO contra quatro bots fixos; referência histórica 2.4.3, API local e pesos preservados. |
| [Evolução dos aprendizes](aprendizado/resultados/index.html) | Colocação, vitórias, pontos, tamanho das redes e teste reservado. |
| [Progress log](docs/PROGRESS_LOG.md) | Histórico das mudanças, evidências e limitações. |
| [Manutenção](docs/MANUTENCAO.md) | Lista de dependências a revisar antes e depois de cada alteração. |
| [Recursos táticos](docs/tatica.md) | Espiar, bônus ao posicionar, resumo de combate, 1×/2×/4×, próximo ataque e ouro excedente. |
| [Interface](docs/interface.md) | Sons e volume, contornos combináveis, animações, origens dos buffs e Provocar. |
| [GitHub](docs/github.md) | Estrutura das pastas e preparo do pacote de upload. |
| [README](README.md) | Como abrir o jogo e executar a verificação do motor. |
| [Regras](docs/regras.md) | Economia, recrutamento, famílias, combate e condição de vitória. |
| [Estratégias](docs/estrategias.md) | Duas linhas de fim de jogo por família e dicas de posicionamento. |
| [Balanceamento](docs/balanceamento.md) | Histograma, atributos, simulações e limitações da análise. |
| [Análise por fases](simulador/resultados/analise-fases.md) | 80 lobbies adaptativos; frequência, chaves, pivôs, confrontos e concentração. Histórico anterior preservado. |
| [Mudanças implementadas](docs/propostas/implementacao-v1.md) | 34 alterações, 56 mantidas e um Alevino novo. |
| [Composições](simulador/resultados/composicoes.html) | Mecanismo / família, menageries separadas, híbridos, fases e confrontos. |
| [Comparação das cartas](docs/reports/cartas-comparacao.md) | Histórico 2.5→2.7: 1.400 lobbies pareados por versão, política tradicional preservada. |
| [Proposta carta a carta](docs/propostas/cartas-v1.md) | Proposta histórica 1–91, aprovada e aplicada na versão 2.7.0. |
| [Dashboard early/mid/late](simulador/resultados/fases.html) | As 84 cartas em cada fase; dados para analisar antes de balancear. |
| [Protocolo das fases](simulador/FASES.md) | Contrato, métricas e integração com outros simuladores/modelos. |
| [Catálogo visual](docs/reports/catalogo.html) | 84 recrutáveis e sete fichas, com filtros e retratos ampliados. |
| [Índice das regras](docs/index.md) | Navegação da documentação de jogo. |
| [Motor do jogo](src/engine.js) | Catálogo de cartas, regras implementadas e decisões dos bots. |
| [Controles de arraste](src/controls.js) | Destinos válidos de compra, venda, posicionamento e cancelamento. |
| [Áudio](src/audio.js) | Efeitos sintetizados offline, assinaturas por carta, volume e interrupção. |
| [Testes de arraste e buffs](tests/controls.test.cjs) | Regressões de ouro, inventário, ordem e duração dos efeitos. |
| [Testes](tests/engine.test.cjs) | Verificações automáticas dos comportamentos essenciais. |
| [Continuação e reinício](tests/app.test.cjs) | Salvamento, descoberta, retorno automático e indicação de trincas. |
| [Douradas e danos](tests/polish.test.cjs) | Todos os efeitos dobrados, invocações por habilidade e danos da rodada. |

Esta documentação é autoral e acompanha o código; não é uma extração de documentos externos. Comece pelo mapa acima e consulte o tópico pertinente nas regras. Para investigar uma regra implementada, busque o nome da carta ou da função com `rg` e leia o trecho próximo em `src/engine.js`. Filtre assunto e versão antes de ler arquivos extensos; cite o arquivo e o trecho consultado. O [manifesto de fontes](docs/manifest.json) permite conferir se o documento está atualizado.

## Salas e regras 2.8.0

[Jogar online com amigos](docs/online.md): servidor no seu computador, pesquisa de sala, nome, até oito pessoas e preenchimento por bots. [Opções e leitura do combate](docs/opcoes-e-combate.md): 5–10 vagas, tempo opcional, probabilidades e força mobilizada. [Quatro descobertas econômicas](docs/propostas/economia-2.8.0.md). Retratos padronizados e descrição completa ao abrir a carta.
