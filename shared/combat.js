guardPage(null,async user=>{
 const $=id=>document.getElementById(id),root=$('fight14'),esc=escapeHtml,params=new URLSearchParams(location.search);
 const sh=params.get('tipo')==='sh',id=params.get('id');
 if(!id||id.includes('/')){root.textContent='Escolha um personagem em Minhas fichas.';return}
 const key=JSON.stringify(['fight14',user.uid,sh,id]),ref=db.collection(sh?'shFichas':'hsSheets').doc(id);
 const url=sh?'ficha-view.html?tipo=sh&id='+encodeURIComponent(id):'ficha-view.html?id='+encodeURIComponent(id);
 try{
 const doc=await ref.get();if(!doc.exists)throw Error('Ficha indisponível.');
 const raw=doc.data(),f=sh?JSON.parse(raw.json):raw;
 const energy49=!sh&&!f.dcActive;
 const owner=(sh?raw.ownerUid:f.ownerId)===user.uid;
 const names={cabeca:'Cabeça',tronco:'Tronco',pernas:'Pernas',bracos:'Braços',braco_esq:'Braço esquerdo',braco_dir:'Braço direito',perna_esq:'Perna esquerda',perna_dir:'Perna direita'};
 const bars=[],skills=[],number=v=>Number.isFinite(Number(v))?Number(v):0;
 function bar(k,name,a,m){if(number(m)>0)bars.push({k,name,a:number(a??m),m:number(m)})}
 if(sh){
 const normalized=SHFicha.normalize(f);
 bar('hp','HP',f.res?.hp?.a,f.res?.hp?.m);bar('rei','Reiatsu',f.res?.rei?.a,SHFicha.resMax(normalized,'rei'));
 const rows=await fetch('shared/library-shinigamis.json').then(r=>r.json()),catalog=new Map(rows.map(x=>[x.id,x]));
 for(const [cat,entries] of Object.entries(f.cat||{}))for(const e of entries){
 const x=catalog.get(cat+'-'+e.i);if(x)skills.push({name:x.title,desc:x.info+' · '+x.text})
 }
 for(const k of ['hab','habRac','hadou','bakudo','kaido','ginTec','ceros','autorais'])for(const t of f.l?.[k]||[])if(t.nome||t.n)skills.push({name:t.nome||t.n,desc:t.desc||t.d});
 }else{
 const r=f.resources||{};
 for(const [k,h] of Object.entries(r.hp||{}))if(names[k])bar(k,names[k],h.cur,h.max);
 bar('vigor','Energia',r.vigorCur,r.vigorMax);bar('estamina','Estamina',r.estaminaCur,r.estaminaMax);
 if(energy49){
 const mod=f.controlMods49?.vontade??Math.floor(((Number(f.attributes?.vontade)||1)+(Number(f.attrManualBonus?.vontade)||0))/5);
 bar('sanity','Sanidade',r.sanityCur,10+mod);
 }
 skills.push(...(f.abilities||[]),...(f.techniques||[]));
 }
 const undead=!sh&&f.raceId==='raca-undead';
 const stamp=b=>JSON.stringify(b.map(v=>[v.k,v.a,v.m,v.margin||null,v.turns||null,v.fate||null]));
 if(!sh)for(const b of bars)if(names[b.k]){
   const h=f.resources.hp[b.k];
   for(const prop of ['margin','turns','fate'])if(h[prop]!=null)b[prop]=h[prop];
 }
 function parts(){return Object.fromEntries(model.bars.filter(b=>names[b.k]).map(b=>[b.k,{...b,cur:b.a,max:b.m}]))}
 function applyParts(hp){
   for(const b of model.bars)if(hp[b.k]){
     const p=hp[b.k];b.a=p.cur;
     for(const key of ['margin','turns','fate']){if(p[key]!=null)b[key]=p[key];else delete b[key]}
   }
 }

 const fresh=()=>({bars:structuredClone(bars),base:stamp(bars),round:1,effects:[],fav:[],log:[],mod:0});
 let model=fresh(),problem='';
 try{const prev=JSON.parse(localStorage.getItem(key));if(prev){
   if(prev.base===JSON.stringify(bars.map(v=>[v.k,v.a,v.m]))&&!bars.some(b=>b.margin))prev.base=stamp(bars);
   model=prev
 }}catch{}
 if(energy49&&!model.bars.some(b=>b.k==='sanity')&&model.base===stamp(bars.filter(b=>b.k!=='sanity'))){
 const san=bars.find(b=>b.k==='sanity');if(san)model.bars.push({...san});model.base=stamp(bars);
 }
 const rules=energy49?Combate49(f,model,skills,parts,applyParts,log):null;
 const damage=rules?Combate50(f,model,skills,parts,applyParts,rules,log,store):null;
 function store(){try{localStorage.setItem(key,JSON.stringify(model))}catch{problem='Sem espaço para salvar a sessão neste navegador.'}}
 function log(msg){model.log.unshift('R'+model.round+' · '+msg);model.log.length=Math.min(80,model.log.length);store();render()}
 const signed=n=>n>=0?'+'+n:String(n);
 function roll(label){if(rules&&!rules.canAttack())return;if(rules)rules.attack();const d=Math.floor(Math.random()*20)+1;log(label+' · '+d+' '+signed(model.mod)+' = '+(d+model.mod))}
 function render(){
 const stale=model.base!==stamp(bars);
 root.innerHTML='<div class="split14"><a href="'+url+'">← Voltar à ficha</a><button id="reset14">Reiniciar pela ficha</button></div><div class="section14"><span class="tag14">Modo de combate · Sessão local</span><h1>'+esc(f.nome||f.characterName)+'</h1><p>Somente os recursos são enviados quando você escolhe aplicar. Os contadores comuns são lembretes de duração.</p><p class="notice14" role="status">'+esc(problem||(stale?'A ficha mudou. Revise a sessão e reinicie pela ficha antes de aplicar.':''))+'</p></div>'+
 '<div class="pair14"><section class="stack14"><div class="box14"><div class="split14"><h2>Recursos</h2><label>Valor <input type="number" id="amount14" min="1" max="999999" value="'+(model.amount||1)+'" style="width:96px"></label></div>'+
 model.bars.map((b,i)=>'<div class="split14"><strong>'+esc(b.name)+' · '+b.a+' / '+b.m+'</strong><div class="row14"><button data-minus="'+i+'">− '+(b.k==='rei'||b.k==='vigor'||b.k==='estamina'||b.k==='sanity'?'Gastar':'Dano')+'</button><button data-plus="'+i+'">+ Recuperar</button></div></div><progress max="'+b.m+'" value="'+Math.max(0,b.a)+'"></progress>').join('')+
 (!sh?HSMargem.panel(parts(),undead)+(parts().cabeca?'<button type="button" id="pierce48">Crítico perfurante na cabeça</button><p>Informe em Valor o dano final do golpe, já com o crítico. Use este botão uma vez em vez de Dano.</p>':''):'')+
 (model.bars.length?'<button class="strong14" id="apply14" '+(stale?'disabled':'')+'>Aplicar recursos à ficha</button>':'<p>Configure os máximos na ficha.</p>')+'</div>'+
 (rules?rules.panel():'')+
 '<div class="box14"><h2>Ataques e habilidades</h2><div class="row14"><label>Modificador <input id="mod14" type="number" style="width:90px" value="'+model.mod+'"></label><button id="roll14">Rolar 1d20</button></div>'+
 skills.map((s,i)=>({...s,i})).sort((a,b)=>Number(model.fav.includes(b.i))-Number(model.fav.includes(a.i))).map(s=>'<details><summary>'+esc(s.name||'Habilidade')+'</summary><p>'+esc(s.desc||s.description||'')+'</p>'+(rules?rules.skill(s):'')+'<div class="row14"><button data-star="'+s.i+'" aria-pressed="'+model.fav.includes(s.i)+'">☆ Favorita</button><button data-use="'+s.i+'">Rolar ataque</button></div></details>').join('')+'</div>'+(damage?damage.panel():'')+'</section>'+
 '<section><div class="box14"><div class="split14"><h2>Rodada '+model.round+'</h2><button id="next14">Avançar →</button></div><form class="stack14" id="effect14"><select aria-label="Tipo de contador" id="type14"><option>Efeito</option><option>Transformação</option><option>Recarga</option></select><input id="name14" placeholder="Nome" aria-label="Nome do efeito" required maxlength="90"><div class="row14"><label>Turnos <input style="width:86px" id="turns14" type="number" min="1" max="999" value="1" required></label><button>Adicionar</button></div></form>'+
 model.effects.map((x,i)=>'<div class="split14"><span>'+esc(x.name)+' · '+x.turns+'</span><button data-end="'+i+'">Encerrar</button></div>').join('')+'</div><div class="box14 section14"><h2>Registro</h2>'+model.log.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div></section></div>';
 $('amount14').oninput=e=>model.amount=Math.max(1,Math.min(999999,Math.floor(number(e.target.value))));
 $('mod14').oninput=e=>{model.mod=Math.trunc(number(e.target.value));store()};
 $('roll14').onclick=()=>roll('Ataque');
 $('reset14').onclick=()=>{if(confirm('Descartar esta sessão local e recarregar os valores da ficha?')){localStorage.removeItem(key);location.reload()}};
 $('next14').onclick=()=>{if(rules&&!rules.next())return;model.round++;const ended=model.effects.filter(x=>--x.turns<=0);model.effects=model.effects.filter(x=>x.turns>0);const ticks=damage?damage.tick():[];log([ended.length?'Fim de '+ended.map(x=>x.name).join(', '):'Início da rodada',...ticks].join(' · '))};
 $('effect14').onsubmit=e=>{e.preventDefault();const name=$('type14').value+' · '+$('name14').value;model.effects.push({name,turns:+$('turns14').value});log(name)};
 if(rules)rules.bind();if(damage)damage.bind();
 if($('apply14'))$('apply14').onclick=apply;
 }
 root.onclick=e=>{
 const d=e.target.closest('button')?.dataset;if(!d)return;
 if(rules&&d.e49){try{rules.press(d.e49)}catch(err){alert(err.message)}return}
 if(!sh){
   const hp=parts();
   try{
     if(d.margin){
       const act=HSMargem.ask(e.target.closest('button'));if(!act)return;
       const msg=HSMargem.resolve(hp,d.region,act,undead);applyParts(hp);log(msg);return;
     }
     const crit=e.target.id==='pierce48', b=crit?model.bars.find(v=>v.k==='cabeca'):model.bars[d.minus??d.plus];
     if(b&&hp[b.k]){
       const old=b.a;
       HSMargem.change(hp,b.k,(d.plus!=null?1:-1)*(model.amount||1),undead,crit);
       applyParts(hp);if(rules)rules.damage(b,old);log((crit?'Crítico perfurante · ':'')+b.name+' '+signed(b.a-old));return;
     }
   }catch(err){alert(err.message);return}
 }
 if('minus'in d||'plus'in d){const b=model.bars[d.minus??d.plus],old=b.a;b.a=Math.max(0,Math.min(b.m,b.a+(d.plus!=null?1:-1)*(model.amount||1)));log(b.name+' '+signed(b.a-old))}
 if('use'in d)roll(skills[d.use].name);
 if('star'in d){const i=+d.star;model.fav=model.fav.includes(i)?model.fav.filter(n=>n!==i):[...model.fav,i];store();render()}
 if('end'in d)log('Fim de '+model.effects.splice(+d.end,1)[0].name);
 };
 async function apply(){
 if(model.base!==stamp(bars)||!confirm('Atualizar os recursos deste personagem na nuvem?'))return;
 root.inert=true;
 try{
 const edited=structuredClone(sh?f.res:f.resources);
 for(const b of model.bars){if(sh)edited[b.k].a=b.a;else if(names[b.k]){
 const part=edited.hp[b.k];part.cur=b.a;
 for(const prop of ['margin','turns','fate']){if(b[prop]!=null)part[prop]=b[prop];else delete part[prop]}
 }else edited[b.k+'Cur']=b.a}
 if(rules){edited.vigorLoss=rules.s.loss;const energy=model.bars.find(b=>b.k==='vigor');if(energy)edited.vigorMax=energy.m}
 const spiritJSON=sh?JSON.stringify({...f,res:edited,atualizado:Date.now()}):null;
 await db.runTransaction(async tx=>{
 const live=(await tx.get(ref)).data();
 if(!live||(sh?live.json!==raw.json:JSON.stringify(live.resources)!==JSON.stringify(f.resources)))throw Error('Os recursos mudaram. Recarregue antes de aplicar.');
 if(sh)tx.update(ref,{json:spiritJSON,updatedAt:Date.now()});
 else tx.update(ref,{resources:edited,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
 });
 if(owner)await HSVault.keep(user.uid,id,f,'Versão',sh).catch(()=>{});
 if(sh){f.res=edited;raw.json=spiritJSON}else f.resources=edited;
 bars.splice(0,bars.length,...structuredClone(model.bars));
 problem='Recursos aplicados à ficha.';model.base=stamp(model.bars);log('Recursos aplicados à ficha');
 }catch(err){problem=err.message;render()}finally{root.inert=false}
 }
 render();
 }catch(err){root.textContent='Não foi possível abrir o combate. '+err.message}
});
