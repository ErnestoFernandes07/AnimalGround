# Regras e consulta

**Versão 3.1.0 — 02/12/2026:** [Aquáticos/economia](propostas/mares-3.0.0.md), [Aves](propostas/aves-3.1.0.md) e [estatísticas atuais](reports/familias-3.1.0.md). As análises 2.8.0 são históricas.

- [Estrategista v2](estrategista-v2.md): pesquisa em fontes primárias, revisão das decisões e [avaliação reservada](reports/estrategista-v2.md) com [dashboard](reports/estrategista-v2.html).

- [Estrategista v1](estrategista.md): regras flexíveis e [teste reservado](reports/estrategista.md).

- [Simulador com interface](../simulador/GUI.md): escolher bots e quantidade, salvar partidas inteiras, consultar estatísticas de cartas e exportar TXT/CSV sem IA durante a execução. [Abrir](../simulador/ABRIR_SIMULADOR.cmd).

- [Cartas no caminho da vitória](reports/cartas-percurso.html): histogramas, passagem antes do campo final e [fontes/gerador/registro futuro](cartas-percurso.md).

- [Explorador v1](explorador.md): desenvolvimento assistido em 200 lobbies, 300 autônomos com código congelado; [dashboard, índices e composições](reports/explorador.html).

- [Arquiteto v1](arquiteto.md): bot com foco em composição e economia; [dashboard comparativo 3/3/2](reports/arquiteto.html), taxas por núcleo e limitações.

O [laboratório de aprendizado](../aprendizado/README.md) treina quatro redes contra quatro bots históricos. A referência publicada ainda usa o motor 2.4.3, anterior à remoção dos bônus automáticos. Consulte as [estatísticas de evolução](../aprendizado/resultados/index.html) separadamente das medições de equilíbrio dos bots tradicionais.

Para continuar o desenvolvimento em outro chat, use [COMECE_AQUI.md](../COMECE_AQUI.md). Para simular partidas e inspecionar campeões, use o [laboratório](../simulador/README.md).

- [Progress log](PROGRESS_LOG.md): evolução e decisões do desenvolvimento.
- [Manutenção](MANUTENCAO.md): revisar dependências antes e depois de qualquer alteração.
- [Auras aprovadas](auras-aprovadas.json): as dez escolhas visuais, opções e contornos de referência.
- [Recursos táticos](tatica.md): espiar, prévias de posição, resumo, velocidades e avanço por ataque.
- [Interface](interface.md): queda das cartas, auras animadas, sons, buffs, pausa e acessibilidade.
- [GitHub](github.md): pastas, exclusões e lotes para envio.
- [Como jogar](regras.md): uma partida do primeiro recrutamento até o resultado final.
- [Estratégias](estrategias.md): duas linhas de fim de jogo por família, incluindo menageries.
- [Bots adaptativos](bots.md): economia, avaliação de composições, busca, pivôs e continuidade; [validação 4 × 4](reports/bots.md).
- [Bots de referência](bots-referencias.md): Iniciante e Intermediário v1/v2 preservados, IDs e parâmetros para comparações futuras.
- [Balanceamento](balanceamento.md): histograma, atributos e simulações reproduzíveis.
- [Composições e menageries](../simulador/resultados/composicoes.html): categoria principal, híbridos e confrontos.
- [Comparação das cartas](reports/cartas-comparacao.md): antes/depois com política tradicional preservada.
- [Análise por fases](../simulador/resultados/analise-fases.md) e [dashboard](../simulador/resultados/fases.html): contribuições ao longo da partida, chaves, pivôs e confrontos.
- [Revisão carta a carta v1](propostas/cartas-v1.md): proposta histórica numerada 1–91, aprovada na 2.7.0; [mudanças implementadas](propostas/implementacao-v1.md).
- [Catálogo visual](reports/catalogo.html): todas as 91 cartas, com filtros e arte ampliada.
- [Abrir o jogo e executar os testes](../README.md).
- [Mapa do projeto](../index.md).

O catálogo exibido dentro do jogo e as descrições das cartas são a referência para os efeitos de cada animal. As regras gerais deste documento acompanham a implementação em [engine.js](../src/engine.js).

## Salas e regras 2.8.0

[Jogar online com amigos](online.md): servidor no seu computador, pesquisa de sala, nome, até oito pessoas e preenchimento por bots. [Opções e leitura do combate](opcoes-e-combate.md): 5–10 vagas, tempo opcional, probabilidades e força mobilizada. [Quatro descobertas econômicas](propostas/economia-2.8.0.md). Retratos padronizados e descrição completa ao abrir a carta.

Consulta 2.9.3: [estatísticas compactas persistentes e aba Composições](interface.md), com núcleos obrigatórios e opções suplementares.

Envio ao GitHub: [guia passo a passo](github.md); use a pasta original com `.gitignore` para Git e `dist/upload` para upload manual. Auditoria: `node scripts/github-check.cjs`.
