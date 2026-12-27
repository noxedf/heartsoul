/* Navegação compartilhada entre o menu lateral e o seletor compacto do celular. */
(function initNav() {
'use strict';
const spiritual=document.documentElement.classList.contains('is-spirit');
if(spiritual&&!document.querySelector('.spirit-editor [data-b=nome]')){window.addEventListener('spirit:ready',initNav,{once:true});return}
const nav=document.getElementById('wizardNav');if(!nav)return;
const links=Array.from(nav.querySelectorAll('a'));
const toggle=document.getElementById('editorSectionsToggle');
const col=nav.closest('.wizard-nav-col');
const prev=document.getElementById('editorPrev'),next=document.getElementById('editorNext');
let active=0,frame=0,last='';
const sections=links.map(a=>({a,sec:document.querySelector(a.getAttribute('href'))}));
function pairs(){return (spiritual?links.map(a=>({a,sec:document.querySelector(a.getAttribute("href"))})):sections).filter(p=>p.sec && p.sec.style.display!=='none' && p.a.style.display!=='none');}
function close(){col.classList.remove('sections-open');toggle.setAttribute('aria-expanded','false');}
function update(){
 frame=0;
 const items=pairs();if(!items.length)return;
 const top=(document.querySelector('.topbar')?.getBoundingClientRect().height || 72)+(document.querySelector('.hub-header')?.getBoundingClientRect().height || 0);
 const mobile=window.matchMedia('(max-width:780px)').matches;
 const offset=top+(mobile?76:18);
 active=0;
 if(window.Editor82?.current)active=Math.max(0,items.findIndex(p=>p.sec.id===Editor82.current));
 else items.forEach((p,i)=>{if(p.sec.getBoundingClientRect().top<=offset+12)active=i});
 const key=[top,mobile,active,items.length,items[active].sec.id].join('/');
 if(last===key)return;
 last=key;
 document.documentElement.style.setProperty('--editor-top',top+'px');
 document.documentElement.style.setProperty('--editor-offset',offset+'px');
 links.forEach(a=>{const current=a===items[active].a;a.classList.toggle('active',current);if(current)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');});
 const text='Etapa '+(active+1)+' de '+items.length;
 document.getElementById('wizardProgressLabel').textContent=text;
 document.getElementById('editorMobileProgress').textContent=text;
 document.getElementById('wizardProgressFill').style.width=((active+1)/items.length*100)+'%';
 document.getElementById('editorActiveSection').textContent=items[active].a.textContent.replace(/^\s*\d+B?\s*/,'').trim();
 prev.disabled=active===0;next.disabled=active===items.length-1;
 for(const p of items){const footer=p.sec.querySelector('.footer82');if(footer)footer.lastChild.disabled=p===items.at(-1)}
 if(!mobile)close();
}
function schedule(){if(!frame)frame=requestAnimationFrame(update);}
function go(item){
 if(!item)return;close();
 if(window.Editor82?.current){Editor82.show(item.sec.id);update();return}
 if(item.sec.classList.contains('fechada'))item.sec.querySelector('.st')?.click();update();
 item.sec.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
 const title=item.sec.querySelector('h2');if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
}
toggle.addEventListener('click',()=>{const open=col.classList.toggle('sections-open');toggle.setAttribute('aria-expanded',String(open));});
prev.addEventListener('click',()=>go(pairs()[active-1]));next.addEventListener('click',()=>go(pairs()[active+1]));
links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();go(pairs().find(p=>p.a===a));}));
document.addEventListener('click',e=>{if(!col.contains(e.target))close();});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&col.classList.contains('sections-open')){close();toggle.focus();return;}
 if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable)return;
 if(/^Numpad[1-9]$/.test(e.code)){const item=pairs().find(p=>p.sec.id==='step-'+e.code.slice(-1));if(item){e.preventDefault();go(item)}}
});
function name(){document.getElementById('editorCharacterLabel').textContent=document.querySelector(spiritual?'[data-b=nome]':'#fCharName').value.trim()||'Novo personagem';}
(spiritual?document.getElementById('fxEditor'):document.getElementById('fCharName')).addEventListener('input',name);
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
window.addEventListener('complementos:visibility-changed',schedule);
window.addEventListener('editor:ready',()=>{name();last='';update();});
// Feedback do botão original, que continua responsável pelo salvamento.
const save=document.getElementById('saveBtn');
if(!spiritual)new MutationObserver(()=>{
 document.getElementById('editorSaveHint').textContent=save.disabled?'Salvando sua ficha…':'Salve para guardar suas alterações.';
}).observe(save,{attributes:true,attributeFilter:['disabled']});
update();name();
})();
