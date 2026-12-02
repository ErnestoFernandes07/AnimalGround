(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.FaunaEngine);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.FaunaCardUI=api;})(typeof globalThis!=='undefined'?globalThis:this,function(E){
  'use strict';
  const frames={
    taunt:{name:'Provocar',color:'#bad9dc',path:'M4 15 Q50 -1 96 15 V99 L85 119 L50 138 L15 119 L4 99 Z',width:3},
    shield:{name:'Escudo',color:'#ffda70',path:'M9 10 Q50 2 91 10 L93 119 Q50 151 7 119 Z',width:2.8},
    play:{name:'Ao jogar',color:'#6bd5ff',path:'M20 13 H4 L0 22 L5 31 L0 40 V110 L5 119 H20',width:2.4},
    death:{name:'Ao morrer',color:'#d7a3ff',path:'M86 13 H97 V30 L101 37 L97 44 V110 L101 117 L97 124 H90',width:2.4},
    start:{name:'Início do combate',color:'#ffb96c',path:'M23 7 H37 L40 1 L45 7 H55 L60 1 L63 7 H77',width:2.3},
    end:{name:'Fim do turno',color:'#8be0b1',path:'M23 126 Q50 142 77 126 M33 126 Q50 134 67 126',width:2.3},
    reborn:{name:'Renascer',color:'#eda7e3',path:'M19 8 Q50 -4 81 8 M75 1 L82 8 L72 11 M81 132 Q50 144 19 132 M25 139 L18 132 L28 129',width:2},
    poisonous:{name:'Peçonha',color:'#b0ed70',path:'M4 49 L0 57 L4 65 L0 73 L4 81 M96 49 L100 57 L96 65 L100 73 L96 81',width:2.3},
    windfury:{name:'Ataque duplo',color:'#9ddbf5',path:'M29 18 L22 32 H31 L24 47 M76 18 L69 32 H78 L71 47',width:2.3},
    cleave:{name:'Varredura',color:'#ff916d',path:'M4 63 L15 52 M4 75 L18 61 M96 63 L85 52 M96 75 L82 61',width:2.6}
  };
  function abilityText(value){
    const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const names={'provocar':'taunt','proteção':'taunt','escudo':'shield','ao jogar':'play','ao morrer':'death','último suspiro':'death','últimos suspiros':'death','início do combate':'start','fim do turno':'end','fim':'end','renascer':'reborn','peçonha':'poisonous','ataque duplo':'windfury','varredura':'cleave'};
    return escape(value).replace(/início do combate|últimos suspiros|último suspiro|fim do turno|ataque duplo|ao jogar|ao morrer|provocar|proteção|escudo|renascer|peçonha|varredura|\bfim(?=:)/gi,word=>`<strong class="ability-keyword" style="color:${frames[names[word.toLocaleLowerCase('pt-BR')]].color}">${word}</strong>`);
  }
  const keywords=new Set(['taunt','shield','reborn','poisonous','windfury','cleave']);
  function outlineKeys(u){const printed=E.getCardSkills(u);return Object.keys(frames).filter(k=>keywords.has(k)?!!u[k]:printed.includes(k));}
  // Approved artwork uses the preview coordinates; its card face is (43,45,160,220).
  const auraPaths={
    "taunt": "M32 53 Q123 3 214 53 V242 L123 291 L32 242 Z",
    "shield": "M29 63 Q29 13 123 15 Q217 13 217 63 V220 Q215 265 123 292 Q31 265 29 220 Z",
    "play": "M37 92 Q9 133 32 187 M24 79 Q-8 135 19 201 M209 92 Q237 133 214 187 M222 79 Q254 135 227 201 M66 280 Q123 298 180 280",
    "death": "M28 62 V114 M28 197 V249 M218 62 V114 M218 197 V249 M64 279 H97 M149 279 H182 M20 50 H36 M210 50 H226 M20 263 H36 M210 263 H226",
    "start": "M26 85 Q12 51 48 27 Q40 54 68 35 Q77 5 98 16 M148 16 Q169 5 178 35 Q206 54 198 27 Q234 51 220 85 M38 77 Q27 62 47 49 M208 77 Q219 62 199 49",
    "end": "M30 228 V261 L75 282 H96 M150 282 H171 L216 261 V228 M25 214 L30 204 L35 214 L30 224 Z M211 214 L216 204 L221 214 L216 224 Z",
    "reborn": "M33 257 Q2 229 18 196 L32 217 Q4 177 22 145 L34 171 M213 257 Q244 229 228 196 L214 217 Q242 177 224 145 L212 171 M64 282 Q123 304 182 282 M82 291 Q123 307 164 291",
    "poisonous": "M26 51 Q7 79 26 86 Q45 79 26 51 Z M220 51 Q201 79 220 86 Q239 79 220 51 Z M26 205 Q7 233 26 240 Q45 233 26 205 Z M220 205 Q201 233 220 240 Q239 233 220 205 Z",
    "windfury": "M32 70 C0 106 8 201 32 232 M22 57 C-12 112 -2 216 38 250 M214 70 C246 106 238 201 214 232 M224 57 C258 112 248 216 208 250 M66 280 Q123 294 180 280",
    "cleave": "M8 129 L36 99 M8 156 L36 126 M8 183 L36 153 M238 129 L210 99 M238 156 L210 126 M238 183 L210 153"
};
  const auraDesigns={
    "taunt": {
        "name": "Escudo clássico",
        "option": 1
    },
    "shield": {
        "name": "Cúpula dourada",
        "option": 1
    },
    "play": {
        "name": "Ondas de entrada",
        "option": 3
    },
    "death": {
        "name": "Selo funerário",
        "option": 2
    },
    "start": {
        "name": "Labaredas de abertura",
        "option": 3
    },
    "end": {
        "name": "Selo do ciclo",
        "option": 2
    },
    "reborn": {
        "name": "Asas da renovação",
        "option": 3
    },
    "poisonous": {
        "name": "Gotas venenosas",
        "option": 1
    },
    "windfury": {
        "name": "Correntes em espiral",
        "option": 3
    },
    "cleave": {
        "name": "Garras laterais",
        "option": 1
    }
};
  const auraEmblems={
    death:'<path d="M9 18v3h6v-3h3v-3.5A8 8 0 1 0 6 14.5V18Z M10 21v-3 M14 21v-3"/><circle cx="9" cy="10" r="1"/><circle cx="15" cy="10" r="1"/>',
    end:'<path d="M5 2h14 M5 22h14 M7 2v4a5 5 0 0 0 2 4l3 2-3 2a5 5 0 0 0-2 4v4 M17 2v4a5 5 0 0 1-2 4l-3 2 3 2a5 5 0 0 1 2 4v4"/>'
  };
  function outlines(u){
    const keys=outlineKeys(u),marks=keys.filter(k=>auraEmblems[k]);
    return '<span class="skill-auras" aria-hidden="true">'+keys.map(k=>`<svg class="skill-aura aura-${k}" data-outline="${k}" data-aura="${k}" viewBox="-20 -24 140 192" preserveAspectRatio="none" style="--aura-color:${frames[k].color}"><title>${frames[k].name} — ${auraDesigns[k].name}</title><g transform="matrix(.625 0 0 .636364 -26.875 -28.636364)"><path class="aura-halo" d="${auraPaths[k]}"/><path class="aura-line" d="${auraPaths[k]}"/></g></svg>`).join('')+marks.map((k,i)=>`<svg class="aura-emblem emblem-${k}" data-aura-emblem="${k}" viewBox="0 0 24 24" style="--aura-color:${frames[k].color};--emblem-offset:${(i-(marks.length-1)/2)*27}px">${auraEmblems[k]}</svg>`).join('')+'</span>';
  }
  function gains(before,after,explicit){
    if(explicit)return explicit.filter(x=>x.attack>0||x.health>0).map(x=>({...x,attack:Math.max(0,x.attack),health:Math.max(0,x.health)}));
    const previous=new Map(before.map(u=>[u.uid,u]));
    return after.flatMap(u=>{let old=previous.get(u.uid);if(!old&&u.golden){const c=E.getCard(u);old={attack:c.attack*2,health:c.health*2};}if(!old)return[];const attack=Math.max(0,u.attack-old.attack),health=Math.max(0,u.health-old.health);return attack||health?[{uid:u.uid,attack,health}]:[];});
  }
  return {abilityText,frames,auraPaths,auraDesigns,outlineKeys,outlines,gains};
});
