const Editor49=(()=>{
 const H=HS49,$=id=>document.getElementById(id);
 const options=map=>Object.entries(map).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
 function setup(type){
 const el=$('energy'+type);
 const numeric=(key,label,min=0)=>`<label>${label}<input data-param="${key}" type="number" min="${min}" step="1" value="${min}"></label>`;
 const select=(key,label,map)=>`<label>${label}<select data-param="${key}">${options(map)}</select></label>`;
 el.innerHTML=`<summary>Controle energético e sobrecarga</summary>
 <p class="hint">Indique os valores aprovados pelo mestre. O custo em texto continua disponível para condições especiais. O combate desconta apenas os valores numéricos.</p>
 <div class="e49grid">${numeric('energy','Energia de ativação')}${numeric('stamina','Estamina de ativação')}${numeric('cc','CC na ativação')}${select('kind','Manifestação',{instant:'Instantânea',held:'Sustentada'})}${select('use','Uso em combate',{other:'Não ofensivo',attack:'Ofensivo'})}</div>
 <div class="e49grid" data-held>${numeric('ccs','CCS ocupada')}${numeric('upkeep','Energia por turno')}${numeric('breath','Estamina por turno')}</div>
 <div class="e49grid">${select('mode','Sobrecarga autorizada',H.acts)}</div>
 <div data-special><small>Defina o sacrifício por bloco. A opção mista cobra os dois recursos indicados. Um bloco incompleto também tem custo integral.</small>
 <div class="e49grid">${numeric('unit','Energia por bloco',1)}${select('pay','Sacrifício',H.resource)}${numeric('rate','Pontos por bloco',1)}${select('second','Segundo recurso',{'':'Nenhum',...H.resource})}${numeric('rate2','Pontos do segundo',1)}</div>
 <div data-amp>${numeric('extra','Amplificação · energia equivalente',1)}<label>Efeito da amplificação<textarea data-param="effect" rows="2" maxlength="500"></textarea></label></div></div><p data-preview class="hint"></p>`;
 const preview=el.querySelector('[data-preview]');
 const fields=Object.fromEntries([...el.querySelectorAll('[data-param]')].map(x=>[x.dataset.param,x]));
 function refresh(){
 const mode=fields.mode.value;
 el.querySelector('[data-held]').hidden=fields.kind.value!=='held';
 el.querySelector('[data-special]').hidden=mode==='none';
 el.querySelector('[data-amp]').hidden=!['amp','both'].includes(mode);
 fields.rate2.parentElement.hidden=!fields.second.value;
 const p=H.profile(state.resources.energyXP,state);
 const t={dev54:HS54.forms[type]?.read(true)};
 const cost=(key,field)=>HS54.cost(t,key,H.nat(fields[field].value),p);
 preview.textContent='Após reduções · '+cost('vigor','energy')+' de energia e '+cost('estamina','stamina')+' de estamina na ativação'+(fields.kind.value==='held'?' · '+cost('vigor','upkeep')+' de energia e '+cost('estamina','breath')+' de estamina por turno':'');
 }
 el.addEventListener('input',refresh);
 fields.pay.onchange=()=>{
 const k=fields.pay.value;fields.unit.value=k==='sanity'?5:k==='limit'?2:1;fields.rate.value=k==='estamina'?2:1;refresh();
 };
 function load(c={}){
 for(const [k,node] of Object.entries(fields))node.value=c?.[k]??(node.options?node.options[0].value:node.min||'');
 el.open=!!(c?.mode);refresh();
 }
 function read(){
 const c={};
 for(const [k,node] of Object.entries(fields)){
 if(node.type==='number'&&!node.closest('[hidden]')&&(!node.checkValidity()||node.value==='')){el.open=true;HSMenu84.notice('Confira os custos numéricos.');return}
 c[k]=node.type==='number'?H.nat(node.value):node.value.trim();
 }
 c.sustain=c.kind==='held';
 if(!c.sustain)c.upkeep=c.breath=c.ccs=0;
 if(c.mode==='none')c.second='';
 if(c.second===c.pay){HSMenu84.notice('Escolha outro recurso para a modalidade mista.');return}
 if(['amp','both'].includes(c.mode)&&!c.effect){HSMenu84.notice('Descreva o efeito da amplificação.');return}
 if(c.mode==='none'&&!c.sustain&&!c.cc&&!c.energy&&!c.stamina&&c.use==='other')return null;
 return c;
 }
 load();return {read,load,refresh};
 }
 const forms={};
 function draw(){
 const r=state.resources;
 $('loss81').hidden=$('e49editor').hidden=isDeadlyCardsActive();
 $('e49xp').value=H.nat(r.energyXP);
 $('e49loss').value=H.nat(r.vigorLoss);
 $('e49profile').innerHTML=H.summary(r.energyXP,state);
 for(const v of Object.values(forms))v.refresh();
 }
 function init(){
 for(const t of ['Ability','Technique'])forms[t]=setup(t);
 $('e49xp').onchange=e=>{state.resources.energyXP=H.nat(e.target.value);draw()};
 $('e49loss').onchange=e=>{const r=state.resources,prev=H.nat(r.vigorLoss);r.vigorLoss=Math.min(H.nat(e.target.value),H.nat(r.vigorMax)+prev);r.vigorMax=Math.max(0,H.nat(r.vigorMax)+prev-r.vigorLoss);r.vigorCur=Math.min(r.vigorMax,H.nat(r.vigorCur));renderStaminaVigorBox()};
 $('e49add').onclick=()=>{state.resources.energyXP=H.nat(state.resources.energyXP)+H.nat($('e49amount').value);$('e49amount').value='';draw()};
 draw();
 }
 return {forms,draw,init};
})();
