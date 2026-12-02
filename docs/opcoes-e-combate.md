# Opções de jogo e leitura do combate

**Atualização 3.1.0 · 02/12/2026:** Coruja/Libélula/Areia acompanham o teto econômico min(taverna, max(2, taverna−1)); Água-Viva agora gera Maré. Roc também descobre uma Ave, de min(3, taverna) até a taverna, sem Roc. As descrições históricas 2.8.0 abaixo devem ser lidas como histórico; os detalhes atuais estão nas propostas Marés/Aves.

Resumo autoral · 2.9.0 · 30/11/2026. Fontes: [motor](../src/engine.js), [estimador](../src/combat-analysis.js), [interface](../src/app.js), [testes](../tests/lobby-rules.test.cjs). Hashes e validação estão no [manifesto](manifest.json).

## Opções antes da partida

O lobby oferece **5, 6, 7, 8, 9 ou 10 animais no campo**, com padrão 7. A escolha vale para todos os participantes, recrutamento, invocações e Renascer. A mão continua com limite 10. A capacidade é salva em `rules.maxBoard`, refletida em `player.boardLimit` e em `combat.maxBoard`; a auditoria usa esse limite. Saves antigos assumem sete vagas.

Recrutamento: **1 minuto, 2 minutos ou sem tempo**, que é o padrão. O cronômetro local usa um prazo absoluto salvo (`recruitClock`), por isso recarregar a página não reinicia o minuto. Ao expirar, cancela um arraste/alvo ainda não confirmado, resolve descobertas pendentes pelo avaliador de escolhas e inicia o combate. Abrir carta, menu ou dicionário não pausa esse prazo. Na próxima rodada começa outro prazo. O simulador headless não espera minutos reais.

No [online](online.md), o servidor controla os prazos e a prontidão. As regras ficam fixas durante a partida. Configurações diferentes de sete vagas são variantes: a amostra estatística publicada usa sete, e a [auditoria por limite](reports/limites-campo.json) verifica funcionamento, sem provar equilíbrio igual em todas as variantes.

## Painel durante a luta

O canto esquerdo mostra **vitória, empate e derrota estimados em 256 simulações** das duas formações que entraram naquela luta, depois do fim do turno e antes das aberturas. Usa o motor real para alvos, fila, Escudo, Peçonha, Renascer, ecos e invocações. Não lê o resultado real para calcular a previsão, não altera RNG, cartas ou recursos da partida e não concede descobertas geradas nas simulações. Trabalha em lotes para manter a interface responsiva.

**Força mobilizada** = soma inicial de ataque/vida + atributos dos corpos invocados/renascidos + aumentos efetivos de ataque/vida recebidos durante a luta. Cada novo corpo entra uma vez; herança não é somada duas vezes; golpes e snapshots não duplicam atributos; dano sofrido não é subtraído. Buffs além do limite 9.999 contam somente pelo ganho real. Assim, uma composição de mortes pode mobilizar muito mais do que seu campo inicial.

O painel conserva o par ataque/vida da **menor e da maior soma** encontrada nas amostras, para cada lado. Esses pares ocorreram numa simulação; não misturam o menor ataque de uma luta com a menor vida de outra. São extremos observados, não limites matemáticos garantidos. Não equivalem a dano causado ou atributos simultâneos no campo. Escudo e Peçonha afetam as chances sem virar atributos fictícios.

Zero ou 100% significam zero ou todas as ocorrências na amostra. Simulações que atinjam o limite de ataques são excluídas e identificadas. A estimativa é da abertura inteira, não uma probabilidade condicionada a cada golpe já visto. No celular, a mão é recolhida durante o combate para dar espaço à mesa e ao painel; volta no recrutamento.

API reutilizável: `FaunaCombatAnalysis.create(left, right, {seed, samples, maxBoard})` retorna `step(batch)`; `estimate(...)` faz o cálculo síncrono para ferramentas Node. Resultados incluem contagens, probabilidades, amostras válidas/descartadas e `ranges` de ambos os lados. `simulateCombat(..., {measure:true})` fornece `mobilized`, sem precisar guardar o replay inteiro.

## Imagens e descrição

O retrato ocupa espaço fixo na grade de cada tipo de carta e tamanho de tela. Habilidades extensas são recortadas em uma prévia de uma ou duas linhas, com **Ler carta ↗**. Clique, toque ou ativação pelo teclado abre a carta com texto integral, versão dourada e origem dos buffs. O hover continua disponível. O texto não reduz a imagem nem invade os atributos; as dez auras escolhidas foram preservadas.

Cobertura: quatro tamanhos de tela, campos com dez cartas e habilidades longas, altura uniforme dos retratos, abertura do texto completo, painel sem transbordamento, prazos e salvamento. Veja [QA](reports/verificacao-opcoes-online.json), [testes](reports/testes.txt) e [interface](interface.md). Não houve teste em aparelho físico ou medição de latência fora do computador anfitrião.


A interface 2.9.0 acrescenta [espionagem, prévias de posição e resumo](tatica.md), sem mudar as regras deste estimador. 1×/2×/4× e próximo ataque controlam a reprodução local. O resumo usa os eventos reais e fica cinco segundos; o Menu permite reabri-lo na sessão atual.

Na interface 2.9.1, o botão Estatísticas dentro da mesa abre/recolhe o estimador em combate e o resumo da última luta durante a compra. A amostra e as definições das métricas permanecem iguais.


Opções 3.2.0: `startingHealth` (10–100, padrão 40) e `maxGold` (5–20, padrão 10) são normalizadas pelo motor e validadas nos saves. Renda base cresce de três até o teto; Capivara acrescenta até cinco. `baseGoldCap` acompanha a regra de sala. Cada bot pode receber `botDifficulty` easy/normal/hard, sem mudar a dificuldade dos demais. [Dropdowns, exemplos, testes e limites](contas-e-partidas.md).

Revisão 3.4.0: motor compartilhado passou a usar Marés por unidade e herança explícita. Contas, opções, privacidade e protocolo de salas preservados; testes e protocolos online atuais passaram. Reiniciar o servidor após atualizar os arquivos.
