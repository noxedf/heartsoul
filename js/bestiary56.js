window.Book56=(()=>{
 const H=HS56,E=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
 const btn=(id,text,primary=false)=>`<button type="button" data-do="${E(id)}" class="${primary?'primary56':''}">${E(text)}</button>`;
 const grid=x=>'<div class="grid56">'+x+'</div>',line=x=>'<div class="line56">'+x+'</div>';
 const section=(title,html,open=false)=>`<details ${open?'open':''}><summary>${E(title)}</summary>${html}</details>`;
 function field(k,label,v,t='text'){
   const id='data-k="'+E(k)+'"';
   const input=Array.isArray(t)?`<select ${id}>${t.map(x=>'<option '+(String(v)===String(x)?'selected':'')+'>'+E(x)+'</option>').join('')}</select>`:t==='area'?`<textarea ${id} maxlength="5000">${E(v)}</textarea>`:t==='check'?`<input type="checkbox" ${id} ${v?'checked':''}>`:`<input ${id} type="${t==='n'||t==='signed'||t==='float'?'number':'text'}" ${t==='n'?'min="0"':''} step="any" maxlength="240" value="${E(v)}">`;
   return '<label>'+(t==='check'?input+' '+E(label):E(label)+input)+'</label>'
 }
 const val=el=>el.type==='checkbox'?el.checked:el.type==='number'&&el.value!==''?Number(el.value):el.value;
 const collect=root=>Object.fromEntries([...root.querySelectorAll('[data-k]')].map(x=>[x.dataset.k,val(x)]));
 function modal(title){
  const d=document.createElement('dialog');d.className='b56';d.setAttribute('aria-label',title);
  document.body.append(d);d.onclose=()=>d.remove();d.showModal();
  d.draw=(html,foot='',head='')=>{
    d.innerHTML=`<header><div class="line56"><div class="push56"><small>HEARTSOUL</small><h2>${E(title)}</h2></div>${btn('close','Fechar ×')}</div>${head}</header><main><output role="status"></output>${html}</main>${foot?'<footer>'+foot+'</footer>':''}`;
  };
  d.say=(s,bad=false)=>{const x=d.querySelector('output');if(!x)return;x.className=bad?'bad56':'';x.textContent=s;x.scrollIntoView({block:'nearest'})};
  d.onclick=async e=>{
    const b=e.target.closest('[data-do]');if(!b||d.busy)return;
    const [id,...args]=b.dataset.do.split(':');
    if(id==='close'){d.close();return}
    d.busy=true;b.disabled=true;
    try{await d.act(id,...args)}catch(err){d.say(err.message,true)}finally{d.busy=false;b.disabled=false}
  };return d
 }
 const stamp=()=>firebase.firestore.FieldValue.serverTimestamp();
 const templates=()=>db.collection('hsNpcTemplates');
 const decode=t=>{const c=JSON.parse(t.payload56);for(const k of ["weights","stats"])if(c[k]?.length===6)c[k].push(...(k==="weights"?[3,3]:[1,1]));return c};
 const encode=(c,uid,kind='model',rev=1)=>{const payload56=JSON.stringify(c);
   if(new Blob([payload56]).size>850000)throw Error('Modelo muito grande. Reduza a imagem ou o histórico.');
   return {name:c.name||'Criatura',ownerId:uid,kind56:kind,rev56:rev,payload56,updatedAt:stamp()}
 };
 function validate(c){
   if(!c.name?.trim()||!c.parts.length||!c.parts.every(p=>p.name?.trim()&&p.max>0))throw Error('Informe nome, regiões e máximos de HP positivos.');
   for(const xs of [c.parts,c.resources,c.phases])if(new Set(xs.map(x=>x.name)).size!==xs.length)throw Error('Use nomes diferentes para regiões, fases e reservas.');
   if(c.level<1||c.level>100||!Number.isInteger(c.level))throw Error('O nível deve estar entre 1 e 100.');
   for(const p of c.parts){p.cur=Math.min(p.max,Math.max(p.vital&&c.margin?-999999:0,H.num(p.cur)));p.armorNow=H.clamp(p.armorNow,0,p.armor);p.naturalNow=H.clamp(p.naturalNow,0,p.natural)}
   for(const r of c.resources)r.cur=H.clamp(r.cur,0,r.max);
   c.shieldNow=H.clamp(c.shieldNow,0,c.shield);c.barrierNow=H.clamp(c.barrierNow,0,c.barrier);
   if(c.image&&!/^data:image\/(png|jpeg|webp);base64,/i.test(c.image))throw Error('Use imagem PNG, JPEG ou WebP.');
 }
 const groups={
 parts:['Anatomia',{name:'Região',vital:['Vital','check'],base:['HP inicial','n'],growth:['Crescimento',['Normal','Nulo','Reduzido','Ampliado','Personalizado']],plus:['Extra por DV ou total fixo','n'],max:['HP máximo','n'],cur:['HP atual','signed'],armor:['Armadura artificial','n'],armorNow:['Artificial atual','n'],natural:['Proteção natural','n'],naturalNow:['Natural atual','n'],shellBase:['Base evolutiva','n'],shellDie:['Dado a cada 10 níveis','n'],regen:['Regeneração por ativação','n'],effect:'Consequência da perda',material:'Material / recuperação'}],
 resources:['Reservas',{name:'Reserva',attr:['Atributo',H.attrs],base:['Dado inicial','n'],die:['Dado de crescimento','n'],extra:['Dados adicionais','n'],fixed:['Máximo manual','check'],max:['Máximo','n'],cur:['Atual','n'],part:'Órgão necessário',loss:'Efeito da perda ou vínculo externo'}],
 perks:['Perícias',{name:'Perícia',value:['Pontos','n'],natural:['Natural','check'],effect:'Aplicação'}],
 skills:['Habilidades',{name:'Nome',origin:['Origem',['Natural','Aprendida','Evolutiva','Exclusiva','Condicional']],ph:['PH investidos','n'],part:'Região necessária',partial:['Uso parcial permitido','check'],phase:'Fase necessária',resource:'Reserva',cost:['Custo','n'],cc:['CC','n'],ccs:['CCS','n'],duration:['Turnos','n'],upkeep:['Manutenção','n'],cool:['Recarga','n'],wait:['Recarga restante','n'],left:['Duração restante','n'],effect:['Efeito e condições','area']}],
 traits:['Resistências e propriedades',{name:'Propriedade',source:'Origem',layer:['Camada',H.layers],part:'Região ou vazio para todas',kind:['Efeito',['Resistência','Vulnerabilidade','Imunidade','Absorção','Reflexão']],type:'Danos separados por vírgula',condition:'Condição necessária',scale:['Cálculo',['Fixo','Proporcional']],value:['Valor ou fator','n'],attr:['Somar modificador',['',...H.attrs]],resource:'Destino da absorção'}],
 phases:['Fases e ramificações',{name:'Fase',when:['Gatilho',['Livre','Região','Recurso','Rodada','Condição']],target:'Nome do alvo',limit:['Valor limite','n'],attr:['Atributo',['',...H.attrs]],mod:['Ajuste','signed'],group:'Ramo exclusivo',undo:['Reversível','check'],duration:['Turnos ou 0','n'],effect:['Alterações e interrupção','area']}],
 loot:['Inventário e espólios',{name:'Item ou material',kind:['Origem',['Extração','Inventário','Tesouro D100']],part:'Região de origem',qty:['Quantidade','n'],weight:['Kg por unidade','float'],dc:['CD de extração','n'],low:['D100 mínimo','n'],high:['D100 máximo','n'],quality:'Qualidade',rarity:'Raridade',tools:'Ferramentas / perícia',price:'Preço sugerido',props:['Propriedades conhecidas','area'],secret:['Propriedades ocultas','area']}],
 conditions:['Condições',{name:'Condição',left:['Rodadas','n'],part:'Região',damage:['Dano por rodada','n'],type:'Tipo de dano'}]
 };
 function row(k){return ({parts:{name:'Região',base:10,max:10,cur:10,growth:'Normal'},resources:H.reserve('Energia','Intelecto'),skills:{origin:'Natural'},perks:{},traits:{kind:'Resistência',layer:'Corpo',scale:'Fixo',type:'Todos',value:5},phases:{when:'Livre',limit:0},loot:{kind:'Extração',qty:1,weight:0,low:1,high:100},conditions:{left:1}})[k]}
 function hints(c){
   const b=H.budget(c),pr=HS49.profile(c.energyXP),msg=[];
   for(const [label,used,max] of [['Atributos',H.add(c.stats,x=>Math.max(0,x-1)),b.pool],['Dados das reservas',H.add(c.resources,x=>x.extra),b.reserves],['PH',H.add(c.skills,x=>x.ph),b.ph],['Perícias',H.add(c.perks,x=>x.natural?0:x.value),b.pp]])msg.push((used>max?'⚠ ':'')+label+' '+used+'/'+max);
   return msg.join(' · ')+'\n'+b.hp+' DV adicionais ao HP inicial · '+pr.cc+' CC · '+pr.ccs+' CCS · Ameaça '+H.rank(c)+' · Poder '+H.power(c,true).total;
 }
 function editor(initial,save,live=false){
  const d=modal(live?'Ajustar instância':'Ficha de criatura'),c=structuredClone(initial),F=(k,l,t)=>field(k,l,c[k],t);
  let advanced=live,tab='parts';
  function draw(){
   const rows=groups[tab];
   const form=advanced?line(Object.entries(groups).map(([k,[l]])=>btn('tab:'+k,l,k===tab)).join(''))+`<article><h3>${rows[0]}</h3>${tab==='parts'?'<p>HP, proteção artificial e natural são independentes. Use os nomes exatos para conectar órgãos, habilidades e espólios.</p>':''}${tab==='phases'?'<p>Região ou reserva no limite ou abaixo. Rodada no limite ou acima. Use o mesmo ramo para fases mutuamente exclusivas.</p>':''}
   ${c[tab].map((x,i)=>section((i+1)+' · '+(x.name||'Novo registro'),grid(Object.entries(rows[1]).map(([k,v])=>{const [l,t]=Array.isArray(v)?v:[v];return field(tab+'.'+i+'.'+k,l,x[k],t)}).join(''))+line(btn('drop:'+i,'Excluir')+btn('copy:'+i,'Duplicar')),i===c[tab].length-1)).join('')}${btn('add','+ Adicionar')}</article>`:'';
   d.draw(line(btn('quick','Rápida',!advanced)+btn('advanced','Avançada',advanced))+
    grid(F('name','Nome privado')+F('alias','Nome no mapa')+F('species','Espécie')+F('level','Nível','n')+F('cat','Categoria',H.cats)+F('job','Especialização',Object.keys(H.jobs))+F('shape','Anatomia',Object.keys(H.anatomy))+F('size','Porte',H.sizes)+F('die','Faces do DV','n')+F('avg','Usar médias','check'))+
    line((c.image?'<img src="'+E(c.image)+'" alt="">':'')+'<label>Retrato <input type="file" accept="image/*" id="img56"></label>'+btn('clear','Remover imagem'))+
    line(btn('generate','Gerar valores',true)+btn('recalc','Recalcular sem redistribuir')+btn('body','Aplicar anatomia'))+
    '<p>Gerar usa o modelo selecionado, distribui os atributos e restaura os recursos. Recalcular mantém suas regiões e atributos. Revise antes de salvar.</p><div class="note56" id="hint56">'+E(hints(c))+'</div>'+
    section('Atributos e prioridades',grid(H.attrs.map((l,i)=>field('stats.'+i,l,c.stats[i],'n')+field('weights.'+i,'Peso de '+l,c.weights[i],'n')).join(''))+grid(F('extra','Pontos extras','signed')+F('extraHP','DV extras','n')+F('extraDice','Dados de reserva extras','n')+F('extraPH','PH extras','n')+F('extraPP','Perícias extras','n')))+
    section('Defesa, recursos e ameaça',grid(F('vital','Vitalidade',H.vitality)+F('death','Condição de morte')+F('dead','Marcar morte definitiva','check')+F('margin','Margem Distante','check')+F('stabilize','Estabilização','check')+F('bleed','Sangramento','check')+F('bones','Fraturas','check')+F('breath','Sufocamento','check')+F('poison','Veneno','check')+F('dismember','Desmembramento','check')+F('barrier','Barreira máxima','n')+F('barrierNow','Barreira atual','n')+F('shield','Escudo máximo','n')+F('shieldNow','Escudo atual','n')+F('defense','Bônus defensivo','signed')+F('damage','Dano médio','n')+F('types','Tipos de dano')+F('energyXP','XP energético','n')+F('recovery','Recuperação possível','n')+F('control','Controle (0–10)','n')+F('mobility','Mobilidade (0–10)','n')+F('scale','Ameaça territorial mínima (0–8)','n')+F('rank','Grau manual',['',...H.ranks])+F('xpOverride','XP manual (vazio = fórmula)','n')+F('fly','Pode voar','check')+F('range','Ataque à distância','check')+F('lethal','Incapacitação imediata','check')+F('exception','Excepcional / EX','check')+F('known','Vitória viável','check')+F('mode','Automação',['Manual','Semiautomático','Automático'])))+
    section('Comportamento e visibilidade',grid(F('mind','Inteligência',['','Inexistente','Instintiva','Animal','Primitiva','Racional','Elevada','Superior','Transcendente'])+F('personality','Personalidade e moral')+F('strategy','Estratégia e prioridades')+F('flight','Condições de fuga')+F('age','Idade')+F('needs','Necessidades biológicas')+F('showState','Mostrar estado aparente','check'))+F('publicNote','Descrição visível no mapa','area')+F('notes','Anotações privadas','area'))+form,
    line(btn('save',live?'Aplicar ajustes':'Salvar modelo',true)+btn('download','Exportar JSON')))
  }
  d.oninput=e=>{
    const el=e.target;if(!el.dataset.k)return;const path=el.dataset.k.split('.'),k=path.pop(),o=path.reduce((a,i)=>a[i],c);
    const old=o[k];o[k]=val(el);
    if(['max','armor','natural','shield','barrier'].includes(k)){const key=k==='max'?'cur':k+'Now';if(o[key]==null||o[key]===old)o[key]=o[k]}
    if(k==='job'&&c.job!=='Personalizado'){c.weights=[...H.jobs[c.job]].map(Number);draw()}
    if(k==='size'){c.die=H.dice[H.sizes.indexOf(c.size)];d.querySelector('[data-k=die]').value=c.die}
    d.querySelector('#hint56').textContent=hints(c)
  };
  d.onchange=async e=>{if(e.target.id==='img56'&&e.target.files[0])try{c.image=await npcLibResizeImage(e.target.files[0],420);draw()}catch(err){d.say(err.message,true)}};
  d.act=async (id,i)=>{
    if(id==='save'){validate(c);await save(c);d.close();return}
    if(id==='download'){download(c);return}
    if(id==='quick'||id==='advanced')advanced=id==='advanced';
    if(id==='clear')c.image='';
    if(id==='tab')tab=i;
    if(id==='add')c[tab].push(row(tab));
    if(id==='drop'&&await HSMenu84.ask('Remover registro?'))c[tab].splice(+i,1);
    if(id==='copy')c[tab].push(structuredClone(c[tab][i]));
    if(['body','generate','recalc'].includes(id)){
      if(!await HSMenu84.ask('Recalcular os valores selecionados? A geração restaura HP e reservas.'))return;
      if(id==='body'||id==='generate'&&c.shape!==(c.generatedShape||'Humanoide')&&c.shape!=='Personalizado'){H.body(c);c.generatedShape=c.shape}
      if(id!=='body'){
       c.level=Math.floor(H.clamp(c.level,1,100));
       const pool=H.budget(c).reserves;
       if(c.resources.length&&(!H.add(c.resources,x=>x.extra)||c.autoDice===JSON.stringify(c.resources.map(x=>x.extra)))){c.resources.forEach((r,j)=>r.extra=Math.floor(pool/c.resources.length)+(j<pool%c.resources.length?1:0));c.autoDice=JSON.stringify(c.resources.map(x=>x.extra))}
       H.generate(c,id==='generate')
      }
    }
    draw();if(id==='add'||id==='copy')d.querySelector('article details:last-of-type')?.scrollIntoView({block:'nearest'})
  };draw();return d
 }
 function download(c){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}));a.download='HeartSoul-criatura.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}

 function convert(t){
   if(t.kind56)return decode(t);
   const c=H.fresh();c.name=c.alias=t.name;c.image=t.image||'';c.color=t.color;c.visionOn=t.visionOn;c.visionRadius=t.visionRadius;
   c.parts.forEach((p,i)=>p.max=p.cur=H.nat(t.hp?.[NPC_LIB_BODY_PARTS[[0,1,3,2,5,4][i]][0]]));c.parts=c.parts.filter(p=>p.max>0);if(!c.parts.length)H.body(c);return c
 }
 function library(opts){
  const d=modal('Bestiário do mestre');let list=[],query='';
  const load=async()=>{const snap=await templates().where('ownerId','==',opts.uid).get();list=snap.docs.map(x=>({...x.data(),id:x.id})).filter(x=>!x.kind56||x.kind56==='model');draw()};
  const save=async(c,original)=>{
    const rec=encode(c,opts.uid,'model',H.nat(original?.rev56)+1);
    if(!original?.kind56)await templates().add(rec);
    else await db.runTransaction(async tx=>{
      const ref=templates().doc(original.id),snap=await tx.get(ref);
      if(!snap.exists||snap.data().rev56!==original.rev56)throw Error('O modelo mudou. Reabra o bestiário.');
      tx.set(ref,rec)
    });await load()
  };
  function draw(){
   d.draw(line(btn('new','+ Criar criatura',true)+btn('import','Importar JSON')+'<input type="file" accept=".json" hidden id="file56">'+(opts.allowAddToTable?btn('encounter','Encontro e recompensas'):''))+
    field('search','Buscar por nome, espécie ou categoria',query)+
    '<p>Os registros antigos podem ser convertidos em novos modelos. Cada cópia na mesa tem sua própria ficha.</p>'+
    list.map((t,i)=>{const c=convert(t);return `<article data-find="${E([c.name,c.species,c.cat].join(' ').toLowerCase())}">${line((c.image?'<img src="'+E(c.image)+'" alt="">':'')+'<div class="push56"><h3>'+E(c.name)+'</h3>'+E([c.species,c.cat,'Nv. '+c.level,H.rank(c)].filter(Boolean).join(' · '))+'</div>')}${line(btn('edit:'+i,t.kind56?'Editar':'Converter')+btn('clone:'+i,'Duplicar')+btn('export:'+i,'Exportar')+(t.kind56?btn('delete:'+i,'Excluir'):''))}
    ${opts.allowAddToTable?line(field('count'+i,'Unidades',1,'n')+field('vary'+i,'Variar atributos',false,'check')+btn('spawn:'+i,'Adicionar à mesa',true)):''}</article>`}).join('')+(list.length?'':'<p>Crie seu primeiro modelo ou importe um arquivo.</p>'));
   d.oninput=()=>{query=d.querySelector('[data-k=search]').value;d.querySelectorAll('[data-find]').forEach(x=>x.style.display=x.dataset.find.includes(query.toLowerCase())?'':'none')};d.oninput();
   d.querySelector('#file56').onchange=async e=>{try{
     const file=e.target.files[0];if(!file||file.size>900000)throw Error('Escolha um JSON de até 900 kB.');
     const c=JSON.parse(await file.text());validate(c);
     if(!Array.isArray(c.stats)||c.stats.length!==6||!Object.hasOwn(H.anatomy,c.shape)||!Object.keys(groups).every(k=>Array.isArray(c[k])))throw Error('Modelo incompatível.');
     editor(c,x=>save(x))
   }catch(err){d.say('Importação · '+err.message,true)}};
  }
  d.act=async(id,i)=>{
    if(id==='new')return editor(H.fresh(),x=>save(x));
    if(id==='import')return d.querySelector('#file56').click();
    if(id==='encounter')return Encounter56.open();
    const t=list[i],c=convert(t);
    if(id==='edit')editor(c,x=>save(x,t));
    if(id==='clone'){c.name+=' · variante';editor(c,x=>save(x))}
    if(id==='export')download(c);
    if(id==='delete'&&await HSMenu84.ask('Excluir somente o modelo '+c.name+'?')){await templates().doc(t.id).delete();await load()}
    if(id==='spawn'){
     const v=collect(d),n=H.nat(v['count'+i]);if(!n||n>40)throw Error('Adicione de 1 a 40 por lote.');
     await Encounter56.spawn(c,n,v['vary'+i],t.id);d.say(n+' adicionado(s) à cena.')
    }
  };draw();load().catch(e=>d.say(e.message,true));return d
 }
 function mount(box,opts){
  const el=document.createElement('div');el.className='b56';
  el.innerHTML=line(btn('book','Bestiário e criação',true)+(opts.allowAddToTable?btn('enc','Encontros · Leva 56'):''));
  el.onclick=e=>{const k=e.target.dataset.do;if(k==='book')library(opts);if(k==='enc')Encounter56.open()};
  box.prepend(el)
 }
 function discoveries(s,id,own){
  const box=document.createElement('section');box.className='b56';
  const entries=s.discoveries56||[];
  box.innerHTML=section('Bestiário pessoal · '+entries.length,entries.map(x=>'<article><h3>'+E(x.name)+'</h3><small>'+E(x.kind)+'</small><p>'+E(x.text)+'</p>'+btn('share:'+entries.indexOf(x),'Copiar para compartilhar')+'</article>').join('')+field('notes','Anotações pessoais',s.notes56,'area')+(own?btn('save','Salvar anotações'):'')+'<output></output>');
  box.onclick=async e=>{
    const [k,i]=(e.target.dataset.do||'').split(':');if(!k)return;
    const o=box.querySelector('output');
    try{
     if(k==='save'&&own){await db.collection('hsSheets').doc(id).update({notes56:collect(box).notes});o.textContent='Anotações salvas.'}
     if(k==='share'){const x=entries[i];await navigator.clipboard.writeText(x.name+' · '+x.text);o.textContent='Descoberta copiada.'}
    }catch(err){o.textContent=err.message}
  };return box
 }
 return {library,mount,modal,btn,grid,field,collect,line,section,editor,encode,decode,templates,stamp,validate,E,discoveries}
})();
