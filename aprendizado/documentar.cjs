'use strict';
// Documentation-only derivation: never simulates games or changes any model.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const E=require('../src/engine.js'),validate=require('./validar.cjs');
const folder=path.join(__dirname,'resultados'),source=path.join(folder,'dados.json');
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const report=JSON.parse(fs.readFileSync(source,'utf8'));validate(report);
assert.ok(report.holdout,'Conclua o teste reservado antes de documentar o comportamento.');
const {initial,trained}=report.holdout;
const players=e=>e.gamesData.flatMap(g=>g.players.filter(p=>p.agent.startsWith('rl-')));
const a=players(initial),b=players(trained),mean=xs=>xs.length?xs.reduce((s,x)=>s+x,0)/xs.length:null;
const describe=ps=>({entries:ps.length,wins:ps.filter(p=>p.rank===1).length,meanRank:mean(ps.map(p=>p.rank)),meanPoints:mean(ps.map(p=>p.points))});
const preferences=E.STRATEGIES.map(s=>({id:s.id,name:s.name,family:s.family,plan:s.plan,core:s.core,cycle:s.cycle,
  initial:describe(a.filter(p=>p.strategy===s.id)),trained:describe(b.filter(p=>p.strategy===s.id))}));
const dominance=[...E.FAMILIES.map(f=>f.id),'misto'].map(f=>({family:f,initial:describe(a.filter(p=>p.dominant===f)),trained:describe(b.filter(p=>p.dominant===f))}));
const actionTypes=[...new Set([...Object.keys(initial.actionCounts),...Object.keys(trained.actionCounts)])];
const actions=actionTypes.map(type=>({type,initial:initial.actionCounts[type]||0,trained:trained.actionCounts[type]||0,
  initialPerTurn:(initial.actionCounts[type]||0)/initial.actionCounts.end,trainedPerTurn:(trained.actionCounts[type]||0)/trained.actionCounts.end}));
assert.equal(preferences.reduce((s,p)=>s+p.initial.entries,0),initial.learners.entries);
assert.equal(dominance.reduce((s,p)=>s+p.trained.entries,0),trained.learners.entries);
assert.equal(actions.reduce((s,p)=>s+p.trained,0),trained.decisions);
const result={schema:1,dataSha256:sha(source),toolSha256:sha(__filename),engineSha256:report.sources['src/engine.js'],
  selectedAt:report.bestAt,lobbiesPerVersion:initial.games,entriesPerVersion:initial.learners.entries,preferences,dominance,actions,
  forcedEnds:{initial:initial.forcedEnds,trained:trained.forcedEnds},
  method:'Agregação dos logs compactos do teste já realizado, sem nova simulação. Preferência inicial não equivale a estratégia aprendida. Predominância não equivale a combo.'};
fs.writeFileSync(path.join(folder,'estrategias.json'),JSON.stringify(result,null,2)+'\n');
const n=x=>x===null?'—':x.toLocaleString('pt-BR',{minimumFractionDigits:3,maximumFractionDigits:3});
const integer=x=>x.toLocaleString('pt-BR');
const labels={buy:'Comprar',play:'Jogar',end:'Encerrar',upgrade:'Evoluir',reorder:'Reordenar',discover:'Descobrir',sell:'Vender do campo',sellHand:'Vender da mão',refresh:'Renovar',freeze:'Congelar/descongelar'};
const lines=[
  '# Estratégias programadas e comportamento observado',
  '',
  'Derivado automaticamente de [dados.json](dados.json), pelo [gerador documental](../documentar.cjs). Este documento não executa partidas ou atualiza pesos. Os valores completos e hashes estão em [estrategias.json](estrategias.json).',
  '',
  '## O que é programado e o que foi aprendido',
  '',
  'Os quatro adversários usam a política tradicional: pontuação de cartas/núcleo, busca de triplas, prévia de buffs, evolução, venda de excedentes e posicionamentos de Aranha e líderes canídeos. Eles não aprendem.',
  '',
  'Os quatro aprendizes começam com um prior diferente, definido em `priorLogits`: preferência por peças de valor, triplas, presença de campo, jogar cartas da mão, trocar a unidade mais fraca, evoluir por rodada, renovar e posicionar. O prior permanece congelado. As redes aprendem uma correção nos logits de cada ação e uma estimativa de retorno. Nenhum nome de composição é uma saída da rede.',
  '',
  '**Não há evidência suficiente para afirmar que uma rede descobriu e dominou um combo novo.** Os dados registram a preferência inicial, a família predominante no campo final e as ações tomadas. É possível constatar mudanças de frequência; atribuir uma intenção estratégica exige replays ou instrumentação adicional.',
  '',
  'As listas `cycle` descrevem apoios sugeridos e não comandam diretamente a rotação dos aprendizes. A regra de “seis peças fixas e uma vaga de ciclo” também não é imposta. A família inicial influencia o prior, mas ações de outras famílias permanecem disponíveis.',
  '',
  '## As 14 preferências de partida',
  '',
  'A contagem de participações por versão aparece em cada linha. As médias são descritivas de subgrupos pequenos, não um ranking causal das estratégias.',
  '',
  '| Preferência | Participações por versão | Plano programado | Colocação inicial ↓ | Colocação treinada ↓ | Vitórias inicial → treinado |',
  '| --- | ---: | --- | ---: | ---: | ---: |',
  ...preferences.map(s=>`| ${s.name} (${s.family}) | ${s.initial.entries} | ${s.plan} | ${n(s.initial.meanRank)} | ${n(s.trained.meanRank)} | ${s.initial.wins} → ${s.trained.wins} |`),
  '',
  'Os núcleos completos permanecem em [STRATEGIES](../../src/engine.js) e os efeitos em [estrategias.md](../../docs/estrategias.md). O JSON acompanhante preserva IDs de núcleo e rotação para consultas sem reler o motor.',
  '',
  '## Ações realmente tomadas pelos aprendizes',
  '',
  `Comparação do teste reservado: ${initial.games} lobbies e ${initial.learners.entries} participações por versão. Houve ${integer(initial.actionCounts.end)} turnos de recrutamento dos aprendizes na versão inicial e ${integer(trained.actionCounts.end)} na treinada. A coluna por turno controla essa diferença de duração.`,
  '',
  '| Ação | Total inicial | Total treinado | Por turno inicial | Por turno treinado |',
  '| --- | ---: | ---: | ---: | ---: |',
  ...actions.map(x=>`| ${labels[x.type]} | ${integer(x.initial)} | ${integer(x.trained)} | ${n(x.initialPerTurn)} | ${n(x.trainedPerTurn)} |`),
  '',
  `Encerramentos pelo limite de ações: **${initial.forcedEnds} → ${trained.forcedEnds}**. Reordenações aumentaram de **${integer(initial.actionCounts.reorder)} para ${integer(trained.actionCounts.reorder)}**. Isso não demonstra melhor posicionamento: a comparação principal continuou inconclusiva. É um ponto concreto para investigar exploração e ações redundantes.`,
  '',
  'Hipótese para um experimento futuro: há muitas ações completas de reordenar/jogar e apenas uma de encerrar; a soma das probabilidades de várias variantes pode favorecer essas categorias. Medir uma escolha hierárquica tipo → parâmetros ou reduzir redundâncias, comparando uma nova política inicial e usando novos testes. Esta hipótese não foi testada nesta entrega.',
  '',
  '## Família predominante nos campos finais',
  '',
  'Conta todos os aprendizes, incluindo eliminados. Empates entre famílias são mistos; cartas universais não votam em sete famílias. Estes números não medem um núcleo completo nem a causa da vitória.',
  '',
  '| Predominância | Campos iniciais | Campos treinados |',
  '| --- | ---: | ---: |',
  ...dominance.map(x=>`| ${x.family} | ${x.initial.entries} | ${x.trained.entries} |`),
  '',
  '## O que preservar na interpretação',
  '',
  `O conjunto selecionado foi treinado por ${report.bestAt} lobbies; o último conjunto recebeu ${report.trainingGames}. O teste comparou **${n(initial.learners.meanRank)} → ${n(trained.learners.meanRank)}** de colocação média, com ganho ${n(report.holdout.comparison.rankImprovement)} e IC95 ${report.holdout.comparison.ci95.map(n).join(' a ')}: **${report.holdout.comparison.interpretation}**. As vitórias foram ${initial.learners.wins} → ${trained.learners.wins}.`,
  '',
  'Não transformar o ganho observado na validação em prova de generalização. Não somar pilotos, avaliação de retomada, avaliação avulsa e teste principal. Não deduzir uma regra como “a rede prefere dragões” apenas da predominância final: a família inicial, ofertas, sobrevivência e outros participantes também mudam essa frequência.',
  '',
  `Motor: \`${result.engineSha256}\`. Fonte dos dados: \`${result.dataSha256}\`.`,
  ''
];
fs.writeFileSync(path.join(folder,'estrategias.md'),lines.join('\n'));
console.log('Estratégias e comportamento documentados a partir do teste existente; nenhuma nova partida executada.');
