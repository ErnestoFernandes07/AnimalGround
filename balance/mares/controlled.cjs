'use strict';
// Reuse the frozen-method laboratory without overwriting its historical publication.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {analyze}=require('../laboratorio/report.cjs'),{validate}=require('../laboratorio/validate.cjs'),{hash}=require('../../simulador/app/io.cjs');
const root=path.resolve(__dirname,'../..');
function run(job){
 const d=analyze(path.resolve(job));validate(d);const stem='aquaticos-3.4.0-controlado',dir=path.join(root,'docs/reports');
 d.publication={version:'3.4.0',date:'2026-12-02',scope:'same prescribed routes; separate from adaptive bots',toolSha256:hash(fs.readFileSync(__filename))};
 fs.writeFileSync(path.join(dir,stem+'.json'),JSON.stringify(d,null,2)+'\n');
 const f=n=>n===null?'—':Number(n).toFixed(2);let md='# Aquáticos 3.4.0 — controle com roteiros fixos\n\n[Dados](aquaticos-3.4.0-controlado.json) · [Método original](../laboratorio-composicoes.md). '+d.counts.lobbies+' lobbies completos, sem decisões dos bots. Mesmas compras prescritas do laboratório original, sob o novo motor. Esta publicação não sobrescreve a referência histórica.\n\n';
 md+='| Cenário | Composição | Custo líquido até núcleo | Rodada | Chegaram vivos | Vida perdida mediana | Crescimento permanente em três rodadas sem combate |\n| --- | --- | ---: | ---: | ---: | ---: | ---: |\n';
 for(const s of d.scenarios)for(const r of s.summaries)md+='| '+[s.name,r.id,r.projected.coreNet,r.projected.coreRound,r.reached+'/'+r.n,f(r.lifeLost.median),r.projected.growth3].join(' | ')+' |\n';
 md+='\n## Limites e interpretação\n\n- Roteiro antigo preservado deliberadamente: Polvo continua comprado a partir da rodada 7; não explora sua nova disponibilidade T3, nem Camarão ou Leviatã. Não é o potencial máximo dos Aquáticos.\n- Ofertas são garantidas e cobram o custo de procura definido no cenário. Não representa frequência natural de lojas.\n- Ganho de atributos em bancada e sobrevivência no lobby são protocolos diferentes; a bancada sem combate não entrega recompensas de morte. Invocações e bônus temporários não são soma permanente.\n- A versão também tornou cinco invocações básicas. Qualquer diferença mede o pacote e os roteiros, não um efeito isolado de buffs Aquáticos.\n- Sementes e motor diferem da referência original; a comparação entre referências é descritiva. Os três cenários também têm seeds próprias.\n\nFontes e hashes no JSON; todos os lobbies, preparos e combates isolados permanecem em `'+d.raw+'`. Reanalisar sem jogar: `node balance/mares/controlled.cjs '+d.raw+'`.\n';
 fs.writeFileSync(path.join(dir,stem+'.md'),md);console.log(JSON.stringify({run:d.runId,counts:d.counts,rows:d.scenarios.map(s=>({name:s.name,mares:s.summaries.find(r=>r.id==='mares')}))},(k,v)=>['trajectory','timeline','board','coreBoard','projectedBoard'].includes(k)?undefined:v,2));return d;
}
module.exports={run};if(require.main===module)run(process.argv[2]);
