// As duas telas do portal usam o mesmo adaptador para os documentos de shFichas.
window.HSSpirit=(()=>{
'use strict';
const $=id=>document.getElementById(id),enc=encodeURIComponent;
const url=(id,mode='view')=>'ficha-'+mode+'.html?tipo=sh&id='+enc(id);
const book='shinigamis-hollows/index.html';
const collection=()=>db.collection('shFichas');
let loading;
function load(mode){
 if(loading)return loading;
 if(!$('fichasApp'))document.body.insertAdjacentHTML('beforeend','<div hidden id="fichasApp"></div>');
 const dir='shinigamis-hollows/';
 const styles=['editor','master'].includes(mode)?['shinigamis-hollows/fichas-sh.css']:[];
 if(mode!=='import')styles.push('css/espiritual.css');
 if(mode==='view')styles.push('css/sh-view.css');
 if(mode==='editor')styles.push('css/sh-editor.css');
 const scripts=['shared/spirit-data.js',...['kido','kido-efeitos','hollow','icones','icones-quincy','icones-tecnicas','catalogos','raciais','enquadrar','formas','fichas'].map(n=>dir+n+'.js')];
 loading=Promise.all([...styles,...scripts].map(path=>new Promise((resolve,reject)=>{
 const css=path.endsWith('.css'),node=document.createElement(css?'link':'script');
 if(css){node.rel='stylesheet';node.href=path}else{node.async=false;node.src=path}
 node.onload=resolve;node.onerror=()=>reject(Error('Falha ao carregar '+path));
 document.head.append(node);
 }))).then(()=>SHFicha);
 return loading;
}
function checkUser(user){
 if(auth.currentUser?.uid!==user.uid)throw Error('Entre novamente na sua conta.');
}
async function identity(user,profile){
 checkUser(user);
 const ref=db.collection('users').doc(user.uid),snap=await ref.get();
 if(snap.exists)return snap.data();
 const player={name:profile?.name||user.displayName||'Jogador',email:user.email||'',role:'player',avatarImage:''};
 await ref.set(player);return player;
}
function newDoc(f,id,user,player){
 const now=Date.now();
 return {ownerUid:user.uid,ownerName:player.name||'Jogador',updatedAt:now,json:JSON.stringify({...f,id,atualizado:now})};
}
async function create(f,user,profile){
 const player=await identity(user,profile),ref=collection().doc();
 await ref.set(newDoc(f,ref.id,user,player));
 return ref.id;
}
async function importar(data,user,profile){
 const rows=data.fichas||[data.ficha||data];
 if(!Array.isArray(rows)||!rows.length||rows.some(r=>!r||!(r.attrs||r.raca&&r.nome)))throw Error('O arquivo não contém fichas espirituais válidas.');
 if(rows.length>50)throw Error('Importe até 50 fichas por vez.');
 const F=await load('import');
 if(rows.length===1)return [await create(F.normalize(rows[0]),user,profile)];
 const player=await identity(user,profile),batch=db.batch();
 const ids=rows.map(row=>{const ref=collection().doc();batch.set(ref,newDoc(F.normalize(row),ref.id,user,player));return ref.id});
 await batch.commit();return ids;
}
async function change(ctx,next){
 const {user,id,record,owner,raw}=ctx;
 checkUser(user);
 if(owner)await HSVault.keep(user.uid,id,raw,next?'Versão':'Lixeira',true);
 const ref=collection().doc(id);
 await db.runTransaction(async tx=>{
 const before=(await tx.get(ref)).data();
 if(!before||before.ownerUid!==record.ownerUid||before.json!==record.json)
 throw Error('A ficha mudou em outra tela. Reabra a versão atual antes de editar. O histórico guarda os rascunhos locais.');
 if(!next){tx.delete(ref);return}
 const updatedAt=Date.now();
 tx.update(ref,{updatedAt,json:JSON.stringify({...raw,...next,id,atualizado:updatedAt})});
 });
}
async function start(mode,user,profile){
 const params=new URLSearchParams(location.search),id=params.get('id'),isEditor=mode==='editor';
 const container=isEditor?document.querySelector('.shell.wide'):$('content');
 try{
 if(id&&id.includes('/'))throw Error('Identificador de ficha inválido.');
 if(!id&&!isEditor)throw Error('Escolha uma ficha em Minhas fichas.');
 if(isEditor){
 $('headTitle').textContent='Carregando ficha…';
 document.querySelector('.wizard-main').replaceChildren(document.querySelector('.wizard-actions'));
 document.querySelector('.wizard-main').insertAdjacentHTML('afterbegin','<div class="fxs spirit-editor"><div id="fichasApp"><div id="fxEditor"></div></div></div><div class="fxs" id="fxGlobal"><p id="fxMsg" class="fx-msg" role="status" hidden></p></div>');
 }
 const [F,snap]=await Promise.all([load(mode),id?collection().doc(id).get():null]);
 if(id&&!snap.exists)throw Error('Ficha indisponível.');
 const record=snap?.data(),owner=!id||record.ownerUid===user.uid;
 if(!owner&&(await db.collection('users').doc(user.uid).get()).data()?.role!=='master')throw Error('Você não pode acessar esta ficha.');
 const raw=record?JSON.parse(record.json):F.blank();
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Ficha inválida.');
 const f=F.normalize(raw);f.id=id||raw.id;
 const ctx={F,raw,f,record,id,owner,user,profile,back:owner?'minhas-fichas.html':'master.html#espiritual'};
 if(owner&&id)try{HSCloud.setItem('hs14:'+user.uid+':last',JSON.stringify('sh:'+id))}catch{}
 if(isEditor)await edit(ctx,params);else view(ctx);
 }catch(err){
 console.error(err);container.innerHTML='<div class="panel"><h2>Não foi possível abrir a ficha</h2><p role="alert"></p><a class="btn secondary" href="minhas-fichas.html">Minhas fichas</a></div>';
 container.querySelector('[role=alert]').textContent=err.message;
 }
}
async function edit(ctx,params){
 const {F,f,id,user,profile,record,back,owner}=ctx;
 const key=HSVault.draftKey(user.uid,id,true),base=record?.json||null;
 let draft=owner?await HSVault.read(key).catch(()=>null):null;
 if(draft&&draft.base!==await HSVault.stamp(base)){
 await HSVault.keep(user.uid,id,draft.data,'Recuperação',true);
 await HSVault.del(key);draft=null;
 F.msg('A ficha mudou. Seu rascunho anterior está no histórico.');
 }
 const btn=$('saveBtn'),hint=$('editorSaveHint');
 $('headTitle').textContent=id?'Editar personagem':'Criar personagem';
 document.title=$('headTitle').textContent+' · Shinigamis & Hollows';
 document.querySelector('.editor-heading .eyebrow').textContent='Shinigamis & Hollows';
 document.querySelector('.editor-guide').href=book+'#regras';
 document.querySelector('.editor-cancel').href=id?url(id):back;
 const steps=[
 ['[data-s=identidade]','Identidade','person'],['[data-s=progressao]','Progressão','star5'],
 ['[data-s=recursos]','Recursos','heart'],['[data-s=atributos]','Atributos','bolt'],
 ['[data-bloco=combate]','Combate','shield'],['[data-s=outras-proficiencias]','Habilidades','sparkles'],
 ['.fx-kido','Kidō','book'],['[data-s=equipamentos]','Inventário','backpack'],
 ['#fxRacaHead','Raça','shield'],['[data-bloco=historia]','História','scroll']
 ];
 $('wizardNav').innerHTML=steps.map(([sel,title,icon],i)=>([0,4,8].includes(i)?'<div class="wizard-nav-group-label">'+['Personagem','Regras de jogo','Origem'][i/4]+'</div>':'')+
 '<a href="#step-'+(i+1)+'"><span class="wn-num">'+(i+1)+'</span> <i class="uic uic-'+icon+'" aria-hidden="true"></i> '+title+'</a>').join('');
 $('fichasApp').addEventListener('spirit:render',()=>{
 const box=$('fxEditor');
 steps.forEach(([sel],i)=>{
 const sec=box.querySelector(sel);if(!sec)return;
 if(sec.id){const anchor=document.createElement('div');anchor.className='spirit-anchor';anchor.id='step-'+(i+1);sec.before(anchor)}
 else sec.id='step-'+(i+1);
 });
 box.querySelectorAll('a[href^="#"]').forEach(a=>{a.href=book+a.hash;a.target='_blank';a.rel='noopener'});
 const bar=box.querySelector('.fx-bar');
 const actions=document.createElement('details');actions.className='sp-options fx-noprint';
 actions.innerHTML='<summary>Mais ações da ficha</summary>';bar.before(actions);actions.append(bar);
 bar.querySelector('[data-act=del]').hidden=!id;
 bar.querySelector('[data-act=export]').textContent='Exportar JSON';
 window.dispatchEvent(new Event('editor:ready'));
 });
 let busy=false,dirty=!!draft,writing=Promise.resolve();
 const status=t=>{hint.textContent=t};
 hint.setAttribute('role','status');
 const fail=e=>{busy=false;btn.disabled=false;$('fxEditor').inert=false;status('Não foi possível salvar.');F.msg(e.message);$('spiritError').textContent=e.message};
 btn.closest('.wizard-actions').insertAdjacentHTML('beforebegin','<p id="spiritError" role="alert"></p>');
 function lock(){busy=true;btn.disabled=true;$('fxEditor').inert=true;status('Salvando…')}
 document.documentElement.classList.add('spirit-ready');
 F.abrir(draft?.data||f,{
 status:()=>{dirty=true;status('Alterações pendentes…')},
 salvar:x=>{
 if(!owner){status('Salve para aplicar as alterações.');return}
 writing=writing.then(()=>HSVault.keep(user.uid,id,x,'Rascunho',true,base))
 .then(()=>{if(!busy)status('Rascunho salvo na conta. Clique em Salvar ficha.')})
 .catch(()=>status('Rascunho indisponível. Salve a ficha.'));
 return writing;
 },
 excluir:async()=>{
 if(!id||busy)return;
 try{lock();await writing;await change(ctx,null);if(owner)await HSVault.del(key).catch(()=>{});location.href=back}catch(e){fail(e)}
 },
 duplicar:async copy=>{
 if(busy)return;
 try{lock();const newId=await create(copy,user,profile);location.href=url(newId)}catch(e){fail(e)}
 }
 });
 if(draft)status('Rascunho recuperado. Salve para confirmar.');
 window.dispatchEvent(new Event('spirit:ready'));
 window.addEventListener('pagehide',()=>{if(!busy&&dirty)F.salvarAgora()});
 btn.onclick=async()=>{
 if(busy)return;
 try{
 lock();await F.salvarAgora();await writing;
 const next=F.snapshot();
 if(!next.nome.trim())throw Error('Preencha o nome do personagem.');
 if(id)await change(ctx,next);
 const saved=id||await create(next,user,profile);
 if(owner)await HSVault.del(key).catch(()=>{});
 location.href=url(saved);
 }catch(e){fail(e)}
 };
 const via=params.get('add');
 if(via&&/^[a-zA-Z]+-\d+$/.test(via)){
 const [k,i]=via.split('-'),entry=Object.hasOwn(SHCat.CATS,k)&&SHCat.achar(k,+i);
 const button=document.querySelector('[data-catadd="'+k+'"]');
 if(entry&&button){button.click();const q=$('catQ');if(q){q.value=entry.nome;q.dispatchEvent(new Event('input',{bubbles:true}))}}
 else F.msg('Esta técnica não está disponível para a raça atual.');
 params.delete('add');history.replaceState(null,'',location.pathname+'?'+params);
 }
}
function view(ctx){
 const {F,f,id,record,user,back,owner}=ctx,e=F.esc,I=window.SH_ICO||{};
 document.title=f.nome+' · Shinigamis & Hollows';
 const st=k=>{try{return I.st&&I.stTem(k)?I.st(k,true):''}catch{return ''}};
 const cor=k=>{try{return I.stCor(k)}catch{return '#bc9cff'}};
 const RC={Shinigami:['#8fb4ff','r_shin'],Hollow:['#ff6b78','carac'],Quincy:['#6fd0ff','quincy'],Fullbringer:['#ffd166','fbr']};
 const [rc,ri]=RC[f.raca]||['#bc9cff','identidade'];
 const need=F.xpNeed(f.nivel),pct=f.nivel>=100?100:Math.min(100,Math.round(100*f.xp/need));
 const sub=(title,icon,n)=>`<div class="v-sub" style="--ic:${cor(icon)}">${st(icon)}<span>${e(title)}</span>${n?'<em>'+n+'</em>':''}</div>`;
 const attrs=F.ATTRS.map(([k,label])=>{
  const val=F.attrEfetivo(f,k),mod=F.mod(val);
  return `<div class="v-attr" style="--ic:${cor(k)}">${st(k)}<span class="n">${e(label)}</span><b class="v">${val}</b><span class="m" title="Modificador">${mod>=0?'+':''}${mod}</span>${f.attrs[k].b===val?'':'<small>Base '+f.attrs[k].b+'</small>'}</div>`;
 }).join('');
 const RI={hp:'hp',rei:'rei',con:'cc'};
 const gauges=F.recursos.map(([k,label])=>{
  const cur=f.res[k].a,max=F.resMax(f,k),p=max>0?Math.max(0,Math.min(100,100*cur/max)):0;
  return `<div class="v-gauge" style="--ic:${cor(RI[k]||'hp')};--p:${p.toFixed(1)}%"><div class="top">${st(RI[k]||'hp')}<span>${e(label)}</span><b>${cur}<i> / ${max}</i></b></div><div class="bar"><i></i></div></div>`;
 }).join('');
 const chip=(txt,cls='')=>`<span class="v-chip ${cls}">${e(txt)}</span>`;
 const card=(name,text,img,meta='',icon='',color='')=>{
  const chips=meta?meta.split(' · ').filter(Boolean).map(t=>chip(t)).join(''):'';
  return `<article class="v-card" style="--ic:${color||'var(--rc)'}"><div class="v-ico">${icon||''}</div><div class="v-body"><h3>${e(name)}</h3>${chips?'<div class="v-chips">'+chips+'</div>':''}${text?'<p>'+e(text)+'</p>':''}</div>${img?'<button type="button" class="v-thumb" data-zoom="'+e(img)+'" data-cap="'+e(name)+'" aria-label="Ampliar imagem"><img alt="" loading="lazy" src="'+e(img)+'"></button>':''}</article>`;
 };
 const group=(title,items,icon='hab')=>items.length?sub(title,icon,items.length)+'<div class="v-list">'+items.join('')+'</div>':'';
 const BI={ident:'identidade',combate:'combate',historia:'historia',hol:'carac',vaiz:'vaizard',zan:'zanpakuto',shikai:'shikai',bankai:'bankai',arr:'r_arr',arrzan:'zanpakuto',ress:'ressurreicao',seg:'segunda',arma:'arma',voll:'voll',fb:'fullbring',fbc:'fbc',shunko:'shunko',schrift:'schrift',blut:'blut'};
 const block=k=>{
  const b=F.blocos[k];if(!b)return '';
  const body=b.f.filter(c=>F.campoVisivel(k,c.k,f)).map(c=>{
   const value=f.d[k][c.k];
   return value!==''&&value!==false?`<div><dt>${e(c.label)}</dt><dd>${value===true?'Sim':e(value)}</dd></div>`:'';
  }).join('');
  return body?sub(b.t,BI[k]||ri)+`<dl class="v-facts" data-block="${k}">${body}</dl>`:'';
 };
 const LI={prof:'equip',hab:'hab',habRac:'hab',autorais:'autorais',ceros:'cero',equip:'equip',inv:'inv',hadou:'kido',bakudo:'kido',kaido:'kido',ginTec:'ginto'};
 const list=k=>group(F.listas[k][0],f.l[k].map(r=>card(r.n,r.d,r.img,k==='inv'?'Quantidade '+r.q:'',st(LI[k]||'hab'),cor(LI[k]||'hab'))),LI[k]||'hab');
 const CI={tr:'carac',holTec:'cero',an:'anomalia',gi:'ginto',fb:'fullbring',hado:'kido',bakudo:'kido',kaido:'kido'};
 function catalog(k){
  return group(SHCat.CATS[k].titulo,f.cat[k].map(r=>{
   const entry=SHCat.achar(k,r.i)||{};
   const tags=SHCat.tagsDaFicha(entry,f,r)||[];
   const details=SHCat.parametros(entry,f,r,F.contextoRacial(f));
   const meta=[entry.sub,...tags,...details,r.grau&&'Grau '+r.grau,r.dominio&&'Domínio '+r.dominio,r.treino&&'Treino '+r.treino].filter(Boolean).join(' · ');
   return card(r.i+' · '+(entry.nome||'Técnica'),[entry.efeito,entry.desc,entry.extra,r.n].filter(Boolean).join('\n'),r.img,meta,entry.icone||st(CI[k]||'hab'),entry.cor||cor(CI[k]||'hab'));
  }),CI[k]||'hab');
 }
 const race=F.secoes(f).map(k=>k.startsWith('C:')?catalog(k.slice(2)):k.startsWith('L:')?list(k.slice(2)):block(k)).join('')+
  (f.raca==='Shinigami'&&f.d.vaiz.hollowficado?catalog('tr'):'')+(f.raca==='Hollow'&&f.d.hol.aspecto?sub('Aspecto da morte','carac')+'<div class="v-list">'+card('Aspecto da morte',SHAsp.texto(f.d.hol.aspecto),'','',st('carac'),cor('carac'))+'</div>':'')+(f.raca==='Hollow'?group('Evolução',f.evolCarac.filter(r=>r.i).map(r=>card(SHCat.achar('tr',r.i)?.nome||r.i,r.n,'','',st('carac'),cor('carac'))),'carac'):'');
 const PI={zanjutsu:'zanjutsu',hakuda:'hakuda',hoho:'hoho',kido:'kido'};
 const skills=group('Proficiências',F.profs.filter(([k])=>k==='kido'||f.raca==='Shinigami').map(([k,label])=>card(label,'','','Grau '+F.grauDe(f.prof[k])+' · '+f.prof[k]+' XP',st(PI[k]),cor(PI[k]))),'equip')+list('prof')+list('hab')+list('autorais');
 // aparência: retrato + imagens de aparência/máscara, com troca ao clicar
 const looks=(f.retrato?[{src:f.retrato,cat:'Retrato',leg:f.nome}]:[]).concat(f.imgs.filter(m=>m.cat==='Aparência'||m.cat==='Máscara Hollow'));
 if(!looks.length&&f.raca==='Hollow'){const n=['Hollow','Gillian','Adjucha','Vasto Lorde'].indexOf(f.d.hol.estagio);if(n>-1)looks.push({src:'shinigamis-hollows/hollow'+(n+1)+'.jpg',cat:'Arte de referência',leg:f.d.hol.estagio})}
 const capa=f.imgs.find(m=>m.cat==='Capa');
 const portrait=`<figure class="v-portrait">${looks.length?`<button type="button" class="v-pimg" id="vPort" data-zoom="${e(looks[0].src)}" data-cap="${e(looks[0].leg||looks[0].cat)}" aria-label="Ampliar retrato"><img id="vPortImg" alt="Retrato de ${e(f.nome)}" src="${e(looks[0].src)}"></button><figcaption id="vPortCap">${e(looks[0].cat)}${looks[0].leg&&looks[0].leg!==looks[0].cat?' · '+e(looks[0].leg):''}</figcaption>`:`<div class="v-pimg empty">${st(ri)}<span>Sem retrato</span></div>`}${looks.length>1?'<div class="v-looks" role="tablist" aria-label="Aparências">'+looks.map((m,i)=>`<button type="button" role="tab" aria-selected="${i===0}" class="${i===0?'on':''}" data-look="${i}" title="${e(m.cat)}"><img alt="${e(m.cat)}" src="${e(m.src)}"></button>`).join('')+'</div>':''}</figure>`;
 const cats=[...new Set(f.imgs.map(m=>m.cat))];
 const gallery=f.imgs.length?`<div class="v-chips v-filter" role="group" aria-label="Filtrar imagens"><button type="button" class="v-chip on" data-cat="">Todas · ${f.imgs.length}</button>${cats.map(c=>`<button type="button" class="v-chip" data-cat="${e(c)}">${e(c)}</button>`).join('')}</div><div class="v-gal">${f.imgs.map(m=>`<figure data-cat="${e(m.cat)}"><button type="button" data-zoom="${e(m.src)}" data-cap="${e(m.cat+(m.leg?' · '+m.leg:''))}"><img alt="${e(m.leg||m.cat)}" loading="lazy" src="${e(m.src)}"></button><figcaption><span>${e(m.cat)}</span>${m.leg?'<b>'+e(m.leg)+'</b>':''}</figcaption></figure>`).join('')}</div>`:'';
 const sections=[
  ['combate','Resumo','combate',block('ident')+block('combate')+group('Bônus',f.buffs.map(b=>card(b.origem||b.atributo,'','',[b.atributo,b.tipo,b.valor,b.ativo?'Ativo':'Inativo'].join(' · '),st('status'),cor('status'))),'status')],
  ['habilidades','Habilidades','hab',skills],
  ['kido','Kidō','kido',['hado','bakudo','kaido'].map(catalog).join('')+['hadou','bakudo','kaido'].map(list).join('')],
  ['raca','Raça · '+f.raca,ri,race],
  ['inventario','Inventário','inv','<div class="v-money" style="--ic:'+cor('dinheiro')+'">'+st('dinheiro')+'<span>Dinheiro</span><b>'+F.fmt(f.dinheiro)+'</b></div>'+list('equip')+list('inv')],
  ['detalhes','História e notas','historia',block('historia')+(f.notas?group('Notas',[card('Anotações',f.notas,'','',st('notas'),cor('notas'))],'notas'):'')],
  ['galeria','Galeria','galeria',gallery]
 ];
 const el=$('content');
 el.innerHTML=`<div class="v-sheet" data-raca="${e(f.raca)}" style="--rc:${rc}">
 <header class="sheet-hero v-hero"${capa?` style="--capa:url('${e(capa.src)}')" data-capa="1"`:''}>
 ${portrait}
 <div class="v-id"><p class="v-kicker">${st(ri)}<span>Shinigamis &amp; Hollows</span></p>
 <h1>${e(f.nome)}</h1>
 <div class="v-chips">${chip(f.raca,'race')}${chip('Nível '+f.nivel)}${[f.d.ident.afiliacao,f.d.ident.patente,f.d.ident.titulo].filter(Boolean).map(t=>chip(t)).join('')}${f.raca==='Hollow'?chip('XP Hollow '+f.xpHollow):''}</div>
 <p class="v-owner">Jogador · <b>${e(record.ownerName||'—')}</b></p>
 <div class="v-xp" style="--ic:${cor('xp')}">${st('xp')}<div><div class="l"><span>Experiência</span><b>${f.xp} / ${f.nivel>=100?'—':need}</b></div><div class="t"><i style="width:${pct}%"></i></div></div></div></div>
 <div class="v-actions sh-actions"><a class="btn secondary small" href="${back}">← Voltar</a>
 ${owner?'<a class="btn secondary small" href="combate.html?tipo=sh&id='+enc(id)+'">Combate</a>':''}
 <a class="btn secondary small" href="${url(id,'editor')}"><i class="uic uic-edit" aria-hidden="true"></i> Editar</a>
 <button class="btn danger small" id="deleteBtn">Excluir ficha</button><span id="sheetActionMsg" role="status"></span></div></header>
 <div class="v-layout"><nav id="sheetQuickNav" class="sheet-quicknav v-nav" aria-label="Seções da ficha">${sections.filter(s=>s[3]||s[0]!=='galeria').map(([k,t,icon])=>`<a href="#sec-${k}" data-target="sec-${k}" style="--ic:${cor(icon)}">${st(icon)}<span>${e(t.split(' · ')[0])}</span></a>`).join('')}</nav><aside class="v-side">
 <section class="v-panel"><h2>${st('recursos')}Recursos</h2>${gauges}<div class="v-ccs" style="--ic:${cor('ccs')}">${st('ccs')}<span>CCS</span><b>${e(F.contextoRacial(f).ccs)}</b></div></section>
 <section class="v-panel"><h2>${st('atributos')}Atributos</h2><div class="v-attrs">${attrs}</div></section></aside>
 <main class="v-main">
 ${sections.filter(s=>s[3]||s[0]!=='galeria').map(([k,t,icon,body])=>`<section class="v-panel" id="sec-${k}"><h2>${st(icon)}${e(t)}</h2>${body||'<p class="v-empty">Nenhum registro.</p>'}</section>`).join('')}</main></div></div>`;
 HSCover(el.querySelector('.sheet-hero'),user.uid,'sh:'+id);wireSheetQuickNav();
 if(window.HSVitals)HSVitals.espiritual(el,id,F,f);
 // após salvar aqui, Excluir compara com a versão mais nova da nuvem
 el.addEventListener('click',async ev=>{if(ev.target.closest('#deleteBtn')){const s=await collection().doc(id).get();if(s.exists)ctx.record=s.data()}},true);
 // lightbox, troca de aparência e filtro da galeria
 const dlg=document.createElement('dialog');dlg.className='v-light';dlg.innerHTML='<button type="button" class="x" aria-label="Fechar">×</button><img alt=""><p></p>';el.append(dlg);
 const zoom=(src,cap)=>{dlg.querySelector('img').src=src;dlg.querySelector('p').textContent=cap||'';dlg.showModal?dlg.showModal():dlg.setAttribute('open','')};
 dlg.addEventListener('click',()=>dlg.close?dlg.close():dlg.removeAttribute('open'));
 el.addEventListener('click',ev=>{
  const z=ev.target.closest('[data-zoom]');if(z){zoom(z.dataset.zoom,z.dataset.cap);return}
  const l=ev.target.closest('[data-look]');
  if(l){const m=looks[+l.dataset.look],b=$('vPort');
   $('vPortImg').src=m.src;b.dataset.zoom=m.src;b.dataset.cap=m.leg||m.cat;$('vPortCap').textContent=m.cat+(m.leg&&m.leg!==m.cat?' · '+m.leg:'');
   l.parentNode.querySelectorAll('button').forEach(x=>{const on=x===l;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});return}
  const c=ev.target.closest('[data-cat]');
  if(c&&c.closest('.v-filter')){c.parentNode.querySelectorAll('.v-chip').forEach(x=>x.classList.toggle('on',x===c));
   el.querySelectorAll('.v-gal figure').forEach(fg=>{fg.hidden=!!c.dataset.cat&&fg.dataset.cat!==c.dataset.cat})}
 });
 $('deleteBtn').onclick=async()=>{
  if(!await HSMenu84.ask('Excluir a ficha de '+f.nome+'?'))return;
  $('deleteBtn').disabled=true;
  try{await change(ctx,null);location.href=back}catch(e){$('deleteBtn').disabled=false;$('sheetActionMsg').textContent=e.message}
 };
}
return {start,importar,load};
})();
