/* v43: busca dentro da ficha e "Ver mais" em textos longos (só S&H). Não altera dados. */
(function(){
 'use strict';
 var box=document.getElementById('content');if(!box)return;
 var CARD='.v-card',PANEL='.v-main>.v-panel[id]',timer;
 function norm(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
 function clamp(){
  box.querySelectorAll(CARD).forEach(function(c){
   if(c.dataset.v43||c.scrollHeight<300||c.querySelector('input,select,textarea,button'))return;
   c.dataset.v43='1';c.classList.add('v43-clamp');
   var b=document.createElement('button');b.type='button';b.className='v43-more';b.textContent='Ver mais';
   b.setAttribute('aria-expanded','false');
   b.addEventListener('click',function(ev){
    ev.stopPropagation();
    var open=c.classList.toggle('v43-open');
    b.textContent=open?'Ver menos':'Ver mais';b.setAttribute('aria-expanded',String(open));
   });
   c.appendChild(b);
  });
 }
 function filter(q){
  q=norm(q.trim());
  box.classList.toggle('v43-searching',!!q);
  var total=0;
  box.querySelectorAll(PANEL).forEach(function(p){
   var hits=0;
   p.querySelectorAll(CARD).forEach(function(c){
    var ok=!q||norm(c.textContent).indexOf(q)>-1;
    c.classList.toggle('v43-hide',!ok);if(ok&&q)hits++;
   });
   p.classList.toggle('v43-hide',!!q&&!hits);total+=hits;
  });
  var out=box.querySelector('.v43-count');
  if(out)out.textContent=q?(total?total+(total>1?' resultados':' resultado'):'Nada encontrado'):'';
 }
 function run(){
  var first=box.querySelector(PANEL);if(!first)return;
  if(!box.querySelector('.v43-search')){
   var w=document.createElement('div');w.className='v43-search';
   w.innerHTML='<input type="search" placeholder="Buscar habilidade, traço, item…" aria-label="Buscar na ficha"><span class="v43-count" role="status"></span>';
   w.firstChild.addEventListener('input',function(){filter(this.value)});
   first.parentNode.insertBefore(w,first);
  }
  clamp();
 }
 function later(){clearTimeout(timer);timer=setTimeout(run,150)}
 new MutationObserver(later).observe(box,{childList:true,subtree:true});
 box.addEventListener('click',later);
 later();
})();
