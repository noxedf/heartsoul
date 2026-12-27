window.HS54=(()=>{
 const levels=['Simples','Moderada','Avançada','Superior','Suprema','Transcendente'];
 const nat=x=>Math.max(0,Math.trunc(+x||0)),esc=x=>HS49.escape(String(x??''));
 const limits={vigor:70,estamina:70,hp:50,sanity:50};
 function cost(t,key,n,p){
   if(!n||key==='limit')return n||0;
   const k=Object.hasOwn(limits,key)?key:'hp',d=t.dev54||{},sources=new Map();
   if(k==='vigor')sources.set('proficiencia',p.off);
   for(const row of d.cuts||[]){
     if(row.key!==k)continue;
     let name=row.name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
     if(name==='proficiencia energetica')name='proficiencia';
     sources.set(name,Math.max(sources.get(name)||0,row.rate));
   }
   let net=n;
   for(const rate of sources.values())net*=1-rate/100;
   const result=Math.max(net,n*(100-(d.caps?.[k]??limits[k]))/100);
   return result>0?Math.max(1,Math.ceil(result-1e-9)):0;
 }
 const extra=n=>Math.floor(nat(n)/3);
 const gain=(hours,pts)=>pts*({1:.25,2:.5,3:.75,4:1,6:1.25,8:1.5}[hours]??0);
 function describe(t){
   const d=t.dev54;if(!d)return '';
   const lines=[levels[d.level]+' · '+nat(t.pointCost)+' PH totais',d.notes];
   if(d.pass)lines.push('Passiva · '+['','Excepcional','Situacional','Frequente','Constante','Permanente'][d.pass]);
   for(const b of d.branches)lines.push(b.name+' · '+b.count+' melhorias · '+b.ph+' PH');
   for(const x of d.cuts)lines.push(x.name+' · −'+x.rate+'% em '+labels[x.key]);
   for(const k in d.caps)if(d.caps[k]!==limits[k])lines.push('Teto de redução de '+labels[k]+' · '+d.caps[k]+'%');
   if(d.charge)lines.push('Carregamento · '+d.charge.text+' · '+d.charge.energy+' energia · '+d.charge.stamina+' estamina · '+d.charge.cc+' CC · '+d.charge.ccs+' CCS');
   return '<div class="e49desc" style="overflow-wrap:anywhere;white-space:pre-wrap">'+lines.filter(Boolean).map(esc).join('\n')+'</div>';
 }
 const labels={vigor:'Energia',estamina:'Estamina',hp:'HP',sanity:'Sanidade'};
 const options=arr=>arr.map((x,i)=>`<option value="${i}">${x}</option>`).join('');
 const field=(k,l,v=0,attrs='min="0" step="1"')=>`<label>${l}<input data-k="${k}" type="number" value="${v}" ${attrs}></label>`;
 const get=(el,k)=>el.querySelector('[data-k="'+k+'"]');
 function setup(type){
   const a=type==='Ability',base=document.getElementById(a?'abilityCost47':'techCost54');
   const box=document.getElementById('dev'+type);
   box.innerHTML=`<summary>Evolução, restrições e carregamento</summary>
   <label>Complexidade<select data-k="level">${options(levels)}</select></label>
   <small data-ref></small>
   ${a?'<label>Frequência passiva<select data-k="pass"><option value="0">Sem componente passivo</option><option value="1">Excepcional · −1 PH</option><option value="2">Situacional · +0 PH</option><option value="3">Frequente · +1 PH</option><option value="4">Constante · +2 PH</option><option value="5">Permanente · +3 PH</option></select></label><small>Registre no campo de aquisição o valor final aprovado pelo mestre, incluindo o ajuste.</small>':''}
   <label>Fundamentos, refinamentos, despertar e restrições<textarea data-k="notes" rows="3" maxlength="4000"></textarea></label>
   <h4>Aprimoramentos e ramificações</h4>
   <small>Inclua a linha principal se houver melhorias. Informe o total já investido em cada linha, separado da aquisição. A sugestão considera apenas o próximo adicional.</small>
   <div data-branches></div><button type="button" data-branch>+ Linha de evolução</button>
   <h4>Reduções por origem</h4><small>A proficiência energética já entra no cálculo. Use a mesma grafia para a mesma origem.</small>
   <div data-cuts></div><button type="button" data-cut>+ Redução</button>
   <details><summary>Tetos de redução autorizados pelo mestre (%)</summary><div class="e49grid">${Object.keys(labels).map(k=>field(k,labels[k],limits[k],'min="0" max="100"')).join('')}</div></details>
   <label><input type="checkbox" data-k="enabled"> Permite carregamento</label>
   <div data-charge><label>Modalidade, benefícios, limites e interrupção<textarea data-k="text" rows="2" maxlength="900"></textarea></label>
   <div class="e49grid">${field('energy','Energia adicional')}${field('stamina','Estamina adicional')}${field('cc','CC adicional')}${field('ccs','CCS durante a carga')}</div></div>
   <strong data-total></strong>`;
   const q=s=>box.querySelector('[data-'+s+']'),k=x=>get(box,x);
   function refresh(){
     q('ref').textContent='Aquisição sugerida · '+(a?['1','2','3','4','5','6+']:['0','0','0–1','0–2','0–3','A critério do mestre'])[k('level').value]+' PH';
     q('charge').hidden=!k('enabled').checked;
     let total=nat(base.value);
     for(const row of q('branches').children){
       total+=nat(get(row,'ph').value);
       row.querySelector('small').textContent='Próxima melhoria · base + '+extra(get(row,'count').value)+' PH';
     }
     Editor49.forms[type]?.refresh();
     q('total').textContent='Aquisição e melhorias · '+total+' PH';
   }
   function row(branch,v={}){
     const el=document.createElement('div');el.className='e49card';
     el.innerHTML=`<div class="e49grid"><label>${branch?'Linha':'Origem'}<input required maxlength="90" data-k="name"></label>${branch?field('count','Melhorias pagas')+field('ph','PH investidos'):'<label>Recurso<select data-k="key">'+Object.entries(labels).map(([key,l])=>'<option value="'+key+'">'+l+'</option>').join('')+'</select></label>'+field('rate','Redução (%)',0,'min="0" max="100"')}</div><small></small> <button type="button">Remover</button>`;
     for(const key of Object.keys(v))if(get(el,key))get(el,key).value=v[key];
     el.querySelector('button').onclick=()=>{el.remove();refresh()};
     q(branch?'branches':'cuts').append(el);refresh();
   }
   q('branch').onclick=()=>row(true);q('cut').onclick=()=>row(false);
   box.oninput=refresh;base.oninput=refresh;
   function load(t={}){
     const d=t.dev54||{};
     if(a)k('pass').value=d.pass||0;base.value=d.base??t.pointCost??0;k('level').value=d.level??0;k('notes').value=d.notes||'';
     q('branches').replaceChildren();q('cuts').replaceChildren();
     for(const b of d.branches||[])row(true,b);
     for(const c of d.cuts||[])row(false,c);
     for(const key in labels)k(key).value=d.caps?.[key]??limits[key];
     k('enabled').checked=!!d.charge;
     for(const key of ['energy','stamina','cc','ccs','text'])k(key).value=d.charge?.[key]??(key==='text'?'':0);
     box.open=!!t.dev54;refresh();
   }
   function read(preview=false){
     if(!preview)for(const input of [base,...box.querySelectorAll('input')]){
       if(input.closest('[data-charge]')&&!k('enabled').checked)continue;
       if(!input.checkValidity()||!input.value.trim()){
         box.open=true;const parent=input.closest('details');if(parent)parent.open=true;input.focus();HSMenu84.notice('Confira os campos de evolução e os PH.');return;
       }
     }
     const rows=(key,keys)=>Array.from(q(key).children,r=>Object.fromEntries(keys.map(x=>[x,['key','name'].includes(x)?get(r,x).value.trim():nat(get(r,x).value)])));
     const branches=rows('branches',['name','count','ph']),cuts=rows('cuts',['name','key','rate']);
     const caps=Object.fromEntries(Object.keys(labels).map(x=>[x,nat(k(x).value)]));
     const charge=k('enabled').checked?{text:k('text').value,energy:+k('energy').value,stamina:+k('stamina').value,cc:+k('cc').value,ccs:+k('ccs').value}:null;
     return {pass:a?+k('pass').value:0,base:nat(base.value),level:+k('level').value,notes:k('notes').value,branches,cuts,caps,charge};
   }
   load();return {load,read};
 }
 const total=d=>d.base+d.branches.reduce((n,b)=>n+b.ph,0);
 function projects(){
   const root=document.getElementById('projects54');if(!root)return;
   const list=state.resources.projects54??=[];
   root.replaceChildren();
   list.forEach((x,i)=>{
     const el=document.createElement('article');el.className='e49card';
     el.innerHTML=`<strong></strong><progress style="width:100%"></progress><div class="e49grid">
     <label>Projeto ou ramificação<input data-k="name" maxlength="100"></label>
     <label>Complexidade<select data-k="level">${options(levels)}</select></label>
     ${field('dc','CD',5,'min="1"')}${field('goal','Meta em PP',3,'min="1"')}${field('pp','PP acumulados',0,'min="0" step="any"')}</div>
     <label>Requisitos, mentor e dias de treino<textarea data-k="notes" rows="2" maxlength="3000"></textarea></label>
     <details><summary>Registrar sessão de treino</summary><div class="e49grid">
     <label>Horas<select data-k="hours">${[1,2,3,4,6,8].map(n=>'<option>'+n+'</option>').join('')}</select></label>
     ${field('mod','Bônus total',0,'step="1"')}${field('adv','Saldo de vantagens',0,'step="1"')}
     ${field('story','PP narrativos',0,'min="0" step="any"')}</div>
     <small>Um teste por dia de jogo por projeto. Inclua os PP do mentor em PP narrativos e registre o dia nas notas.</small>
     <button type="button" data-roll>Rolar treino</button> <button type="button" data-add>Somar só PP narrativos</button>
     </details><p data-result></p><button type="button" data-remove>Excluir projeto</button>`;
     const k=n=>get(el,n);
     function refresh(){
       el.querySelector('strong').textContent=(x.name||'Novo projeto')+' · '+x.pp+' / '+x.goal+' PP'+(x.pp>=x.goal?' · Meta atingida':'');
       const bar=el.querySelector('progress');bar.max=x.goal;bar.value=x.pp;
       el.querySelector('[data-result]').textContent=x.last||'';
     }
     for(const key of ['name','level','dc','goal','pp','notes']){
       k(key).value=x[key]??'';
       k(key).oninput=()=>{
         x[key]=['name','notes'].includes(key)?k(key).value:Math.max(['goal','dc'].includes(key)?1:0,+k(key).value||0);
         if(key==='level'){k('dc').value=x.dc=5*(1+x.level);k('goal').value=x.goal=[3,7,15,30,90,180][x.level]}
         refresh();
       };
     }
     k('hours').value=4;
     function add(roll){
       if([...el.querySelectorAll('input')].some(n=>!n.checkValidity()))return HSMenu84.notice('Revise os valores de treinamento.');
       let earned=0,msg='Experiência narrativa';
       if(roll){
         const r=HS53.roll(+k('adv').value),mod=+k('mod').value,outcome=HS53.outcome(x.dc,mod,r.die);
         const pts={'Falha crítica':0,'Sucesso normal':2,'Sucesso superior':3,'Sucesso excepcional':4,'Sucesso extraordinário':5,'Sucesso crítico':6}[outcome]??1;
         earned=gain(k('hours').value,pts);msg=r.text+' · total '+(r.die+mod)+' · '+outcome+' · '+k('hours').value+' h';
       }
       earned+=+k('story').value;k('story').value=0;x.pp+=earned;k('pp').value=x.pp;x.last=msg+' · +'+earned+' PP';refresh();
     }
     el.querySelector('[data-roll]').onclick=()=>add(true);el.querySelector('[data-add]').onclick=()=>add(false);
     el.querySelector('[data-remove]').onclick=async ()=>{if(await HSMenu84.ask('Excluir este projeto e seus PP?')){list.splice(i,1);projects()}};
     root.append(el);refresh();
   });
   document.getElementById('project54').onclick=()=>{list.push({name:'',level:0,dc:5,goal:3,pp:0,notes:''});projects();root.lastChild.querySelector('input').focus()};
 }
 return {cost,extra,gain,total,setup,projects,describe,forms:{}};
})();
