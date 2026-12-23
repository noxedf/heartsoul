/* Valores por domínio. Os percentuais são sempre da base permanente. */
window.SHFormas = (function(){
  const graus = ['I','II','III','IV','V'];
  const nomes = ['Força','Destreza','Foco','Espírito','Inteligência','Resistência','Velocidade','Controle','Vontade'];
  const fisicos = ['Força','Destreza','Velocidade'];
  const formas = {
    bankai: ['Bankai',[15,18,22,26,30]],
    mascara: ['Máscara Hollow',[5,8,12,16,20]],
    shikai: ['Shikai',[5,7,10,12,15]],
    shunko: ['Shunkō',[5,10,15,20,25]],
    ress: ['Ressurreição',[12,15,18,22,25]],
    segunda: ['Segunda Etapa',[25,26,27,28,30]],
    full: ['Fullbring Completo',[15]],
    twin: ['Twin Soul',[18,21,24,27,30]],
    voll: ['Vollständig',[5,10,15,20,25]],
    letzt: ['Letzt Stil',[25,28,45]]
  };
  function taxa(id, atributo, nivel){
    const lista=formas[id][1];
    if(typeof nivel==='string'){
      const g=nivel.trim().toUpperCase().match(/(?:^|\s)(?:GRAU\s+)?(IV|III|II|I|V|[1-5])$/);
      nivel=g ? (Number(g[1])||graus.indexOf(g[1])+1)-1 : undefined;
    }
    const i=nivel===undefined?lista.length-1:Math.min(nivel,lista.length-1);
    if(id==='voll'||id==='letzt'){
      if(['Vontade','Inteligência'].includes(atributo)) return 0;
      if(id==='voll' && atributo==='Controle') return lista[i]+5;
      if(id==='letzt' && atributo==='Resistência') return [15,20,35][i];
      if(id==='letzt' && i===2 && !fisicos.includes(atributo)) return atributo==='Controle'?65:55;
    }
    return lista[i];
  }
  function identificar(nome){
    if(/^bankai( |$)/.test(nome)) return 'bankai';
    if(/^shikai( |$)/.test(nome)) return 'shikai';
    if(/^shunko( |$)/.test(nome)) return 'shunko';
    if(/^(mascara (hollow|vaizard|vizard)|hollowficacao|vaizard)( |$)/.test(nome)) return 'mascara';
    if(/^ressurreicao( |$)/.test(nome)) return 'ress';
    if(/^segunda etapa( |$)/.test(nome)) return 'segunda';
    if(/^fullbring completo( |$)/.test(nome)) return 'full';
    if(/^twin soul( |$)/.test(nome)) return 'twin';
    if(/^vollstandig( |$)/.test(nome)) return 'voll';
    if(/^letzt stil( |$)/.test(nome)) return 'letzt';
    return '';
  }
  function montar(box,attrs){
    const op=(id,nome)=>'<option value="'+id+'">'+nome+'</option>';
    const campo=(rotulo,html)=>'<label>'+rotulo+html+'</label>';
    const num=(key,base,max)=>'<input type="number" min="0" max="'+max+'" data-calc="'+key+'" value="'+base+'">';
    box.innerHTML='<div class="formas-grid">'+
      campo('Atributo','<select data-calc="atrib">'+nomes.map((n,i)=>op(i,n)).join('')+'</select>')+
      (attrs?'':campo('Base permanente',num('base',300,300).replace('min="0"','min="1"')))+
      campo('Transformação','<select data-calc="forma">'+Object.entries(formas).map(([k,v])=>op(k,v[0])).join('')+'</select>')+
      campo('Grau','<select data-calc="grau"></select>')+
      '<label data-mask>Máscara adicional<select data-calc="mask">'+op(0,'Sem máscara')+op(16,'IV (+16%)')+op(20,'V (+20%)')+'</select></label>'+
      campo('Outra origem (%)',num('extra',0,450))+campo('Outro bônus fixo',num('fixo',0,450))+
      '</div><output aria-live="polite"></output><p class="fx-hint">Prévia a partir da base, sem ajustes ou bônus já lançados. Considere apenas atributos escolhidos e combinações autorizadas. Cada campo adicional representa uma origem distinta. A simulação não ativa formas nem consome Reiatsu.</p>';
    const get=k=>box.querySelector('[data-calc="'+k+'"]');
    const valor=k=>Math.min(+get(k).max,Math.max(0,Math.floor(+get(k).value||0)));
    let anterior;
    function atualizar(){
      const id=get('forma').value, dados=formas[id], a=+get('atrib').value;
      if(id!==anterior){
        get('grau').innerHTML=dados[1].map((_,i)=>op(i,id==='full'?'Completo':graus[i])).join('');
        get('grau').selectedIndex=dados[1].length-1;
        anterior=id;
      }
      const permite=['bankai','shikai','shunko'].includes(id);
      box.querySelector('[data-mask]').hidden=!permite;
      const base=attrs?attrs(a):Math.max(1,valor('base')), taxaForma=taxa(id,nomes[a],+get('grau').value);
      const taxas=[taxaForma,permite?+get('mask').value:0,valor('extra')];
      const pts=taxas.map(p=>Math.floor(base*p/100));
      const total=base+pts.reduce((s,n)=>s+n,0)+valor('fixo'), final=Math.min(450,total);
      const detalhe=taxas.map((p,i)=>p?' + '+pts[i]+' ('+p+'%)':'').join('')+(valor('fixo')?' + '+valor('fixo'):'');
      const aviso=!taxaForma?'Esta forma não amplia esse atributo. ':id==='shikai'?'Só com a Zanpakutō liberada. ':id==='shunko'?'Só em Hakuda ou Hohō com Shunkō. ':'';
      const m=window.SHModificador(final);
      box.querySelector('output').textContent=aviso+base+detalhe+' = '+total+' · Efetivo '+final+' · Mod. '+(m>=0?'+':'')+m+' · '+(total>450?(total-450)+' pontos excedentes':total===450?'Teto atingido':(450-final)+' pontos até o teto');
    }
    box.oninput=box.onchange=atualizar;box.atualizar=atualizar;atualizar();
  }
  if(document.getElementById('simRegras')) montar(document.getElementById('simRegras'));
  return {montar,taxa,identificar};
})();
