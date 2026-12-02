'use strict';
const fs=require('node:fs'),path=require('node:path');
const E=require('../../src/engine.js');
const subjects={
  gatinho:'a small alert tawny woodland kitten on a mossy log, delicate real whiskers, warm gentle eyes',
  cao:'a sturdy vigilant brown guard dog standing protectively, muscular working-dog anatomy, leather collar without tags',
  formiga:'a worker ant in extreme macro, russet chitin, anatomically clear six legs and antennae, forest floor',
  peixe:'a vivid orange and white clownfish hovering among anemones, realistic underwater optics',
  pardal:'a small brown sparrow with finely layered feathers, poised on a twig, lively but natural',
  dragonete:'a small young ember dragon, warm rust scales, modest horns, folded membrane wings, tiny glowing mouth',
  tartaruga:'an ancient broad-shelled forest tortoise with weathered scutes, protective calm stance',
  lince:'a snow lynx with tufted ears, thick pale fur and spotted coat, crouched with focused predatory eyes',
  lobo:'a powerful gray wolf, teeth slightly bared, alert and threatening, misty pine woodland',
  abelha:'a sentinel honeybee in realistic macro flight, fine amber hairs, translucent wings and striped abdomen',
  caranguejo:'a coral crab with massive raised defensive pincers, copper shell, rockpool and subtle underwater rays',
  coruja:'a wise brown owl staring intensely from a branch, detailed feathers, calm moonlit face',
  'dragon-cobre':'a copper dragon with warm burnished metallic scales, short swept horns and leathery brown wings, stern profile',
  raposa:'a cunning russet fox with intelligent narrow eyes, graceful woodland stance, a small plain pouch nearby',
  pantera:'a black panther stalking low, wet black fur showing faint rosettes, bared fangs, green eyes',
  husky:'a rugged gray and white husky braced against alpine wind, muscular shoulders, ice-blue eyes',
  besouro:'an amber scarab beetle, thick polished armored elytra, tiny realistic mandibles, macro resin-lit scene',
  tubarao:'a reef shark rushing toward camera at a slight angle, mouth open showing sharp teeth, realistic streamlined anatomy',
  pelicano:'a large pelican lifting from a lagoon, long beak and throat pouch, detailed pale feathers',
  'dragon-ametista':'a muscular amethyst dragon with violet-black scales, faceted mineral plates and dark bat wings, cold watchful eyes',
  capivara:'a dignified capybara resting beside a quiet river, realistic coarse brown fur, gentle friendly expression',
  tigre:'an aggressive enormous orange tiger mid-prowl, broad head, snarling fangs, dramatic dawn rays and striped fur',
  'lobo-alfa':'a formidable dark-gray alpha wolf, raised hackles, scarred muzzle, threatening stare, moonlit mountain ridge',
  'vaga-lume':'a luminous firefly in extreme macro with a solar-gold glowing abdomen, delicate wing covers, realistic insect anatomy',
  orca:'a powerful orca breaching through deep blue water, dramatic black-white markings and splashing spray',
  aguia:'a golden eagle diving with open talons and razor-focused eyes, layered wings and realistic beak',
  'dragon-coral':'a coral dragon with pale rose and warm ivory scales, branching coral horns, broad red membrane wings, dangerous gaze',
  elefante:'a huge guardian elephant with deeply wrinkled skin and ivory tusks, protective broad stance, dust and warm sunlight',
  leao:'a fierce male lion roaring, immense dark golden mane, sharp teeth and realistic facial anatomy, savanna dusk',
  cerbero:'an original terrifying three-headed canine beast, exactly three distinct snarling wolf heads joined to one massive body, charcoal fur, ember-lit mist, no gore',
  'louva-deus':'a predatory jade praying mantis in macro, sharp spined forelegs poised to strike, intense compound eyes, real insect proportions',
  baleia:'a majestic giant humpback whale in deep starlit blue water, realistic skin texture, subtle bioluminescent spots, immense scale',
  fenix:'a magnificent realistic fire phoenix, eagle-like anatomy, burning gold and crimson feathers, fierce gaze, ember trails',
  'dragon-esmeralda':'a large emerald dragon with dark green reptilian scales, jade crown horns, expansive dark forest-green wings, ancient ferocious face',
  panda:'a tranquil powerful giant panda beside bamboo and forest plants, realistic coarse fur and gentle intent gaze',
  'dente-sabre':'an apex saber-toothed cat snarling, massive forequarters, long curved ivory canines, pale sand fur, prehistoric rocky setting',
  fenrir:'a towering terrifying werewolf sovereign crouching on a moonlit crag, charcoal-black and silver fur, broad muscular shoulders, amber eyes, bared fangs and huge claws',
  rainha:'an imposing gigantic insect queen, regal emerald-gold chitin, articulated six legs, large translucent wings and dangerous mandibles, realistic macro detail',
  leviata:'an ancient immense abyssal sea serpent, armored dark teal scales, huge jaws and curved teeth, bioluminescent eyes, deep ocean shadows',
  roc:'a colossal celestial raptor, steel-blue and silver feathers, immense talons, aggressive gaze and powerful wings, stormy high mountain clouds',
  'dragon-ancestral':'an ancient gigantic bronze-ivory dragon, battle-worn intricately ridged scales, tall swept crown horns, long narrow predatory face, enormous dark bat-like wings wrapping around its body, bent forward in a threatening descent, black cavern and subtle gold rim light',
  cervo:'a majestic ancient stag with enormous branching antlers, realistic brown fur, subtle leaves from four seasons caught in antlers, luminous woodland',
  'gato-deserto':'a small sand cat with large ears, pale sandy coat and alert eyes in desert twilight, realistic and unarmored',
  jaguatirica:'a spotted ocelot prowling through mist, intensely focused eyes, detailed rosettes and whiskers, a faint spectral backlight',
  guepardo:'a lean fast cheetah with distinctive tear marks, crouched ready to spring, tense muscles and amber eyes',
  sucuarana:'a mature mountain lion watching protectively but fiercely from a rock ledge, tan fur, scarred muzzle, predatory gaze',
  onca:'a massive black-spotted jaguar with jaws bared and heavy shoulders, spectral jungle mist, realistic golden coat and wet whiskers',
  leoa:'a dominant lioness matriarch snarling, lean powerful musculature, severe amber eyes, subtle silver spirit mist around mane-free head',
  filhote:'a young gray wolf pup, realistic fluffy coat, small paws and curious alert expression beside a woodland den',
  chacal:'a sharp-faced golden jackal snarling under an orange dusk sky, tall ears and wiry coat',
  dingo:'a lean ochre dingo guarding a rocky den, sharp attentive ears, tense protective posture',
  coiote:'a lean desert coyote baring its teeth, silver-tan coat and sharp ears, swirling dusk mist',
  'raposa-artica':'an arctic fox with dense white fur, fierce icy eyes and bared small fangs, northern lights and snow',
  'lobo-ancestral':'an enormous original spectral werewolf, white-silver fur, lupine elongated skull, sinewy upright shoulders, icy blue eyes, snarling mouth, ghostlike forest haze, clearly different from black Fenrir',
  cupim:'a pale ivory termite builder in realistic extreme macro, segmented body, detailed mandibles and six legs beside an earthen tunnel',
  libelula:'an iridescent blue-green dragonfly with four intricate transparent wings, poised over a lily pond, sharp natural macro detail',
  casulo:'a large silken chrysalis nestled in layered leaves and bark, richly textured protective cocoon, faint warm life glowing inside',
  escaravelho:'a glossy obsidian scarab guardian with emerald highlights, armored carapace and broad beetle horn, fierce realistic macro silhouette',
  aranha:'a vigilant orb-weaver spider on silver web strands, exactly eight articulated legs and realistic eyes, threatening but not grotesque',
  mariposa:'a gigantic regal jade lunar moth with broad intricately patterned emerald wings, furry thorax and delicate antennae, mystical but realistic textures',
  'cavalo-marinho':'an elegant amber seahorse, textured bony rings and curled tail, suspended amid swaying seagrass',
  'agua-viva':'a translucent luminous jellyfish with flowing separate tentacles, soft cyan and violet bioluminescence, deep aquatic atmosphere',
  arraia:'a sleek stingray banking toward camera over a coral reef, realistic broad fins, subtle spots and long tail',
  polvo:'a formidable deep-sea octopus with eight powerful curling arms and detailed suction cups, copper-red skin and intelligent fierce eyes',
  moreia:'a dangerous moray eel emerging from a black reef crevice, mouth open with sharp teeth, mottled blue-green skin',
  kraken:'an immense terrifying kraken rising from dark sea spray, octopus-like head, vast muscular tentacles with suction cups, orange eyes, realistic wet skin',
  'pica-pau':'a red-crested woodpecker on rough bark, finely detailed black-white feathers and pointed beak, alert stance',
  'beija-flor':'a jewel-green hummingbird hovering beside a forest flower, realistic feather iridescence and transparent motion in tiny wings',
  flamingo:'an elegant tall pink flamingo spreading its wings over a lagoon, realistic feather layers and curved dark-tipped beak',
  pavao:'a proud peacock with a rich sapphire neck and visible iridescent eye-patterned tail, intense natural gaze in a shadowed garden',
  abutre:'a huge ominous vulture with a hooked beak, bare wrinkled head and layered black-brown feathers, hostile gaze on a crag',
  garca:'a majestic silver-white heron with long neck, striking black crest and jade eyes, partially spread wings amid mysterious dawn mist',
  'dragon-musgo':'a small young moss-green dragon with soft barklike scales and short horns, little membrane wings, curious stern face in a damp forest',
  'dragon-areia':'a sand-colored desert dragon with low swept horns, ochre scales and small beige leathery wings, wary sharp eyes',
  'dragon-nevoa':'a silver-gray dragon with slender swept horns, smooth layered scales and smoky translucent wing membranes, emerging from dense mist',
  'dragon-tempestade':'a predatory slate-blue dragon with jagged lightning-shaped horns and broad navy bat wings, electric light between scales, fierce storm-lit gaze',
  'dragon-rubi':'an intimidating ruby-red dragon with dark crimson armor-like scales, angular black horns and enormous wine-red wing membranes, glowing gold eyes',
  'dragon-prismatico':'a magnificent elder prismatic dragon with realistic obsidian scales reflecting restrained rainbow iridescence, crystal-like swept horns, immense dark leathery wings, terrifying focused face, dramatic cavern light',
  ornitorrinco:'a realistic platypus with glossy brown fur, broad duck bill, webbed paws and visible flat beaver tail, a mysterious riverbank, dignified natural creature',
  javali:'a stocky fierce wild boar with coarse dark bristles, curved tusks, aggressive forward stance, misty woodland',
  quimera:'an original anatomically coherent fantasy chimera: muscular feline torso, wolf-like fanged muzzle, small reptilian horns, feathered and leathery wing details, subtle iridescent scales and furry limbs, imposing but elegant, not a collage',
  sagui:'a small wise marmoset with expressive alert eyes, delicate detailed fingers and ear tufts, perched in a misty forest, subtle echo-like light behind it',
  tatu:'an ancient armadillo with weathered stone-like segmented shell and realistic claws, calm severe stare, ruins and soft ancestral mist',
  bisao:'an immense wild bison with heavy dark shoulders, curved horns, shaggy textured fur and a furious glare, dusty dramatic plains',
  'token-larva':'a small realistic pale green insect larva on a wet leaf, segmented soft body, natural macro details',
  'token-peixe':'a small silver-teal fish in clear deep water, finely visible scales and realistic fins, alert natural eye',
  'token-soldado':'a fierce soldier ant with a thick green-brown armored head, large mandibles and exactly six legs, macro forest floor',
  'token-lobinho':'a small sturdy gray juvenile wolf with alert ears and bright eyes, realistic fur, forest den',
  'token-espirito':'a large threatening spectral white wolf with icy-blue eyes and exposed fangs, frosty textured fur, drifting ancestral moonlit mist',
  'token-alevino':'a single small young freshwater fish, silver and subtle gold scales, realistic translucent fins, swimming upward in a clear shallow stream',
  'token-pluma':'a small silver-white marsh bird in vigorous flight, clear eyes and detailed layered feathers, lagoon mist'
};
const style='Use case: stylized-concept. Asset type: ONE individual creature portrait for Reinos da Fauna, a premium offline fantasy card game. Style: realistic dark fantasy concept art, beautiful polished cinematographic rendering, anatomically convincing animals, physically detailed fur/scales/feathers/chitin, rich natural texture, dramatic but readable rim light, deep atmospheric natural backdrop. Composition: square image, one complete creature or dominant upper body, strong centered silhouette, face and eyes clearly legible in upper-middle, all essential horns/ears/talons inside frame, enough margin for a card-art crop. Keep a consistent premium painted realism across the collection. No text, lettering, card frame, UI, watermarks, flat vectors, cartoons or toy proportions. No gore. ';
subjects.camarao='a realistic small amber-red translucent shrimp, coherent segmented body, tail fan, stalked eyes, paired slender walking legs and antennae in a reef tide pool';
const shrimp=JSON.parse(fs.readFileSync(path.join(__dirname,'../../art/camarao-prompt.json'),'utf8'));
const prompts=E.CARDS.map(c=>{
  if(!subjects[c.id])throw new Error('Missing visual subject: '+c.id);
  const stature=c.token?'A lesser summoned creature, natural proportions, not a boss.':c.tier<=2?'A modest early-tier animal; small-scale natural presence, no oversized armor or extravagant magical ornament.':c.tier<=4?'A mature, dangerous or capable creature; clearly more impressive than a young common animal.':'A rare powerful late-game creature with magnificent presence; predators look aggressive and dangerous, supportive herbivores remain dignified rather than snarling.';
  return {id:c.id,name:c.name,family:c.family,tier:c.tier,token:!!c.token,file:`art/originals/${c.id}.png`,prompt:style+'Subject: '+subjects[c.id]+'. '+stature};
});
const overrides=JSON.parse(fs.readFileSync(path.join(__dirname,'../../art/portrait-overrides.json'),'utf8'));
for(const p of prompts){
  if(p.id===shrimp.id)p.prompt=shrimp.prompt;
  if(overrides.additional?.[p.id])p.prompt=overrides.additional[p.id];
  if(p.id==='fenrir')p.prompt=overrides.fenrir;
  const dragon=overrides.dragons.find(d=>d.id===p.id);if(dragon){p.prompt=dragon.prompt;p.revision=2;}
  p.edits=overrides.edits.filter(e=>e.id===p.id).map(e=>({prompt:e.prompt,reference:p.file}));
}
fs.writeFileSync(path.join(__dirname,'../../art/portrait-prompts.json'),JSON.stringify({tool:'built-in image_gen',date:new Date().toISOString().slice(0,10),prompts},null,2)+'\n');
console.log(JSON.stringify({portraits:prompts.length,recruits:prompts.filter(c=>!c.token).length}));
