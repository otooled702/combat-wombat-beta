/* ================================================================
   16b. Game link (beta only)
   A DM picks a link name (a "slug"). The DM's browser hosts the game under it, and phones (Player screen) and a TV
   (Combat Monitor) open  .../g/<slug>/player  or  .../g/<slug>/monitor , or  .../g/<slug>  to choose.
   Live data goes browser to browser (WebRTC) through PeerJS; the broker only introduces them. A slug is held by whoever
   is hosting it right now: a second DM who asks for it is told it is taken. This stands in for the claude.ai "room",
   which does not exist outside claude.ai. It plugs into Link as an object with the same shape as that room.
   Test hook: window.__P2P_BROKER = {host,port,path,secure,key} points it at another PeerJS server.
   ================================================================ */

var GAME_RESERVED=['g','app','demo','index','admin','api','www','monitor','player'];
function gameSlugOk(s){return typeof s==='string'&&/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s)&&s.indexOf('--')<0&&GAME_RESERVED.indexOf(s)<0;}
function gameSlugClean(s){return String(s||'').toLowerCase().trim().replace(/[\s_]+/g,'-').replace(/[^a-z0-9-]/g,'').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,40);}
/* The page was opened as a game link: app.html?g=<slug>#player|#monitor (the 404 page turns /g/<slug>/<view> into that). */
function gameFromUrl(){
  var m=/[?&]g=([^&#]*)/.exec(location.search||''), slug=m?decodeURIComponent(m[1]).toLowerCase():''; if(!gameSlugOk(slug))return null;
  var v=viewHash(); return {slug:slug,view:(v==='player'||v==='monitor')?v:''};
}
var GAME=BETA?gameFromUrl():null;
function gameDir(){return location.origin+location.pathname.replace(/[^\/]*$/,'');}
function gameUrl(slug,view){return gameDir()+'g/'+slug+(view?'/'+view:'');}
function gameDevId(){var d=lsGet('cw-device'); if(!d){d='d'+Math.random().toString(36).slice(2,12); lsSet('cw-device',d);} return d;}

/* What a Combat Monitor on another device may see: the table as the players' screen shows it. Hidden creatures, stat sheets
   (beyond AC), notes, the library, saved encounters and pictures stay on the DM's device. */
function monitorState(){
  var st={v:state.v,libV:state.libV,ep:state.ep,rev:state.rev,settings:clone(state.settings),timer:clone(state.timer),round:state.round,started:state.started,paused:state.paused,rfi:state.rfi,turnId:state.turnId,seq:state.seq};
  st.combatants=state.combatants.filter(function(c){return !c.hidden;}).map(function(c){var o=clone(c); o.sheet=o.sheet?{ac:o.sheet.ac||''}:null; return o;});
  st.party=state.party.map(function(p){return {id:p.id,name:p.name,player:p.player||'',maxHp:p.maxHp,hp:p.hp};});
  return st;
}
var liveMonTimer=null;
function liveMonNow(){if(shellMode!=='dm'||!Link.hasMonitors())return; Link.publishMon(JSON.stringify(monitorState()));}

var Game=(function(){
  var pr=null, room=null, status='off', slug='', role='', cbs=[], timer=null, tries=0, destroyed=false;
  function set(s){status=s; cbs.forEach(function(f){try{f(s);}catch(e){}});}
  function cfg(){var b=window.__P2P_BROKER||{}, o={debug:0}; ['host','port','path','secure','key'].forEach(function(k){if(b[k]!=null)o[k]=b[k];}); return o;}
  function stop(){
    destroyed=true; clearTimeout(timer); if(pr){try{pr.destroy();}catch(e){}} pr=null; room=null; slug=''; role='';
    if(typeof Link!=='undefined')Link.dropRoom(); set('off');
  }
  /* the room object Link talks to */
  function makeRoom(isHost){
    var on={}, peersCb=null, connCb=null, peers={}, pres={}, conn=null, selfId='';
    function list(){return Object.keys(peers).map(function(id){var p=peers[id]; return {peer:id,by:p.by,sameTab:false,presence:p.presence};});}
    function fire(joined){if(peersCb)peersCb({peers:list(),joined:joined||[]});}
    var r={
      direct:true,
      on:function(name,fn){on[name]=fn;},
      onPeers:function(fn){peersCb=fn;},
      onConnection:function(fn){connCb=fn;},
      presence:function(p){Object.keys(p||{}).forEach(function(k){if(p[k]===null)delete pres[k]; else pres[k]=p[k];}); if(conn&&conn.open)try{conn.send({k:'pres',p:pres});}catch(e){} return Promise.resolve();},
      emit:function(name,data){
        if(isHost)Object.keys(peers).forEach(function(id){var p=peers[id]; if(!p.conn.open||p.presence.mon===1)return; try{p.conn.send({k:'emit',name:name,data:data});}catch(e){}});
        return Promise.resolve();
      },
      emitMon:function(str){Object.keys(peers).forEach(function(id){var p=peers[id]; if(p.conn.open&&p.presence.mon===1)try{p.conn.send({k:'emit',name:'mon',data:str});}catch(e){}});},
      hasMonitors:function(){return Object.keys(peers).some(function(id){return peers[id].presence.mon===1&&peers[id].conn.open;});},
      peers:function(){return isHost?list():[{peer:selfId,by:gameDevId(),sameTab:true,presence:pres}];},
      /* internal, for Game */
      _setSelf:function(id){selfId=id;},
      _guest:function(c){
        conn=c;
        c.on('open',function(){try{c.send({k:'pres',p:pres});}catch(e){} if(connCb)connCb(true); set('live');});
        c.on('data',function(m){if(m&&m.k==='emit'&&on[m.name])on[m.name]({data:m.data});});
        c.on('close',function(){conn=null; if(connCb)connCb(false); if(!destroyed){set('offline'); retry(joinNow);}});
        c.on('error',function(){});
      },
      _host:function(c){
        var by=(c.metadata&&c.metadata.by)||'', id=c.peer;
        c.on('open',function(){peers[id]={conn:c,by:by,presence:{},seen:false}; fire([]);});
        c.on('data',function(m){
          var p=peers[id]; if(!p||!m||m.k!=='pres'||typeof m.p!=='object')return;
          var first=!p.seen; p.seen=true; p.presence=m.p||{}; fire(first||p.presence.mon===1&&!p.monSent?[id]:[]); if(p.presence.mon===1)p.monSent=true;
        });
        c.on('close',function(){delete peers[id]; fire([]);});
        c.on('error',function(){});
      }
    };
    return r;
  }
  function retry(fn,ms){clearTimeout(timer); timer=setTimeout(function(){if(!destroyed)fn();},ms||4000);}
  function newPeer(id){
    if(typeof Peer==='undefined'){set('error'); return null;}
    var o=cfg(); return id?new Peer(id,o):new Peer(o);
  }
  function hostNow(){
    if(destroyed)return; set('connecting');
    try{pr=newPeer('cwb-'+slug);}catch(e){set('error'); return;} if(!pr)return;
    room=makeRoom(true); Link.useRoom(room); room._setSelf('host');
    pr.on('open',function(){tries=0; set('live');});
    pr.on('connection',function(c){room._host(c);});
    var me=pr; pr.on('disconnected',function(){if(!destroyed&&pr===me){set('connecting'); try{pr.reconnect();}catch(e){}}});
    pr.on('error',function(e){
      if(e&&e.type==='unavailable-id'){
        /* the broker may still hold our own earlier session for a few seconds: try again before saying it is taken */
        try{pr.destroy();}catch(x){} pr=null; Link.dropRoom();
        if(++tries>=3){set("taken");}else{set("connecting"); retry(hostNow,2500);}
      }else if(e&&(e.type==='network'||e.type==='server-error'||e.type==='socket-error'||e.type==='socket-closed')){set('offline'); try{pr.destroy();}catch(x){} pr=null; Link.dropRoom(); retry(hostNow);}
    });
  }
  function joinNow(){
    if(destroyed)return; set('connecting');
    try{if(pr){pr.destroy();} pr=newPeer();}catch(e){set('error'); return;} if(!pr)return;
    room=makeRoom(false); Link.useRoom(room);
    pr.on('open',function(id){
      room._setSelf(id);
      var c=pr.connect('cwb-'+slug,{metadata:{by:gameDevId()},reliable:true}); room._guest(c);
    });
    pr.on('error',function(e){
      if(e&&e.type==='peer-unavailable'){set('missing'); retry(joinNow);}
      else if(e&&e.type!=='negotiation-failed'){set('offline'); retry(joinNow);}
    });
  }
  return {
    status:function(){return status;}, slug:function(){return slug;},
    onStatus:function(f){cbs.push(f);},
    host:function(s){if(slug===s&&pr&&role==='host')return; stop(); destroyed=false; slug=s; role='host'; tries=0; hostNow();},
    join:function(s){stop(); destroyed=false; slug=s; role='guest'; joinNow();},
    stop:stop,
    /* called when Link starts and there is no claude.ai room */
    boot:function(){
      if(!BETA)return;
      if(GAME&&GAME.view){if(GAME.view==='monitor')Link.setPresence({mon:1}); Game.join(GAME.slug); gameBanner();}
      else if(!GAME&&currentView()==='dm'&&!window.__BM_VIEW&&gameSlugOk(state.settings.slug))Game.host(state.settings.slug);
    }
  };
})();

/* ---------- a small status line on the guest's screen ---------- */
function gameBanner(){
  var el=document.getElementById('gamebanner');
  if(!el){el=document.createElement('div'); el.id='gamebanner'; el.className='gamebanner'; el.setAttribute('role','status'); el.setAttribute('aria-live','polite'); document.body.appendChild(el);}
  var s=Game.status(), t={connecting:'Connecting to “'+(GAME&&GAME.slug)+'”…',offline:'Connection lost. Trying again…',missing:'This game isn’t live right now. Ask your DM to open Combat Wombat. Trying again…',error:'Couldn’t start the live link in this browser.'}[s]||'';
  el.textContent=t; el.hidden=!t;
}
Game.onStatus(function(){if(GAME&&GAME.view)gameBanner(); if(ui.qrOpen){if(Game.status()==='taken')renderQr(); else gameQrStatus();}});

/* ---------- the screen a bare game link opens: pick Monitor or Player ---------- */
function gameChooserScreen(){
  shellMode='signin'; applyTheme(); document.body.className='betasignin';
  app.innerHTML='<main class="betasign"><div class="betacard">'+
    '<div class="betabrand">'+logoSVG('')+'<span class="bword">'+wordmarkSVG()+'</span><span class="betatag">Beta</span></div>'+
    '<h1>Join the game</h1><p class="betalead">You’re joining <b>'+esc(GAME.slug)+'</b>. Players use the Player screen on their phone. The Combat Monitor is for a TV or a second screen.</p>'+
    '<ul class="betalist"><li><button type="button" class="betapick" data-game="go" data-view="player"><span class="betawho"><b>Player screen</b><span class="betaabout">Pick your character and follow the fight.</span></span></button></li>'+
    '<li><button type="button" class="betapick" data-game="go" data-view="monitor"><span class="betawho"><b>Combat Monitor</b><span class="betaabout">The big view of initiative and health for the whole table.</span></span></button></li></ul>'+
    '<p class="betaver">Version '+esc(APP_VERSION)+'</p></div></main>';
  var f=app.querySelector('.betapick'); if(f)f.focus();
}

/* ---------- the QR codes window in the beta: pick the link name, show the codes ---------- */
function gameStatusText(){
  var s=Game.status(), sl=state.settings.slug||'';
  if(!sl)return '';
  return {live:'Live. Players can join now.',connecting:'Connecting…',offline:'Offline. Trying again…',taken:'That link name is already in use by another DM. Choose a different one.',error:'This browser can’t start the live link.',off:'Not live yet.'}[s]||'';
}
function gameQrStatus(){var e=document.getElementById('gamestat'); if(e){e.textContent=gameStatusText(); e.dataset.s=Game.status();}}
function renderGameQr(el){
  var sl=state.settings.slug||'', ok=gameSlugOk(sl), taken=Game.status()==='taken';
  var items=[['Player screens','player','Players scan this and pick their character.'],['Combat Monitor','monitor','For the TV or a second screen.']];
  el.innerHTML='<div class="scrim open" data-act="qrClose"></div><div class="qrmodal" role="dialog" aria-label="QR codes"><div class="dhead"><h2>QR codes</h2><button type="button" class="btn small" id="qrClose" data-act="qrClose">Done</button></div>'+
    '<div class="qrbody"><form data-gameform autocomplete="off"><label class="qrlink">Your game’s link name<input type="text" data-gameslug value="'+esc(sl)+'" placeholder="Example: friday-night-crew" spellcheck="false" autocapitalize="off" maxlength="40" aria-describedby="gamehelp"></label>'+
    '<p class="help" id="gamehelp">Your link will be <b>'+esc(gameDir())+'g/<span data-gameprev>'+esc(sl||'your-name')+'</span></b>. Use 3 to 40 letters, numbers and hyphens. Opening it lets people choose Monitor or Player, and the codes below skip that step.</p>'+
    '<div class="cloudbtns"><button type="submit" class="btn primary">'+(ok?'Change link name':'Use this link name')+'</button>'+(ok?'<button type="button" class="btn ghost" data-game="release">Stop sharing</button>':'')+'</div>'+
    '<p class="help gamestat" id="gamestat" role="status" data-s="'+Game.status()+'">'+esc(gameStatusText())+'</p><p class="ph-warn" id="gameerr" role="alert" hidden></p></form>'+
    (ok&&!taken?'<div class="qrgrid">'+items.map(function(it){var u=gameUrl(sl,it[1]), svg=qrSvg(u); return '<figure class="qrcard"><div class="qrbox">'+(svg||'<span class="ph-note">The QR maker didn’t load. Use the link below instead.</span>')+'</div><figcaption><b>'+it[0]+'</b><span>'+it[2]+'</span><a href="'+esc(u)+'" target="_blank" rel="noopener" class="qrurl">'+esc(u)+'</a></figcaption></figure>';}).join('')+'</div>'
      :'<p class="help">Pick a link name to get your QR codes.</p>')+
    '<p class="help">Keep this tab open while you play: your browser is the game. Anyone with the link can watch the table as players see it.</p></div></div>';
}
function gameErr(m){var e=document.getElementById('gameerr'); if(e){e.textContent=m; e.hidden=!m;}}
document.addEventListener('submit',function(e){
  var f=e.target; if(!f.hasAttribute||!f.hasAttribute('data-gameform'))return; e.preventDefault();
  var raw=f.querySelector('[data-gameslug]').value, sl=gameSlugClean(raw);
  if(!gameSlugOk(sl)){gameErr('Use 3 to 40 letters, numbers and hyphens, for example friday-night-crew.'); return;}
  mutate(function(){state.settings.slug=sl;});
  Game.host(sl); renderQr();
});
document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-game]'); if(!t)return;
  if(t.dataset.game==='go'){location.hash='#'+t.dataset.view; location.reload();}
  else if(t.dataset.game==='release'){mutate(function(){state.settings.slug='';}); Game.stop(); renderQr();}
});
document.addEventListener('input',function(e){
  var t=e.target; if(!t||!t.dataset||t.dataset.gameslug===undefined)return;
  var pv=document.querySelector('[data-gameprev]'); if(pv)pv.textContent=gameSlugClean(t.value)||'your-name';
});

/* Help (beta): the site's help page, next to the app */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-act=helpOpen]'); if(!t)return; e.preventDefault(); window.open(gameDir()+'help.html','_blank','noopener');});
