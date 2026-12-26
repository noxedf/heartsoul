window.Panel59=(()=>{
 const B=Book56,{field:F,line,grid,btn,E,collect,section}=B;
 const tabs=['Diário','Comércio','Ofícios','Viagem','Sobrevivência','Treino','Reputação'];
 const ranks=['0','I','II','III','IV','V','VI','VII'],days=[2,5,10,30,100,500,1000],life=['Miserável','Humilde','Simples','Confortável','Luxuoso','Aristocrático','Excepcional'];
 const quality=['Descartável','Padrão','Refinada','Superior','Super','Mega','Ultra','Suprema','Absoluta','U — Ultimate'];
 const rates=[0,1,2,3,5,7,9,12],workshop=['Extremamente inadequado','Improvisado','Desfavorável','Convencional','Especializado','Avançado','Excepcional','Extraordinário','Transcendente'];
 const skillPP=[60,180,360,540,720,900,1200],dc=[10,15,20,22,25,28,30],pace=['Cauteloso','Tranquilo','Acelerado','Forçado'];
 const coins=['bronze','prata','ouro','platina'],worth=e=>coins.reduce((n,k,i)=>n+Number(e?.[k]||0)*10**i,0);
 const money=n=>(n<0?'−':'')+(coins.map((k,i)=>Math.floor(Math.abs(n)/10**i)%(i===3?Infinity:10)).map((v,i)=>v?v+' '+coins[i]:'').reverse().filter(Boolean).join(' · ')||'0 bronze');
 const check=(x,m)=>{if(!x)throw Error(m)};
 function cash(s,delta){
  const n=worth(s.resources.economy)+delta;check(Number.isSafeInteger(n)&&n>=0,'Saldo insuficiente ou valor inválido.');
  s.resources.economy=Object.fromEntries(coins.map((k,i)=>[k,Math.floor(n/10**i)%(i===3?Infinity:10)]))
 }
 const mod=(s,k)=>Math.max(0,Math.floor((s.scores57?.[k]??((s.attributes?.[k]||1)+(s.attrManualBonus?.[k]||0)))/5));
 function travel(s,v){
  const p=pace.indexOf(v.pace),speed=(4+2*mod(s,'velocidade'))*[.5,1,2,3][p]/v.terrain;
  const limit=8+Math.floor(mod(s,'constituicao')/2),cost=v.hours*[1,1,3,6][p],total=cost+(s.journey59?.effort||0);
  return {speed,cost,total,limit,summary:speed.toFixed(1)+' km/h · '+(speed*v.hours).toFixed(1)+' km · '+total+'/'+limit+' h de esforço'+(total>limit?' · Constituição até CD '+(7+3*Math.ceil(total-limit)):'')}
 }
 function craft(v,grade){
  const score=v.die+rates[grade]+[-5,-3,-2,0,1,2,3,4,5][workshop.indexOf(v.site)]+v.adjust;
  const step=score<4?-2:score<8?-1:score<16?0:score<22?1:score<28?2:3;
  return {score,result:quality[Math.max(0,Math.min(quality.indexOf(v.ceiling),quality.indexOf(v.target)+step))]}
 }
 const find=(s,name)=>s.skills?.find(x=>x.name?.trim().toLowerCase()===name.trim().toLowerCase());
 function train(s,v){
  const j=s.journey59,key=v.name.trim().toLowerCase(),a=find(s,key),n=a?.points||0;
  check(n<3+Math.floor(s.level/25),'Limite da perícia atingido neste nível.');
  const row=j.lessons.find(x=>x.key===key&&x.grade===n)||{key,grade:n,pp:0};
  if(!j.lessons.includes(row))j.lessons.push(row);
  row.pp+=v.pp+v.teacher;
  if(row.pp>=skillPP[n]){
   if(a){a.points++;a.trained59=(a.trained59||0)+1}else(s.skills??=[]).push({name:v.name.trim(),points:1,trained59:1});
   j.lessons.splice(j.lessons.indexOf(row),1);return v.name+' · agora +'+(n+1)
  }
  return v.name+' · '+row.pp+'/'+skillPP[n]+' PP'
 }
 function manage(s,save,editor){
  const j=s.journey59??={};s.resources??={};
  for(const k of ['records','logs','lessons'])j[k]??=[];
  const d=B.modal('Jornada de '+(s.characterName||'personagem'));let tab=0,index=-1;
  const num=(k,l,v=0)=>F(k,l,v,'n'),sel=(k,l,a,v=a[0])=>F(k,l,v,a);
  const recordTypes=['Patrimônio','Estabelecimento','Profissão','Rota','Condição','Instrutor','Identidade'];
  const hist=()=>j.logs.slice(0,20).map(x=>'<p>'+E(x)+'</p>').join('');
  const list=()=>j.records.map((x,i)=>x.tab!==tab?'':section(x.name+' · '+x.type,
   '<p>'+E(x.summary)+'</p><p style="white-space:pre-wrap">'+E(x.notes)+'</p>'+line(btn('edit:'+i,'Editar')+btn('remove:'+i,'Remover')+(x.type==='Estabelecimento'?btn('profit:'+i,'Lançar resultado do período'):'')+(x.type==='Encomenda'?btn('pay:'+i,'Quitar saldo'):'')+(x.type==='Estoque'?btn('buy:'+i,'Comprar 1 unidade'):'')))).join('');
  function form(x){
   const type=x.type||recordTypes[tab];
   return grid(F('name','Nome ou local',x.name)+(
    tab===0?sel('type','Categoria',['Patrimônio','Renda','Dívida','Contato'],type)+num('price','Valor em bronze',x.price):
    tab===1?sel('type','Registro',['Estabelecimento','Encomenda','Estoque'],type)+num('income','Receita, preço ou orçamento (B)',x.income)+num('expense','Despesas ou valor já pago (B)',x.expense)+num('stock','Estoque',x.stock)+F('due','Prazo ou período',x.due):
    tab===2?sel('grade','Proficiência',ranks,x.grade)+sel('site','Oficina',workshop,x.site||workshop[3]):
    tab===6?F('identity','Identidade ou alcunha',x.identity||s.characterName)+sel('grade','Fama',ranks,x.grade)+sel('rep','Reputação local',Array.from({length:11},(_,i)=>String(i-5)),x.rep??'0')+F('reach','Influência e contatos',x.reach):
    F('detail',tab===3?'Região, mapa e guia':tab===4?'Intensidade e duração':'Grau e método',x.detail)
   ))+F('notes','Detalhes e condições',x.notes,'area')+btn('record','Guardar registro',true)
  }
  function draw(msg=''){
   const prof=j.records.filter(x=>x.tab===2),r=index>=0?j.records[index]:{};
   const nav=line(tabs.map((x,i)=>btn('tab:'+i,x,tab===i)).join(''));
   const provisions=grid(num('food','Rações disponíveis',j.food)+num('water','Água disponível',j.water)+num('thirst','Unidades de água por dia',j.thirst??1)+num('hunger','Fome · 0 a 5',j.hunger)+num('dry','Sede · 0 a 5',j.dry)+num('sleep','Privação de sono · 0 a 5',j.sleep)+num('heat','Clima · 0 a 6',j.heat)+num('guard','Proteção ambiental',j.guard));
   const pages=[
   '<h3>Movimentar carteira</h3>'+grid(sel('kind','Operação',['Receita','Despesa','Converter saldo'])+num('value','Quantia')+sel('coin','Moeda',coins)+F('memo','Descrição',''))+btn('cash','Aplicar')+
   '<h3>Custo de vida</h3>'+grid(sel('life','Padrão',life,j.life||'Simples')+num('days','Dias',1)+num('discount','Desconto total (B)'))+btn('life','Debitar estadia')+'<h3>Últimos lançamentos</h3>'+hist(),
   '<p>Valores em bronze. Registre um negócio, encomenda ou oferta de uma loja. Lance cada período apenas uma vez.</p>'+section('Avaliação e revenda',grid(num('price','Valor comercial em bronze')+sel('wear','Conservação',['Novo','Excelente','Bom','Desgastado','Danificado','Quebrado'])+num('scrap','Valor dos materiais (B)'))+btn('estimate','Estimar revenda'))+section('Negociação · Carisma +'+mod(s,'carisma'),grid(num('die','D20',10)+num('bonus','Bônus de perícia')+num('dc','CD ajustada pelo mestre',15))+btn('deal','Avaliar proposta')),
   '<p>Cadastre uma profissão e sua oficina. Após o sucesso na execução, informe a rolagem de qualidade.</p>'+(prof.length?grid(sel('prof','Profissão',prof.map((x,i)=>(i+1)+' · '+x.name))+sel('target','Projeto',quality,'Padrão')+sel('ceiling','Limite dos materiais',quality,quality.at(-1))+num('die','D20 de qualidade',10)+F('adjust','Outros ajustes',0,'signed')+F('item','Nome do produto',''))+line(btn('craft','Calcular qualidade')+btn('create','Adicionar ao inventário')):''),
   grid(sel('pace','Ritmo',pace,'Tranquilo')+num('hours','Horas',1)+sel('terrain','Custo por metro',['1','2','3','4']))+'<p id="trip59"></p>'+line(btn('travel','Registrar trecho')+btn('rest','Reiniciar esforço diário'))+'<p>Ao exceder o limite, resolva cada hora adicional com o mestre. O descanso aqui só reinicia o esforço.</p>',
   '<p>Controle opcional. Ajuste os estágios com o mestre. O consumo diário desconta uma ração e a água indicada.</p>'+provisions+line(btn('supplies','Atualizar reservas')+btn('consume','Consumir um dia'))+'<p id="weather59"></p>',
   '<p>Máximo atual +'+(3+Math.floor(s.level/25))+'. Registre aqui os PP de perícia, sem repetir os de outros projetos. Atributos só avançam por nível ou efeitos específicos.</p>'+grid(F('nameSkill','Perícia','')+num('pp','PP obtidos na sessão')+num('teacher','PP do instrutor · 0 a 6')+sel('length','Horas de treino',['1','2','3','4','6','8'],'4')+F('testmod','Modificador total',0,'signed')+btn('roll','Rolar sessão'))+'<p id="skill59"></p>'+btn('train','Registrar sessão')+j.lessons.map(x=>'<p>'+E(x.key)+' · +'+x.grade+' → +'+(x.grade+1)+' · '+x.pp+'/'+skillPP[x.grade]+' PP</p>').join(''),
   '<p>Crie um registro por região ou organização e identidade. O mestre ajusta a CD conforme o reconhecimento. Fama e reputação não se somam ao dado.</p>'
   ];
   d.draw((index<0?pages[tab]:'')+section((index<0?'Adicionar · ':'Editar · ')+recordTypes[tab],'<div id="record59">'+form(r)+'</div>',index>=0||tab===6||tab===2&&!prof.length)+(index<0?list():btn('cancel','Cancelar edição')),line('<span class="push56">'+E(money(worth(s.resources.economy)))+'</span>'+btn('save',editor?'Aplicar ao editor':'Salvar alterações',true)),nav);
   const active=d.querySelector('header .primary56');if(active)active.scrollIntoView({block:'nearest',inline:'nearest'});
   const flash=(id,v)=>{const p=d.querySelector('#'+id);if(p)p.textContent=v};
   d.oninput=()=>{const v=collect(d),n=find(s,v.nameSkill||'')?.points||0,w=Math.max(0,v.heat-v.guard);
    if(tab===3&&index<0)flash('trip59',travel(s,v).summary);
    flash('weather59','Intensidade efetiva '+w+' · '+(['sem teste','CD 10 / 4 h','CD 15 / 2 h','CD 20 / 1 h','CD 25 / 10 min','CD 30+ / minuto','especial'][w]||'revise os valores'));
    flash('skill59',n>=3+Math.floor(s.level/25)?'Limite alcançado':'Para +'+(n+1)+' · CD '+dc[n]+' · '+skillPP[n]+' PP')
   };d.oninput();if(msg)d.say(msg+' · pendente de salvar')
  }

  d.act=async(id,arg)=>{
   if(id==='tab'||id==='cancel'){if(arg!=null)tab=+arg;index=-1;return draw()}
   if(id==='save'){check(index<0,'Guarde o registro ou cancele a edição.');await save(s);d.close();return}
   if(id==='edit'){index=+arg;return draw()}
   const v=collect(d),x=j.records[arg],note=v.memo||'';let msg='';
   const ints=(...a)=>check(a.every(n=>Number.isSafeInteger(n)&&n>=0),'Use números inteiros positivos ou zero.');
   if(id==='remove'){if(!confirm('Remover este registro?'))return;j.records.splice(+arg,1);msg='Registro removido'}
   if(id==='record'){
    const z=collect(d.querySelector('#record59'));check(z.name.trim(),'Informe o nome do registro.');
    z.type??=recordTypes[tab];z.tab=tab;
    if(tab===1){ints(z.income,z.expense,z.stock);if(z.type==='Encomenda')check(z.income>=z.expense,'Pagamento maior que o orçamento.')}
    if(tab===0)ints(z.price);
    z.summary=[money(z.price),z.type==='Estoque'?z.stock+' un. · '+money(z.income):((z.type==='Encomenda'?'Pendente ':'Resultado ')+money(z.income-z.expense)+' · '+z.due),'Grau '+z.grade+' · '+z.site,z.detail,z.detail,z.detail,z.identity+' · fama '+z.grade+' · reputação '+z.rep+' · '+z.reach][tab];
    if(index>=0)j.records[index]=z;else j.records.push(z);index=-1;msg='Registro guardado'
   }
   if(id==='profit'||id==='pay'||id==='buy'){
    const n=id==='profit'?x.income-x.expense:id==='pay'?x.expense-x.income:-x.income;
    if(id==='buy')check(x.stock>0,'Sem estoque.');
    if(!confirm('Lançar '+money(n)+' na carteira?'))return;
    cash(s,n);if(id==='pay'){x.expense=x.income;x.summary='Quitada · '+x.due}
    if(id==='buy'){x.stock--;x.summary=x.stock+' un. · '+money(x.income);(s.inventoryItems??=[]).push({name:x.name,qty:1,weight:0,description:x.notes})}
    msg=x.name+' · '+money(n)
   }
   if(id==='cash'){ints(v.value);const n=v.kind==='Converter saldo'?0:v.value*10**coins.indexOf(v.coin)*(v.kind==='Receita'?1:-1);cash(s,n);msg=v.kind+' '+money(n)+' '+note}
   if(id==='life'){ints(v.days,v.discount);const n=Math.max(0,days[life.indexOf(v.life)]*v.days-v.discount);if(!confirm('Debitar '+money(n)+'?'))return;cash(s,-n);j.life=v.life;msg=v.days+' dia(s) · '+v.life+' · '+money(-n)}
   if(id==='estimate'){ints(v.price,v.scrap);return d.say('Referência · '+money(v.wear==='Quebrado'?v.scrap:Math.floor(v.price*({Novo:8,Excelente:7,Bom:6,Desgastado:4,Danificado:2}[v.wear])/10)))}
   if(['deal','craft','create'].includes(id))check(Number.isInteger(v.die)&&v.die>=1&&v.die<=20,'Informe um d20 entre 1 e 20.');
   if(id==='deal'){ints(v.dc,v.bonus);const m=v.die+mod(s,'carisma')+v.bonus-v.dc;return d.say('Margem '+m+' · '+(m<=-10?'Negociação em risco':m<-4?'Desfavorável':m<0?'Oferta original':m<5?'Pequena concessão':m<10?'Concessão moderada':m<15?'Grande concessão':'Melhor acordo possível'))}
   if(id==='craft'||id==='create'){
    const p=j.records.filter(x=>x.tab===2)[parseInt(v.prof)-1];check(Number.isInteger(v.adjust),'Revise o ajuste.');
    const a=craft({...v,site:p.site},ranks.indexOf(p.grade));msg=p.name+' · '+a.score+' · '+a.result;
    if(id==='craft')return d.say(msg);
    check(v.item.trim(),'Nomeie o produto.');(s.inventoryItems??=[]).push({name:v.item,qty:1,weight:0,quality50:a.result,description:msg});msg=v.item+' · '+msg
   }
   if(id==='rest'){j.effort=0;msg='Esforço reiniciado'}
   if(id==='travel'){check(v.hours>0&&v.hours<=24,'Revise as horas.');const a=travel(s,v);j.effort=a.total;msg=a.summary}
   if(id==='consume'||id==='supplies'){
    const keys=['food','water','thirst','hunger','dry','sleep','heat','guard'];ints(...keys.map(k=>v[k]));
    check(Math.max(v.hunger,v.dry,v.sleep)<=5&&v.heat<=6,'Estágio fora da escala.');
    if(id==='consume'){check(v.food>=1&&v.water>=v.thirst,'Provisões insuficientes. Ajuste os estágios com o mestre.');v.food--;v.water-=v.thirst}
    keys.forEach(k=>j[k]=v[k]);msg='Rações '+j.food+' · Água '+j.water
   }
   if(id==='roll'){
    const n=find(s,v.nameSkill)?.points||0;check(v.nameSkill.trim()&&n<3+Math.floor(s.level/25),'Informe uma perícia abaixo do teto.');
    const roll=HS53.roll(0),out=HS53.outcome(dc[n],Number(v.testmod),roll.die);
    const pts={'Falha crítica':0,'Sucesso normal':2,'Sucesso superior':3,'Sucesso excepcional':4,'Sucesso extraordinário':5,'Sucesso crítico':6}[out]??1;
    const gain=pts*({1:.25,2:.5,3:.75,4:1,6:1.25,8:1.5}[v.length]);
    d.querySelector('[data-k="pp"]').value=gain;return d.say(roll.text+' · '+out+' · '+gain+' PP antes do mentor. Confirme em Registrar sessão.')
   }
   if(id==='train'){check(v.nameSkill.trim()&&v.teacher>=0&&v.teacher<=6&&Number.isInteger(v.teacher)&&Number.isFinite(v.pp)&&v.pp>=0&&v.pp+v.teacher>0,'Revise o nome e os PP.');msg=train(s,{...v,name:v.nameSkill})}
   if(msg){j.logs=[msg,...j.logs].slice(0,80);draw(msg)}
  };draw()
 }
 const fields=s=>({journey59:s.journey59||{},skills:s.skills||[],inventoryItems:s.inventoryItems||(s.inventory?[s.inventory]:[]),economy:s.resources?.economy||{},level:s.level||1});
 async function open(id){
  try{
   const ref=db.collection('hsSheets').doc(id),raw=(await ref.get()).data();check(raw&&!raw.dcActive,'Ficha indisponível.');
   const base=JSON.stringify(fields(raw)),s=structuredClone(fields(raw));s.resources={economy:s.economy};s.characterName=raw.characterName;
   const m=Forms57.projection(Catalog59.migrate(raw));s.scores57=typeof traitAttrBonusesV==='function'?score(m,traitAttrBonusesV(m)):typeof traitAttrBonusesQuick==='function'?score(m,traitAttrBonusesQuick(m)):m.scores57;
   manage(s,async x=>db.runTransaction(async tx=>{
    const cur=(await tx.get(ref)).data();check(cur&&JSON.stringify(fields(cur))===base,'Os dados mudaram. Reabra a jornada antes de salvar.');
    const patch={journey59:x.journey59};
    for(const k of ['skills','inventoryItems','economy']){
     const val=k==='economy'?x.resources.economy:x[k];if(JSON.stringify(val)!==JSON.stringify(fields(raw)[k]))patch[k==='economy'?'resources.economy':k]=val
    }
    tx.update(ref,patch)
   }),false)
  }catch(e){alert(e.message)}
 }
 function score(s,b){return Object.fromEntries(['velocidade','constituicao','carisma'].map(k=>[k,Math.min(150,(s.attributes?.[k]??1)+(s.attrManualBonus?.[k]||0)+(b[k]||0))]))}
 function card(id,s){const el=document.createElement('div');el.className='b56 card57';el.innerHTML=s?line((window.HSIcons?HSIcons.badge('compass','mind','lg'):'')+'<div class="push56"><small>Vida na campanha</small><h3>Jornada</h3><p>'+E(money(worth(s.resources?.economy)))+' · '+(s.journey59?.lessons?.length||0)+' treino(s) em curso</p></div>'+btn('journey59','Abrir jornada',true)):btn('journey59','Jornada · comércio, treino e viagem',true);el.querySelector('button').onclick=()=>open(id);return el}
 function setup(){
  const root=document.getElementById('editor57')||document.getElementById('training54');if(!root)return;
  const el=card();root.after(el);el.querySelector('button').onclick=()=>{
   const x=structuredClone(fields(state));x.resources={economy:x.economy};x.characterName=state.characterName;x.scores57=Object.fromEntries(ATTR_KEYS.map(([k])=>[k,attrTotalValue(k)]));
   manage(x,async y=>{state.journey59=y.journey59;state.skills=y.skills;state.resources.economy=y.resources.economy;state.inventoryItems=y.inventoryItems;renderSkills();updateSkillPoolDisplay();renderEconomy();if(typeof renderInventoryUI==='function'){state.inventoryItems=state.inventoryItems.map(ensureInventoryItemShape);renderInventoryUI();renderInventoryWeightSummary()}},true)
  }
 }
 return {open,card,setup,travel,train,craft,cash,worth}
})();
