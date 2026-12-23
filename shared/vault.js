// A recuperação local nunca regrava o documento original.
window.HSVault=(()=>{
 let opening;
 function request(mode,run){
 if(!opening) opening=new Promise((ok,no)=>{
 const req=indexedDB.open('hs-backups-14',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('copies',{keyPath:'key'}).createIndex('user','uid');
 req.onerror=()=>no(req.error);req.onsuccess=()=>ok(req.result);
 });
 return opening.then(database=>new Promise((ok,no)=>{
 const tx=database.transaction('copies',mode),r=run(tx.objectStore('copies'));
 tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error);tx.onerror=()=>no(tx.error);
 }));
 }
 const all=uid=>request('readonly',s=>s.index('user').getAll(uid)).then(rows=>rows.sort((a,b)=>b.time-a.time));
 const del=k=>request('readwrite',s=>s.delete(k));
 const read=k=>request('readonly',s=>s.get(k));
 const draftKey=(uid,id,sh=false)=>JSON.stringify([uid,sh?'shdraft':'draft',id||'new']);
 function clean(f){
 const x=JSON.parse(JSON.stringify(f));
 for(const k of ['ownerId','id','createdAt','updatedAt','masterNotes'])delete x[k];
 return x;
 }
 async function keep(uid,id,f,type='Versão',sh=false,base=null){
 const time=Date.now(),key=type==='Rascunho'?draftKey(uid,id,sh):JSON.stringify([uid,sh,id,time,Math.random()]);
 const data=sh?JSON.parse(JSON.stringify(f)):clean(f);
 await request('readwrite',s=>s.put({key,uid,id,type,sh,data,time,base}));
 if(type==='Versão'){
 const prior=(await all(uid)).filter(r=>r.sh===sh&&r.id===id&&r.type===type);
 await Promise.all(prior.slice(5).map(r=>del(r.key)));
 }
 }
 function download(f,sh){
 const data=sh?{tipo:'shinigamis-hollows-ficha',versao:2,ficha:f}:clean(f);
 const a=document.createElement('a');a.download=String(f.characterName||f.nome||'personagem').replace(/[^\w-]/g,'_')+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 async function panel(uid,profile,el,force=false){
 if(!el.hidden&&!force){el.hidden=true;return}
 el.hidden=false;el.innerHTML='<h3>Histórico e lixeira</h3><p>Cópias deste navegador. Limpar os dados do site apaga as cópias. A restauração cria outra ficha, sem vínculo com campanha.</p>';
 try{
 const rows=await all(uid);
 if(!rows.length)el.insertAdjacentHTML('beforeend','<p>Nenhuma cópia local.</p>');
 for(const r of rows){
 const row=document.createElement('div');row.className='split14 section14';
 const draft=r.type==='Rascunho';
 row.innerHTML='<span></span><div class="row14"><button class="restore">'+(draft&&!r.sh?'Abrir editor':'Restaurar cópia')+'</button><button class="remove">Remover</button></div>';
 row.querySelector('span').textContent=r.type+' · '+(r.data.nome||r.data.characterName||'Sem nome')+' · '+new Date(r.time).toLocaleString('pt-BR');
 row.querySelector('.remove').onclick=async()=>{if(confirm('Remover esta cópia local?')){await del(r.key);panel(uid,profile,el,true)}};
 row.querySelector('.restore').onclick=async e=>{
 if(draft&&!r.sh){location.href='ficha-editor.html'+(r.id?'?id='+encodeURIComponent(r.id):'');return}
 e.target.disabled=true;
 try{
 if(auth.currentUser?.uid!==uid)throw Error('Sessão encerrada');
 if(r.sh){
 const ref=db.collection('shFichas').doc();await ref.set({ownerUid:uid,ownerName:profile.name||'Jogador',updatedAt:Date.now(),json:JSON.stringify({...r.data,id:ref.id,atualizado:Date.now()})});
 location.href='ficha-view.html?tipo=sh&id='+ref.id;
 }else{
 const now=firebase.firestore.FieldValue.serverTimestamp();
 const ref=await db.collection('hsSheets').add({...clean(r.data),ownerId:uid,createdAt:now,updatedAt:now,folderName:null,folderId:null,masterId:null});
 location.href='ficha-view.html?id='+ref.id;
 }
 }catch(err){e.target.disabled=false;alert('Não foi possível restaurar a cópia. '+err.message)}
 };
 el.append(row);
 }
 }catch{el.insertAdjacentHTML('beforeend','<p>Armazenamento local indisponível.</p>')}
 }
 return {read,keep,del,draftKey,download,panel};
})();
