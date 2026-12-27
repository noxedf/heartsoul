/* Ficha view (HeartSoul e Shinigamis & Hollows): seções que recolhem + mini painel fixo ao rolar. Só enfeite. */
(async function(){await HSCloud.ready;
 'use strict';
 var box=document.getElementById('content');if(!box)return;
 var key='hs21:fold:'+location.search,folds={};
 try{folds=JSON.parse(HSCloud.getItem(key)||'{}')}catch(e){}
 function save(){try{HSCloud.setItem(key,JSON.stringify(folds))}catch(e){}}
 function panels(){return box.querySelectorAll('.sheet-main>.panel[id],.v-main>.v-panel[id]')}
 function fold(p,closed){
  p.classList.toggle('v21-closed',closed);
  var h=p.querySelector(':scope>h2');if(h)h.setAttribute('aria-expanded',String(!closed));
  folds[p.id]=closed;
 }
 function enhance(){
  panels().forEach(function(p){
   var h=p.querySelector(':scope>h2');if(!h||h.dataset.v21)return;
   h.dataset.v21='1';h.tabIndex=0;h.setAttribute('role','button');h.classList.add('v21-fold');
   fold(p,!!folds[p.id]);
   var go=function(){fold(p,!p.classList.contains('v21-closed'));save()};
   h.addEventListener('click',go);
   h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
  });
  var nav=box.querySelector('#sheetQuickNav');
  // a barra precisa ser filha direta de .v-layout para virar coluna lateral (inclusive com espiritual.js antigo em cache)
  var layout=box.querySelector('.v-layout');
  if(nav&&layout&&nav.parentNode!==layout)layout.insertBefore(nav,layout.firstChild);
  if(nav&&!nav.querySelector('.v21-all')){
   var b=document.createElement('button');b.type='button';b.className='v21-all';b.textContent='Recolher tudo';
   b.addEventListener('click',function(){
    var ps=panels(),close=Array.prototype.some.call(ps,function(p){return !p.classList.contains('v21-closed')});
    ps.forEach(function(p){fold(p,close)});save();b.textContent=close?'Expandir tudo':'Recolher tudo';
   });
   nav.appendChild(b);
  }
 }
 // mini painel fixo
 var hud=document.createElement('div');hud.className='v21-hud';hud.hidden=true;hud.setAttribute('aria-hidden','true');document.body.appendChild(hud);
 var tick=false,drawn='';
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function update(){
  tick=false;
  var hero=box.querySelector('.sheet-hero');
  if(!hero||hero.getBoundingClientRect().bottom>70){hud.hidden=true;return}
  var name=(box.querySelector('.sheet-hero h1')||{}).textContent||'';
  var g=Array.prototype.slice.call(box.querySelectorAll('.v-gauge,.gauge')).slice(0,4).map(function(x){
   var l=x.querySelector('.top span,.gauge-label'),n=x.querySelector('.top b,.gauge-num'),f=x.querySelector('.bar i,.rb-fill');
   var p=f&&f.style.width?f.style.width:(x.style.getPropertyValue('--p')||'0%');
   var c=getComputedStyle(x).getPropertyValue('--ic')||'';
   var st=f&&f.parentNode.classList.contains('crit')?' is-crit':f&&f.parentNode.classList.contains('low')?' is-low':'';
   return '<div class="g'+st+'"'+(c.trim()?' style="--ic:'+esc(c.trim())+'"':'')+'><span>'+esc(l?l.textContent:'')+'</span><b>'+esc(n?n.textContent.replace(/\s+/g,' '):'')+'</b><i style="--p:'+esc(p)+'"></i></div>';
  }).join('');
  var html='<strong>'+esc(name)+'</strong>'+g;if(html!==drawn)hud.innerHTML=drawn=html;hud.hidden=false;
 }
 window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(update)}},{passive:true});
 enhance();
 new MutationObserver(enhance).observe(box,{childList:true,subtree:true});
})();
