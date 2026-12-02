(function(){
  'use strict';
  const E=window.FaunaEngine, C=window.FaunaControls, V=window.FaunaCardUI, T=window.FaunaTactics, $=id=>document.getElementById(id);
  const STORE='reinos-da-fauna-save-v1', PREFS='reinos-da-fauna-prefs-v1';
  const roman=['','I','II','III','IV','V','VI'];
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  if(!E||!C||!V){document.body.textContent='Mantenha a estrutura completa da pasta do jogo.';return;}
  const families=Object.fromEntries(E.FAMILIES.map(f=>[f.id,f]));
  const familyLabel=c=>c.keywords.includes('allFamilies')?'Todas as famílias':families[c.family].name;
  const portraitFocus={dragonete:80,'dragon-musgo':55,'dragon-cobre':20,'dragon-areia':85,'dragon-ametista':45,'dragon-nevoa':76,'dragon-coral':39,'dragon-tempestade':64,'dragon-esmeralda':17,'dragon-rubi':27,'dragon-prismatico':39,'dragon-ancestral':66,fenrir:62,leviata:60};
  const glossary={
    taunt:{name:'Provocar',symbol:'◆',text:'Os ataques inimigos devem escolher um aliado com Provocar.'},
    shield:{name:'Escudo',symbol:'◉',text:'Bloqueia uma ocorrência de dano e então se quebra.'},
    cleave:{name:'Varredura',symbol:'✣',text:'O ataque também causa dano aos dois vizinhos do alvo.'},
    poisonous:{name:'Peçonha',symbol:'☠',text:'Ao causar dano, destrói o alvo. Não atravessa Escudo.'},
    reborn:{name:'Renascer',symbol:'↟',text:'Volta uma vez com 1 de vida, sem os buffs recebidos.'},
    windfury:{name:'Ataque duplo',symbol:'ϟ',text:'Ataca duas vezes seguidas quando chega sua vez.'},
    death:{name:'Último suspiro',symbol:'✧',text:'Ativa quando o animal morre. Buffs e invocações duram só nesta batalha. Descobertas descritas pela carta são recebidas na próxima taverna. Invocações nascem básicas. Só herdam bônus permanentes quando a própria carta declara essa habilidade; nunca copiam buffs temporários.'},
    end:{name:'Fim do turno',symbol:'❧',text:'Ativa ao encerrar o recrutamento. Buffs e limite de ouro são permanentes; cartas e descobertas são recebidas na próxima taverna, se houver espaço na mão.'},
    play:{name:'Ao jogar',symbol:'✦',text:'Ativa ao colocar a carta da mão no campo. Melhorias são permanentes.'},
    allFamilies:{name:'Todas as famílias',symbol:'✺',text:'Pode receber habilidades destinadas a qualquer família. Para diversidade e um alvo de cada família, representa somente uma família e recebe o efeito uma vez. Não concede bônus automático nem gera Larvas por si só.'},
    start:{name:'Início do combate',symbol:'☀',text:'Ativa antes dos ataques. As melhorias duram só este combate.'},
    onPlay:{name:'Sempre que jogar',symbol:'↗',text:'Reage uma vez a cada carta colocada da mão no campo. Seus buffs são permanentes. O Sagui não repete essa reação.'},
    allyDeath:{name:'Morte de aliado',symbol:'✧',text:'Reage às mortes de outros aliados enquanto este animal está vivo. Não é repetido pelo Tatu.'},
    summon:{name:'Invocação',symbol:'✽',text:'Invocações nascem básicas, salvo herança explícita na carta. Buffs de aliados vivos após a invocação têm sua própria origem. Auras de invocação só funcionam com seu portador vivo. Renascer retorna uma cópia básica, sem herdar esses bônus.'},
    sell:{name:'Ao vender',symbol:'◈',text:'Ativa quando a carta é vendida, tanto da mão como do campo.'},
    echoPlay:{name:'Eco de entrada',symbol:'✦✦',text:'Ao jogar ativa duas vezes; com Sagui dourado, três. Vale somente o maior multiplicador presente, sem somar nem multiplicar cópias.'},
    echoDeath:{name:'Eco de despedida',symbol:'✧✧',text:'Últimos suspiros ativam duas vezes; com Tatu dourado, três. O Tatu precisa sobreviver ao grupo de mortes simultâneas. Não repete Renascer ou reações à morte.'},
    echoEnd:{name:'Eco do fim do turno',symbol:'❧❧',text:'Panda: fim do turno ativa duas vezes; dourado, três. Vale apenas o maior multiplicador. Inclui buffs, ouro, geração e descobertas.'},
    echoStart:{name:'Eco do início do combate',symbol:'☀☀',text:'Cervo: início do combate ativa duas vezes; dourado, três. Vale apenas o maior multiplicador. Reaplicar uma habilidade como Escudo não cria cargas extras.'},
    target:{name:'Escolha de alvo',symbol:'◎',text:'Ao jogar, escolha um aliado elegível. Cancelar mantém a carta na mão. Com Sagui, todas as ativações atingem o mesmo aliado. Sem alvos elegíveis, a carta entra sem aplicar esse efeito.'}
  };
  let saved=null,sound=true,volume=window.FaunaAudio?.DEFAULT_VOLUME??.45,prefs={};
  try{const raw=localStorage.getItem(STORE);if(raw){const s=JSON.parse(raw);if(E.validateState(s).ok)saved=E.normalizeState(s);}}catch(_){}
  try{prefs=JSON.parse(localStorage.getItem(PREFS)||'{}')||{};sound=prefs.sound!==false;if(typeof prefs.volume==='number'&&Number.isFinite(prefs.volume))volume=Math.max(0,Math.min(1,prefs.volume));}catch(_){}
  let combatSpeed=T.speed(prefs.combatSpeed),stepActive=false,stepAttackDone=false,scouting=false,lastCombatRecap=null;
  const audio=window.FaunaAudio?.create({enabled:sound,volume});
  let state=saved||E.createGame({seed:Date.now(),difficulty:'normal'}), started=false, busy=false, animating=false;
  let combatA=[],combatB=[],eventText='',playbackId=0,phaseId=0,discoveryMinimized=false,dictionaryFilter='all',dictionaryTier=0,dictionaryPage='cards',shownRecap=null;
  let drag=null,suppressClickUntil=0,hoverTimer=null,toastTimer=null,returnTimer=null,settling=false,screenSwipe=null,targetRequest=null;
  let lastRecruitUnits=[],combatPaused=false,clockEnding=false,estimateCombat=null,estimateJob=0,network=null,account=null;
  const statTweens=new Set(),scoutUnits=new Map();
  const effects=new Set(),animations=new Set(),cardLandings=new Map();
  const auraLayer=window.FaunaAuraLayer?.create();
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const human=()=>E.getHuman(state), clone=x=>JSON.parse(JSON.stringify(x));
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,reducedMotion?0:ms));
  function save(){if(state.online){$('save-status').textContent='Sala online · sincronizada pelo servidor';return;}try{localStorage.setItem(STORE,JSON.stringify(state));$('save-status').textContent='Expedição salva neste navegador';}catch(_){$('save-status').textContent='Use Menu · Exportar para guardar a partida';}}
  function notify(message,error=false){if(!message)return;$('toast').textContent=message;$('toast').className='toast visible'+(error?' error':'');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3500);}
  function soundCard(unit){return unit?{...E.getCard(unit),golden:!!unit.golden}:undefined;}
  // Unlock on a real gesture, before a drop or the asynchronous combat replay.
  for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,()=>audio?.unlock(),true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)audio?.stop();else updateRecruitClock();});
  function skills(c){return E.getCardSkills(c);}
  function roomCardText(c,text){return c.id==='capivara'?text.replace(/quinze|15/g,String((state.rules.maxGold||10)+5)):text;}
  function cardView(u,zone,index){
    if(E.isSpell(u)){const power=E.tidePower(human()),movable=zone==='hand'&&state.phase==='recruit'&&(!state.online||!state.ready&&!human().dead);return `<button class="animal-card spell-card" type="button" data-card-id="spell-mare" data-uid="${esc(u.uid)}" ${movable?`data-zone="hand" data-index="${index}"`:''} aria-label="Maré: +${power.attack}/+${power.health}. Arraste sobre um aliado ou clique para escolher; arraste para a loja para descartar sem ouro." draggable="false"><span class="card-tier">0 ✦</span><span class="card-art"><img src="assets/mare.svg" alt="" draggable="false"></span><span class="card-name">Maré</span><span class="card-family">Habilidade · qualquer aliado</span><span class="card-ability">Melhoria permanente. Não ocupa o campo.</span><span class="card-stats spell-power">+${power.attack}/+${power.health}</span><span class="card-read-more">Arraste sobre um aliado ↗</span></button>`;}

    const c=E.getCard(u), f=families[c.family], movable=['shop','hand','board'].includes(zone)&&state.phase==='recruit'&&(!state.online||!state.ready&&!human().dead);
    const flags=['taunt','shield','cleave','poisonous','reborn','windfury','allFamilies'].filter(k=>u[k]);
    const base=c.attack*(u.golden?2:1),baseH=c.health*(u.golden?2:1);
    const triple=zone==='shop'&&!u.golden&&human().board.concat(human().hand).filter(v=>v.cardId===u.cardId&&!v.golden).length>=2;
    const frozen=zone==='shop'&&human().frozen;
    const ability=roomCardText(c,E.getCardText(u,true));
    const instruction=zone==='shop'?'Arraste para sua mão para comprar por 3 ouros.':zone==='hand'?'Arraste para o campo para jogar, ou para a loja para vender.':zone==='board'?'Arraste para mudar de posição, ou para a loja para vender.':'';
    return `<button class="animal-card ${u.golden?'golden ':''}${triple?'triple-ready ':''}${frozen?'frozen-card ':''}${u.shield?'has-shield ':''}${u.taunt?'has-taunt ':''}${u.health<=0?'fallen':''}" type="button" data-card-id="${c.id}" data-uid="${esc(u.uid)}" data-current-attack="${u.attack}" data-current-health="${u.health}" data-golden="${!!u.golden}" ${movable?`data-zone="${zone}" data-index="${index}"`:''} aria-label="${esc(c.name+', '+u.attack+' ataque, '+u.health+' vida. '+ability+' Habilidades ativas: '+V.outlineKeys(u).map(k=>V.frames[k].name).join(', ')+'. '+(triple?'Completa uma trinca! ':'')+(frozen?'Oferta congelada. ':'')+instruction)}" draggable="false">
      <span class="card-silhouette" aria-hidden="true"></span>${V.outlines(u)}<span class="card-tier">${c.tier}</span>${u.golden?'<span class="gold-star">✦</span>':''}${triple?'<span class="triple-ribbon">✦ TRINCA</span>':''}${frozen?'<span class="ice-sheen" aria-hidden="true"></span><span class="ice-mark" aria-hidden="true">❄</span>':''}<span class="card-art" style="--portrait-x:${portraitFocus[c.id]||50}%"><img src="assets/portraits/${c.id}.webp" alt="" draggable="false"><span class="card-keywords">${flags.map(k=>`<span class="keyword">${glossary[k].symbol}</span>`).join('')}</span></span><span class="card-name">${esc(c.name)}</span><span class="card-family">${familyLabel(c)}</span><span class="card-ability">${V.abilityText(ability)}</span><span class="card-read-more">Ler carta ↗</span><span class="card-stats"><span class="stat attack ${u.attack>base?'buffed':''}">${u.attack}</span><span class="card-label">${zone==='shop'?'3 ✦':u.golden?'★':''}</span><span class="stat health ${u.health>baseH?'buffed':''}">${u.health}</span></span></button>`;
  }
  function roundDamage(id){return state.lastRound?.players.find(p=>p.id===id);}
  function displayedHealth(p){return animating?roundDamage(p.id)?.before??p.hp:p.hp;}
  function renderStandings(){
    $('alive-count').textContent=state.players.filter(p=>!p.dead).length+'/8';
    $('standings').innerHTML=[...state.players].sort((a,b)=>displayedHealth(b)-displayedHealth(a)).map(p=>{const damage=!animating?roundDamage(p.id)?.damage||0:0,dead=animating?displayedHealth(p)<=0:p.dead;return `<li><button class="standing ${p.isHuman||p.id===state.humanId?'human-player ':''}${p.id===state.humanId?'player ':''}${p.id===state.opponentId?'next ':''}${dead?'dead ':''}${damage?'took-damage':''}" data-inspect="${esc(p.id)}" aria-label="Ver formação de ${esc(p.name)}. ${Math.max(0,displayedHealth(p))} de vida.${damage?' Sofreu '+damage+' de dano na rodada '+state.lastRound.round+'.':''}"><img src="assets/${p.family}.svg" alt=""><span class="standing-info"><span class="standing-name">${esc(p.name)}</span><span class="standing-tier">${dead?p.rank+'º lugar':(p.isHuman||p.id===state.humanId)?(p.connected||!state.online?'Jogador · ':'Reconectando · ')+roman[p.level]:'Bot · '+roman[p.level]}</span></span><span class="standing-health">${Math.max(0,displayedHealth(p))}<small>♥</small></span>${damage?`<span class="standing-damage" title="Dano na rodada ${state.lastRound.round}">−${damage}</span>`:''}</button></li>`;}).join('');
  }
  function render(){
    clearCardLandings();
    hideTooltip();const p=human(),recruit=state.phase==='recruit'&&(!state.online||!state.ready&&!p.dead),combat=state.phase==='combat',pending=!!state.discovery.length;
    const provisional=targetRequest&&p.hand.find(u=>u.uid===targetRequest.sourceUid),displayBoard=p.board.slice();if(provisional&&!E.isSpell(provisional))displayBoard.splice(targetRequest.slot,0,provisional);
    const connectionNote=document.querySelector('.offline-note');if(connectionNote)connectionNote.textContent=state.online?'Sala online · '+state.players.filter(p=>p.isHuman).length+' jogadores':'Você + 7 bots · offline';
    document.body.classList.toggle('combat-mode',combat);document.body.classList.toggle('discovery-pending',pending);document.body.classList.toggle('settling',settling);renderStandings();
    $('round-title').textContent='Rodada '+state.round;$('phase-label').textContent=recruit?'SAGUÃO · RECRUTAMENTO':combat?'CAMPO DE BATALHA':'EXPEDIÇÃO CONCLUÍDA';
    $('player-health').textContent=Math.max(0,displayedHealth(p));$('tier-value').textContent=roman[p.level];$('gold-value').textContent=p.gold;$('gold-income').textContent=E.goldIncome(state,p)+' por rodada · vendas somam';$('gold-value').parentElement?.setAttribute('title','Saldo atual: '+p.gold+'. Vendas podem ultrapassar '+(p.goldCap||10)+'. Na próxima rodada, sobras são substituídas pelo orçamento da rodada.');
    const lost=!animating?roundDamage(p.id)?.damage||0:0;$('hero-damage').hidden=!lost;$('hero-damage').textContent='−'+lost;$('hero-damage').title='Dano sofrido na rodada '+(state.lastRound?.round||state.round);
    $('upgrade-btn').innerHTML='<span class="action-icon">⇧</span><span>'+(p.level===6?'Nível máximo':'Evoluir <small>nível '+roman[p.level+1]+'</small>')+'</span><b>'+(p.level===6?'VI':p.upgradeCost+' ✦')+'</b>';
    $('upgrade-btn').disabled=!recruit||busy||pending||!!targetRequest||p.level===6||p.gold<p.upgradeCost;
    $('refresh-btn').disabled=!recruit||busy||pending||!!targetRequest||(p.gold<1&&!(p.freeRefreshes>0));
    $('refresh-btn').innerHTML='<span class="action-icon">↻</span><span>Renovar<small>'+(p.freeRefreshes>0?p.freeRefreshes+' grátis disponíveis':'novas cartas')+'</small></span><b>'+(p.freeRefreshes>0?'0':'1')+' ✦</b>';
    $('freeze-btn').disabled=!recruit||busy||pending||!!targetRequest;
    $('freeze-btn').classList.toggle('frozen',p.frozen);$('freeze-btn').setAttribute('aria-pressed',String(p.frozen));$('freeze-btn').innerHTML='<span class="action-icon">❄</span><span>'+(p.frozen?'Descongelar':'Congelar')+'<small>'+(p.frozen?'ofertas guardadas':'guardar ofertas')+'</small></span><b>0 ✦</b>';
    $('shop-zone').classList.toggle('shop-frozen',p.frozen);$('shop-status').textContent=p.frozen?'❄ OFERTAS CONGELADAS':'SAGUÃO · LOJA';
    $('shop-zone').hidden=combat||scouting&&state.phase==='recruit';$('enemy-zone').hidden=!combat;
    $('shop').innerHTML=p.shop.map((u,i)=>cardView(u,'shop',i)).join('')||'<p class="row-empty">Renove para encontrar novos aliados.</p>';
    const opponent=E.getOpponent(state);$('next-opponent').textContent=scouting?'Voltar à loja':opponent?'Espiar '+opponent.name:'Sem adversário';$('next-opponent').disabled=!opponent;$('next-opponent').hidden=combat||state.phase==='finished';$('next-opponent').setAttribute('aria-expanded',String(scouting));
    $('enemy-name').textContent=opponent?.name||'Adversário';$('divider-seal').textContent=combat?'⚔':'❧';
    $('board-count').textContent=displayBoard.length+'/'+E.boardLimit(state);
    $('synergies').innerHTML=E.getFamilyCounts(p.board).map(s=>`<span class="synergy-chip" style="--family:${families[s.family].color}" title="${esc(s.description)}"><span class="family-dot"></span><span class="synergy-name">${s.title}</span> ${s.count}</span>`).join('');
    $('hand-count').innerHTML=(p.hand.length-(provisional&&!E.isSpell(provisional)?1:0))+' <small>/ 10</small>';$('hand').innerHTML=p.hand.length?p.hand.map((u,i)=>u===provisional&&!E.isSpell(u)?'':cardView(u,'hand',i)).join(''):'<p class="row-empty">Arraste uma oferta para cá.</p>';
    if(combat)renderCombat();else{
      $('board').innerHTML=displayBoard.map((u,i)=>cardView(u,u===provisional?'pending':'board',i)).join('')+Array.from({length:Math.max(0,E.boardLimit(state)-displayBoard.length)},(_,i)=>`<div class="empty-slot"><span>✧</span>${!p.board.length&&i===0?'<small>Seu primeiro<br>aliado</small>':''}</div>`).join('');
      $('host-message').textContent=pending?'Recompensa pendente · analise a mesa e escolha.':p.frozen?'❄ Ofertas reservadas para a próxima rodada.':state.lastRound?'Último combate: '+({win:'vitória',loss:'derrota',tie:'empate'}[state.lastRound.result])+(lost?' · −'+lost+' de vida':' · sem dano recebido'):'Loja → mão: comprar · 3 ouros';
      $('board-hint').textContent=pending?'A escolha foi preservada. Use “Escolher recompensa” para voltar.':'Mão → campo: jogar · Campo → loja: vender · Arraste para reordenar.';
    }
    $('end-turn-btn').disabled=busy||pending||!!targetRequest||state.phase==='finished'||!!(state.online&&(state.ready||p.dead));
    $('end-turn-btn').innerHTML=state.phase==='finished'?'Partida<br>encerrada <span>✦</span>':recruit?'Iniciar<br>combate <span>⚔</span>':animating?'Em<br>combate <span>⚔</span>':'Voltando…<span>❧</span>';
    $('end-turn-btn').setAttribute('aria-label',state.phase==='finished'?'Partida encerrada':recruit?'Iniciar combate':animating?'Em combate':'Voltando automaticamente');
    updatePlaybackControls();$('resume-discovery-btn').hidden=!pending||!discoveryMinimized;
    $('turn-note').innerHTML=pending?'Encontro<br>extraordinário.':recruit?(state.rules?.recruitSeconds?'Escolha suas cartas.<br>O tempo está correndo.':'Sem cronômetro.<br>Prepare sua formação.'):animating?'Suas cartas<br>entram em ação.':'Combate concluído.<br>Retorno automático.';
    if(started&&recruit&&pending&&!discoveryMinimized&&!$('welcome-dialog').open)showDiscovery();
    if(state.online&&state.phase==='recruit'){
      $('end-turn-btn').innerHTML=p.dead?'Assistindo':state.ready?'Pronto ✓':'Estou pronto';
      $('end-turn-btn').setAttribute('aria-label',p.dead?'Assistindo à partida':state.ready?'Aguardando outros jogadores':'Confirmar formação');
      $('turn-note').textContent=state.readyCount+'/'+state.humanCount+' jogadores prontos';
      if(state.ready||p.dead)$('host-message').textContent=p.dead?'Você foi eliminado. Acompanhe o restante da partida.':'Formação confirmada. Aguardando os amigos…';
    }
    updateRecruitClock();updateCombatInsights();renderScout();renderTableStats();renderTargeting();
    auraLayer?.refresh();
    if(recruit){const after=clone(p.board.concat(p.hand));if(started)animateStatGains(V.gains(lastRecruitUnits,after));lastRecruitUnits=after;}
  }
  function updateRecruitClock(){
    const seconds=state.rules?.recruitSeconds||0,active=started&&state.phase==='recruit'&&seconds>0&&(!state.online||!state.ready&&!human().dead);
    const timer=$('recruit-timer');timer.hidden=!active;
    if(!active||clockEnding)return;
    if(!state.recruitClock){if(busy||state.online)return;state.recruitClock={round:state.round,deadline:Date.now()+seconds*1000};save();}
    const left=Math.max(0,Math.ceil((state.recruitClock.deadline-Date.now())/1000));
    timer.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');timer.classList.toggle('urgent',left<=10);
    timer.setAttribute('aria-label','Tempo de recrutamento: '+left+' segundos');
    if(!left&&!busy)expireRecruitment();
  }
  async function expireRecruitment(){
    if(clockEnding||busy||!started||state.phase!=='recruit')return;clockEnding=true;
    try{
      clearDrag();cancelTarget();hideTooltip();
      for(const id of ['info-dialog','discover-dialog','card-detail'])if($(id).open)$(id).close();
      if(state.online){await endTurn();return;}
      let resolved=0;
      while(state.discovery.length&&resolved<10){const chosen=E.botChooseDiscovery(state,human(),state.discovery),r=E.discover(state,chosen);if(!r.ok){notify(r.message,true);return;}resolved++;}
      notify('Tempo encerrado.'+(resolved?' '+resolved+' descoberta(s) escolhida(s) automaticamente.':''));
      await endTurn();
    }finally{clockEnding=false;}
  }
  setInterval(updateRecruitClock,250);
  function updateCombatInsights(){
    const panel=$('combat-insights');panel.hidden=state.phase!=='combat';
    if(panel.hidden){estimateJob++;estimateCombat=null;return;}
    if(estimateCombat===state.combat)return;
    estimateCombat=state.combat;const c=state.combat,id=++estimateJob;
    $('combat-odds').textContent='Calculando…';$('estimate-samples').textContent='';$('combat-strength').textContent='';$('strength-preview').textContent='';
    const analysis=window.FaunaCombatAnalysis;if(!analysis){$('combat-odds').textContent='Estimativa indisponível';return;}
    const opponent=state.players.find(p=>p.id===c.opponentId);
    const run=analysis.create({level:human().level,board:c.initialA},{level:opponent?.level||1,board:c.initialB},{seed:(state.seed+Math.imul(state.round,104729))>>>0,samples:256,maxBoard:E.boardLimit(state)});
    const pair=v=>v?'⚔ '+v.attack.toLocaleString('pt-BR')+' · ♥ '+v.health.toLocaleString('pt-BR'):'—';
    function tick(){
      if(id!==estimateJob||state.combat!==c||state.phase!=='combat')return;
      try{
        const result=run.step(8);
        if(result.done){
          $('estimate-samples').textContent=result.samples+' lutas';
          const labels={win:'Vitória',tie:'Empate',loss:'Derrota'};
          $('combat-odds').innerHTML=result.odds?Object.entries(labels).map(([key,label])=>'<span class="odds-'+key+'"><b>'+(100*result.odds[key]).toFixed(1).replace('.0','').replace('.',',')+'%</b>'+label+'</span>').join(''):'Sem estimativa válida';
          $('combat-strength').innerHTML=result.ranges.map((r,i)=>'<div class="strength-side"><strong>'+(i?'Adversário':'Sua formação')+'</strong><span>Menor: '+pair(r?.min)+'</span><span>Maior: '+pair(r?.max)+'</span></div>').join('')+(result.invalid?'<p>'+result.invalid+' simulações atingiram o limite e foram excluídas.</p>':'');
          $('strength-preview').textContent=result.ranges[0]?pair(result.ranges[0].min)+' → '+pair(result.ranges[0].max):'—';
        }else setTimeout(tick,0);
      }catch(_){$('combat-odds').textContent='Estimativa indisponível';}
    }
    setTimeout(tick,0);
  }
  function renderTableStats(){
    const dock=$('table-stats'),combat=state.phase==='combat';
    dock.hidden=!combat&&!(state.phase==='recruit'&&lastCombatRecap);
    dock.open=prefs.tableStatsOpen===true;
    $('table-recap').hidden=combat;
    if(!combat&&lastCombatRecap&&shownRecap!==lastCombatRecap){shownRecap=lastCombatRecap;$('table-recap').innerHTML='<h3>Último combate · Rodada '+lastCombatRecap.round+'</h3>'+compactRecap(lastCombatRecap);}
  }
  $('table-stats').addEventListener('toggle',()=>{prefs.tableStatsOpen=$('table-stats').open;saveSound();});
  function compactRecap(recap){
    if(!recap.data.recorded)return '<p>Resumo indisponível.</p>';
    return '<div class="mini-recap">'+recap.data.sides.map((side,i)=>`<div class="mini-side"><strong>${i?'Adversário':'Você'}</strong><span>${side.damage} dano · ${side.summons} inv. · ${side.reborn} retornos</span><small>${side.leaders[0]?esc(side.leaders[0].name)+' · '+side.leaders[0].damage+' dano':'Sem fonte de dano'}</small></div>`).join('')+'</div><button class="text-button" data-action="recap">Ver detalhes</button>';
  }
  function threatHtml(board){
    const threats=T.threats(board);
    return threats.length?threats.map(t=>`<span class="threat-chip threat-${t.key}" title="${esc(glossary[t.key].text)}">${glossary[t.key].symbol} ${t.name} <b>${t.count}</b></span>`).join(''):'<span class="scout-note">Sem Peçonha, Escudo, Varredura ou outras palavras-chave visíveis.</span>';
  }
  function scoutingCards(board){for(const u of board)scoutUnits.set(u.uid,u);return board.map((u,i)=>cardView(u,'scout',i).replace('<button ','<button data-scout="true" ').replace('class="animal-card ',`class="animal-card ${['poisonous','shield','cleave'].some(k=>u[k])?'scout-threat ':''}`)).join('');}
  function renderScout(){
    const panel=$('scout-zone');panel.hidden=!scouting||state.phase!=='recruit';if(panel.hidden)return;
    const info=T.scout(state);if(!info){panel.hidden=true;return;}
    $('scout-name').textContent=info.name+(info.dead?' · Eco':'');
    $('scout-stamp').textContent=info.known?'Início da rodada '+info.round+' · pode ter mudado':'Sem registro';
    $('scout-threats').innerHTML=threatHtml(info.board);
    $('scout-board').innerHTML=info.board.length?scoutingCards(info.board):'<p class="row-empty">Ainda não há animais na formação conhecida.<br>As compras desta rodada são secretas.</p>';
    $('host-message').textContent='Você pode reposicionar sua formação enquanto espia.';
  }
  const previewPhases={play:'Ao jogar',end:'Fim do turno',start:'Início',death:'Se morrer'};
  function previewBonus(e){return [(e.attack||e.health)?'+'+e.attack+'/+'+e.health:'',...e.keywords.map(k=>glossary[k].name)].filter(Boolean).join(' · ');}
  function previewPlacement(target){
    for(const el of document.querySelectorAll('.position-badge'))el.remove();
    for(const el of document.querySelectorAll('.preview-target'))el.classList.remove('preview-target');
    const panel=$('position-preview');panel.hidden=true;
    if(!drag||!target)return;const preview=T.placement(state,drag.source,target);if(!preview)return;
    panel.hidden=false;
    if(!preview.valid){panel.textContent=preview.reason;return;}
    const grouped=new Map();for(const e of preview.effects){const list=grouped.get(e.uid)||[];list.push(e);grouped.set(e.uid,list);}
    for(const [uid,list]of grouped){
      const card=uid===drag.source.uid?drag.ghost||drag.element:findUnitElement(uid);if(!card)continue;
      card.classList.add('preview-target');const badge=document.createElement('span');badge.className='position-badge';
      badge.textContent=list.map(e=>previewPhases[e.phase]+': '+previewBonus(e)).join(' / ');badge.setAttribute('aria-hidden','true');card.appendChild(badge);
    }
    const sources=[...new Set(preview.effects.map(e=>e.source+' · '+previewPhases[e.phase]))];
    panel.textContent=preview.effects.length?'Prévia de posição: '+sources.join('; ')+'.'+(preview.effects.some(e=>e.conditional)?' Ao morrer: depende dos sobreviventes e do eco ainda vivo.':''):'Sem novos bônus de posição aqui.';
    $('drag-status').textContent=panel.textContent+' '+preview.effects.map(e=>E.getCard(human().board.concat(human().hand).find(u=>u.uid===e.uid)).name+': '+previewBonus(e)).join('; ');
  }
  function updatePlaybackControls(){
    $('playback-controls').hidden=!animating;
    for(const id of ['pause-btn','skip-btn','step-btn'])$(id).hidden=!animating;
    $('pause-btn').textContent=combatPaused?'Continuar':'Pausar';$('pause-btn').setAttribute('aria-pressed',String(combatPaused));
    $('step-btn').disabled=!combatPaused||stepActive;$('step-btn').textContent=stepActive?'Avançando…':'Próximo ataque';
    $('combat-speed').value=String(combatSpeed);
  }
  function setCombatPaused(value){
    if(!animating)return;combatPaused=value;stepActive=false;stepAttackDone=false;
    if(value)audio?.stop();for(const a of animations)if(value)a.pause();else a.play();updatePlaybackControls();
  }
  async function combatDelay(ms,id){
    if(reducedMotion)return;
    let remaining=ms;
    while(remaining>0&&id===playbackId){const at=Date.now();await pause(Math.min(32,Math.max(1,remaining/combatSpeed)));if(!combatPaused||stepActive)remaining-=(Date.now()-at)*combatSpeed;}
  }
  function recapHtml(recap,full){
    if(!recap.data.recorded)return '<p class="inspection-note">Este replay não tem eventos suficientes para um resumo.</p>';
    const groups=recap.data.sides.map((s,i)=>{
      const leader=s.leaders[0],abilities=[];
      if(s.shields)abilities.push('◉ '+s.shields+' bloqueio'+(s.shields===1?'':'s'));
      if(s.poisonKills)abilities.push('☠ '+s.poisonKills+' abate'+(s.poisonKills===1?'':'s')+' por Peçonha');
      if(s.cleaveDamage)abilities.push('✣ '+s.cleaveDamage+' dano de Varredura');
      if(s.doubleAttacks)abilities.push('ϟ '+s.doubleAttacks+' segundo'+(s.doubleAttacks===1?' golpe':'s golpes'));
      if(s.buffs.attack||s.buffs.health)abilities.push('↗ +'+s.buffs.attack+'/+'+s.buffs.health+' em buffs');
      if(s.rewards)abilities.push('✦ '+s.rewards+' descoberta'+(s.rewards===1?'':'s')+' futura'+(s.rewards===1?'':'s'));
      return `<article class="recap-side"><h3>${esc(i?recap.enemy:recap.own)}</h3>${leader?`<div class="recap-leader"><img src="assets/portraits/${leader.cardId}.webp" alt=""><span>${esc(leader.name)}<strong>${leader.damage} dano efetivo</strong></span></div>`:'<p class="recap-none">Nenhum dano com fonte registrada.</p>'}<p class="recap-counts"><b>${s.summons}</b> invocações · <b>${s.reborn}</b> retornos por Renascer</p><div class="recap-abilities">${(full?abilities:abilities.slice(0,3)).map(a=>`<span>${esc(a)}</span>`).join('')||'<span>Sem outros destaques registrados.</span>'}</div>${full?`<p>Total: <b>${s.damage}</b> de dano às criaturas.</p>${s.sources.length?'<h4>Fontes de melhorias</h4>'+s.sources.map(b=>`<p>${esc(b.name)}: +${b.attack}/+${b.health}${b.keywords.length?' · '+b.keywords.map(k=>esc(glossary[k]?.name||k)).join(', '):''}</p>`).join(''):''}${s.leaders.length>1?'<h4>Outras fontes de dano</h4>'+s.leaders.slice(1,5).map(u=>`<p>${esc(u.name)}: ${u.damage}</p>`).join(''):''}${s.unknownDamage?'<p>Sem fonte registrada: '+s.unknownDamage+' de dano.</p>':''}`:''}</article>`;
    });
    return `<div class="recap-grid">${groups.join('')}</div>${full?'<p class="inspection-note">Dano efetivo é a vida retirada das criaturas, sem excesso, incluindo Peçonha e retaliações. Invocações e Renascer são contados separadamente. Os destaques descrevem o que ocorreu; não provam que uma habilidade decidiu sozinha a luta.</p>':''}`;
  }
  function act(method,...args){if(busy)return;if(state.online){network.action({type:method,round:state.round}).then(r=>handleResult(r,{type:method}));return;}const result=E[method](state,...args);handleResult(result,{type:method==='freeze'&&!human().frozen?'unfreeze':method});}
  function handleResult(result,cue){if(result.needsTarget){showTargetChoice(result);return;}if(!result.ok){notify(result.message,true);return;}save();render();if(cue?.type==='play')animateCardEntry(cue.uid);if(cue?.type)audio?.play(cue.type,cue.card);notify(result.message);}

  function clearCardLandings(){
    for(const [animation,card] of cardLandings){card.classList.remove('card-landing');animation.cancel();}
    cardLandings.clear();
  }
  function animateCardEntry(uid){
    if(reducedMotion||state.phase!=='recruit'||!human().board.some(u=>u.uid===uid))return;
    const card=[...$('board').querySelectorAll('[data-uid]')].find(el=>el.dataset.uid===uid);
    if(!card?.animate)return;
    card.classList.add('card-landing');
    const animation=card.animate([
      {transform:'translateY(-22px) scale(1.09) rotate(-2deg)',filter:'drop-shadow(0 15px 9px #0008)',offset:0},
      {transform:'translateY(2px) scale(.98) rotate(.4deg)',filter:'drop-shadow(0 1px 2px #0005)',offset:.66},
      {transform:'translateY(-2px) scale(1.01)',filter:'drop-shadow(0 3px 3px #0004)',offset:.84},
      {transform:'translateY(0) scale(1) rotate(0deg)',filter:'none',offset:1}
    ],{duration:440,easing:'ease-out'});
    cardLandings.set(animation,card);
    const clear=()=>{cardLandings.delete(animation);card.classList.remove('card-landing');};
    animation.onfinish=clear;animation.oncancel=clear;auraLayer?.refresh(500);
  }

  // Dragging only commits a move on release over an explicitly allowed zone.
  function canMove(){return started&&state.phase==='recruit'&&(!state.online||!state.ready&&!human().dead)&&!busy&&!targetRequest&&!state.discovery.length&&!document.querySelector('dialog[open]');}
  function pointTarget(x,y,source){
    const element=document.elementFromPoint(x,y),zoneElement=element?.closest('[data-drop-zone]');
    if(!zoneElement||!C.destinations(source.zone).includes(zoneElement.dataset.dropZone))return null;
    const zone=zoneElement.dataset.dropZone;if(zone!=='board')return {zone};
    const moving=human()[source.zone]?.find(u=>u.uid===source.uid);
    if(source.zone==='hand'&&moving&&E.isSpell(moving)){
      const ally=element.closest('.animal-card[data-zone="board"]');
      return ally&&human().board.some(u=>u.uid===ally.dataset.uid)?{zone,targetUid:ally.dataset.uid}:null;
    }
    const cards=[...$('board').querySelectorAll('[data-uid]')].filter(el=>el.dataset.uid!==source.uid);
    const before=cards.find(el=>{const r=el.getBoundingClientRect();return x<r.left+r.width/2;});
    return {zone,beforeUid:before?.dataset.uid||null};
  }
  function highlightDrop(target){
    for(const z of ['shop','board','hand'])$(z+'-zone').classList.toggle('drop-hover',target?.zone===z);
    for(const el of $('board').querySelectorAll('.drop-before,.drop-at-end,.spell-drop-target'))el.classList.remove('drop-before','drop-at-end','spell-drop-target');
    if(target?.targetUid){for(const el of $('board').querySelectorAll('[data-uid]'))if(el.dataset.uid===target.targetUid)el.classList.add('spell-drop-target');return;}
    previewPlacement(target);
    if(target?.zone==='board'){
      const cards=[...$('board').querySelectorAll('[data-uid]')].filter(el=>el.dataset.uid!==drag?.source.uid);
      const before=cards.find(el=>el.dataset.uid===target.beforeUid);
      if(before)before.classList.add('drop-before');else cards.at(-1)?.classList.add('drop-at-end');
    }
  }
  function markDrag(){clearTimeout(toastTimer);$('toast').classList.remove('visible');document.body.classList.add('dragging');hideTooltip();for(const zone of C.destinations(drag.source.zone))$(zone+'-zone').classList.add('drop-allowed');drag.element.classList.add('drag-source');auraLayer?.refresh();}
  function clearDrag(){
    if(!drag)return;drag.ghost?.remove();drag.element.classList.remove('drag-source','keyboard-picked');
    if(drag.pointerId!==undefined&&drag.element.hasPointerCapture?.(drag.pointerId))drag.element.releasePointerCapture(drag.pointerId);
    for(const zone of ['shop','board','hand'])$(zone+'-zone').classList.remove('drop-allowed','drop-hover');
    highlightDrop(null);document.body.classList.remove('dragging');drag=null;auraLayer?.refresh(220);
  }
  function commitDrag(target){
    const source=drag.source,card=soundCard(human()[source.zone]?.find(u=>u.uid===source.uid));
    const type=source.zone==='shop'?'buy':target?.zone==='shop'?'sell':source.zone==='hand'&&target?.zone==='board'?'play':null;
    clearDrag();hideTooltip();
    if(state.online){const command={type:'drop',source,target,round:state.round};network.action(command).then(r=>{if(r.needsTarget)showTargetChoice({...r,onlineDrop:command});else handleResult(r,{type,card,uid:source.uid});});return;}
    const result=C.drop(state,source,target);handleResult(result,{type,card,uid:source.uid});
  }
  document.addEventListener('pointerdown',event=>{
    if(event.button!==0||!canMove())return;
    const el=event.target.closest('.animal-card[data-zone]');if(!el)return;
    clearDrag();const r=el.getBoundingClientRect(),lane=el.closest('.card-row,.hand-cards');drag={source:{zone:el.dataset.zone,uid:el.dataset.uid},element:el,startX:event.clientX,startY:event.clientY,offsetX:event.clientX-r.left,offsetY:event.clientY-r.top,width:r.width,height:r.height,pointerId:event.pointerId,active:false,touch:event.pointerType==='touch',startedAt:Date.now(),lane,scrollStart:lane?.scrollLeft||0};
    el.setPointerCapture?.(event.pointerId);
  });
  document.addEventListener('pointermove',event=>{
    if(!drag||drag.keyboard||event.pointerId!==drag.pointerId)return;
    if(!drag.active&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<7)return;
    event.preventDefault();
    // A quick horizontal swipe browses a lane; hold briefly to reorder by touch.
    if(drag.touch&&!drag.active&&drag.lane&&(drag.scrolling||(Date.now()-drag.startedAt<220&&Math.abs(event.clientX-drag.startX)>Math.abs(event.clientY-drag.startY)*1.2))){drag.scrolling=true;drag.lane.scrollLeft=drag.scrollStart-(event.clientX-drag.startX);hideTooltip();return;}
    if(!drag.active){drag.active=true;markDrag();drag.ghost=drag.element.cloneNode(true);drag.ghost.classList.remove('drag-source','has-floating-aura');drag.ghost.classList.add('drag-ghost');drag.ghost.removeAttribute('id');drag.ghost.setAttribute('aria-hidden','true');drag.ghost.style.width=drag.width+'px';drag.ghost.style.height=drag.height+'px';drag.ghost.style.maxWidth='none';document.body.appendChild(drag.ghost);}
    drag.ghost.style.left='0';drag.ghost.style.top='0';drag.ghost.style.transform=`translate3d(${event.clientX-drag.offsetX}px,${event.clientY-drag.offsetY}px,0)`;
    const target=pointTarget(event.clientX,event.clientY,drag.source);
    if(JSON.stringify(target)!==JSON.stringify(drag.target)){drag.target=target;highlightDrop(target);}
  },{passive:false});
  document.addEventListener('pointerup',event=>{if(!drag||drag.keyboard)return;if(!drag.active){if(drag.scrolling)suppressClickUntil=Date.now()+400;clearDrag();return;}const target=pointTarget(event.clientX,event.clientY,drag.source);suppressClickUntil=Date.now()+400;commitDrag(target);});
  document.addEventListener('pointercancel',()=>clearDrag());
  window.addEventListener('blur',()=>clearDrag());
  document.addEventListener('dragstart',e=>{if(e.target.closest('.animal-card'))e.preventDefault();});
  // On phones, the empty center strip and the dictionary are page-swipe surfaces.
  // Card lanes keep their own browsing/reordering gestures.
  document.addEventListener('pointerdown',event=>{
    if(event.button!==0||!window.matchMedia('(max-width:600px)').matches||document.querySelector('dialog[open]'))return;
    const open=!$('dictionary').hidden;
    if(!event.target.closest(open?'#dictionary':'.table-divider,.hand-label,#mobile-page-hint')||event.target.closest('input,select'))return;
    screenSwipe={x:event.clientX,y:event.clientY,id:event.pointerId,open};
  });
  document.addEventListener('pointerup',event=>{
    if(!screenSwipe||event.pointerId!==screenSwipe.id)return;const swipe=screenSwipe;screenSwipe=null;
    const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;
    if(Math.abs(dx)<60||Math.abs(dy)>40||(swipe.open?dx<0:dx>0))return;
    suppressClickUntil=Date.now()+400;dictionary(!swipe.open);
  });
  document.addEventListener('pointercancel',()=>{screenSwipe=null;});
  function keyboardTarget(zone,slot=0){const board=human().board.filter(u=>u.uid!==drag.source.uid);drag.slot=Math.max(0,Math.min(slot,board.length));drag.target={zone,beforeUid:zone==='board'?board[drag.slot]?.uid||null:null};highlightDrop(drag.target);$('drag-status').textContent=(zone==='board'?'Campo, posição '+(drag.slot+1):zone==='shop'?'Loja, vender':'Mão, comprar')+'. Enter confirma; Escape cancela.';}
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&targetRequest){event.preventDefault();cancelTarget();return;}
    if(event.key==='Escape'&&drag){event.preventDefault();clearDrag();notify('Movimento cancelado.');return;}
    if(drag?.keyboard){
      if(['Enter',' ','ArrowLeft','ArrowRight','Tab','h','b','s'].includes(event.key)){event.preventDefault();const allowed=C.destinations(drag.source.zone);
        if(event.key==='Enter'||event.key===' '){commitDrag(drag.target);return;}
        if(event.key==='Tab'){const next=(allowed.indexOf(drag.target.zone)+(event.shiftKey?-1:1)+allowed.length)%allowed.length;keyboardTarget(allowed[next]);return;}
        const zone={h:'hand',b:'board',s:'shop'}[event.key];if(zone&&allowed.includes(zone))keyboardTarget(zone);
        if(event.key==='ArrowLeft'||event.key==='ArrowRight'){if(allowed.includes('board'))keyboardTarget('board',drag.slot+(event.key==='ArrowLeft'?-1:1));}return;
      }
    }
    if(event.ctrlKey||event.metaKey||event.altKey||document.querySelector('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
    const card=event.target.closest?.('.animal-card[data-zone]');
    if(event.key===' '&&card&&canMove()){event.preventDefault();drag={source:{zone:card.dataset.zone,uid:card.dataset.uid},element:card,keyboard:true,active:true,slot:0};markDrag();card.classList.add('keyboard-picked');keyboardTarget(C.destinations(drag.source.zone)[0]);return;}
    if(!canMove())return;const keys={r:'refresh',f:'freeze',u:'upgrade'};if(keys[event.key.toLowerCase()]){event.preventDefault();act(keys[event.key.toLowerCase()]);}
  });

  // Original, unbuffed card preview, independent of its live combat instance.
  function hideTooltip(){clearTimeout(hoverTimer);$('card-tooltip').hidden=true;}
  function showTooltip(element){
    if(drag?.active||!element?.isConnected||element.dataset.chooseTarget!==undefined||element.dataset.discover!==undefined)return;const c=E.getCard(element.dataset.cardId);if(!c)return;
    const tip=$('card-tooltip'),current=element.dataset.currentAttack!==undefined;
    tip.innerHTML=E.isSpell(c.id)?`<img class="tooltip-art" src="assets/mare.svg" alt=""><h3>Maré · +${E.tidePower(human()).attack}/+${E.tidePower(human()).health}</h3><p>${V.abilityText(roomCardText(c,E.getCardText(c)))}</p><p>As melhorias de Orca e Polvo acompanham o jogador, inclusive nas Marés guardadas. Sagui não repete o uso desta habilidade.</p>`:`<div class="tooltip-original">Carta original · sem buffs</div><img class="tooltip-art" src="assets/portraits/${c.id}.webp" alt=""><h3>${esc(c.name)}</h3><div class="tooltip-meta"><span>${familyLabel(c)}</span><span>Taverna ${c.tier}</span></div><div class="tooltip-stats"><b>⚔ ${c.attack} ataque</b><b>♥ ${c.health} vida</b></div><p class="tooltip-text">${V.abilityText(roomCardText(c,E.getCardText(c)))}</p>${current?`<p class="tooltip-current">Esta cópia: ${element.dataset.currentAttack}/${element.dataset.currentHealth}${element.dataset.golden==='true'?' · dourada (base e efeitos ampliados)':''}</p>`:''}<div class="tooltip-glossary">${skills(c).map(k=>`<p><strong>${glossary[k].name}:</strong> ${glossary[k].text}</p>`).join('')}</div>`;
    // Put the tooltip in the top layer too when hovering a discovery or inspection dialog.
    const dialog=element.closest('dialog');if(dialog)dialog.appendChild(tip);else document.body.appendChild(tip);
    if(current&&element.dataset.golden==='true')tip.innerHTML+=`<p class="tooltip-golden"><strong>Efeito da dourada:</strong> ${V.abilityText(roomCardText(c,E.getCardText({cardId:c.id,golden:true})))}</p>`;
    if(current){const uid=element.dataset.uid,live=element.dataset.scout?scoutUnits.get(uid):(state.phase==='combat'?combatA.concat(combatB):state.players.flatMap(p=>p.board.concat(p.hand,p.shop))).find(u=>u.uid===uid);
      if(live){if(c.effect==='leviathan')tip.innerHTML+=`<p class="tooltip-tides">Marés recebidas: ${live.tidesReceived||0}. Dano atual: ${E.leviathanDamage(live)}.</p>`;const summary=E.getBuffSummary(live),reasons={spell:'Maré aplicada',spellReaction:'Reação a uma Maré',play:'Ao jogar',onPlay:'Reação a uma jogada',end:'Fim do turno',start:'Início do combate',family:'Bônus de família',death:'Ao morrer',allyDeath:'Morte de aliado',summon:'Aura de invocação',inherit:'Herança do invocador',triple:'Tripla',legacy:'Registro anterior'},signed=n=>(n>0?'+':'')+n;
        tip.innerHTML+=`<section class="tooltip-buffs"><h4>Melhorias desta cópia</h4>${summary.history.length?summary.history.map(b=>`<div class="buff-origin"><strong>${esc(b.label)}</strong><span>${[b.attack?`⚔ ${signed(b.attack)}`:'',b.health?`♥ ${signed(b.health)}`:'',...b.keywords.map(k=>glossary[k].name+(k==='shield'&&!live.shield?' (consumido)':''))].filter(Boolean).map(esc).join(' · ')}</span><small>${reasons[b.reason]||''} · ${b.scope==='combat'?'Só neste combate':'Permanente'}</small></div>`).join(''):(!summary.known&&(live.attack!==summary.base.attack||live.health!==summary.base.health)?'<p>Esta repetição antiga não registra a origem das melhorias.</p>':'<p>Sem melhorias registradas.</p>')}${summary.damage&&summary.known?`<p class="buff-damage">Dano recebido: ${summary.damage} · vida antes do dano: ${summary.maxHealth}.</p>`:''}${live.baseHealth!==undefined?`<p>Base desta invocação: ${summary.base.attack}/${summary.base.health}.</p>`:''}</section>`;
      }
      if(live?.taunt&&!c.keywords.includes('taunt'))tip.innerHTML+='<p class="tooltip-synergy"><strong>Provocar concedido:</strong> esta cópia também protege os aliados.</p>';

    }
    tip.hidden=false;const r=element.getBoundingClientRect(),t=tip.getBoundingClientRect();
    let x=r.right+13;if(x+t.width>window.innerWidth-10)x=r.left-t.width-13;
    x=Math.max(10,Math.min(x,window.innerWidth-t.width-10));const y=Math.max(8,Math.min(r.top+(r.height-t.height)/2,window.innerHeight-t.height-8));
    tip.style.left=x+'px';tip.style.top=y+'px';
  }
  document.addEventListener('pointerover',event=>{const el=event.target.closest('[data-card-id]');if(!el||el.contains(event.relatedTarget))return;clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>showTooltip(el),220);});
  document.addEventListener('pointerout',event=>{const el=event.target.closest('[data-card-id]');if(el&&!el.contains(event.relatedTarget)&&!event.relatedTarget?.closest?.('#card-tooltip')){clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{if(!$('card-tooltip').matches(':hover'))hideTooltip();},160);}});
  $('card-tooltip').addEventListener('pointerenter',()=>clearTimeout(hoverTimer));$('card-tooltip').addEventListener('pointerleave',hideTooltip);
  document.addEventListener('focusin',event=>{const el=event.target.closest('[data-card-id]');clearTimeout(hoverTimer);if(el)hoverTimer=setTimeout(()=>showTooltip(el),220);else hideTooltip();});
  document.addEventListener('scroll',event=>{if(event.target!==$('card-tooltip')&&!$('card-tooltip').contains(event.target))hideTooltip();},true);
  window.addEventListener('resize',()=>{clearDrag();hideTooltip();});

  function showTargetChoice(request){
    if(!human().hand.some(u=>u.uid===request.sourceUid))return;
    targetRequest=request;scouting=false;hideTooltip();render();
    document.querySelector('#board .target-source, #hand .target-source')?.scrollIntoView({block:'nearest',inline:'nearest'});
    document.querySelector('#board [data-choose-target]')?.focus({preventScroll:true});updateTargetArrow();
  }
  function renderTargeting(){
    const active=!!targetRequest&&human().hand.some(u=>u.uid===targetRequest.sourceUid);
    $('target-guide').hidden=!active;$('target-arrow').hidden=!active;
    if(!active)return;
    for(const el of $('board').querySelectorAll('[data-uid]')){
      if(el.dataset.uid===targetRequest.sourceUid)el.classList.add('target-source');
      if(targetRequest.targets.includes(el.dataset.uid)){el.dataset.chooseTarget=el.dataset.uid;el.classList.add('target-eligible');el.setAttribute('aria-label','Aplicar efeito em '+E.getCard(el.dataset.cardId).name);}
    }
    for(const el of $('hand').querySelectorAll('[data-uid]'))if(el.dataset.uid===targetRequest.sourceUid)el.classList.add('target-source');
    updateTargetArrow();
  }
  function updateTargetArrow(event){
    if(!targetRequest)return;
    const source=document.querySelector('#board .target-source, #hand .target-source');if(!source)return;
    const a=source.getBoundingClientRect(),target=event?.target?.closest?.('[data-choose-target]'),b=target?.getBoundingClientRect();
    const x=a.left+a.width/2,y=a.top+a.height/3,tx=b?b.left+b.width/2:event?.clientX??x+70,ty=b?b.top+b.height/3:event?.clientY??y-85;
    $('target-curve').setAttribute('d',`M ${x} ${y} Q ${(x+tx)/2} ${Math.min(y,ty)-Math.max(60,Math.abs(tx-x)*.25)} ${tx} ${ty}`);
  }
  function cancelTarget(redraw=true){if(targetRequest?.committing)return;const had=!!targetRequest;targetRequest=null;hideTooltip();$('target-guide').hidden=true;$('target-arrow').hidden=true;if(had&&redraw)render();}
  $('cancel-target-btn').addEventListener('click',cancelTarget);
  document.addEventListener('pointermove',updateTargetArrow);
  document.addEventListener('focusin',updateTargetArrow);
  window.addEventListener('resize',()=>updateTargetArrow());
  document.addEventListener('scroll',()=>updateTargetArrow(),true);
  document.addEventListener('contextmenu',event=>{if(targetRequest){event.preventDefault();cancelTarget();}});
  function showDiscovery(){if(!state.discovery.length)return;hideTooltip();$('discover-source').textContent=state.discoverySource||'Tripla dourada';$('discover-description').textContent='Escolha um animal para adicionar à mão. '+state.pendingRewards+' descoberta'+(state.pendingRewards===1?' pendente.':'s pendentes.')+' Você pode analisar a mesa antes de decidir.';$('discover-cards').innerHTML=state.discovery.map((u,i)=>{const c=E.getCard(u);return `<button class="discovery-option" data-discover="${i}" data-card-id="${c.id}" aria-label="Escolher ${esc(c.name)}"><img src="assets/portraits/${c.id}.webp" alt=""><strong>${esc(c.name)}</strong><small>${familyLabel(c)} · Nível ${c.tier} · ${c.attack}/${c.health}</small><p>${V.abilityText(roomCardText(c,E.getCardText(c)))}</p><span>Escolher</span></button>`;}).join('');discoveryMinimized=false;$('resume-discovery-btn').hidden=true;if(!$('discover-dialog').open)$('discover-dialog').showModal();}
  function minimizeDiscovery(){hideTooltip();discoveryMinimized=true;$('discover-dialog').close();render();notify('Escolha preservada. Analise a mesa e reabra quando quiser.');}
  $('minimize-discovery-btn').addEventListener('click',minimizeDiscovery);$('resume-discovery-btn').addEventListener('click',showDiscovery);
  $('discover-dialog').addEventListener('cancel',event=>{event.preventDefault();minimizeDiscovery();});

  async function phaseTransition(combat){
    const id=++phaseId,overlay=$('phase-transition');overlay.hidden=true;
    $('phase-symbol').textContent=combat?'⚔':'❧';$('phase-overline').textContent='RODADA '+state.round;$('phase-title').textContent=combat?'Combate':'Recrutamento';$('phase-subtitle').textContent=combat?'Sua formação entra em ação.':'Novos encontros na taverna.';
    overlay.className='phase-transition'+(combat?' combat':'');void overlay.offsetWidth;overlay.hidden=false;
    if(!reducedMotion)await pause(950);if(id===phaseId)overlay.hidden=true;
  }
  function findUnitElement(uid){return [...document.querySelectorAll('#board [data-uid],#combat-enemy [data-uid],#hand [data-uid]')].find(el=>el.dataset.uid===uid);}
  function renderCombat(){
    $('board').innerHTML=combatA.length?combatA.map((u,i)=>cardView(u,'combat',i)).join(''):'<p class="row-empty">Nenhum aliado restante.</p>';
    $('combat-enemy').innerHTML=combatB.length?combatB.map((u,i)=>cardView(u,'combat',i)).join(''):'<p class="row-empty">Nenhum adversário restante.</p>';
    $('host-message').textContent=animating?eventText||'As cartas se preparam…':state.combat?.result==='win'?'Vitória · '+state.combat.damage+' de dano ao adversário':state.combat?.result==='loss'?'Derrota · você sofreu '+state.combat.damage+' de dano':'Empate · nenhum dano';
    auraLayer?.refresh();
    $('board-hint').textContent=animating?'A vez passa ao próximo aliado. Ataque duplo permite dois golpes nessa vez.':'A formação original está preservada para o recrutamento.';
  }
  function cleanupEffects(){clearCardLandings();for(const stop of [...statTweens])stop();for(const a of animations)a.cancel();animations.clear();for(const el of effects)el.remove();effects.clear();for(const el of document.querySelectorAll('.striking-origin'))el.classList.remove('striking-origin');}
  function stopAnimation(){audio?.stop();playbackId++;phaseId++;combatPaused=false;stepActive=false;stepAttackDone=false;clearTimeout(returnTimer);returnTimer=null;settling=false;busy=false;animating=false;$('phase-transition').hidden=true;$('combat-report').hidden=true;cleanupEffects();}
  async function strike(event,id){
    const attacker=findUnitElement(event.attackerUid),target=findUnitElement(event.targetUid);if(!attacker||!target||reducedMotion)return;
    attacker.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});target.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
    const a=attacker.getBoundingClientRect(),b=target.getBoundingClientRect(),moving=attacker.cloneNode(true);
    moving.classList.remove('has-floating-aura');moving.classList.add('strike-card');moving.removeAttribute('data-zone');moving.setAttribute('aria-hidden','true');Object.assign(moving.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});document.body.appendChild(moving);effects.add(moving);attacker.classList.add('striking-origin');auraLayer?.refresh();
    const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
    const animation=moving.animate([{transform:'translate(0,0) scale(1)',offset:0},{transform:`translate(${dx*.13}px,${-dy*.08}px) scale(1.08)`,offset:.16},{transform:`translate(${dx}px,${dy}px) scale(1.05)`,offset:.48},{transform:`translate(${dx}px,${dy}px) scale(1.02)`,offset:.58},{transform:'translate(0,0) scale(1)',offset:1}],{duration:560,easing:'ease-in-out'});
    animation.playbackRate=combatSpeed;animations.add(animation);if(combatPaused&&!stepActive)animation.pause();await combatDelay(270,id);if(id===playbackId){target.classList.add('impact');if(!combatPaused||stepActive)audio?.play('attack',soundCard(combatA.concat(combatB).find(u=>u.uid===event.attackerUid)));}
    try{await animation.finished;}catch(_){}animations.delete(animation);effects.delete(moving);moving.remove();attacker.classList.remove('striking-origin');auraLayer?.refresh();
  }
  function damageNumbers(before,after,gains=[]){if(reducedMotion)return;for(const previous of before){const current=after.find(u=>u.uid===previous.uid);const gained=gains.find(g=>g.uid===previous.uid)?.health||0;if(!current||current.health-gained>=previous.health)continue;const el=findUnitElement(previous.uid);if(!el)continue;const r=el.getBoundingClientRect(),n=document.createElement('span');n.className='damage-float';n.textContent='−'+(previous.health-current.health+gained);Object.assign(n.style,{left:r.left+r.width/2+'px',top:r.top+r.height/2+'px'});document.body.appendChild(n);effects.add(n);setTimeout(()=>{effects.delete(n);n.remove();},850);}}
  function animateStatGains(changes){
    let shown=false;
    for(const change of changes){const card=findUnitElement(change.uid);if(!card)continue;
      for(const stat of ['attack','health']){const amount=change[stat];if(!(amount>0))continue;
        const label=card.querySelector('.stat.'+stat);if(!label)continue;shown=true;label.classList.add('stat-increasing');
        const final=Number(card.dataset[stat==='attack'?'currentAttack':'currentHealth']),start=final-amount,at=Date.now(),duration=reducedMotion?0:360;
        const rect=label.getBoundingClientRect(),floating=document.createElement('span');floating.className='buff-float'+(reducedMotion?' still':'');floating.dataset.buffUid=change.uid;floating.dataset.stat=stat;floating.textContent=(stat==='attack'?'⚔ ':'♥ ')+'+'+amount;
        Object.assign(floating.style,{left:Math.max(8,Math.min(rect.left,innerWidth-80))+'px',top:Math.max(8,rect.top-22)+'px'});document.body.appendChild(floating);effects.add(floating);
        let timer;const stop=()=>{clearTimeout(timer);label.textContent=String(final);label.classList.remove('stat-increasing');floating.remove();effects.delete(floating);statTweens.delete(stop);};statTweens.add(stop);
        const tick=()=>{const elapsed=Date.now()-at,t=duration?Math.min(1,elapsed/duration):1;label.textContent=String(Math.round(start+(final-start)*(1-(1-t)**3)));if(t<1&&label.isConnected)timer=setTimeout(tick,24);else timer=setTimeout(stop,reducedMotion?500:260);};tick();
      }
    }
    return shown;
  }
  function combatReport(){
    const c=state.combat,p=human(),opponent=state.players.find(v=>v.id===c.opponentId);
    const panel=(player,isHuman)=>{
      const fallbackDamage=isHuman?(c.result==='loss'?c.damage:0):(c.result==='win'&&!c.ghost?c.damage:0);
      const r=roundDamage(player?.id)||{before:(player?.hp||0)+fallbackDamage,after:player?.hp||0,damage:fallbackDamage};
      return `<div class="report-player ${r.damage?'damaged':'unharmed'}"><span>${esc(player?.name||'Adversário')}</span><strong>${r.damage?'−'+r.damage:'0'} <small>dano</small></strong><span>${!isHuman&&c.ghost?'Eco · não perde vida':Math.max(0,r.before)+' ♥ → '+Math.max(0,r.after)+' ♥'}</span></div>`;
    };
    lastCombatRecap={round:state.round,result:c.result,own:p.name,enemy:opponent?.name||'Adversário',data:T.recap(c)};
    $('combat-report').innerHTML=`<span class="eyebrow">RODADA ${state.round} · RESULTADO</span><h2>${{win:'Vitória!',loss:'Derrota',tie:'Empate'}[c.result]}</h2><div class="report-players">${panel(p,true)}<span class="report-versus">⚔</span>${panel(opponent,false)}</div>${recapHtml(lastCombatRecap,false)}<p>${state.placement?'Preparando sua classificação…':'Voltando ao saguão automaticamente…'}</p><small>Veja os detalhes em Menu → Último combate.</small>`;
    $('combat-report').hidden=false;
  }
  function finishCombat(){
    if(state.phase!=='combat'||settling)return;
    stopAnimation();const id=playbackId;busy=true;settling=true;
    combatA=clone(state.combat.finalA);combatB=clone(state.combat.finalB);eventText='';render();combatReport();save();
    // Keep the result readable even when the system requests reduced motion.
    returnTimer=setTimeout(()=>{if(id===playbackId&&started&&state.phase==='combat')returnToTavern();},5000);
  }
  async function returnToTavern(){
    if(state.online){await network.action({type:'combatDone',round:state.round});if(state.phase==='combat')$('host-message').textContent='Aguardando os demais combates…';return;}
    stopAnimation();const id=playbackId,result=E.nextRound(state);
    if(!result.ok){notify(result.message,true);return;}save();
    if(state.phase==='finished'){render();showResult();return;}
    busy=true;render();await phaseTransition(false);
    if(id!==playbackId)return;busy=false;render();
  }
  async function animateCombat(withTransition=true,recruitBefore){
    stopAnimation();const id=playbackId,c=state.combat;if(!c){render();return;}animating=true;busy=true;combatA=clone(c.initialA);combatB=clone(c.initialB);eventText='';render();
    scouting=false;
    if(recruitBefore){lastRecruitUnits=clone(human().board.concat(human().hand));if(animateStatGains(V.gains(recruitBefore,combatA))&&!reducedMotion)await pause(500);}
    if(id!==playbackId)return;if(withTransition)await phaseTransition(true);if(id!==playbackId)return;
    if(reducedMotion){finishCombat();return;}
    const hasAttackStart=c.events.some(e=>e.type==='attackStart');
    for(const event of c.events){
      const boundary=hasAttackStart?event.type==='attackStart':event.type==='attack';
      if(stepActive&&stepAttackDone&&boundary){stepActive=false;stepAttackDone=false;updatePlaybackControls();}
      while(combatPaused&&!stepActive&&id===playbackId)await pause(40);
      if(id!==playbackId)return;eventText=event.text;
      if(event.type==='attackStart'){if(event.buffChanges?.length){combatA=event.a;combatB=event.b;renderCombat();animateStatGains(event.buffChanges);await combatDelay(450,id);}if(id!==playbackId)return;$('host-message').textContent=event.text;await strike(event,id);if(id!==playbackId)return;continue;}
      // Old saved replays have no attackStart event; they still receive a card lunge.
      if(event.type==='attack'&&!hasAttackStart){await strike(event,id);if(id!==playbackId)return;}
      const previousA=combatA,previousB=combatB;combatA=event.a;combatB=event.b;renderCombat();
      const gains=V.gains(previousA.concat(previousB),combatA.concat(combatB),event.buffChanges);
      if(event.type==='attack'||event.type==='effect'){damageNumbers(previousA,combatA,gains);damageNumbers(previousB,combatB,gains);}
      const growing=animateStatGains(gains);
      if(event.type==='attack'&&stepActive)stepAttackDone=true;
      await combatDelay(growing?480:event.type==='attack'?240:event.type==='start'?380:event.type==='end'?180:150,id);
    }
    if(id===playbackId)finishCombat();
  }
  async function endTurn(){
    if(state.online&&state.phase==='recruit'){
      if(state.ready||human().dead)return;
      const r=await network.action({type:'ready',round:state.round});if(!r.ok)notify(r.message,true);return;
    }
    if(busy||targetRequest)return;clearDrag();hideTooltip();scouting=false;
    if(state.phase==='recruit'){const before=clone(human().board.concat(human().hand)),result=E.endTurn(state);if(!result.ok){notify(result.message,true);return;}save();await animateCombat(true,before);}
    else if(state.phase==='combat')finishCombat();
  }

  function dictionary(open){clearDrag();screenSwipe=null;$('dictionary').hidden=!open;document.body.classList.toggle('dictionary-open',open);for(const id of ['collection-btn','dictionary-tab','mobile-page-hint'])$(id).setAttribute('aria-expanded',String(open));hideTooltip();if(open)renderDictionary();}
  // Núcleos editoriais: não alteram a política dos bots nem o classificador estatístico.
  const compositionKeys={
    'felinos-jogar':['sucuarana','sagui'],'felinos-morte':['leao','leoa','tatu'],
    'canideos-turno':['lobo-alfa','panda'],'canideos-morte':['lobo-ancestral','dingo','tatu'],
    'insetos-enxame':['rainha','escaravelho'],'insetos-carapaca':['aranha','mariposa'],
    'aquaticos-jogar':['camarao','kraken'],'aquaticos-morte':['baleia','leviata','tatu'],
    'aves-ataque':['roc','pavao'],'aves-retorno':['abutre','fenix'],
    'dragoes-turno':['dragon-ancestral','panda'],'dragoes-misto':['dragon-prismatico','dragon-tempestade'],
    'neutros-turno':['panda','capivara'],'neutros-morte':['bisao','tatu']
  };
  function renderCompositions(term){
    const mini=id=>{const c=E.getCard(id);return `<button class="composition-card" data-card-id="${id}" aria-label="Consultar ${esc(c.name)}"><img src="assets/portraits/${id}.webp" alt="" loading="lazy"><span>${esc(c.name)}<small>Nível ${c.tier}</small></span></button>`;};
    const plans=E.STRATEGIES.filter(s=>(s.name+' '+s.plan+' '+families[s.family].name+' '+s.core.concat(s.cycle).map(id=>E.getCard(id).name).join(' ')).toLocaleLowerCase('pt-BR').includes(term));
    $('dictionary-content').innerHTML='<p class="inspection-note">Obrigatórias = núcleo desta sugestão. Suplementares são opções, não uma formação inteira obrigatória. Adapte às vagas e à loja; reserve espaço para jogar e vender apoios. Menagerie combina famílias diferentes.</p>'+plans.map(s=>{const required=compositionKeys[s.id],support=[...new Set(s.core.concat(s.cycle))].filter(id=>!required.includes(id));return `<article class="composition-plan"><h3>${esc(s.name)}</h3><p>${esc(s.plan)} · ${esc(families[s.family].name)}</p><h4>Cartas obrigatórias</h4><div class="composition-list">${required.map(mini).join('')}</div><h4>Cartas suplementares</h4><div class="composition-list">${support.map(mini).join('')}</div></article>`;}).join('')+(plans.length?'':'<p>Nenhuma composição encontrada.</p>');
  }
  function renderDictionary(){
    const term=$('card-search').value.trim().toLocaleLowerCase('pt-BR');
    const comps=dictionaryPage==='compositions';$('dictionary-tier-label').hidden=comps;$('dictionary-filters').hidden=comps;
    $('dictionary-cards-tab').setAttribute('aria-pressed',String(!comps));$('dictionary-compositions-tab').setAttribute('aria-pressed',String(comps));
    $('card-search').placeholder=comps?'Buscar composição ou carta…':'Buscar carta ou habilidade…';
    if(comps){renderCompositions(term);return;}
    $('dictionary-tier').disabled=['skills','spells'].includes(dictionaryFilter);
    $('dictionary-filters').innerHTML=[['all','Recrutáveis'],...E.FAMILIES.map(f=>[f.id,f.name]),['grant-taunt','Conceder Provocar'],['tokens','Invocações'],['spells','Marés'],['skills','Habilidades']].map(([id,name])=>`<button class="filter-button ${dictionaryFilter===id?'active':''}" data-filter="${id}">${name}</button>`).join('');
    if(dictionaryFilter==='spells'){$('dictionary-content').innerHTML='<p class="inspection-note">Maré: habilidade gerada, não aparece na loja e não forma tripla. Poder atual: +'+E.tidePower(human()).attack+'/+'+E.tidePower(human()).health+'.</p>'+E.SPELLS.map(c=>`<button class="dictionary-card" data-card-id="${c.id}"><img src="assets/mare.svg" alt=""><span><h3>${c.name}</h3><p>${V.abilityText(roomCardText(c,E.getCardText(c)))}</p></span></button>`).join('');return;}
    if(dictionaryFilter==='skills'){$('dictionary-content').innerHTML='<p class="inspection-note">As cartas mantêm seu formato. As habilidades aparecem como auras externas combináveis: Provocar e Escudo projetam escudos de luz, em prata e dourado. Peçonha tem gotas verdes, Renascer tem asas rosas e Ao morrer tem um selo com caveira roxa. Ao jogar usa ondas azuis; início do combate, labaredas; fim do turno, selo com ampulheta; Ataque duplo, correntes de vento; Varredura, garras laterais. Auras recebidas no combate aparecem na hora e somem ao voltar ao saguão; habilidades permanentes continuam. Consumir uma habilidade remove apenas sua aura. Ecos não recebem aura própria.</p>'+Object.entries(glossary).filter(([id,k])=>(k.name+' '+k.text).toLocaleLowerCase('pt-BR').includes(term)).map(([id,k])=>`<article class="glossary-entry">${V.frames[id]?`<span class="aura-swatch" style="--mark:${V.frames[id].color}" aria-hidden="true"></span>`:''}<strong>${k.symbol} ${k.name}</strong>${k.text}</article>`).join('');return;}
    const grouped=['all','tokens','grant-taunt'].includes(dictionaryFilter);
    const shown=E.FAMILIES.filter(f=>grouped||dictionaryFilter===f.id);
    const query=term.replace(/taunt/g,'provocar');
    const list=E.CARDS.filter(c=>(!dictionaryTier||c.tier===dictionaryTier)&&(dictionaryFilter==='tokens'?c.token:!c.token)&&(dictionaryFilter==='grant-taunt'?c.effect==='elephant':grouped||E.hasFamily(c.id,dictionaryFilter))&&(c.name+' '+c.text+' '+familyLabel(c)+(c.effect==='elephant'?' conceder provocar dar provocar buff direcionado':'' )).toLocaleLowerCase('pt-BR').includes(query));
    $('dictionary-content').innerHTML=`<p class="dictionary-count">${list.length} cartas · atributos originais</p>`+shown.map(f=>{
      const cards=list.filter(c=>grouped?c.family===f.id:E.hasFamily(c.id,f.id));if(!cards.length)return '';

      return `<article class="family-entry" style="--family:${f.color}"><h3>${f.name}</h3><p>${f.description}</p></article>`+cards.map(c=>`<button class="dictionary-card" data-card-id="${c.id}" aria-label="Consultar ${esc(c.name)}"><img src="assets/portraits/${c.id}.webp" alt=""><span><h3>${esc(c.name)}</h3><small>${c.token?'Invocação':`Nível ${c.tier}`} · ⚔ ${c.attack} · ♥ ${c.health}${c.keywords.includes('allFamilies')?' · Todas as famílias':''}</small><p>${V.abilityText(roomCardText(c,E.getCardText(c)))}</p></span></button>`).join('');
    }).join('')+(list.length?'':'<p class="inspection-note">Nenhuma carta encontrada.</p>');
  }
  function openInfo(title,eyebrow,content){hideTooltip();$('info-title').textContent=title;$('info-eyebrow').textContent=eyebrow;$('info-content').innerHTML=content;if(!$('info-dialog').open)$('info-dialog').showModal();}
  function guide(){openInfo('A estratégia está nas suas mãos.','COMO JOGAR',`<div class="guide-grid"><article class="guide-step"><h3>Comprar e jogar</h3><p>Arraste uma oferta da loja até a <b>sua mão, embaixo</b>. A compra custa 3 ouros e só acontece ao soltar ali. Depois arraste da mão para o campo, na posição desejada. Se a habilidade diz <b>escolha</b>, selecione o aliado que recebe o efeito; cancelar mantém a carta na mão.</p></article><article class="guide-step"><h3>Vender e reorganizar</h3><p>Arraste uma carta da mão ou do campo até a <b>loja</b> para vender por 1 ouro (a Raposa rende mais). Para mudar a ordem, arraste dentro do campo: a linha dourada marca a posição. Atacantes agem da esquerda para a direita.</p></article><article class="guide-step"><h3>Economia da taverna</h3><p>Você começa com 3 ouros, até 10 por rodada. A <b>Capivara</b> aumenta permanentemente o limite e o orçamento futuro, até 15. Vendas podem elevar o saldo acima de 10: 10 + quatro vendas comuns = 14. Na próxima rodada o saldo volta ao orçamento normal (10, quando já atingido; a Capivara pode aumentá-lo). <b>Sobras não acumulam.</b> Renovar custa 1; congelar é grátis e cobre as ofertas de gelo. Os três controles ficam juntos acima da loja. Evolua até o nível 6; esperar reduz o custo. O novo nível aparece nas próximas ofertas.</p></article><article class="guide-step"><h3>Buffs permanentes e temporários</h3><p>Melhorias <b>ao jogar e no fim do turno são permanentes</b>. Buffs, invocações e dano ocorridos durante a batalha desaparecem ao voltar à taverna. Passe sobre uma carta para comparar com a versão original.</p></article><article class="guide-step"><h3>Trincas e descoberta</h3><p>Três iguais entre mão e campo formam uma dourada; a oferta que completa o trio brilha. Cada dourada tem seu efeito descrito na carta; Sagui, Tatu, Panda e Cervo passam de duas para três ativações, sem acumular cópias do mesmo multiplicador. Nas invocações, os atributos dobram e a quantidade é mantida. Somente Baleia, Rainha e Lobo Ancestral declaram herança dos bônus permanentes. As demais invocações nascem básicas; Renascer volta sem buffs nem contagem de Marés. Juntar animais da mesma família não concede bônus automático. Larvas só são invocadas por habilidades de cartas; Ornitorrinco e Quimera não as geram por terem todas as famílias. O combate identifica a criatura de origem. Ao jogar a dourada, escolha uma carta do nível seguinte (máximo seis). Essa descoberta tem vaga reservada antes dos recursos gerados pela própria jogada. Use <b>Recolher e ver mesa</b> para analisar a formação; reabra em “Escolher recompensa”. A escolha continua pendente até você decidir. <b>Fenrir</b> prepara descobertas no fim do turno. Elas e as cartas geradas são recebidas na próxima taverna, com limite de dez cartas na mão; não se misturam à formação durante o combate.</p></article><article class="guide-step"><h3>Teclado e consulta</h3><p>Foque uma carta e pressione <b>Espaço</b> para pegá-la. Tab alterna os destinos; as setas escolhem a posição no campo. Enter solta e Escape cancela. R renova, F congela, U evolui. O <b>Dicionário</b> contém todas as cartas, famílias e habilidades. No celular em pé, ele é uma segunda tela: deslize para a esquerda na faixa central da mesa para abrir; deslize para a direita no dicionário para voltar. Os botões também fazem essa troca.</p></article></div><p class="guide-note">O resultado mostra os danos e retorna automaticamente ao saguão. Você enfrenta sete bots locais. Vence o último guardião vivo; na rodada 35 há desempate por vida e força do campo. A partida é salva neste navegador. Use o menu para exportar ou importar o progresso.</p>`);}
  function inspect(id){const info=T.scout(state,id);if(!info)return;openInfo(info.name,info.self?'SUA FORMAÇÃO':'ÚLTIMA FORMAÇÃO CONHECIDA',`<p class="inspection-note">${Math.max(0,info.hp)} de vida · Taverna ${info.level} · ${info.self?'Sua formação permanente':info.known?'Registrada no início da rodada '+info.round+'. Pode ter mudado desde então.':'Sem registro disponível.'}</p><div class="scout-threats">${threatHtml(info.board)}</div><div class="inspection-board">${info.board.length?scoutingCards(info.board):'<p class="inspection-note">Nenhum animal conhecido neste campo.</p>'}</div>`);}
  function menu(){if(state.online){openInfo('Sala '+network.room.id,'PARTIDA ONLINE',`<p>${esc(network.room.name)} · ${E.boardLimit(state)} animais por campo. As ações são validadas pelo servidor.</p><p>Ao sair, um bot assume sua vaga. Reconexões automáticas conservam sua posição.</p>${lastCombatRecap?'<button class="secondary-button" data-action="recap">Último combate</button>':''}<button class="secondary-button" data-action="leave-online">Sair da sala</button>`);return;}openInfo('A sua expedição','MENU DA PARTIDA',`<p class="inspection-note">Rodada ${state.round} · ${human().hp} de vida. O progresso é salvo automaticamente neste navegador. Campo: ${E.boardLimit(state)} animais. Recrutamento: ${state.rules?.recruitSeconds?state.rules.recruitSeconds+' segundos':'sem tempo'}. Essas opções são escolhidas ao criar uma expedição.</p><div class="menu-actions">${lastCombatRecap?'<button class="secondary-button" data-action="recap">Último combate</button>':''}<button class="secondary-button" data-action="export">Exportar partida</button><label class="secondary-button" style="cursor:pointer">Importar partida<input id="import-file" type="file" accept="application/json,.json" hidden></label><button class="secondary-button" data-action="restart">Nova expedição</button>${state.phase==='finished'?'<button class="secondary-button" data-action="result">Ver resultado</button>':''}</div><div class="sound-settings"><label for="sound-volume">Volume dos efeitos <output id="sound-volume-value" for="sound-volume">${Math.round(volume*100)}%</output></label><input id="sound-volume" type="range" min="0" max="100" step="5" value="${Math.round(volume*100)}"><p id="sound-settings-note">${sound&&volume?'Sons ligados. Use ♫ no topo para silenciar.':'Sons silenciados. Use ♫ no topo para ativar.'}</p></div><p class="guide-note">Para continuar em outra pasta ou navegador, importe uma cópia exportada. Todos os arquivos e dados ficam no seu dispositivo.</p>`);}
  function exportSave(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='reinos-da-fauna-rodada-'+state.round+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);notify('Expedição exportada.');}
  function showResult(){if(state.online)account?.refresh();const place=state.placement||human().rank||1;$('result-content').innerHTML=`<span class="eyebrow">EXPEDIÇÃO CONCLUÍDA</span><div class="result-emblem">${place===1?'♛':'❧'}</div><div class="result-place">${place}º</div><h2>${place===1?'A floresta é sua.':'Cada jornada ensina.'}</h2><p>${place===1?'Sua formação venceu todos os guardiões.':'Sua expedição terminou na rodada '+state.round+'. Experimente novas combinações na próxima partida.'}</p>`;if(!$('result-dialog').open)$('result-dialog').showModal();}
  function configureWelcome(){account?.showPlay();$('continue-btn').hidden=!saved;$('continue-btn').className=saved?'primary-button':'secondary-button';$('new-game-btn').className=saved?'secondary-button':'primary-button';$('new-game-btn').textContent=saved?'Começar nova expedição':'Entrar na taverna ✦';if(saved)$('new-game-btn').before($('continue-btn'));}
  function showWelcome(){if(state.online){network.leave();return;}saved=state;started=false;clearDrag();stopAnimation();hideTooltip();cancelTarget();for(const id of ['discover-dialog','result-dialog','info-dialog','card-detail'])if($(id).open)$(id).close();configureWelcome();$('welcome-dialog').showModal();}
  async function newGame(){scoutUnits.clear();if(network?.active){notify('Saia da sala online pelo Menu para iniciar uma expedição local.',true);return;}const settings=window.FaunaSetup?.read()||{difficulty:$('difficulty').value,rules:{maxBoard:Number($('max-board').value),recruitSeconds:Number($('recruit-seconds').value),startingHealth:Number($('starting-health').value),maxGold:Number($('max-gold').value)}};if(account?.profile){await network.solo({...settings,name:account.profile.username});return;}clearDrag();stopAnimation();cancelTarget();for(const id of ['discover-dialog','result-dialog','info-dialog','card-detail'])if($(id).open)$(id).close();lastRecruitUnits=[];lastCombatRecap=null;scouting=false;state=E.createGame({seed:Date.now(),...settings});discoveryMinimized=false;saved=state;started=true;$('welcome-dialog').close();save();render();phaseTransition(false);notify('Arraste uma oferta para sua mão para comprar.');}
  function continueGame(){started=true;discoveryMinimized=false;$('welcome-dialog').close();if(state.phase==='combat')animateCombat();else{render();if(state.phase==='finished')showResult();}save();}

  document.addEventListener('click',async event=>{
    if(Date.now()<suppressClickUntil&&!event.target.closest('dialog')){event.preventDefault();return;}
    const chosenTarget=event.target.closest('[data-choose-target]');if(chosenTarget&&targetRequest){const request=targetRequest;if(request.committing)return;if(request.onlineDrop){request.committing=true;const r=await network.action({...request.onlineDrop,target:{...request.onlineDrop.target,targetUid:chosenTarget.dataset.chooseTarget}});request.committing=false;if(r.ok)cancelTarget(false);handleResult(r,{type:'play',uid:request.sourceUid});return;}const index=human().hand.findIndex(u=>u.uid===request.sourceUid),card=soundCard(human().hand[index]),result=E.play(state,index,request.slot,chosenTarget.dataset.chooseTarget);if(result.ok)cancelTarget(false);handleResult(result,{type:'play',card,uid:request.sourceUid});return;}
    if(targetRequest)return;
    const discover=event.target.closest('[data-discover]');if(discover){const result=state.online?await network.action({type:'discover',uid:state.discovery[Number(discover.dataset.discover)]?.uid,round:state.round}):E.discover(state,Number(discover.dataset.discover));if(result.ok){hideTooltip();$('discover-dialog').close();discoveryMinimized=false;}handleResult(result,{type:'discover'});return;}
    const pageTab=event.target.closest('[data-dictionary-page]');if(pageTab){dictionaryPage=pageTab.dataset.dictionaryPage;renderDictionary();return;}
    const filter=event.target.closest('[data-filter]');if(filter){dictionaryFilter=filter.dataset.filter;renderDictionary();return;}
    const player=event.target.closest('[data-inspect]');if(player){inspect(player.dataset.inspect);return;}
    const action=event.target.closest('[data-action]')?.dataset.action;
    if(action==='recap'&&lastCombatRecap){openInfo('Rodada '+lastCombatRecap.round+' · '+({win:'Vitória',loss:'Derrota',tie:'Empate'}[lastCombatRecap.result]),'ÚLTIMO COMBATE',recapHtml(lastCombatRecap,true));return;}
    if(action==='leave-online'){await network.leave();$('info-dialog').close();return;}if(action==='export'&&!state.online)exportSave();if(action==='restart')showWelcome();if(action==='result'){$('info-dialog').close();showResult();}
    const spell=event.target.closest('.spell-card[data-zone="hand"]');if(spell&&canMove()){const uid=spell.dataset.uid,command={type:'drop',source:{zone:'hand',uid},target:{zone:'board',beforeUid:null},round:state.round};if(state.online){const r=await network.action(command);if(r.needsTarget)showTargetChoice({...r,onlineDrop:command});else handleResult(r,{type:'play'});}else handleResult(E.play(state,human().hand.findIndex(u=>u.uid===uid)),{type:'play'});return;}
    const card=event.target.closest('[data-card-id]');if(card){showTooltip(card);$('card-detail-content').innerHTML=$('card-tooltip').innerHTML;hideTooltip();if(!$('card-detail').open)$('card-detail').showModal();}else hideTooltip();
  });
  document.addEventListener('change',async event=>{if(event.target.id!=='import-file'||state.online)return;const file=event.target.files[0];if(!file)return;try{if(file.size>8000000)throw Error('Arquivo muito grande.');const imported=JSON.parse(await file.text()),validation=E.validateState(imported);if(!validation.ok)throw Error(validation.message);clearDrag();stopAnimation();cancelTarget();lastRecruitUnits=[];lastCombatRecap=null;scouting=false;state=E.normalizeState(imported);started=true;saved=state;discoveryMinimized=false;for(const id of ['info-dialog','discover-dialog','result-dialog','card-detail'])if($(id).open)$(id).close();save();render();if(state.phase==='combat')animateCombat();if(state.phase==='finished')showResult();notify('Expedição importada.');}catch(error){notify(error.message||'Não foi possível importar esta partida.',true);}});
  $('close-card-detail').addEventListener('click',()=>$('card-detail').close());
  $('new-game-btn').addEventListener('click',newGame);$('continue-btn').addEventListener('click',continueGame);$('welcome-dialog').addEventListener('cancel',event=>{event.preventDefault();if(saved)continueGame();});
  $('refresh-btn').addEventListener('click',()=>act('refresh'));$('freeze-btn').addEventListener('click',()=>act('freeze'));$('upgrade-btn').addEventListener('click',()=>act('upgrade'));$('end-turn-btn').addEventListener('click',endTurn);$('skip-btn').addEventListener('click',finishCombat);$('pause-btn').addEventListener('click',()=>setCombatPaused(!combatPaused));
  $('step-btn').addEventListener('click',()=>{if(!animating||stepActive)return;combatPaused=true;stepActive=true;stepAttackDone=false;for(const a of animations)a.play();updatePlaybackControls();});
  $('combat-speed').addEventListener('change',()=>{combatSpeed=T.speed($('combat-speed').value);for(const a of animations)a.playbackRate=combatSpeed;saveSound();updatePlaybackControls();});
  $('next-opponent').addEventListener('click',()=>{if(state.phase!=='recruit')return;clearDrag();scouting=!scouting;render();});
  $('collection-btn').addEventListener('click',()=>dictionary($('dictionary').hidden));$('dictionary-tab').addEventListener('click',()=>dictionary($('dictionary').hidden));$('mobile-page-hint').addEventListener('click',()=>{if(Date.now()>=suppressClickUntil)dictionary(true);});$('close-dictionary').addEventListener('click',()=>dictionary(false));$('card-search').addEventListener('input',renderDictionary);$('dictionary-tier').addEventListener('change',()=>{dictionaryTier=Number($('dictionary-tier').value)||0;renderDictionary();});
  $('help-btn').addEventListener('click',guide);$('welcome-help-btn').addEventListener('click',guide);$('menu-btn').addEventListener('click',menu);$('close-info').addEventListener('click',()=>{hideTooltip();$('info-dialog').close();});
  $('play-again-btn').addEventListener('click',showWelcome);$('view-final-btn').addEventListener('click',()=>$('result-dialog').close());
  function saveSound(){try{localStorage.setItem(PREFS,JSON.stringify({...prefs,sound,volume,combatSpeed}));}catch(_){}}
  function updateSound(){const audible=sound&&volume>0;$('sound-btn').setAttribute('aria-label',audible?'Desativar sons':'Ativar sons');$('sound-btn').setAttribute('aria-pressed',String(audible));$('sound-btn').title=audible?'Sons ligados · volume no Menu':'Sons silenciados';$('sound-btn').textContent=audible?'♫':'♪';$('sound-btn').style.color=audible?'var(--gold)':'';if($('sound-settings-note'))$('sound-settings-note').textContent=audible?'Sons ligados. Use ♫ no topo para silenciar.':'Sons silenciados. Use ♫ no topo para ativar.';}
  $('sound-btn').addEventListener('click',()=>{sound=!(sound&&volume>0);if(sound&&!volume)volume=window.FaunaAudio?.DEFAULT_VOLUME??.45;audio?.setVolume(volume);audio?.setEnabled(sound);saveSound();updateSound();if(sound)audio?.play('preview');});
  document.addEventListener('input',event=>{if(event.target.id!=='sound-volume')return;volume=Number(event.target.value)/100;audio?.setVolume(volume);$('sound-volume-value').textContent=Math.round(volume*100)+'%';saveSound();updateSound();});
  document.addEventListener('change',event=>{if(event.target.id==='sound-volume')audio?.play('preview');});
  document.querySelector('.brand').addEventListener('click',event=>{event.preventDefault();menu();});
  window.addEventListener('beforeunload',()=>{if(started||saved)save();});
  function receiveOnline(next,room){
    const changedPhase=!state.online||state.round!==next.round||state.phase!==next.phase;
    if(!state.online)lastCombatRecap=null;
    const ownBefore=state.online?JSON.stringify([human(),state.discovery,state.ready]):'';
    if(!changedPhase&&next.phase==='combat')next.combat=state.combat;
    state=next;started=true;if($('welcome-dialog').open&&$('welcome-dialog').dataset.accountOpen!=='true')$('welcome-dialog').close();
    if(changedPhase){scouting=false;scoutUnits.clear();clearDrag();cancelTarget();for(const id of ['info-dialog','discover-dialog','card-detail','result-dialog'])if($(id).open)$(id).close();discoveryMinimized=false;}
    if(next.phase==='combat'&&changedPhase){animateCombat();return;}
    if(changedPhase){stopAnimation();lastRecruitUnits=[];}
    if(next.phase==='combat'){renderStandings();return;}
    if(changedPhase||ownBefore!==JSON.stringify([human(),state.discovery,state.ready])){clearDrag();render();}else{renderStandings();updateRecruitClock();$('turn-note').textContent=state.readyCount+'/'+state.humanCount+' jogadores prontos';}
    if(next.phase==='finished')showResult();
  }
  function leaveOnline(){
    if(!state.online)return;stopAnimation();clearDrag();cancelTarget();started=false;scouting=false;lastCombatRecap=null;
    state=saved||E.createGame({seed:Date.now()});for(const id of ['info-dialog','discover-dialog','card-detail','result-dialog'])if($(id).open)$(id).close();
    lastRecruitUnits=[];render();configureWelcome();if(!$('welcome-dialog').open)$('welcome-dialog').showModal();
  }
  network=window.FaunaOnline?.create({onSnapshot:receiveOnline,onNotice:notify,onLeave:leaveOnline});
  account=window.FaunaAccounts?.create({isPlaying:()=>started,onChange:p=>{$('online-name').value=p.username;}});
  updateSound();render();configureWelcome();if(saved){$('difficulty').value=state.difficulty;$('max-board').value=E.boardLimit(state);$('recruit-seconds').value=state.rules?.recruitSeconds||0;$('starting-health').value=state.rules?.startingHealth||40;$('max-gold').value=state.rules?.maxGold||10;}$('welcome-dialog').showModal();
})();
