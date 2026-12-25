/* Leva 59 — leitura das tabelas do compêndio. Só muda a apresentação. */
(function(){'use strict';
var norm=function(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();};
/* cabeçalho -> [ícone de HSIcons, tom]. A primeira regra que casar vence. */
var HEAD=[
[/^cd\b|teste|dificuldade/,'target','amber'],
[/reducao|resistencia|constituicao|escudo|defesa/,'shield','teal'],
[/dano|golpe|perfurante|letalidade/,'swords','blood'],
[/^forca|fisico|carga|peso|porte/,'fist','earth'],
[/estamina|movimento|deslocamento/,'boot','life'],
[/mental|comportamento/,'brain','mind'],
[/^cc|reserva|energia|sustentacao|manifestacao/,'gem','arcane'],
[/custo|disponibilidade|preco/,'coin','gold'],
[/nivel|grau|estagio/,'stairs','gold'],
[/rodada|momento|quando|duracao|^ate$/,'hourglass','amber'],
[/rolagem|^1d\d|resultado/,'dice','light'],
[/qualidade|raridade|intensidade|categoria/,'gem','sky'],
[/encantamento/,'rune','arcane'],
[/recuperacao|beneficio|vantagens/,'heart','life'],
[/penalidade|consequencia|vulnerabilidade|desvantagens|restricao|incapacitacao/,'skull','curse'],
[/efeito|propriedade|bonus/,'star','arcane'],
[/xp|referencia/,'medal','light']
];
var COLORS={branco:'#e8e8ee',verde:'#55b56a',azul:'#4f8ee8',roxo:'#9a6ae0',laranja:'#ee8a3a',vermelho:'#e0524e',dourado:'#e2b64a',amarelo:'#e8cf4a',cinza:'#9aa3b0',rosa:'#e27ab4',preto:'#3a3a44',multicolorido:'conic-gradient(#e0524e,#e8cf4a,#55b56a,#4f8ee8,#9a6ae0,#e0524e)'};
var NUM=/^[+\-−–~≈]?\s?\d[\d.,]*\s?(%|\+|m|kg|x)?(\s?(a|–|-|−|\/)\s?[+\-−]?\d[\d.,]*\s?(%|\+|m|kg)?)?\+?$|^[+\-−]?\d*d\d+([+\-−]\d+)?$|^[—–-]$/;

function headIcon(text){
  var n=norm(text),i;
  if(!window.HSIcons)return '';
  for(i=0;i<HEAD.length;i++)if(HEAD[i][0].test(n))return '<span class="th-ic tn-'+HEAD[i][2]+'">'+window.HSIcons.svg(HEAD[i][1])+'</span>';
  return '';
}
function decorate(table){
  var heads=Array.prototype.slice.call(table.querySelectorAll('thead th'));
  var rows=Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
  heads.forEach(function(th,i){
    var cells=rows.map(function(r){return r.cells[i];}).filter(Boolean);
    var label=th.textContent;
    var numeric=i>0&&cells.length&&cells.every(function(c){return NUM.test(c.textContent.trim());});
    if(numeric){th.classList.add('num');cells.forEach(function(c){c.classList.add('num');});}
    var icon=headIcon(label);
    /* tabelas largas e numéricas ficam sem ícone para não alargar as colunas */
    if(icon&&!(heads.length>5&&numeric))th.insertAdjacentHTML('afterbegin',icon);
    if(norm(label)==='cor')cells.forEach(function(c){
      var k=norm(c.textContent);
      if(COLORS[k]){var dot=document.createElement('i');dot.className='dot59';dot.setAttribute('aria-hidden','true');dot.style.background=COLORS[k];c.insertBefore(dot,c.firstChild);}
    });
    cells.forEach(function(c){
      var v=c.textContent.trim(),yn=/^(sim|não|impossível)$/i.exec(v);
      if(i>0&&yn){var chip=document.createElement('span');chip.className='chip59 '+(norm(v)==='sim'?'yes':'no');chip.textContent=v;c.textContent='';c.appendChild(chip);}
    });
  });
}
var observer=window.ResizeObserver?new ResizeObserver(function(list){list.forEach(function(e){update(e.target);});}):null;
function update(box){
  var wrap=box.parentNode;if(!wrap||!wrap.classList)return;
  var max=box.scrollWidth-box.clientWidth;
  wrap.classList.toggle('wide',max>2);
  wrap.classList.toggle('more-right',max>2&&box.scrollLeft<max-2);
  wrap.classList.toggle('more-left',box.scrollLeft>2);
}
function enhance(root){
  if(observer)observer.disconnect();
  root.querySelectorAll('.e49book').forEach(function(box){
    var table=box.querySelector('table');if(!table||box.parentNode.classList.contains('tbl59'))return;
    decorate(table);
    var wrap=document.createElement('div');wrap.className='tbl59 cols-'+table.querySelectorAll('thead th').length;
    if(Array.prototype.some.call(table.querySelectorAll('tbody td:first-child'),function(c){return c.textContent.trim().length>10;}))wrap.classList.add('long-first');
    box.parentNode.insertBefore(wrap,box);wrap.appendChild(box);
    wrap.insertAdjacentHTML('beforeend','<p class="tbl59-hint" aria-hidden="true">Deslize para o lado para ver todas as colunas</p>');
    box.setAttribute('role','region');box.setAttribute('aria-label','Tabela: '+Array.prototype.map.call(table.querySelectorAll('thead th'),function(t){return t.textContent;}).join(', '));
    box.addEventListener('scroll',function(){update(box);},{passive:true});
    update(box);if(observer)observer.observe(box);
  });
}
window.HSTables={enhance:enhance};
})();
