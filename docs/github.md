# Organização e envio ao GitHub

Orientação autoral revisada em 02/12/2026. Fontes locais: [regras do pacote](../scripts/project-files.cjs), [gerador](../scripts/package.cjs) e [exclusões](../.gitignore). Os hashes revisados constam no [manifesto](manifest.json).

O upload pelo site do GitHub permite até **100 arquivos por vez** e **25 MiB por arquivo**. O problema desta pasta era a quantidade e a inclusão de originais/saídas de trabalho; organizar apenas em subpastas não elimina esse limite. [Documentação oficial do GitHub](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository?platform=windows).

## Estrutura

| Caminho | Conteúdo | Entra no pacote |
| --- | --- | --- |
| `index.html`, `JOGAR.cmd` | Entrada do jogo offline | Sim |
| `server`, `SERVIDOR.cmd` | Servidor local de salas online e iniciador | Sim |
| `src` | Motor, interface, controles, áudio sintetizado, contornos e CSS | Sim |
| `assets` | WebPs das 91 cartas e SVGs usados pela interface | Sim |
| `art` | Direção artística, prompts, overrides e hashes | Sim, exceto os diretórios abaixo |
| `art/originals` | PNGs em resolução original | Não; preservados localmente |
| `art/legacy` | Arte vetorial antiga | Não; preservada localmente |
| `docs` | Regras, histórico, manutenção, catálogo e relatórios publicados | Sim |
| `balance`, `tests`, `scripts` | Análises, regressões e ferramentas de manutenção | Sim |
| `simulador` | Laboratório, relatório visual e resultados compactos | Sim, exceto `execucoes` |
| `simulador/execucoes` | Replays TXT completos e execuções de trabalho | Não; preservados localmente |
| `aprendizado` | Ambiente, PPO, API, relatório e modelo selecionado | Sim, exceto `execucoes` |
| `aprendizado/execucoes` | Checkpoints retomáveis, pilotos e históricos locais | Não; preservados localmente |
| `outputs`, `archive` | Capturas, experimentos e ferramentas históricas | Não; preservados localmente |
| `dist` | Cópias prontas para distribuição | Não; é a saída do empacotamento |

Os PNGs foram movidos, não apagados. O jogo e a visualização ampliada do catálogo usam WebP e funcionam sem os PNGs. A ampliação publicada tem a resolução do WebP; o original continua disponível no computador de desenvolvimento.

## Envio recomendado: Git, a partir da pasta original

Situação verificada em 02/12/2026: o projeto já está versionado na branch `main`, com `origin` apontando para [ErnestoFernandes07/AnimalGround](https://github.com/ErnestoFernandes07/AnimalGround). Para este checkout, use o fluxo de atualização abaixo; não recrie o remoto nem execute `git init`. Use a pasta original para continuar desenvolvendo; `dist/github` é uma cópia gerada e será substituída ao empacotar novamente.

Instruções abaixo somente para uma cópia nova destinada a outro repositório vazio:

1. No GitHub, crie um repositório chamado `animalGround` (ou outro nome). Escolha público ou privado. **Não marque README, .gitignore nem licença nessa criação**: assim o repositório fica vazio e recebe os arquivos locais sem conflito inicial.
2. Abra PowerShell na pasta do jogo. Execute os comandos abaixo, substituindo `SEU_USUARIO` e o nome do repositório pela URL que o GitHub mostrar:

```powershell
Set-Location -LiteralPath 'CAMINHO_DA_SUA_PASTA\animalGround'
node scripts/github-check.cjs
git add .
git diff --cached --stat
git commit -m "Adiciona Reinos da Fauna"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/animalGround.git
git push -u origin main
```

O `github-check` compara os arquivos que o Git considera com os do pacote, verifica exclusões e tamanho. `git diff --cached --stat` mostra o que será incluído antes do commit. Siga a autenticação do Git quando solicitada. Se faltar nome/e-mail para o commit, configure-os somente neste repositório com `git config user.name "Seu nome"` e `git config user.email "Seu e-mail do GitHub"`, e repita o commit. Git e Node.js precisam estar disponíveis no terminal para esses comandos.

O fluxo acima é para o **primeiro envio a um repositório vazio**. Se já houver `origin`, confira `git remote -v` antes de modificá-lo; se o repositório remoto já tiver conteúdo, integre seu histórico antes de enviar. Não use envio forçado para resolver isso. [Procedimento oficial do GitHub](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github).

Para atualizar o repositório já configurado:

```powershell
node scripts/github-check.cjs
git status --short
git add .
git diff --cached --stat
git commit -m "Descreva a atualização"
git push
```

Ao alterar código, faça também as verificações e revisões exigidas em [MANUTENCAO.md](MANUTENCAO.md) antes de publicar. O `.gitignore` não retira arquivos que já foram versionados: nesse caso é necessário revisar e retirar do índice os caminhos específicos, preservando a cópia local.

## Alternativa: enviar pelo navegador



```text
node scripts/docs-check.cjs
node scripts/package.cjs
```

O segundo comando produz `dist/github` com uma cópia limpa e `dist/upload/lote-01`, `lote-02` etc., com **até 75 arquivos por lote**. A contagem e o tamanho exatos aparecem em `dist/manifesto-pacote.json`. As instruções prontas ficam em `dist/COMO-ENVIAR.md`. Esses arquivos são gerados localmente e não são links de documentação publicada.

Para upload pelo navegador, entre na raiz do repositório, escolha **Add file → Upload files** e arraste o **conteúdo** de um lote, incluindo suas subpastas. Conclua esse envio e repita com o próximo. Não envie os nomes `lote-01` como diretórios do repositório. Inclua os arquivos ocultos `.gitignore` e `.gitattributes`. Não envie um ZIP esperando que o site o extraia.

Com Git ou GitHub Desktop, prefira este projeto com `.gitignore`; não use `dist/github` como pasta permanente de desenvolvimento. O envio por Git não usa o limite de 100 arquivos por operação do navegador. A lista de exclusões não protege um upload manual feito a partir da pasta inteira: nesse caso use os lotes prontos.

Abra `dist/github/index.html` para testar a cópia de distribuição. Para continuar a partida original, use o `index.html` original, cujo caminho foi mantido; ao trocar de pasta ou computador, use **Exportar partida / Importar partida**.

## Reproduzir e manter

O pacote inclui testes, relatórios atuais e motores históricos e coletores congelados usados como referência. As capturas e experimentos brutos ficam apenas no projeto de desenvolvimento. O relatório 2.0 conserva números históricos e os comandos da estrutura antiga; eles não são comandos para a versão atual. Use [MANUTENCAO.md](MANUTENCAO.md) para reproduzir a análise atual.

O modo offline não depende de Node, Python ou Playwright. Hospedar salas exige Node.js 22+; Python e Playwright são ferramentas de desenvolvimento e validação. Para recriar as imagens otimizadas, transfira separadamente os originais para `art/originals` e execute `python scripts/art/finalize_portraits.py`.

Para um chat independente, entregue esta pasta ou a cópia limpa e indique [COMECE_AQUI.md](../COMECE_AQUI.md). A referência atual 3.1.0 tem 64 lobbies integrais de Aves + Marés, separados dos 64 de Marés 3.0 e dos experimentos de bots; os resumos e hashes entram no pacote. A referência histórica 2.8.0 inclui 28 lobbies auditados, 80 por fases, 24 entre limites 5–10 e 24 na comparação de bots. O [histórico 2.7.0](reports/historico/2.7.0/README.md) conserva a amostra maior anterior. Os agregados anteriores continuam históricos. Agregados, dashboards, contratos e interpretação entram no pacote; JSONL comprimido e replays completos ficam em `simulador/execucoes`, e o bruto 4 × 4 em `outputs/bots`, reproduzíveis pelas sementes. Snapshots executáveis das versões ficam em `balance/baselines` e entram no pacote.

O empacotador confere os hashes de cada cópia. `.gitattributes` impede conversões implícitas de fim de linha que invalidariam os hashes de evidência ao fazer checkout. Nenhum comando de empacotamento envia arquivos à conta GitHub.

O pacote também inclui `server`, `src/online.js`, `src/combat-analysis.js`, `src/tactics.js` e `SERVIDOR.cmd`. GitHub Pages serve o modo offline; o multiplayer precisa executar o processo Node. Não inclua sessões ou logs de conexões no repositório.

## Exclusões e auditoria

`.gitignore` e o empacotador excluem também dependências, ambientes virtuais, caches, logs, configurações locais de editores/agentes, arquivos `.env` e extensões usuais de chaves privadas. Os originais de arte e resultados brutos permanecem no computador. Isso é uma seleção por caminhos, não uma auditoria completa de segredos dentro de qualquer arquivo de texto.

`node scripts/github-check.cjs` confere igualdade entre Git e pacote sem adicionar arquivos, criar commit ou enviar à rede. Se um novo arquivo necessário estiver fora da seleção, revise `scripts/project-files.cjs` junto do `.gitignore`. O pacote mantém documentação, testes, simulador e resultados compactos para outro chat conseguir continuar o desenvolvimento.

Na revisão de publicação de 02/12/2026, os arquivos selecionados foram inspecionados para caminhos pessoais, IPs fora dos endereços de serviço local, chaves privadas, formatos de tokens, e-mails pessoais e atribuições de segredos; nenhum foi encontrado. O commit usa e-mail genérico noreply. Logs de sessões, capturas e replays completos continuam locais. Essa revisão se refere ao conteúdo desta publicação; novas mudanças exigem nova inspeção.
