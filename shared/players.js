(()=>{
const $=id=>document.getElementById(id),home=!!$('welcome14'),root=$('recent14');
const enc=encodeURIComponent, norm=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
async function tables(uid){
 const el=$('tables14'),map=new Map(),add=s=>s.forEach(d=>map.set(d.id,d.data()));
 try{
 add(await db.collection('hsTables').where('createdBy','==',uid).get());
 const ids=(await db.collectionGroup('hsMembers').where('uid','==',uid).get()).docs.map(d=>d.ref.parent.parent.id);
 for(let i=0;i<ids.length;i+=10)add(await db.collection('hsTables').where('folderId','in',ids.slice(i,i+10)).get());
 }catch{el.insertAdjacentHTML('afterbegin','<p>Não foi possível consultar todas as mesas.</p>')}
 if(map.size){
 el.replaceChildren();
 for(const [id,t] of [...map].slice(0,4)){
 const card=document.createElement('article');card.className='box14 stack14';
 const a=document.createElement('a');a.href='mesa.html?mesa='+enc(id);a.textContent=t.name+' →';card.append(a);
 HSCover(card,uid,'table:'+id,true);el.append(card);
 }
 }
}
async function players(user,profile){
 await HSCloud.ready;
 const uid=user.uid, pref='hs14:'+uid+':',get=k=>{try{return JSON.parse(HSCloud.getItem(pref+k))}catch{return null}},set=(k,v)=>{try{HSCloud.setItem(pref+k,JSON.stringify(v))}catch{}};
 const fav=new Set(get('fav')||[]),rows=[],warn=[],item=new URLSearchParams(location.search).get('add');
 if(home){
 $('welcome14').textContent='Olá, '+(profile?.name||user.displayName||'aventureiro').split(' ')[0];
 $('resume14').href='minhas-fichas.html';$('resume14').textContent='Minhas fichas';root.textContent='Buscando personagens…';tables(uid);
 }else{
 if(item&&/^[a-zA-Z]+-\d+$/.test(item)){$('filter14').value='sh';root.insertAdjacentHTML('beforebegin','<p class="notice14">Escolha a ficha espiritual para conferir e registrar a técnica.</p>')}
 $('vaultBtn').onclick=()=>HSVault.panel(uid,profile,$('vault14'));$('vaultBtn').disabled=false;
 }
 await Promise.all(['hs','sh'].map(async kind=>{
 const sh=kind==='sh';
 try{const snap=await db.collection(sh?'shFichas':'hsSheets').where(sh?'ownerUid':'ownerId','==',uid).get();
 snap.forEach(doc=>{
 const raw=doc.data();try{
 const f=sh?JSON.parse(raw.json):raw,key=kind+':'+doc.id;
 rows.push({f,key,sh,id:doc.id,name:(sh?f.nome:f.characterName)||'Sem nome',race:sh?f.raca:f.raceName,level:sh?f.nivel:HSProgress.read(f).level,img:sh?f.retrato:f.appearanceImage,stamp:sh?Number(raw.updatedAt||f.atualizado):raw.updatedAt?.seconds*1000||0,
 url:sh?(item&&/^[a-zA-Z]+-\d+$/.test(item)?'ficha-editor.html?tipo=sh&add='+item+'&id=':'ficha-view.html?tipo=sh&id=')+enc(doc.id):'ficha-view.html?id='+enc(doc.id)});
 }catch{warn.push('Uma ficha não pôde ser lida. O registro original foi mantido.')}
 });
 }catch{warn.push('Não foi possível carregar as fichas de '+(sh?'Shinigamis & Hollows':'HeartSoul')+'. Tente novamente.')}
 }));
 rows.sort((a,b)=>b.stamp-a.stamp);
 const last=rows.find(s=>s.key===get('last'))||rows[0];
 if(home&&last){$('resume14').href=last.url;$('resume14').textContent='Continuar com '+last.name;$('sub14').textContent=[last.race,'Nível '+(last.level||1),last.f.folderName].filter(Boolean).join(' · ')}
 function render(){
 const term=norm($('find14')?.value||''),filter=$('filter14')?.value;
 let views=rows.filter(s=>norm([s.name,s.race,s.f.folderName].join(' ')).includes(term)&&(!filter||(filter==='fav'?fav.has(s.key):s.key.startsWith(filter+':')))).sort((a,b)=>Number(fav.has(b.key))-Number(fav.has(a.key)));
 if(home)views=views.slice(0,4);
 root.innerHTML=warn.map(t=>'<p role="alert">'+t+'</p>').join('')+(views.length?'':warn.length?'':'<p>'+(rows.length?'Nenhuma ficha com esses filtros.':'Crie seu primeiro personagem em Minhas fichas.')+'</p>');
 for(const s of views){
 const box=document.createElement('article');box.className='box14 stack14';
 const portrait=typeof s.img==='string'&&/^(data:image\/|https:\/\/)/.test(s.img)?'<img alt="" class="avatar14" src="'+escapeHtml(s.img)+'">':'<span class="avatar14">'+escapeHtml(String(s.name)[0])+'</span>';
 box.innerHTML='<div class="split14"><small>'+(s.sh?'Shinigamis &amp; Hollows':'HeartSoul')+(s.f.folderName?' · '+escapeHtml(s.f.folderName):'')+'</small><button type="button" aria-label="Favoritar '+escapeHtml(s.name)+'" aria-pressed="'+fav.has(s.key)+'">'+HSIcon('star')+'</button></div><a href="'+s.url+'" class="row14">'+portrait+'<div><h3>'+escapeHtml(s.name)+'</h3><small><span>'+escapeHtml(s.race||'Raça pendente')+'</span> <span class="lv">Nível '+escapeHtml(s.level||1)+'</span></small></div></a><div class="row14"><a class="action14 strong14" href="'+s.url+'">'+(item&&s.sh?'Conferir técnica':'Abrir ficha')+'</a><a class="action14" href="combate.html?tipo='+(s.sh?'sh':'hs')+'&id='+enc(s.id)+'">Combate</a>'+(!home?'<a class="action14" href="ficha-editor.html?'+(s.sh?'tipo=sh&':'')+'id='+enc(s.id)+'">Editar</a>'+'<button data-export>Exportar</button>':'')+'</div>';
 box.querySelector('button').onclick=()=>{fav.has(s.key)?fav.delete(s.key):fav.add(s.key);set('fav',[...fav]);render()};
 box.querySelectorAll('a').forEach(a=>a.onclick=()=>set('last',s.key));
 const exp=box.querySelector('[data-export]');if(exp)exp.onclick=()=>HSVault.download(s.f,s.sh);
 HSCover(box,uid,s.key,!home);root.append(box);
 }
 }
 if(!home){$('find14').oninput=render;$('filter14').onchange=render}
 render();
}
window.HSPlayers=players;
if(home&&window.firebase)auth.onAuthStateChanged(async u=>{
 if(!u){if($('welcome14').textContent!=='Minha aventura')location.reload();return}
 let profile;try{profile=await getUserProfile(u.uid)}catch{}
 if(auth.currentUser?.uid===u.uid)players(u,profile)
});
})();
