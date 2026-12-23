/* HeartSoul v19 — movimento: revelar ao rolar, partículas no herói, ondulação e luz do cursor. */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var root=document.documentElement,SEL='.quick14 a,.box14,.sheet-card,.panel,.player-group,.pair14>section,.sheet-side>*,.sheet-main>*';
  root.classList.add('v19m');
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target;io.unobserve(el);
      var i=Array.prototype.indexOf.call(el.parentNode.children,el);
      el.style.setProperty('--d',Math.min(i,8)*.06+'s');
      el.classList.add('v19-in');
      setTimeout(function(){el.classList.remove('v19-rv','v19-in');el.style.removeProperty('--d')},1200);
    });
  },{threshold:.08,rootMargin:'0px 0px -6% 0px'}):null;
  function watch(el){
    if(!io||el.__v19||el.closest('.hero14,dialog,[hidden]'))return;
    el.__v19=1;
    var r=el.getBoundingClientRect();
    if(r.top>innerHeight*1.5)return;           // longe demais: sem animação
    el.classList.add('v19-rv');io.observe(el);
  }
  function scan(n){
    if(n.nodeType!==1)return;
    if(n.matches&&n.matches(SEL))watch(n);
    n.querySelectorAll&&n.querySelectorAll(SEL).forEach(watch);
  }
  function sparks(){
    var h=document.querySelector('.hero14');
    if(!h||h.querySelector('.v19-spark'))return;
    var N=matchMedia('(max-width:900px)').matches?6:9;
    for(var i=0;i<N;i++){
      var s=document.createElement('span');s.className='v19-spark';
      s.style.cssText='left:'+(8+Math.random()*84)+'%;top:'+(35+Math.random()*60)+'%;--s:'+(2+Math.random()*3)+'px;--t:'+(7+Math.random()*7)+'s;--w:'+(Math.random()*8)+'s;--x:'+(Math.random()*40-20)+'px';
      s.setAttribute('aria-hidden','true');h.appendChild(s);
    }
  }
  function start(){
    scan(document.body);sparks();
    if(/(mesa|ficha-editor)\.html$/.test(location.pathname))return;
    var mo=new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(scan)});sparks()});
    mo.observe(document.body,{childList:true,subtree:true});
    setTimeout(function(){mo.disconnect()},8000);
  }
  var mv=null,mraf=0;
  document.addEventListener('pointermove',function(e){
    mv=e;if(mraf)return;
    mraf=requestAnimationFrame(function(){
      mraf=0;var ev=mv;if(!ev)return;
      var c=ev.target.closest&&ev.target.closest('.box14,.sheet-card');if(!c)return;
      var r=c.getBoundingClientRect();c.style.setProperty('--mx',ev.clientX-r.left+'px');c.style.setProperty('--my',ev.clientY-r.top+'px');
    });
  },{passive:true});
  document.addEventListener('pointerdown',function(e){
    var b=e.target.closest&&e.target.closest('.action14.strong14,button.strong14,.btn.primary');if(!b)return;
    var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,s=document.createElement('span');
    s.className='v19-ripple';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
    b.appendChild(s);setTimeout(function(){s.remove()},650);
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
