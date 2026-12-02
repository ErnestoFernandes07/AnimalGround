# Laboratório de partidas

**Atualização 3.1.0 · 02/12/2026:** Referência atual: docs/reports/familias-3.1.0.md (na raiz do projeto). Replays completos em simulador/execucoes/gui/20261202052956877-6edbb1. Os painéis tradicionais em resultados continuam históricos 2.8.0. Para novas coletas, use GUI.md ou balance/mares/run.cjs, sempre preservando a partida integral.

**Experimento Estrategista v2:** [continuidade e pesquisa](../docs/estrategista-v2.md), [resultados](../docs/reports/estrategista-v2.md), [dashboard](../docs/reports/estrategista-v2.html). Registros integrais por execução; análise pode ser regenerada sem jogar.

## Interface para novas execuções

**02/12:** disponível também Estrategista v1, sexta política experimental. [Regras e teste](../docs/estrategista.md). Execuções anteriores preservadas.

Abra [ABRIR_SIMULADOR.cmd](ABRIR_SIMULADOR.cmd): seleção de oito bots entre Iniciante, Intermediário, Adaptativo, Arquiteto e Explorador; quantidade, seed, rotação, regras, campo 5–10 e 1–4 partidas simultâneas. Node.js 22+, sem instalação de pacotes ou API de IA. Execuções sem consumo de tokens.

O [guia GUI.md](GUI.md) explica todos os índices, arquivos e limitações. O painel compara bots, compras/posse de cartas, cartas ausentes do campo final e histogramas, com inspeção por partida/jogador/rodada. Gera TXT, CSV e registro integral gzip, arquiva fontes e permite parar/retomar ou regenerar derivados sem jogar. Saída: `simulador/execucoes/gui/ID`; comece pelo `resumo.txt` dessa execução. [QA funcional](../docs/reports/simulador-gui-qa.json), separado das amostras abaixo.

## Protocolos e referências anteriores

Para treinar agentes, use o [laboratório de aprendizado 4 × 4](../aprendizado/README.md). Ele compartilha as regras do motor, mas usa aprendizes e sementes próprias; suas taxas não devem ser somadas aos resultados dos bots tradicionais deste diretório.

Última revisão: **30/11/2026 · 2.8.0, regras e descobertas econômicas**. Comece pelo [painel de composições](resultados/composicoes.html), [TXT compacto](resultados/composicoes-resumo.txt) e [interpretação](resultados/analise-fases.md). Menageries aparecem separadas de famílias. [Comparação controlada das cartas](../docs/reports/cartas-comparacao.md), [bots 4 × 4](../docs/reports/bots.md) e [continuidade](../COMECE_AQUI.md) são protocolos distintos.

Para criar outro simulador, integrar modelos ou construir outro dashboard, leia [METODO.md](METODO.md): ciclo exato, RNG, fórmulas, API e contrato de dados. O [JSON Schema](schema.json) documenta o formato e [validar-dados.cjs](validar-dados.cjs) verifica a consistência dos resultados.

## Medir early, mid, late e cartas transitórias

```text
node simulador/analise-fases.cjs --games 80 --seed 8400001 --samples 8 --combat-seeds 4 --publish
node simulador/relatorio-fases.cjs
node simulador/validar-fases.cjs
```

O [protocolo por fases](FASES.md) especifica observadores, denominadores, núcleos/pivôs, amostragem e diagnósticos pareados. A referência 2.8.0 usa **80 lobbies de busca adaptativa**; os 400 da 2.7.0 foram preservados como históricos. O [histórico 2.5.0](../docs/reports/historico/2.5.0/README.md) conserva os 1.400 lobbies da política fixa. O agregado inclui as 84 cartas em R1–4, R5–9 e R10+, presença na trajetória campeã mesmo após venda, ecos/chaves, confrontos com menos atributos, concentração e contribuição das habilidades. [Contrato](schema-fases.json) e [validador](validar-fases.cjs) permitem consumo separado.

Resultados não representam aprendizes nem jogadores humanos. Cada controlador tem sua evidência; não misturar essas amostras. A comparação dos bots, a avaliação focal, os lobbies auditados e as fases têm finalidades e sementes separadas.

## Simular X partidas

Na raiz do projeto, com Node.js:

```text
node simulador/simular.cjs --games 140 --seed 3600001 --trace-games all
```

Troque `140` pela quantidade desejada (1–10.000). Cada partida é um **lobby com oito bots** e termina com um campeão real, inclusive após a eliminação do observador. Os 14 rótulos iniciais alternam entre assentos (80 participações cada em 140 lobbies), mas não obrigam as compras da nova política. Use os núcleos efetivamente presentes na análise de composição. Sementes, motor e parâmetros iguais reproduzem o resultado. Desempate em 35 rodadas é contado separadamente.

Por padrão, são 140 partidas e as primeiras 14 têm replay/auditoria de eventos. `--trace-games all` audita todos os combates de todas as partidas. `--trace-games 0` mede estatísticas e valida os estados sem gravar eventos; não confundir essa execução com uma inspeção de ataques. Cada execução usa um diretório identificado por hash/seed/parâmetros em `execucoes`, preservando outras versões. `--out PASTA` escolhe um destino explícito.

```text
node simulador/simular.cjs --games 1000 --seed 2700001 --trace-games 20
node simulador/simular.cjs --games 1 --seed 3600001 --trace-games all --round 15
```

O segundo comando reproduz uma partida e limita o **TXT detalhado** à rodada 15. A partida inteira ainda é executada e auditada; o filtro não altera a aleatoriedade.

## Saídas e leitura com poucos tokens

| Arquivo | Utilidade |
| --- | --- |
| `resumo.txt` | Totais da amostra, predominância, uma linha por campeão e todos os alertas. Começar aqui. |
| `partida-SEED.txt` | Detalhes dos confrontos da partida auditada. Usar a rodada/seed apontada no resumo. |
| `exemplo-combate.txt` | Último combate de um campeão, para entender o formato. |
| `dados.json` | Estatísticas, campeão e formação de cada lobby, classificação dos oito bots, alertas e parâmetros. |
| `index.html` | Relatório offline com filtros, ranking de cartas, formação de cada campeão e sobreviventes da última luta. |

```text
rg -n "^!|^CAMPEÃO|^R15" simulador/execucoes/PASTA/partida-3600001.txt
```

No TXT, `a1` e `b1` identificam unidades **dentro de um combate**. `a1>b2(8,0)` significa ataque com vida restante 8 no atacante e 0 no alvo. `²` marca o segundo golpe de Ataque duplo. `x` é morte; `N` invocação; `S-` perda de Escudo. `+a1[cerbero:4/4]` registra origem e ganho. A legenda fica no início de cada arquivo; a formação inicial contém os IDs das cartas e atributos. Os eventos repetem somente o que mudou, não o estado JSON inteiro.

Para analisar um save real exportado durante a batalha:

```text
node simulador/inspecionar-save.cjs minha-partida.json --out outputs/diagnostico.txt
```

O save é apenas lido. Use **Pausar combate → Menu → Exportar partida**. Um save já na taverna não contém o replay anterior completo. Replays antigos sem eventos suficientes têm cobertura limitada, explicitada no diagnóstico.

## Estatísticas disponíveis

- **Campeão por lobby:** identidade, preferência inicial, família predominante real, vida do guardião, taverna, limite de ouro, rodada final, douradas e formação com a origem dos buffs.
- **Ataque, vida e soma permanentes:** média, mediana, P10/P90 e extremos. São atributos do board persistente após o último fim do turno; não são a vida restante dos sobreviventes.
- **Último combate:** resultado, adversário, sobreviventes, tokens e atributos temporários/restantes separados dos permanentes.
- **Predominância:** cada carta comum dá um voto à família impressa; todas as famílias contam à parte. Empates são `misto`. Famílias não ativam bônus automáticos. `getFamilyCounts` informa presença e pode contar universais em várias famílias; diversidade continua usando corpos distintos. O campo legado `synergies` permanece vazio nas novas simulações.
- **Estratégias preferidas:** participações, vitórias, taxa por participação, IC95 de Wilson, colocação média e Top 4. Não confundir essa preferência com a família que terminou dominante no board.
- **Cartas:** presença em formações finais, campeões, percentual de campeões, Top 4 e taxa condicional de vitória quando presente. Cópias repetidas contam uma vez por formação nessa tabela.
- **Qualidade da execução:** rodadas, combates, combates auditados, eventos, ataques, invocações, alertas e desempates por limite. Um estado inválido aborta a execução; resultados incompletos não substituem os publicados.

O relatório não faz nerfs/buffs automaticamente. Taxas por carta têm viés de escolha, tier e composição. Um suporte pode ganhar com corpo pequeno; uma criatura grande pode ser consequência de uma estratégia forte, não a causa. Para avaliar mudanças, use amostras com as mesmas sementes e confira também os resultados por estratégia. Os intervalos são descritivos; comparações entre estratégias do mesmo lobby são dependentes. Uma amostra nova ajuda a evitar ajustar o jogo apenas aos seeds usados no diagnóstico.

## Auditoria de comportamento

O [auditor](auditar.cjs) verifica: ordem da fila; alternância dos lados e segundo golpe de Ataque duplo; atacante/alvo vivos; respeito a Provocar; consumo de Escudo; origem e elegibilidade da Larva; limite escolhido de 5–10 unidades; IDs/atributos; e ataque/vida em relação ao histórico de buffs. O simulador também valida os estados e confere que o combate não alterou os atributos da formação permanente.

`LIMITE_ATAQUES` pede revisão e não confirma sozinho um bug. Outros alertas indicam invariantes violadas e incluem seed, rodada, lados e índice do evento. A execução termina com código 2 se houver alertas; código 1 indica falha da execução. O verificador foi testado contra o bug **real** de ataques repetidos no motor 2.0, além de falhas inseridas de propósito em alvos, Escudo, atributos e Larvas.

Essas verificações não cobrem todos os erros possíveis, qualidade das decisões dos bots ou problemas visuais. Zero alertas significa apenas que as regras verificadas passaram na amostra indicada.

## Publicar uma nova referência local

```text
node simulador/simular.cjs --games 140 --seed 3600001 --trace-games all --publish
node simulador/verificar-relatorio.cjs --playwright CAMINHO_DO_PLAYWRIGHT
```

`--publish` atualiza apenas `resultados` com dados, resumo, exemplo e HTML; os TXT completos ficam em `execucoes`. Não faz upload à internet. Depois, revise [COMECE_AQUI.md](../COMECE_AQUI.md), o [progress log](../docs/PROGRESS_LOG.md) e o [roteiro](../docs/MANUTENCAO.md), registre os hashes e gere o pacote. A pasta `execucoes` não entra no Git; `resultados` acompanha o projeto para que outro chat tenha uma referência pronta.

## Última referência

140 lobbies, sementes **3600001–3600140**, **2.060 rodadas**, **6.795 combates auditados**, zero alertas/desempates. Soma campeã média **257,88**, mediana **234,5**. [Dados](resultados/dados.json) vinculam fonte/hash. Separadamente, 400 lobbies por fases classificaram 310 campeões como menagerie; [análise](resultados/analise-fases.md).

## Composições e integração externa

Use [COMPOSICOES.md](COMPOSICOES.md), [schema-composicoes.json](schema-composicoes.json) e [composicoes.json](resultados/composicoes.json). O detector tem 19 composições e “Em formação”; menagerie não é família. O relatório gera fases, finais, confrontos, transições e exemplos de todos os campeões, com categorias exclusivas e tags sobrepostas.

~~~text
node simulador/composicoes-relatorio.cjs
node simulador/validar-composicoes.cjs
~~~

O comando reclassifica o bruto existente sem repetir lobbies. Sempre use o motor cujo hash coincide com a coleta. O pacote traz agregados; para outra máquina recalcular rodadas, reproduza as seeds ou transfira o JSONL comprimido separadamente.

## Capacidade e versão 2.8.0

`simular.cjs --max-board 10` seleciona a capacidade do campo para todos. O JSON registra `parameters.rules`; versões antigas sem esse campo equivalem a 7/sem tempo. `combat.maxBoard` guia o auditor; TXT identifica o campo e `D` identifica descoberta pendente na próxima taverna. Bots headless não esperam o cronômetro humano. A coleta publicada usa 28 lobbies auditados/80 por fases e não mistura o online humano às amostras. `balance/verify-rule-lobbies.cjs` cobre quatro lobbies por capacidade.

## Registro obrigatório para novas coletas

Novas simulações devem salvar a partida inteira, incluindo recrutamento e todas as zonas. Prefira a [GUI e seu contrato integral](GUI.md), validada com lobbies funcionais. O [protótipo anterior](../docs/cartas-percurso.md) permanece identificado com sua cobertura limitada de testes. As CLIs históricas deste documento preservam referências antigas e não passam a gravar automaticamente o que não registravam. Para consultar cartas antigas, abra [o painel de percurso](../docs/reports/cartas-percurso.html); regenerá-lo não exige simular.
