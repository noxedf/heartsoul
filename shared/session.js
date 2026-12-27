window.HSSession=async function(uid,sheets){
 const el=document.getElementById('session14'),esc=escapeHtml,$=id=>document.getElementById(id);
 const key=JSON.stringify(['session14',uid,currentFolderFilter]);
 try{await HSCloud.load(key)}catch{el.textContent='Sessão indisponível. Confira a conexão e as regras do Firestore.';return}
 if(key!==JSON.stringify(['session14',uid,currentFolderFilter]))return;
 let model={round:1,actors:[],notes:'',logs:[]},templates=[];
 try{model=JSON.parse(HSCloud.getItem(key))||model}catch{}
 function save(){try{HSCloud.setItem(key,JSON.stringify(model))}catch{$('message14').textContent='Sem espaço para salvar a sessão da conta.'}}
 function order(persist=true){model.actors.sort((a,b)=>b.init-a.init);if(persist)save();
 $('order14').innerHTML=model.actors.map((a,i)=>'<div class="split14"><b>'+esc(a.name)+' · '+a.init+'</b><button type="button" data-out="'+i+'">Remover</button></div>').join('');
 $('round14').textContent='Rodada '+model.round;
 $('logs14').innerHTML=model.logs.map(x=>'<p>'+esc(x)+'</p>').join('');
 }
 const choices=sheets.filter(f=>!currentFolderFilter||f.folderId===currentFolderFilter);
 el.innerHTML='<details class="box14" style="margin-bottom:20px"><summary>Conduzir sessão · '+choices.length+(choices.length===1?" ficha":" fichas")+'</summary><p>Use o filtro de campanha abaixo para separar os encontros. Notas e iniciativa ficam na sua conta. O HP exibido é a soma das partes do corpo.</p><div class="pair14"><section><h3>Grupo e recompensas</h3><div class="stack14">'+choices.map((f,i)=>{
 const progress=HSProgress.read(f),r=f.resources||{},parts=Object.values(r.hp||{}),sum=k=>parts.reduce((a,p)=>a+(Number(p?.[k])||0),0);
 return '<label><input type="checkbox" data-recipient="'+i+'"> <b>'+esc(f.characterName)+'</b> · HP '+sum('cur')+'/'+sum('max')+' · Energia '+(+r.vigorCur||0)+'/'+(+r.vigorMax||0)+' · Nível '+progress.level+' · '+progress.xp+' XP <small id="gain47-'+i+'"></small></label>';
 }).join('')+'</div><div class="row14 section14"><button id="all14">Selecionar todos</button><button id="refresh14">Atualizar recursos</button></div><form id="award14" class="stack14"><label>Recompensa<select id="source47"><option>XP manual</option><option>Inimigo</option><option>Missão</option><option>Arco</option><option>Interpretação</option></select></label><label id="kindWrap47">Categoria<select id="kind47"></select></label><label id="enemyWrap47">Nível do inimigo<input id="enemy47" type="number" min="1" max="100" value="1" required></label><label id="manual47"><span id="range47">XP por personagem</span> <input type="number" min="0" max="999999" value="0" required id="xp14"></label><input id="gift14" placeholder="Item opcional para cada personagem" aria-label="Item" maxlength="120"><button>Distribuir aos selecionados</button></form></section>'+
 '<section><div class="split14"><h3 id="round14"></h3><button id="advance14">Próxima rodada</button></div><div id="order14"></div><form id="initiative14" class="stack14"><input id="actor14" data-list84="names14" maxlength="90" required placeholder="Personagem ou criatura" aria-label="Participante"><datalist id="names14">'+choices.map(f=>'<option value="'+esc(f.characterName)+'"></option>').join('')+'</datalist><div class="row14"><label>Iniciativa <input style="width:100px" required type="number" id="init14" value="0"></label><button>Incluir</button></div></form><p id="bestiary14"></p></section></div>'+
 '<p id="message14" class="notice14" role="status"></p><label>Notas privadas desta sessão<textarea style="width:100%" rows="4" id="notes14"></textarea></label><div class="row14"><button id="finish14">Registrar e encerrar sessão</button></div><details><summary>Últimas sessões</summary><div id="logs14"></div></details></details>';
 order(false);$('notes14').value=model.notes;$('notes14').oninput=e=>{model.notes=e.target.value;save()};
 $('order14').onclick=e=>{if(e.target.hasAttribute('data-out')){model.actors.splice(+e.target.dataset.out,1);order()}};
 $('advance14').onclick=()=>{model.round++;order()};
 $('initiative14').onsubmit=e=>{e.preventDefault();model.actors.push({name:$('actor14').value,init:+$('init14').value});order();e.target.reset()};
 $('finish14').onclick=async ()=>{if(await HSMenu84.ask('Arquivar notas e reiniciar a ordem de iniciativa?')){
 model.logs.unshift(new Date().toLocaleString('pt-BR')+' · '+model.round+' rodada(s) · '+model.actors.map(x=>x.name).join(', ')+' · '+model.notes);
 model.logs=model.logs.slice(0,30);model.actors=[];model.round=1;model.notes=$('notes14').value='';order()}};
 $('all14').onclick=()=>{const checks=[...el.querySelectorAll('[data-recipient]')],v=checks.some(x=>!x.checked);checks.forEach(x=>x.checked=v)};
 $('refresh14').onclick=async()=>{await reloadSheets();el.querySelector('details').open=true};
 const p=HSProgress, source=$('source47'),kind=$('kind47'),enemy=$('enemy47'),manual=$('xp14');
 const kinds=[{},p.threats,p.missions,p.arcs,p.deeds];
 function reward(f){
   const level=p.read(f).level;
   if(source.selectedIndex===1)return p.enemy(level,enemy.value,kind.value);
   if(source.selectedIndex===3)return level===100?0:Math.floor(p.need(level)*p.arcs[kind.value]/100);
   return +manual.value;
 }
 function preview(){
   choices.forEach((f,i)=>{
     const gain=reward(f),s=p.read(f);
     $('gain47-'+i).textContent=gain>0?' → +'+gain+' XP · nível '+p.advance({...s,xp:s.xp+gain}).level:'';
   });
 }
 function category(){
   const i=source.selectedIndex,range=kinds[i][kind.value];
   manual.disabled=i===1||i===3;enemy.disabled=i!==1;
   $('manual47').style.display=manual.disabled?'none':'';
   $('kindWrap47').style.display=i?'':'none';
   $('enemyWrap47').style.display=enemy.disabled?'none':'';
   manual.min=Array.isArray(range)?range[0]:0;manual.max=Array.isArray(range)?range[1]:999999;
   manual.value=manual.min;
   $('range47').textContent=Array.isArray(range)?'XP por personagem ('+range.join(' a ')+')':'XP por personagem';
   preview();
 }
 function pickSource(){
   kind.replaceChildren(...Object.keys(kinds[source.selectedIndex]).map(k=>new Option(k,k)));
   if(source.selectedIndex===1)kind.value='Comum';
   category();
 }
 source.onchange=pickSource;kind.onchange=category;manual.oninput=enemy.oninput=preview;pickSource();
 $('award14').onsubmit=async e=>{
 e.preventDefault();
 const targets=[...el.querySelectorAll('[data-recipient]:checked')].map(c=>choices[+c.dataset.recipient]);
 const awards=targets.map(reward),item=$('gift14').value.trim(),msg=$('message14');
 if(!targets.length||(!awards.some(x=>x>0)&&!item)){msg.textContent='Selecione as fichas e informe o XP ou o item.';return}
 if(!await HSMenu84.ask('Confirmar recompensas?'+targets.map((x,i)=>'\n'+x.characterName+' · '+awards[i]+' XP'+(item?' e 1 × '+item:'')).join('')))return;
 const form=e.target;form.inert=true;
 try{
 await db.runTransaction(async tx=>{
 const refs=targets.map(f=>db.collection('hsSheets').doc(f.id)),snaps=await Promise.all(refs.map(r=>tx.get(r)));
 snaps.forEach((s,i)=>{
 const f=s.data();if(!f||f.folderId!==targets[i].folderId||f.ownerId!==targets[i].ownerId||!(f.masterId===uid||f.ownerId===uid))throw Error('O grupo mudou. Atualize as fichas.');
 const payload={updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 if(p.read(f).level!==p.read(targets[i]).level)throw Error('O nível mudou. Atualize as fichas.');
 if(awards[i])payload.xp=Math.max(0,+f.xp||0)+awards[i];
 if(item)payload.inventoryItems=[...(f.inventoryItems||(f.inventory?[f.inventory]:[])),{name:item,qty:1,weight:0}];
 tx.update(refs[i],payload);
 });
 });
 form.reset();pickSource();msg.textContent='Recompensas entregues.';
 try{await reloadSheets();el.querySelector('details').open=true;$('message14').textContent='Recompensas entregues a '+targets.length+(targets.length===1?' personagem.':' personagens.')}catch{msg.textContent='Recompensas entregues. Recarregue para atualizar o painel.'}
 }catch(err){msg.textContent='Distribuição cancelada. '+err.message}finally{form.inert=false}
 };
 const list=$('names14'),info=$('bestiary14');
 try{templates=await fetchNpcTemplates(uid);
 templates.forEach(t=>list.append(new Option(t.name+' · '+npcLibTotalHp(t)+' HP',t.name)));
 info.textContent=templates.length?templates.length+' criaturas do bestiário disponíveis na lista.':'Cadastre criaturas nas configurações da mesa.';
 }catch{info.textContent='Bestiário indisponível. Você pode digitar o nome da criatura.'}
};
