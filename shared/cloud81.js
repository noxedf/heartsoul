// Cache volátil por página. Somente o Firestore mantém dados entre visitas.
window.HSCloud=(()=>{
 const values=new Map(),pending=new Map(),failed=new Set();
 let uid,db,auth,resolve,loaded=false;
 const ready=new Promise(r=>resolve=r);
 function warn(message){
  let el=document.getElementById('cloudWarning81');
  if(!el){
   el=document.createElement('div');el.id='cloudWarning81';el.role='alert';
   el.style.cssText='position:fixed;bottom:10px;left:5%;max-width:90%;padding:12px;background:#431937;color:white;z-index:2147483647;border-radius:10px';
   document.body.append(el)
  }
  el.textContent=message
 }
 function collection(group){
  if(!uid||auth.currentUser?.uid!==uid)throw Error('Entre na sua conta para salvar.');
  return db.collection('hsPrivate/'+uid+'/'+group)
 }
 const id=k=>'k'+encodeURIComponent(k);
 function connect(a,d){
  auth=a;db=d;
  if(!a){resolve();return}
  a.onAuthStateChanged(async u=>{
   if(loaded){if(uid!==u?.uid&&!location.pathname.endsWith('/login.html')){values.clear();location.reload()}return}
   uid=u?.uid;
   try{
    if(uid){
     const snap=await collection('preferences').get();
     snap.forEach(doc=>{const {key,value}=doc.data();values.set(key,value)});
    }
   }catch{warn('Não foi possível carregar as preferências da conta. Confira a conexão e as regras do Firestore.')}
   finally{loaded=true;resolve()}
  });
 }
 async function load(key){
  await ready;
  if(pending.has(key))return;
  const snap=await collection('sessions').doc(id(key)).get();
  if(!pending.has(key)){
   if(snap.exists)values.set(key,snap.data().value);else values.delete(key)
  }
 }
 function write(key,v){
  const value=v===null?null:String(v);
  if(uid&&values.get(key)===value&&!failed.has(key))return pending.get(key)||Promise.resolve(true);
  if(value===null)values.delete(key);else values.set(key,value);
  const session=/^\["(fight14|session14)"/.test(key);
  const prev=pending.get(key);
  const task=(async()=>{
   await ready;
   if(session&&value!==null)await new Promise(r=>setTimeout(r,320));
   if(prev)await prev;
   if(pending.get(key)!==task)return false;
   if(!uid){warn('Entre na sua conta para manter as alterações entre visitas.');return false}
   const ref=collection(session?'sessions':'preferences').doc(id(key));
   if(value===null)await ref.delete();else await ref.set({key,value});
   failed.delete(key);return true
  })().catch(()=>{failed.add(key);warn('Alterações não sincronizadas. Confira a conexão e as regras do Firestore.');return false})
   .finally(()=>{if(pending.get(key)===task)pending.delete(key)});
  pending.set(key,task);return task
 }
 window.HSMenu84?.beforeLeave(()=>pending.size||failed.size,()=>Promise.all([...pending.values()]));
 window.addEventListener('beforeunload',e=>{if(pending.size||failed.size){e.preventDefault();e.returnValue=''}});
 return {ready,connect,collection,id,load,getItem:k=>values.get(k)??null,setItem:write,removeItem:k=>write(k,null)};
})();
