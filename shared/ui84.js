// Controles compartilhados. Os valores continuam nos campos originais do formulário.
window.HSMenu84=(()=>{
 'use strict';
 const make=(tag,text,cls)=>{
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=String(text);
  if(cls)node.className=cls;
  return node
 };
 function button(text,fn,cls){
  const b=make('button',text,cls);b.type='button';b.onclick=fn;return b
 }
 let serial=0,active=false;
 const queue=[];
 function open(build){
  return new Promise(resolve=>{queue.push({build,resolve});pump()})
 }
 function pump(){
  if(active||!queue.length)return;
  active=true;
  const {build,resolve}=queue.shift(),old=document.activeElement;
  const d=make('dialog',undefined,'hs84'),head=make('div',undefined,'hs84top'),title=make('h2'),body=make('div',undefined,'hs84body'),foot=make('div',undefined,'hs84foot');
  title.id='hs84title'+(++serial);d.setAttribute('aria-labelledby',title.id);
  let ended=false,initial;
  function done(value=null){
   if(ended)return;
   ended=true;
   if(d.open&&d.close)d.close();
   d.remove();
   if(old?.isConnected&&!old.disabled&&old!==document.body)old.focus({preventScroll:true});
   active=false;resolve(value);queueMicrotask(pump)
  }
  const close=button('×',()=>done(),'hs84close');close.setAttribute('aria-label','Fechar');
  head.append(make('small','HEARTSOUL'),close,title);d.append(head,body,foot);
  d.addEventListener('cancel',e=>{e.preventDefault();done()});
  d.addEventListener('close',()=>done());
  d.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();done()}
  });
  d.addEventListener('click',e=>{e.stopPropagation();if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)done()}});
  try{
   initial=build({d,title,body,foot,done,head});
   document.body.append(d);
   if(d.showModal)d.showModal();else d.setAttribute('open','');
   initial?.focus({preventScroll:true});
   if(initial?.tagName==='INPUT'&&initial.value&&!d.classList.contains('hs84picker'))initial.select()
  }catch(err){console.error(err);done()}
 }
 function message(text,kind='notice',value='',secret=false){
  const destructive=kind==='ask'&&/^(excluir|apagar|remover|limpar|descartar|resetar)|descartá-las|perder o bônus/i.test(text);
  return open(({d,title,body,foot,done})=>{
   title.textContent=kind==='notice'?'Aviso':kind==='input'?(secret?'Confirmar identidade':'Informar valor'):destructive?'Confirmar remoção':'Confirmar ação';
   const description=make('p',text);description.id='hs84desc'+serial;body.append(description);
   d.setAttribute('aria-describedby',description.id);
   if(kind==='notice'){
    const ok=button('Entendi',()=>done(),'hs84primary');foot.append(ok);return ok
   }
   const cancel=button(/^Recuperar o rascunho/i.test(text)?'Abrir original':'Cancelar',()=>done());
   let input;
   const accept=()=>{const v=input?input.value:true;if(input)input.value='';done(v)};
   if(kind==='input'){
    input=make('input');input.type=secret?'password':'text';input.autocomplete=secret?'current-password':'off';
    input.value=String(value??'');input.setAttribute('aria-labelledby',description.id);
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();accept()}};
    body.append(input)
   }
   const action=kind==='input'?'Confirmar':/^Recuperar o rascunho/i.test(text)?'Recuperar':destructive?(/^excluir/i.test(text)?'Excluir':/^apagar/i.test(text)?'Apagar':/descart/i.test(text)?'Descartar':'Confirmar'):'Confirmar';
   const ok=button(action,accept,destructive?'hs84danger':'hs84primary');
   foot.append(cancel,ok);return input||cancel
  })
 }
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function label(el){
  const l=el.labels?.[0]?.cloneNode(true);l?.querySelectorAll('select,option,datalist,textarea,input,button').forEach(n=>n.remove());
  return el.getAttribute('aria-label')||l?.textContent.trim().slice(0,90)||el.placeholder||'Escolha uma opção'
 }
 function change(el){
  for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}))
 }
 async function choose(el,seed=''){
  if(active||el.matches(':disabled'))return;
  const select=el.tagName==='SELECT',source=select?el:document.getElementById(el.dataset.list84);
  if(!source)return;
  const options=Array.from(source.options).filter(o=>!o.hidden&&!o.closest('optgroup[hidden]'));
  const result=await open(({d,title,body,foot,head,done})=>{
   title.textContent=label(el);d.classList.add('hs84picker');
   const search=make('input');search.type='text';search.autocomplete='off';search.placeholder='Pesquisar…';search.setAttribute('aria-label','Pesquisar opções');search.value=seed;
   const filter=options.length>7||!!seed;
   if(filter)head.append(search);
   if(!select)foot.append(button('Digitar livremente',()=>done('free')));
   const cancel=button('Cancelar',()=>done());foot.append(cancel);
   let current;
   const first=()=>body.querySelector('button:not(:disabled)');
   function draw(){
    current=null;const fragment=document.createDocumentFragment(),q=normalize(search.value.trim());
    let count=0,lastGroup;
    for(const option of options){
     const group=option.closest('optgroup'),name=select?(option.label||option.value||'Sem seleção'):option.value;
     if(!normalize((group?.label||'')+' '+name).includes(q))continue;
     if(group&&lastGroup!==group)fragment.append(make('small',group.label));
     lastGroup=group;
     const b=button(name,()=>done(option),'hs84option');
     b.disabled=option.disabled||!!group?.disabled;
     const selected=select?option.selected:option.value===el.value;
     b.setAttribute('aria-pressed',String(selected));
     if(selected&&!b.disabled)current=b;
     fragment.append(b);count++
    }
    if(!count)fragment.append(make('p','Nenhuma opção encontrada.'));
    body.replaceChildren(fragment);body.scrollTop=0;
    if(!q&&current)body.scrollTop=Math.max(0,current.offsetTop-body.offsetTop-body.clientHeight/2)
   }
   search.oninput=draw;draw();
   d.addEventListener('keydown',e=>{
    const items=Array.from(body.querySelectorAll('button:not(:disabled)'));
    if(e.target===search&&e.key==='Enter'&&!e.isComposing){e.preventDefault();first()?.click();return}
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    if(e.target===search&&['Home','End'].includes(e.key))return;
    e.preventDefault();
    const index=items.indexOf(e.target);
    const next=e.key==='Home'?0:e.key==='End'?items.length-1:e.key==='ArrowDown'?index+1:index-1;
    if(next<0&&filter)search.focus();else items[Math.max(0,Math.min(items.length-1,next))]?.focus()
   });
   requestAnimationFrame(()=>{if(!search.value&&current?.isConnected)current.scrollIntoView?.({block:'nearest'})});
   return filter?search:current||first()||cancel
  });
  if(result==='free'){el.focus();return}
  if(!result||!el.isConnected||!source.contains(result)||el.matches(':disabled')||result.disabled||result.closest('optgroup:disabled'))return;
  if(select){
   if(result.selected)return;
   el.selectedIndex=result.index
  }else el.value=result.value;
  change(el)
 }
 async function paint(el){
  const color=await open(({title,body,foot,done})=>{
   title.textContent='Cor do personagem';
   const row=make('div',undefined,'hs84colors'),preview=make('div',undefined,'hs84preview'),code=make('input');
   code.value=el.value;code.maxLength=7;code.setAttribute('aria-label','Código hexadecimal');
   const accept=button('Aplicar',()=>done(code.value),'hs84primary');
   function update(){accept.disabled=!/^#[0-9a-f]{6}$/i.test(code.value);if(!accept.disabled)preview.style.backgroundColor=code.value}
   for(const hex of ['#a78bfa','#ec4899','#ef4444','#fb923c','#facc15','#8f7a4c','#22c55e','#14b8a6','#38bdf8','#2563eb','#f8fafc','#18181b']){
    const b=button('',()=>{code.value=hex;update()});b.setAttribute('aria-label',hex);b.style.background=hex;row.append(b)
   }
   code.oninput=update;update();body.append(preview,row,make('small','Código hexadecimal'),code);foot.append(button('Cancelar',()=>done()),accept);return row.firstChild
  });
  if(color&&el.isConnected){el.value=color;change(el)}
 }
 const control=e=>e.target.closest?.('select,input[type=color]');
 function trigger(e,el,seed){
  e.preventDefault();e.stopImmediatePropagation();
  if(active||el.matches(':disabled'))return;
  el.focus({preventScroll:true});
  if(el.type==='color')paint(el);else choose(el,seed)
 }
 // Intercepta a abertura, mantendo o campo, os rótulos e os eventos usados pelo sistema.
 window.addEventListener('pointerdown',e=>{
  const el=control(e);
  if(el&&e.button===0){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 window.addEventListener('mousedown',e=>{if(control(e)&&e.button===0)e.preventDefault()},true);
 window.addEventListener('click',e=>{
  const el=control(e);if(el)return trigger(e,el);
  if(e.target.matches?.('input[data-list84]')&&!e.target.value&&document.getElementById(e.target.dataset.list84)?.options.length)choose(e.target)
 },true);
 window.addEventListener('keydown',e=>{
  const el=control(e);
  if(!el){
   if(e.target.matches?.('input[data-list84]')&&e.key==='ArrowDown'){e.preventDefault();choose(e.target,e.target.value)}
   return
  }
  if(e.ctrlKey||e.metaKey||e.isComposing)return;
  const letter=e.key.length===1&&e.key!==' ';
  if(letter||['Enter',' ','ArrowDown','ArrowUp','F4','Home','End'].includes(e.key))trigger(e,el,letter?e.key:'')
 },true);
 let invalid;
 window.addEventListener('invalid',e=>{
  e.preventDefault();
  const el=e.target;
  if(invalid?.isConnected)return;
  invalid=el;
  queueMicrotask(()=>{
   invalid=null;if(!el.isConnected)return;
   let msg=el.parentElement.querySelector(':scope > .hs84error');
   if(!msg){msg=make('span',undefined,'hs84error');msg.role='alert';el.after(msg)}
   const v=el.validity;
   msg.textContent=v.customError?el.validationMessage:v.valueMissing?'Preencha este campo.':v.rangeUnderflow?'O valor mínimo é '+el.min+'.':v.rangeOverflow?'O valor máximo é '+el.max+'.':v.typeMismatch&&el.type==='email'?'Digite um e-mail válido.':v.badInput?'Digite um número válido.':'Revise o formato deste campo.';
   msg.id='hs84error'+(++serial);el.setAttribute('aria-errormessage',msg.id);
   el.setAttribute('aria-invalid','true');
   const clear=()=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-errormessage');msg.remove()};
   el.addEventListener('input',clear,{once:true});el.focus()
  })
 },true);
 function pick(heading,options){
  return open(({title,body,foot,done})=>{
   title.textContent=heading;
   options.forEach((label,i)=>body.append(button(label,()=>done(i),'hs84option')));
   const cancel=button('Cancelar',()=>done());foot.append(cancel);return body.firstChild||cancel
  })
 }
 function order(heading,names){
  return open(({title,body,foot,done})=>{
   title.textContent=heading;
   const ids=names.map((_,i)=>i);
   function draw(focus,dir){
    body.replaceChildren();
    for(const [i,id] of ids.entries()){
     const line=make('div',undefined,'hs84order');
     line.append(make('span',(i+1)+'. '+names[id]));
     for(const step of [-1,1]){
      const b=button(step===-1?'↑':'↓',()=>{
       [ids[i],ids[i+step]]=[ids[i+step],ids[i]];draw(id,step)
      });
      b.setAttribute('aria-label',(step===-1?'Subir ':'Descer ')+names[id]);
      b.disabled=i+step<0||i+step>=ids.length;
      line.append(b)
     }
     body.append(line);
     if(id===focus){
      const b=dir<0?line.children[1]:line.children[2];
      (b.disabled?line.children[dir<0?2:1]:b).focus()
     }
    }
   }
   draw();foot.append(button('Cancelar',()=>done()),button('Aplicar ordem',()=>done(ids),'hs84primary'));
   return body.querySelector('button:not(:disabled)')
  })
 }
 function advantage(){
  return open(({title,body,foot,done})=>{
   title.textContent='Acumular vantagens';
   const totals=[2,1],out=make('p');
   const update=()=>{
    const n=totals[0]-totals[1];
    out.textContent=n===0?'Rolagem normal · 1d20':(Math.abs(n)+1)+'d20 · usar o '+(n>0?'maior':'menor')
   };
   ['Vantagens','Desvantagens'].forEach((name,i)=>{
    const line=make('div',undefined,'hs84order'),v=make('input');
    v.type='number';v.min=0;v.value=totals[i];v.setAttribute('aria-label',name);
    function set(n){totals[i]=Number.isSafeInteger(n)?Math.max(0,n):0;v.value=totals[i];update()}
    v.oninput=()=>{if(v.value!=='')set(+v.value);else{totals[i]=0;update()}};
    v.onblur=()=>set(+v.value);
    const minus=button('−',()=>set(totals[i]-1)),plus=button('+',()=>set(totals[i]+1));
    minus.setAttribute('aria-label','Diminuir '+name);plus.setAttribute('aria-label','Aumentar '+name);
    line.append(make('span',name),minus,v,plus);body.append(line)
   });
   update();out.role='status';body.append(out);
   const accept=button('Usar rolagem',()=>done(totals[0]-totals[1]),'hs84primary');
   foot.append(button('Cancelar',()=>done()),accept);return accept
  })
 }
 // A mesa trata portas e paredes primeiro. Texto, imagens e links mantêm as ações do dispositivo.
 document.addEventListener('contextmenu',async e=>{
  if(e.defaultPrevented||e.shiftKey||e.target.closest('input,textarea,[contenteditable],a,img,video,dialog')||window.getSelection()?.toString())return;
  const field=control(e);
  if(field)return trigger(e,field);
  const links=Array.from(document.querySelectorAll('.hub-header .hs-nav a'));
  if(!links.length||active)return;
  e.preventDefault();
  const index=await pick('Atalhos do site',links.map(a=>a.textContent.trim()));
  if(index!==null)links[index]?.click()
 });
 // Links internos aguardam a gravação. Fechar a aba diretamente ainda exige a proteção do navegador.
 const guards=[];
 let navigating=false;
 function beforeLeave(pending,flush){guards.push({pending,flush})}
 window.addEventListener('click',async e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest?.('a[href]');
  if(!a||a.hasAttribute('download')||a.hasAttribute('data-open-theme')||(a.target&&a.target!=='_self'))return;
  const next=new URL(a.href,location.href);
  if(next.origin!==location.origin||next.pathname===location.pathname&&next.search===location.search)return;
  if(!guards.some(g=>g.pending()))return;
  e.preventDefault();
  if(navigating)return;
  navigating=true;
  try{
   if(!await HSMenu84.ask('Há alterações pendentes. Aguardar a sincronização e sair desta página?'))return;
   const results=await Promise.race([Promise.all(guards.map(g=>g.flush())),new Promise(resolve=>setTimeout(()=>resolve([false]),8500))]);
   if(results.includes(false)||guards.some(g=>g.pending())){
    HSMenu84.notice('A sincronização ainda não foi concluída. Confira a conexão e tente novamente.');return
   }
   location.assign(next.href)
  }catch{HSMenu84.notice('Não foi possível sincronizar. Suas alterações continuam nesta página.')}
  finally{navigating=false}
 });
 return {beforeLeave,pick,order,advantage,ask:async text=>(await message(text,'ask'))===true,input:(text,value)=>message(text,'input',value),password:text=>message(text,'input','',true),notice:text=>{void message(text)},message,choose}
})();
