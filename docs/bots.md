# Bots convencionais adaptativos — continuidade

**3.4.0:** avaliação atual acompanha Moreia/Kraken fortalecidos, Arraia sem teto e dano do Leviatã por Marés recebidas. Projeções copiam contadores; herança é valorizada somente nas cartas marcadas. Adaptadores corrigem estimativas históricas em memória sem editar políticas congeladas. Não houve treinamento. [Presença e operações exatas](reports/aquaticos-3.4.0-presenca.md) separam escolha do bot de força das cartas.

**3.3.0:** avaliações incluem geração do Camarão, Polvo sem penalidade após cinco de ataque, multiplicação do Caranguejo e escalas douradas de recrutamento. Ordenação/prévias consideram Aranha e Jaguatirica dos dois lados; projeções reservam a descoberta da tripla. Detector inclui Camarão entre âncoras de Marés e mantém menagerie separada. Políticas históricas permanecem congeladas; adaptador altera só o runtime composto. [64 lobbies](reports/douradas-mares-3.3.0.md), sem treino e sem paridade Aquática comprovada.

**Atualização 3.1.0 · 02/12/2026:** A busca normal reconhece Marés sem vender animais para abrir espaço, mantém upgrades do jogador isolados nas projeções e valoriza os motores Águia/Pavão. Isso é adaptação convencional, sem treino. A avaliação 3.1.0 está em reports/familias-3.1.0.md; a comparação 4×4 abaixo continua histórica 2.8.0.

Novo laboratório separado: [Explorador v1](explorador.md), 200 lobbies de desenvolvimento com 194 ações explícitas do assistente e 300 autônomos. Amplia busca, ajusta evolução/descobertas e protege ciclos conforme vida e orçamento. Não substitui a política normal nem é aprendizado por reforço. [Resultados e denominadores](reports/explorador.html).

Experimento separado: [Arquiteto v1](arquiteto.md) acrescenta foco em núcleo, renovação por expectativa e ciclos para revenda. O [dashboard 3/3/2](reports/arquiteto.html) registra o resultado desfavorável frente ao Adaptativo 2.8; a política publicada abaixo permanece intacta.

Versão 2.8.0, 30/11/2026. A integração ocorreu depois de o chat Bot_strat terminar a busca 2.6.0. O [motor anterior](../balance/baselines/2.6.0.cjs) e seus [resultados](reports/historico/2.6.0/README.md) permanecem históricos. As 34 mudanças aprovadas e o Alevino da 2.7.0 foram preservados como histórico; a 2.8.0 altera mais quatro habilidades econômicas e o limite opcional do campo; a política atual é `search-v2-cards`, sem rede neural ou treinamento.

## Como decide

As políticas antigas e esta busca têm nomes e IDs fixos para futuros testes: **Bot Iniciante** e **Bot Intermediário**, versões v1/v2. Consulte o [catálogo de referências e comandos](bots-referencias.md). Os snapshots são verificados por hash; o comparador permite escolher quatro de cada lado com as mesmas regras. Os nomes não alteram os bots da partida normal.

1. **Informação pública:** `captureBotView` guarda campos, nível, vida e participantes vivos ao abrir a taverna. Mãos/lojas adversárias e compras posteriores não entram na busca. Saves antigos recebem esse campo ao normalizar.
2. **Composição inteira:** `botPower` estima atributos efetivos, palavras-chave, invocações, auras, mortes, ecos, abertura e adjacências. `botGrowth` estima crescimento, recursos e ciclagem; vida baixa reduz o horizonte. Não há compra obrigatória pela família inicial.
3. **Compras e alvos:** `botPlanCard` copia mão/campo, resolve triplas, testa substituições e alvos válidos, aplica entradas e reorganiza. Uma venda pode financiar a compra. Husky experimenta cada posição para atingir os dois vizinhos; autoalvos são traduzidos para o UID real depois de triplas.
4. **Duas compras:** a busca considera duas primeiras candidatas e as outras ofertas visíveis, reavaliando após a primeira compra real. Não conhece ofertas futuras.
5. **Combates:** as duas melhores compras elegíveis competem com a mesa atual contra até dois campos públicos. São oito sementes no normal, doze no difícil e duas no fácil, com lados alternados. Projeções incluem fim do turno; vitória, dano e risco de eliminação entram na avaliação.
6. **Evolução:** considera custo, turno, força, vida e oportunidade. Há abertura para evoluir na segunda rodada; campo criticamente fraco prioriza sobrevivência. Evoluções gratuitas são aproveitadas.
7. **Economia:** compra, vende recursos, evolui, renova ou congela uma oportunidade. Créditos gratuitos são usados antes do ouro. Ouro restante só é aceito com congelamento valioso, salvo limite operacional registrado de 90 ações. Créditos podem permanecer ao preservar uma oferta.
8. **Posição:** resolve Alfa/Cérbero/Aranha/Jaguatirica e ordem de atacantes/suportes. Testa quatro trocas no normal e oito no difícil; confirma a escolhida com sementes novas, 16 combates por formação no normal.

## Adaptação às cartas aprovadas

- O valor de Suçuarana, Kraken, Pavão e Prismático considera os beneficiários que já estavam no campo. Ancestral projeta crescimento dos outros Dragões; Coral considera somente Dragões e o limite de dois. Roc avalia proteção/Ataque duplo de duas Aves e Mariposa usa +6/+6.
- Sagui estima oportunidades futuras em Felinos, Aquáticos, Insetos e grupos mistos; Vaga-lume aumenta o acesso à ciclagem de insetos. Não conta apenas os Ao jogar já gastos nas cartas permanentes.
- As projeções de Dente-de-Sabre/Fenrir usam um estado privado completo para enfileirar descobertas. Elas recebem valor estimado, sem escolher recursivamente uma sequência ilimitada nem consumir RNG real.
- Renovação gratuita, desconto da evolução e Alevinos entram na avaliação. Vendas reais e prospectivas executam `onSale`, inclusive ao descartar da mão. Se a venda cria a terceira ficha, a prévia recalcula fonte, alvos e posições depois da tripla.
- `getCompositions` e `COMPOSITION_CATALOG` reproduzem o [detector do relatório](../simulador/composicoes.cjs). São 13 composições de família, seis menageries e “Em formação”. Testes conferem a equivalência. O rótulo descreve peças presentes; não obriga o bot a atingir uma receita.

## Coeficientes e limites

Valor: força + crescimento × (0,85 + 0,7 × horizonte) + (economia + ciclagem) × horizonte + recursos, com horizonte de 0,65 a 3,5. Crédito de renovação vale 2, ponto de desconto atual 1,6, Alevino na mão 2,5. Uma descoberta prospectiva vale 4 + 1,2 × tier; recompensa de tripla usa 7 + 2 × tier. São aproximações escritas no código, não valores aprendidos.

Vitória simulada usa escala 20 + 1,5 × raiz da força inicial; empate vale metade. Dano pesa mais abaixo de 16 de vida, com penalidade adicional para derrota letal. RNG de busca é independente de `state.rng`. `botUnit` remove somente o histórico de apresentação das cópias; atributos, habilidades e estado real permanecem.

A busca é curta e heurística. Pode preferir efeitos imediatos e não descobrir ciclos cujo retorno exige muitas compras. As ofertas são ilimitadas, sem pool compartilhado. Pouca exposição de uma composição não prova fraqueza humana. `p.botReport` guarda o último turno: compras, vendas, renovações pagas/gratuitas, evolução, saldo, congelamento, planos antes/depois, posição e contadores de busca.

## Evidência e reprodução

A [comparação reservada](reports/bots.md) executa quatro bots atuais contra quatro com política tradicional, **todos sob as cartas aprovadas**, em 12 seeds com lugares invertidos, totalizando 24 lobbies. O [controle executável](../balance/baselines/2.8.0-tradicional.cjs) preserva as decisões tradicionais e adapta contexto de descobertas/vendas; ele não planeja créditos gratuitos. O ganho mede o conjunto das adaptações, não cada componente. Posição tem diagnóstico próprio com as mesmas cartas e sementes externas à busca.

A [comparação das cartas](reports/cartas-comparacao.md) é outro experimento, histórico 2.5→2.7: 1.400 lobbies por versão usando a política tradicional. O [painel por composição](../simulador/resultados/composicoes.html) descreve os bots atuais. Não somar esses protocolos nem reapresentar os 2.6.0 como atuais.

Antes de ajustar coeficientes, leia [COMECE_AQUI](../COMECE_AQUI.md), [manutenção](MANUTENCAO.md) e [progress log](PROGRESS_LOG.md). Use novas seeds de desenvolvimento e um novo teste reservado. Registre força, exposição, recursos e limites; não adapte a política para fabricar vitórias de uma classe. O [laboratório PPO](../aprendizado/CONTINUIDADE.md) continua histórico e incompatível; nenhum treino novo foi iniciado.

## Adaptação econômica e de capacidade 2.8.0

Prévia e execução respeitam `boardLimit` de 5–10; busca de posição simula o mesmo limite. As descobertas ao jogar entram no valor da fila privada de recompensas. Água-Viva/Areia contribuem para economia futura limitada por espaço, ecos e Renascer, sem dano fictício na avaliação do combate. O servidor usa a mesma política para vagas bot e desconectados. A validação atual 4 × 4 usa 12 pares/24 lobbies com baseline `2.8.0-tradicional.cjs`, catálogo e combate idênticos; o rótulo inicial não força família. Os resultados 200/200 da 2.7.0 são históricos e não devem ser apresentados como nova amostra.


A versão 3.2.0 permite escolher Explorador/Guardião/Predador por vaga na tela inicial. São níveis de busca da política adaptativa vigente (2/8/12 cenários básicos e largura de posicionamento), sem bônus de atributos ou ouro. Não são os agentes experimentais homônimos da GUI. [Configuração e limitações](contas-e-partidas.md). A coorte histórica não foi refeita para medir força relativa desses níveis.

Correção 3.3.1: lojas congeladas de humanos e bots completam vagas no próximo recrutamento. A política de escolha permanece inalterada, mas ofertas/RNG e trajetórias posteriores podem mudar. A coorte 3.3.0 foi preservada sob seu snapshot; os dois lobbies funcionais novos não estimam força ou equilíbrio.
