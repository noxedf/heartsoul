/* HeartSoul v20 — ficha: ampliar retrato e marcar atributos altos (só enfeite; sem dependências). */
(function(){
 'use strict';
 var dlg;
 function open(src,alt){
  if(!dlg){dlg=document.createElement('dialog');dlg.className='v20-light';
   dlg.innerHTML='<button type="button" aria-label="Fechar">×</button><img alt="">';
   dlg.addEventListener('click',function(){dlg.close?dlg.close():dlg.removeAttribute('open')});document.body.appendChild(dlg)}
  var im=dlg.querySelector('img');im.src=src;im.alt=alt||'';
  dlg.showModal?dlg.showModal():dlg.setAttribute('open','');
 }
 function tier(root){
  root.querySelectorAll('.attr-plate').forEach(function(p){
   var v=parseInt((p.querySelector('.sa-val')||{}).textContent,10);
   if(isNaN(v))return;
   if(v>=10)p.dataset.tier='max';else if(v>=7)p.dataset.tier='hi';else delete p.dataset.tier;
  });
 }
 document.addEventListener('click',function(e){
  var p=e.target.closest&&e.target.closest('.sheet-portrait');
  var img=p&&p.querySelector('img');
  if(img&&img.src)open(img.src,img.alt);
 });
 var box=document.getElementById('content');
 if(box){
  tier(box);
  new MutationObserver(function(){tier(box)}).observe(box,{childList:true,subtree:true});
 }
})();
