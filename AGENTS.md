# Desenvolvimento de Reinos da Fauna

Novas coletas devem salvar a partida inteira: operações de recrutamento, mão/loja/campo, estados por rodada, combates completos, resultado, sementes e fontes com hashes. Não guardar apenas agregados ou campo final. Consulte [o contrato integral](docs/cartas-percurso.md). Preserve coletores históricos e adapte a gravação antes de novas coletas. Não execute partidas quando o usuário pedir somente análise dos dados existentes.

Antes de modificar o projeto, leia [COMECE_AQUI.md](COMECE_AQUI.md), [o roteiro de manutenção](docs/MANUTENCAO.md) e as últimas entradas do [progress log](docs/PROGRESS_LOG.md). Consulte as dependências da área afetada antes de decidir a implementação.

Toda alteração concluída deve atualizar o progress log e os documentos/derivados afetados. Novas cartas devem seguir a lista específica do roteiro, incluindo efeitos, atributos, estratégia, arte, catálogo, estatísticas e compatibilidade de saves. Alterações apenas de documentação não exigem repetir simulações.

Execute os testes pertinentes e `node scripts/docs-check.cjs`. Depois de revisar os documentos dependentes, registre os hashes com `node scripts/docs-check.cjs --write`; não use esse comando para esconder documentação ou estatísticas desatualizadas. Regere o pacote com `node scripts/package.cjs` quando a versão estiver pronta.

O jogo abre por `index.html`, sem instalação. Preserve os identificadores das cartas, a chave de salvamento e a compatibilidade de arquivos exportados. PNGs em `art/originals`, SVGs antigos em `art/legacy`, experimentos em `archive` e evidências brutas em `outputs` são locais e não entram no pacote do GitHub. Não os apague para reduzir o repositório.

Não confunda equilíbrio medido por bots com equilíbrio de jogadores humanos. Registre sementes, amostras, hash do motor e limitações. Direção de arte: animais realistas; dragões reptilianos do tipo wyvern, poses variadas, asas funcionais e anatomia conferida, sem cristais corporais.

Para investigar partidas, comece em `simulador/resultados/resumo.txt` e leia somente as sementes/rodadas relevantes. O simulador acompanha o lobby até o campeão; mantenha separados atributos permanentes e sobreviventes/buffs temporários. Atualize `COMECE_AQUI.md` quando publicar uma nova referência. Replays completos em `simulador/execucoes` são locais e não entram no pacote.
