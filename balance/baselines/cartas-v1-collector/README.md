# Coletor congelado do experimento de cartas

Fontes preservadas da comparação tradicional antes/depois. O [reprodutor](../../reproduce-card-control.cjs) copia estes arquivos para uma pasta nova em outputs, junto ao motor escolhido, sem alterar src/engine.js do jogo. Execute pela raiz do projeto; os imports relativos foram preservados para funcionar na cópia isolada.

O coletor não conhece o detector novo de composições. Ele salva rodadas compactadas; [compare-card-revision.cjs](../../compare-card-revision.cjs) reclassifica os brutos dos dois lados usando o mesmo detector. A versão atual do simulador é separada. Não atualizar estes snapshots ao manter ferramentas atuais.
