window.Store58=(()=>{
 const H=HS58,B=Book56;
 const ref=id=>db.collection('hsSheets').doc(id);
 const table=()=>typeof curTable!=='undefined'&&curTable?.id&&typeof liveTokens!=='undefined'?curTable.id:'';
 const owner=()=>!!table()&&isTableOwner();
 const tokens=()=>db.collection('hsTables').doc(table()).collection('tokens');
 
 const live=(x,sid,revision)=>({...B.encode(x.body,curUser.uid,'live',revision),table56:table(),sheet58:sid,bond58:x.id,model56:''});
 const prepared=(s,id)=>({...s,id,codex58:s.codex58||H.empty(),resources:s.resources||{}});
 async function read(id){
  const data=(await ref(id).get()).data();if(!data||data.dcActive)throw Error('Selecione uma ficha de HeartSoul acessível.');
  return prepared(data,id)
 }
 function size(s){if(new Blob([JSON.stringify(s)]).size>925000)throw Error('Ficha grande demais. Reduza o tamanho das imagens dos vínculos.')}
 // Todas as leituras precedem as escritas. O estado da instância prevalece sobre a cópia anterior.
 async function save(id,rev,fn,round=false){
  const tab=table();let result;
  await db.runTransaction(async tx=>{
   const raw=(await tx.get(ref(id))).data();if(!raw||raw.dcActive){if(round)return;throw Error('Ficha indisponível.')}
   const s=prepared(raw,id),b=s.codex58;
   if(round&&!b.list.some(H.isOn))return;
   if(round&&b.list.some(x=>x.token&&x.table!==tab))throw Error('Existe um vínculo em outra mesa. Avance a iniciativa por lá.');
   if(rev!=null&&rev!==b.rev)throw Error('Registro alterado. Atualize o painel.');
   const current=new Map(),can=owner();
   const hero=tab&&Object.values(liveTokens).find(t=>t.sheetId===id&&(can||t.ownerId===curUser.uid));
   const heroRef=hero?tokens().doc(hero.id):null;
   const heroState=heroRef?(await tx.get(heroRef)).data():null;
   for(const x of b.list)if(x.token){
    if(x.table!==tab||!can)continue;
    const tr=tokens().doc(x.token),pr=B.templates().doc(x.token);
    const t=(await tx.get(tr)).data(),p=(await tx.get(pr)).data();
    if(!t||!p||t.sheet58!==id||t.bond58!==x.id||p.sheet58!==id||p.bond58!==x.id||p.table56!==tab||p.kind56!=='live')throw Error('Token vinculado inconsistente. Verifique a cena.');
    x.body=B.decode(p);current.set(x.id,{tr,pr,p,t})
   }
   const before=JSON.stringify(s.resources),linked=b.list.filter(x=>x.token&&!current.has(x.id)).map(x=>[x.id,JSON.stringify(x)]);
   if(fn(s)===false){result=s;return}
   if(table()!==tab)throw Error('A mesa mudou. Reabra o painel.');
   for(const [key,v] of linked){
    const x=b.list.find(z=>z.id===key);
    if(JSON.stringify(x)!==v&&(!x||JSON.stringify({...x,request:undefined})!==JSON.stringify({...JSON.parse(v),request:undefined})))throw Error('Peça ao mestre da mesa vinculada para alterar a criatura em cena.')
   }
   
   for(const x of b.list){
    if(!H.creature(x))continue;
    const row=current.get(x.id);
    if(row&&!H.isOn(x)){
     tx.delete(row.pr);tx.delete(row.tr);tx.delete(initiativeRef().doc(x.token));
     if(x.group&&!b.list.some(y=>y!==x&&y.group===x.group&&H.isOn(y)))tx.delete(initiativeRef().doc(x.group));
     delete x.token;delete x.table;delete x.group;
    }else if(row){
     const encoded=live(x,id,row.p.rev56+1);
     if(encoded.payload56!==row.p.payload56){
      tx.set(row.pr,encoded);tx.update(row.tr,{...HS56.project(x.body),updatedAt:B.stamp()})
     }
    }else if(x.enter){
     if(!can)throw Error('O mestre precisa confirmar a entrada na mesa.');
     delete x.enter;
     const tr=tokens().doc(),c=x.body;x.table=tab;x.token=tr.id;
     const nearby=Object.values(liveTokens).find(t=>t.sheetId===id);
     const tok={...HS56.project(c),sheet58:id,bond58:x.id,ownerId:curUser.uid,npc:true,sceneId:curTable.activeSceneId||null,color:'#489788',x:Math.min(.95,(nearby?.x??.45)+.04),y:nearby?.y??.45,updatedAt:B.stamp()};
     tx.set(tr,tok);tx.set(B.templates().doc(x.token),live(x,id,1));
     if(x.initiative!=='Sem iniciativa'){
      const prior=x.initiative==='Coletiva'&&b.list.find(y=>y!==x&&y.group&&y.table===tab&&H.isOn(y)&&y.squad===x.squad);
      const key=prior?.group||(x.initiative==='Coletiva'?'grupo58_'+tr.id:tr.id);
      if(x.initiative==='Coletiva')x.group=key;
      if(!prior){
       const mod=Math.floor(HS56.effectStats(c)[6]/5);
       tx.set(initiativeRef().doc(key),{name:x.group?x.squad||'Grupo de invocações':tok.name,tokenId:x.group?null:tr.id,by:curUser.uid,mod,value:HS56.die(20)+mod,kind:'npc'})
      }
     }
    }
   }
   if(heroState?.sheetId===id)tx.update(heroRef,{requests58:b.list.filter(x=>x.request||x.pending).length,updatedAt:B.stamp()});
   b.rev++;size(s);
   tx.update(ref(id),{codex58:b,...(JSON.stringify(s.resources)!==before?{resources:s.resources}:{}),updatedAt:B.stamp()});result=s
  });return result
 }
 async function round(code){
  const seen=new Set(),bad=[];
  for(const t of Object.values(liveTokens)){
   if(!t.sheetId||seen.has(t.sheetId)||!isTokenInActiveScene(t))continue;
   seen.add(t.sheetId);
   try{await save(t.sheetId,null,s=>H.tick(s,code),true)}catch(e){bad.push(t.name+' · '+e.message)}
  }
  if(bad.length)HSMenu84.notice('Confira os vínculos.\n'+bad.join('\n'))
 }
 // Segredos nunca são serializados no documento da ficha nem no token.
 async function secrets(id,uid){
  const snap=await B.templates().where('ownerId','==',uid).get();
  return snap.docs.map(d=>({...d.data(),key:d.id})).filter(t=>t.kind56==='secret58'&&t.sheet58===id)
 }
 async function secret(id,uid,v,old){
  const data={kind56:'secret58',ownerId:uid,sheet58:id,private58:v,updatedAt:B.stamp()};
  if(old)await B.templates().doc(old.key).update(data);else await B.templates().add(data)
 }
 return {table,owner,read,save,round,secret,secrets,size}
})();
