# Ferramentas de manutenção

Índice autoral · 02/12/2026. Verificadores e geradores; não são o motor do jogo.

Leia este índice antes de mexer na pasta. Se alterar seu conteúdo, revise este índice e as dependências abaixo; atualize o índice pai se mudar a navegação.

- [Consultar uma carta; gerar/verificar todas as habilidades](cards-reference.cjs)
- [Cobertura dos índices](indexes-check.cjs)
- [Links, índices, dados e hashes de documentação](docs-check.cjs)
- [Arquivos publicáveis e assinatura do runtime](project-files.cjs)
- [Paridade Git/pacote e exclusões](github-check.cjs)
- [Cópia de distribuição](package.cjs)
- [Fontes históricas protegidas por hash](historical-sources.cjs)
- [Pipeline de imagens](art/index.md)

**Ao alterar:** um gerador → seu derivado e validação; seleção de publicação → .gitignore, Git e pacote. Nunca usar `docs-check --write` para declarar dados velhos como atuais. O diagnóstico padrão é curto; `--details` mostra as diferenças completas somente quando necessário.

**Consulta curta:** escolha o assunto, use `rg -n` nos arquivos indicados e leia só o trecho necessário. Evidências históricas e propostas não são regras atuais. [Manutenção](../docs/MANUTENCAO.md) · [Índice pai](../index.md).

- [QA atual e histórico com fontes próprias](release-qa.cjs)

3.4: docs-check confere Aquáticos, presença e herança explícita; release-qa valida a entrega atual sem reetiquetar os protocolos históricos.
