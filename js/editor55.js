window.Editor55=(()=>{
 const H=HS55,E=H.esc;
 const opt=(arr,v)=>arr.map(x=>`<option ${x===v?'selected':''}>${E(x)}</option>`).join('');
 const input=(g,k,label,kind='number',fallback=0)=>`<label>${label}<input data-g="${k}" type="${kind}" ${kind==='number'?'min="0" step="1"':'maxlength="500"'} value="${E(g[k]??(kind==='number'?fallback:''))}"></label>`;
 const area=(g,k,label)=>`<label>${label}<textarea data-g="${k}" maxlength="2500" rows="2">${E(g[k])}</textarea></label>`;
 const select=(g,k,l,options)=>`<label>${l}<select data-g="${k}">${opt(options,g[k])}</select></label>`;
 function init(){
   if(state.dcActive)return;
   const r=state.resources,box=document.getElementById('pack55');
   if(!r||!box)return;
   const book=r.catalog55??=[];
   box.innerHTML=`<div class="e49grid"><label>Porte<select id="size55">${['Minúsculo','Diminuto','Pequeno','Médio','Grande','Enorme','Gigantesco','Colossal','Titânico'].map((x,i)=>'<option value="'+[.25,.5,.75,1,1.5,2.5,5,10,0][i]+'">'+x+'</option>').join('')}</select></label>
   <label>Fator de porte<input type="number" min=".01" step=".01" id="scale55" value="${H.n(r.size55)||1}"></label>
   <label>Fator extra de carga<input type="number" min=".01" step=".01" id="factor55" value="${H.n(r.factor55)||1}"></label></div>
   <small>Use 1 para manter a carga. Mochilas e traços reconhecidos já entram na conta. Revise os pesos antigos em kg.</small>
   <details><summary>Orçamento de fabricação</summary>
   <small>Digite em Pratas. O resultado é uma referência para a negociação.</small><div class="e49grid">
   ${input({},'raw','Materiais')}${input({},'labor','Mão de obra')}${input({},'special','Propriedades extras')}</div><output id="price55">0 Pratas</output></details>
   <details><summary>Caderno de materiais e receitas</summary>
   <p>Registre só o que descobriu. Nenhuma descoberta exige grau ou PP.</p><div id="book55"></div>
   <button type="button" id="add55">+ Material ou receita</button></details>`;
   const by=id=>document.getElementById(id);
   const money=['raw','labor','special'].map(k=>box.querySelector('[data-g="'+k+'"]'));
   money.forEach(el=>el.oninput=()=>{const v=money.reduce((s,x)=>s+Math.floor(H.n(x.value)),0);
     by('price55').textContent=v+' Pratas · '+Math.floor(v/100)+' Platina(s), '+Math.floor(v%100/10)+' Ouro(s) e '+v%10+' Prata(s)'});
   by('size55').value=[.25,.5,.75,1,1.5,2.5,5,10].includes(+by('scale55').value)?by('scale55').value:0;
   by('size55').onchange=e=>{if(+e.target.value)by('scale55').value=e.target.value;else by('scale55').focus();update()};
   function update(){r.size55=+by('scale55').value||1;r.factor55=+by('factor55').value||1;renderInventoryWeightSummary()}
   by('scale55').oninput=by('factor55').oninput=update;
   function draw(){
     by('book55').innerHTML=book.map((g,i)=>`<article class="e49card">${input(g,'name','Material ou receita','text')}${input(g,'origin','Origem e raridade','text')}${area(g,'props','Propriedades, resistências e aplicações')}${area(g,'recipe','Componentes, proporções e tratamento')}${area(g,'history','Experimentos e descobertas')}<button type="button" data-remove="${i}">Excluir registro</button></article>`).join('');
     [...by('book55').children].forEach((el,i)=>{
       el.oninput=e=>book[i][e.target.dataset.g]=e.target.value;
       el.querySelector('[data-g=name]').onchange=()=>spells();el.querySelector('button').onclick=async ()=>{if(await HSMenu84.ask('Excluir este registro?')){book.splice(i,1);draw()}};
     });
   }
   by('add55').onclick=()=>{book.push({});draw();by('book55').lastChild.querySelector('input').focus()};draw();
 }
 function recalc(){
   const r=state.resources,items=state.inventoryItems;
   r.armor=H.sync(items,H.parts(items,r.gearVersion55?{}:r.armor));
   r.gearVersion55=1;
 }
 function bind(box,items){
   if(state.dcActive)return;
   recalc();init();
   box.querySelectorAll('[data-gear55]').forEach(node=>{
     const i=+node.dataset.gear55,it=items[i],g=it.gear55??={};
     it.quality50=H.quality(it.quality50);
     const list=g.enchants??=[];
     const card=node.closest('.inv-item-acc-body');
     function paint(){
       const shield=it.armor&&g.shield;
       const old=card.querySelector('.inv-armor-parts-grid');
       if(old)old.style.display=shield?'none':'';
       
       node.innerHTML=`<summary>Equipamento · qualidade, proteção e CE</summary>
       <div class="e49grid">
       <label>Qualidade<select data-quality>${opt(['',...H.qualities],it.quality50)}</select></label>
       ${select(g,'rarity','Raridade',['','Comum','Incomum','Rara','Épica','Lendária','Mítica','Única','Transcendente'])}
       ${input(g,'material','Material','text')}${input(g,'price','Preço e moeda','text')}
       ${it.armor?select(g,'shield','Escudo · vazio para armadura',['',...H.types])+(!shield?select(g,'category','Categoria',['',...H.categories]):'')+input(g,'str','Força exigida')+input(g,'con','Constituição exigida')+input(g,'bonus','Bônus defensivo')+input(g,'general','Bônus geral') :''}
       ${shield||(!it.armor&&!it.consumable&&!it.backpack)?input(g,'max',shield?'HP Armor básico':'DUR básica')+input(g,'cur',shield?'HP Armor atual':'DUR atual','number',g.max||0):''}
       ${input(g,'ce','CE máxima')}</div>
       <small data-suggest></small><small>Use uma linha por peça. Para escudos, marque Armadura e Equipada e selecione o tipo de escudo acima.</small>
       <h4>Encantamentos</h4><small>Use os valores básicos da peça. Nos registros antigos, retire o bônus manual antes de ativar o cálculo. A automação usa os valores do catálogo. Para efeitos personalizados, mantenha o modo manual.</small><div data-spells></div><output></output>
       <label>Encantamento<select data-pick><option value="">Personalizado</option>${opt(H.enchants.map(x=>x[0]),'')}</select></label>
       <button type="button" data-add>+ Incluir encantamento</button>
       <details><summary>Vínculo, maldição e evolução</summary>${area(g,'binding','Portadores, compatibilidade e transferência')}${area(g,'curse','Maldição, gatilhos e consequências')}${area(g,'evolution','Artefato, estágio e condições de evolução')}</details>`;
       function suggest(){
         const idx=H.qualities.indexOf(it.quality50);
         node.querySelector('[data-suggest]').textContent=idx<0?'Escolha uma qualidade para ver as referências.':'Referência · '+(it.armor?'':'Dano '+H.ranges[idx]+' · ')+'CE '+[0,1,2,3,4,5,6,7,8,'10+'][idx]+' · Reparo CD '+[5,10,12,15,18,20,25,30,35,40][idx];
         const used=H.ce(g);node.querySelector('output').textContent='CE ocupada '+used+' / '+H.n(g.ce)+(used>H.n(g.ce)?' · Excede a capacidade. Revise com o mestre.':'');
       }
       function refresh(){
         recalc();renderArmorParts();suggest();
         const cur=node.querySelector('[data-g=cur]');if(cur)cur.value=g.cur??'';
       }
       function spells(){
         const root=node.querySelector('[data-spells]');
         root.innerHTML=list.map(x=>`<article class="e49card">${input(x,'name','Nome','text')}${input(x,'cost','CE ocupada')}${area(x,'effect','Efeito, custo e condições')}
         ${x.name==='Autorreparação'?input(x,'restore','Pontos por ativação')+input(x,'price','Energia por ativação'):''}
         ${x.name==='Reservatório'?'<small>Depósito e retirada no modo de combate. Limite de 20.</small>':''}
         ${H.automatic.includes(x.name)?`<label><input type="checkbox" data-auto ${x.auto?'checked':''}> Aplicar valor do catálogo</label>`:'<small>Controle manual</small>'}
         ${['Eficiência Energética','Caçador','Canalização Elemental','Resistência Elemental','Amplificação'].includes(x.name)?input(x,'target',x.name==='Eficiência Energética'?'Nome exato da habilidade':x.name==='Caçador'?'Categoria de criatura':x.name==='Amplificação'?'Aplicação':'Elemento','text'):''}<button type="button">Remover</button></article>`).join('');
         [...root.children].forEach((el,j)=>{
           el.oninput=e=>{e.stopPropagation();const t=e.target;
           if(t.hasAttribute('data-auto'))list[j].auto=t.checked;
           else if(t.dataset.g){
             list[j][t.dataset.g]=t.type==='number'?Math.floor(H.n(t.value)):t.value;
             if(['name','effect'].includes(t.dataset.g)){list[j].auto=false;const a=el.querySelector('[data-auto]');if(a)a.checked=false}
           }
           refresh()};
           el.querySelector('[data-g=name]').onchange=()=>spells();el.querySelector('button').onclick=()=>{list.splice(j,1);spells();refresh()};
         });suggest();
       }
       node.querySelector('[data-add]').onclick=()=>{
         const name=node.querySelector('[data-pick]').value;list.push({name,auto:H.automatic.includes(name),cost:1,effect:H.enchants.find(x=>x[0]===name)?.[1]||''});spells();refresh();
       };
       node.oninput=e=>{
         const t=e.target,k=t.dataset.g;
         if(t.hasAttribute('data-quality')){it.quality50=t.value;suggest();return}
         if(!k)return;
         const extra=H.n(g.extra551?.[g.shield?'shield':'weapon']);
         const full=g.cur==null||g.cur===H.n(g.max)+extra;
         g[k]=t.type==='number'?Math.floor(H.n(t.value)):t.value;
         if(k==='max'&&full)g.cur=g.max+extra;
         if(k==='category'){const j=H.categories.indexOf(g.category);g.str=[0,10,20,35,50,0][j]||0;g.con=[0,5,10,20,30,0][j]||0}
         if(k==='shield'){g.bonus=1+H.types.indexOf(g.shield)}
         recalc();renderArmorParts();suggest();
         if(k==='max')node.querySelector('[data-g=cur]').value=g.cur;
         if(k==='cur'&&+t.value>H.n(g.max)+extra)t.value=g.cur=H.n(g.max)+extra;
         if(['shield','category'].includes(k)){paint();node.open=true}
       };spells();suggest();
     }
     paint();
   });
 }
 function repair(box){
   const all=H.parts(state.inventoryItems);
   box.innerHTML=all.length?all.map((x,i)=>`<div class="e49card"><strong>${E(state.inventoryItems[x.i].name||'Peça')} · ${H.regions[x.key]||(x.kind==='shield'?'Escudo':'Arma')}</strong>
   <p>${x.kind==='weapon'?'DUR':'HP Armor'} ${x.cur} / ${x.max} ${!x.cur?'· Quebra funcional':''}</p>
   <progress style="width:100%" max="${x.max}" value="${x.cur}"></progress>
   <details><summary>Calcular reparo</summary><div class="e49grid">
   <label>Método<select data-method><option value="0.25">Improvisado</option><option value="0.75">Convencional</option><option value="1">Especializado ou especial</option></select></label>
   <label>Pontos disponíveis<input data-available type="number" min="0" value="${x.max-x.cur}"></label>
   <label>CD<input data-dc type="number" min="1" value="${[5,10,12,15,18,20,25,30,35,40][H.qualities.indexOf(H.quality(state.inventoryItems[x.i].quality50))]||15}"></label>
   <label>Resultado total<input data-total type="number" placeholder="Dado + bônus"></label></div>
   <small>Confirme com o mestre a viabilidade e a condição da peça. Informe no botão abaixo o novo valor aprovado.</small>
   <output></output></details>
   <button type="button" class="btn secondary small" data-fix="${i}">Registrar desgaste ou reparo</button></div>`).join(''):'<p>Nenhuma peça com proteção ou DUR registrada.</p>';
   box.querySelectorAll('[data-fix]').forEach((btn,i)=>{
     const panel=btn.parentElement.querySelector('details'),x=all[i],field=k=>panel.querySelector('[data-'+k+']');
     panel.oninput=()=>{
       const value=field('total').value,delta=Number(value)-Number(field('dc').value);
       const points=Math.min(x.max-x.cur,Math.floor(H.n(field('available').value)),Math.ceil(x.max*Number(field('method').value)));
       panel.querySelector('output').textContent=value===''?'':delta>=0?'Sucesso · até '+(x.cur+points)+' / '+x.max+' (+'+points+')':delta>=-2?'Parcial · negocie a recuperação ou o custo adicional.':'Falha · avalie o risco com o mestre.';
     };
   });
   box.querySelectorAll('button').forEach(b=>b.onclick=async ()=>{
     const x=all[+b.dataset.fix],v=await HSMenu84.input('Valor atual após desgaste ou reparo aprovado pelo mestre · máximo '+x.max,x.cur);
     if(v==null||!v.trim())return;
     if(!Number.isInteger(+v)||+v<0||+v>x.max)return HSMenu84.notice('Valor fora dos limites.');
     x.cur=+v;H.sync(state.inventoryItems,all);renderInventoryUI();renderArmorParts();
   });
 }
 return {init,bind,recalc,repair};
})();
