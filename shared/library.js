(async()=>{await HSCloud.ready;
 const $=id=>document.getElementById(id),q=$('libraryQuery'),cat=$('category14'),rar=$('rarity14'),view=$('view14'),modal=$('detail14'),list=$('libraryResults'),more=$('more14'),status=$('libraryStatus');
 const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),params=new URLSearchParams(location.search);
 const names={heartsoul:'HeartSoul',shinigamis:'Shinigamis & Hollows',murim:'Murim'};
 const wanted=params.get('system');
 const system=Object.hasOwn(names,wanted)?wanted:params.get('item')?'shinigamis':null;
 if(!system){
   // A link from the old search keeps its query until the reader chooses a book.
   if(params.get('q')){
     $('shelfHelp').textContent='Escolha onde pesquisar “'+params.get('q').slice(0,200)+'”.';
     for(const a of document.querySelectorAll('.book-find')){
       const target=new URL(a.href);target.searchParams.set('q',params.get('q').slice(0,200));a.href=target;
     }
   }
   return;
 }
 const title=names[system];
 $('shelf').hidden=true;
 $('bookSearch').hidden=false;
 $('bookTitle').textContent=title;
 document.title=title+' · Pesquisa no compêndio';
 $('openBook').href=document.querySelector('[data-book="'+system+'"] .book-open').href;
 q.placeholder={heartsoul:'Atributos, traços, estamina…',shinigamis:'Shikai, Shakkahō, Reiatsu…',murim:'Destinos, cultivo, jade…'}[system];
 let items=[],limit=24,stars=[],historyList=[];
 const prefix='books15-'+system+'-';
 function saved(k,ids){
   try{
     const raw=HSCloud.getItem(prefix+k)??HSCloud.getItem('books14-'+k)??'[]';
     const parsed=JSON.parse(raw);
     return Array.isArray(parsed)?parsed.filter(id=>ids.has(id)):[];
   }catch{return []}
 }
 function save(k,v){try{HSCloud.setItem(prefix+k,JSON.stringify(v))}catch{}}
 function recent(x){historyList=[x.id,...historyList.filter(i=>i!==x.id)].slice(0,30);save('history',historyList)}
 function element(tag,t,cls){const el=document.createElement(tag);el.textContent=t;if(cls)el.className=cls;return el}
 function label(x){return [names[x.system],x.category,x.n?'Nº '+x.n:x.rarity].filter(Boolean).join(' · ')}
 function star(x){
 const button=element('button','');button.innerHTML=HSIcon('star');button.setAttribute('aria-label','Favoritar '+x.title);button.setAttribute('aria-pressed',stars.includes(x.id));
 button.onclick=()=>{stars=stars.includes(x.id)?stars.filter(id=>id!==x.id):[x.id,...stars];save('stars',stars);render()};
 return button;
 }
 function detail(x){
 recent(x);modal.replaceChildren();
 const close=element('button','Fechar');close.onclick=()=>modal.close();
 const head=element('div','','split14');head.append(element('small',label(x)),close);
 const body=element('p',x.text);body.style.whiteSpace='pre-line';
 const add=element('a','Adicionar à ficha','action14 strong14');add.href='minhas-fichas.html?add='+x.id;
 modal.append(head,element('h2',x.title),element('p',x.info,'notice14'),body,add);
 modal.showModal();modal.scrollTop=0;
 const u=new URL(location.href);u.searchParams.set('item',x.id);history.replaceState(null,'',u);
 }
 modal.onclose=()=>{const u=new URL(location.href);u.searchParams.delete('item');history.replaceState(null,'',u);if(view.value==='history')render()};
 function render(){
 const query=norm(q.value.trim()),terms=query.split(/\s+/).filter(Boolean);
 const results=items.filter(x=>x.system===system&&(!cat.value||x.category===cat.value)&&(!rar.value||rar.value===x.rarity)&&(!view.value||(view.value==='stars'?stars:historyList).includes(x.id))&&terms.every(t=>x.hay.includes(t)));
 function score(x){return x.name===query?0:x.name.startsWith(query)?1:x.name.includes(query)?2:x.key&&terms.includes(''+x.n)?3:4}
 if(view.value==='history')results.sort((a,b)=>historyList.indexOf(a.id)-historyList.indexOf(b.id));
 else if(query)results.sort((a,b)=>score(a)-score(b));
 list.replaceChildren();
 for(const x of results.slice(0,limit)){
 const li=element('li','','box14'),head=element('div','','split14'),a=element('a',x.key?(['tr','an'].includes(x.key)?'Ver detalhes →':'Ver técnica →'):'Abrir no livro →','action14');
 li.dataset.book=system;head.append(element('small',label(x)),star(x));a.href=x.url;
 a.onclick=e=>{recent(x);if(x.key&&!e.ctrlKey&&!e.metaKey){e.preventDefault();detail(x)}};
 const title=element('h3',x.title);title.style.marginTop='10px';li.append(head,title);
 if(x.info)li.append(element('small',x.info));
 li.append(element('p',(x.excerpt.startsWith(x.title+' ')?x.excerpt.slice(x.title.length+1):x.excerpt).replace(/\*\*|__|`|(^| )## /g,'$1').replace(/\s+\S*$/,m=>x.key&&x.text.length>x.excerpt.length?'…':m)),a);list.append(li);
 }
 status.textContent=results.length+' resultado'+(results.length===1?'':'s');more.hidden=results.length<=limit;$('libraryEmpty').hidden=!!results.length;
 $('libraryEmpty').textContent=view.value==='stars'&&!stars.length?'Você ainda não marcou favoritos neste livro.':view.value==='history'&&!historyList.length?'Você ainda não abriu resultados neste livro.':'Nenhum resultado neste livro. Tente outra palavra ou ajuste os filtros.';
 }
 function change(){limit=24;const u=new URL(location.href);u.search='';for(const [k,v] of Object.entries({q:q.value,system,cat:cat.value,rar:rar.value,view:view.value}))if(v)u.searchParams.set(k,v);history.replaceState(null,'',u);render()}
 q.value=params.get('q')||'';q.oninput=change;cat.onchange=rar.onchange=view.onchange=change;
 $('libraryForm').onsubmit=e=>{e.preventDefault();change()};
 more.onclick=()=>{limit+=24;render()};
 fetch('shared/library-'+system+'.json'+(system==='heartsoul'?'?v=95':'')).then(r=>{if(!r.ok)throw Error('index');return r.json()}).then(rows=>{
 if(!rows.length||rows.some(row=>row.system!==system))throw Error('book');
 const ids=new Set(rows.map(x=>x.id));
 stars=saved('stars',ids);historyList=saved('history',ids);

 items=rows.map(x=>({...x,name:norm(x.title),hay:norm([x.title,x.category,x.n,x.info,x.rarity,x.text].join(' '))}));
 for(const [el,k] of [[cat,'category'],[rar,'rarity']])for(const v of [...new Set(items.map(x=>x[k]).filter(Boolean))].sort())el.add(new Option(v,v));
 cat.hidden=cat.options.length<=2;rar.hidden=rar.options.length<=1;
 cat.value=params.get('cat')||'';rar.value=params.get('rar')||'';view.value=params.get('view')||'';render();
 const item=items.find(x=>x.id===params.get('item'));if(item?.key)detail(item);
 }).catch(()=>status.textContent='Não foi possível carregar a pesquisa. Recarregue a página.');
})();
