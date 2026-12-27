// Shared navigation for the three character panels. All writes stay with their original handlers.
window.Menus72=(()=>{
 const {E}=Book56;
 const icons={
 energy:['M13 2 4 14h7l-1 8 10-13h-8z','M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z','M10 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2','M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z','M5 2h10l4 4v16H5z M9 10h6M9 15h4','M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m4-1v5l3 2','M4 10h16v11H4z M8 10V6a4 4 0 0 1 8 0v4'],
 journey:['M21 8H5a2 2 0 0 1 0-4h13v4M3 6v14h18V8m0 5h-6v3h6','M4 11v10h16V11M2 11l3-8h14l3 8H2M9 21v-6h6v6','M4 20l11-11m-5-5 4-2 8 8-3 3z','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15','M12 2S4 12 4 15a8 8 0 0 0 16 0C20 12 12 2 12 2Z','M3 4q6-2 9 1 3-3 9-1v15q-6-2-9 1-3-3-9-1z M12 5v15','M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z','M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10']
 };
 function guard(d,dirty){
  async function check(e){
   if(e.type==='click'&&!e.target.closest('[data-do=close]'))return;
   if(!dirty())return;
   e.preventDefault();e.stopImmediatePropagation();
   if(await HSMenu84.ask('Há alterações sem salvar. Fechar e descartá-las?')&&d.open)d.close()
  }
  d.addEventListener('cancel',check);d.addEventListener('click',check,true)
 }
 function layout(d,kind,name,active){
  const first=!d.classList.contains('menu72');
  d.classList.add('menu72',kind+'72');
  d.querySelector('header small').textContent=name||'HeartSoul';
  const row=d.querySelector('header>.line56:nth-child(2)');
  if(!row)return;
  const nav=document.createElement('nav');nav.setAttribute('aria-label','Seções de '+d.querySelector('h2').textContent);
  nav.append(...row.children);row.remove();d.querySelector('main').before(nav);
  [...nav.children].forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(active===i));
   b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[kind][i]+'"/></svg><span>'+E(b.textContent)+'</span>'
  });
  if(!first)nav.children[active]?.focus({preventScroll:true});
 }
 const stats=entries=>'<div class="metrics72">'+entries.map(([k,v])=>'<div><span>'+E(k)+'</span><b>'+E(v)+'</b></div>').join('')+'</div>';
 function guide(d){
  const bar=document.createElement('div');bar.className='guide72';
  const items=[...d.querySelectorAll('main>details')];
  bar.innerHTML='<label>Ir para <select><option>Dados da forma</option>'+items.map(t=>'<option>'+E(t.querySelector('summary').textContent)+'</option>').join('')+'</select></label>';
  bar.querySelector('select').onchange=e=>{
   const t=items[e.target.selectedIndex-1];
   if(!t)d.querySelector('main').scrollTop=0;
   else{t.open=true;t.querySelector('summary').focus();t.scrollIntoView({block:'start'})}
  };
  d.querySelector('header').append(bar)
 }
 function shortcuts(box,entries,go){
  const bar=document.createElement('div');bar.className='quick73';
  for(const [key,text] of entries){
   const b=document.createElement('button');b.type='button';b.textContent=text;b.dataset.quick=key;
   b.onclick=()=>go(key);bar.append(b)
  }
  box.querySelector('.line56>button').before(bar)
 }
 function filter(d,items,kind){
  if(items.length<2)return;
  const rows=[...d.querySelectorAll('main>article')];
  if(rows.length!==items.length)return;
  const bar=document.createElement('div');bar.className='find73';
  bar.innerHTML='<input type="search" aria-label="Buscar por nome" placeholder="Buscar por nome…"><select aria-label="Filtrar por estado"><option value="">Todos</option><option value="1">Em uso</option><option value="0">Inativos</option></select><small role="status"></small>';
  const [q,f,out]=bar.children,clean=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const state=(d.search73??={})[kind]??={};
  function update(){
   state.q=q.value;state.f=f.value;
   let n=0;
   items.forEach(([name,on],i)=>{
    const show=clean(name).includes(clean(q.value.trim()))&&(!f.value||Number(f.value)===Number(!!on));
    rows[i].hidden=!show;if(show)n++
   });
   out.textContent=n?n+' de '+items.length:'Nenhum resultado. Altere a busca ou o filtro.'
  }
  q.value=state.q||'';f.value=state.f||'';bar.oninput=update;rows[0].before(bar);update()
 }
 function balance(r,x){
  const e=Forms57.pos(r.vigorCur)-Forms57.pos(x.on?x.upEnergy:x.energy);
  const st=Forms57.pos(r.estaminaCur)-Forms57.pos(x.on?x.upStamina:x.stamina);
  const lack=[e<0&&(-e)+' de energia',st<0&&(-st)+' de estamina'].filter(Boolean);
  return '<div class="preview73'+(lack.length?' bad56':'')+'">'+(lack.length?'Falta '+lack.join(' e ')+(x.on?' para manter.':' para ativar.'):(x.on?'Após uma manutenção':'Após ativar')+' · '+e+' de energia e '+st+' de estamina')+'</div>'
 }
 return {layout,guard,stats,guide,shortcuts,filter,balance}
})();
