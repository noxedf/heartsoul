let protectedBase=null,editorStopped=false,editorPending=false,draftTimer,editorWriting=false;
function sheetVersion(record){
 const {masterNotes,...fields}=record;
 return JSON.stringify(fields,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
}
async function startProtection(user,id){
 const message=document.createElement('div');message.className='hs-ui';message.innerHTML='<p role="status" id="saveStatus14">Rascunho automático neste navegador. Use Salvar ficha para enviar à nuvem.</p>';
 document.querySelector('.editor-heading').after(message);
 const status=document.getElementById('saveStatus14'),key=HSVault.draftKey(user.uid,id);
 try{
 const copy=await HSVault.read(key);
 if(copy){
 const stale=copy.base!==protectedBase;
 if(confirm('Recuperar o rascunho local de '+(copy.data.characterName||'novo personagem')+'? '+(stale?'A ficha mudou na nuvem. Para evitar sobreposição, você poderá salvar uma nova cópia.':''))){
 if(stale){editingSheetId=null;protectedBase=null;copy.data.loadedFolderId=''}
 state=HSProgress.read(copy.data);
 populateFormFromState();await initComplementosUI();
 renderAttrs();renderSkills();renderRaceGrid();renderRaceDetail();renderBackgroundDetail();renderTraitCategories('');renderChosenTraits();updateTraitPoolDisplay();updateAttrPoolDisplay();updateSkillPoolDisplay();renderResources();
 status.textContent='Rascunho recuperado. '+(stale?'O salvamento criará outra ficha.':'Salve para enviar à nuvem.');
 }else status.textContent='Versão original aberta. Ao editar, você substituirá o rascunho local.';
 }
 }catch{status.textContent='Rascunhos indisponíveis. Salve manualmente antes de sair.'}
 async function backup(){
 if(editorStopped||editorWriting||!editorPending)return;
 const previous=state;
 try{
 // Coletar em uma cópia mantém as linhas vazias e os índices do inventário na edição.
 state=structuredClone(previous);collectFormIntoState();
 const snapshot=state;state=previous;
 const bytes=new TextEncoder().encode(JSON.stringify(snapshot)).length;
 editorPending=false;
 await HSVault.keep(user.uid,id,snapshot,'Rascunho',false,protectedBase);
 status.textContent='Rascunho local salvo · '+Math.round(bytes/1000)+' KB estimados de 850 KB. '+(bytes>750000?'Reduza as imagens antes de salvar.':'Salve a ficha para sincronizar.');
 document.getElementById('editorSaveHint').textContent='Rascunho local · '+Math.round(bytes/1000)+' KB';
 }catch{state=previous;editorPending=true;status.textContent='Rascunho indisponível. Salve manualmente antes de sair.'}
 }
 function changed(e){
 if(editorStopped||editorWriting||!e.target.closest('.wizard-layout')||e.target.id==='saveBtn')return;
 editorPending=true;clearTimeout(draftTimer);draftTimer=setTimeout(backup,450);
 }
 for(const type of ['input','change','click'])document.addEventListener(type,changed,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)backup()});
 window.addEventListener('beforeunload',e=>{if(!editorStopped&&(editorPending||editorWriting)){e.preventDefault();e.returnValue=''}});
}
