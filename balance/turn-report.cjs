'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const E=require('../src/engine.js'),before=require('./baselines/2.0.cjs'),original=require('./baselines/prototipo.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'docs/reports');
const sha=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'src/engine.js'))).digest('hex');
const read=name=>fs.existsSync(path.join(out,name))?JSON.parse(fs.readFileSync(path.join(out,name),'utf8')):null;
const games=read('partidas-completas.json'),ui=read('verificacao-ui.json');
if(games)assert.equal(games.engineSha256,sha,'Reexecute as partidas após mudar engine.js.');
const labels={play:'Ao jogar',death:'Ao morrer / último suspiro',end:'Fim do turno',onPlay:'Sempre que jogar',allyDeath:'Reação à morte de aliado',start:'Início do combate',summon:'Aura / reação à invocação',taunt:'Provocar',shield:'Escudo',cleave:'Varredura',windfury:'Ataque duplo',reborn:'Renascer',poisonous:'Peçonha',allFamilies:'Todas as famílias',echoPlay:'Multiplica Ao jogar',echoDeath:'Multiplica Ao morrer',echoEnd:'Multiplica fim do turno',echoStart:'Multiplica início do combate',target:'Escolha de alvo',sell:'Ao vender',none:'Sem habilidade própria'};
const skills=(c,engine=E)=>{const list=engine.getCardSkills(c);return list.length?list:['none'];};
const counts=(cards,engine=E)=>Object.fromEntries(Object.keys(labels).map(k=>[k,cards.filter(c=>skills(c,engine).includes(k)).length]));
const support=new Set(['echoPlay','echoDeath','echoEnd','echoStart','catMentor','kraken','peacock','dingo','scarab','lioness','arcticFox','moth','heron','bison','goldReserve','wolfDiscovery','dragonSupply']);
const cards=E.CARDS.map(c=>({...c,token:!!c.token,skills:skills(c),new:!original.getCard(c.id),body:c.attack+c.health,support:support.has(c.effect),audit:null}));
const recruits=cards.filter(c=>!c.token),oldRecruits=before.CARDS.filter(c=>!c.token);
const median=ns=>{const a=ns.slice().sort((a,b)=>a-b);return(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2;};
const tiers=Array.from({length:6},(_,i)=>{const set=recruits.filter(c=>c.tier===i+1);return{tier:i+1,count:set.length,min:Math.min(...set.map(c=>c.body)),max:Math.max(...set.map(c=>c.body)),mean:set.reduce((a,c)=>a+c.body,0)/set.length,median:median(set.map(c=>c.body))};});
const endTypes=[
  ['Atributos para outros aliados',['alpha','ancient'],['wolfGrow','capybara','alpha','firefly','emerald','panda','fenrir','stag']],
  ['Atributos para si',['emberGrow','coral'],['emberGrow','coral','ancient']],
  ['Limite de ouro',['goldReserve'],[]],['Geração de cartas',['wolfSupply','insectSupply','dragonSupply'],[]],['Descoberta',['wolfDiscovery'],[]]
].map(([label,current,previous])=>({label,count:recruits.filter(c=>current.includes(c.effect)).length,before:oldRecruits.filter(c=>previous.includes(c.effect)).length}));
assert.equal(endTypes.reduce((n,x)=>n+x.count,0),recruits.filter(c=>c.skills.includes('end')).length);
const data={revision:'turns',date:'2026-11-30',engineSha256:sha,labels,cards,families:E.FAMILIES,tiers,endTypes,games,counts:{all:counts(cards),recruits:counts(recruits),tokens:counts(cards.filter(c=>c.token)),before:counts(before.CARDS,before),beforeRecruits:counts(oldRecruits,before)}};
fs.writeFileSync(path.join(out,'dados-finais.json'),JSON.stringify(data,null,2)+'\n');
require('./catalog.cjs')({cards,labels,families:E.FAMILIES,out});
const fmt=(n,d=2)=>Number(n).toFixed(d).replace('.',','),int=n=>n.toLocaleString('pt-BR');
const tests=fs.readFileSync(path.join(out,'testes.txt'),'utf8'),passed=Number(tests.match(/pass\s+(\d+)/)?.[1]||0),failed=Number(tests.match(/fail\s+(\d+)/)?.[1]||0);
const table=games?games.strategies.map(s=>`| ${s.name} | ${fmt(s.placement.mean)} | ${s.placement.ci95.map(n=>fmt(n)).join('–')} | ${fmt(100*s.top4/s.games,1)}% |`).join('\n'):'';
const md=`# Balanceamento — 2.8.0, descobertas econômicas e opções de regras

Quatro cartas T2 agora oferecem descobertas econômicas; corpos foram reduzidos. São 84 recrutáveis e sete fichas, sem novas cartas nesta revisão. Veja o [antes/depois](propostas/economia-2.8.0.md). Campos variam de 5 a 10, com padrão 7. As medições abaixo usam o padrão; limites alternativos têm auditoria funcional separada. O painel durante a luta estima chances e atributos mobilizados, sem usar o resultado real como previsão.

Os resultados abaixo foram recalculados. A [comparação reservada 4 × 4](reports/bots.md) mede diretamente os novos bots contra os antigos, com regras iguais. O [histórico 2.5.0](reports/historico/2.5.0/README.md) conserva a política anterior; o [2.4.3](reports/historico/2.4.3/README.md) conserva os bônus automáticos de família. A [comparação histórica 2.5→2.7](reports/cartas-comparacao.md) isola a revisão anterior de cartas sob a política tradicional; não mede as quatro descobertas 2.8.0. O [dashboard de composições](../simulador/resultados/composicoes.html) separa mecanismos, famílias e menageries na versão integrada. Não somar protocolos como um experimento único.

## Habilidades próprias e atributos

![Habilidades em todas as cartas](reports/histograma-habilidades.png)

Cada barra conta cartas com aquela habilidade própria; uma carta pode aparecer em mais de uma barra. Os atributos foram ajustados junto aos efeitos, conforme a proposta aprovada. Varredura continua somente no Dente-de-Sabre T6. Os quatro ecos permanecem no T5; Elefante Guardião T4 continua concedendo Provocar e +2 de vida a outro aliado escolhido.

![Ataque mais vida por nível](reports/atributos-por-tier.png)

A soma ataque + vida ajuda a comparar corpos, mas não mede sozinha Escudo, Peçonha, invocações, recursos ou multiplicação. As [propostas numeradas](propostas/cartas-v1.md) discutem o custo de cada habilidade no corpo sem atribuir a essa soma uma fórmula universal de poder.

![Diversidade dos efeitos de fim do turno](reports/fim-do-turno.png)

| Efeito de fim do turno | Histórico 2.0 | Atual |
| --- | ---: | ---: |
${endTypes.map(x=>`| ${x.label} | ${x.before} | ${x.count} |`).join('\n')}

Fim do turno continua em nove cartas: duas melhoram outros aliados, duas crescem a si mesmas e cinco geram recursos. Lobo, Vaga-lume e Esmeralda geram cartas; Fenrir descobre; Capivara aumenta o limite de ouro até 15. Recompensas chegam na taverna seguinte e reservam espaço na mão. Panda repete esses efeitos, respeitando os limites. Os dados de distribuição comparam habilidades impressas à expansão 2.0; a comparação da remoção de bônus está no relatório por fases.

## O que deixou de acontecer

Felinos e canídeos não recebem atributos automáticos; aquáticos não ganham vida automática; aves não ganham ataque ou Escudo automático; dragões não causam o disparo automático de abertura; neutros não recebem atributos só pela diversidade. Insetos e cartas de todas as famílias não produzem Larvas pela composição.

Formiga e Abelha continuam gerando suas Larvas por habilidade; Tatu pode repetir esses suspiros. Aranha, Mariposa, Cérbero e Rubi continuam aplicando efeitos próprios de família/diversidade. Ornitorrinco e Quimera continuam elegíveis para habilidades de qualquer família, representando um único corpo para diversidade. Campos antigos de enxame são descartados ao normalizar saves e iniciar novos combates.

## Avaliação focal com loja e economia reais

${games?`Foram **${int(games.games)} partidas**, uma política adaptativa, sementes ${games.seedStart}–${games.seedStart+games.samples-1}, **${int(games.rounds)} rodadas**, **${games.invalidStates} estados inválidos** e **${games.tiebreaks} desempates por limite**. Esse método encerra na colocação do focal; os lobbies completos continuam até o campeão. As seeds não foram repetidas sob 14 rótulos que deixaram de controlar decisões.

![Colocação média por estratégia](reports/estrategias-validacao.png)

| Política | Colocação média ↓ | IC95 | Top 4 |
| --- | ---: | ---: | ---: |
${table}

O intervalo usa a variação das ${games.samples} partidas com aproximação normal de 95%. Todos os participantes usam a política adaptativa. Esta medição confere o fluxo focal com ofertas, economia, triplas e descobertas reais; a melhora sobre o bot antigo é medida no experimento 4 × 4 separado.

As antigas tabelas por preferência não descrevem partidas forçadas com aquela família na nova política. A [análise por fases](../simulador/resultados/analise-fases.md) usa núcleos presentes no campo e distingue acesso à composição, contribuição e força de combate. Não ajustar cartas somente porque um bot as escolhe com frequência.`:'A validação está em execução; regenerar ao final.'}

## Verificação e reprodução

**${passed} testes passaram, ${failed} falharam.** Incluem ausência de bônus automáticos, efeitos explícitos, fila, ecos, invocações, saves, proveniência, áudio e busca dos bots. Os 196 pares de núcleos são uma regressão histórica 2.7.0. Testes atuais cobrem 5–10 vagas, descobertas, tempo, servidor, estimador, espionagem, prévia de posição, atribuição de dano, velocidades/passos e ouro acima do orçamento. O teste histórico 2.1→2.4.3 continua separado.${ui?` Interface conferida em ${ui.checks.filter(x=>x.viewport).length} tamanhos de tela, com ${ui.errors.length} erros de JavaScript.`:''}

Comandos: \`node --test --test-reporter=tap tests/*.test.cjs\`, \`node balance/full-games.cjs --samples 64 --seed 8600001 --out docs/reports/partidas-completas.json\`, \`node balance/turn-report.cjs\` e \`python balance/plots.py --revision turns\`.

Motor SHA-256: \`${sha}\`. [Dados completos](reports/dados-finais.json), [partidas](reports/partidas-completas.json), [catálogo](reports/catalogo.html). As medições refletem os bots, não demonstram equilíbrio humano nem ausência de todo bug. Um combate já gravado num save antigo conserva seu replay; novos combates seguem a regra atual.

A interface 2.9.0 adiciona [recursos táticos](tatica.md), sem alterar o motor ou repetir estas coletas estatísticas. A regressão de ouro confirma comportamento já existente. [QA tático](reports/verificacao-tatica.json).
`;

fs.writeFileSync(path.join(root,'docs/balanceamento.md'),md);
console.log(JSON.stringify({recruits:recruits.length,cleave:data.counts.recruits.cleave,end:data.counts.recruits.end,target:data.counts.recruits.target,games:games?.games,passed,failed}));
