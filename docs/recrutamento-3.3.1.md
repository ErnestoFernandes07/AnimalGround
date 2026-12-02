# Recrutamento e cadastro — 3.3.1

Correções de 02/12/2026. [QA dirigido](reports/verificacao-recrutamento.json) · [lobbies funcionais](reports/verificacao-recrutamento-lobbies.json) · [índice](index.md).

- Auras: menos varreduras de geometria, markup/estilos inalterados reutilizados, pista medida uma vez por quadro, animações das cópias ocultas pausadas. Transições de hover/queda ainda acompanham as cartas e habilidades adquiridas/perdidas continuam atualizando o desenho. A prévia do arraste só é reconstruída quando muda de destino; o fantasma se move por transform.
- Congelamento: preserva ordem, UID e buffs das ofertas existentes. No próximo recrutamento, completa até 3/4/4/5/5/6 ofertas conforme o nível e descongela. Ofertas novas respeitam o tier atual. Vale para offline, servidor e bots; não altera a evolução imediatamente.
- Maré: arrastar sobre um aliado destaca o alvo e aplica diretamente, inclusive em campo cheio. Soltar em lacuna/fora cancela. Alvo inválido ou já removido não consome a carta. Clique e teclado continuam disponíveis; descartar na loja continua sem ouro.
- Cadastro: senha simples, como `123`, explicitada na tela. API ausente/HTML, rede e timeout de 15 segundos recebem mensagens próprias. Formulário é liberado após erro e preserva os dados para nova tentativa. O nome de usuário continua exigindo 3–28 caracteres.

O servidor existente em localhost:3000 respondeu 404 à API de contas; o navegador exibiu a orientação de reinício. Um servidor atualizado isolado aceitou cadastro com `123` e mostrou o perfil. Não se atribui com certeza a falha anterior do usuário a esse endereço, pois ele não recordava onde abriu. Encerre as salas antes de fechar a janela antiga e executar SERVIDOR.cmd novamente. Contas persistentes são mantidas em `.local`; salas em memória se encerram no reinício.

## Validação e limites

Regressões automatizadas cobrem reposição em todos os tiers/lojas vazias, ofertas preservadas com buffs, alvo direto em campo cheio, alvo inválido, cancelamento, API ausente, cadastro simples, rede/timeout e ausência de varreduras ociosas disparadas por eventos de filhos de cartas. O teste de auras mantém a atualização de habilidades e o recorte horizontal.

No navegador, fixture importada pela interface: Maré transformou o Gatinho 2/2 em 3/3 e reduziu a mão 3→2 sem abrir seleção; arraste para lacuna manteve a mão e não abriu seleção. Após combate, nível 4 preservou a oferta `u1` e completou cinco cartas. Sem overflow externo em 390×640, 360×640, 844×390 e 1280×800; nenhum erro JS observado no servidor de teste. Não houve medição de FPS, teste em celular físico nem repetição dos seis protocolos integrais 3.3.0. Estes permanecem identificados como evidência histórica, com fontes/hashes preservados.

Dois lobbies até campeão, seeds 19331001/19331002, ambos com 15 rodadas; congelamento dirigido após recrutar para exercitar a correção. Foram 45 e 53 reposições, zero alertas do auditor. Operações, mãos/lojas/campos, estados, RNG, combates completos, resultados e fontes ficam em `outputs/recrutamento-331/lobbies`. O coletor recusa sobrescrita. Esses testes não medem equilíbrio humano nem substituem os 64 lobbies da 3.3.0, preservados com o motor anterior. A reposição muda ofertas/RNG e pode mudar partidas futuras. Cartas/douradas, IDs, save v1, política dos bots e dados/treinos históricos preservados.
