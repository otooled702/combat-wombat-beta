/* ================================================================
   12b. Resistance icons on the DM card
   Resistances, immunities and vulnerabilities as small icons, one boxed group each (vulnerable, resistant, immune).
   Damage-type icons are line drawings; a small crossed-out sparkle on a bludgeoning, piercing or slashing icon means
   "from nonmagical attacks". Text comes from the creature's stats (sheet.resist / immune / vuln), so typed phrases
   such as "Bludgeoning, Piercing, and Slashing from nonmagical attacks" are understood. Setting: settings.resIcons.
   ================================================================ */

var RESI_SVG={"acid": "<path d=\"M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z\"/><circle cx=\"10.5\" cy=\"15\" r=\"1\"/><circle cx=\"14\" cy=\"13\" r=\".8\"/>", "bludgeoning": "<path d=\"M13 2.500l8.500 8.500-4.500 4.500-8.500-8.500z\" fill=\"currentColor\"/><path d=\"M11 13.500L3.500 21\" stroke-width=\"3\"/>", "cold": "<path d=\"M12 3v18M4.2 7.5l15.6 9M19.8 7.5L4.2 16.5\"/><path d=\"M9.5 4.5L12 6.5l2.5-2M9.5 19.5L12 17.5l2.5 2\"/>", "fire": "<path d=\"M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z\"/>", "force": "<path d=\"M2.0 17.0 L7.8 15.5 L4.4 6.9 L10.4 11.8 L11.5 4.1 L14.0 11.6 L21.5 7.4 L17.2 15.5 L22.0 17.0 L18.2 19.8 L6.5 19.8z\"/><path d=\"M9.4 17.6 L10.3 15.2 L11.7 16.1 L12.2 14.7 L12.6 15.9 L14.6 14.9 L13.7 17.0 L15.3 17.7\" stroke-width=\"1.5\"/>", "lightning": "<path d=\"M13 2L6.500 13.500h5L10.500 22l7-12h-5z\"/>", "necrotic": "<path d=\"M12 3a7 7 0 0 0-4 12.7V19h8v-3.7A7 7 0 0 0 12 3z\"/><circle cx=\"9.5\" cy=\"11\" r=\"1.3\"/><circle cx=\"14.5\" cy=\"11\" r=\"1.3\"/><path d=\"M10.67 19v-2.6M13.33 19v-2.6\"/>", "piercing": "<path d=\"M5 19L17.400 6.600\"/><path d=\"M21.500 2.500l-1 6.500-5.500-5.500z\" fill=\"currentColor\"/><path d=\"M5 19l-2.500-1.500M5 19l1.500 2.500M7.800 16.200l-2.500-1.500M7.800 16.200l1.500 2.500M10.600 13.400l-2.500-1.500M10.600 13.400l1.500 2.500\"/>", "poison": "<path d=\"M9 3h6\"/><path d=\"M10 3v3.2C7.6 7 6 8.4 6 10.6V19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8.4c0-2.2-1.600-3.600-4-4.400V3\"/><path d=\"M9.800 12.500l4.400 4.400M14.200 12.500l-4.400 4.400\"/>", "psychic": "<path d=\"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "radiant": "<path d=\"M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z\"/><path d=\"M17 7l2.6-2.6M17 17l2.6 2.6M7 17l-2.6 2.6M7 7L4.4 4.4\"/>", "slashing": "<path d=\"M9.1 17.1L19.7 6.5 20.7 3.3 17.5 4.3 6.9 14.9z\"/><path d=\"M5 13L11 19\"/><path d=\"M8 16L5 19\"/><circle cx=\"3.9\" cy=\"20.1\" r=\"1.1\"/>", "thunder": "<path d=\"M7.5 19.5a4.4 4.4 0 0 1-.6-8.7 5.8 5.8 0 0 1 10.9 1.4 3.7 3.7 0 0 1-.8 7.3z\"/>"};
var RESI_COL={"acid": "#6a9a1f", "bludgeoning": "#8a6d4b", "cold": "#2d8fc4", "fire": "#d9531e", "force": "#7a4fd6", "lightning": "#c9a100", "necrotic": "#5a4a6a", "piercing": "#5f7285", "poison": "#2f9e44", "psychic": "#c2409b", "radiant": "#d99a00", "slashing": "#b23b3b", "thunder": "#3f6fd6"};
var RESI_SHIELD={"vuln": "<path d=\"M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z\"/><path d=\"M12.5 6.5l-2.5 5 3.5 1-2.5 5.5\"/>", "resist": "<path d=\"M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z\"/><path d=\"M12 2.5v19c-4.5-1.5-8-5-8-10v-6z\" fill=\"currentColor\" stroke=\"none\"/>", "immune": "<path d=\"M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z\"/><path d=\"M8.5 12l2.5 2.5 4.5-5\"/>"};
var RESI_NM='<path d="M12 4.5l1.6 5.9L19.5 12l-5.9 1.6L12 19.5l-1.6-5.9L4.5 12l5.9-1.6z"/><path d="M4 20L20 4"/>';
var RESI_GROUPS=[['vuln','Vulnerable','Vulnerable to','#b3261e'],['resist','Resistant','Resistant to','#1f6fb2'],['immune','Immune','Immune to','#2f7d32']];
var RESI_PHYS=['bludgeoning','piercing','slashing'];
var RESI_NM_RE=/non-?magical|aren.t (magical|silvered|adamantine)|not (magical|silvered|adamantine)/;
var RESI_FILLER=/\b(and|or|from|damage|attacks?|weapons?|nonmagical|non-magical|that|aren.t|isn.t|are|is|not|magical|silvered|adamantine)\b|[,.]/g;

function resiIcon(p,size,sw){return '<svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="'+(sw||1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}

/* Reads a stats field into {items:[{t,nm}], conds:[], other:[]}. */
function resiParse(val,key){
  var out={items:[],conds:[],other:[]}, seen={};
  String(val||'').split(';').forEach(function(seg){
    seg=seg.trim(); if(!seg)return;
    var low=seg.toLowerCase(), nm=RESI_NM_RE.test(low), left=low, found=false;
    RES_TYPES.forEach(function(t){
      if(new RegExp('\\b'+t+'\\b').test(low)){
        found=true; left=left.replace(new RegExp('\\b'+t+'\\b','g'),'');
        var flag=nm&&RESI_PHYS.indexOf(t)>=0;
        if(seen[t]==null){seen[t]=out.items.length; out.items.push({t:t,nm:flag});} else if(!flag)out.items[seen[t]].nm=false;
      }
    });
    if(key==='immune')CONDITIONS.forEach(function(cn){
      var l=cn.toLowerCase(); if(new RegExp('\\b'+l+'\\b').test(low)){found=true; left=left.replace(new RegExp('\\b'+l+'\\b','g'),''); if(out.conds.indexOf(cn)<0)out.conds.push(cn);}
    });
    if(!found||left.replace(RESI_FILLER,'').trim())out.other.push(seg);
  });
  out.items.sort(function(a,b){return RES_TYPES.indexOf(a.t)-RES_TYPES.indexOf(b.t);});
  return out;
}
function resiChip(g,t,nm){
  var tip=g[2]+' '+t+(nm?' from nonmagical attacks':'');
  return '<span class="rchip" role="img" aria-label="'+esc(tip)+'" title="'+esc(tip)+'" style="--rc:'+RESI_COL[t]+'">'+resiIcon(RESI_SVG[t],18)+(nm?'<span class="rnm">'+resiIcon(RESI_NM,10,2.6)+'</span>':'')+'</span>';
}
function resiExtra(g,txt,icon){
  var tip=g[2]+': '+txt;
  return '<span class="rchip rextra" role="img" aria-label="'+esc(tip)+'" title="'+esc(tip)+'">'+icon+'</span>';
}
function resiHTML(c){
  if(state.settings.resIcons!==true||!c.sheet)return '';
  var secs=RESI_GROUPS.map(function(g){
    var p=resiParse(c.sheet[g[0]],g[0]); if(!p.items.length&&!p.conds.length&&!p.other.length)return '';
    var chips=p.items.map(function(it){return resiChip(g,it.t,it.nm);}).join('');
    if(p.conds.length)chips+=resiExtra(g,'the '+p.conds.join(', ')+' condition'+(p.conds.length===1?'':'s'),resiIcon('<circle cx="12" cy="12" r="8"/><path d="M6.300 6.300l11.400 11.400"/>',18));
    if(p.other.length)chips+=resiExtra(g,p.other.join('; '),resiIcon('<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.500v.1"/>',18));
    var names=p.items.map(function(it){return it.t+(it.nm?' (nonmagical)':'');}).concat(p.conds,p.other).join(', ');
    return '<span class="rsec" role="group" aria-label="'+esc(g[2]+': '+names)+'" style="--gc:'+g[3]+'"><span class="rshead">'+resiIcon(RESI_SHIELD[g[0]],13)+'<b>'+g[1]+'</b></span><span class="rsicons">'+chips+'</span></span>';
  }).join('');
  return secs?'<div class="resrow">'+secs+'</div>':'';
}
