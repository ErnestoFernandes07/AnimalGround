# Motor e interface

Índice autoral · 02/12/2026. Código executado pelo jogo offline e compartilhado com o servidor.

Leia este índice antes de mexer na pasta. Se alterar seu conteúdo, revise este índice e as dependências abaixo; atualize o índice pai se mudar a navegação.

- [Cartas, triplas, economia, combate, saves e bots](engine.js)
- [Fluxos, cartas, alvos e composição da tela](app.js)
- [Dropdowns de regras e nível por bot](setup.js)
- [Login e perfil com estatísticas](accounts-ui.js)
- [Prévia de posição, espionagem e resumo](tactics.js)
- [Glossário e contornos; aura-layer.js desenha as auras](card-ui.js)
- [Arraste e destinos; style.css define o layout](controls.js)
- [Cliente online; combat-analysis.js estima resultados](online.js)
- [Áudio sintetizado](audio.js)
- [Catálogo completo; prefira consulta por ID](../docs/habilidades.md)

**Ao alterar:** cartas/gatilhos → habilidades, testes, estratégias, simulador, servidor e aprendizado; posição → tactics.js e bot; interface → QA desktop/celular. Para uma carta, use `node scripts/cards-reference.cjs --card ID`.

**Consulta curta:** escolha o assunto, use `rg -n` nos arquivos indicados e leia só o trecho necessário. Evidências históricas e propostas não são regras atuais. [Manutenção](../docs/MANUTENCAO.md) · [Índice pai](../index.md).

3.3: `GOLDEN_TEXT`, `playedEffects`/reserva de tripla e lados anteriores ao lote de mortes. [Regressões](../tests/douradas-mares.test.cjs).

3.3.1: [camada de auras](aura-layer.js) atualiza por eventos/transições; Maré usa alvo direto no app; `fillShop(...,keep)` completa vagas congeladas. [Escopo e validação](../docs/recrutamento-3.3.1.md).

3.4: `tidesReceived` e `leviathanDamage` no motor; `inheritSummonBuffs` é opt-in por carta, com texto próprio obrigatório. UI mostra contador e dano da cópia.
