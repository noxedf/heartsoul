window.Fight55=function(f,m,log,store){
 const H=HS55,E=H.esc,items=f.inventoryItems||[],p=H.profile(f),$=k=>document.getElementById(k+'55');
 const stamp=()=>JSON.stringify([f.resources?.armor,items.map(x=>[x.name,x.armorEquipped,x.gear55,x.armorParts,x.qty,x.weight])]);
 const data=m.kit55??={base:stamp(),all:H.parts(items,f.resources.armor),arm:'braco_dir',physical:true};
 const stale=()=>stamp()!==data.base;
 const reservoirs=items.flatMap((it,i)=>H.has(it,'Reservatório')&&H.n(it.qty??1)?[i]:[]);
 data.stored??={};
 for(const i of reservoirs)data.stored[i]??=Math.min(20,Math.floor(H.n(items[i].gear55.stored)));
 const saveItems=inventory=>{for(const i of reservoirs)inventory[i].gear55.stored=data.stored[i]};
 const available=i=>!data.all.some(x=>x.i===i)||data.all.some(x=>x.i===i&&x.cur);

 const label=x=>E(items[x.i]?.name||'Equipamento')+' · '+(H.regions[x.key]||(x.kind==='weapon'?'DUR':'Escudo'));
 const option=x=>`<option value="${x.i}" ${x.cur?'':'disabled'}>${label(x)} · ${x.cur}/${x.max}</option>`;
 const num=k=>H.n($(k)?.value);
 function fields(){
   return `<div class="grid51"><label id="pickShieldBox55">Escudo equipado<select id="pickShield55">${data.all.filter(x=>x.active&&x.kind==='shield').map(option).join('')}<option value="-1">Sem escudo registrado</option></select></label>
   <label id="pickWeaponBox55">Arma usada<select id="pickWeapon55">${data.all.filter(x=>x.kind==='weapon').map(option).join('')}<option value="-1">Sem DUR registrada</option></select></label>
   <label id="guardBox55">Braço da defesa<select id="guard55">${m.bars.filter(x=>/^braco/.test(x.k)).map(x=>'<option value="'+x.k+'">'+E(x.name)+'</option>').join('')}</select></label></div>
   <details><summary>Penetração e dano antiarmadura</summary>
   <div class="grid51"><label>Penetração (%)<input id="pen55" type="number" min="0" max="100" value="0"></label>
   <label>Dano extra (%)<input id="anti55" type="number" min="0" max="9999" value="0"></label>
   <label>Afeta<select id="scope55"><option value="armor">Armadura</option><option value="shield">Escudo</option><option value="both">Ambos</option></select></label></div>
   <label><input type="checkbox" id="impact55"> Impacto</label><label><input type="checkbox" id="rupture55"> Ruptura contra DUR</label><label>Elemento recebido<input id="element55" maxlength="60"></label>
   <small>Cada camada usa sua própria parcela. Só aplique a propriedade prevista no ataque.</small></details>`;
 }
 function defense(t,member,target){
   const shield=t==='escudo'?data.all.find(x=>x.kind==='shield'&&x.i===+ $('pickShield').value&&x.active&&x.cur):null;
   $('pickShieldBox').hidden=t!=='escudo';
   document.getElementById('escudo51').hidden=t!=='escudo'||!!shield;$('pickWeaponBox').hidden=!['arma','aparar'].includes(t);
   $('guardBox').hidden=!['arma','aparar','escudo'].includes(t);
   const arm=$('guard').value,zone=t==='corpo'?member:t==='esquiva'?target:arm;
   const keys=t==='esquiva'?['tronco','perna_esq','perna_dir']:t==='corpo'?[member]:[arm,'tronco'];
   const a=H.penalties(f,data.all,keys,t==='corpo'?zone:'',shield);
   const fixed=shield?H.n(items[shield.i].gear55.bonus):null;
   document.getElementById('bonusEscudo51').disabled=!!shield;
   const unusable=t==='escudo'&&!shield&&data.all.some(x=>x.kind==='shield'&&x.active)||
      ['arma','aparar'].includes(t)&&data.all.some(x=>x.kind==='weapon')&&!data.all.some(x=>x.kind==='weapon'&&x.cur&&x.i===+$('pickWeapon').value);
   if(['arma','aparar'].includes(t)&&H.has(items[+$('pickWeapon').value],'Proteção'))a.bonus++;
   return {...a,shield:shield?.i,fixed,arm,unusable};
 }
 function resolve(t,x,original,a,die){
   const useWeapon=t==='arma'||t==='aparar';
   const weapon=useWeapon?+ $('pickWeapon').value:-1;
   let zone=x.regiao;
   if((t==='escudo'&&a.shield!=null)||weapon>=0)zone=m.bars.some(b=>b.k===a.arm)?a.arm:m.bars.find(b=>/^braco/.test(b.k))?.k||zone;
   const hit=H.hit(data.all,{zone,damage:x.valor,original,weapon,shield:a.shield,parry:t==='aparar',critical:t==='aparar'&&x.venceu&&(die===20||x.contra==='automático'),impact:$('impact').checked,element:$('element').value,rupture:$('rupture').checked,scope:$('scope').value,pen:num('pen'),anti:num('anti')});
   return {...x,regiao:zone,valor:hit.body,hit};
 }
 const desc=hit=>hit.changes.map(x=>' · '+items[x.i].name+' −'+x.used+' '+(x.kind==='weapon'?'DUR':'HP Armor')+(x.cur?'':' · quebrou')).join('');
 function panel(){
   const a=attack();
   const effort=data.lift;
   return `<section class="box14 stack14 status52" id="kit55"><h2>Equipamento e carga</h2>
   <strong>${p.weight} / ${p.cap} kg · ${p.label}</strong><small>${p.note} · Base de 5 m com carga → ${H.round(5*p.move/100)} m antes dos demais efeitos</small>
   ${H.diagram(items,data.all)}
   <label>Regiões do ataque físico e do gasto de estamina<select id="limb55">${Object.entries({braco_dir:'Braço direito e tronco',braco_esq:'Braço esquerdo e tronco',both:'Dois braços e tronco',legs:'Pernas e tronco',none:'Sem esforço físico'}).map(([k,v])=>'<option value="'+k+'" '+(k===data.arm?'selected':'')+'>'+v+'</option>').join('')}</select></label>
   <small>${a.blocked?'Esforço físico indisponível':('Teste '+a.penalty+' · '+a.disCount+' desvantagem(ns) · Estamina +'+a.cost+'%')}. As defesas usam as próprias regiões.</small>
   ${reservoirs.map(i=>`<div><strong>${E(items[i].name)} · Reservatório ${data.stored[i]} / 20</strong>
 <label>Energia a transferir<input type="number" min="1" max="20" value="1" id="transfer${i}"></label>
 <button data-bank="${i}" data-step="1">Depositar</button> <button data-bank="${i}" data-step="-1">Retirar</button></div>`).join('')}
 ${data.all.map((x,j)=>{const a=H.spell(items[x.i],'Autorreparação');return a?`<button data-mend="${j}" ${!a.restore||x.cur>=x.max?'disabled':''}>Autorreparação · ${label(x)} +${H.n(a.restore)} por ${H.n(a.price)} de energia</button>`:''}).join('')}
   <details><summary>Impacto direto e desgaste manual</summary>
   <label><input id="bypass55" type="checkbox"> Próximo dano regional ignora a armadura</label>
   <div class="grid52"><label>Penetração (%)<input type="number" id="directPen55" min="0" max="100" value="0"></label><label>Extra antiarmadura (%)<input type="number" id="directAnti55" min="0" value="0"></label></div>
   ${data.all.length?`<label>Peça<select id="wear55">${data.all.map((x,i)=>'<option value="'+i+'">'+label(x)+'</option>').join('')}</select></label><label>Pontos<input id="points55" type="number" min="1" value="1"></label>
   <label><input type="checkbox" id="rust55"> Desgaste por corrosão</label><button type="button" id="hurt55">Desgastar peça</button> <button type="button" id="fix55">Reparar peça</button>`:''}</details>
   <small>Os botões de dano regional descontam primeiro a proteção equipada. Para usar escudo ou arma, resolva em Defesa.</small>
   <details ${effort?'open':''}><summary>Levantar, empurrar e sustentar</summary>
   ${effort?`<p>${effort.kg} kg efetivos · ${effort.turns} rodadas de manutenção · teste a cada ${effort.every}</p><button id="hold55" ${effort.last===m.round?'disabled':''}>Sustentar nesta rodada</button> <button id="drop55">Soltar peso</button>`:`<div class="grid52"><label>Peso (kg)<input type="number" id="kg55" min="0" step=".1"></label><label>Esforço<select id="mode55"><option value="1">Duas mãos</option><option value="1.5">Uma mão</option><option value=".8">Ombros</option><option value=".75">Arrastar</option><option value=".5">Empurrar</option><option value=".25">Rodas</option></select></label></div><button id="lift55">Testar levantamento</button>`}
   <label>Bônus total de ${effort?'Constituição':'Força'}<input id="mod55" type="number" value="${Math.floor((effort?p.con:p.str)/5)}"></label><small>Inclua a perícia e demais ajustes. Confirme a manutenção a cada rodada.</small></details>
   <output>${E(data.last||'')}</output></section>`;
 }
 function attack(){
   if(data.arm==='none')return {penalty:0,disCount:0,cost:0,blocked:false};
   const keys=data.arm==='both'?['braco_dir','braco_esq']:data.arm==='legs'?['perna_dir','perna_esq']:[data.arm];
   return H.penalties(f,data.all,[...keys,'tronco'],'');
 }
 function bind(){
   $('limb').onchange=e=>{data.arm=e.target.value;log('Regiões de esforço atualizadas')};
   const report=msg=>{data.last=msg;log(msg)};
   const sta=m.bars.find(b=>b.k==='estamina');
   const energy=m.bars.find(b=>b.k==='vigor');
   $('kit').querySelectorAll('[data-bank]').forEach(b=>b.onclick=()=>{
     const i=+b.dataset.bank,qty=Number(document.getElementById('transfer'+i).value),delta=qty*Number(b.dataset.step);
     if(!available(i)||!energy||!Number.isInteger(qty)||qty<1||energy.a-delta<0||energy.a-delta>energy.m||data.stored[i]+delta<0||data.stored[i]+delta>20)return HSMenu84.notice('Confira a integridade, a quantidade e o espaço disponível.');
     data.stored[i]+=delta;energy.a-=delta;report('Reservatório · '+items[i].name+' · '+data.stored[i]+' / 20');
   });
   $('kit').querySelectorAll('[data-mend]').forEach(b=>b.onclick=async ()=>{
     const x=data.all[+b.dataset.mend],a=H.spell(items[x.i],'Autorreparação');
     if(!a||!H.n(a.restore)||x.cur>=x.max)return;
     const price=H.n(a.price);
     if(price&&(!energy||energy.a<price))return HSMenu84.notice('Energia insuficiente.');
     if(!x.cur&&!await HSMenu84.ask('O mestre autorizou a restauração desta peça quebrada?'))return;
     if(price)energy.a-=price;
     x.cur=Math.min(x.max,x.cur+H.n(a.restore));report('Autorreparação · '+items[x.i].name+' · '+x.cur+'/'+x.max);
   });
   for(const action of ['hurt','fix'])if($(action))$(action).onclick=()=>{
     const x=data.all[num('wear')],before=x.cur;
     x.cur=Math.min(x.max,Math.max(0,x.cur+(action==='hurt'?-Math.max(0,Math.floor(num('points'))-(x.corrosion&&$('rust').checked?3:0)):Math.floor(num('points')))));
     report(items[x.i].name+' · '+before+' → '+x.cur+' / '+x.max);
   };
   if($('lift'))$('lift').onclick=()=>{
     const kg=H.round(num('kg')*num('mode')),v=H.effort(kg,p.cap);
     if(!kg||v.i===7||p.blocked)return HSMenu84.notice('Confira o peso, a carga e os limites especiais com o mestre.');
     if(!v.i)return report('Dentro da capacidade · esforço natural');
     const cost=Math.ceil(sta?.m*v.start/100);
     if(!sta||sta.a<cost)return HSMenu84.notice('Estamina insuficiente.');
     const d=HS53.roll(0).die,total=d+Number($('mod').value);
     sta.a-=cost;
     const result=HS53.outcome(v.dc,Number($('mod').value),d);
     if(result.startsWith('Sucesso'))data.lift={...v,kg,turns:0,last:m.round};
     report('Força '+total+' / CD '+v.dc+' · '+result+' · −'+cost+' de estamina');
   };
   if($('drop'))$('drop').onclick=()=>{delete data.lift;report('Peso liberado')};
   if($('hold'))$('hold').onclick=()=>{
     const v=data.lift;if(v.last===m.round)return;
     v.last=m.round;v.turns++;
     let rate=1,result='Sustentação';
     if(v.turns%v.every===0){
       const die=HS53.roll().die;
       const out=HS53.outcome(v.dc,Number($('mod').value),die);
       result='Constituição · '+out;
       if(out==='Sucesso crítico')rate=0;
       else if(out==='Sucesso parcial')rate=1.5;
       else if(out==='Sucesso normal')rate=1;
       else if(out.startsWith('Sucesso'))rate=.5;
       else {delete data.lift;result+=out==='Falha normal'?' · solte no fim da rodada':' · peso solto'}
     }
     const cost=Math.ceil(sta.m*v.keep*rate/100);
     if(sta.a<cost){delete data.lift;return report('Estamina insuficiente · peso solto')}
     sta.a-=cost;report(result+' · −'+cost+' de estamina');
   };
 }
 return {data,saveItems,reservoirs,stamp,stale,attack,panel,fields,defense,resolve,desc,bind,commit:h=>data.all=h.next,
   direct:(zone,damage)=>H.hit(data.all,{zone,damage,pen:$('bypass')?.checked?100:num('directPen'),anti:num('directAnti'),scope:'armor'})};
};
