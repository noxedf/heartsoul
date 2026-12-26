// HeartSoul • Leva 56. Regras puras, independentes do banco e da interface.
window.HS56=(()=>{
 const cats=['Lacaio','Comum','Veterano','Elite','Minichefe','Chefe','Chefe de Arco','Chefe Mundial','Entidade'];
 const ranks='F E D C B A S SS SSS EX'.split(' ');
 const attrs=['Força','Foco','Vontade','Intelecto','Destreza','Constituição','Velocidade','Carisma'],keys=['forca','foco','vontade','intelecto','destreza','constituicao','velocidade','carisma'];
 const jobs={Equilibrado:'333333',Brutamontes:'624135',Guardião:'425236',Assassino:'352264',Predador:'642153',Atirador:'362354',Conjurador:'154632',Suporte:'256342',Estrategista:'245633',Híbrido:'543254',Personalizado:'333333'};
 for(const k in jobs)jobs[k]+=jobs[k][4]+(k==='Suporte'?'5':'3');
 const sizes=['Minúsculo','Diminuto','Pequeno','Médio','Grande','Enorme','Gigantesco','Colossal','Titânico'];
 const dice=[2,4,6,8,10,12,16,20,30];
 const anatomy={
 Humanoide:'Cabeça*,Tronco*,Braço direito,Braço esquerdo,Perna direita,Perna esquerda',
 Quadrúpede:'Cabeça*,Tronco*,Pata dianteira D,Pata dianteira E,Pata traseira D,Pata traseira E,Cauda',
 Insetoide:'Cabeça*,Tórax*,Abdômen,Pata 1,Pata 2,Pata 3,Pata 4,Pata 5,Pata 6',
 Dracônico:'Cabeça*,Pescoço,Tronco*,Barriga,Asa direita,Asa esquerda,Pata 1,Pata 2,Pata 3,Pata 4,Cauda',
 Serpentino:'Cabeça*,Tronco*,Cauda',Aquático:'Cabeça*,Corpo*,Barbatana D,Barbatana E,Cauda',
 Amorfo:'Núcleo*,Massa', 'Morto-vivo':'Crânio*,Tronco,Braço direito,Braço esquerdo,Perna direita,Perna esquerda',
 Construto:'Núcleo*,Estrutura,Braço direito,Braço esquerdo',Espiritual:'Essência*,Manifestação',
 Hidra:'Cabeça 1*,Cabeça 2*,Cabeça 3*,Cabeça 4*,Cabeça 5*,Cabeça 6*,Cabeça 7*,Tronco,Pata 1,Pata 2,Pata 3,Pata 4,Cauda',
 Enxame:'Grupo 1*,Grupo 2*,Grupo 3*',Personalizado:'Corpo*'
 };
 const vitality=['Individual','Conjunta','Condicional','Estrutural','Centralizada','Distribuída','Especial'];
 const difficulty=['Insignificante','Muito fácil','Fácil','Equilibrado','Difícil','Muito difícil','Mortal','Extremo','Desesperador'];
 const num=(v,d=0)=>Number.isFinite(+v)?+v:d,clamp=(x,l,h)=>Math.max(l,Math.min(h,num(x))),nat=x=>Math.floor(clamp(x,0,1e7)),die=n=>1+Math.floor(Math.random()*Math.max(1,nat(n)));
 const roll=(n,d,avg)=>avg?Math.floor(n*(d+1)/2):Array.from({length:n},()=>die(d)).reduce((a,b)=>a+b,0);
 const add=(xs,fn=x=>x)=>xs.reduce((s,x,i)=>s+num(fn(x,i)),0);
 const dv=[[-1,-1,-1,-1,-1,-1],[0,0,0,0,0,0],[0,0,1,1,1,1],[0,1,1,1,2,2],[1,1,2,2,3,3],[1,2,3,4,5,5],[2,3,4,6,7,8],[2,4,6,8,10,12]];
 const er=[[0,0,0,0,0,0],dv[1],dv[2],[0,1,1,2,2,2],[1,1,2,3,3,4],[1,2,3,4,5,6],[2,3,5,6,8,10],[3,5,7,10,12,15]];
 function budget(c){
  const l=Math.floor(clamp(c.level,1,100)),i=cats.indexOf(c.cat),m=Math.floor(l/20),ticks=Math.floor(l/5);
  return {pool:24+2*(l-1)+([-5,0,5,10,15,20,30,40,0][i]||0)+m*([0,0,2,4,6,10,15,20,0][i]||0)+num(c.extra),
  cap:Math.max(10,Math.min(100,10+5*Math.floor(l/5))),hp:Math.max(0,ticks+(dv[i]?.[m]||0)+num(c.extraHP)),ticks,
  reserves:(er[i]?.[m]||0)+nat(c.extraDice),
  ph:Math.floor(l/2)+Math.floor((m+1)*([0,0,3,5,10,15,25,40,0][i]||0)/6)+nat(c.extraPH),
  pp:6+ticks+Math.floor((m+1)*([0,0,5,10,15,25,40,60,0][i]||0)/6)+nat(c.extraPP)}
 }
 function distribute(c,vary=false){
  const b=budget(c),w=attrs.map((_,i)=>clamp(c.weights[i]??3,0,6)),a=w.map(x=>x?1:0);
  for(let j=0;j<Math.min(600,nat(b.pool));j++){
   let i=-1,best=0;
   w.forEach((x,k)=>{const score=x/Math.max(1,a[k])*(vary?.8+.4*Math.random():1);if(a[k]<b.cap&&score>best){best=score;i=k}});
   if(i<0)break;a[i]++;
  }
  c.stats=a;
 }
 function body(c){
  c.parts=anatomy[c.shape].split(',').map((s,i)=>({name:s.replace('*',''),vital:s.endsWith('*'),base:c.shape==='Dracônico'?[35,30,60,40,25,25,30,30,35,35,30][i]:[14,18,10,10,12,12][i]||10,growth:'Normal',plus:0,max:1,cur:1,armor:0,natural:0,armorNow:0,naturalNow:0,regen:0}));
  c.vital=({Hidra:'Conjunta',Construto:'Centralizada',Amorfo:'Centralizada',Enxame:'Distribuída'})[c.shape]||'Individual';
  const bio=!['Construto','Morto-vivo','Espiritual','Enxame'].includes(c.shape);
  c.margin=bio&&c.shape!=='Hidra';c.stabilize=c.margin;c.bleed=bio;c.breath=bio;c.poison=bio;c.bones=!['Amorfo','Espiritual','Enxame'].includes(c.shape);
 }
 const reserve=(name,attr,d=8)=>({name,attr,die:d,base:name==='Estamina'?15:12,extra:0,max:0,cur:0,part:'',loss:'Bloquear'});
 function generate(c,stats=true,vary=false){
  if(stats)distribute(c,vary);
  const b=budget(c),h=roll(b.hp,Math.max(1,nat(c.die)),c.avg);
  for(const p of c.parts){
   const n=({Nulo:0,Reduzido:Math.floor(h/2),Ampliado:h+b.hp*nat(p.plus),Personalizado:nat(p.plus)})[p.growth]??h;
   p.cur=p.max=Math.max(1,nat(p.base)+nat(c.stats[5])+n);p.armorNow=nat(p.armor);
   if(p.shellDie>0)p.natural=nat(p.shellBase)+roll(Math.floor(c.level/10),p.shellDie,c.avg);
   p.naturalNow=nat(p.natural);delete p.margin;delete p.turns;delete p.fate;
  }
  for(const r of c.resources){
   if(r.fixed){r.cur=r.max;continue}
   r.cur=r.max=r.die?roll(1,nat(r.base)||12,c.avg)+nat(c.stats[attrs.indexOf(r.attr)])+roll(b.ticks+nat(r.extra),r.die,c.avg):0;
  }
  c.barrierNow=nat(c.barrier);c.used=0;c.shieldNow=nat(c.shield);c.damage=Math.max(1,Math.round(4+c.level*.4+Math.max(...c.stats)/5));c.dead=false;
  c.phases.forEach(p=>{p.active=false;p.ignored=false});c.conditions=[];c.skills.forEach(x=>{x.wait=0;x.left=0});
  return c
 }
 function fresh(){
  const c={name:'Nova criatura',alias:'Criatura',species:'',shape:'Humanoide',size:'Médio',cat:'Comum',job:'Equilibrado',level:1,die:8,avg:true,weights:[3,3,3,3,3,3,3,3],stats:[],resources:[reserve('Estamina','Constituição'),reserve('Mana','Intelecto')],skills:[],traits:[],phases:[],loot:[],conditions:[],perks:[],history:[],mode:'Semiautomático',shield:0,energyXP:0,mobility:3,control:0,recovery:0,scale:0,showState:true,round:1};
  body(c);return generate(c)
 }
 const vitalityParts=c=>{const v=c.parts.filter(p=>p.vital);return v.length?v:c.parts};
 function status(c){
  if(c.dead)return 'Morto';
  const parts=vitalityParts(c),down=p=>p.cur<=0,group=['Conjunta','Distribuída','Estrutural'].includes(c.vital);
  if(!['Condicional','Especial'].includes(c.vital)&&(group?parts.every(down):parts.some(down))){
    if(!c.margin||parts.some(p=>p.cur<=-10||p.margin==='dead'))return 'Morto';
    if(parts.filter(down).every(p=>p.margin==='stable'))return 'Estabilizado';
    return 'Incapacitado'
  }
  const ratios=parts.map(p=>p.cur/Math.max(1,p.max)),v=group?add(ratios)/ratios.length:Math.min(...ratios);
  return v<=.15?'Estado crítico':v<=.4?'Gravemente ferido':v<=.65?'Ferido':c.parts.some(p=>p.cur<p.max)?'Levemente ferido':'Intacto'
 }
 const tags=x=>String(x||'').split(',').map(v=>v.trim().toLowerCase()).filter(Boolean);
 const part=(c,name)=>c.parts.find(p=>p.name===name);
 const disabled=(c,x)=>!!x.part&&(!part(c,x.part)||part(c,x.part).cur<=0);
 const effectStats=c=>attrs.map((_,i)=>Math.max(0,num(c.stats[i]??1)+add(c.phases.filter(p=>p.active&&p.attr===attrs[i]),p=>p.mod)));
 const ready=(c,x)=>!x.active&&!x.ignored&&(x.when==='Livre'||x.when==='Região'&&part(c,x.target)?.cur<=x.limit||x.when==='Recurso'&&c.resources.find(r=>r.name===x.target)?.cur<=x.limit||x.when==='Rodada'&&c.round>=x.limit||x.when==='Condição'&&c.conditions.some(v=>v.name===x.target));
 function log(c,text){c.history=[String(text),...c.history].slice(0,80)}
 function phase(c,x){
  if(x.active){if(!x.undo)throw Error('Fase permanente.');x.active=false;log(c,'Fim · '+x.name);return}
  if(x.group&&c.phases.some(y=>y.active&&y.group===x.group))throw Error('Outra ramificação está ativa.');
  x.active=true;x.ignored=false;x.left=nat(x.duration);log(c,'Fase · '+x.name+' · '+(x.effect||''))
 }
 const layers=['Barreira','Escudo','Artificial','Natural','Corpo'];
 function hit(c,o){
  const p=c.parts[o.index];if(!p)throw Error('Região inexistente.');
  let d=nat(o.amount),report=[],reflect=0;
  if(o.heal){
   if(status(c)==='Morto'||c.parts.some(x=>x.vital&&(x.cur<0||x.margin==='pending')))throw Error('Verifique a morte ou estabilize antes da cura.');
   const old=p.cur;p.cur=Math.min(p.max,p.cur+d);if(p.cur>0)delete p.margin;return p.name+' +'+(p.cur-old)+' HP'
  }
  for(const layer of layers){
   if(!d)break;
   const body=layer==='Corpo',ref=layer==='Barreira'?c:layer==='Escudo'?c:p,k=({Barreira:'barrierNow',Escudo:'shieldNow',Artificial:'armorNow',Natural:'naturalNow',Corpo:'cur'})[layer];
   if(!body&&(!ref[k]||layer==='Escudo'&&!o.shield))continue;
   const applies=!body&&layer!=='Barreira'&&(o.scope==='Todas'||o.scope===layer);
   const skip=applies?Math.floor(d*clamp(o.pen,0,100)/100):0;
   let v=d-skip;if(!v)continue;
   const effects=new Map();
   for(const t of c.traits){
    if(t.layer!==layer||t.part&&t.part!==p.name||t.type&&t.type!=='Todos'&&!tags(t.type).includes(String(o.type).trim().toLowerCase())||t.condition&&!tags(o.conditions).includes(t.condition.trim().toLowerCase()))continue;
    const n=nat(t.value)+Math.floor(nat(effectStats(c)[attrs.indexOf(t.attr)])/5),key=[t.kind,t.source||t.name||t.type,t.scale].join('|');
    if(!effects.has(key)||effects.get(key).n<n)effects.set(key,{...t,n})
   }
   for(const t of effects.values()){
    if(t.kind==='Imunidade'||t.kind==='Absorção'||t.kind==='Reflexão'){
      if(t.kind==='Reflexão')reflect+=v;
      if(t.kind==='Absorção'){const r=c.resources.find(x=>x.name===t.resource);if(r)r.cur=Math.min(r.max,r.cur+v)}
      report.push(layer+' · '+t.kind);v=0;break
    }
    const positive=t.kind==='Vulnerabilidade';
    v=t.scale==='Proporcional'?(positive?v*Math.max(1,t.n):Math.floor(v/Math.max(1,t.n))):Math.max(0,v+(positive?1:-1)*t.n);
    if(!v)break
   }
   if(body){
    const old=p.cur;p.cur=Math.max(p.vital&&c.margin?-999999:0,p.cur-v);
    if(o.critical&&p.vital&&v>0)p.cur=Math.min(0,p.cur);
    if(p.vital&&p.cur<=0&&c.margin&&v){p.margin=p.cur<=-10||p.margin==='out'?'dead':'pending'}
    report.push(p.name+' −'+(old-p.cur)+' HP');d=0
   }else{
    const factor=applies?1+nat(o.anti)/100:1,held=Math.min(v,ref[k]/factor),lost=Math.min(ref[k],Math.ceil(held*factor-1e-8));
    ref[k]-=lost;d=skip+Math.floor(v-held+1e-8);report.push(layer+' −'+lost)
   }
  }
  return report.join(' · ')+(reflect?' · Devolver '+reflect+' ao agressor':'')+' · '+status(c)
 }
 function use(c,s){
  if(s.wait||s.left||disabled(c,s)&&!s.partial||s.phase&&!c.phases.some(x=>x.active&&x.name===s.phase))throw Error('Confira a recarga, a fase ou a região necessária.');
  const r=c.resources.find(x=>x.name===s.resource),pr=HS49.profile(c.energyXP);
  if(s.cost&&(!r||disabled(c,r)||r.cur<s.cost))throw Error('Reserva insuficiente ou bloqueada.');
  if(nat(c.used)+nat(s.cc)>pr.cc||add(c.skills.filter(x=>x.left),x=>x.ccs)+nat(s.ccs)>pr.ccs)throw Error('CC ou CCS insuficiente.');
  if(s.cost)r.cur-=s.cost;c.used=nat(c.used)+nat(s.cc);s.wait=nat(s.cool);s.left=nat(s.duration);
  log(c,s.name+' · '+(s.effect||'')+(disabled(c,s)?' · uso parcial':''))
 }
 function turn(c){
  c.round++;c.used=0;
  for(const s of c.skills){
   if(s.wait)s.wait--;
   if(s.left){
    const r=c.resources.find(x=>x.name===s.resource);
    if(disabled(c,s)&&!s.partial||s.upkeep&&(!r||disabled(c,r)||r.cur<s.upkeep)){s.left=0;log(c,'Interrompida · '+s.name)}
    else{s.left--;if(s.upkeep)r.cur-=s.upkeep}
   }
  }
  for(const x of c.phases)if(x.active&&x.left&&!--x.left){x.active=false;log(c,'Fim · '+x.name)}
  for(const x of c.conditions){
    const p=part(c,x.part);if(p&&x.damage)log(c,x.name+' · '+hit(c,{amount:x.damage,index:c.parts.indexOf(p),type:x.type,scope:'Todas',pen:100}));
    if(x.left)x.left--
  }
  c.conditions=c.conditions.filter(x=>x.left>0);log(c,'Rodada '+c.round)
 }
 function xp(c,level,replace){
  if(c.xpOverride!==''&&c.xpOverride!=null)return nat(c.xpOverride);
  const d=c.level-level,f=d<=-20?0:d<=-15?.1:d<=-10?.25:d<=-6?.5:d<=-3?.75:d<=2?1:d<=5?1.25:d<=9?1.5:d<=14?1.75:2;
  const mult=[.5,1,1.5,2,3,5,8,12,0][cats.indexOf(c.cat)];
  return Math.floor((25+5*c.level)*mult*(replace==null||replace===''?f:clamp(replace,0,100))+1e-8)
 }

 const weights=[15,10,10,20,10,5,10,5,5,5,5];
 const factors=['Atributos','HP vital','Proteções','Ofensiva','Defesa','Reservas','Habilidades','Resistências','Mobilidade','Recuperação','Controle'];
 function power(c,full=false){
   const v=vitalityParts(c),a=effectStats(c),field=full?'max':'cur';
   const avg=(arr,fn)=>add(arr,fn)/Math.max(1,arr.length);
   const hp=avg(v,p=>Math.max(0,p[field])),shell=avg(c.parts,p=>num(full?p.armor:p.armorNow)+num(full?p.natural:p.naturalNow))+num(full?c.shield:c.shieldNow)+num(full?c.barrier:c.barrierNow);
   const reserve=add(c.resources,r=>full||!disabled(c,r)?r[field]:0),available=c.skills.filter(s=>full||(!s.wait&&!disabled(c,s)));
   const score=[avg(a,x=>x)/10,hp/40,shell/30,nat(c.damage)/10,((a[6]??1)+a[5])/20+nat(c.defense)/5,reserve/80,available.length/4,Math.max(0,add(c.traits,t=>t.kind==='Vulnerabilidade'?-1:t.kind==='Imunidade'?2:1))/3,nat(c.mobility)/3,nat(c.recovery)/5,nat(c.control)/3];
   const out=score.map((x,i)=>Math.round(weights[i]*x));
   const ratio=avg(v,p=>clamp(p.cur/Math.max(1,p.max),0,1));
   const condition=full?1:['Morto','Incapacitado','Estabilizado'].includes(status(c))?0:.5+.5*ratio;
   return {values:out,total:Math.round(add(out)*condition),hp,shell,reserve}
 }
 function rank(c){
   if(c.rank)return c.rank;
   if(c.exception)return 'EX';
   const i=[42,65,95,140,205,300,450,650,Infinity].findIndex(x=>power(c,true).total<x);
   return ranks[Math.max(i,clamp(c.scale,0,8))]
 }
 function compare(players,enemies,full=false,adjust=1){
  const a=players.map(c=>power(c,full)),b=enemies.map(c=>power(c,full)),total=rows=>add(rows,r=>r.total),p=total(a),e=total(b),alerts=[];
  const count=l=>l.filter(x=>x.total).length;
  let unknown=!p||!players.length||!enemies.length||[...players,...enemies].some(c=>c.exception||c.unknown);
  if(count(b)>count(a))alerts.push('Mais adversários ativos do que personagens. Confira a economia de ações.');
  if(enemies.some(c=>c.phases.length))alerts.push('Há mudanças de fase possíveis.');
  if(players.some(c=>!full&&c.resources.some(r=>r.max&&r.cur*4<r.max)))alerts.push('Há reservas abaixo de um quarto.');
  if(enemies.some(c=>c.fly)&&players.every(c=>!c.range&&!c.fly)){unknown=true;alerts.push('Sem alcance confirmado contra voo.')}
  if(enemies.some(c=>c.recovery>=add(players,x=>x.damage)&&c.recovery>0))alerts.push('A recuperação pode anular o dano sustentável.');
  if(enemies.some(c=>c.lethal))alerts.push('Risco de incapacitação imediata.');
  for(const c of enemies){
   const immunes=c.traits.filter(t=>t.layer==='Corpo'&&!t.part&&!t.condition&&t.kind==='Imunidade').flatMap(t=>tags(t.type));
   if(['Especial','Condicional'].includes(c.vital)&&!c.known){alerts.push(c.name+' · condição de vitória não confirmada.');unknown=true}
   if(immunes.includes('todos')||players.length&&players.every(x=>tags(x.types).length&&tags(x.types).every(t=>immunes.includes(t)))){alerts.push(c.name+' · imunidade aos ataques declarados.');unknown=true}
  }
  const ratio=p?e*clamp(adjust,.1,10)/p:null;
  return {p,e,ratio,alerts:[...new Set(alerts)],label:unknown?'Indeterminado':difficulty[[.25,.45,.75,1.15,1.5,2,3,5,Infinity].findIndex(t=>ratio<t)],rows:factors.map((name,i)=>[name,add(a,r=>r.values[i]),add(b,r=>r.values[i])])}
 }
 function fromSheet(s){
  if(window.HSProgress)s=HSProgress.read(structuredClone(s));const c=fresh(),r=s.resources||{},items=s.inventoryItems||[];
  c.name=s.characterName;c.level=nat(s.level)||1;c.stats=keys.map(k=>s.pack55?.[k]??((s.controlMods49?.[k]!=null)?5*s.controlMods49[k]:num(s.attributes?.[k],1)+num(s.attrManualBonus?.[k])));
  c.parts=Object.entries(r.hp||{}).filter(([,x])=>x.max>0).map(([k,h])=>({...h,name:k,vital:['cabeca','tronco'].includes(k),armor:r.armor?.[k]?.max,armorNow:r.armor?.[k]?.cur}));
  c.resources=['estamina','vigor'].map(k=>({cur:r[k+'Cur'],max:r[k+'Max']}));
  c.skills=[...s.abilities||[],...s.techniques||[]];c.margin=true;
  const avg=str=>add(String(str||'').match(/\d*d\d+|\d+/gi)||[],v=>{const [x,y]=v.toLowerCase().split('d');return y?Number(x||1)*(1+Number(y))/2:Number(x)});
  c.damage=Math.max(2,...items.filter(x=>x.qty!==0&&x.gear55?.cur!==0).map(x=>avg(x.weaponDice50)),...c.skills.map(x=>avg(x.damage50?.dice)))+Math.floor(Math.max(...c.stats)/5);
  c.unknown=!c.parts.some(p=>p.vital);
  if(window.HS55)for(const x of HS55.parts(items,r.armor))if(x.kind==='shield'&&x.active){c.shield+=x.max;c.shieldNow+=x.cur}
  return c
 }
 function project(c){return {name:c.alias||'Criatura',image:c.image||'',state56:c.showState?status(c):'',public56:c.publicNote||'',creature56:true}}
 return {cats,ranks,attrs,keys,jobs,sizes,dice,anatomy,vitality,difficulty,num,clamp,nat,die,add,budget,distribute,body,reserve,generate,fresh,status,disabled,ready,effectStats,log,phase,layers,hit,use,turn,xp,weights,factors,power,rank,compare,fromSheet,project}
})();
