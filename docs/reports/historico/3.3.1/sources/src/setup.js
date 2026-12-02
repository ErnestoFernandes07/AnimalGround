(function(root){
  'use strict';
  const $=id=>document.getElementById(id);
  const levels={easy:'Explorador: faz uma busca curta; bom para aprender e experimentar.',normal:'Guardião: compara compras, sinergias e posição com busca intermediária.',hard:'Predador: avalia mais combates e posições antes de decidir; pode demorar mais.'};
  function read(prefix=''){
    const difficulty=$(prefix+'difficulty').value;
    return {difficulty,rules:{maxBoard:Number($(prefix+'max-board').value),recruitSeconds:Number($(prefix+'recruit-seconds').value),startingHealth:Number($(prefix+'starting-health').value),maxGold:Number($(prefix+'max-gold').value)},bots:Array.from({length:7},(_,i)=>$(prefix+'custom-bots').checked?$(prefix+'bot-level-'+i).value:difficulty)};
  }
  function render(prefix){$(prefix+'bot-choices').hidden=!$(prefix+'custom-bots').checked;$(prefix+'bot-level-summary').textContent=levels[$(prefix+'difficulty').value];for(let i=0;i<7;i++)$(prefix+'bot-description-'+i).textContent=levels[$(prefix+'bot-level-'+i).value];}
  for(const prefix of ['', 'online-']){for(const id of ['difficulty','custom-bots',...Array.from({length:7},(_,i)=>'bot-level-'+i)])$(prefix+id).addEventListener('change',()=>render(prefix));render(prefix);}
  root.FaunaSetup={read,levels};
})(window);
