window.Panel57=(()=>{
 const H=Forms57,{E,modal,btn,grid,line,field:F,section,collect}=Book56;
 const stamp=()=>firebase.firestore.FieldValue.serverTimestamp();
 const startDialog=title=>{const d=modal(title);d.classList.add('forms57');d.show=(...args)=>{d.draw(...args);d.querySelector('header small').textContent='HEARTSOUL'};return d};
 const names=Object.values(H.regions);
 const modes=['Semiautomática','Automática','Manual'];
 const actions=['Ação principal','Ação de suporte','Ação livre','Reação','Gatilho','Várias rodadas','Ritual','Permanente'];
 const show=x=>[x.name,x.stage].filter(Boolean).join(' · ');
 const portrait=x=>x.image?'<img class="portrait57" src="'+E(x.image)+'" alt="">':'';
 const formStatus=x=>x.on?'Ativa · '+(x.left?x.left+' rodada(s)':'sem limite'):(x.wait?'Recarga · '+x.wait:'Disponível');
 const label=(x,action='')=>line(portrait(x)+'<div class="push56"><h3>'+E(show(x))+'</h3><small>'+E([x.origin,x.mode,formStatus(x)].filter(Boolean).join(' · '))+'</small></div>'+action);
 function edit(original,save){
  const d=startDialog('Configurar forma'),x=structuredClone(original);
  Menus72.guard(d,()=>JSON.stringify(x)!==JSON.stringify(original));
  const field=(k,title,t)=>F(k,title,x[k],t);
  function draw(){
   const opened=[...d.querySelectorAll('details')].map(e=>e.open);
   d.show(grid(field('name','Nome')+field('stage','Estágio')+field('origin','Origem dos bônus')+field('line','Linha de evolução')+field('nature','Natureza')+field('mode','Automação',modes))+
    '<p>Formas da mesma linha se substituem. Para acumular formas distintas, deixe a linha em branco. Bônus da mesma origem usam o maior valor por atributo ou região.</p>'+
    field('desc','Descrição e evolução','area')+line(portrait(x)+'<label>Retrato temporário<input type="file" id="portrait57" accept="image/png,image/jpeg,image/webp"></label>'+(x.image?btn('clear','Remover retrato'):''))+
    section('Ativação e controle',grid(field('start','Ativação',actions)+field('end','Encerramento',actions)+field('control','Controle',['Absoluto','Condicionado','Instável','Parcial','Descontrole total'])+field('block','Incompatíveis · nomes ou origens por vírgula'))+field('requirements','Gatilhos, testes e requisitos','area')+field('after','Consequências ao encerrar','area'),true)+
    section('Custos, duração e recarga',grid([['energy','Energia inicial'],['stamina','Estamina inicial'],['upEnergy','Energia por manutenção'],['upStamina','Estamina por manutenção'],['cc','CC ao ativar'],['ccs','CCS ocupada'],['duration','Rodadas · 0 sem limite'],['cool','Rodadas de recarga']].map(([k,l])=>field(k,l,'n')).join(''))+'<p>Informe os custos finais, com os descontos já aplicados. Ativar conta como a primeira rodada. A manutenção é paga apenas ao continuar. A forma termina se faltar recurso.</p>')+
    section('Atributos',grid(Object.entries(H.stats).map(([k,l])=>F('attributes.'+k,l,x.attributes[k],'signed')).join('')))+
    section('HP regional e temporário','<p>O aumento de máximo preserva os ferimentos. HP temporário recebe dano primeiro e não é recuperado pela cura.</p>'+Object.entries(H.regions).map(([k,l])=>grid(F('hp.'+k,l+' · aumento',x.hp[k],'n')+F('temp.'+k,'Temporário',x.temp[k],'n'))).join(''))+
    section('Anatomia adicional',x.parts.map((p,i)=>'<article>'+grid(F('parts.'+i+'.name','Região',p.name)+F('parts.'+i+'.max','HP máximo',p.max,'n')+F('parts.'+i+'.target','Transferir dano ao sair',H.regions[p.transfer]||'Manter na forma',['Manter na forma',...names])+F('parts.'+i+'.vital','Vital para a forma',p.vital,'check'))+btn('dropPart:'+i,'Excluir região')+'</article>').join('')+btn('part','Adicionar região')+'<p>Perder uma região vital adicional encerra esta forma. Escolha se o ferimento permanece nela ou passa ao corpo original.</p>')+
    section('Habilidades exclusivas',x.skills.map((p,i)=>'<article>'+grid(F('skills.'+i+'.name','Nome',p.name)+F('skills.'+i+'.energy','Energia',p.energy,'n')+F('skills.'+i+'.stamina','Estamina',p.stamina,'n')+F('skills.'+i+'.cc','CC',p.cc,'n'))+F('skills.'+i+'.desc','Efeito',p.desc,'area')+btn('dropSkill:'+i,'Excluir habilidade')+'</article>').join('')+btn('skill','Adicionar habilidade')),
    line(btn('save','Salvar transformação',true)));
   Menus72.guide(d);
   d.querySelectorAll('details').forEach((t,i)=>{if(opened[i]!=null)t.open=opened[i]});
  }
  d.oninput=e=>{
   const el=e.target;if(!el.dataset.k)return;
   const path=el.dataset.k.split('.'),k=path.pop(),o=path.reduce((a,b)=>a[b],x);
   if(k==='target')o.transfer=Object.keys(H.regions)[names.indexOf(el.value)]||'';
   else o[k]=el.type==='checkbox'?el.checked:el.type==='number'?Math.max(el.min==='0'?0:-99999,H.n(el.value)):el.value;
  };
  d.onchange=async e=>{
    if(e.target.id!=='portrait57'||!e.target.files[0])return;
    d.busy=true;
    try{
     const img=await createImageBitmap(e.target.files[0]),side=Math.min(img.width,img.height),c=document.createElement('canvas');
     c.width=c.height=Math.min(side,360);
     c.getContext('2d').drawImage(img,(img.width-side)/2,(img.height-side)/2,side,side,0,0,c.width,c.height);
     img.close();x.image=c.toDataURL('image/jpeg',.79);draw()
    }catch{d.say('Imagem inválida.',true)}finally{d.busy=false}
  };
  d.act=async(id,i)=>{
   if(id==='save'){
    if(!x.name.trim()||x.parts.some(p=>!p.name.trim()||!p.max)||x.skills.some(t=>!t.name.trim()))throw Error('Preencha o nome, o HP das regiões e os nomes das habilidades.');
    if(new Set(x.parts.map(p=>p.name.toLowerCase().trim())).size!==x.parts.length)throw Error('Diferencie os nomes das regiões.');
    for(const p of x.parts)if(p.cur!=null)p.cur=Math.min(p.cur,p.max);
    await save(x);d.close();return
   }
   if(id==='part')x.parts.push({name:'',max:10});
   if(id==='skill')x.skills.push({name:''});
   if(id==='dropPart')x.parts.splice(i,1);
   if(id==='dropSkill')x.skills.splice(i,1);
   if(id==='clear')delete x.image;
   draw();if(['part','skill'].includes(id))d.querySelector('[data-do="'+id+'"]').scrollIntoView({block:'center'})
  };draw()
 }
 function manage(f,save,s=null,master=false,shortcut){
  const d=startDialog('Formas'),playing=!!s;
  function draw(){
   const cap=HS49.profile(s?.resources?.energyXP,s),r=s?.resources||{},a=H.active(f);
   const intro=playing?Menus72.stats([['Energia',r.vigorCur??0],['Estamina',r.estaminaCur??0],['CC usada',f.cc+'/'+cap.cc],['CCS usada',(H.slots(f)+(window.HS58&&s?HS58.slots(s):0))+'/'+cap.ccs]]):'<p>Configure e salve a ficha. Ative as formas na visualização da ficha ou na mesa.</p>';
   const rows=f.list.map((x,i)=>{
    const bad=a.filter(y=>x!==y&&H.conflicts(x,y)&&!(x.line?.trim()&&y.line?.trim().toLowerCase()===x.line.trim().toLowerCase()));
    const replacement=a.filter(y=>x!==y&&x.line&&y.line?.trim().toLowerCase()===x.line.trim().toLowerCase());
    const mods=Object.entries(H.stats).filter(([k])=>x.attributes[k]).map(([k,l])=>l+' '+(x.attributes[k]>0?'+':'')+x.attributes[k]);
    const body=Object.entries(H.regions).filter(([k])=>x.hp[k]||x.temp[k]).map(([k,l])=>l+' +'+(x.hp[k]||0)+' HP · temporário '+(x.on?r.hp?.[k]?.shields57?.[x.id]||0:x.temp[k]||0));
    return '<article class="'+(x.on?'on57':'')+'">'+label(x,(playing?btn((x.on?'off:':'on:')+i,x.on?'Encerrar':'Ativar',!x.on):''))+
     (playing?Menus72.balance(r,x):'')+
     Menus72.stats([['Ativação',H.pos(x.energy)+' energia · '+H.pos(x.stamina)+' estamina'],['Por manutenção',H.pos(x.upEnergy)+' energia · '+H.pos(x.upStamina)+' estamina'],['Conjuração',H.pos(x.cc)+' CC · '+H.pos(x.ccs)+' CCS'],['Duração / recarga',(x.duration?x.duration+' rod.':'Livre')+' / '+H.pos(x.cool)+' rod.']])+
     '<p>'+E([x.nature,x.control,x.desc,x.requirements].filter(Boolean).join(' · '))+'</p>'+
     '<p>Ativar · '+E(x.start)+' &nbsp; Encerrar · '+E(x.end)+'</p>'+
     '<p>'+E([...mods,...body].join(' · '))+'</p>'+
     (bad.length?'<p class="bad56">Incompatível com '+E(bad.map(show).join(', '))+'</p>':'')+
     (replacement.length?'<p>Substitui '+E(replacement.map(show).join(', '))+'</p>':'')+
     (x.after?'<p>Ao sair · '+E(x.after)+'</p>':'')+
     x.parts.map((p,j)=>{const h=r.hp?.[H.extra(x,j)];return line('<b>'+E(p.name)+(p.vital?' ◆':'')+' · '+(h?.cur??p.cur??p.max)+' / '+p.max+'</b>'+(playing&&x.on?btn('wound:'+i+':'+j,'Dano ou cura'):''))}).join('')+
     x.skills.map(t=>'<p><b>'+E(t.name)+'</b> · '+E(t.desc)+'</p>').join('')+
     line(
      (!x.on?btn('edit:'+i,'Editar')+btn('delete:'+i,'Excluir'):'')+
      (playing&&x.pending?btn('pending:'+i,'Confirmar rodada · '+x.pending):'')+
      (playing&&x.mode==='Manual'&&(x.on||x.wait)?btn('step:'+i,'Processar uma rodada'):'')+
      (master?btn('override:'+i,'Intervenção do mestre')+(x.on||x.wait?btn('timer:'+i,'Ajustar contador'):''):''))+'</article>'
   }).join('');
   d.show(intro+'<h3>Minhas formas · '+f.list.length+'</h3>'+(playing?section('Como as rodadas avançam','<p>Automática acompanha a iniciativa. Semiautomática aguarda confirmação. Manual só avança pelo botão da forma. Fora da mesa, use Avançar rodada uma vez.</p>'):'')+(rows||'<p class="empty61">Você ainda está na forma original. Use “Criar forma” para definir a transformação, seus custos e seus bônus.</p>')+
    section('Histórico · '+f.history.length,f.history.map(h=>'<p>R'+h.turn+' · '+E(h.name)+' — '+E(h.msg)+'</p>').join('')||'<p>Nenhuma alteração.</p>'),
    line(btn('new','Criar forma',true)+(playing?btn('round','Avançar rodada fora da mesa')+btn('reload','Atualizar'):'')));
   Menus72.layout(d,'forms',s?.characterName||'Editor da ficha');
   Menus72.filter(d,f.list.map(x=>[show(x),x.on]),'forms');
   const tip=d.querySelector('main>details');
   if(playing) d.querySelector('main>details:last-child').before(tip);
   if(!f.list.length){
    const empty=d.querySelector('.empty61');empty.innerHTML='<h3>Forma original</h3><p>Crie sua primeira transformação e configure custos, bônus e duração.</p>';
    empty.append(d.querySelector('footer [data-do=new]'));
    if(!playing)d.querySelector('footer').hidden=true
   }
  }
  async function commit(op){
   const next=await save(op);f=next.forms57;if(playing)s=next;draw();
   const last=f.history[0];if(last)d.say(last.name+' · '+last.msg);
  }
  d.act=async(id,i,j)=>{
   const x=f.list[i];
   if(id==='reload'){d.close();return open(s.id,master)}
   if(id==='new'||id==='edit')return edit(x||H.fresh(),v=>commit(t=>{
    const l=t.forms57.list;
    if(l.some(y=>y.id!==v.id&&y.name.trim().toLowerCase()===v.name.trim().toLowerCase()&&y.stage===v.stage))throw Error('Escolha outro nome ou estágio.');
    if(x)l[i]=v;else l.push(v);if(d.search73)delete d.search73.forms;
    H.log(t.forms57,v,x?'Ajustada':'Criada')
   }));
   if(id==='on'&&x.pending)throw Error('Confirme primeiro as rodadas pendentes.');
   if(id==='off'&&x.pending)throw Error('Confirme a manutenção pendente antes de encerrar.');
   if(id==='delete'&&!await HSMenu84.ask('Excluir '+x.name+'?'))return;
   if(id==='override'&&master&&!x.on&&x.parts.some(p=>p.vital&&p.cur===0)&&!await HSMenu84.ask('Recuperar as regiões vitais da forma por decisão do mestre?'))return;
   if(id==='override'&&(!master||!await HSMenu84.ask(x.on?'Encerrar por decisão do mestre?':'Ativar sem custo e ignorar restrições de ativação?')))return;
   if(id==='round'&&!await HSMenu84.ask('Processar uma rodada fora da iniciativa? Evite avançar duas vezes.'))return;
   if(id==='on'&&(!await HSMenu84.ask('Ativar '+show(x)+'? '+[x.start,x.requirements].filter(Boolean).join(' · '))))return;
   if(id==='off'&&!await HSMenu84.ask('Encerrar '+show(x)+'? O dano permanece e pode incapacitar ou matar. '+(x.after||'')))return;
   let counter;
   if(id==='timer'&&master){
    const answer=await HSMenu84.input(x.on?'Rodadas restantes (0 para duração livre)':'Rodadas de recarga restantes',x.on?x.left:x.wait);
    if(answer==null)return;
    if(!Number.isSafeInteger(+answer)||+answer<0)throw Error('Informe um número inteiro positivo ou zero.');
    counter=+answer
   }
   let delta=0;
   if(id==='wound'){delta=H.n(await HSMenu84.input('Dano negativo ou cura positiva. Exemplo −5 ou 3'));if(!delta)return}
   await commit(t=>{
    const g=t.forms57,y=g.list[i];
    if(id==='delete'){g.list.splice(i,1);H.log(g,y,'Excluída')}
    if(id==='override'&&!y.on)for(const p of y.parts)if(p.vital&&p.cur===0)p.cur=p.max;
    if(id==='on'||id==='override'&&!y.on)H.start(t,y,id==='override');
    else if(id==='off'||id==='override')H.stop(t,y,id==='override'?'Encerrada pelo mestre':'Encerrada');
    if(id==='round'){if(g.list.some(z=>z.pending))throw Error('Confirme as rodadas pendentes.');H.tick(t,'outside')}
    if(id==='step'||id==='pending')H.step(t,y);
    if(id==='timer'&&master){y[y.on?'left':'wait']=counter;H.log(g,y,'Contador ajustado pelo mestre · '+counter)}
    if(id==='wound'){
     const p=y.parts[j],h=t.resources.hp[H.extra(y,j)];
     HSMargem.change(t.resources.hp,H.extra(y,j),delta,t.raceId==='raca-undead');
     H.log(g,y,p.name+' · '+h.cur+'/'+h.max);
     if(!h.cur&&p.vital)H.stop(t,y,'Perda de região vital da forma')
    }
   })
  };draw();
  if(shortcut==='new')d.querySelector('[data-do=new]').click();
  if(shortcut==='history'){const t=d.querySelector('main>details:last-child');t.open=true;t.querySelector('summary').focus();t.scrollIntoView({block:'start'})}
  if(playing){
   const doc=ref(s.id);
   if(typeof doc.onSnapshot==='function'){
    const stop=doc.onSnapshot(snap=>{
     if(!snap.exists||snap.metadata?.hasPendingWrites||!d.isConnected||d.busy)return;
     const latest=snap.data();
     if(sig(latest)===sig(s)&&JSON.stringify(latest.resources)===JSON.stringify(s.resources))return;
     if([...document.querySelectorAll('dialog[open]')].at(-1)!==d){d.say('A ficha mudou. Atualize antes de prosseguir.',true);return}
     s={...latest,id:s.id};f=s.forms57||H.empty();const y=d.querySelector('main').scrollTop;draw();d.querySelector('main').scrollTop=y
    },()=>d.say('Falha na atualização em tempo real. Use Atualizar.',true));
    d.addEventListener('close',()=>stop(),{once:true})
   }
  }
 }
 const ref=id=>db.collection('hsSheets').doc(id);
 const sig=s=>JSON.stringify(s.forms57||H.empty(),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 const inMesa=()=>typeof curTable!=='undefined'&&curTable?.id&&typeof liveTokens!=='undefined';
 async function update(id,expected,op){
  let result;
  await db.runTransaction(async tx=>{
   const sheet=ref(id),s=(await tx.get(sheet)).data();if(s?.dcActive&&!expected)return;
   if(!s||s.dcActive)throw Error('Ficha HeartSoul indisponível.');
   if(expected&&expected!==sig(s))throw Error('A ficha mudou. Atualize o painel e confira os dados.');
   s.forms57??=H.empty();s.resources??={};s.resources.hp??={};
   const old=JSON.stringify(s.resources);
   if(op(s)===false){result={...s,id};return}
   const patch={forms57:s.forms57,updatedAt:stamp()};
   if(JSON.stringify(s.resources)!==old)patch.resources=s.resources;
   if(new Blob([JSON.stringify(s)]).size>950000)throw Error('Ficha muito grande. Reduza os retratos ou descrições antes de salvar.');
   if(inMesa()){
    const t=Object.values(liveTokens).find(t=>t.sheetId===id);
    if(t){
     const tr=db.collection('hsTables').doc(curTable.id).collection('tokens').doc(t.id);
     const token=(await tx.get(tr)).data();
     if(token?.sheetId===id)tx.update(tr,{...tokenValues552(s),updatedAt:stamp()})
    }
   }
   tx.update(sheet,patch);result={...s,id}
  });
  return result
 }
 async function open(id,master=false,shortcut){
  try{
   let s=(await ref(id).get()).data();if(!s||s.dcActive)throw Error('Ficha HeartSoul indisponível.');
   s.id=id;s.forms57??=H.empty();
   manage(s.forms57,async op=>{
    s=await update(id,sig(s),op);
    if(!inMesa()&&typeof auth!=='undefined'&&auth.currentUser?.uid===s.ownerId){
     try{
      const user=(await db.collection('hsUsers').doc(s.ownerId).get()).data();
      await Promise.all((user?.activeTables||[]).map(table=>db.runTransaction(async tx=>{
       const tr=db.collection('hsTables').doc(table).collection('tokens').doc(s.ownerId);
       const token=(await tx.get(tr)).data();if(token?.sheetId!==id)return;
       const now=(await tx.get(ref(id))).data();if(!now?.forms57)return;
       tx.update(tr,{image:H.projection(now).appearanceImage||'',hp:now.resources.hp,formsLabel57:H.active(now.forms57).map(x=>x.name).join(' + '),updatedAt:stamp()})
      })))
     }catch{HSMenu84.notice('Ficha salva. Confira a sincronização do token ao reabrir a mesa.')}
    }
    return s
   },s,master,shortcut)
  }catch(e){HSMenu84.notice('Transformações · '+e.message)}
 }
 async function round(code){
  const errors=[];
  const seen=new Set();
  for(const t of Object.values(liveTokens)){
   if(!t.sheetId||seen.has(t.sheetId)||!isTokenInActiveScene(t))continue;
   seen.add(t.sheetId);
   try{
    await update(t.sheetId,null,s=>{
     if(!s.forms57.list.some(x=>x.on||x.wait)&&!s.forms57.cc)return false;
     return H.tick(s,'table',code)
    })
   }catch(e){errors.push(t.name+' · '+e.message)}
  }
  if(errors.length)HSMenu84.notice('Confira as transformações destas fichas.\n'+errors.join('\n'))
 }
 function card(s,id,master){
  const f=s.forms57||H.empty(),box=document.createElement('div');box.className='b56 card57';
  const a=H.active(f);
  const hp=Object.entries(s.resources?.hp||{}).filter(([,p])=>p.shields57||p.name57).map(([k,p])=>p.name57?p.name57+' '+p.cur+'/'+p.max:H.regions[k]+' · '+Object.values(p.shields57).reduce((a,b)=>a+b,0)+' temporários');
  box.innerHTML=line((window.HSIcons?window.HSIcons.badge('morph','rose','lg'):'')+'<div class="push56"><small>'+E(a.map(show).join(' + ')||'Forma original')+'</small><h3>Formas</h3><p>Crie e ative transformações. Confira custos, duração e recarga.</p></div>'+btn('open57','Gerenciar formas',true))+
    (hp.length?'<p>'+E(hp.join(' · '))+'</p>':'')+
    (s.path57?section('Trajetória de classe',Object.entries(s.path57).filter(([,v])=>v).map(([k,v])=>'<p><b>'+E(k==='events'?'Eventos':'Nv. '+k)+'</b> · '+E(v)+'</p>').join('')):'');
  box.querySelector('button').onclick=()=>open(id,master);
  Menus72.shortcuts(box,[['new','+ Criar forma'],['history','Histórico']],key=>open(id,master,key));return box
 }
 function setup(){
   const box=document.getElementById('editor57');if(!box)return;
   const refresh=()=>{
    box.innerHTML=line(btn('forms','Transformações · '+(state.forms57?.list.length||0),true)+btn('path','Trajetória de classe'))+
     '<p>Ative e encerre formas na ficha salva ou na mesa. Aqui você edita o personagem base.</p>';
   };
   refresh();
   const changed=()=>{refresh();document.getElementById('fClass').dispatchEvent(new Event('input',{bubbles:true}))};
   box.onclick=e=>{
    if(e.target.dataset.do==='forms'){
     const f=structuredClone(state.forms57||H.empty());
     manage(f,async op=>{const t={forms57:structuredClone(state.forms57||H.empty())};op(t);state.forms57=t.forms57;changed();return t})
    }
    if(e.target.dataset.do==='path'){
     const p=state.path57||{},d=startDialog('Trajetória de classe');
     d.show('<p>Registre as evoluções determinadas pelo mestre. Antecipações consomem o marco escolhido. Mutações e exceções podem ser descritas em Eventos.</p>'+
      [20,40,60,80,100].map(k=>F(k,'Nível '+k+' · classe, feitos e herança',p[k],'area')).join('')+F('events','Eventos, condições e evoluções adicionais',p.events,'area'),line(btn('save','Aplicar à ficha',true)));
     d.act=()=>{state.path57=collect(d);changed();d.close()}
    }
   }
 }
 return {open,update,round,setup,card}
})();
