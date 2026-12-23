/* HeartSoul v23 — efeitos: aurora de fundo, barra de rolagem, luz do cursor, inclinação 3D dos cartões,
   parallax do herói, botões magnéticos, revelação ao rolar e saída suave entre páginas.
   Tudo respeita "reduzir movimento"; os efeitos de ponteiro só rodam com mouse. */
(function(){
  'use strict';
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var root=document.documentElement;

  function el(tag,cls,html){var n=document.createElement(tag);n.className=cls;if(html)n.innerHTML=html;n.setAttribute('aria-hidden','true');return n}

  function build(){
    if(document.querySelector('.v23-aurora'))return;
    document.body.prepend(el('div','v23-aurora','<i></i><i></i><i></i>'));
    var hasBar=!!document.querySelector('script[src*="animations.js"]');
    var bar=hasBar?null:el('div','v23-progress');if(bar)document.body.appendChild(bar);
    var cur=null;
    if(fine&&!reduce){cur=el('div','v23-cursor');document.body.appendChild(cur)}
    if(reduce)return;
    root.classList.add('v23fx');

    /* progresso de rolagem */
    var tick=false,hide;
    function upd(){
      tick=false;if(!bar)return;
      var h=root.scrollHeight-innerHeight,p=h>0?Math.min(1,Math.max(0,scrollY/h)):0;
      bar.style.setProperty('--p',p.toFixed(4));
      bar.style.setProperty('--o',h>200&&scrollY>20?1:0);
    }
    if(bar){addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
    addEventListener('resize',upd);upd()}

    if(!fine)return;

    /* luz do cursor */
    var cx=0,cy=0,raf=0;
    addEventListener('pointermove',function(e){
      if(e.pointerType==='touch')return;
      cx=e.clientX;cy=e.clientY;cur.classList.add('on');
      if(!raf)raf=requestAnimationFrame(function(){raf=0;cur.style.transform='translate3d('+cx+'px,'+cy+'px,0)'});
    },{passive:true});
    document.addEventListener('pointerleave',function(){cur.classList.remove('on')});

    /* inclinação 3D, parallax do herói e botões magnéticos */
    var TILT='a.box14,.book-card,.table-card,.patch-card';
    var active=null;
    function reset(c){
      c.style.removeProperty('--v23-rx');c.style.removeProperty('--v23-ry');c.style.removeProperty('--v23-ty');
      c.classList.remove('v23-live');
    }
    var pend=null,praf=0,rectOf=null,rectFor=null;
    function apply(){
      praf=0;var e=pend;if(!e)return;pend=null;
      var t=e.target.closest?e.target.closest(TILT):null;
      if(active&&active!==t){reset(active);active=null;rectFor=null}
      if(t&&!t.closest('dialog')){
        if(rectFor!==t){rectOf=t.getBoundingClientRect();rectFor=t}
        var r=rectOf;
        if(r.width<760){ /* cartões largos (listas) ficam parados */
          var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
          t.classList.add('v23-tilt','v23-live');
          t.style.setProperty('--v23-rx',(x*7).toFixed(2)+'deg');
          t.style.setProperty('--v23-ry',(-y*7).toFixed(2)+'deg');
          t.style.setProperty('--v23-ty','-4px');
          active=t;
        }
      }
      var h=e.target.closest?e.target.closest('.hero14'):null;
      if(h){
        var b=h.getBoundingClientRect();
        h.style.setProperty('--v23-px',(((e.clientX-b.left)/b.width)-.5).toFixed(3));
        h.style.setProperty('--v23-py',(((e.clientY-b.top)/b.height)-.5).toFixed(3));
        var a=e.target.closest('.hero14 .action14');
        if(a){
          var ar=a.getBoundingClientRect();
          a.style.translate=((e.clientX-ar.left-ar.width/2)*.12).toFixed(1)+'px '+((e.clientY-ar.top-ar.height/2)*.22).toFixed(1)+'px';
        }
      }
    }
    document.addEventListener('pointermove',function(e){
      if(e.pointerType==='touch')return;
      pend=e;if(!praf)praf=requestAnimationFrame(apply);
    },{passive:true});
    addEventListener('scroll',function(){rectFor=null},{passive:true});
    document.addEventListener('pointerout',function(e){
      var h=e.target.closest&&e.target.closest('.hero14');
      if(h&&!h.contains(e.relatedTarget)){h.style.setProperty('--v23-px',0);h.style.setProperty('--v23-py',0)}
      var a=e.target.closest&&e.target.closest('.hero14 .action14');
      if(a&&!a.contains(e.relatedTarget))a.style.translate='';
      var t=e.target.closest&&e.target.closest(TILT);
      if(t&&!t.contains(e.relatedTarget)){reset(t);if(active===t)active=null}
    });
  }

  /* revelar ao rolar: telas e cartões que o v19-motion não cobre */
  function reveal(){
    if(reduce||!('IntersectionObserver' in window))return;
    if(/(mesa|ficha-editor)\.html$/.test(location.pathname))return;
    var SEL='.book-card,.patch-card,.table-card,.shelf-heading,.page-head,.section14,.profile-head';
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var n=e.target;io.unobserve(n);
        var i=Array.prototype.indexOf.call(n.parentNode.children,n);
        n.style.setProperty('--d',Math.min(i,8)*.08+'s');
        n.classList.add('v23-in');
        setTimeout(function(){n.classList.remove('v23-rv','v23-in');n.style.removeProperty('--d')},1400);
      });
    },{threshold:.06,rootMargin:'0px 0px -5% 0px'});
    function watch(n){
      if(n.__v23||n.closest('dialog,[hidden]'))return;
      n.__v23=1;
      if(n.getBoundingClientRect().top>innerHeight*1.5)return;
      n.classList.add('v23-rv');io.observe(n);
    }
    function scan(n){
      if(n.nodeType!==1)return;
      if(n.matches&&n.matches(SEL))watch(n);
      if(n.querySelectorAll)n.querySelectorAll(SEL).forEach(watch);
    }
    scan(document.body);
    var mo=new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(scan)})});
    mo.observe(document.body,{childList:true,subtree:true});
    setTimeout(function(){mo.disconnect()},8000);
  }

  /* saída suave ao navegar entre páginas do site */
  function leave(){
    if(reduce||document.querySelector('script[src*="animations.js"]'))return;
    document.addEventListener('click',function(e){
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      var a=e.target.closest&&e.target.closest('a[href]');
      if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
      var u;try{u=new URL(a.href,location.href)}catch(x){return}
      if(u.origin!==location.origin||u.pathname===location.pathname&&u.search===location.search)return;
      if(!/\.html$|\/$/.test(u.pathname))return;
      e.preventDefault();
      root.classList.add('v23-leave');
      setTimeout(function(){location.href=u.href},190);
    });
    addEventListener('pageshow',function(e){if(e.persisted)root.classList.remove('v23-leave')});
  }

  document.addEventListener('visibilitychange',function(){root.classList.toggle('v24-hidden',document.hidden)});
  function start(){build();reveal();leave()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
