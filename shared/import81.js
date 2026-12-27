// Importação opcional da v80. Nunca grava nem remove dados no armazenamento antigo.
(()=>{
 const button=document.getElementById('import81');
 function oldCopies(uid){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('hs-backups-14');
   request.onupgradeneeded=()=>{request.transaction.abort();resolve([])};
   request.onerror=()=>reject(request.error);
   request.onsuccess=()=>{
    const db=request.result;
    if(!db.objectStoreNames.contains('copies')){db.close();return resolve([])}
    const read=db.transaction('copies','readonly').objectStore('copies').index('user').getAll(uid);
    read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(read.error);db.close()
   }
  })
 }
 button.onclick=async()=>{
  await HSCloud.ready;
  const uid=auth.currentUser?.uid;if(!uid||!await HSMenu84.ask('Importar os rascunhos, histórico, favoritos e sessões desta conta? Os dados existentes na nuvem serão preservados.'))return;
  button.disabled=true;
  let count=0;
  try{
   const common=await HSMenu84.ask('Incluir também tema, ajustes da mesa, favoritos e histórico dos livros? Na versão antiga esses dados podiam ser compartilhados por todos que usavam este navegador.');
   for(const key of Object.keys(localStorage)){
    let tuple;try{tuple=JSON.parse(key)}catch{}
    const session=Array.isArray(tuple)&&tuple[1]===uid&&['fight14','session14'].includes(tuple[0]);
    const own=key==='hs14:'+uid+':fav'||key==='hs14:'+uid+':last'||(Array.isArray(tuple)&&tuple[0]==='cover14'&&tuple[1]===uid);
    const shared=/^(heartsoul-theme-v1|heartsoul_(sidePanelCollapsed|subPanelCollapsed|retractPanels|diceLogCollapsed)|hsMasterSystem|hsPatchNotesSeen|livroSidebarCollapsed|livroFontStep|shSidebarCollapsed|shFontStep|murim-theme|mesaSnapGrid|mesaMetersPerCell|mesaColor_.+|hs21:fold:.*|books(14|15)-.+)$/.test(key);
    if(!session&&!own&&!(common&&shared))continue;
    const ref=HSCloud.collection(session?'sessions':'preferences').doc(HSCloud.id(key));
    const value=localStorage.getItem(key);
    if(value!==null&&await db.runTransaction(async tx=>{
     if((await tx.get(ref)).exists)return false;
     tx.set(ref,{key,value});return true
    }))count++
   }
   for(const r of await oldCopies(uid)){
    if(r.uid!==uid)continue;
    const ref=HSCloud.collection('copies').doc(HSCloud.id(r.key));
    const {data,...meta}=r;meta.base=await HSVault.stamp(r.base);
    if(await db.runTransaction(async tx=>{
     if((await tx.get(ref)).exists)return false;
     tx.set(ref,{...meta,payload:JSON.stringify(data)});return true
    }))count++
   }
   await HSMenu84.message('Importação concluída. Novos registros na conta: '+count+'.');location.reload()
  }catch{HSMenu84.notice('Importação incompleta. Registros importados: '+count+'. Verifique as permissões do navegador e do Firestore e tente novamente.')}
  finally{button.disabled=false}
 }
})();
