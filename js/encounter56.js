window.Encounter56=(()=>{
 const H=HS56,{E,modal,btn,grid,line,section,field:F,collect,editor,encode,decode,templates,stamp,validate}=Book56;
 const tokens=()=>db.collection('hsTables').doc(curTable.id).collection('tokens');
 const sheets=()=>db.collection('hsSheets');
 const owner=()=>{if(!isTableOwner())throw Error('Apenas o mestre desta mesa pode alterar as criaturas.')};
 const copy=x=>structuredClone(x);
 const now=c=>({...H.project(c),updatedAt:stamp()});
 const liveDoc=(c,rev,id)=>({...encode(c,curUser.uid,'live',rev),table56:curTable.id,model56:id||''});
 async function spawn(c,n,vary,model){
  owner();validate(c);
  const batch=db.batch();
  for(let i=0;i<n;i++){
   const ref=tokens().doc(),x=copy(c);
   if(vary)H.generate(x,true,true);
   if(n>1){x.alias=(x.alias||'Criatura')+' '+(i+1);x.name+=' '+(i+1)}
   H.log(x,'Entrada em cena');
   batch.set(templates().doc(ref.id),liveDoc(x,1,model));
   batch.set(ref,{...now(x),ownerId:curUser.uid,npc:true,sceneId:curTable.activeSceneId||null,color:/^#[a-f0-9]{6}$/i.test(x.color)?x.color:'#a77b52',x:snapAxisToGrid(.45+i%5*.04,baseMapW,boardCellPx),y:snapAxisToGrid(.35+Math.floor(i/5)*.05,baseMapH,boardCellPx),visionOn:!!x.visionOn,visionRadius:x.visionRadius||12})
  }
  await batch.commit()
 }
 async function read(id){
  owner();const t=(await templates().doc(id).get()).data();
  if(!t||t.kind56!=='live'||t.table56!==curTable.id)throw Error('Instância indisponível nessa mesa.');
  return {id,c:decode(t),rev:t.rev56,model:t.model56,table:t.table56}
 }
 // Não há rolagem dentro da transação. Uma repetição usa a mesma prévia.
 async function write(rows,targets=[],update=null,remove=false){
  owner();
  if(rows.some(x=>x.table!==curTable.id))throw Error('A mesa mudou.');
  await db.runTransaction(async tx=>{
    const linked58=new Map();
    for(const x of rows){
      const doc=(await tx.get(templates().doc(x.id))).data(),tok=(await tx.get(tokens().doc(x.id))).data();
      if(doc?.bond58)linked58.set(x.id,{sheet58:doc.sheet58,bond58:doc.bond58});
      if(!doc||!tok?.creature56||doc.table56!==curTable.id||doc.rev56!==x.rev)throw Error('A criatura mudou. Reabra o painel para conferir.');
    }
    const people=[];
    for(const t of targets){
      const ref=sheets().doc(t.id),s=(await tx.get(ref)).data();
      if(!s)throw Error('Ficha do participante indisponível.');
      people.push({ref,s,t})
    }
    for(const {ref,s,t} of people)tx.update(ref,{...update(t,s),updatedAt:stamp()});
    for(const x of rows){
      if(remove&&linked58.has(x.id))throw Error('Retire pelo painel de vínculos.');
      if(remove){tx.delete(templates().doc(x.id));tx.delete(tokens().doc(x.id));if(liveInitiative[x.id])tx.delete(initiativeRef().doc(x.id));continue}
      validate(x.c);
      tx.set(templates().doc(x.id),{...liveDoc(x.c,x.rev+1,x.model),...linked58.get(x.id)});tx.update(tokens().doc(x.id),now(x.c))
    }
  });
  rows.forEach(x=>x.rev++)
 }
 async function remove(id){if(await HSMenu84.ask('Remover a cópia da mesa e seu histórico? O modelo permanece salvo.'))await write([await read(id)],[],null,true)}
 const people=()=>Object.values(liveTokens).filter(t=>t.sheetId&&isTokenInActiveScene(t)).filter((x,i,a)=>a.findIndex(y=>y.sheetId===x.sheetId)===i);
 const memberOptions=()=>people().map(t=>t.name+' · '+t.sheetId);
 function regionPanel(c){
  return grid(c.parts.map((p,i)=>`<article><b>${E(p.name)} ${p.vital?'◆':''}</b><p>${p.cur} / ${p.max} HP</p><progress value="${Math.max(0,p.cur)}" max="${p.max}"></progress><p>Artificial ${p.armorNow||0}/${p.armor||0} · Natural ${p.naturalNow||0}/${p.natural||0}</p>${p.cur<=0?'<small class="bad56">'+E(p.effect||'Incapacitada')+'</small>':''}${p.regen?btn('regen:'+i,'Regenerar +'+p.regen):''}
   ${c.margin&&p.vital&&p.cur<=0&&H.status(c)!=='Morto'&&['Incapacitado','Estabilizado'].includes(H.status(c))?line((!p.margin||p.margin==='pending'?btn('fate:'+i+':roll','Margem D100'):'')+(p.margin==='slow'?btn('fate:'+i+':tick','Morte lenta'):'')+(c.stabilize&&['slow','out'].includes(p.margin)?btn('fate:'+i+':med','Medicina')+btn('fate:'+i+':magic','Magia'):''))+E(p.margin==='dead'?'Perda definitiva':p.margin==='stable'?'Estável':''):''}</article>`).join(''))
 }
 function damageForm(c){
  return grid(F('zone','Região',c.parts[0].name,c.parts.map(x=>x.name))+F('amount','Dano após defesa ou cura',1,'n')+F('type','Tipo de dano','Corte')+F('conditions','Condições separadas por vírgula','')+F('shield','Usar escudo',false,'check')+F('critical','Crítico perfurante vital',false,'check'))+
   section('Penetração e desgaste',grid(F('scope','Camada afetada','Artificial',['Artificial','Natural','Escudo','Todas'])+F('pen','Penetração (%)',0,'n')+F('anti','Antiarmadura (%)',0,'n')))+
   '<div class="note56" data-preview></div>'+line(btn('hit','Aplicar dano',true)+btn('heal','Curar'))+
   section('Ataque e defesa comparados',grid(F('attack','Bônus de ataque',Math.floor(Math.max(...H.effectStats(c))/5),'signed')+F('def','Bônus de defesa',c.defense||0,'signed')+F('style','Defesa','Bloqueio',['Bloqueio','Corporal','Esquiva','Aparar'])+F('reach','Alcance para contra-atacar',false,'check')+F('raw','Dano bruto',c.damage,'n'))+btn('roll','Rolar e preencher o dano')+'<p data-roll></p>')
 }
 function op(c,v,heal=false){return H.hit(c,{...v,index:c.parts.findIndex(p=>p.name===v.zone),heal})}
 function explain(c){
   return [c.species,c.cat,'Nv. '+c.level,H.rank(c),H.status(c),'Rodada '+c.round].filter(Boolean).join(' · ')
 }
 async function panel(id){
  let x=await read(id);const d=modal('Criatura em cena');
  async function commit(c,msg){
    if(msg)H.log(c,msg);const next={...x,c};await write([next]);x=next;draw();if(msg)d.say(msg)
  }
  function draw(){
   const c=x.c,pr=HS49.profile(c.energyXP),stats=H.effectStats(c);
   const phases=c.phases.map((p,i)=>`<article><b>${E(p.name)}</b> · ${p.active?'Ativa':H.ready(c,p)?'Disponível':p.ignored?'Ignorada':'Aguardando'}<p>${E(p.effect)}</p>${line(p.active?(p.undo?btn('phase:'+i,'Reverter'):''):btn('phase:'+i,'Ativar')+btn('defer:'+i,'Adiar')+btn('ignore:'+i,p.ignored?'Reavaliar':'Ignorar'))}</article>`).join('');
   d.draw(`<h3>${E(c.name)}</h3><p>${E(explain(c))}</p><p>${H.attrs.map((k,i)=>k+' '+stats[i]).join(' · ')}</p>
    <p>${E(c.mind)} · ${E(c.personality)} · ${E(c.strategy)}\n${E(c.flight)}\n${E(c.death)}</p>
    ${c.phases.some(p=>H.ready(c,p)&&p.defer!==c.round)?'<div class="note56">Mudança de fase disponível. Confirme a transformação.</div>':''}
    ${phases}
    ${line(btn('edit','Ficha completa')+btn('round','Avançar rodada')+btn('restore','Restaurar modelo')+btn('survivor','Salvar sobrevivente'))}
    <p>Barreira ${c.barrierNow||0}/${c.barrier||0} · Escudo ${c.shieldNow||0}/${c.shield||0} · ${E(c.mode)}</p>
    ${regionPanel(c)}${damageForm(c)}
    <h3>Reservas e habilidades</h3><p>${pr.name} · CC ${c.used||0}/${pr.cc} · CCS ${H.add(c.skills.filter(s=>s.left),s=>s.ccs)}/${pr.ccs}</p>
    ${grid(c.resources.map((r,i)=>'<article>'+E(r.name)+' · '+r.cur+'/'+r.max+(H.disabled(c,r)?'<p>Bloqueada · '+E(r.loss)+'</p>':'')+line(btn('resource:'+i,'Ajustar'))+'</article>').join(''))}
    ${c.skills.map((s,i)=>'<article><b>'+E(s.name)+'</b><p>'+E(s.effect)+' · '+E(s.resource)+' '+(s.cost||0)+' · Recarga '+(s.wait||0)+' · Duração '+(s.left||0)+(H.disabled(c,s)?s.partial?' · Parcial':' · Bloqueada':'')+'</p>'+line(btn('use:'+i,'Usar')+(s.left?btn('stop:'+i,'Encerrar'):''))+'</article>').join('')}
    ${section('Condições e propriedades',c.conditions.map(t=>'<p>'+E(t.name)+' · '+t.left+' rodada(s)</p>').join('')+c.traits.map(t=>'<p>'+E([t.layer,t.kind,t.type,t.value,t.part].join(' · '))+'</p>').join('')+line(btn('edit','Ajustar ficha')))}
    ${section('Extração e inventário',lootPanel(c))}
    ${section('Revelar descoberta',revealPanel(c))}
    ${section('Registro privado',c.history.map(t=>'<p>'+E(t)+'</p>').join('')+'<p>'+E(c.notes)+'</p>')}`,line(btn('meeting','Simular e encerrar encontro',true)+btn('refresh','Recarregar')));
   const preview=()=>{const out=d.querySelector('[data-preview]');try{out.textContent=op(copy(c),collect(d))}catch(err){out.textContent=err.message}};
   d.oninput=preview;preview()
  }
  d.act=async(id,i,k)=>{
    const c=copy(x.c),v=collect(d),p=c.parts[i],s=c.skills[i],phase=c.phases[i];
    if(id==='edit')return editor(c,next=>commit(next,'Ajuste do mestre'),true);
    if(id==='refresh'){x=await read(x.id);draw();return}
    if(id==='meeting')return open();
    if(id==='roll'){
      const natural=H.die(20),a=H.die(20)+H.num(v.attack),b=natural+H.num(v.def);
      const opts={tipo:({Corporal:'corpo',Esquiva:'esquiva',Aparar:'aparar',Bloqueio:v.shield?'escudo':'arma'})[v.style],ataque:a,defesa:b,dano:H.nat(v.raw),natural,alcance:v.reach,alvo:v.zone,membro:v.zone};
      let res=HSDefesa51.resolve(opts);
      if(res.desempatar){
       const tie=await HSMenu84.pick('Empate em '+a+' · quem venceu?',['Defesa','Ataque']);
       if(tie===null)return;
       res=HSDefesa51.resolve({...opts,empate:tie===0});
      }
      const dealt=res.valor;
      d.querySelector('[data-k=amount]').value=dealt;d.querySelector('[data-roll]').textContent='Ataque '+a+' · Defesa '+b+' · Dano '+dealt+(res.contra?' · Contra-ataque '+res.contra:'');d.oninput();return
    }
    if(id==='hit'||id==='heal'){
      const msg=op(c,v,id==='heal');if(c.mode!=='Automático'&&!await HSMenu84.ask(msg+'\nAplicar?'))return;
      return commit(c,msg)
    }
    if(id==='regen')return commit(c,H.hit(c,{heal:true,index:+i,amount:p.regen}));
    if(id==='fate'){
      const act=await HSMargem.ask({dataset:{margin:k}});if(!act)return;
      return commit(c,p.name+' · '+HSMargem.resolve({tronco:p},'tronco',act,false))
    }
    if(id==='phase'){if(!await HSMenu84.ask('Confirmar alteração de fase?'))return;H.phase(c,phase)}
    if(id==='ignore'){phase.ignored=!phase.ignored;H.log(c,'Gatilho revisto · '+phase.name)}
    if(id==='defer'){phase.defer=c.round;H.log(c,'Fase adiada · '+phase.name)}
    if(id==='use')H.use(c,s);
    if(id==='stop'){s.left=0;H.log(c,'Encerrada · '+s.name)}
    if(id==='round'){if(c.mode==='Manual'){c.round++;c.used=0;H.log(c,'Rodada manual '+c.round)}else H.turn(c)}
    if(id==='resource'){
      const r=c.resources[i],amount=await HSMenu84.input('Novo valor de '+r.name+' (máximo '+r.max+')',r.cur);if(amount==null)return;
      r.cur=H.clamp(amount,0,r.max);H.log(c,r.name+' · '+r.cur)
    }
    if(id==='restore'){
     if(!await HSMenu84.ask('Restaurar esta cópia pelo modelo atual? O registro de XP e as retiradas serão preservados.'))return;
     const t=(await templates().doc(x.model).get()).data();if(!t?.kind56)throw Error('Modelo original indisponível.');
     const restored=decode(t);restored.paid=c.paid||false;restored.loot=c.loot;restored.treasure=c.treasure;restored.history=c.history;
     return commit(restored,'Modelo restaurado')
    }
    if(id==='survivor'){c.name+=' · sobrevivente';await templates().add(encode(c,curUser.uid));d.say('Salvo no bestiário.');return}
    if(['give','extract','treasure','reveal'].includes(id)){const next=await lootAction(x,id,i,v);if(next){x=next;draw();d.say(x.c.history[0])}return}
    await commit(c)
  };draw()
 }

 function lootPanel(c){
   return F('recipient','Destinatário','',['',...memberOptions()])+grid(F('bonus','Bônus do teste',0,'signed')+F('qty','Unidades a retirar',1,'n'))+
    line(btn('treasure',c.treasure?'D100 · '+c.treasure:'Gerar tesouro D100'))+c.loot.map((t,i)=>{
      const p=c.parts.find(x=>x.name===t.part);
      return '<article><b>'+E(t.name)+' × '+t.qty+'</b><p>'+E([t.kind,t.part,p?p.cur+'/'+p.max+' HP':'',t.tools,t.price,t.secret].filter(Boolean).join(' · '))+'</p>'+
       (t.kind==='Tesouro D100'&&!(c.treasure>=t.low&&c.treasure<=t.high)?'Fora da faixa':line(btn('give:'+i,'Transferir')+(t.dc?btn('extract:'+i,'Testar CD '+t.dc+' e transferir'):'')))+'</article>'
    }).join('')
 }
 function revealPanel(c){
  return F('subject','Registro',c.alias)+grid(F('kind','Tipo','Espécie',['Espécie','Indivíduo','Rumor'])+F('audience','Revelar para','Todos os participantes',['Todos os participantes',...memberOptions()]))+
   F('fact','Somente este texto e o título serão compartilhados','','area')+line(btn('reveal','Registrar descoberta'))
 }
 async function lootAction(x,id,i,v){
   const c=copy(x.c),next={...x,c},it=c.loot[i];
   if(id==='treasure'){
     if(c.treasure)throw Error('Esta cópia já possui resultado.');
     c.treasure=H.die(100);H.log(c,'Tesouro D100 · '+c.treasure);await write([next]);return next
   }
   const peopleNow=people(),who=id==='reveal'?v.audience:v.recipient;
   const targets=peopleNow.filter(t=>who==='Todos os participantes'||who===t.name+' · '+t.sheetId).map(t=>({id:t.sheetId}));
   if(!targets.length)throw Error('Escolha o destinatário na cena.');
   if(id==='reveal'){
     if(!v.fact.trim())throw Error('Escreva a descoberta.');
     if(!await HSMenu84.ask('Revelar a '+targets.length+' personagem(ns)?\n'+v.subject+' · '+v.fact))return;
     const entry={name:v.subject,kind:v.kind,text:v.fact};
     H.log(c,'Descoberta · '+v.subject);
     await write([next],targets,(_,s)=>({discoveries56:[...s.discoveries56||[],entry]}));return next
   }
   const q=H.nat(v.qty),p=c.parts.find(x=>x.name===it.part);
   if(!q||q>it.qty)throw Error('Quantidade indisponível.');
   if(it.kind==='Tesouro D100'&&!(c.treasure>=it.low&&c.treasure<=it.high))throw Error('Fora da faixa de espólios.');
   if(!await HSMenu84.ask((p&&p.cur<=0?'Região destruída. Confirme se o material ainda é aproveitável.\n':'')+'Transferir '+q+' × '+it.name+' para '+who+'?'))return;
   if(id==='extract'){
     const die=H.die(20),result=die+H.num(v.bonus);H.log(c,'Extração · '+result+' contra '+it.dc);
     if(result<it.dc&&die!==20||die===1){H.log(c,'Falha na extração · '+result);await write([next]);return next}
   }
   const item={name:it.name,qty:q,weight:Math.max(0,H.num(it.weight)),description:it.props||'',quality50:it.quality||'',gear55:{rarity:it.rarity||'',price:it.price||''}};
   it.qty-=q;H.log(c,'Transferência · '+q+' × '+it.name);
   await write([next],targets,(_,s)=>({inventoryItems:[...s.inventoryItems||(s.inventory?[s.inventory]:[]),item]}));return next
 }
 const methods=['Integral','Igualitária','Contribuição','Base e bônus','Personalizada'];
 function awards(rows,team,v){
   const unpaid=rows.filter(x=>!x.c.paid);
   const base=l=>H.add(unpaid,x=>H.xp(x.c,l,v.replace));
   const shared=base(Math.round(H.add(team,x=>x.c.level)/Math.max(1,team.length)));
   const sum=H.add(team,x=>H.nat(v['con'+x.i]));
   if(v.method==='Contribuição'&&!sum)throw Error('Indique pelo menos uma contribuição positiva.');
   return team.map((t,i)=>{
     const extra=H.nat(v['con'+t.i]);
     return {...t,amount:v.method==='Personalizada'?extra:v.method==='Base e bônus'?base(t.c.level)+extra:v.method==='Igualitária'?Math.floor(shared/team.length)+(i<shared%team.length?1:0):v.method==='Contribuição'?Math.floor(shared*extra/sum):base(t.c.level)}
   })
 }
 async function open(){
  owner();const d=modal('Encontro da cena'),ids=Object.values(liveTokens).filter(t=>t.creature56&&!t.bond58&&isTokenInActiveScene(t));
  d.draw('<p>Conferindo fichas e instâncias…</p>');
  try{
   let rows=await Promise.all(ids.map(t=>read(t.id)));
   const team=await Promise.all(people().map(async(t,i)=>{
    let s;try{s=(await sheets().doc(t.sheetId).get()).data()}catch(e){if(e.code!=='permission-denied')throw e}
    const c=s?H.fromSheet(window.Forms57?Forms57.projection(s):s):H.fresh();if(!s){c.name=t.name;c.unknown=true}
    return {c,id:t.sheetId,i,missing:!s,level:s?.level}
   }));
   if(!rows.length){d.draw('<p>Adicione uma criatura pelo bestiário da Leva 56 à cena atual. NPCs antigos podem ser convertidos sem alterar o original.</p>');return}
   const chosen=v=>rows.filter((x,i)=>v['enemy'+i]);
   const players=v=>team.filter(x=>v['hero'+x.i]).map(x=>({...x,c:{...x.c,damage:H.nat(v['dmg'+x.i]),types:v['types'+x.i],range:v['range'+x.i]}}));
   function draw(){
    d.draw('<h3>Personagens</h3><p>Revise o dano médio por rodada e o alcance. O site não interpreta efeitos escritos em texto livre.</p>'+
    (team.map(({c,i,missing})=>'<article>'+F('hero'+i,c.name+(missing?' · sem acesso à ficha':' · Nv. '+c.level),true,'check')+
      grid(F('dmg'+i,'Dano médio',c.damage,'n')+F('types'+i,'Tipos de dano','')+F('range'+i,'Alcance ou voo',false,'check')+F('con'+i,'Peso, bônus ou XP',1,'n'))+'</article>').join('')||'<p>Não há personagens na cena. Entre com uma ficha para comparar.</p>')+
    '<h3>Criaturas</h3>'+rows.map((x,i)=>line(F('enemy'+i,x.c.name+' · '+explain(x.c)+(x.c.paid?' · XP pago':''),true,'check')+btn('sheet:'+i,'Gerenciar'))).join('')+
    grid(F('adjust','Fator do cenário (1 = neutro)',1,'float')+F('context','Terreno e preparação',''))+
    '<div data-report></div>'+
    section('Ações coletivas',grid(F('action','Ação','Teste',['Teste','Iniciativa','Dano','Cura','Condição','Remover condição','Reserva','Mover','Rodada','Restaurar recursos','Remover da cena'])+F('key','Nome da região, condição ou reserva','Tronco')+F('value','Valor, bônus ou duração',1,'signed')+F('type','Tipo de dano','Corte')+F('dx','Mover X em casas',1,'signed')+F('dy','Mover Y em casas',0,'signed'))+btn('batch','Aplicar aos selecionados'))+
    section('Resolução e XP',grid(F('outcome','Resolução','Derrota',['Derrota','Captura','Rendição','Negociação','Purificação','Objetivo cumprido','Outra'])+F('method','Distribuição',methods[0],methods)+F('replace','Fator alternativo opcional','','float'))+
      '<p>O fator opcional substitui o ajuste de nível. Para divisão e contribuição usamos a média de nível dos selecionados. Peso, bônus ou XP é individual. Entidades exigem XP definido pelo mestre.</p><div data-pay></div>'+btn('pay','Confirmar distribuição',true),true),
      line(btn('reload','Atualizar dados')+btn('book','Bestiário')))
    d.oninput=()=>{
     const v=collect(d),a=players(v),b=chosen(v),out=d.querySelector('[data-report]'),xp=d.querySelector('[data-pay]');
     out.innerHTML=['Atual','Potencial máximo'].map((name,i)=>{
      const r=H.compare(a.map(x=>x.c),b.map(x=>x.c),!!i,v.adjust);
      return section(name+' · '+r.label,'<p>Grupo '+r.p+' · Inimigos '+r.e+' · Índice '+(r.ratio?.toFixed(2)??'—')+'</p><p class="bad56">'+E(r.alerts.join('\n'))+'</p><table><tr><th>Referência</th><th>Grupo</th><th>Inimigos</th></tr>'+r.rows.map(z=>'<tr>'+z.map(n=>'<td>'+E(n)+'</td>').join('')+'</tr>').join('')+'</table>',!i)
     }).join('');
     try{xp.innerHTML='<p>'+E(awards(b,a,v).map(x=>x.c.name+' · '+x.amount+' XP').join('\n'))+'</p>'}catch(err){xp.textContent=err.message}
    };d.oninput()
   }
   d.act=async(id,i)=>{
    if(id==='sheet')return panel(rows[i].id);
    if(id==='reload'){d.close();return open()}
    if(id==='book')return Book56.library({uid:curUser.uid,allowAddToTable:true});
    const v=collect(d),target=chosen(v).map(copy);
    if(!target.length)throw Error('Selecione criaturas.');
    if(id==='pay'){
     const unpaid=target.filter(x=>!x.c.paid),teamNow=players(v);
     if(!unpaid.length)throw Error('As recompensas selecionadas já foram entregues.');
     if(!teamNow.length||teamNow.some(x=>x.missing))throw Error('Selecione participantes com acesso à ficha.');
     if(v.method!=='Personalizada'&&unpaid.some(x=>x.c.cat==='Entidade'&&(x.c.xpOverride==null||x.c.xpOverride==='')))throw Error('Configure o XP da entidade.');
     const paid=awards(unpaid,teamNow,v);
     if(!paid.some(x=>x.amount>0))throw Error('A distribuição está zerada.');
     if(!await HSMenu84.ask('Registrar '+v.outcome+' uma única vez?\n'+paid.map(x=>x.c.name+' · '+x.amount+' XP').join('\n')))return;
     for(const x of unpaid){x.c.paid=true;H.log(x.c,v.outcome+' · '+paid.map(t=>t.c.name+' +'+t.amount).join(', '))}
     await write(unpaid,paid,(t,s)=>{if(s.level!==t.level)throw Error('Nível alterado. Atualize o encontro.');return {xp:firebase.firestore.FieldValue.increment(t.amount)}});
     d.close();return open()
    }
    if(id!=='batch'||!await HSMenu84.ask(v.action+' · '+target.length+' criatura(s)?'))return;
    if(v.action==='Iniciativa'||v.action==='Mover'){
      const batch=db.batch();
      for(const x of target){
        const t=liveTokens[x.id],mod=Math.floor(H.effectStats(x.c)[6]/5);
        if(v.action==='Iniciativa')batch.set(initiativeRef().doc(x.id),{name:t.name,tokenId:x.id,value:H.die(20)+mod,mod,kind:'npc',by:curUser.uid});
        else batch.update(tokens().doc(x.id),{x:H.clamp(t.x+v.dx*boardCellPx/baseMapW,0,1),y:H.clamp(t.y+v.dy*boardCellPx/baseMapH,0,1),updatedAt:stamp()})
      }
      await batch.commit();d.say('Ação concluída.');return
    }
    const report=[];
    for(const x of target){
     const c=x.c,r=c.resources.find(y=>y.name===v.key);
     let msg=v.action;
     switch(v.action){
      case 'Teste':msg+=' · '+(H.die(20)+H.num(v.value));break;
      case 'Dano':case 'Cura':msg=op(c,{zone:v.key,amount:H.nat(v.value),type:v.type},v.action==='Cura');break;
      case 'Reserva':if(!r)throw Error('Reserva ausente em '+c.name);r.cur=H.clamp(r.cur+v.value,0,r.max);break;
      case 'Condição':c.conditions.push({name:v.key,left:Math.max(1,H.nat(v.value))});break;
      case 'Remover condição':c.conditions=c.conditions.filter(x=>x.name!==v.key);break;
      case 'Restaurar recursos':c.resources.forEach(y=>y.cur=y.max);break;
      case 'Rodada':if(c.mode!=='Manual')H.turn(c);else{c.round++;c.used=0}break;
     }
     H.log(c,msg);report.push(c.name+' · '+msg)
    }
    await write(target,[],null,v.action==='Remover da cena');
    if(v.action==='Remover da cena'){d.close();return open()}
    rows=rows.map(x=>target.find(y=>y.id===x.id)||x);draw();d.say(report.join('\n'))
   };draw()
  }catch(err){d.say(err.message,true)}
 }
 async function autoRound(){
   if(!isTableOwner())return;
   const rows=await Promise.all(Object.values(liveTokens).filter(t=>t.creature56&&isTokenInActiveScene(t)).map(t=>read(t.id)));
   const active=rows.filter(x=>x.c.mode==='Automático');
   if(active.length){for(const x of active)H.turn(x.c);await write(active)}
 }
 return {open,panel,spawn,remove,autoRound,awards,read,write}
})();
