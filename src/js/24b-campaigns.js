/* ================================================================
   24b. Campaigns
   A campaign groups a saved party and saved combats. The menu's Campaign item opens a window to switch
   between them, open one of its combats, or start a fresh fight with its party.
   Saved: state.camp (the active campaign, '' for none), state.campaigns (names), p.camp on each party member,
   and the existing e.campaign on each saved encounter.
   ================================================================ */

function campKey(n){return String(n||'').trim().toLowerCase();}
function campNames(){
  var seen={}, out=[];
  function add(n){n=String(n||'').trim(); if(n&&!seen[campKey(n)]){seen[campKey(n)]=1; out.push(n);}}
  (state.campaigns||[]).forEach(add); state.encounters.forEach(function(e){add(e.campaign);}); state.party.forEach(function(p){add(p.camp);}); add(state.camp);
  return out.sort(function(a,b){return a.localeCompare(b);});
}
function campIs(n,m){return campKey(n)===campKey(m);}
/* With no campaign chosen you see everyone: the whole party and every saved combat. */
function partyView(){return state.camp?campParty(state.camp):state.party.slice();}
function campEncs(n){return state.encounters.filter(function(e){return campIs(e.campaign,n);});}
function campParty(n){return state.party.filter(function(p){return campIs(p.camp,n);});}
function campLabel(n){return n||'No campaign selected';}

function campSwitch(n){
  mutate(function(){state.camp=n||''; notes.push('Switched to '+(n?'the campaign “'+n+'”':'no campaign'));});
  ui.rosterInit={}; ui.editParty=null;
}
function campCreate(name,adopt){
  name=String(name||'').trim(); if(!name)return false;
  var same=campNames().filter(function(c){return campIs(c,name);})[0]; if(same)name=same;
  mutate(function(){
    if(!(state.campaigns||[]).some(function(c){return campIs(c,name);}))state.campaigns.push(name);
    if(adopt){campParty('').forEach(function(p){p.camp=name;}); state.encounters.forEach(function(e){if(!(e.campaign||'').trim())e.campaign=name;});}
    state.camp=name; notes.push('Started the campaign “'+name+'”');
  });
  ui.rosterInit={}; return true;
}
/* A new fight with everyone in the active campaign's party. They join with initiative 0 until you roll or type it. */
function campNewFight(){
  var cp=state.camp||'';
  mutate(function(){
    state.combatants=[]; state.encName=null; state.encCamp=cp||null; state.started=false; state.paused=false; state.rfi=false; state.round=0; state.turnId=null;
    state.timer.running=false; state.timer.elapsed=0; state.timer.startedAt=null;
    partyView().forEach(function(p){addPartyToFight(p,0);});
    notes.push('New fight'+(cp?' in “'+cp+'”':'')+' with '+partyView().length+' player'+(partyView().length===1?'':'s'));
  });
  ui.menu=null; ui.cond=null; ui.ready=null; ui.cardOpen={}; if(ui.sheet&&ui.sheet.kind==='c')ui.sheet=null;
}

function campRowHTML(n){
  var on=campIs(n,state.camp), np=n?campParty(n).length:state.party.length, ne=n?campEncs(n).length:state.encounters.length;
  var sub=np+(np===1?' player':' players')+' · '+ne+(ne===1?' saved combat':' saved combats');
  var canDel=n&&!np&&!ne; if(!n)sub='Shows every player and saved combat';
  return '<li class="encrow camprow'+(on?' on':'')+'"><div class="enctxt"><b>'+esc(campLabel(n))+(on?' <em class="sprec yours">current</em>':'')+'</b><small>'+esc(sub)+'</small></div>'+
    (on?'':'<button type="button" class="btn small primary" data-camp="switch" data-n="'+esc(n)+'" aria-label="Switch to '+esc(campLabel(n))+'">Switch</button>')+
    (canDel?'<button type="button" class="btn small ghost danger" data-camp="del" data-n="'+esc(n)+'" aria-label="Remove the empty campaign '+esc(n)+'">Remove</button>':'')+'</li>';
}
function campHTML(){
  var E=ui.enc, names=campNames(), cur=state.camp||'', np=partyView().length, unassigned=campParty('').length+campEncs('').length;
  var warn=E.confirmNew&&state.combatants.length;
  return '<div class="scrim open" data-enc="close"></div><div class="qrmodal encmodal campmodal" role="dialog" aria-modal="true" aria-label="Campaigns"><div class="dhead"><h2>Campaigns</h2><button type="button" class="btn small" data-enc="close">Close</button></div><div class="qrbody">'+
    '<p class="help">A campaign keeps its own saved party and saved combats. Switching never changes the fight on screen.</p>'+
    '<ul class="enclist">'+campRowHTML('')+names.map(campRowHTML).join('')+'</ul>'+
    '<h3 class="camph">'+esc(campLabel(cur))+'</h3>'+
    '<div class="campact"><button type="button" class="btn" data-camp="openfight"'+(campEncs(cur).length?'':' disabled')+'>Open a saved combat…</button>'+
    '<button type="button" class="btn'+(warn?' danger':' primary')+'" data-camp="newfight"'+(np?'':' disabled')+'>'+(warn?'Replace the current fight?':'Start new combat with this party')+'</button></div>'+
    (warn?'<p class="ph-warn" role="alert">This clears the current fight and adds '+np+(np===1?' player':' players')+'. Undo brings it back. Tap again to go ahead. <button type="button" class="btn small ghost" data-camp="cancelnew">Cancel</button></p>':'')+
    (np?'':'<p class="help">No players saved in this campaign yet. Add one from Add new → Player.</p>')+
    '<form data-campform autocomplete="off" class="campnew"><label class="full">New campaign<input type="text" data-campname value="'+esc(E.newName||'')+'" placeholder="Example: Curse of the Crimson Throne"></label>'+
    (unassigned&&!names.length?'<label class="check full"><input type="checkbox" class="tgl" data-campadopt'+(E.adopt!==false?' checked':'')+'>Move my current '+unassigned+' saved player'+(unassigned===1?'':'s')+' and combat'+(unassigned===1?'':'s')+' into it</label>':'')+
    '<div class="cloudbtns"><button type="submit" class="btn">Create and switch</button></div></form></div></div>';
}
function campOpen(){closeNav(); ui.enc={mode:'camp'}; renderEnc(); focusEl('.campmodal .btn');}

document.addEventListener('click',function(e){
  if(shellMode!=='dm'||!ui.enc||ui.enc.mode!=='camp')return; var t=e.target.closest&&e.target.closest('[data-camp]'); if(!t)return;
  var a=t.dataset.camp, n=t.dataset.n;
  if(a==='switch'){campSwitch(n); ui.enc.confirmNew=false; renderEnc();}
  else if(a==='del'){mutate(function(){state.campaigns=state.campaigns.filter(function(c){return !campIs(c,n);}); if(campIs(state.camp,n))state.camp='';}); renderEnc();}
  else if(a==='openfight'){ui.enc={mode:'open',name:'',camp:'',replace:false}; renderEnc();}
  else if(a==='newfight'){if(state.combatants.length&&!ui.enc.confirmNew){ui.enc.confirmNew=true; renderEnc();} else {ui.enc=null; renderEnc(); campNewFight();}}
  else if(a==='cancelnew'){ui.enc.confirmNew=false; renderEnc();}
});
document.addEventListener('input',function(e){
  var t=e.target; if(!ui.enc||ui.enc.mode!=='camp'||!t.dataset)return;
  if(t.dataset.campname!==undefined)ui.enc.newName=t.value;
  else if(t.dataset.campadopt!==undefined)ui.enc.adopt=t.checked;
});
document.addEventListener('submit',function(e){
  var f=e.target; if(!f.hasAttribute||!f.hasAttribute('data-campform')||!ui.enc)return; e.preventDefault();
  var nm=(ui.enc.newName||'').trim(); if(!nm){toast('Give the campaign a name'); focusEl('[data-campname]'); return;}
  var adopt=ui.enc.adopt!==false&&!campNames().length;
  ui.enc.newName=''; campCreate(nm,adopt); renderEnc();
});
