(function(root){
  'use strict';
  function create({isPlaying=()=>false,onChange=()=>{}}={}){
    const $=id=>document.getElementById(id),supported=['http:','https:'].includes(location.protocol);
    let profile=null,pending=false;
    const name=id=>root.FaunaEngine.COMPOSITION_CATALOG.find(c=>c.id===id)?.name||'Em formação';
    function status(text){$('account-status').textContent=text;}
    function render(){
      $('account-offline').hidden=supported;$('account-form').hidden=!supported||!!profile;$('account-profile').hidden=!profile;
      $('home-player-note').textContent=profile?'Bem-vindo, '+profile.username+'. Sua próxima partida ficará no seu histórico.':'Entre como convidado ou acesse sua conta.';
      if(!profile)return;const stats=profile.stats;
      $('account-name').textContent=profile.username;$('profile-games').textContent=stats.games;$('profile-wins').textContent=stats.wins;$('profile-top4').textContent=stats.top4;
      $('profile-composition').textContent=stats.mostUsed?name(stats.mostUsed.id)+' · '+stats.mostUsed.games+' partida(s)':'Ainda sem partidas';
      $('profile-recent').replaceChildren();
      if(profile.recent.length){const title=document.createElement('h4');title.textContent='Últimas partidas';$('profile-recent').appendChild(title);for(const r of profile.recent){const row=document.createElement('p');row.textContent=(r.abandoned?'Abandonada':r.rank+'º lugar')+' · '+name(r.composition);$('profile-recent').appendChild(row);}}
      onChange(profile);
    }
    function tab(account){
      $('home-play-panel').hidden=account;$('home-account-panel').hidden=!account;$('home-play-tab').setAttribute('aria-selected',String(!account));$('home-account-tab').setAttribute('aria-selected',String(account));$('welcome-dialog').dataset.accountOpen=String(account);$('home-close').hidden=!isPlaying();
    }
    async function request(action,body){
      if(pending||!supported)return;pending=true;$('new-game-btn').disabled=true;
      for(const id of ['account-login','account-register','account-logout','account-refresh'])$(id).disabled=true;
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
      status(action==='register'?'Criando sua conta…':action==='login'?'Entrando…':'Consultando o servidor…');
      try{
        const res=await fetch('/api/account'+(action?'/'+action:''),{...(body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),signal:controller.signal});
        if(res.status===404||!res.headers.get('content-type')?.includes('application/json'))throw Error('Este endereço não oferece contas ou está com um servidor antigo. Feche a janela do servidor, abra SERVIDOR.cmd novamente e acesse http://localhost:3000. Reiniciar encerra as partidas online em andamento.');
        const data=await res.json();if(!res.ok||!data.ok)throw Error(data.message||'Não foi possível acessar a conta.');profile=data.profile;render();status(profile?'Conectado. Suas estatísticas são salvas neste servidor.':'Entre para acompanhar sua trajetória.');if(action)$('account-password').value='';
      }
      catch(e){status(e.name==='AbortError'?'O servidor demorou para responder. Verifique se SERVIDOR.cmd está aberto e tente novamente.':e instanceof TypeError?'Não foi possível conectar ao servidor. Abra SERVIDOR.cmd e acesse http://localhost:3000.':e.message||'Servidor indisponível. Tente novamente.');}
      finally{clearTimeout(timeout);pending=false;$('new-game-btn').disabled=false;for(const id of ['account-login','account-register','account-logout','account-refresh'])$(id).disabled=false;}
    }
    const credentials=()=>({username:$('account-username').value,password:$('account-password').value});
    $('account-form').addEventListener('submit',e=>{e.preventDefault();request('login',credentials());});
    $('account-register').addEventListener('click',()=>{if($('account-form').reportValidity())request('register',credentials());});
    $('account-logout').addEventListener('click',()=>request('logout',{}));$('account-refresh').addEventListener('click',()=>request(''));
    $('home-play-tab').addEventListener('click',()=>tab(false));$('home-account-tab').addEventListener('click',()=>{tab(true);if(supported)request('');});
    for(const [id,other]of [['home-play-tab','home-account-tab'],['home-account-tab','home-play-tab']])$(id).addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();$(other).click();$(other).focus();}});
    $('profile-btn').addEventListener('click',()=>{tab(true);if(!$('welcome-dialog').open)$('welcome-dialog').showModal();if(supported)request('');});
    $('home-close').addEventListener('click',()=>{$('welcome-dialog').close();tab(false);});
    render();if(supported)request('');
    return {get profile(){return profile;},refresh:()=>request(''),showPlay:()=>tab(false)};
  }
  root.FaunaAccounts={create};
})(window);
