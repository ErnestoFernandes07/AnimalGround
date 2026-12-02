# Aplicação do simulador

Índice autoral · 02/12/2026. GUI local com políticas versionadas e coleta de todas as operações.

Leia este índice antes de mexer na pasta. Se alterar seu conteúdo, revise este índice e as dependências abaixo; atualize o índice pai se mudar a navegação.

- [Uso e significado dos índices](../GUI.md)
- [Regras e bots disponíveis](catalog.cjs)
- [Execuções, arquivos e retomada](jobs.cjs)
- [Operações registradas](trace.cjs)
- [TXT/CSV e agregação](export.cjs)
- [Compatibilidade de habilidades nas políticas](tide-adapter.cjs)
- [QA funcional](verify.cjs)
- [Interface; web/style.css e web/index.html completam a tela](web/app.js)

**Ao alterar:** coletor → testes de equivalência, replay, parada/retomada, dados completos e hashes. `web/` pertence à mesma área e é coberto por este índice. Alterar documentação não exige novo lobby funcional.

**Consulta curta:** escolha o assunto, use `rg -n` nos arquivos indicados e leia só o trecho necessário. Evidências históricas e propostas não são regras atuais. [Manutenção](../../docs/MANUTENCAO.md) · [Índice pai](../index.md).

3.3: adaptadores preservam a reserva de tripla nas projeções. Fontes de cada coleta ficam congeladas no runtime.

3.4: adaptadores de estimativas usam o dano do Leviatã por contagem e herança somente explícita; snapshots antigos não mudam.
