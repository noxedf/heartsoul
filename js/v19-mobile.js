/* HeartSoul v19 — celular: recolhe o cabeçalho ao rolar para baixo e esconde o dock com o teclado aberto. */
(function(){
  var root=document.documentElement,mq=matchMedia('(max-width:900px)'),last=scrollY,tick=false;
  function onScroll(){
    if(tick)return;tick=true;
    requestAnimationFrame(function(){
      tick=false;
      var y=scrollY,d=y-last,menu=document.getElementById('hsLinks');
      if(!mq.matches||y<80||(menu&&!menu.hidden)){root.classList.remove('v19-hide');last=y;return}
      if(Math.abs(d)<8)return;
      root.classList.toggle('v19-hide',d>0);last=y;
    });
  }
  addEventListener('scroll',onScroll,{passive:true});
  var field='input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button]),textarea,select';
  document.addEventListener('focusin',function(e){if(mq.matches&&e.target.matches&&e.target.matches(field))root.classList.add('v19-kb')});
  document.addEventListener('focusout',function(){setTimeout(function(){var a=document.activeElement;if(!(a&&a.matches&&a.matches(field)))root.classList.remove('v19-kb')},60)});
})();
