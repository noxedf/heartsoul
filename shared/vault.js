window.HSVault=(()=>{
 const copies=()=>HSCloud.collection('copies');
 const ref=k=>copies().doc(HSCloud.id(k));
 const unpack=d=>{const {payload,...r}=d.data();return {...r,data:JSON.parse(payload)}};
 async function all(uid,id){
  const q=id===undefined?copies():copies().where('id','==',id);
  return (await q.get()).docs.map(unpack).filter(r=>r.uid===uid).sort((a,b)=>b.time-a.time)
 }
 const writes=new Map();
 async function del(k){await writes.get(k)?.catch(()=>{});await ref(k).delete()}
 async function read(k){const d=await ref(k).get();return d.exists?unpack(d):null}
 async function stamp(base){
  if(!base)return null;
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(base));
  return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
 }
 function put(r){
  const {data,...meta}=r;
  const task=(writes.get(r.key)||Promise.resolve()).catch(()=>{}).then(async()=>{
   meta.base=await stamp(meta.base);
   await ref(r.key).set({...meta,payload:JSON.stringify(data)})
  }).finally(()=>{if(writes.get(r.key)===task)writes.delete(r.key)});
  writes.set(r.key,task);return task
 }
 window.HSMenu84?.beforeLeave(()=>writes.size,()=>Promise.all([...writes.values()]));
 window.addEventListener('beforeunload',e=>{if(writes.size){e.preventDefault();e.returnValue=''}});
 const draftKey=(uid,id,sh=false)=>JSON.stringify([uid,sh?'shdraft':'draft',id||'new']);
 function clean(f){
 const x=JSON.parse(JSON.stringify(f));
 for(const k of ['ownerId','id','createdAt','updatedAt','masterNotes'])delete x[k];
 return x;
 }
 async function keep(uid,id,f,type='Versão',sh=false,base=null){
 const time=Date.now(),key=type==='Rascunho'?draftKey(uid,id,sh):JSON.stringify([uid,sh,id,time,Math.random()]);
 const data=sh?JSON.parse(JSON.stringify(f)):clean(f);
 await put({key,uid,id:id||null,type,sh,data,time,base});
 if(type==='Versão'){
 const prior=(await all(uid,id)).filter(r=>r.sh===sh&&r.id===id&&r.type===type);
 await Promise.all(prior.slice(5).map(r=>del(r.key)));
 }
 }
 function download(f,sh){
 const data=sh?{tipo:'shinigamis-hollows-ficha',versao:2,ficha:f}:clean(f);
 const a=document.createElement('a');a.download=String(f.characterName||f.nome||'personagem').replace(/[^\w-]/g,'_')+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 async function panel(uid,profile,el,force=false){
 if(!el.hidden&&!force){el.hidden=true;return}
 el.hidden=false;el.innerHTML='<h3>Histórico e lixeira</h3><p>Cópias privadas da sua conta. A restauração cria outra ficha, sem vínculo com campanha.</p>';
 try{
 const rows=await all(uid);
 if(!rows.length)el.insertAdjacentHTML('beforeend','<p>Nenhuma cópia da conta.</p>');
 for(const r of rows){
 const row=document.createElement('div');row.className='split14 section14';
 const draft=r.type==='Rascunho';
 row.innerHTML='<span></span><div class="row14"><button class="restore">'+(draft&&!r.sh?'Abrir editor':'Restaurar cópia')+'</button><button class="remove">Remover</button></div>';
 row.querySelector('span').textContent=r.type+' · '+(r.data.nome||r.data.characterName||'Sem nome')+' · '+new Date(r.time).toLocaleString('pt-BR');
 row.querySelector('.remove').onclick=async()=>{if(await HSMenu84.ask('Remover esta cópia da conta?')){await del(r.key);panel(uid,profile,el,true)}};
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
 }catch(err){e.target.disabled=false;HSMenu84.notice('Não foi possível restaurar a cópia. '+err.message)}
 };
 el.append(row);
 }
 }catch{el.insertAdjacentHTML('beforeend','<p>Histórico da conta indisponível.</p>')}
 }
 return {stamp,read,keep,del,draftKey,download,panel};
})();
