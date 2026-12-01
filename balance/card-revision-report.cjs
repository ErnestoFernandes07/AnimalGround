'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),E=require('../balance/baselines/2.7.0.cjs'),proposal=require('../docs/propostas/cartas-v1.json');
const implemented=proposal.entries.map(e=>{const c=E.getCard(e.id),target=e.decision==='manter'?e.current:e.proposed;assert.equal(c.attack,target.attack,e.id);assert.equal(c.health,target.health,e.id);return{number:e.number,id:e.id,name:e.name,decision:e.decision,before:e.current,after:{tier:c.tier,attack:c.attack,health:c.health,text:c.text,effect:c.effect,keywords:c.keywords},reason:e.reason};});
const version='2.7.0',hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'balance/baselines/2.7.0.cjs'))).digest('hex');
const record={schema:1,status:'implemented',date:'2026-11-30',version,authorization:'Gostei, pode fazer as mudanças',proposal:'cartas-v1.json',engineSha256:hash,counts:{kept:56,changed:34,added:1,recruits:84,tokens:7},entries:implemented};
fs.writeFileSync(path.join(root,'docs/propostas/implementacao-v1.json'),JSON.stringify(record,null,2)+'\n');
const rows=implemented.filter(e=>e.decision!=='manter').map(e=>`| ${e.number} | ${e.name} | ${e.before?e.before.attack+'/'+e.before.health:'nova'} → ${e.after.attack}/${e.after.health} | ${e.after.text} |`).join('\n');
const md=`# Implementação aprovada — proposta v1

30/11/2026 · versão ${version}. Autorização do usuário: “Gostei, pode fazer as mudanças”. Aplicadas **34 alterações e um Alevino novo**; mantidas as outras 56 cartas. São 84 recrutáveis e sete fichas, 91 definições. A numeração 1–91 foi preservada.

A [proposta original](cartas-v1.md) registra o estado anterior e o raciocínio. O [registro estruturado](implementacao-v1.json) guarda antes/depois, IDs e hash do motor implementado. A [comparação controlada](../reports/cartas-comparacao.md) separa efeito das cartas da revisão dos bots; o [dashboard por composição](../../simulador/resultados/composicoes.html) mostra a versão integrada.

| Nº | Carta | Ataque/vida | Habilidade implementada |
| --- | --- | --- | --- |
${rows}

## Regras de combinação conferidas

- Gatinho, Cupim e Peixe podem escolher a si mesmos. Sozinhos entram com o buff; com outros alvos elegíveis, a escolha pode ser cancelada sem alterar a partida.
- Renovação gratuita é crédito persistente: consumido antes de ouro, inclusive com saldo zero. Tartaruga reduz apenas a evolução atual, sem crédito excedente ou reembolso.
- Cavalo-Marinho devolve o ouro normal e gera Alevino na mão, inclusive ao ser vendido da mão. Dourado gera dois Alevinos comuns 2/2. Mão cheia avisa a perda. Alevino pode ser vendido e formar tripla; não gera outra ficha, não aparece na loja.
- Dente-de-Sabre descobre Felinos T3–5; Fenrir descobre Canídeos T3–6 sem Fenrir, independentemente do nível atual da taverna. Douradas dão duas descobertas por ativação; Sagui e Panda repetem seus respectivos momentos, respeitando reservas da mão.
- Suçuarana, Kraken, Pavão e Prismático não melhoram a carta recém-jogada. Suçuarana também exclui a si mesma; Kraken e Prismático podem melhorar a si mesmos. Menor vida desempata pela ordem do campo; corpos de todas as famílias não duplicam destinatários.
- Jaguatirica respeita quem estava à direita antes das mortes simultâneas. Areia escolhe o inimigo sobrevivente com menor vida. Roc melhora as mesmas duas primeiras outras Aves quando Cervo repete o efeito. Mariposa mantém todos os alvos elegíveis para Renascer e muda somente o buff para +6/+6.
- Efeitos fortes continuam pagando com corpo menor. Não houve nerf adicional de Escaravelho, Baleia ou Bisão: permaneceram como aprovados.

Motor: \`${hash}\`. Números de equilíbrio e limitações ficam nos relatórios; implementar uma proposta não demonstra por si só equilíbrio entre todas as composições.
`;
fs.writeFileSync(path.join(root,'docs/propostas/implementacao-v1.md'),md);console.log(JSON.stringify(record.counts));
