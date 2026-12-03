/* ================================================================
   26c. Quick Reference
   A searchable look-up for spells, conditions and rules, opened from the left menu.
   It never changes the fight, so it is safe to open mid-combat or between sessions.
   ================================================================ */

/* Short paraphrases of the core combat rules (5e 2024 / SRD 5.2). [title, group, text] */
var QREF_RULES=[
  ['Attack','Actions','Make one melee or ranged attack, or an Unarmed Strike. Some features let one Attack action include more than one attack.'],
  ['Dash','Actions','Gain extra movement for the turn equal to your Speed (after any modifiers).'],
  ['Disengage','Actions','Your movement doesn’t provoke Opportunity Attacks for the rest of the turn.'],
  ['Dodge','Actions','Until the start of your next turn, attack rolls against you have Disadvantage if you can see the attacker, and you have Advantage on Dexterity saves. Lost if you are Incapacitated or your Speed is 0.'],
  ['Help','Actions','Either help with an ability check (the ally has Advantage on it) or help an attack: the next attack roll against a creature within 5 ft. of you has Advantage if made before the start of your next turn.'],
  ['Hide','Actions','Make a DC 15 Dexterity (Stealth) check. You must be Heavily Obscured or behind Three-Quarters or Total Cover, and out of any creature’s line of sight. On a success you have the Invisible condition until you are found or make noise, attack or cast.'],
  ['Influence','Actions','Make a Charisma (Deception, Intimidation, Performance or Persuasion) or Wisdom (Animal Handling) check to alter a creature’s attitude. The DM sets the DC.'],
  ['Magic','Actions','Cast a spell with a casting time of one action, or use a feature or magic item that takes the Magic action.'],
  ['Ready','Actions','Choose a perceivable trigger and an action to take in response, using your Reaction when it happens. To hold a spell, you cast it now and must concentrate on it until the trigger.'],
  ['Search','Actions','Make a Wisdom check (Insight, Medicine, Perception or Survival) to find something.'],
  ['Study','Actions','Make an Intelligence check (Arcana, History, Investigation, Nature or Religion) to recall or work out information.'],
  ['Utilize','Actions','Use a nonmagical object.'],
  ['Initiative','Turn order','Each creature rolls a Dexterity check. Highest goes first. A creature that is surprised has Disadvantage on its Initiative roll. Ties: the DM breaks them for monsters; players decide for themselves.'],
  ['Bonus Action and Reaction','Turn order','You get one Action and one Bonus Action on your turn, and one Reaction per round. Your Reaction refreshes at the start of your turn. A Bonus Action only happens if a feature gives you one.'],
  ['Opportunity Attack','Turn order','When a creature you can see leaves your reach without Disengaging (and isn’t teleported or moved against its will), you can use your Reaction to make one melee attack against it.'],
  ['Advantage and Disadvantage','Rolls','Roll two d20s and take the higher (Advantage) or lower (Disadvantage). Several sources don’t stack. If you have both, they cancel and you roll one d20.'],
  ['Critical hit','Rolls','A natural 20 on an attack roll always hits and is a Critical Hit: roll the attack’s damage dice twice, then add modifiers once. A natural 1 always misses.'],
  ['Difficulty Class guide','Rolls','Very easy 5 · Easy 10 · Medium 15 · Hard 20 · Very hard 25 · Nearly impossible 30.'],
  ['Cover','Combat','Half cover: +2 to AC and Dexterity saves. Three-Quarters cover: +5. Total cover: can’t be targeted directly by attacks or most spells.'],
  ['Grapple','Combat','An Unarmed Strike option. The target (no more than one size larger) makes a Strength or Dexterity save against DC 8 + your Strength modifier + Proficiency Bonus. On a failure it has the Grappled condition.'],
  ['Shove','Combat','An Unarmed Strike option. The target (no more than one size larger) makes the same save as for a grapple. On a failure you push it 5 ft. away or knock it Prone.'],
  ['Two-Weapon Fighting','Combat','When you take the Attack action with a Light weapon, you can make one extra attack as a Bonus Action with a different Light weapon. Don’t add your ability modifier to its damage unless it is negative.'],
  ['Difficult terrain','Movement','Each foot of movement costs 1 extra foot. Climbing and swimming also cost 1 extra foot per foot, unless you have the matching speed. Standing up from Prone costs half your Speed.'],
  ['Jumping','Movement','Long jump: your Strength score in feet with a 10 ft. run first (half without it). High jump: 3 + your Strength modifier in feet with a run (half without it).'],
  ['Falling','Movement','1d6 Bludgeoning damage per 10 feet fallen, to a maximum of 20d6. You land Prone unless you avoid the damage.'],
  ['Light and vision','Environment','Bright light: normal. Dim light: a Lightly Obscured area, Disadvantage on sight-based Wisdom (Perception) checks. Darkness: Heavily Obscured, a creature that can’t see there is effectively Blinded.'],
  ['Suffocating','Environment','You can hold your breath for 1 + your Constitution modifier minutes (minimum 30 seconds). After that you can survive a number of rounds equal to your Constitution modifier (minimum 1), then drop to 0 Hit Points.'],
  ['Resistance, Vulnerability, Immunity','Damage','Resistance halves damage of a type (round down). Vulnerability doubles it. Immunity reduces it to 0. Apply all other modifiers first, then Resistance, then Vulnerability.'],
  ['Temporary Hit Points','Damage','They aren’t healing and don’t add to your maximum. Damage hits them first. They don’t stack: take the larger pool. They last until you finish a Long Rest.'],
  ['Concentration','Damage','Ends if you cast another Concentration spell, are Incapacitated or die. When you take damage, make a Constitution save: DC 10 or half the damage, whichever is higher (maximum 30). One save per source of damage.'],
  ['Dropping to 0 Hit Points','Damage','A creature at 0 Hit Points has the Unconscious condition and starts making Death Saving Throws (monsters usually just die). If the damage left over after reaching 0 equals or exceeds your Hit Point maximum, you die outright.'],
  ['Death Saving Throws','Damage','At the start of each of your turns at 0 HP, roll a d20: 10 or higher is a success, 9 or lower a failure. A natural 20 regains 1 HP; a natural 1 counts as two failures. Three successes: stable. Three failures: dead. Damage at 0 HP is a failure (a Critical Hit is two).'],
  ['Stabilizing','Damage','Use the Help action on a creature at 0 HP and succeed on a DC 10 Wisdom (Medicine) check. A stable creature regains 1 Hit Point after 1d4 hours.'],
  ['Short Rest','Resting','At least 1 hour. You can spend Hit Point Dice: roll each, add your Constitution modifier, and regain that many Hit Points.'],
  ['Long Rest','Resting','At least 8 hours. Regain all Hit Points and half your total Hit Point Dice (minimum 1), and lose one level of Exhaustion. Only one per 24 hours, and you must have at least 1 Hit Point.']
];
var QREF_TABS=[['all','All'],['spell','Spells'],['cond','Conditions'],['rule','Rules']];
var QREF_INDEX=null;

function qrefIndex(){
  /* Spells are re-read each time so your own spells appear; conditions and rules never change. */
  var out=[];
  spellsAll().forEach(function(x){
    var cls=(x.cl||[]).map(function(k){return SP_CLASS[k]||k;}).join(', ');
    var eff=spEffect(x), body=[];
    if(eff)body.push(eff);
    body.push(spMeta(x)); if(cls)body.push('Classes: '+cls);
    if(x.up&&x.dm)body.push('Higher levels: '+Object.keys(x.up).map(function(l){return 'L'+l+' '+x.up[l];}).join(', '));
    if(x.cu)body.push('Cantrip scaling: '+x.cu.join(', ')+' at levels 5, 11, 17');
    var card='<div class="qrefitem qrefspell k-spell"><div class="qrefsh"><span class="qrefname">'+esc(x.n)+(x.custom?' <em class="sprec yours">yours</em>':'')+(x.co?' <em class="sprec">concentration</em>':'')+'</span><span class="qrefkind">Spell</span></div>'+
      '<small>'+esc(spLv(x)+' \u00b7 '+(SP_SCHOOL[x.s]||x.s||'')+(cls?' \u00b7 '+cls:''))+'</small>'+spTagChips(x)+
      '<p class="qrefeff">'+esc(eff||'No damage, healing or condition')+'</p>'+
      '<details class="qrefdesc"><summary>Description</summary><div class="spdbody">'+spInfoHTML(x)+'</div></details></div>';
    out.push({kind:'spell',card:card,name:x.n,sub:spLv(x)+' '+(SP_SCHOOL[x.s]||x.s||'').toLowerCase()+(x.co?' · concentration':''),body:body,mine:!!x.custom,hay:(x.n+' '+spLv(x)+' '+(SP_SCHOOL[x.s]||'')+' '+cls+' '+eff+' '+(x.ds||'')+' '+(x.hi||'')).toLowerCase()});
  });
  EXTRA_CONDS.concat(CONDITIONS).forEach(function(n){
    var t=COND_INFO[n]||''; out.push({kind:'cond',name:n,sub:EXTRA_CONDS.indexOf(n)>=0?'Spell effect':'Condition',body:[t],hay:(n+' condition '+t).toLowerCase()});
  });
  QREF_RULES.forEach(function(r){out.push({kind:'rule',name:r[0],sub:r[1],body:[r[2]],hay:(r[0]+' '+r[1]+' '+r[2]).toLowerCase()});});
  return out;
}
function qrefResults(){
  var Q=ui.qref, idx=qrefIndex(), toks=(Q.q||'').toLowerCase().split(/\s+/).filter(Boolean);
  var hit=idx.filter(function(e){
    if(Q.tab!=='all'&&e.kind!==Q.tab)return false;
    return toks.every(function(t){return e.hay.indexOf(t)>=0;});
  });
  var first=toks[0]||'';
  hit.sort(function(a,b){
    var sa=a.name.toLowerCase().indexOf(first)===0?0:1, sb=b.name.toLowerCase().indexOf(first)===0?0:1;
    if(sa!==sb)return sa-sb;
    var ka={cond:0,rule:1,spell:2}, d=ka[a.kind]-ka[b.kind];
    return d||a.name.localeCompare(b.name);
  });
  return hit;
}
var QREF_KIND={spell:'Spell',cond:'Condition',rule:'Rule'};
function qrefListHTML(){
  var Q=ui.qref, hit=qrefResults(), CAP=60, shown=hit.slice(0,CAP);
  if(!hit.length)return '<p class="help">Nothing matches “'+esc(Q.q)+'”. Try a shorter word.</p>';
  return '<p class="help qrefcount" role="status">'+hit.length+' result'+(hit.length===1?'':'s')+(hit.length>CAP?'. Showing the first '+CAP+': type more to narrow it down.':'')+'</p>'+
    shown.map(function(e){
      if(e.kind==='spell')return e.card;
      return '<details class="qrefitem k-'+e.kind+'"><summary><span class="qrefname">'+esc(e.name)+(e.mine?' <em class="sprec yours">yours</em>':'')+'</span><small>'+esc(e.sub)+'</small><span class="qrefkind">'+QREF_KIND[e.kind]+'</span></summary>'+
        '<div class="qrefbody">'+e.body.map(function(b){return '<p>'+esc(b)+'</p>';}).join('')+'</div></details>';
    }).join('');
}
function renderQref(){
  var el=document.getElementById('qrefwrap'); if(!el)return;
  var Q=ui.qref; if(!Q){if(el.innerHTML)el.innerHTML='';return;}
  el.innerHTML='<div class="scrim open" data-qr="close"></div><div class="qrmodal qrefmodal" role="dialog" aria-modal="true" aria-label="Quick Reference"><div class="dhead"><h2>Quick Reference</h2><button type="button" class="btn small" data-qr="close">Close</button></div>'+
    '<div class="qrbody qrefbody2"><div class="qrefctl"><label class="qreflab" for="qrefq">Search spells, conditions and rules</label><input type="search" id="qrefq" class="mmsearch" data-qrin="q" value="'+esc(Q.q)+'" placeholder="Example: grapple, fireball, prone" autocomplete="off">'+
    '<div class="seg sm" role="radiogroup" aria-label="Show">'+QREF_TABS.map(function(t){return '<button type="button" role="radio" aria-checked="'+(Q.tab===t[0])+'" data-qr="tab" data-v="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div></div>'+
    '<div class="qreflist" id="qreflist">'+qrefListHTML()+'</div>'+
    '<p class="mmfoot">Rules and spell data from the System Reference Document 5.2 © Wizards of the Coast LLC, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Rules are paraphrased.</p></div></div>';
}
function qrefOpen(){closeNav(); ui.qref=ui.qref||{q:'',tab:'all'}; renderQref(); focusEl('#qrefq');}
function qrefClose(){ui.qref=null; renderQref();}

document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-qr]'); if(!t)return;
  var a=t.dataset.qr;
  if(a==='close')qrefClose();
  else if(a==='tab'&&ui.qref){ui.qref.tab=t.dataset.v; renderQref(); focusEl('#qrefq');}
});
document.addEventListener('input',function(e){
  var t=e.target; if(!ui.qref||!t.dataset||t.dataset.qrin!=='q')return;
  ui.qref.q=t.value;
  var l=document.getElementById('qreflist'); if(l)l.innerHTML=qrefListHTML();   /* only the results: the search box keeps focus */
});
