/* Personal theme, applied before paint. No account or character data is changed. */
(() => {
 'use strict';
 const KEY='heartsoul-theme-v1', root=document.documentElement;
 const defaults={primary:'#bc9cff',secondary:'#d67bd8',background:'#09090f',surface:'#1b1928',text:'#eeebf7'};
 const labels={primary:'Destaque',secondary:'Cor secundária',background:'Fundo',surface:'Painéis',text:'Texto'};
 const valid=v=>v && Object.keys(defaults).every(k=>typeof v[k]==='string' && /^#[\da-f]{6}$/i.test(v[k]));
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
 const mix=(a,b,t)=>rgb(a).map((v,i)=>v*(1-t)+rgb(b)[i]*t);
 const light=c=>rgb(c).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)/255;
 let saved=null;try{const v=JSON.parse(localStorage.getItem(KEY));if(valid(v))saved=v;}catch{}
 let draft=saved?{...saved}:{...defaults};
 function apply(p){
  const palette=p||defaults;
  for(const [k,v] of Object.entries(palette))root.style.setProperty('--portal-'+k,v);
  root.style.setProperty('--portal-muted',hex(mix(palette.surface,palette.text,.72)));
  root.style.setProperty('--portal-line',hex(mix(palette.surface,palette.text,.19)));
  root.style.setProperty('--portal-on-primary',light(palette.primary)>.57?'#110e19':'#ffffff');
  root.style.setProperty('--portal-primary-rgb',rgb(palette.primary).join(','));

  for(const [id,[role,l,,alpha]] of Object.entries(window.HS_THEME_TOKENS||{})){
   if(!p){root.style.removeProperty('--hs-'+id);continue;}
   let c;
   if(role==='background')c=mix(p.background,p.surface,Math.min(1,Math.max(0,(l-.035)/.12)));
   else if(role==='surface')c=mix(p.surface,p.text,Math.max(0,(l-.16)*1.1));
   else if(role==='text')c=mix(p.surface,p.text,Math.min(1,l/.94));
   else c=l>.65?mix(p[role],p.text,(l-.65)*1.5):mix(p[role],p.background,Math.max(0,(.65-l)*1.1));
   root.style.setProperty('--hs-'+id,`rgba(${c.map(Math.round).join(',')},${alpha})`);
  }
  const direct=p?{'bg':p.background,'bg-alt':hex(mix(p.background,p.surface,.45)),'panel':p.surface,'panel-2':hex(mix(p.surface,p.text,.04)),'ink':p.text,'ink-dim':hex(mix(p.surface,p.text,.85)),'ink-mute':hex(mix(p.surface,p.text,.7)),'gold':p.primary,'seal-bright':p.secondary,'hs-glow':p.secondary}:{};
  if(!['murim','shinigamis'].includes(root.dataset.system)) for(const k of ['bg','bg-alt','panel','panel-2','ink','ink-dim','ink-mute','gold','seal-bright','hs-glow'])p?root.style.setProperty('--'+k,direct[k]):root.style.removeProperty('--'+k);
  if(p){root.dataset.customTheme='true';root.style.colorScheme=light(p.background)>.5?'light':'dark';}else{delete root.dataset.customTheme;root.style.removeProperty('color-scheme');}
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',p?p.background:defaults.background);
 }
 apply(saved);
 function hsv(h,s,v){const f=n=>{const k=(n+h/60)%6;return (v-v*s*Math.max(0,Math.min(k,4-k,1)))*255;};return hex([f(5),f(3),f(1)]);}
 function toHSV(color){const [r,g,b]=rgb(color).map(v=>v/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let h=0;if(d)h=(max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4)*60;return [h,max?d/max:0,max];}
 const presets=[
  {id:'violet',name:'Violeta',c:defaults},
  {id:'ocean',name:'Oceano',c:{primary:'#64c8ff',secondary:'#52e0ce',background:'#07121b',surface:'#142837',text:'#edf7ff'}},
  {id:'forest',name:'Floresta',c:{primary:'#9ad7a5',secondary:'#e1c07b',background:'#0b140f',surface:'#1a2c22',text:'#eef7ed'}},
  {id:'crimson',name:'Carmesim',c:{primary:'#ff6b7d',secondary:'#ffb26b',background:'#120709',surface:'#26121a',text:'#fbeff1'}},
  {id:'amber',name:'Âmbar',c:{primary:'#f2b84b',secondary:'#e8845a',background:'#100c06',surface:'#241b0f',text:'#faf3e3'}},
  {id:'graphite',name:'Grafite',c:{primary:'#9fb7d1',secondary:'#c9b57e',background:'#0e1013',surface:'#1c2026',text:'#eceff3'}},
  {id:'light',name:'Claro',c:{primary:'#6941a5',secondary:'#a12a79',background:'#f5f2fa',surface:'#ffffff',text:'#211b2d'}},
  {id:'sakura',name:'Sakura',c:{primary:'#b8306f',secondary:'#6b4bc0',background:'#fdf3f7',surface:'#ffffff',text:'#2b1a24'}},
  {id:'contrast',name:'Alto contraste',c:{primary:'#ffd400',secondary:'#00e5ff',background:'#000000',surface:'#141414',text:'#ffffff'}},
  {id:'midnight',name:'Meia-noite',c:{primary:'#7c9cff',secondary:'#b28cff',background:'#060818',surface:'#121734',text:'#e9edff'}},
  {id:'sunset',name:'Pôr do sol',c:{primary:'#ff8a5b',secondary:'#ff5d8f',background:'#140a12',surface:'#2a1522',text:'#fdeee8'}},
  {id:'emerald',name:'Esmeralda',c:{primary:'#34d399',secondary:'#60a5fa',background:'#04110d',surface:'#0f2a22',text:'#e8fff6'}},
  {id:'ember',name:'Brasa',c:{primary:'#ff6a2b',secondary:'#ffc247',background:'#0d0705',surface:'#231510',text:'#fff0e6'}},
  {id:'gold',name:'Real',c:{primary:'#d4af37',secondary:'#9d7bff',background:'#0b0a08',surface:'#1e1b14',text:'#f7f1de'}},
  {id:'coffee',name:'Café',c:{primary:'#d2a679',secondary:'#d9795a',background:'#120c08',surface:'#261a13',text:'#f6ece2'}},
  {id:'neon',name:'Neon',c:{primary:'#39ff88',secondary:'#ff3df0',background:'#07070d',surface:'#14141f',text:'#f2fff7'}},
  {id:'ice',name:'Gelo',c:{primary:'#1f6fa8',secondary:'#1f8a86',background:'#eef6fb',surface:'#ffffff',text:'#10222f'}},
  {id:'mint',name:'Menta',c:{primary:'#0d7a5f',secondary:'#2a62a8',background:'#effaf6',surface:'#ffffff',text:'#12251f'}},
  {id:'sepia',name:'Sépia',c:{primary:'#8a5a2b',secondary:'#a63b38',background:'#f6efe2',surface:'#fffaf0',text:'#2c2116'}}
 ];
 const short={primary:'Destaque',secondary:'Secundária',background:'Fundo',surface:'Painéis',text:'Texto'};
 const keys=Object.keys(defaults);
 const same=(a,b)=>keys.every(k=>a[k].toLowerCase()===b[k].toLowerCase());
 const eq=(a,b)=>a&&b?same(a,b):a===b;
 const norm=t=>{t=String(t).trim().replace(/^#/,'');if(/^[\da-f]{3}$/i.test(t))t=t.replace(/./g,'$&$&');return /^[\da-f]{6}$/i.test(t)?'#'+t.toLowerCase():null;};
 const toCode=p=>'HS1-'+keys.map(k=>p[k].slice(1)).join('-');
 const fromCode=t=>{const m=/^HS1-([\da-f]{6})-([\da-f]{6})-([\da-f]{6})-([\da-f]{6})-([\da-f]{6})$/i.exec(String(t).trim());return m?Object.fromEntries(keys.map((k,i)=>[k,'#'+m[i+1].toLowerCase()])):null;};
 const lum=c=>rgb(c).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
 const ink=c=>contrast(c,'#000000')>=contrast(c,'#ffffff')?'#000000':'#ffffff';
 const checks=[
  ['Texto sobre o fundo',p=>contrast(p.text,p.background),4.5],
  ['Texto sobre os painéis',p=>contrast(p.text,p.surface),4.5],
  ['Destaque sobre o fundo',p=>contrast(p.primary,p.background),3]
 ];
 function fixedText(p){
  const dir=contrast('#ffffff',p.background)+contrast('#ffffff',p.surface)>=contrast('#000000',p.background)+contrast('#000000',p.surface)?'#ffffff':'#000000';
  for(let t=0;t<=1.001;t+=.04){const c=hex(mix(p.text,dir,t));if(Math.min(contrast(c,p.background),contrast(c,p.surface))>=4.5)return c;}
  return dir;
 }
 const mini=c=>`<span class="hs-mini" style="--c-bg:${c.background};--c-surface:${c.surface};--c-text:${c.text};--c-pri:${c.primary};--c-sec:${c.secondary}"><i class="m-panel"></i><i class="m-text"></i><i class="m-pri"></i><i class="m-sec"></i></span>`;
 function init(){
  // The editor lives only on the "Todos os universos" page (aba Tema). Other pages just apply the saved theme.
  const dialog=document.createElement('dialog');dialog.className='hs-theme-dialog';dialog.setAttribute('aria-labelledby','hs-theme-title');
  let active=false;
  dialog.innerHTML=`<div class="hs-theme-form">
<header><div><small>DO SEU JEITO</small><h3 id="hs-theme-title">Escolha as cores</h3><p class="hs-theme-current" aria-live="polite"></p></div><button type="button" data-close aria-label="Fechar">✕</button></header>
<div class="hs-preview" aria-hidden="true"><div class="hs-pv-panel"><div class="hs-pv-top"><i class="hs-pv-avatar"></i><div><strong>Ficha de Aria</strong><span class="hs-pv-line">Nível 3 · Maga de Cinzas</span></div></div><span class="hs-pv-bar"><i></i></span><div class="hs-pv-row"><b class="hs-pv-btn">Salvar</b><b class="hs-pv-tag">Rara</b></div></div></div>
<div class="hs-tabs" role="tablist" aria-label="Modo de escolha"><button type="button" role="tab" id="hs-tab-presets" aria-controls="hs-panel-presets" data-tab="presets">Temas prontos</button><button type="button" role="tab" id="hs-tab-custom" aria-controls="hs-panel-custom" data-tab="custom">Personalizar</button></div>
<div class="hs-theme-body">
<section role="tabpanel" id="hs-panel-presets" aria-labelledby="hs-tab-presets" data-panel="presets"><div class="hs-theme-presets" aria-label="Temas prontos">${presets.map(p=>`<button type="button" class="hs-preset" style="--p:${p.c.primary};--pi:${ink(p.c.primary)}" data-preset="${p.id}" aria-pressed="false" aria-label="Tema ${p.name}">${mini(p.c)}<span class="hs-preset-name">${p.name}</span></button>`).join('')}</div></section>
<section role="tabpanel" id="hs-panel-custom" aria-labelledby="hs-tab-custom" data-panel="custom" hidden>
<div class="hs-targets" aria-label="Cor a editar">${keys.map(k=>`<button type="button" class="hs-target" data-target="${k}" aria-pressed="false" aria-label="Editar ${labels[k].toLowerCase()}"><i></i><span>${short[k]}</span></button>`).join('')}</div>
<div class="hs-custom-main"><div class="hs-color-wheel" aria-label="Círculo cromático: escolha matiz e saturação"><span class="hs-wheel-cursor"></span></div>
<div class="hs-theme-sliders"><label class="hs-slider"><span>Matiz</span><input aria-label="Matiz" type="range" min="0" max="359" value="270" id="hs-hue"></label><label class="hs-slider"><span>Saturação</span><input aria-label="Saturação" type="range" min="0" max="100" id="hs-saturation"></label><label class="hs-slider"><span>Brilho</span><input aria-label="Luminosidade" type="range" min="0" max="100" id="hs-value"></label></div></div>
<label class="hs-hex-row"><span class="hs-color-swatch"></span><span>Código HEX</span><input id="hs-color-hex" aria-label="Código hexadecimal da cor" type="text" maxlength="7" spellcheck="false" autocomplete="off" inputmode="text" pattern="#[0-9a-fA-F]{6}" required></label>
<div class="hs-contrast"><div class="hs-sub">Legibilidade</div><ul class="hs-checks"></ul><button type="button" data-fixtext hidden>Corrigir cor do texto</button></div>
<div class="hs-share"><div class="hs-share-head"><label for="hs-code" class="hs-sub">Código do tema</label><button type="button" data-copy>Copiar</button></div><input id="hs-code" type="text" spellcheck="false" autocomplete="off" aria-describedby="hs-code-msg"><p id="hs-code-msg" class="hs-code-msg" role="status" aria-live="polite">Cole o código de um amigo para usar o mesmo tema.</p></div>
</section></div>
<p class="hs-theme-note" role="status" aria-live="polite"></p>
<footer><button type="button" data-reset>Restaurar original</button><button type="button" data-save>Salvar tema</button></footer></div>`;
  document.body.append(dialog);
  const $=s=>dialog.querySelector(s),$$=s=>[...dialog.querySelectorAll(s)];
  const wheel=$('.hs-color-wheel'),cursor=$('.hs-wheel-cursor'),hue=$('#hs-hue'),sat=$('#hs-saturation'),value=$('#hs-value'),input=$('#hs-color-hex'),note=$('.hs-theme-note'),code=$('#hs-code'),codeMsg=$('#hs-code-msg'),current=$('.hs-theme-current'),preview=$('.hs-preview'),list=$('.hs-checks'),fixBtn=$('[data-fixtext]');
  const tabs=$$('[data-tab]'),panels=$$('[data-panel]'),chips=$$('[data-target]'),cards=$$('[data-preset]');
  let selected='primary',h=0,s=0,v=1,tab='presets';
  const eff=()=>same(draft,defaults)?null:draft;
  const dirty=()=>!eq(eff(),saved);
  const view=()=>apply(eff());
  function setTab(name){tab=name;tabs.forEach(t=>{const on=t.dataset.tab===name;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;});panels.forEach(p=>p.hidden=p.dataset.panel!==name);sync();}
  function sync(){
   const c=draft[selected];[h,s,v]=toHSV(c);
   hue.value=h;sat.value=s*100;value.value=v*100;input.value=c.toUpperCase();input.setCustomValidity('');input.removeAttribute('aria-invalid');
   wheel.style.setProperty('--wheel-value',v);cursor.style.left=(50+Math.cos(h*Math.PI/180)*s*50)+'%';cursor.style.top=(50+Math.sin(h*Math.PI/180)*s*50)+'%';
   $('.hs-color-swatch').style.background=c;dialog.style.setProperty('--h',Math.round(h));dialog.style.setProperty('--cur',c);
   chips.forEach(b=>{b.setAttribute('aria-pressed',b.dataset.target===selected);b.firstElementChild.style.setProperty('--sw',draft[b.dataset.target]);});
   const pv=preview.style;pv.setProperty('--pv-bg',draft.background);pv.setProperty('--pv-surface',draft.surface);pv.setProperty('--pv-text',draft.text);pv.setProperty('--pv-muted',hex(mix(draft.text,draft.surface,.38)));pv.setProperty('--pv-line',hex(mix(draft.surface,draft.text,.14)));pv.setProperty('--pv-pri',draft.primary);pv.setProperty('--pv-pri-ink',ink(draft.primary));pv.setProperty('--pv-sec',draft.secondary);
   const match=presets.find(p=>same(p.c,draft));
   cards.forEach(b=>b.setAttribute('aria-pressed',match?.id===b.dataset.preset));
   current.innerHTML=`Tema: <strong>${match?match.name:'Personalizado'}</strong>${dirty()?' · não salvo':''}`;
   let low=false;
   list.innerHTML=checks.map(([name,fn,min])=>{const r=fn(draft),ok=r>=min;if(!ok)low=true;return `<li data-ok="${ok}"><span>${name}</span><b>${ok?'✓ Boa':'! Baixa'} · ${r.toFixed(1)}:1</b></li>`;}).join('');
   fixBtn.hidden=Math.min(contrast(draft.text,draft.background),contrast(draft.text,draft.surface))>=4.5;
   if(document.activeElement!==code)code.value=toCode(draft);
   note.textContent=low?'Contraste baixo: o site pode ficar difícil de ler. Veja “Personalizar” para ajustar.':dirty()?(eff()||!saved?'Alterações ainda não salvas. Toque em Salvar tema para manter.':'Visual original na prévia. Toque em Salvar tema para confirmar.'):(saved?'Tema salvo neste navegador.':'Visual original do site.');
  }
  function change(){draft[selected]=hsv(h,s,v);view();sync();}
  const enter=()=>{active=true;draft=saved?{...saved}:{...defaults};codeMsg.textContent='Cole o código de um amigo para usar o mesmo tema.';setTab('presets');};
  const leave=()=>{active=false;draft=saved?{...saved}:{...defaults};apply(saved);};
  const open=()=>{if(dialog.open)return;enter();dialog.showModal();$('[data-tab="presets"]').focus();};
  const close=()=>{if(dialog.open)dialog.close();};
  dialog.addEventListener('close',()=>{leave();if(location.hash==='#tema')history.replaceState(null,'',location.pathname+location.search);});
  dialog.addEventListener('click',e=>{if(e.target===dialog)close();});
  $('[data-close]').addEventListener('click',close);
  document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-open-theme]');if(t){e.preventDefault();open();}});
  window.HSTheme={enter,leave,open,close};
  if(location.hash==='#tema')open();
  addEventListener('hashchange',()=>{if(location.hash==='#tema')open();});
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>setTab(t.dataset.tab));t.addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();const n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];setTab(n.dataset.tab);n.focus();});});
  chips.forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.target;sync();}));
  function point(e){const b=wheel.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;h=(Math.atan2(y,x)*180/Math.PI+360)%360;s=Math.min(1,Math.hypot(x,y));change();}
  wheel.addEventListener('pointerdown',e=>{if(e.button!==0)return;wheel.setPointerCapture(e.pointerId);point(e);});wheel.addEventListener('pointermove',e=>{if(wheel.hasPointerCapture(e.pointerId))point(e);});wheel.addEventListener('pointerup',e=>{if(wheel.hasPointerCapture(e.pointerId))wheel.releasePointerCapture(e.pointerId);});
  [hue,sat,value].forEach(el=>el.addEventListener('input',()=>{h=+hue.value;s=+sat.value/100;v=+value.value/100;change();}));
  input.addEventListener('input',()=>{if(/^#?[\da-f]{6}$/i.test(input.value.trim())){draft[selected]=norm(input.value);view();sync();}else{input.setCustomValidity('Use # seguido de 6 caracteres hexadecimais.');input.setAttribute('aria-invalid','true');}});
  const commitHex=()=>{const n=norm(input.value);if(n){draft[selected]=n;view();}sync();};
  input.addEventListener('change',commitHex);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commitHex();}});
  cards.forEach(b=>b.addEventListener('click',()=>{draft={...presets.find(p=>p.id===b.dataset.preset).c};view();sync();}));
  fixBtn.addEventListener('click',()=>{draft.text=fixedText(draft);view();sync();});
  $('[data-copy]').addEventListener('click',async()=>{const t=toCode(draft);try{await navigator.clipboard.writeText(t);codeMsg.textContent='Código copiado. Envie para quem quiser usar o mesmo tema.';}catch{code.focus();code.select();codeMsg.textContent='Selecione o código e copie.';}});
  code.addEventListener('input',()=>{const p=fromCode(code.value);if(p){draft=p;view();sync();codeMsg.textContent='Código aplicado na prévia.';}else codeMsg.textContent=code.value.trim()?'Código inválido. Ele começa com HS1- e tem 5 cores.':'Cole o código de um amigo para usar o mesmo tema.';});
  code.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault();});
  code.addEventListener('blur',()=>{code.value=toCode(draft);});
  $('[data-reset]').addEventListener('click',()=>{draft={...defaults};view();sync();});
  $('[data-save]').addEventListener('click',()=>{if(tab==='custom'&&!input.reportValidity())return;try{const out=eff();if(out)localStorage.setItem(KEY,JSON.stringify(out));else localStorage.removeItem(KEY);saved=out?{...out}:null;sync();}catch{note.textContent='Não foi possível salvar neste navegador. A prévia continua disponível; verifique as permissões de armazenamento.';}});
  window.addEventListener('storage',e=>{if(e.key!==KEY&&e.key!==null)return;try{const was=dirty(),p=JSON.parse(e.newValue);saved=valid(p)?p:null;if(!active)apply(saved);else if(!was){draft=saved?{...saved}:{...defaults};view();sync();}}catch{}});
  setTab('presets');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

