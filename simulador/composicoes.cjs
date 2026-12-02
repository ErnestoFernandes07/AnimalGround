'use strict';
// Composition != most frequent family. Rules are transparent, versioned hypotheses.
const CATALOG=[
 ['felinos-jogar','Ao jogar / Felinos','ao-jogar','felinos',['sucuarana','sagui']],
 ['felinos-morte','Ao morrer / Felinos','ao-morrer','felinos',['leoa','tatu']],
 ['canideos-turno','Fim do turno / Canídeos','fim-turno','canideos',['lobo-alfa','fenrir','panda']],
 ['canideos-inicio','Início do combate / Canídeos','inicio-combate','canideos',['cerbero','cervo']],
 ['canideos-morte','Ao morrer / Canídeos','ao-morrer','canideos',['dingo','raposa-artica','tatu']],
 ['insetos-enxame','Ao morrer / Insetos','ao-morrer','insetos',['escaravelho','tatu']],
 ['insetos-carapaca','Início do combate / Insetos','inicio-combate','insetos',['aranha','mariposa','cervo']],
 ['insetos-jogar','Ao jogar / Insetos','ao-jogar','insetos',['sagui','vaga-lume']],
 ['aquaticos-jogar','Marés / Aquáticos','mares','aquaticos',['camarao','moreia','kraken']],
 ['aquaticos-morte','Marés + Ao morrer / Aquáticos','ao-morrer','aquaticos',['baleia','leviata','tatu']],
 ['aves-ataque','Início + Ataque duplo / Aves','inicio-combate','aves',['roc','pavao','cervo']],
 ['aves-retorno','Invocação + Renascer / Aves','invocacao','aves',['abutre','garca']],
 ['dragoes-turno','Fim do turno / Dragões','fim-turno','dragoes',['dragon-coral','dragon-ancestral','panda']],
 ['menagerie-dragoes-jogar','Ao jogar / Menagerie · Dragões','ao-jogar',null,['dragon-tempestade','dragon-prismatico','sagui']],
 ['menagerie-dragoes-inicio','Início do combate / Menagerie · Dragões','inicio-combate',null,['dragon-rubi','cervo']],
 ['menagerie-aves-retorno','Renascer / Menagerie · Aves','invocacao',null,['garca','abutre']],
 ['menagerie-morte','Ao morrer / Menagerie','ao-morrer',null,['bisao','tatu']],
 ['menagerie-turno','Fim do turno / Menagerie','fim-turno',null,['panda']],
 ['menagerie-jogar','Ao jogar / Menagerie','ao-jogar',null,['sagui']],
 ['formacao','Tempo / Em formação','tempo',null,[]]
].map(([id,name,mechanism,family,keys])=>({id,name,mechanism,family,menagerie:id.startsWith('menagerie-'),keys}));

function classify(board,E){
 if(!E.SPELLS)return require('../balance/baselines/composicoes-2.8.0.cjs').classify(board,E);
 const has=id=>board.some(u=>u.cardId===id),fam=f=>board.filter(u=>E.hasFamily(u,f)).length;
 const any=ids=>ids.some(has),skills=u=>E.getCardSkills(u),death=f=>board.filter(u=>skills(u).includes('death')&&(!f||E.hasFamily(u,f))).length;
 const diversity=E.uniqueFamilies(board).length,ends=board.filter(u=>skills(u).includes('end'));
 const returns=board.filter(u=>skills(u).includes('death')&&['larva','larvae','queen','pup','coyote','spiritWolf','whale','flamingo'].includes(E.getCard(u).effect)||E.getCard(u).keywords.includes('reborn')).length;
 const conditions={
  'felinos-jogar':fam('felinos')>=3&&any(['sucuarana','sagui']),
  'felinos-morte':fam('felinos')>=3&&death('felinos')>=1&&any(['leoa','tatu']),
  'canideos-turno':fam('canideos')>=3&&any(['lobo-alfa','fenrir']),
  'canideos-inicio':fam('canideos')>=3&&has('cerbero'),
  'canideos-morte':fam('canideos')>=3&&death('canideos')>=1&&any(['dingo','raposa-artica','tatu']),
  'insetos-enxame':fam('insetos')>=3&&death('insetos')>=1&&any(['escaravelho','tatu']),
  'insetos-carapaca':fam('insetos')>=3&&any(['aranha','mariposa']),
  'insetos-jogar':fam('insetos')>=3&&has('sagui')&&has('vaga-lume')&&any(['louva-deus','besouro','casulo','aranha','mariposa']),
  'aquaticos-jogar':fam('aquaticos')>=3&&any(['camarao','arraia','kraken','moreia']),
  'aquaticos-morte':fam('aquaticos')>=3&&death('aquaticos')>=1&&any(['baleia','leviata','tatu']),
  'aves-ataque':fam('aves')>=3&&any(['roc','pavao']),
  'aves-retorno':fam('aves')>=3&&returns>=1&&any(['abutre','garca']),
  'dragoes-turno':fam('dragoes')>=3&&any(['dragon-coral','dragon-ancestral']),
  'menagerie-dragoes-jogar':diversity>=3&&any(['dragon-tempestade','dragon-prismatico']),
  'menagerie-dragoes-inicio':diversity>=3&&has('dragon-rubi'),
  'menagerie-aves-retorno':diversity>=3&&has('garca'),
  'menagerie-morte':diversity>=3&&(has('bisao')||(has('tatu')&&death()>=2&&new Set(board.filter(u=>skills(u).includes('death')).map(u=>E.getCard(u).family)).size>=2)),
  'menagerie-turno':diversity>=3&&has('panda')&&ends.length>=2&&new Set(ends.map(u=>E.getCard(u).family)).size>=2,
  'menagerie-jogar':diversity>=3&&has('sagui')&&board.filter(u=>['owl','hummingbird','mist','desertCat','pelican','pantherGift'].includes(E.getCard(u).effect)).length>=2
 };
 const candidates=CATALOG.filter(c=>conditions[c.id]).map(c=>{
  const keys=c.keys.filter(has),echo={ 'ao-jogar':'sagui','ao-morrer':'tatu','inicio-combate':'cervo','fim-turno':'panda'}[c.mechanism];
  const anchors=keys.filter(id=>!['sagui','tatu','cervo','panda'].includes(id));
  const score=anchors.reduce((n,id)=>n+(E.getCard(id).tier===6?5:3),0)+(has(echo)?3:0)+(c.family?Math.min(5,fam(c.family))*.6:Math.min(5,diversity)*.6);
  return {id:c.id,score,keys,synergy:!!(echo&&has(echo)),support:c.family?fam(c.family):diversity};
 }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 return {primary:candidates[0]?.id||'formacao',tags:candidates.map(c=>c.id),hybrid:candidates.length>1,evidence:candidates,diversity};
}
module.exports={schema:1,CATALOG,classify};
