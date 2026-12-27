// Uma instância por sessão local de combate. As alterações de recursos só vão à ficha ao aplicar.
window.Combate49=function(f,m,skills,parts,applyParts,log){
 const H=HS49,esc=H.escape,p=H.profile(f.resources?.energyXP,f),undead=f.raceId==='raca-undead';
 if(f.forms57&&window.Forms57)p.ccs=Math.max(0,p.ccs-Forms57.slots(f.forms57));
 if(window.HS58)p.ccs=Math.max(0,p.ccs-HS58.slots(f));
 const s=m.energy49??={used:0,active:[],rests:{estamina:0,vigor:0},checks:[],loss:H.nat(f.resources?.vigorLoss)};
 const skillCap74=window.HSProgress?.skillCap(HSProgress.read(f).level);
 const hasTrait=f.extraTraits?.some(t=>t.name==='Último Fôlego');
 const get=k=>m.bars.find(b=>b.k===k),sta=()=>get('estamina'),ene=()=>get('vigor');
 const die=n=>1+Math.floor(Math.random()*n);
 const signed=n=>n<0?String(n):'+'+n;
 const pct=(b,percent)=>Math.ceil(b.m*percent/100);
 const effort55=legs=>m.kit55?HS55.penalties(f,m.kit55.all,legs?['tronco','perna_esq','perna_dir']:['tronco',...(m.kit55.arm==='both'?['braco_esq','braco_dir']:[m.kit55.arm])],''):{cost:0,disCount:0,penalty:0};
 const move55=()=>Math.ceil(2*(100+effort55(true).cost)/100);
 const boost55=(i,st)=>{
   const x=H.impulse(i,st.a,st.m);
   x.price=Math.ceil(x.price*(100+effort55(m.kit55?.arm==='legs').cost)/100);
   x.can=x.can&&st.a>=x.price;return x;
 };
 const cost=(t,key,n)=>{const a=m.kit55,b=a?.arm;
   let rate=0;
   if(key==='estamina'&&a&&b!=='none'){
      const keys=b==='both'?['braco_dir','braco_esq']:b==='legs'?['perna_dir','perna_esq']:[b];
      rate=HS55.penalties(f,a.all,[...keys,'tronco'],'').cost;
   }
   const value=HS54.cost(t,key,HS49.nat(n)*(100+rate)/100,p);
   return key==='vigor'&&value>0&&HS55.active(f,m,'Eficiência Energética',x=>x.target?.trim()&&x.target.trim().toLowerCase()===t.name?.trim().toLowerCase())?Math.max(1,value-2):value;
 };
 const focus=()=>s.active.reduce((a,b)=>a+b.ccs,0);
 const cap=()=>p.cc-s.used-(m.round===1?(f.forms57?.cc||0):0);
 const fatigue=()=>H.fatigue(s.last===m.round?1:sta()?.a,s.last===m.round?1:sta()?.m);
 const strain=()=>H.strain(ene()?.a,ene()?.m);
 const button=(action,label,disabled=false)=>`<button type="button" data-e49="${esc(action)}" ${disabled?'disabled':''}>${esc(label)}</button>`;
 const attr=k=>Number(f.controlMods49?.[k]??Math.floor(((Number(f.attributes?.[k])||1)+(Number(f.attrManualBonus?.[k])||0))/5));
 function stopFocus(){
   s.active=s.active.filter(v=>!v.ccs&&!v.charge);s.checks=[];s.lost=false;
 }
 function clean(){
   if(!ene()?.a)s.active=s.active.filter(v=>!v.upkeep);
   const hp=parts();
   if(s.asleep||HSMargem.dead(hp,undead)||Object.values(hp).some(b=>b.margin==='out')||hp.cabeca?.margin==='miracle')stopFocus();
   if(!focus()){s.checks=[];s.lost=false}
   if(sta()?.a>0){s.asleep=false;s.collapse=false;s.tested=false}
   else if(sta()&&!s.tested)s.collapse=true;
 }
 function damage(b,before){
   const cd=H.check(before-b.a,b.m);
   if(cd&&focus())s.checks.push({name:b.name,cd});
   clean();
 }
 function panel(){
   clean();
   const st=sta(),en=ene(),fat=fatigue(),[name,pen]=strain();
   let html=`<div class="box14"><h2>Controle energético</h2><strong>${p.name}</strong>
   <div class="e49nums"><span>CC livre <b>${cap()}/${p.cc}</b></span><span>CCS livre <b>${p.ccs-focus()}/${p.ccs}</b></span><span>Desconto <b>${p.off}%</b></span></div>
   <small>${esc(f.energyType||'Energia')} · ${name}${pen?' · Concentração −'+pen:''}${s.loss?' · Reserva reduzida em '+s.loss:''}</small>`;
   if(s.active.length)html+='<h3>Manifestações e cargas</h3>'+s.active.map((v,i)=>v.charge?`<div class="split14"><span>${esc(v.name)} · Carregando · ${v.ccs} CCS</span>${button('end:'+i,'Interromper')+button('cancel:'+i,'Cancelar · devolver 50%',s.lost||!!s.checks.length)}</div>`:`<div class="split14"><span>${esc(v.name)} · ${v.ccs} CCS · ${v.upkeep} energia e ${v.breath} Estamina por turno</span>${button('end:'+i,s.lost&&v.ccs?'Interromper':'Encerrar')}</div>`).join('');
   if(focus())html+='<div class="e49actions">'+button('out','Interromper por inconsciência')+'</div>';
   if(s.lost)html+='<p role="alert">Falha de concentração. Escolha uma manifestação com CCS para interromper.</p>';
   else if(s.checks.length){
     const q=s.checks[0];
     html+=`<div class="e49card"><strong>Concentração · ${esc(q.name)} · CD ${q.cd}</strong>
     <div class="e49grid"><label>Atributo<select id="mind49"><option value="foco">Foco</option><option value="vontade">Vontade</option></select></label><label>Modificador<input id="attr49" type="number" value="${attr('foco')}"></label><label>Perícia · até +${skillCap74}<input id="skill49" type="number" min="0" max="${skillCap74}" value="0"></label><label>Saldo de vantagens além da Sanidade<input id="saldo49" type="number" value="0"></label></div>
     <small>Estabilização +${Number(HS55.active(f,m,'Estabilização'))} já incluída. Confira os demais bônus. Penalidade total de ${fat.mental+pen}.</small>${button('check','Testar concentração')}</div>`;
   }
   html+='</div><div class="box14"><h2>Fôlego e esforço</h2>';
   if(st){
     html+=`<strong>${s.last===m.round?'Último Fôlego ativo':fat.name}</strong><p>Físico −${fat.physical} · Mental −${fat.mental} · Deslocamento ${fat.move}</p>`;
     if(s.collapse)html+=`<label>Vontade · modificador antes da penalidade de colapso <input id="will49" type="number" value="${attr('vontade')}"></label>`+button('collapse','Testar Vontade · CD 18');
     if(s.asleep)html+='<p>Inconsciente. Registre o socorro ou a recuperação de Estamina.</p>';
     const unavailable=s.impulse===m.round||s.last===m.round||s.asleep||s.collapse;
     html+=`<div class="e49grid"><label>Teste físico<select id="test49">${['Ataque físico','Esquiva','Bloqueio','Aparar','Empurrão','Queda','Deslocamento forçado','Outro teste físico'].map(t=>'<option>'+t+'</option>').join('')}</select></label><label>Bônus total antes do cansaço<input id="bonus49" type="number" value="${m.mod}"></label></div>
     <small>Declare o impulso antes de rolar. O custo sai da Estamina e o bônus vale só para este teste.</small><div class="e49actions">${button('imp:0','Rolar sem impulso',s.asleep||s.collapse)}`;
     for(let i=1;i<=4;i++){
       const x=boost55(i,st);
       html+=button('imp:'+i,['','Leve','Moderado','Intenso','Extremo'][i]+' +'+i+' · '+x.price,unavailable||!x.can);
     }
     html+='</div><small>Intenso exige mais de 25% e extremo mais de 50% antes do gasto. Um impulso por rodada.</small>';
     if(hasTrait)html+='<div class="e49actions">'+button('last','Último Fôlego · '+pct(st,10),!!s.last||unavailable||st.a*10>3*st.m||st.a<=pct(st,10))+'</div>';
     html+='<div class="e49actions">'+button('move','+1 m · '+move55()+' Estamina',effort55(true).blocked||st.a<move55()||(s.metres||0)>=5||s.asleep)+'</div><small>Avanço extra '+(s.metres||0)+' m nesta rodada · base padrão de 5 m</small>';
   }
   html+='<h3>Recuperação ativa</h3><small>Ação Principal · sem ofensiva no turno · 10% do máximo + 1d4, até duas vezes por recurso.</small><div class="e49actions">';
   for(const b of [st,en])if(b)html+=button('rest:'+b.k,(b===st?'Recuperar o Fôlego':H.method[f.energyType]||'Recuperar energia')+' · '+(2-s.rests[b.k])+'/2',s.rests[b.k]>=2||b.a>=b.m||s.rested===m.round||s.attack===m.round||s.asleep||s.collapse);
   return html+'</div><small>Use os ajustes manuais de recursos para efeitos externos. Avance a rodada no início do seu próximo turno.</small></div>';
 }
 function skill(t){
   const c=t.flow49,dev=HS54.describe(t),charge=t.dev54?.charge;
   const held=s.active.some(v=>v.charge&&v.index===t.i);
   const start=charge&&!held?button('charge:'+t.i,'Iniciar carregamento'):'';
   if(!c)return dev+start+(held?button('release:'+t.i,'Liberar carga'):'');
   const amount=cost(t,'vigor',c.energy),short=Math.max(0,amount-(ene()?.a||0));
   let html=dev+start+H.describe(c)+'<small>Ativação após reduções · '+amount+' de energia e '+cost(t,'estamina',c.stamina)+' de estamina</small><div class="e49actions">';
   html+=button('cast:'+t.i,held?'Liberar e ativar':'Ativar',!!short);
   if(['comp','both'].includes(c.mode))html+=button('comp:'+t.i,'Compensar déficit de '+short,!short);
   if(['amp','both'].includes(c.mode))html+=button('amp:'+t.i,'Amplificar',!!short);
   return html+'</div>';
 }
 async function cast(i,type){
   const t=skills[i],c=t.flow49;
   if(!c)return;
   if(t.components58&&!await HSMenu84.ask('Requisitos atendidos? '+t.components58))return;
   if(c.use==='attack'&&!canAttack())return;if(m.kit55&&m.kit55.arm!=='none'&&HS55.profile(f).blocked)return HSMenu84.notice('Carga excessiva. Para ações sem esforço físico, ajuste a região no painel de equipamento.');
   const held=s.active.find(v=>v.charge&&v.index===i);
   if(held&&(s.lost||s.checks.length))return HSMenu84.notice('Resolva a concentração antes de liberar a carga.');
   if(c.cc>cap()||focus()-(held?.ccs||0)+c.ccs>p.ccs)return HSMenu84.notice('CC ou CCS insuficiente.');
   if(c.sustain&&s.active.some(v=>!v.charge&&v.index===i))return HSMenu84.notice('Manifestação já ativa.');
   const amount=cost(t,'vigor',c.energy),short=Math.max(0,amount-(ene()?.a||0));
   if(short&&(type!=='comp'||!['comp','both'].includes(c.mode)))return HSMenu84.notice('Energia insuficiente.');
   if(type==='amp'&&!['amp','both'].includes(c.mode))return;
   const due={estamina:c.stamina||0,vigor:amount-short};
   for(const [key,n] of H.payments(c,type==='amp'?c.extra:short))due[key]=(due[key]||0)+n;
   const bill=Object.entries(due).map(([k,n])=>[k,k==='vigor'?n:cost(t,k,n)]).filter(([,n])=>n>0);
   for(const [k,n] of bill){
     const b=get(k==='limit'?'vigor':k);
     if(!b||(!Object.hasOwn(parts(),k)&&n>(k==='limit'?b.m:b.a)))return HSMenu84.notice('Recurso insuficiente ou não configurado · '+(H.resource[k]||'Energia'));
   }
   const desc=bill.map(([k,n])=>n+' '+(H.resource[k]||'energia')).join(', ');
   if(!await HSMenu84.ask(t.name+' · '+c.cc+' CC e '+c.ccs+' CCS. '+desc+(type==='amp'?' · '+c.effect:'')+'\nConfirmar o uso?'))return;
   const hp=parts();
   for(const [k,n] of bill)if(hp[k])HSMargem.change(hp,k,-n,undead);
   for(const [k,n] of bill){
     if(k==='limit'){s.loss+=n;ene().m-=n;ene().a=Math.min(ene().a,ene().m)}
     else if(hp[k])damage({...get(k),a:hp[k].cur},get(k).a);
     else get(k).a-=n;
   }
   if(held)s.active.splice(s.active.indexOf(held),1);
   applyParts(hp);s.used+=c.cc;
   if(c.use==='attack')s.attack=m.round;
   if(c.sustain)s.active.push({index:i,name:t.name,ccs:c.ccs,upkeep:cost(t,'vigor',c.upkeep),breath:cost(t,'estamina',c.breath)});
   clean();
   log(t.name+' · '+(type==='comp'?'Compensação':type==='amp'?'Amplificação · '+c.effect:'Ativação')+' · '+desc+' · '+c.cc+' CC');
 }
 function canAttack(){
   if(s.rested===m.round||s.asleep||s.collapse){HSMenu84.notice('Ação ofensiva indisponível neste turno.');return false}
   return true;
 }
 async function press(action){
   const [type,key]=action.split(':'),n=Number(key),st=sta();
   const val=id=>document.getElementById(id)?.value;
   const num=id=>Math.trunc(+val(id)||0);
   if(type==='charge'){
     const t=skills[n],v=t?.dev54?.charge;
     if(!v||s.active.some(x=>x.index===n)||s.asleep||s.collapse)return HSMenu84.notice('Carga indisponível.');
     const energy=cost(t,'vigor',v.energy),stamina=cost(t,'estamina',v.stamina);
     if(energy>(ene()?.a||0)||stamina>(sta()?.a||0)||v.cc>cap()||focus()+v.ccs>p.ccs)return HSMenu84.notice('Recursos, CC ou CCS insuficientes.');
     if(!await HSMenu84.ask('Investir '+energy+' de energia e '+stamina+' de estamina no carregamento?'))return;
     if(energy)ene().a-=energy;if(stamina)sta().a-=stamina;s.used+=v.cc;
     s.active.push({index:n,name:t.name,ccs:v.ccs,charge:true,energy,stamina,upkeep:0,breath:0});
     return log(t.name+' · carregamento iniciado · '+energy+' energia e '+stamina+' estamina');
   }
   if(type==='release'||type==='cancel'){
     if(s.lost||s.checks.length)return HSMenu84.notice('Resolva a concentração.');
     const i=type==='cancel'?n:s.active.findIndex(v=>v.index===n&&v.charge);
     const v=s.active[i];if(!v?.charge)return;
     if(type==='cancel'){
       for(const [b,amt] of [[ene(),v.energy],[sta(),v.stamina]])if(b&&amt)b.a=Math.min(b.m,b.a+Math.floor(amt/2));
     }
     s.active.splice(i,1);return log(v.name+(type==='cancel'?' · carga cancelada · devolução de metade dos pontos inteiros':' · carga liberada'));
   }
   if(type==='end'){if(s.active[n].ccs)s.lost=false;log('Encerrada · '+s.active.splice(n,1)[0].name);return}
   if(type==='out'){stopFocus();return log('Inconsciência · concentração interrompida')}
   if(type==='collapse'){
     const d=die(20),v=d+num('will49');s.tested=true;s.collapse=false;s.asleep=v<18;
     if(s.asleep)stopFocus();
     return log('Vontade · '+d+' → '+v+(s.asleep?' · desmaio':' · consciente'));
   }
   if(type==='check'){
     const skill=Number(val('skill49')||0);
     if(!Number.isInteger(skill)||skill<0||skill>skillCap74)return HSMenu84.notice('Use um bônus de perícia entre 0 e +'+skillCap74+'. O teste continua pendente.');
     const b=get('sanity'),st=HS53.stage(b?.a??1,b?.m||1);
     const q=s.checks.shift(),d=HS53.roll(num('saldo49')-(st.i===3||st.i===4?1:0)).die,v=d-st.conc-st.pen(val('mind49'))+num('attr49')+num('skill49')+Number(HS55.active(f,m,'Estabilização'))-fatigue().mental-strain()[1];
     s.lost=v<q.cd;return log('Concentração · '+val('mind49')+' · '+d+' → '+v+' / CD '+q.cd+(s.lost?' · falha':' · sucesso'));
   }
   if(s.asleep||s.collapse)return HSMenu84.notice('Resolva o colapso ou receba socorro.');
   if(type==='rest'){
     const b=get(key);if(s.rested===m.round||s.attack===m.round||s.rests[key]>=2||b.a>=b.m)return;
     const bonus71=key==='estamina'&&s.rests[key]===0&&f.extraTraits?.some(t=>t.name==='Resistência Condicionada'&&t.cat==='physical_benign'&&t.desc?.includes('Na primeira vez em cada combate que usar Recuperar o Fôlego'))?2:0;
     const d=die(4),gain=Math.min(b.m-b.a,pct(b,10)+d+bonus71);
     s.rested=m.round;s.rests[key]++;b.a+=gain;return log(b.name+' +'+gain+' · 1d4 = '+d+(bonus71?' · Resistência Condicionada (+2 até o máximo)':''));
   }
   if(type==='move'&&m.kit55&&HS55.profile(f).blocked)return HSMenu84.notice('Carga impede movimento.');
   if(type==='move'&&st.a>=move55()&&(s.metres||0)<5){const price=move55();st.a-=price;s.metres=(s.metres||0)+1;return log('Movimento +1 m · −'+price+' Estamina')}
   if(type==='last'&&hasTrait&&!s.last&&st.a*10<=3*st.m&&st.a>pct(st,10)&&s.impulse!==m.round){
     s.last=m.round;st.a-=pct(st,10);return log('Último Fôlego · uma rodada');
   }
   if(type==='imp'){
     const t=val('test49'),x=boost55(n,st),a=effort55(m.kit55?.arm==='legs');if(a.blocked)return HSMenu84.notice('A carga impede esforço físico.');
     if(t==='Ataque físico'){if(!canAttack())return;const it=HS55.selected(f,m);if(it&&m.kit55?.all.some(x=>x.i===f.inventoryItems.indexOf(it)&&!x.cur))return HSMenu84.notice('A arma quebrou.');if(HS55.has(it,'Precisão'))a.penalty++;s.attack=m.round}
     if(n&&(!x.can||s.impulse===m.round||s.last===m.round))return;
     if(n){st.a-=x.price;s.impulse=m.round}
     const d=a.disCount?HS53.roll(-a.disCount).die:die(20),mod=num('bonus49')+n-fatigue().physical+a.penalty;
     return log(t+' · '+d+' '+signed(mod)+' = '+(d+mod)+(n?' · impulso +'+n+' · −'+x.price+' Estamina':''));
   }
   if(['cast','amp','comp'].includes(type))await cast(n,type);
 }
 function next(){
   if(s.lost||s.checks.length||s.collapse){HSMenu84.notice('Resolva a concentração ou o colapso antes de avançar.');return false}
   s.used=0;s.metres=0;
   const ended=[];
   s.active=s.active.filter(v=>{
     if(v.upkeep>(ene()?.a||0)||v.breath>(sta()?.a||0)){ended.push(v.name);return false}
     if(v.upkeep)ene().a-=v.upkeep;if(v.breath)sta().a-=v.breath;
     if(v.upkeep&&!ene().a){ended.push(v.name);return false}
     return true;
   });
   if(ended.length)m.log.unshift('Sem manutenção · '+ended.join(', '));
   clean();return true;
 }
 function bind(){
   const sel=document.getElementById('mind49');
   if(sel)sel.onchange=()=>document.getElementById('attr49').value=attr(sel.value);
 }
 return {stopFocus,panel,skill,damage,next,press,bind,canAttack,attack:()=>{s.attack=m.round},s};
};
