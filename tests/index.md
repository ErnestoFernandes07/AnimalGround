# Testes por área

Índice autoral · 02/12/2026. Escolha os testes pertinentes; a suíte geral é exigida para mudanças de regras antes da publicação.

Leia este índice antes de mexer na pasta. Se alterar seu conteúdo, revise este índice e as dependências abaixo; atualize o índice pai se mudar a navegação.

- [Recrutamento, combate e fusão](engine.test.cjs)
- [Marés, limites, ecos, save e mão cheia](mares.test.cjs)
- [Aves, Renascer e triplas](aves.test.cjs)
- [Gatilhos, multiplicadores e recompensas](turn-revision.test.cjs)
- [Cartas já aprovadas](approved-cards.test.cjs)
- [Posição, replay e leitura do combate](tactics.test.cjs)
- [Online](online.test.cjs)
- [Contas em desenvolvimento paralelo](accounts.test.cjs)
- [Configuração em desenvolvimento paralelo](setup.test.cjs)
- [Coleta integral e retomada](simulator-gui.test.cjs)
- [Laboratório sem decisões de bots, pagamentos e bancadas](composition-lab.test.cjs)
- [Origem, duração e conservação de buffs](buff-history.test.cjs)

**Ao alterar:** comportamento → testar o contrato real e interações, não apenas repetir a implementação. Regressão isolada não é estudo de equilíbrio. `rg --files tests` localiza áudio, controles, aprendizado e políticas específicas.

**Consulta curta:** escolha o assunto, use `rg -n` nos arquivos indicados e leia só o trecho necessário. Evidências históricas e propostas não são regras atuais. [Manutenção](../docs/MANUTENCAO.md) · [Índice pai](../index.md).

- [Douradas 3.3, geração, arredondamento, reserva e simultaneidade](douradas-mares.test.cjs)

- [Cadastro: API ausente, rede, timeout e senha simples](accounts-ui.test.cjs)
- [Arraste de Maré/cancelamento e lojas congeladas por tier](controls.test.cjs)
- [Auras: geometria, atualização e ausência de scans ociosos](aura-layer.test.cjs)

3.4: [Aquáticos, contador, tripla, saves e todas as geradoras](aquaticos-340.test.cjs). Suíte atual: 300 testes. Herança e auras são verificadas separadamente.
