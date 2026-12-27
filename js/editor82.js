// A edição guiada usa o mesmo estado e as mesmas validações da ficha completa.
window.Editor82=(()=>{
 const $=id=>document.getElementById(id);
 const make=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n};
 const button=(label,fn)=>{const b=make('button','chip82',label);b.type='button';b.onclick=fn;return b};
 const bar=()=>make('div','row82');
 function fold(label,nodes){
  const box=make('details','fold82');box.append(make('summary','',label));
  nodes[0].before(box);box.append(...nodes);return box
 }
 const types=['Ability','Technique'],forms={};
 let current='step-1',guided=true,main,checklist,mode,progress;
 const pages=()=>Array.from(document.querySelectorAll('#wizardNav a')).map(a=>$(a.hash.slice(1))).filter(s=>s&&s.style.display!=='none');
 function show(id,scroll=true){
  if(!main)return;
  const available=pages();
  const page=available.find(s=>s.id===id)||available[0];
  current=page.id;
  main.classList.toggle('guided82',guided);
  for(const s of main.querySelectorAll('.panel[id^="step-"]'))s.classList.toggle('current82',s===page);
  mode.textContent=guided?'Mostrar ficha inteira':'Ver uma etapa por vez';
  mode.setAttribute('aria-pressed',String(!guided));
  progress.textContent=guided?'Etapa '+(available.indexOf(page)+1)+' de '+available.length:'Ficha completa';
  if(page.id==='step-5')for(const f of Object.values(forms))f.sync?.();
  if(scroll)checklist.scrollIntoView({block:'start'});
  for(const s of available){
   const footer=s.querySelector('.footer82');
   if(!footer)continue;
   const next=available[available.indexOf(s)+1];
   footer.lastChild.textContent=next?'Avançar · '+document.querySelector('#wizardNav a[href="#'+next.id+'"]').textContent.replace(/^\s*\d+B?\s*/,'').trim()+' →':'Fim das etapas';
   footer.lastChild.disabled=!next
  }
  window.dispatchEvent(new Event('resize'));
 }
 function jump(id){
  const a=document.querySelector('#wizardNav a[href="#'+id+'"]');
  if(a)a.click()
 }
 function status(){
  const dc=isDeadlyCardsActive(),race=DATA.races.find(r=>r.id===state.raceId);
  const needsVariant=race?.variantChoice&&state.raceVariantChosen==null;
  const goals=[['step-1','Nome',!!$('fCharName').value.trim()],['step-1','Energia',!!$('fEnergy').value]];
  if(!dc)goals.push(['step-6',!race?'Raça':needsVariant?'Variante racial':'Traços raciais '+state.raceOptionalChosen.length+'/2',!!race&&!needsVariant&&state.raceOptionalChosen.length===2],['step-7','Traço maligno',hasMalignTrait()]);
  const area=$('goals82');
  const missing=goals.filter(g=>!g[2]);
  $('remaining83').textContent=missing.length?'Falta escolher · '+missing[0][1]+' →':'✓ Escolhas obrigatórias completas';
  $('remaining83').disabled=!missing.length;
  $('meter83').value=goals.length-missing.length;$('meter83').max=goals.length;
  if(area.dataset.signature!==JSON.stringify(goals)){
   area.dataset.signature=JSON.stringify(goals);
   area.replaceChildren(...goals.map(([id,label,done])=>{
    const b=button((done?'✓ ':'○ ')+label,()=>{
     jump(id);
     if(id==='step-1')$(label==='Nome'?'fCharName':'fEnergy').focus();
     if(id==='step-6'&&race)$('raceDetail').scrollIntoView({block:'start'})
    });
    b.classList.toggle('done82',done);return b
   }))
  }
  const roll=$('roll82');
  roll.disabled=!$('estaminaBoxRollBtn')&&!$('vigorBoxRollBtn');
  roll.textContent=roll.disabled?'Reservas iniciais definidas':'Rolar reservas iniciais pendentes';
  for(const t of types)forms[t].tab.textContent=(t==='Ability'?'Habilidades':'Técnicas')+' ('+(t==='Ability'?state.abilities:state.techniques).length+')';
  for(const b of $('skills82').children)b.disabled=skillPoolSpent()>=skillPoolMax()||state.skills.some(s=>HSProgress.skillKey(s.name)===HSProgress.skillKey(b.textContent));
 }
 function navigation(){
  main=document.querySelector('.wizard-main');
  checklist=make('section','guide82');main.prepend(checklist);
  const row=bar();progress=make('strong','');mode=button('',()=>{guided=!guided;show(current)});
  row.append(progress,mode);const goals=bar();goals.id='goals82';
  const meter=make('progress','');meter.id='meter83';meter.setAttribute('aria-label','Escolhas obrigatórias');
  const missing=button('',()=>{status();goals.querySelector('button:not(.done82)')?.click()});missing.id='remaining83';
  checklist.append(row,meter,missing,goals);
  const shortcuts=bar();shortcuts.append(button('Atributos',()=>jump('step-3')),button('Recursos',()=>jump('step-2')),button('Habilidades e técnicas',()=>jump('step-5')));
  checklist.append(shortcuts);
  for(const s of document.querySelectorAll('.wizard-main > .panel[id^="step-"]')){
   const footer=bar();footer.classList.add('footer82');
   footer.append(button('← Anterior',()=>$('editorPrev').click()),button('Próxima etapa →',()=>$('editorNext').click()));
   s.append(footer)
  }
  window.addEventListener('complementos:visibility-changed',()=>{show(current,false);status()});
  const hash=location.hash.slice(1);
  show(hash||current,false);
  const nodes=[$('fHeight').closest('.field-row'),$('fHand').closest('.field-row'),$('fXP').closest('.field-row'),$('step-1').querySelector('.xp47')];
  const folder=$('fFolder').closest('.field');
  const extras=Array.from(folder.children).filter(n=>n.matches('.card57'));
  $('step-1').querySelector('.footer82').before(fold('Nível, XP, inspiração e dados pessoais',nodes));
  if(extras.length)$('step-1').querySelector('.footer82').before(fold('Jornada, formas e vínculos',extras));
  $('step-1').querySelector('.footer82').firstChild.disabled=true;
  show(current,false);
 }
 function tools(){
  const a=bar(),sel=make('select','');sel.setAttribute('aria-label','Prioridade dos atributos');
  sel.add(new Option('Equilibrado',''));
  for(const [k,n] of ATTR_KEYS)sel.add(new Option('Priorizar '+n,k));
  let undo;
  const revert=button('Desfazer',()=>{state.attributes=undo;revert.disabled=true;redraw()});
  revert.disabled=true;
  function redraw(){renderAttrs();updateAttrPoolDisplay();renderResources();$('attrGrid').dispatchEvent(new Event('change',{bubbles:true}))}
  a.append(sel,button('Distribuir pontos livres',()=>{
   if(isDeadlyCardsActive())return;
   const cap=HSProgress.cap(charLevel()),v=state.attributes;
   undo={...v};let n=attrPoolMax()-attrPoolSpent();
   const keys=ATTR_KEYS.map(([k])=>k);
   while(n>0){
    const free=keys.filter(k=>v[k]<cap);if(!free.length)break;
    const key=free.includes(sel.value)?sel.value:free.sort((a,b)=>v[a]-v[b])[0];
    v[key]++;n--
   }
   revert.disabled=false;redraw()
  }),revert);
  revert.id='undoAttrs83';a.classList.add('attr82');$('attrGrid').before(a);
  const row=bar();row.id='skills82';
  for(const name of ['Percepção','Atletismo','Furtividade','Investigação','Medicina','Sobrevivência','Persuasão','Forjamento']){
   row.append(button(name,()=>{const el=$('newSkillName'),old=el.value;el.value=name;$('addSkillBtn').click();el.value=old}))
  }
  $('newSkillName').parentElement.after(row);
  const roll=button('',()=>{for(const id of ['estaminaBoxRollBtn','vigorBoxRollBtn'])$(id)?.click();status()});
  roll.id='roll82';$('step-2').querySelector('h2').after(roll);
  const malign=bar();
  for(const [key,kind] of TRAIT_CATS)if(kind==='malign'){
   malign.append(button(DATA.traits[key].title,()=>{
    $('traitFilterClearBtn').click();clearTimeout(traitTimer81);
    openTraitCats.clear();openTraitCats.add(key);renderTraitCategories('');
    document.querySelector('[data-cat-toggle="'+key+'"]')?.scrollIntoView({block:'center'})
   }))
  }
  $('traitMalignWarning').after(malign);
  $('raceGrid').addEventListener('click',e=>{
   if(e.target.closest('.race-card'))requestAnimationFrame(()=>$('raceDetail').scrollIntoView({block:'start'}))
  },true);
 }
 function select(t){
  for(const k of types){
   const box=forms[k];box.tab.setAttribute('aria-pressed',String(k===t));
   box.area.classList.toggle('off82',k!==t);if(k===t)box.sync?.()
  }
 }
 function abilities(){
  const step=$('step-5'),tabs=bar();tabs.classList.add('tabs82');
  $('abilityPool').after(tabs);
  const guide=step.querySelector('details:not(#training54)');
  const help=guide.previousElementSibling;
  if(help.matches('p'))help.remove();
  const tech=$('techniquesList').previousElementSibling;
  if(tech.matches('p')){tech.previousElementSibling.remove();tech.remove()}
  for(const t of types){
   const isA=t==='Ability',key=t.toLowerCase(),list=$(isA?'abilitiesList':'techniquesList');
   const tab=button('',()=>select(t)),area=make('section','area82'),form=$('new'+t+'Name').closest('.new-ability-form');
   const field=k=>$('new'+t+k),desc=field('Desc'),name=field('Name'),action=field('ActionType');
   const energy=$('energy'+t),damage=$('damage'+t),dev=$('dev'+t);
   const add=$('add'+t+'Btn'),actions=add.parentNode,points=$(isA?'abilityCost47':'techCost54');
   const advanced=fold('Imagem, custos especiais e regras avançadas',[$(key+'Media'),field('Desc58').parentNode,dev,energy,damage]);
   const cost=field('Cost'),costLabel=make('label','','Custo em texto · opcional');costLabel.append(cost);advanced.querySelector('summary').after(costLabel);
   const quick=make('div','grid82'),head=make('div','grid82');
   function labeled(label,el){const l=make('label','',label);l.append(el);return l}
   const dice=damage.querySelector('[data-d=dice]'),num=k=>form.querySelector('[data-param='+k+']');
   const hint=desc.nextElementSibling;if(hint?.matches('p'))hint.remove();
   head.append(labeled(isA?'Nome da habilidade':'Nome da técnica',name),labeled('Ação',action));
   const preset=bar();
   const mark=()=>Array.from(preset.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(action.value===kinds[i][1]&&num('use').value===kinds[i][2])));
   action.addEventListener('change',mark);num('use').addEventListener('change',mark);
   const kinds=[['Ataque','Ação Principal','attack'],['Suporte','Ação de Suporte','other'],['Reação','Reação','other'],['Passiva','Passiva','other']];
   for(const [label,value,use] of kinds)preset.append(button(label,()=>{
    action.value=value;num('use').value=use;name.focus();
    action.dispatchEvent(new Event('change',{bubbles:true}))
   }));
   const primary=make('div','primary82');
   primary.append(preset,head,labeled('Efeito',desc));
   quick.append(num('energy').parentNode,num('stamina').parentNode,dice.parentNode,points.parentNode);
   const preview=energy.querySelector('[data-preview]');
   quick.addEventListener('input',()=>Editor49.forms[t].refresh());
   const note=make('small','note82','Use 0 PH se a aquisição for gratuita. '+(isA?'O dano padrão é direto.':'O dano padrão soma ao da arma.')+' Para registrar, use Ctrl + Enter ou o botão abaixo.');
   const feedback=make('p','feedback82');feedback.role='status';
   form.replaceChildren(primary,quick,note,preview,advanced,actions,feedback);
   area.append(form,list);tabs.append(tab);(isA?tabs:forms.Ability.area).after(area);
   forms[t]={area,tab,name,advanced,feedback,action,dice,num,desc,points,cost,mark};
   actions.append(button('Limpar',async ()=>{
    if(!await HSMenu84.ask('Limpar os campos sem alterar os registros já adicionados?'))return;
    if(isA)cancelAbilityEdit();else cancelTechniqueEdit()
   }));
   add.title='Ctrl + Enter para adicionar ou confirmar';
   add.addEventListener('click',()=>{
    if(name.value.trim()&&!SheetMedia.busy(key))advanced.open=true;
   });
   list.addEventListener('click',async e=>{
    const edit=e.target.closest('[data-edit-ability],[data-edit-technique]');
    if(!edit||!hasInput(t))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(await HSMenu84.ask('Descartar o preenchimento atual e editar outro registro?')&&edit.isConnected){
     if(isA)startAbilityEdit(+edit.dataset.editAbility);else startTechniqueEdit(+edit.dataset.editTechnique)
    }
   },true);
   add.addEventListener('click',()=>{
    if(!name.value.trim()){name.focus();feedback.textContent='Informe um nome para continuar.';return}
    feedback.textContent='';
   },true);
   form.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();add.click()}
   });
   form.addEventListener('invalid',e=>{if(advanced.contains(e.target))advanced.open=true},true);
   list.addEventListener('click',async e=>{
    const b=e.target.closest('[data-copy82]');if(!b)return;
    const i=+b.dataset.copy82;
    if(hasInput(t)&&!await HSMenu84.ask('Substituir os campos em edição por uma cópia?'))return;
    if(isA){startAbilityEdit(i);editingAbilityIndex=null}else{startTechniqueEdit(i);editingTechniqueIndex=null}
    name.value+=' (cópia)';add.textContent=isA?'Adicionar habilidade':'Adicionar técnica';name.select()
   })
  }

  step.querySelector('.footer82').before(guide,$('training54'));
  select(new URLSearchParams(location.search).get('criar')==='tecnica'?'Technique':'Ability');
  if(location.hash==='#step-5')requestAnimationFrame(()=>tabs.scrollIntoView({block:'center'}))
 }
 function finish(t,label){
  const f=forms[t];if(!f)return;
  f.dirty=false;f.mark();f.sync?.();f.advanced.open=false;f.feedback.textContent=label?'✓ '+label+' na ficha.':'';
 }
 function editing(t){
  if(!forms[t])return;
  select(t);queueMicrotask(()=>{forms[t].mark();forms[t].sync?.()});forms[t].advanced.open=false;forms[t].feedback.textContent='';
 }
 function commit(){
  for(const t of types){
   const f=forms[t];if(!f)continue;
   if(!hasInput(t))continue;
   select(t);
   if(!f.name.value.trim()){jump('step-5');f.feedback.textContent='Dê um nome ou limpe os campos antes de salvar.';f.name.focus();return false}
   const before=f.name.value;
   $('add'+t+'Btn').click();
   if(f.name.value===before){jump('step-5');f.advanced.open=true;return false}
  }
  return true
 }
 function issues(el,errors){
  if(!main)return;
  const links=bar();
  const ids=new Set(errors.map(m=>{
   if(/nome ao personagem|energia|Porcentagem/i.test(m))return 'step-1';
   if(/atributo/i.test(m))return 'step-3';
   if(/perícia/i.test(m))return 'step-4';
   if(/habilidade/i.test(m))return 'step-5';
   if(/raça|raciais|escolha uma opção/i.test(m))return 'step-6';
   if(/traço/i.test(m))return 'step-7';
   return 'step-9'
  }));
  for(const id of ids){
   const a=document.querySelector('#wizardNav a[href="#'+id+'"]');
   links.append(button('Revisar '+a.textContent.replace(/^\s*\d+B?\s*/,'').trim(),()=>jump(id)))
  }
  el.append(links)
 }
 // Perfis sugerem uma distribuição sem redefinir a ficha ou a fonte de energia.
 function profiles(){
  const choices=[
   ['Vanguarda',['forca','constituicao','destreza','velocidade'],['Atletismo','Percepção','Sobrevivência']],
   ['Precisão',['foco','destreza','velocidade','constituicao'],['Percepção','Furtividade','Sobrevivência']],
   ['Conjuração',['intelecto','foco','vontade','constituicao'],['Investigação','Percepção','Medicina']],
   ['Suporte',['vontade','carisma','intelecto','constituicao'],['Medicina','Persuasão','Percepção']]
  ];
  const box=make('details','fold82 starter83'),options=bar(),preview=make('div','preview83'),actions=bar();
  box.id='starter83';
  box.append(make('summary','','Início rápido · atributos e perícias'),make('small','','Escolha um perfil para ver a distribuição. Só os pontos livres serão usados. A classe e a energia continuam à sua escolha.'),options,preview,actions);
  $('fCharName').closest('.field-row').after(box);
  let active=0,undo=null;
  const snapshot=()=>JSON.stringify([state.attributes,state.skills,charLevel(),isDeadlyCardsActive()]);
  function suggest(){
   const [,order,names]=choices[active],attrs={...state.attributes},skills=structuredClone(state.skills);
   const keys=[...order,...ATTR_KEYS.map(([k])=>k).filter(k=>!order.includes(k))],cap=HSProgress.cap(charLevel());
   const weights=[7,5,4,3,2,1,1,1];
   for(let left=attrPoolMax()-attrPoolSpent();left>0;left--){
    let best=-1;
    keys.forEach((k,i)=>{if(attrs[k]<cap&&(best<0||attrs[k]/weights[i]<attrs[keys[best]]/weights[best]))best=i});
    if(best<0)break;
    attrs[keys[best]]++
   }
   let free=skillPoolMax()-skillPoolSpent();
   const changes=new Map();
   for(let turn=0;turn<skillCapPerSkill()&&free>0;turn++)for(const name of names){
    if(free<=0)break;
    let sk=skills.find(s=>HSProgress.skillKey(s.name)===HSProgress.skillKey(name));
    if(!sk){sk={name,points:0};skills.push(sk)}
    if(sk.points>=skillCapPerSkill())continue;
    sk.points=Number(sk.points)+1;free--;changes.set(name,sk.points)
   }
   return {attrs,skills,changes}
  }
  function draw(){
   const {attrs,changes}=suggest();
   const list=ATTR_KEYS.filter(([k])=>attrs[k]!==state.attributes[k]).map(([k,n])=>n+' '+state.attributes[k]+' → '+attrs[k]);
   preview.replaceChildren(make('strong','','Atributos base'),make('p','',list.join(' · ')||'Sem pontos livres.'),make('strong','','Perícias após aplicar'),make('p','',Array.from(changes,([name,value])=>name+' +'+value).join(' · ')||'Sem pontos disponíveis para estas perícias.'));
   Array.from(options.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
   if(undo?.after===snapshot())preview.prepend(make('p','ok83',undo.title+' aplicado. Ajuste os valores nas etapas 3 e 4.'));
   apply.disabled=(!list.length&&!changes.size)||isDeadlyCardsActive();
   revert.disabled=!undo||undo.after!==snapshot();
  }
  function refresh(){
   renderAttrs();updateAttrPoolDisplay();renderSkills();updateSkillPoolDisplay();renderResources();
   draw();box.dispatchEvent(new Event('change',{bubbles:true}))
  }
  const apply=button('Aplicar distribuição',()=>{
   if(isDeadlyCardsActive())return;
   const {attrs,skills}=suggest();
   undo={attributes:state.attributes,skills:state.skills,title:choices[active][0]};state.attributes=attrs;state.skills=skills;
   undo.after=snapshot();$('undoAttrs83').disabled=true;
   refresh()
  });
  const revert=button('Desfazer',()=>{
   if(undo&&undo.after===snapshot()){state.attributes=undo.attributes;state.skills=undo.skills;undo=null;refresh()}
  });
  actions.append(apply,revert);
  choices.forEach(([label],i)=>options.append(button(label,()=>{active=i;draw()})));
  box.ontoggle=draw;
  const observer=new MutationObserver(()=>{if(box.open)draw()});
  for(const id of ['attrPoolCount','skillPoolCount'])if($(id))observer.observe($(id),{childList:true});
  window.addEventListener('complementos:visibility-changed',draw);
  $('fLevel').addEventListener('change',draw);
  draw()
 }
 function models(t){
  const f=forms[t],tech=t==='Technique',form=f.name.closest('.new-ability-form');
  const box=make('details','fold82 templates83'),grid=make('div','templatesGrid83');
  const ph=tech||!editingSheetId?0:1;
  const info=tech?'Técnicas simples por treino.':editingSheetId?'Referência para aquisição simples.':'Habilidade inicial · 0 PH.';
  f.templates=box;
  const entries=tech?[
   ['Corte em arco','Principal','Ao atacar com uma lâmina, descreva um arco curto. Em caso de acerto, some o dano indicado ao da arma contra um único alvo.',0,3,0],
   ['Disparo preciso','Principal','Apoie a arma e mire em um alvo visível dentro do alcance. Em caso de acerto, some o dano indicado ao do disparo.',0,4,1],
   ['Passo lateral','Movimento','Desloque-se lateralmente até uma cobertura próxima, respeitando seu deslocamento normal. Não concede movimento extra.',0,2],
   ['Sinal de alerta','Suporte','Aponte uma ameaça que percebeu e indique sua posição a um aliado que consiga ver o sinal.',0,0]
  ]:[
   ['Pulso concentrado','Principal','Concentre energia na palma e lance um pulso contra um alvo visível a até 6 m. Ao acertar, cause o dano indicado.',3,0,0],
   ['Impacto corporal','Principal','Avance com o ombro contra um alvo ao alcance corpo a corpo. Ao acertar, cause o dano indicado.',0,4,0],
   ['Luz de vigília','Suporte','Acenda uma luz na mão que ilumina um raio de 3 m até o início do seu próximo turno.',2,0],
   ['Guarda breve','Reação','Quando for alvo de um ataque visível, concentre energia nos braços. Receba +1 no bloqueio contra esse ataque.',3,0]
  ];
  box.append(make('summary','',tech?'Usar modelo de técnica':'Usar modelo de habilidade'),make('small','',info+' Ajuste o modelo e confirme os custos e efeitos com o mestre.'),grid);
  form.prepend(box);
  for(const [name,action,desc,energy,stamina,rank] of entries){
   const dice=rank==null?'':Tabelas50.skills[rank][tech?2:1];
   const b=button('',async ()=>{
    if(editIndex(t)!==null)return;
    if(hasInput(t)&&!await HSMenu84.ask('Substituir o preenchimento atual pelo modelo? O registro original só muda ao confirmar a edição.'))return;
    HS54.forms[t].load({pointCost:ph});
    Dano50.forms[t].load(dice?{dice,weapon:tech}:null);
    Editor49.forms[t].load({energy,stamina,use:dice?'attack':'other',cc:energy?1:0});
    f.name.value=name;
    f.desc.value=desc;f.cost.value='';$('new'+t+'Desc58').value='';
    f.action.value=action==='Reação'?action:action==='Principal'?'Ação Principal':'Ação de '+action;
    f.advanced.open=false;box.open=false;f.mark();
    f.name.dispatchEvent(new Event('input',{bubbles:true}));f.name.focus();f.name.select()
   });
   b.append(make('strong','',name),make('small','',[action,dice?(tech?'Arma + ':'')+dice:'',energy?energy+' energia':stamina?stamina+' estamina':'Sem gasto',ph+' PH'].filter(Boolean).join(' · ')));
   grid.append(b)
  }
  const live=make('div','summary83');live.role='status';f.advanced.before(live);
  function sync(){
   const i=editIndex(t),list=tech?state.techniques:state.abilities;
   box.hidden=i!==null;
   const free=Math.floor(charLevel()/2)-HSProgress.spent(state)+(Number(list[i]?.pointCost)||0);
   const spent=HS54.total(HS54.forms[t].read(true));
   let issue='';
   if(spent>free)issue='Faltam '+(spent-free)+' PH. Confira a aquisição e as melhorias.';
   const dice=f.dice.value.trim();
   if(dice)try{Dano50.parse(dice)}catch(e){issue=e.message}
   const source=$('damage'+t).querySelector('[data-d=source]').value;
   const weapon=source==='weapon';
   const p=HS49.profile(state.resources.energyXP,state);
   if(!issue&&(+f.num('cc').value>p.cc||(f.num('kind').value==='held'&&+f.num('ccs').value>p.ccs)))issue='O custo de CC ou CCS supera a proficiência atual.';
   const text=[f.name.value.trim(),f.action.value,dice?(weapon?'Arma + ':'Dano direto ')+dice:'',spent+' de '+free+' PH disponíveis'].filter(Boolean);
   live.replaceChildren(make('strong','',text.join(' · ')));
   if(issue)live.append(make('p','warn83',issue));
   live.hidden=!hasInput(t)&&!f.action.value;
   f.area.querySelector('.note82').textContent='Habilidades iniciais ou gratuitas usam 0 PH. '+(weapon?'O dano soma ao da arma.':'O dano é direto.')+' Ctrl + Enter confirma.';
  }
  f.sync=sync;
  for(const ev of ['input','change'])f.advanced.addEventListener(ev,()=>{f.dirty=true});
  f.advanced.addEventListener('click',e=>{if(e.target.closest('[data-branch],[data-cut]'))f.dirty=true});
  for(const event of ['input','change','click'])form.addEventListener(event,()=>queueMicrotask(sync));
  sync()
 }
 function editIndex(t){return t==='Ability'?editingAbilityIndex:editingTechniqueIndex}
 function hasInput(t){
  const f=forms[t];
  return !!(f.name.value.trim()||f.desc.value.trim()||f.cost.value||f.dice.value||+f.points.value||+f.num('energy').value||+f.num('stamina').value||editIndex(t)!==null||SheetMedia.getDraft(t.toLowerCase())||$('new'+t+'Desc58').value||f.dirty)
 }
 // Os dois formulários ainda não confirmados só pertencem ao rascunho privado.
 function capture(){
  const drafts={};
  for(const t of types){
   const f=forms[t];if(!f||!hasInput(t))continue;
   const flow=Object.fromEntries(Array.from(f.area.querySelectorAll('[data-param]'),el=>[el.dataset.param,el.value]));
   const d=k=>$('damage'+t).querySelector('[data-d='+k+']').value;
   drafts[t]={index:editIndex(t),name:f.name.value,action:f.action.value,desc:f.desc.value,cost:f.cost.value,components:$('new'+t+'Desc58').value,
    dev:HS54.forms[t].read(true),flow,damage:{dice:f.dice.value,mode:d('mode'),weapon:d('source')==='weapon'},image:SheetMedia.getDraft(t.toLowerCase()),active:!f.area.classList.contains('off82')}
  }
  return drafts
 }
 function restore(){
  const drafts=state.pending83;delete state.pending83;
  if(!drafts)return;
  for(const t of types){
   const r=drafts[t],f=forms[t];if(!r)continue;
   if(Number.isInteger(r.index)){
    if(t==='Ability')startAbilityEdit(r.index);else startTechniqueEdit(r.index)
   }
   HS54.forms[t].load({dev54:r.dev});Editor49.forms[t].load(r.flow);Dano50.forms[t].load(r.damage);
   SheetMedia.setDraft(t.toLowerCase(),r.image||'');
   f.name.value=r.name;f.action.value=r.action;f.desc.value=r.desc;f.cost.value=r.cost;
   $('new'+t+'Desc58').value=r.components;f.mark();f.dirty=true;f.sync();
   f.feedback.textContent='Rascunho recuperado. Revise antes de confirmar.';
  }
  const active=types.find(t=>drafts[t]?.active)||types.find(t=>drafts[t]);
  if(active){select(active);show('step-5',false)}
 }
 function setup(){
  navigation();tools();abilities();profiles();types.forEach(models);restore();status();
  let timer;
  const update=()=>{clearTimeout(timer);timer=setTimeout(status,30)};
  for(const event of ['input','change','click'])main.addEventListener(event,update,true);
 }
 return {setup,capture,show,issues,editing,finish,commit,jump,get current(){return guided&&main?current:null}}
})();
