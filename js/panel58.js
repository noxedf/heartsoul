window.Panel58=(()=>{
 const H=HS58,S=Store58,B=Book56,{E,btn,field:F,line,grid,section,collect}=B;
 const tools=['Afinidades','Invocações','Vínculos','Efeitos','Contratos','Histórico','Mestre'];
 const tabOf=x=>x.kind==='Invocação'?1:H.creature(x)?2:H.curse(x)?3:4;
 const heads=['Energia e afinidades','Invocações','Familiares e companheiros','Maldições e bênçãos','Contratos e pactos','Histórico e descobertas','Somente o mestre'];
 const modal=title=>{
  const d=B.modal(title);d.classList.add('codex58');d.page=(html,foot='',head='')=>{
   d.draw(html,foot,head);d.querySelector('header small').textContent='HEARTSOUL'
  };return d
 };
 const attrs=(o,p)=>grid(Object.entries(Forms57.stats).map(([k,l])=>F(p+k,l,o[k],'signed')).join(''));
 const showMods=o=>Object.entries(Forms57.stats).filter(([k])=>o?.[k]).map(([k,l])=>l+' '+(o[k]>0?'+':'')+o[k]).join(' · ');
 const parseMods=(v,p)=>Object.fromEntries(Object.keys(Forms57.stats).map(k=>[k,Forms57.n(v[p+k])]));
 const text=(k,l,v)=>F(k,l,v,'area');
 const energyFields={
  Aura:[['phase','Estado',['Primordial','Desperta','Em mutação']],['mimic','Mimetização'],['nature','Propriedades e limites','area'],['awakening','Despertar, identidade e mutações','area']],
  Mana:[['natural','Afinidades naturais e mentais','area'],['learned','Afinidades adquiridas','area'],['study','Estudos e aplicações','area']],
  Fé:[['belief','Crença e interpretação pessoal','area'],['domains','Domínios','area'],['crisis','Convicção',['Plena','Questionamento','Hesitação','Crise','Ruptura','Reconstrução']],['faith','Milagres afetados e recuperação','area']]
 };
 const profile=s=>{const p=HS49.profile(s.resources?.energyXP,s),st=(k,v)=>'<div><span>'+k+'</span><strong>'+E(v)+'</strong></div>';return '<div class="band58"><small>'+E(s.energyType||'Energia inicial')+' · '+E(H.label(s))+'</small><h3>'+E(p.name)+'</h3><p>'+E(H.capability(s))+'</p><div class="stats61">'+st('XP energético',p.xp)+st('CC',p.cc)+st('CCS ocupada',(H.slots(s)+(s.forms57?Forms57.slots(s.forms57):0))+'/'+p.ccs)+st('Reserva',(s.resources?.vigorCur||0)+' / '+(s.resources?.vigorMax||0))+'</div></div>'};
 function edit(x0,save){
  const x=structuredClone(x0),d=modal(x.kind);
  const f=(k,l,t)=>F(k,l,x[k],t),a=(k,l)=>f(k,l,'area');
  function sync(){
   const v=collect(d);
   for(const [k,val] of Object.entries(v))if(!k.includes('.'))x[k]=val;
   x.attributes=parseMods(v,'attr.');x.penalty=parseMods(v,'bad.');
   for(const [i,t] of x.skills.entries())for(const k of ['name','desc','energy','stamina','cc'])t[k]=v['skill.'+i+'.'+k]??''
  }
  function draw(){
   let special='';
   if(H.creature(x)){
    const c=x.body;
    special='<article>'+line('<div class="push56"><h3>'+E(c?.name||'Ficha de criatura')+'</h3><p>'+E(c?'Nv. '+c.level+' · '+c.cat+' · '+c.shape:'Crie com o sistema da Leva 56.')+'</p></div>'+btn('body',c?'Editar criatura':'Criar criatura',true))+'</article>'+
    grid(f('nature','Natureza')+f('autonomy','Autonomia',['Inexistente','Programada','Instintiva','Parcial','Independente','Soberana'])+f('initiative','Iniciativa',['Individual','Coletiva','Sem iniciativa'])+f('squad','Grupo da iniciativa coletiva')+f('loss','Perda de controle',['Última ordem','Autonomia','Descontrole','Dissipação','Decisão do mestre'])+f('renew','Nova manifestação com HP integral ao invocar','check'))+
    a('orders','Ordens, requisitos e comportamento')+a('link','Propriedades do vínculo e evolução')+
    section('Elo de energia e fusão',grid(f('linkEnergy','Permitir transferência','check')+f('energy','Energia do familiar',['','Aura','Mana','Fé'])+f('fusion','Nome da transformação conjunta'))+'<p>Crie uma reserva na criatura com o nome exato da energia. A transferência não converte energias. Cadastre a forma conjunta em Transformações.</p>');
   }else if(H.curse(x)){
    special=grid(f('nature','Natureza')+f('grade','Grau',H.grades)+f('intensity','Intensidade',['I','II','III','IV'])+f('difficulty','Dificuldade de remoção'))+a('conditions','Aplicação, gatilhos e resistência')+a('evolution','Estágios, agravamento e transformação')+a('remove','Purificação, supressão e remoção');
   }else{
    special=grid(f('nature','Natureza')+f('parties','Partes envolvidas')+f('exclusive','Exclusividade · mesmo grupo gera alerta')+f('terms','Duração narrativa'))+a('clauses','Cláusulas públicas e obrigações')+a('sacrifice','Restrições, riscos e contrapartidas')+a('breach','Consequências por violação')+a('remove','Rescisão e renegociação')+
    section('Modificadores por violação',attrs(x.penalty,'bad.')+'<p>Substituem os benefícios durante a violação. O mestre confirma a interpretação da cláusula.</p>');
   }
   d.page('<p>Dados visíveis a quem acessa a ficha. Os segredos ficam na seção Mestre.</p>'+grid(f('name','Nome')+f('mode','Automação',H.modes))+special+
    a('description','Efeitos e benefícios')+grid(f('origin','Origem dos bônus')+f('block','Incompatíveis por nome, separados por vírgula'))+
    section('Energia, concentração e duração',grid(f('cost','Energia inicial','n')+f('upkeep','Energia por manutenção','n')+f('ccs','CCS ocupada','n')+f('duration','Rodadas · 0 sem limite','n'))+'<p>Informe o custo antes do desconto de proficiência. A primeira rodada conta na duração.</p>',true)+
    section('Modificadores ativos',attrs(x.attributes,'attr.'))+
    section('Habilidades concedidas',x.skills.map((t,i)=>{const g=(k,l,j)=>F('skill.'+i+'.'+k,l,t[k],j);return '<article>'+grid(g('name','Habilidade')+g('energy','Energia','n')+g('stamina','Estamina','n')+g('cc','CC','n'))+g('desc','Descrição','area')+btn('drop:'+i,'Remover')+'</article>'}).join('')+btn('skill','Adicionar habilidade'),x.skills.length>0),line(btn('save','Salvar registro',true)));
  }
  d.act=async(id,i)=>{
   sync();
   if(id==='body'){
    const c=x.body||HS56.fresh();if(!x.body){c.name=x.name||'Criatura';c.alias=c.name;c.loot=[]}
    return B.editor(c,next=>{x.body=next;if(!x.name)x.name=next.name;draw()})
   }
   if(id==='skill')x.skills.push({name:''});
   if(id==='drop')x.skills.splice(i,1);
   if(id==='save'){
    for(const k of ['cost','upkeep','ccs','duration'])x[k]=H.num(x[k]);
    if(x.kind!=='Invocação')x.renew=false;
    if(x.renew&&x.nature?.trim()&&!/energ|proje|manifest/i.test(x.nature)&&!await HSMenu84.ask('Confirme que a técnica cria uma manifestação nova. Seres existentes conservam os ferimentos.'))return;
    H.validate(x);await save(x);d.close();return
   }
   draw();d.querySelector('[data-do=skill]').scrollIntoView()
  };draw()
 }
 function privateEdit(old,done){
  const d=modal('Registro privado'),v=old?.private58||{};
  d.page('<p>O conteúdo completo fica na área privada do mestre. Só o texto de uma revelação confirmada vai para a ficha.</p>'+F('name','Nome verdadeiro',v.name)+F('kind','Categoria',v.kind,H.kinds)+text('truth','Propriedades, gatilhos e cláusulas ocultas',v.truth)+text('hidden','Efeitos secretos e instruções de aplicação',v.hidden)+section('Modificadores a aplicar sob nome público',attrs(v.attributes||{},'a.')),line(btn('save','Salvar em reservado',true)));
  d.act=async()=>{const v=collect(d);if(!v.name.trim())throw Error('Informe o nome.');await done({...v,attributes:parseMods(v,'a.')});d.close()}
 }
 function row(s,x,play,master){
  const b=s.codex58,i=b.list.indexOf(x),act=(id,l,main=false)=>btn(id+':'+i,l,main);
  const profile74=HS49.profile(s.resources?.energyXP,s),price74=n=>HS49.cost(H.num(n),profile74);
  const on=H.isOn(x),c=x.body,others=H.conflicts(b,x),can=!x.token||S.owner()&&x.table===S.table();
  const details=[x.nature,x.grade,x.intensity&&'Intensidade '+x.intensity,x.difficulty,x.parties,x.terms,x.description,x.link,x.orders,x.clauses,x.sacrifice,x.breach,x.conditions,x.evolution,x.remove,x.legacy,x.fusion&&'Forma conjunta · '+x.fusion,showMods(x.state==='Violado'?x.penalty:x.attributes),x.skills.map(t=>t.name).join(', ')].filter(Boolean);
  let more='';
  if(c){
   more='<p>'+E(c.name)+' · Nv. '+c.level+' · '+E(x.autonomy)+' · '+E(x.initiative)+'</p>'+
    (x.token?'<p>Em cena · consulte a ficha da criatura para os valores atuais.</p>':section('Estado da criatura',c.parts.map(p=>'<p>'+E(p.name)+' · '+p.cur+'/'+p.max+' HP</p>').join('')+c.resources.map(r=>'<p>'+E(r.name)+' · '+r.cur+'/'+r.max+'</p>').join('')))+
    (play?line((x.token&&can?act('inspect','Ficha e combate'):'')+(on&&can&&x.linkEnergy?act('transfer','Transferir energia'):'')+(x.fusion?act('fusion','Transformações'):'')+(on&&can?act('loss','Perda de controle')+act('death','Morte e herança'):'')):'')
  }
  return '<article class="'+(on?'active58':'')+'">'+line('<div class="push56"><small>'+E(x.kind+' · '+x.state+' · '+x.mode)+'</small><h3>'+E(x.name)+'</h3></div>')+
   (x.request?'<p class="bad56">Pedido ao mestre · '+E(x.request)+'</p>':'')+
   (others.length?'<p class="bad56">Conflito com '+E(others.map(y=>y.name).join(', '))+'</p>':'')+
   Menus72.stats([['Energia inicial',price74(x.cost)],['Por rodada',price74(x.upkeep)],['CCS',x.ccs],[on?'Restante':'Duração',(on?x.left:x.duration)?(on?x.left:x.duration)+' rod.':'Livre']])+
   (profile74.off&&(x.cost||x.upkeep)?'<p>Proficiência aplicada · custos base de '+H.num(x.cost)+' na ativação e '+H.num(x.upkeep)+' por rodada.</p>':'')+
   (details.length?section('Propriedades e condições',details.map(v=>'<p>'+E(v)+'</p>').join('')):'')+more+
   line((play?(can?act(on?'end':'start',on?(c?'Retirar':'Encerrar'):(c?'Invocar':'Ativar'),true):act('request','Solicitar retirada')):'')+
    (play&&x.pending&&can?act('step','Confirmar rodada · '+x.pending):'')+
    (play&&on&&x.mode==='Manual'&&can?act('step','Processar rodada'):'')+
    (!x.token?act('edit',on?'Ajustar':'Editar'):'')+(!x.token&&!on?act('delete','Excluir'):'')+
    (play&&H.curse(x)?act('status','Alterar estado')+act('purify','Purificação'):'')+
    (play&&!c&&!H.curse(x)?(on?act('violate',x.state==='Violado'?'Restabelecer':'Registrar violação'):'')+act('deal','Renegociar'):'')+
    (play?act('note','Registrar evento'):'')+(master&&x.request?act('deny','Recusar pedido'):''))+'</article>'
 }

 async function manage(initial,local=false,master=false,uid='',tab=0){
  let s=initial,b=s.codex58??=H.empty(),priv=[];
  const d=modal('Energia e vínculos');
  let draft=null;
  Menus72.guard(d,()=>!!draft);
  d.addEventListener('input',e=>{if(tab===0&&e.target.matches('[data-k]')){draft=collect(d);d.querySelector('.status72').textContent='Afinidades por salvar'}});
  const reload=async()=>{if(!local){s=await S.read(s.id);b=s.codex58}draw()};
  function draw(){
   const visible=b.list.filter(x=>tabOf(x)===tab);
   let body='<h3>'+heads[tab]+'</h3>';
   if(tab===0){
    const fields=energyFields[s.energyType]||[];
    body+=profile(s)+'<div class="affinity72">'+fields.map(([k,l,t])=>F(k,l,(draft||b.profile)[k],t)).join('')+'</div>'+
     (fields.length?'':'<p>Escolha Aura, Mana ou Fé no editor da ficha para configurar suas afinidades.</p>')+
     '<p class="hint61">CC indica a capacidade de conjuração. CCS mostra quanta concentração simultânea já está em uso. O mestre define requisitos e exceções.</p>';
   }else if(tab===5){
    body+=b.history.map(h=>'<p><b>R'+h.turn+' · '+E(h.name)+'</b> — '+E(h.msg)+'</p>').join('')||'<p class="empty61">Nenhum evento ainda.</p>';
   }else if(tab===6){
    body+=line(btn('secret','Novo segredo',true))+'<p>O jogador verá somente as descobertas publicadas e os modificadores que você aplicar. A origem verdadeira fica reservada.</p>'+
      priv.map(({private58:v},i)=>'<article><h3>'+E(v.name)+'</h3><p>'+E(v.truth)+'</p><p>'+E(v.hidden)+'</p>'+line(btn('secret:'+i,'Editar')+btn('reveal:'+i,'Revelar trecho')+btn('apply:'+i,'Aplicar efeito visível')+btn('erase:'+i,'Excluir'))+'</article>').join('')
   }else{
    body+=line(H.kinds.map((k,i)=>tabOf({kind:k})===tab?btn('new:'+i,'+ '+k,true):'').join(''))+
      (visible.map(x=>row(s,x,!local,master)).join('')||'<p class="empty61">Nada aqui ainda. Os registros que você criar aparecem neste espaço.</p>');
   }
   const nav=heads.map((_,i)=>i===6&&!master?'':btn('tab:'+i,tools[i]+(b.list.some(x=>tabOf(x)===i&&(x.request||x.pending))?' •':''),i===tab)).join('');
   d.page(body,local?'<small>Salve a ficha para concluir.</small>':line(btn('refresh','Atualizar')+(!S.table()?btn('round','Rodada fora da mesa'):'')),line(nav));
   Menus72.layout(d,'energy',s.characterName,tab);
   if(tab>0&&tab<5)Menus72.filter(d,visible.map(x=>[x.name+' '+x.kind,H.isOn(x)]),tab);
   if(!tab){
    const band=d.querySelector('.band58');
    band.insertAdjacentHTML('afterend','<h3>Minhas afinidades</h3>');
    const hint=d.querySelector('.hint61');
    if(hint)hint.outerHTML=section('O que são CC e CCS?',hint.outerHTML)
   }
   const foot=d.querySelector('footer');
   foot.insertAdjacentHTML('afterbegin','<span class="status72" role="status">'+(draft?'Afinidades por salvar':'')+'</span>');
   if(!tab&&energyFields[s.energyType])foot.insertAdjacentHTML('beforeend',btn('profile',local?'Aplicar à ficha':'Salvar afinidades',true));
   const tips={mimic:'Ex. fogo, gelo ou sorte',nature:'O que sua aura imita e quais são seus limites?',awakening:'Que experiência mudou sua aura?',natural:'Quais elementos você manifesta com facilidade?',learned:'O que aprendeu com a prática?',study:'Anote estudos e aplicações de magia.',belief:'O que sustenta sua fé?',domains:'Ex. proteção, luz ou fogo',faith:'Quais milagres mudaram e como recuperá-los?'};
   for(const el of d.querySelectorAll('.affinity72 [data-k]'))el.placeholder=tips[el.dataset.k]||'';
   
   d.scrollTop=0
  }
  async function commit(fn,profileSaved=false){
   if(local){
    const t={...s,codex58:structuredClone(b)};fn(t);t.codex58.rev++;S.size(t);s=t;
    state.codex58=t.codex58;document.getElementById('fClass').dispatchEvent(new Event('input',{bubbles:true}))
   }else s=await S.save(s.id,b.rev,fn);
   if(profileSaved)draft=null;b=s.codex58;draw();d.say(b.history[0]?.msg||'Salvo')
  }
  async function loadSecrets(){priv=await S.secrets(s.id,uid);draw()}
  d.act=async(id,i)=>{
   if(id==='tab'){tab=+i;if(tab===6&&master)return loadSecrets();draw();return}
   if(id==='refresh'){if(tab===6&&master)await loadSecrets();return reload()}
   if(tab===6&&master){
    const old=priv[i];
    if(id==='secret')return privateEdit(old,async v=>{await S.secret(s.id,uid,v,old);await loadSecrets()});
    if(id==='erase'&&await HSMenu84.ask('Excluir este registro reservado?')){await B.templates().doc(old.key).delete();return loadSecrets()}
    if(id==='reveal'||id==='apply'){
     const alias=await HSMenu84.input('Título visível na ficha');if(!alias?.trim())return;
     const message=await HSMenu84.input('Escreva somente o que será revelado');if(message==null)return;
     if(!await HSMenu84.ask('Publicar em '+s.characterName+'?\n'+alias+' · '+message+(id==='apply'?'\n'+showMods(old.private58.attributes):'')))return;
     return commit(t=>{
      if(id==='apply'){
       const entry=H.fresh(old.private58.kind==='Bênção'?'Bênção':'Maldição');
       Object.assign(entry,{name:alias,description:message,state:'Ativo',attributes:old.private58.attributes,cost:0,upkeep:0,left:0});t.codex58.list.push(entry)
      }
      H.log(t.codex58,{name:alias},'Descoberta · '+message)
     })
    }
    return
   }
   if(id==='profile'){const v=collect(d);return commit(t=>{t.codex58.profile=v;H.log(t.codex58,{name:H.label(t)},'Afinidades atualizadas')},true)}
   if(id==='round'){
    if(b.list.some(x=>x.token||x.pending))throw Error('Resolva as pendências ou avance a iniciativa na mesa vinculada.');
    if(await HSMenu84.ask('Processar uma rodada fora da mesa?'))await commit(t=>H.tick(t,crypto.randomUUID()));return
   }
   const x=b.list[i];
   if(id==='new'||id==='edit'||id==='deal'){
    const creating=id==='new';
    return edit(creating?H.fresh(H.kinds[i]):x,next=>commit(t=>{
     const g=t.codex58;
     if(!creating&&H.isOn(x)&&next.duration!==x.duration)next.left=next.duration;
     if(creating)g.list.push(next);else g.list[i]=next;
     if(H.isOn(next)&&H.slots(t)+(t.forms57?Forms57.slots(t.forms57):0)>HS49.profile(t.resources.energyXP,t).ccs)throw Error('CCS insuficiente.');
     H.log(g,next,creating?'Registro criado':id==='deal'?'Renegociação · '+next.clauses:'Registro atualizado')
    }))
   }
   if(id==='fusion')return Panel57.open(s.id,master);
   if(id==='inspect')return Encounter56.panel(x.token);
   if(id==='delete'&&!await HSMenu84.ask('Excluir '+x.name+'?'))return;
   if(id==='start'&&x.state==='Morto'&&S.owner()&&!await HSMenu84.ask('Autorizar o retorno desta criatura após a recuperação?'))return;
   const request=id==='request'||id==='start'&&H.creature(x)&&!S.owner();
   if(request&&!await HSMenu84.ask('Enviar o pedido ao painel do mestre? A entrada e a retirada de tokens são confirmadas na mesa.'))return;
   const conflict=id==='start'&&H.conflicts(b,x).length>0;
   if(conflict&&!request&&(!master||!await HSMenu84.ask('Há incompatibilidades. Autorizar o conflito como mestre?')))throw Error('A ativação requer decisão do mestre.');
   if(id==='start'&&!request&&!await HSMenu84.ask('Ativar '+x.name+'? Custo final de '+HS49.cost(H.num(x.cost),HS49.profile(s.resources.energyXP,s))+' de energia e '+x.ccs+' CCS.'))return;
   if(id==='end'&&!await HSMenu84.ask('Encerrar '+x.name+'?'))return;
   if(id==='status'){
    const sub=modal('Estado da manifestação');
    sub.page(F('next','Novo estado','Suprimido',['Adormecido','Suprimido','Selado','Purificado','Removido','Transferido','Transformado','Assimilado'])+text('reason','Condições e consequências',''),line(btn('ok','Confirmar',true)));
    sub.act=async()=>{const v=collect(sub);await commit(t=>H.stop(t,t.codex58.list[i],v.next,v.next+' · '+v.reason));sub.close()};return
   }
   let note='';
   if(['note','purify','death','violate','transfer','loss'].includes(id)){
    note=await HSMenu84.input(({note:'Fato, evolução ou descoberta',purify:'Resultado da tentativa de purificação',death:'Consequências, rompimento e herança espiritual',violate:'Cláusula, resolução e consequências',transfer:'Quantidade positiva para enviar ou negativa para receber',loss:'Consequência da perda de controle'})[id],id==='loss'?x.loss:'');
    if(!note?.trim())return
   }
   if(x.pending&&['end','violate'].includes(id)&&!master)throw Error('Confirme a manutenção pendente.');
   await commit(t=>{
    const g=t.codex58,y=g.list[i];
    if(request){y.request=id==='start'?'Invocar':'Retirar';H.log(g,y,'Solicitação · '+y.request);return}
    switch(id){
     case 'deny':delete y.request;H.log(g,y,'Pedido recusado');break;
     case 'start':
      if(H.creature(y)){
       if(y.renew){
        const damage=y.body.damage;HS56.generate(y.body,false);y.body.damage=damage;y.body.round=1
       }
       if(HS56.status(y.body)==='Morto')throw Error('Resolva a morte ou restaure a criatura antes de invocar.');
       y.enter=true
      }
      H.activate(t,y,conflict);break;
     case 'end':H.stop(t,y,'Encerrado');break;
     case 'death':y.legacy=note;y.body.dead=true;H.stop(t,y,'Morto','Morte · '+note);break;
     case 'loss':if(y.loss==='Dissipação')H.stop(t,y,'Encerrado',note);else{y.orders=note;H.log(g,y,'Controle · '+note)}break;
     case 'transfer':H.transfer(t,y,Math.abs(Number(note)),Number(note)>0);break;
     case 'step':H.step(t,y);break;
     case 'delete':g.list.splice(i,1);H.log(g,y,'Registro excluído');break;
     case 'violate':y.state=y.state==='Violado'?'Ativo':'Violado';H.log(g,y,y.state+' · '+note);break;
     case 'purify':H.log(g,y,'Purificação · '+note);break;
     case 'note':H.log(g,y,note);break;
    }
   })
  };draw()
 }
 async function open(id,master=false,tab=0){
  try{const s=await S.read(id),uid=S.table()?curUser.uid:auth.currentUser?.uid;return manage(s,false,!!master&&!!uid,uid,tab)}catch(e){HSMenu84.notice(e.message)}
 }
 function card(s,id,master){
  const box=document.createElement('section');box.className='b56 card57';
  const rows=H.list(s),shown=rows.filter(H.isOn);
  box.innerHTML=line((window.HSIcons?window.HSIcons.badge('triad','arcane','lg'):'')+'<div class="push56"><small>'+E(s.energyType||'Afinidades')+' · '+E(H.label(s))+'</small><h3>Energia</h3><p>Afinidades, invocações, vínculos, maldições e contratos.</p></div>'+btn('book58','Gerenciar energia',true))+
   (shown.length?'<p>'+E(shown.map(x=>x.name+' · '+x.state).join(' / '))+'</p>':'')+
   (rows.some(x=>x.request||x.pending)?'<p class="bad56">Há solicitações ou rodadas pendentes.</p>':'');
  box.querySelector('button').onclick=()=>open(id,master);
  Menus72.shortcuts(box,[[1,'Invocações'],[2,'Vínculos'],[3,'Efeitos']],key=>open(id,master,key));return box
 }
 function setup(){
  for(const k of ['newAbilityDesc','newTechniqueDesc']){
   const src=document.getElementById(k),l=document.createElement('label');l.textContent='Componentes e método de manifestação';
   const input=document.createElement('input');input.id=k+'58';input.placeholder='Ex. gesto obrigatório, oração opcional';input.maxLength=450;l.append(input);src.after(l)
  }
  const box=document.getElementById('editor57');if(!box)return;
  const el=document.createElement('div');el.className='b56 card57';box.after(el);el.innerHTML=btn('editor58','Energia e vínculos',true);
  el.onclick=()=>manage({...state,energyType:document.getElementById('fEnergy').value,resources:state.resources||{}},true)
 }
 return {open,card,setup}
})();
