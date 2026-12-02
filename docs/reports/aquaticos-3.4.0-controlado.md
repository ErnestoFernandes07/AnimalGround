# Aquáticos 3.4.0 — controle com roteiros fixos

[Dados](aquaticos-3.4.0-controlado.json) · [Método original](../laboratorio-composicoes.md). 36 lobbies completos, sem decisões dos bots. Mesmas compras prescritas do laboratório original, sob o novo motor. Esta publicação não sobrescreve a referência histórica.

| Cenário | Composição | Custo líquido até núcleo | Rodada | Chegaram vivos | Vida perdida mediana | Crescimento permanente em três rodadas sem combate |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Acesso direto | mares | 36 | 7 | 24/24 | 19.00 | 42 |
| Acesso direto | matilha | 33 | 7 | 24/24 | 4.50 | 40 |
| Acesso direto | enxame | 30 | 7 | 24/24 | 13.00 | 0 |
| Acesso direto | mortes | 43 | 9 | 24/24 | 18.00 | 4 |
| 1 renovação | mares | 36 | 7 | 24/24 | 19.00 | 42 |
| 1 renovação | matilha | 36 | 7 | 24/24 | 7.00 | 40 |
| 1 renovação | enxame | 33 | 7 | 24/24 | 12.50 | 0 |
| 1 renovação | mortes | 47 | 9 | 24/24 | 20.50 | 4 |
| 2 renovações | mares | 36 | 7 | 24/24 | 13.50 | 0 |
| 2 renovações | matilha | 36 | 7 | 24/24 | 4.00 | 40 |
| 2 renovações | enxame | 36 | 7 | 24/24 | 10.00 | 0 |
| 2 renovações | mortes | 51 | 9 | 23/24 | 24.00 | 4 |

## Limites e interpretação

- Roteiro antigo preservado deliberadamente: Polvo continua comprado a partir da rodada 7; não explora sua nova disponibilidade T3, nem Camarão ou Leviatã. Não é o potencial máximo dos Aquáticos.
- Ofertas são garantidas e cobram o custo de procura definido no cenário. Não representa frequência natural de lojas.
- Ganho de atributos em bancada e sobrevivência no lobby são protocolos diferentes; a bancada sem combate não entrega recompensas de morte. Invocações e bônus temporários não são soma permanente.
- A versão também tornou cinco invocações básicas. Qualquer diferença mede o pacote e os roteiros, não um efeito isolado de buffs Aquáticos.
- Sementes e motor diferem da referência original; a comparação entre referências é descritiva. Os três cenários também têm seeds próprias.

Fontes e hashes no JSON; todos os lobbies, preparos e combates isolados permanecem em `simulador/execucoes/laboratorio-aquaticos-340-final-16600001`. Reanalisar sem jogar: `node balance/mares/controlled.cjs simulador/execucoes/laboratorio-aquaticos-340-final-16600001`.
