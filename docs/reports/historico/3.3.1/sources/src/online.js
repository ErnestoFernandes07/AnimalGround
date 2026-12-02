(function(root){
  'use strict';
  function create({onSnapshot,onNotice,onLeave}){
    const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    let stream=null,current=null,revision=-1,listing=[],pending=false;
    const supported=location.protocol==='http:'||location.protocol==='https:';
    function snapshot(data){
      if(!data.room){if(current){current=null;revision=-1;onLeave();}renderRoom();return;}
      if(current?.id===data.room.id&&data.room.revision<=revision)return;
      current=data.room;revision=current.revision;renderRoom();
      if(data.game){$('online-dialog').close();onSnapshot(data.game,current);}
      else{if(!$('online-dialog').open)$('online-dialog').showModal();}
    }
    async function request(route,body){
      try{
        const res=await fetch('/api/'+route,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
        const data=await res.json();if(data.snapshot)snapshot(data.snapshot);if(!res.ok)throw Error(data.message||'Falha na conexão.');return data;
      }catch(error){onNotice(error.message||'Servidor indisponível.',true);return {ok:false,message:error.message};}
    }
    function connect(){if(stream)return;stream=new EventSource('/api/events');stream.onmessage=e=>{try{snapshot(JSON.parse(e.data));$('online-status').textContent='Conectado ao servidor';}catch(_){onNotice('Atualização de sala inválida.',true);}};stream.onerror=()=>{$('online-status').textContent='Reconectando… mantenha esta página aberta.';onNotice('Conexão interrompida. Tentando reconectar…',true);};}
    function renderList(){
      const q=$('room-search').value.trim().toLocaleLowerCase('pt-BR'),filtered=listing.filter(r=>(r.id+' '+r.name+' '+r.host).toLocaleLowerCase('pt-BR').includes(q));
      $('room-list').innerHTML=filtered.length?filtered.map(r=>`<article class="online-room"><div><strong>${esc(r.name)}</strong><small>${esc(r.id)} · ${r.players}/8 jogadores · campo ${r.rules.maxBoard}</small></div><button class="secondary-button" data-join-room="${r.id}" ${r.players>=8?'disabled':''}>Entrar</button></article>`).join(''):'<p class="inspection-note">Nenhuma sala aberta encontrada neste servidor.</p>';
    }
    function renderRoom(){
      $('online-browse').hidden=!!current;$('online-waiting').hidden=!current;
      if(!current)return;
      $('room-title').textContent=current.name+' · '+current.id;
      $('room-roster').innerHTML=current.seats.map(s=>`<li class="human-seat">✦ ${esc(s.name)}${s.host?' · anfitrião':''}<small>${s.connected?'Conectado':'Reconectando'}</small></li>`).join('')+Array.from({length:current.bots},()=>'<li class="bot-seat">Bot <small>Vaga disponível até iniciar</small></li>').join('');
      $('room-rules').textContent=(current.rules.startingHealth||40)+' de vida · '+(current.rules.maxGold||10)+' ouros/rodada · '+current.rules.maxBoard+' animais no campo · '+(current.rules.recruitSeconds?current.rules.recruitSeconds+' s por recrutamento':'sem cronômetro');
      $('start-online-btn').hidden=!current.host||current.started;$('waiting-host').hidden=current.host||current.started;
      $('room-share').value=location.origin;
    }
    async function refresh(){const data=await request('rooms');if(data.rooms){listing=data.rooms;renderList();}}
    async function open(){
      if(!supported){$('online-offline-help').hidden=false;$('online-browse').hidden=true;$('online-waiting').hidden=true;$('online-dialog').showModal();return;}
      $('online-offline-help').hidden=true;connect();await refresh();renderRoom();if(!$('online-dialog').open)$('online-dialog').showModal();
    }
    async function leave(){if(!current)return;const result=await request('rooms/leave',{});if(result.ok){current=null;revision=-1;renderRoom();await refresh();}}
    $('online-btn').addEventListener('click',open);$('close-online').addEventListener('click',()=>$('online-dialog').close());
    $('refresh-rooms-btn').addEventListener('click',refresh);$('room-search').addEventListener('input',renderList);
    $('create-room-btn').addEventListener('click',async()=>{if(pending)return;pending=true;try{await request('rooms/create',{name:$('online-name').value,roomName:$('new-room-name').value,...(root.FaunaSetup?.read('online-')||{rules:{maxBoard:Number($('online-max-board').value),recruitSeconds:Number($('online-recruit-seconds').value)}})});}finally{pending=false;}});
    $('room-list').addEventListener('click',async event=>{const el=event.target.closest('[data-join-room]');if(el&&!pending){pending=true;try{await request('rooms/join',{id:el.dataset.joinRoom,name:$('online-name').value});}finally{pending=false;}}});
    $('start-online-btn').addEventListener('click',()=>request('rooms/start',{}));$('leave-room-btn').addEventListener('click',leave);
    $('copy-room-link').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin);onNotice('Endereço copiado. Seus amigos podem pesquisar a sala '+current.id+'.');}catch(_){$('room-share').select();onNotice('Selecione e copie o endereço da sala.');}});
    if(supported)request('session').then(data=>{if(data.room){snapshot(data);connect();}});
    async function solo(settings){if(pending)return;pending=true;try{const result=await request('rooms/create',{...settings,roomName:'Expedição de '+settings.name,private:true});if(result.ok){connect();return await request('rooms/start',{});}return result;}finally{pending=false;}}
    return {open,leave,solo,action:input=>request('action',input),get active(){return !!current?.started;},get room(){return current;}};
  }
  root.FaunaOnline={create};
})(window);
