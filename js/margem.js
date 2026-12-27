// HeartSoul • Estado de cada ferimento salvo junto ao HP da região.
window.HSMargem = (() => {
 const keys=['cabeca','tronco'], label={cabeca:'Cabeça',tronco:'Tronco'};
 const vital=k=>keys.includes(k);
 const dc=n=>n<0&&n>-10?10+3*Math.floor((-n-1)/2):null;
 const die=n=>1+Math.floor(Math.random()*n);
 function status(hp,k,undead=false){
   const p=hp[k];
   if(!p||!vital(k)||!(p.max>0)||p.cur>0)return '';
   if(undead)return k==='cabeca'?'dead':'';
   if(p.cur<=-10)return 'dead';
   return p.margin||'pending';
 }
 const dead=(hp,u)=>keys.some(k=>status(hp,k,u)==='dead');
 function blocked(hp,u){
   if(dead(hp,u))return 'Morte definitiva. A cura não se aplica.';
   if(keys.some(k=>status(hp,k,u)==='pending'))return 'Resolva a Margem Distante antes da cura.';
   if(keys.some(k=>hp[k]?.cur<0 && status(hp,k,u)))return 'Estabilize as regiões vitais negativas antes da cura.';
   return '';
 }
 function change(hp,k,delta,u=false,critical=false){
   const p=hp[k], vitalPart=vital(k)&&(!u||k==='cabeca');
   if(!p||!Number.isFinite(delta))throw Error('Valor de HP inválido.');
   if(delta>0&&p.prosthesis67&&p.prosthesis67!=='Orgânica')throw Error('Essa prótese exige reparo ou restauração própria. Ajuste o HP em Próteses no editor.');
   if(delta>0&&blocked(hp,u))throw Error(blocked(hp,u));
   if(!delta&&!critical)return;
   const unconscious=keys.some(i=>status(hp,i,u)==='out');
   if(delta<0&&p.shields57){
     for(const id of Object.keys(p.shields57)){
       const used=Math.min(-delta,p.shields57[id]);delta+=used;p.shields57[id]-=used;
       if(!delta)return
     }
   }
   const before=p.cur;
   let n=Math.min(p.max,before+delta);
   if(critical&&k==='cabeca')n=Math.min(0,n);
   p.cur=vitalPart?n:Math.max(0,n);
   if(vitalPart&&(delta<0||critical)&&unconscious){
     for(const region of keys)if(hp[region]?.margin==='out')hp[region].margin='dead';
     if(p.cur<=0)p.margin='dead';
     return;
   }
   if(!vitalPart||p.cur>0){delete p.margin;delete p.turns;delete p.fate;return}
   if(u||p.cur<=-10)p.margin='dead';
   else if(before>0||p.margin==='stable'){p.margin='pending';delete p.fate}
 }
 function resolve(hp,k,act,u=false){
   const p=hp[k],s=status(hp,k,u);
   if(!p||dead(hp,u)||!s)throw Error('Esta região não admite intervenção.');
   if(act.type==='roll'&&s==='pending'){
     const n=act.n;
     if(!Number.isInteger(n)||n<1||n>100)throw Error('O resultado deve ficar entre 1 e 100.');
     p.fate=n;
     if(n<=10)p.margin='dead';
     else if(n<=50){p.margin='slow';p.turns=act.turns}
     else if(n<=90)p.margin='out';
     else{p.cur=1;p.margin='miracle'}
     return '1d100 · '+n+' · '+titles[p.margin];
   }
   if(act.type==='tick'&&s==='slow'){
     p.cur-=act.n;p.turns--;
     if(p.cur<=-10||p.turns<=0)p.margin='dead';
     return 'Morte lenta · −'+act.n+' HP'+(p.margin==='dead'?' · Morte definitiva':'');
   }
   if(!['slow','out'].includes(s)||!['magic','med'].includes(act.type)||(p.cur===0&&s!=='slow'))throw Error('A região não requer estabilização.');
   const target=dc(p.cur);
   if(act.type==='med'&&!target)throw Error('A CD de Medicina se aplica ao HP negativo.');
   const msg=act.type==='magic'?'Magia de estabilização':'Medicina · '+act.n+' + ('+act.bonus+') = '+(act.n+act.bonus)+' · CD '+target;
   if(act.type==='med'&&act.n+act.bonus<target)return msg+' · Falha';
   p.cur=0;p.margin=s==='out'?'out':'stable';delete p.turns;
   return msg+' · Estabilização em 0 HP. A cura é separada.';
 }
 const titles={pending:'Margem Distante',dead:'Morte definitiva',slow:'Morte lenta',out:'Inconsciência crítica',stable:'Estabilizado',miracle:'Sobrevivência milagrosa'};
 function panel(hp,u=false){
   return keys.map(k=>{
     const p=hp[k],s=p?.margin==='miracle'&&p.cur===1?'miracle':status(hp,k,u);
     if(!s||dead(hp,u)&&s!=='dead')return '';
     const button=(type,name)=>'<button type="button" class="btn secondary small" data-margin="'+type+'" data-region="'+k+'">'+name+'</button>';
     let html='<strong>'+label[k]+' · '+Number(p.cur)+' HP · '+titles[s]+'</strong>';
     if(p.fate)html+=' <small>1d100 · '+Number(p.fate)+'</small>';
     if(s==='miracle')html+='<p>Estável em 1 HP. '+(k==='cabeca'?'Inconsciência':'Agonia')+' até o tratamento.</p>';
     if(s==='pending')html+='<p>Resolva uma vez antes do socorro. Para aplicar traços ou sorte, informe o resultado final.</p>'+button('roll','Rolar 1d100')+button('manual','Informar resultado');
     if(s==='slow')html+='<p>Restam '+Number(p.turns)+' rodadas. Aplique o dano uma vez por rodada até receber socorro.</p>'+button('tick','Passar rodada · −1d6');
     if(s==='out')html+='<p>Um novo golpe vital mata. A inconsciência continua até a cura.</p>';
     if(['slow','out'].includes(s)&&p.cur<0)html+='<p>Medicina · CD '+dc(p.cur)+' · Ação Principal</p>'+button('med','Testar Medicina');
     if(s==='slow'||s==='out'&&p.cur<0)html+=button('magic','Estabilizar por magia');
     if(s==='stable'||s==='out'&&p.cur===0)html+='<p>Região pronta para receber cura.</p>';
     if(s==='dead')html+='<p>Sem nova rolagem, estabilização ou cura.</p>';
     return '<div class="margin48">'+html+'</div>';
   }).join('');
 }
 // Sorteios e confirmações ocorrem fora de transações que podem ser repetidas.
 async function ask(button){
   const type=button.dataset.margin;
   if(type==='manual'||type==='roll'){
     const n=type==='manual'?Number(await HSMenu84.input('Resultado final da Margem Distante (1 a 100)')):die(100);
     if(!Number.isInteger(n)||n<1||n>100)return null;
     return {type:'roll',n,turns:die(4)+1};
   }
   if(type==='med'){
     const read=async (text)=>{const v=await HSMenu84.input(text,'0');return v===null?NaN:Number(v)};
     const skill=await read('Bônus de Medicina de quem presta o socorro');
     if(!Number.isInteger(skill))return null;
     const mod=await read('Modificador do atributo escolhido pelo mestre (ex. Destreza). Use o modificador, não o atributo inteiro.');
     if(!Number.isInteger(mod))return null;
     return {type,n:die(20),bonus:skill+mod};
   }
   if(type==='magic'&&!await HSMenu84.ask('Confirmar o uso de uma magia com efeito de estabilização? Registre o custo na ficha do conjurador.'))return null;
   return {type,n:die(6)};
 }
 return {vital,status,dead,blocked,change,resolve,panel,ask,dc};
})();
