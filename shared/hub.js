(()=>{
'use strict';
const base=new URL('../',document.currentScript.src),url=p=>new URL(p,base).href;
const page=location.pathname.slice(base.pathname.length)||'index.html';
const nav=document.createElement('header');nav.className='hub-header';
const paths={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 card:'M5 3h14v18H5z M9 16q3-4 6 0 M14 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15m6-12v15',
 dice:'M12 2 22 8v9l-10 5-10-5V8z M2 8l10 5 10-5 M12 13v9 M12 7v.5',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 1 1 16 0',
 logo:'M12 1 21 12 12 23 3 12Z M12 6l4 6-4 6-4-6Z M1 12h6m10 0h6',
 menu:'M3 6h18M3 12h18M3 18h18', star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 sword:'M3 3l5 1 11 13-2 2L4 8zM13 20l7-7m-2 5 4 4M3 21l6-6m6-6 6-6',
 moon:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z', arrow:'M5 12h14m-6-6 6 6-6 6'
};
const icon=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
window.HSIcon=icon;
// As capas são preferências de apresentação por conta e por dispositivo.
window.HSCover=(target,uid,id,editable=false)=>{
 if(!target)return;
 const key=JSON.stringify(['cover14',uid,id]);
 const choices=[['Sem capa',''],['Lua cheia','shinigamis-hollows/banner.webp'],['Fortaleza','shinigamis-hollows/bg.webp'],['Arcanjo','assets/races/raca-nephilim-angelical.webp'],['Dragão','assets/races/raca-draconato-crom-tico.webp'],['Floresta','assets/races/raca-elfo.webp'],['Espírito','assets/races/raca-soulbeast.webp']];
 let current=0;try{current=Number(localStorage.getItem(key))||0}catch{}
 function apply(){
 target.querySelector(':scope > .cover14')?.remove();
 if(!choices[current]?.[1])return;
 const img=document.createElement('img');img.src=url(choices[current][1]);img.className='cover14';img.alt='';target.prepend(img);
 }
 apply();
 if(!editable||target.querySelector(':scope > .coverPicker14'))return;
 const picker=document.createElement('details');picker.className='coverPicker14';
 const title=document.createElement('summary');title.textContent='Personalizar capa';picker.append(title);
 const select=document.createElement('select');select.setAttribute('aria-label','Capa neste navegador');
 choices.forEach(([label],i)=>select.add(new Option(label,i)));select.value=current;
 select.onchange=()=>{current=Number(select.value);apply();try{localStorage.setItem(key,current)}catch{title.textContent='Não foi possível guardar a capa'}};
 picker.append(select);target.append(picker);
};

const links=[['index.html','Início','home'],['minhas-fichas.html','Fichas','card'],['mesa.html','Mesas','map'],['biblioteca.html','Compêndio','book'],['ferramentas.html','Ferramentas','dice'],['perfil.html','Perfil','person']];
function link([p,t,k,th]){
 const active=p===page||p==='minhas-fichas.html'&&/ficha-|combate/.test(page)||p==='biblioteca.html'&&/livro|shinigamis|murim/.test(page);
 return '<a href="'+url(p)+'"'+(th?' data-open-theme':'')+(active?' aria-current="page"':'')+'>'+icon(k)+t+'</a>'
}
nav.innerHTML='<a class="hub-brand" href="'+url('index.html')+'"><span class="hub-symbol">'+icon('logo')+'</span>HEARTSOUL</a><nav class="hs-nav" aria-label="Principal">'+links.map(link).join('')+'</nav><button type="button" id="hsTheme" data-open-theme aria-label="Personalizar tema" title="Personalizar tema">'+icon('moon')+'</button><button type="button" id="hsMore" aria-controls="hsLinks" aria-expanded="false">'+icon('menu')+' Menu</button><nav id="hsLinks" aria-label="Outros atalhos" hidden>'+links.concat([['master.html','Painel do mestre','sword'],['index.html#tema','Personalizar tema','moon',1],['patch-notes.html','Novidades','star'],['login.html','Entrar','person']]).map(link).join('')+'</nav>';
document.body.prepend(nav);
const btn=nav.querySelector('#hsMore'),menu=nav.querySelector('#hsLinks');
const reading={'livro-de-regras.html':'heartsoul','shinigamis-hollows/index.html':'shinigamis','murim/index.html':'murim'}[page];
if(reading){
 const shelf=nav.querySelector('.hs-nav a[href="'+url('biblioteca.html')+'"]');
 shelf.title='Trocar compêndio';
 menu.insertAdjacentHTML('beforeend',link(['biblioteca.html?system='+reading,'Pesquisar neste livro','book']));
 menu.querySelector('a[href="'+url('biblioteca.html')+'"]').classList.add('book-return');
 menu.querySelector('.book-return').innerHTML=icon('arrow')+'Trocar compêndio';
}
function toggle(on){menu.hidden=!on;btn.setAttribute('aria-expanded',String(on))}
btn.onclick=()=>toggle(menu.hidden);
document.addEventListener('click',e=>{if(!btn.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);btn.focus()}});
const measure=()=>document.documentElement.style.setProperty('--hub-height',nav.offsetHeight+'px');
measure();new ResizeObserver(measure).observe(nav);
if(page.includes('murim/')){
 addEventListener('hashchange',()=>document.querySelector('.tab[data-t="'+({'#sistema':'sis','#materiais':'mat'}[location.hash]||'dest')+'"]')?.click());
 addEventListener('load',()=>{const q=new URLSearchParams(location.search).get('buscar');if(!q)return;
 const input=document.getElementById(location.hash==='#materiais'?'mq':'q');input.value=q;input.dispatchEvent(new Event('input',{bubbles:true}));input.scrollIntoView()});
}
})();
