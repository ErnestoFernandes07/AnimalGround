# Direção e revisão da coleção

**3.3.0 · 02/12/2026:** 92 retratos. Novo [Camarão das Correntes](../assets/portraits/camarao.webp), gerado pela ferramenta integrada `image_gen`, com [prompt exato e revisão](camarao-prompt.json). Camarão realista âmbar/vermelho em poça de recife, diagonal, patas e antenas coerentes. Original preservado em `art/originals/camarao.png`; WebP publicado no projeto. Geração e inspeção individual, seguidas somente de redimensionamento/codificação pelo pipeline. Os demais retratos foram preservados.

**Atualização 3.1.0 · 02/12/2026:** Nenhum retrato de animal foi alterado na 3.1.0. Maré usa o ícone vetorial autoral assets/mare.svg, separado das 91 artes de animais e sem PNG original. Não adicionar essa habilidade ao inventário de retratos WebP.

As 92 cartas de animais usam imagens individuais geradas com a ferramenta integrada `image_gen`, pelo fluxo da skill `imagegen`. O jogo referencia os WebP em `assets/portraits`; os PNGs em `art/originals` preservam os originais em maior resolução e ficam fora do pacote GitHub. Não há dependência de imagens remotas.

O conjunto adota fantasia com texturas realistas de pelagem, escamas, penas e quitina. Predadores e criaturas de fim de jogo têm postura mais ameaçadora; animais de apoio mantêm aparência compatível com sua função. Fenrir segue a direção de um lobisomem agressivo inspirada na referência do usuário.

Os 12 dragões foram refeitos como wyverns reptilianos: duas patas traseiras e duas asas que constituem os membros anteriores, membranas amplas e corpo adequado à aparência de voo. Os nomes de pedras indicam pigmentação ou iridescência das escamas; não há cristais no corpo.

| Dragão | Pose e enquadramento |
| --- | --- |
| Brasa | Salto de decolagem, perfil em subida. |
| Musgo | Escalada em tronco, cabeça voltada para trás. |
| Cobre | Curva no ar, vista inferior e asa próxima em perspectiva. |
| Areia | Pouso em duna, uma pata tocando a areia. |
| Ametista | Pendurado de cabeça para baixo em arco de pedra. |
| Névoa | Voo baixo sobre água, pescoço voltado para o reflexo. |
| Coral | Ameaça em rocha costeira, uma asa erguida. |
| Tempestade | Subida vertical sob chuva. |
| Esmeralda | Avanço baixo sobre tronco, asas dobradas. |
| Rubi | Mergulho em curva, garras preparadas. |
| Prismático | Giro em altitude, visto de cima em diagonal. |
| Ancestral | Salto de penhasco em direção ao observador. |

Os dragões foram inspecionados individualmente quanto à ligação entre membros e corpo, duas patas, duas asas, dedos e continuidade das membranas. As mãos das asas de Musgo e Esmeralda receberam uma revisão adicional: um polegar curto de apoio e quatro dedos alongados sustentando a asa, removendo o aspecto de patas extras. As demais cartas foram conferidas nas folhas de contato em `outputs/expansao/revisao-arte`.

`portrait-prompts.json` registra o prompt de cada imagem e as revisões. `portrait-overrides.json` mantém as correções ao regenerar esse manifesto com `node scripts/art/prepare_portraits.cjs`. Esse comando prepara instruções; não gera imagens nem chama uma API.

`python scripts/art/finalize_portraits.py` valida os 92 PNGs, produz WebP de até 768 px com qualidade 88, registra hashes em `art/manifest.json` e monta folhas de contato para inspeção. Esse processamento apenas redimensiona e codifica as imagens; não altera a composição artística.

`scripts/art/generate_cards.py` e `art/legacy/cards/*.svg` são recursos da arte anterior, preservados para referência. O jogo atual usa os novos retratos.

## Alevino — integração 2.7.0

O retrato de `token-alevino` foi gerado com a ferramenta integrada de imagens, como peixe juvenil realista em água rasa, em diagonal ascendente. Inspeção individual conferiu anatomia, nadadeiras e leitura no recorte. Original em `art/originals/token-alevino.png`, versão de jogo em `assets/portraits/token-alevino.webp`. Prompt em `portrait-overrides.json` / `portrait-prompts.json`; conversão a 768 px, qualidade 88. Não foi usado um gerador procedural para substituir a ilustração. São 91 retratos e sete folhas de contato.

Reclassificação 3.4.0: Polvo passou de T4 2/5 a T3 1/4. Retrato e prompt original preservados; `currentTier` registra o nível atual sem reescrever a condição em que a imagem foi produzida. Nenhuma imagem nova nesta revisão.
