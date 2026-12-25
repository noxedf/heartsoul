window.HS55=(()=>{
 const regions={cabeca:'Cabeça',tronco:'Tronco',braco_esq:'Braço esquerdo',braco_dir:'Braço direito',perna_esq:'Perna esquerda',perna_dir:'Perna direita'};
 const qualities=['Descartável','Padrão','Refinada','Superior','Super','Mega','Ultra','Suprema','Absoluta','U — Ultimate'];
 const ranges=['1d4 a 1d6','1d6 a 1d12','1d10 a 1d16','1d14 a 1d20','1d18 a 1d24','1d20 a 1d30','1d24 a 1d40','1d30 a 1d50','1d40 a 1d60','Acima de 1d60'];
 const quality=x=>({'Improvisada':'Descartável','Comum':'Padrão','Rara':'Super','Épica':'Mega','Lendária':'Ultra','Mítica':'Suprema','Transcendente':'Absoluta'})[x]||x||'';
 const n=x=>Number.isFinite(+x)?Math.max(0,+x):0,round=x=>Math.round(x*100)/100;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const automatic=['Reservatório','Autorreparação','Leveza','Fortificação','Endurecimento','Proteção','Afiamento','Impacto','Precisão','Perfuração','Destruidor de Armaduras','Ruptura','Caçador','Canalização Elemental','Amortecimento','Resistência Elemental','Anticorrosão','Estabilização','Eficiência Energética','Estabilidade','Proteção Espiritual','Condutividade','Contenção','Silenciamento','Amplificação'];
 const has=(it,name)=>!!it?.gear55?.enchants?.some(x=>x.auto===true&&x.name===name);
 const unit=it=>Math.max(0,n(it?.weight)-(has(it,'Leveza')?2:0));
 const mass=items=>round(items.reduce((s,x)=>s+unit(x)*n(x?.qty??1),0));
 const spell=(it,k)=>it?.gear55?.enchants?.find(x=>x.auto&&x.name===k);
 function active(f,m,name,match=()=>true){
   return (f.inventoryItems||[]).some((it,i)=>{
     const x=spell(it,name);if(!x||!match(x)||!n(it.qty??1))return false;
     const rows=m.kit55?.all||parts(f.inventoryItems);
     if(it.armor)return it.armorEquipped&&rows.some(y=>y.i===i&&y.cur);
     if(it.backpack)return it.backpackEquipped;
     return it===selected(f,m)&&!rows.some(y=>y.i===i&&!y.cur)
   })
 }
 function selected(f,m){
   const s=m.damage50;if(s?.inv==null||s.inv===''||s.noWeapon)return null;
   return (f.inventoryItems||[]).filter(it=>it?.weaponDice50&&!it.consumable&&!it.armor&&!it.backpack&&(it.qty??1)>0)[s.inv]
 }
 function offense(it,hunt=false){
   const yes=k=>has(it,k);
   return {bonus:[yes('Afiamento')?'2':'',yes('Impacto')?'1d4':'',yes('Canalização Elemental')?'1d4':'',hunt&&yes('Caçador')?'1d6':''].filter(Boolean).join(' + '),pen:yes('Perfuração')?10:0,anti:yes('Destruidor de Armaduras')?25:0,rupture:yes('Ruptura'),aim:yes('Precisão')?1:0}
 }
 function capacity(str,con,r={},mult=1,bag=0){return round((10+2*n(str)+n(con))*(n(r.size55)||1)*(n(r.factor55)||1)*mult+bag)}
 const loadRows=[['Livre',0,100,0],['Carregado',1,90,5],['Sobrecarregado',3,75,15],['Pesado',5,50,30],['Severo',7,25,50],['Grave',10,10,75],['Imobilizado',0,0,0]];
 function load(w,c){
   const i=[70,100,125,150,175,200,Infinity].findIndex(x=>w*100<=Math.max(.001,c)*x+1e-7);
   const [label,pen,move,cost]=loadRows[i];
   return {i,label,key:i===0?'normal':i===1?'pesada':'sobrecarga',penalty:-pen,move,cost,dis:i>=4,blocked:i===6,note:i===6?'Sem movimento ou esforços físicos normais':(i>=4?'Desvantagem · ':'')+'Deslocamento '+move+'% · Estamina +'+cost+'%'};
 }
 function profile(f){
   const r=f.resources||{},a=f.pack55||{},items=f.inventoryItems||[];
   const attr=k=>a[k]??Math.min(150,n(f.attributes?.[k])+(+f.attrManualBonus?.[k]||0));
   const str=attr('forca'),con=attr('constituicao');
   const bag=items.reduce((s,x)=>s+(x.backpack&&x.backpackEquipped&&n(x.qty??1)?n(x.backpackBonus):0),0);
   const cap=capacity(str,con+n(a.add),r,a.mult||1,bag);
   const weight=mass(items);
   return {...load(weight,cap),weight,cap,str,con}
 }
 const stage=(v,need)=>!need?0:[1,.8,.6,.4,.2,0].findIndex(x=>n(v)>=x*need);
 function parts(items,legacy={}){
   const all=[],remain={};
   for(const [k,b] of Object.entries(legacy||{}))remain[k]=n(b?.max-b?.cur);
   items.forEach((it,i)=>{
     if(!it||it.qty===0)return;
     const g=it.gear55||{};
     const add=(kind,key,max,val)=>{
       max=Math.floor(n(max));if(!max)return;
       const extra=kind==='weapon'?(has(it,'Endurecimento')?20:0):(has(it,'Fortificação')?15:0);
       max+=extra;
       if(val!=null&&+val>0)val=Math.max(0,n(val)+extra-n(g.extra551?.[key]));
       let cur=val==null?max:Math.min(max,Math.floor(n(val)));
       if(kind==='armor'&&it.armorEquipped){
         if(val==null)cur=Math.max(0,max-n(remain[key]));
         remain[key]=n(remain[key]-(max-cur));
       }
       all.push({i,kind,key,max,cur,extra,protect:has(it,'Proteção'),impact:has(it,'Amortecimento'),corrosion:has(it,'Anticorrosão'),element:spell(it,'Resistência Elemental')?.target||'',active:kind==='weapon'||!!it.armorEquipped});
     };
     if(it.armor){
       if(g.shield)add('shield','shield',g.max,g.cur);
       else for(const k in regions)add('armor',k,it.armorParts?.[k],g.hp?.[k]);
     }else if(!it.backpack&&!it.consumable)add('weapon','weapon',g.max,g.cur);
   });
   // A mesa guarda o total por região. Transfira só a diferença quando o conjunto continuar igual.
   for(const [key,b] of Object.entries(legacy||{})){
     const xs=all.filter(x=>x.active&&x.key===key);
     if(b?.cur==null||xs.reduce((s,x)=>s+x.max,0)!==+b.max)continue;
     let d=n(b.cur)-xs.reduce((s,x)=>s+x.cur,0);
     for(const x of xs){const t=Math.min(x.max-x.cur,Math.max(-x.cur,d));x.cur+=t;d-=t}
   }
   return all;
 }
 function sync(items,all){
   const armor=Object.fromEntries(Object.keys(regions).map(k=>[k,{cur:0,max:0}]));
   for(const x of all){
     const g=items[x.i].gear55??={};
     (g.extra551??={})[x.key]=n(x.extra);if(x.kind==='armor'){
       (g.hp??={})[x.key]=x.cur;
       if(x.active){armor[x.key].cur+=x.cur;armor[x.key].max+=x.max}
     }else g.cur=x.cur;
   }
   return armor;
 }
 function penalties(f,all,keys,zone,shield){
   const p=profile(f);let force=0,con=0,bonus=0,global=0,ward=0;
   for(const x of all){
     if(!x.active||!x.cur||x.kind==='weapon'||(x.kind==='shield'&&x!==shield))continue;
     const g=f.inventoryItems[x.i].gear55||{};
     global=Math.max(global,n(g.general));
     if(x.protect&&(x===shield||x.key===zone))ward=1;
     if(x.key===zone&&x.kind==='armor')bonus=Math.max(bonus,n(g.bonus));
     if(keys.includes(x.key)||x===shield){
       force=Math.max(force,stage(p.str,g.str));con=Math.max(con,stage(p.con,g.con));
     }
   }
   return {...p,force,con,bonus:bonus+global+ward,penalty:p.penalty-force,cost:p.cost+[0,5,10,20,35,50][con],disCount:+p.dis+ +(force===5)};
 }
 // Resolve on a copy. Only confirmation commits item damage.
 function hit(all,o){
   const next=all.map(x=>({...x})),changes=[];
   let damage=n(o.damage),blocked=Math.max(0,n(o.original)-damage);
   const take=(x,v)=>{const used=Math.min(x.cur,Math.ceil(v-1e-8));if(used>0){x.cur-=used;changes.push({...x,used})}return used};
   const weapon=next.find(x=>x.kind==='weapon'&&x.i===o.weapon);
   if(weapon&&blocked&& !o.critical){
     const ratio=o.parry?10:4,held=Math.min(blocked,weapon.cur*ratio);
     const mult=o.rupture?1.25:1,stopped=Math.min(held,weapon.cur*ratio/mult);
     take(weapon,stopped*mult/ratio);damage+=blocked-stopped;
   }
   for(const x of [...next.filter(x=>x.kind==='shield'&&x.i===o.shield),...next.filter(x=>x.kind==='armor'&&x.key===o.zone)]){
     if(!x.active||!x.cur||!damage)continue;
     const applies=o.scope==='both'||o.scope===x.kind;
     const bypass=applies?Math.min(100,n(o.pen))/100:0;
     const factor=applies?1+n(o.anti)/100:1;
     const relief=(x.impact&&o.impact?3:0)+(x.element&&x.element.trim()&&x.element.trim().toLowerCase()===o.element?.trim().toLowerCase()?3:0);
     const stopped=Math.min(damage*(1-bypass),(x.cur+relief)/factor);
     take(x,Math.max(0,stopped*factor-relief));damage-=stopped;
   }
   return {next,changes,body:Math.floor(damage+1e-8)};
 }
 function effort(weight,cap){
   const i=[100,125,150,200,250,300,400,Infinity].findIndex(x=>weight*100<=cap*x+1e-7);
   return {i,dc:[0,10,15,20,25,30,35,null][i],start:[0,2,5,10,15,25,40,0][i],keep:[0,1,2,3,5,8,10,0][i],every:[0,6,5,4,3,2,1,0][i]};
 }
 const ce=g=>(g.enchants||[]).reduce((s,x)=>s+n(x.cost),0);
 const categories=['Vestimentas','Leve','Média','Pesada','Superpesada','Especial'];
 const types=['Broquel','Pequeno','Médio','Grande','Torre'];
 function warning(it,str,con,rows=parts([it])){
   const g=it.gear55||{},s=it.armor?stage(str,g.str):0,c=it.armor?stage(con,g.con):0;
   const a=[];
   if(!n(it.qty??1))return '<small>Sem unidades</small>';
   if(rows.length&&rows.every(x=>!x.cur))a.push('Bônus suspensos');else if(s)a.push('Faltam '+round(g.str-str)+' de Força · −'+s+' no teste'+(s===5?' e desvantagem':''));
   if(c&&(!rows.length||rows.some(x=>x.cur)))a.push('Faltam '+round(g.con-con)+' de Constituição · +'+[0,5,10,20,35,50][c]+'% de estamina');
   if(rows.some(x=>!x.cur))a.push('Quebra funcional · '+rows.filter(x=>!x.cur).map(x=>regions[x.key]||'sem integridade').join(', '));
   if(it.armor&&it.qty>1)a.push('Separe as peças em linhas para controlar cada desgaste');if(ce(g)>n(g.ce))a.push('CE excedida · revise com o mestre');
   const note=it.armor&&!it.armorEquipped?'Guardada · só o peso conta':it.armor?'Equipada':'';
   return '<div class="impact551">'+[note,round(unit(it)*n(it.qty??1))+' kg',has(it,'Leveza')?'Leveza aplicada':'',it.armor&&!s&&!c?'Requisitos atendidos':''].filter(Boolean).join(' · ')+(a.length?'<strong>'+a.join('<br>')+'</strong>':'')+'</div>'
 }
 function diagram(items,rows=parts(items)){
   if(!rows.length)return '';
   const keys=['cabeca','braco_dir','tronco','braco_esq','perna_dir','perna_esq','shield','weapon'];
   return '<section class="map551"><b>Integridade por peça</b><small>Vista frontal · lados do personagem</small><div>'+keys.map(k=>{
     const xs=rows.filter(x=>x.active&&x.key===k);
     if(!xs.length&&!regions[k])return '';
     return '<div class="z551 '+k+'"><b>'+(regions[k]||(k==='shield'?'Escudos':'Armas'))+'</b>'+(xs.map(x=>'<div class="'+(!x.cur?'broken':x.cur<x.max?'worn':'')+'">'+esc(items[x.i]?.name||'Peça')+'<br>'+x.cur+' / '+x.max+(x.cur?'':' · Quebra')+'<progress max="'+x.max+'" value="'+x.cur+'"></progress></div>').join('')||'<small>Sem proteção</small>')+'</div>'
   }).join('')+'</div></section>'
 }
 function summary(it){
   const g=it.gear55||{},lines=[quality(it.quality50),g.rarity,g.material,g.shield?'Escudo · '+g.shield:g.category];
   if(g.max&&(!it.armor||g.shield))lines.push((g.shield?'HP Armor ':'DUR ')+(g.cur??g.max)+'/'+(n(g.max)+n(g.extra551?.[g.shield?'shield':'weapon'])));
   if(it.armor&&!g.shield)for(const k in regions)if(it.armorParts?.[k])lines.push(regions[k]+' '+(g.hp?.[k]??it.armorParts[k])+'/'+(n(it.armorParts[k])+n(g.extra551?.[k])));
   if(g.str||g.con)lines.push('Força '+n(g.str)+' · Constituição '+n(g.con));
   if(g.bonus||g.general)lines.push('Defesa +'+n(g.bonus)+' · Geral +'+n(g.general));
   if(has(it,'Reservatório'))lines.push('Depósito '+Math.min(20,n(g.stored))+' / 20');if(g.ce||ce(g))lines.push('CE '+ce(g)+'/'+n(g.ce));
   for(const x of g.enchants||[])lines.push(x.name+(x.auto?' · automático':' · manual')+(x.target?' · '+x.target:'')+(x.cost!=null?' ('+x.cost+' CE)':'')+(x.effect?' '+x.effect:''));
   lines.push(g.binding,g.curse,g.evolution,g.price);
   return lines.some(Boolean)?'<p class="e49desc" style="white-space:pre-wrap">'+esc(lines.filter(Boolean).join(' · '))+'</p>':'';
 }
 return {automatic,active,selected,unit,mass,has,spell,offense,diagram,warning,enchants:[["Afiamento", "+2 de dano físico"], ["Perfuração", "10% de penetração na armadura"], ["Destruidor de Armaduras", "+25% de dano antiarmadura"], ["Impacto", "+1d4 contundente"], ["Precisão", "+1 no ataque"], ["Ruptura", "+25% contra DUR"], ["Caçador", "+1d6 contra uma categoria de criatura"], ["Canalização Elemental", "+1d4 do elemento escolhido"], ["Fortificação", "+15 HP Armor máximos na peça"], ["Endurecimento", "+20 DUR máxima"], ["Proteção", "+1 na defesa pertinente"], ["Resistência Elemental", "A peça sofre 3 pontos a menos do elemento escolhido"], ["Estabilidade", "+2 contra derrubadas"], ["Anticorrosão", "Reduz em 3 o desgaste por corrosão"], ["Proteção Espiritual", "+1 em resistência espiritual"], ["Amortecimento", "A peça sofre 3 pontos a menos por impacto"], ["Eficiência Energética", "−2 no custo indicado, mínimo 1 se positivo"], ["Reservatório", "Guarda até 20 pontos de energia depositados"], ["Condutividade", "+1 para manipular energia"], ["Estabilização", "+1 em concentração"], ["Conversão", "Conversão definida na criação"], ["Amplificação", "+2 de potência na aplicação indicada"], ["Contenção", "+2 para controlar manifestações instáveis"], ["Leveza", "Reduz 2 kg, mínimo zero"], ["Retorno", "Chama o equipamento mediante ativação"], ["Luminosidade", "Iluminação controlável"], ["Impermeabilidade", "Protege de água e umidade comuns"], ["Silenciamento", "+2 em furtividade contra ruído da peça"], ["Adaptação", "Ajusta dimensões dentro dos limites definidos"], ["Conservação", "Retarda a deterioração natural"], ["Autorreparação", "Restaura integridade com ativação e gasto definido"]],n,esc,quality,qualities,ranges,regions,capacity,load,profile,parts,sync,stage,penalties,hit,effort,ce,types,categories,round,summary};
})();
