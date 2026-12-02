# Aquáticos e invocações — 3.4.0

02/12/2026 · **Aprovado e implementado.** Pedido: aplicar os cinco ajustes, revisar todas as invocações, testar e publicar. Esclarecimento posterior: geradoras fracas não devem transferir buffs automaticamente; Leviatã conta Marés usadas nele. [Antes/depois estruturado](aquaticos-3.4.0.json) · [Habilidades atuais](../habilidades.md).

| Nº | Carta | Regra implementada | Dourada |
| --- | --- | --- | --- |
| 1 | Polvo | Nível 3, 1/4. Fim do turno melhora permanentemente o ataque das Marés em +1. | 2/8; melhoria +2. |
| 2 | Orca | Ao jogar melhora permanentemente as Marés em +1/+1. Corpo 3/4 mantido. | +2/+2. |
| 3 | Moreia | Ao jogar recebe duas Marés; fim do turno prepara duas para a próxima taverna. Corpo 3/5. | Quatro em cada efeito. |
| 4 | Arraia | Cada Maré em outro Aquático concede +1/+1, sem limite de ativações por turno. | +2/+2. |
| 5 | Kraken | Nas primeiras três Marés em Aquáticos, os outros Aquáticos recebem +2/+2, incluindo este Kraken. Só o maior Kraken reage. Ao jogar recebe duas Marés. | Reação +4/+4; ao jogar quatro Marés. |
| 6 | Leviatã | Provocar. Ao morrer causa 3 + 2 por Maré usada nele a cada inimigo. Corpo 3/9. | 6 + 4 por Maré usada nele. |

## Revisão genérica das invocações

| Carta | Normal → dourada | Herança permanente |
| --- | --- | --- |
| Formiga | Uma Larva 1/1 → 2/2 | **Não** |
| Abelha | Duas Larvas 1/1 → 2/2 | **Não** |
| Filhote | Um Lobinho 2/2 → 4/4 | **Não** |
| Coiote | Dois Lobinhos 3/3 → 6/6 | **Não** |
| Flamingo | Duas Plumas 3/2 → 6/4 | **Não** |
| Baleia | Dois Peixinhos 3/3 → 6/6 | Sim, uma vez em cada invocação |
| Rainha | Três Soldados 4/4 → 8/8 | Sim, uma vez em cada invocação |
| Lobo Ancestral | Dois Lobos Espirituais 7/7 → 14/14, com Provocar | Sim, uma vez em cada invocação |

O sufixo automático que declarava herança para todas as geradoras foi removido. As três exceções possuem texto próprio normal/dourado e a marca explícita `inheritSummonBuffs`. Sem essa marca, o motor invoca o corpo básico. Só ataque/vida permanentes transferem: palavras-chave concedidas, contagem de Marés e buffs de combate não. Dingo, Escaravelho e Abutre ainda melhoram os recém-invocados enquanto vivos; sua origem é registrada separadamente.

## Contagem do Leviatã e compatibilidade

- Cada Maré aplicada com sucesso soma uma em `tidesReceived`; potência da Maré, reação de Arraia/Kraken e multiplicadores não criam usos extras. Alvo inválido/cancelamento não conta.
- A tripla soma as três contagens uma vez. Tatu repete o dano calculado. Renascer volta básico com contador zero; não reusa o investimento do original.
- Saves anteriores continuam aceitos. Não é possível reconstruir com segurança quantas Marés antigas originaram buffs agregados; contagem ausente começa em zero, preservando os atributos existentes.
- Limite técnico 9999 em contagem/dano/atributos. Isso não é teto de balanceamento das Marés. Mão e reservas continuam com dez vagas; Tubarão/Kraken mantêm três reações e Caranguejo mantém seu bônus de vida na primeira Maré.
- O retrato do Polvo foi mantido; somente tier/atributos foram revistos. Não há novos animais ou mudança de IDs/save v1.

## Avaliação e continuidade

[128 lobbies de bots](../reports/aquaticos-3.4.0.md) · [presença por carta/fase](../reports/aquaticos-3.4.0-presenca.html) · [36 controles](../reports/aquaticos-3.4.0-controlado.md). As duas coortes são separadas. O controle mantém o roteiro anterior e não cobre Camarão/Leviatã nem Polvo comprado cedo. Não inferir equilíbrio humano ou causalidade de uma carta a partir da taxa de bots.

Antes de mudar novamente: leia [manutenção](../MANUTENCAO.md), testes de Aquáticos/herança, texto normal/dourado, bot/estimador, alvo e cancelamento, contador/tripla/save, features e coletor. Atualize catálogo, relatórios, índice e log; preserve coortes com seus próprios hashes.
