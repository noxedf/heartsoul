/* Dá nome aos campos sem rótulo ligado, para leitores de tela. */
(function(){
  var part={cabeca:'Cabeça',tronco:'Tronco',braco_esq:'Braço esquerdo',braco_dir:'Braço direito',perna_esq:'Perna esquerda',perna_dir:'Perna direita',bronze:'Bronze',prata:'Prata',ouro:'Ouro',platina:'Platina',forca:'Força',foco:'Foco',vontade:'Vontade',intelecto:'Intelecto',velocidade:'Velocidade',carisma:'Carisma',destreza:'Destreza',constituicao:'Constituição'};
  function nome(el){
    var d=el.dataset;
    if(d.hpMilestone)return 'Dado de vida do nível '+d.hpMilestone;
    if(d.hp)return (part[d.hp]||d.hp)+': HP '+(d.field==='cur'?'atual':'máximo');
    if(d.coin)return 'Moedas de '+(part[d.coin]||d.coin).toLowerCase();
    if(d.attrManual)return 'Ajuste manual de '+(part[d.attrManual]||d.attrManual);
    if(el.id==='sanityCurInput')return 'Sanidade atual';
  }
  function run(){document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),select,textarea').forEach(function(el){
    if(!el.labels.length&&!el.hasAttribute('aria-label')){var p=el.previousElementSibling,n=nome(el)||el.placeholder||(p&&p.tagName==='LABEL'&&p.textContent.trim())||(el.tagName==='SELECT'&&el.options[0]&&el.options[0].text);if(n)el.setAttribute('aria-label',n)}
  })}
  var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,300)}).observe(document.body,{childList:true,subtree:true});run();
})();
