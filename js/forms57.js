// HeartSoul · Leva 57. Só ferimentos, custos e estado de jogo são persistidos.
// Atributos, imagem e técnicas de forma são projeções, nunca cópias na ficha base.
window.Forms57=(()=>{
 const regions={cabeca:'Cabeça',tronco:'Tronco',braco_esq:'Braço esquerdo',braco_dir:'Braço direito',perna_esq:'Perna esquerda',perna_dir:'Perna direita'};
 const stats={forca:'Força',foco:'Foco',vontade:'Vontade',intelecto:'Intelecto',destreza:'Destreza',velocidade:'Velocidade',carisma:'Carisma',constituicao:'Constituição'};
 const n=v=>Math.trunc(Number(v)||0),pos=v=>Math.max(0,n(v)),norm=v=>String(v||'').trim().toLowerCase();
 const empty=()=>({list:[],history:[],turn:1,seq:0,cc:0});
 const active=f=>f.list.filter(x=>x.on).sort((a,b)=>a.order-b.order);
 const fresh=()=>({id:'f'+crypto.randomUUID().replaceAll('-',''),name:'',origin:'',stage:'',mode:'Semiautomática',parts:[],skills:[],attributes:{},hp:{},temp:{},control:'Absoluto',start:'Ação principal',end:'Ação de suporte'});
 const log=(f,x,msg)=>f.history=[{turn:f.turn,name:x.name,msg},...f.history].slice(0,80);
 const source=x=>norm(x.origin)||x.id;
 function total(arr,key,k){
   const by=new Map();
   for(const x of arr){
     const v=n(x[key]?.[k]),id=source(x)+(v<0?'-':'+');
     if(Math.abs(v)>Math.abs(by.get(id)||0))by.set(id,v)
   }
   return [...by.values()].reduce((a,b)=>a+b,0)
 }
 function projection(s){
   if(!s||s.dcActive||s.projected57)return s;
   const a=[...(s.forms57?active(s.forms57):[]),...(window.HS58?HS58.effects(s):[])];if(!a.length)return s;
   const t={...s,projected57:true,appearanceImage:a.filter(x=>x.image).at(-1)?.image||s.appearanceImage,attrManualBonus:{...s.attrManualBonus},pack55:{...s.pack55},controlMods49:{...s.controlMods49},abilities:[...(s.abilities||[])]};
   for(const k in stats){
    const v=total(a,'attributes',k);if(!v)continue;
    const base=n(s.attributes?.[k])+n(s.attrManualBonus?.[k]),score=s.scores57?.[k]??s.pack55?.[k]??(s.controlMods49?.[k]!=null?n(s.controlMods49[k])*5+((base%5)+5)%5:base);
    t.attrManualBonus[k]=n(t.attrManualBonus[k])+v;
    t.controlMods49[k]=Math.floor(Math.max(0,Math.min(150,score+v))/5);
    if(k in t.pack55)t.pack55[k]=Math.max(0,Math.min(150,score+v))
   }
   for(const x of a)for(const skill of x.skills)t.abilities.push({name:skill.name,desc:skill.desc||'',actionType:(x.effect58?'Vínculo · ':'Forma · ')+x.name,flow49:{energy:pos(skill.energy),stamina:pos(skill.stamina),cc:pos(skill.cc),ccs:0,mode:'none',use:'normal',sustain:false}});
   return t
 }
 const terms=x=>String(x.block||'').split(/[,\n]/).map(norm).filter(Boolean);
 const conflicts=(x,y)=>terms(x).some(v=>[norm(y.name),norm(y.origin)].includes(v))||terms(y).some(v=>[norm(x.name),norm(x.origin)].includes(v));
 const slots=f=>active(f).reduce((m,x)=>m+pos(x.ccs),0);
 const extra=(x,i)=>'forma_'+x.id+'_'+i;
 function changeMax(s,old){
   const hp=s.resources.hp,a=active(s.forms57);
   for(const k in regions){
    if(hp[k]?.prosthesis67)continue;const diff=total(a,'hp',k)-total(old,'hp',k);if(!diff)continue;
    const h=hp[k];if(!h||!h.max||h.max+diff<1)throw Error('Máximo inválido em '+regions[k]);
    h.max+=diff;
    if(h.cur>0||diff<0){
      h.cur+=diff;
      if(h.cur<=0){
       const vital=k==='cabeca'||(k==='tronco'&&s.raceId!=='raca-undead');
       if(vital)h.margin=h.cur<=-10||s.raceId==='raca-undead'||h.margin==='dead'||h.margin==='out'?'dead':(h.margin==='slow'?'slow':'pending');
       else h.cur=0
      }
    }
   }
 }
 function pay(r,x,upkeep){
   const a=pos(x[upkeep?'upEnergy':'energy']),b=pos(x[upkeep?'upStamina':'stamina']);
   if(pos(r.vigorCur)<a||pos(r.estaminaCur)<b)return false;
   if(a)r.vigorCur-=a;if(b)r.estaminaCur-=b;return true
 }
 function stop(s,x,why,stage=false){
   const f=s.forms57,hp=s.resources.hp,old=active(f);
   x.on=false;x.wait=pos(x.cool);x.left=0;delete x.pending;
   if(!stage)changeMax(s,old);
   for(const k in regions)if(hp[k]?.shields57){
     const pool=hp[k].shields57;
     const same=old.filter(y=>source(y)===source(x));
     const left=same.reduce((sum,y)=>sum+pos(pool[y.id]),0);
     for(const y of same)delete pool[y.id];
     const top=same.filter(y=>y!==x&&pos(y.temp[k])).sort((a,b)=>pos(b.temp[k])-pos(a.temp[k]))[0];
     if(top)pool[top.id]=Math.min(left,pos(top.temp[k]));
     if(!Object.keys(pool).length)delete hp[k].shields57
   }
   x.parts.forEach((p,i)=>{
    const k=extra(x,i),h=hp[k];if(!h)return;
    p.cur=h.cur;
    if(p.transfer&&hp[p.transfer]&&h.cur<h.max){
     HSMargem.change(hp,p.transfer,h.cur-h.max,s.raceId==='raca-undead');p.cur=h.max
    }
    delete hp[k]
   });
   log(f,x,why+(x.after?' · '+x.after:''))
 }
 function start(s,x,override=false){
   const f=s.forms57,hp=s.resources.hp;
   if(x.on||x.wait&&!override)throw Error('Confira a recarga ou o estado atual.');
   const replaced=active(f).filter(y=>norm(x.line)&&norm(y.line)===norm(x.line));
   const other=active(f).filter(y=>!replaced.includes(y)),bad=other.find(y=>conflicts(x,y));
   if(bad&&!override)throw Error('Incompatível com '+bad.name+'. Encerre a forma ou peça intervenção ao mestre.');
   const cap=HS49.profile(s.resources.energyXP,s);
   if(!override&&(other.reduce((a,y)=>a+pos(y.ccs),0)+pos(x.ccs)+(window.HS58?HS58.slots(s):0)>cap.ccs||pos(f.cc)+pos(x.cc)>cap.cc))throw Error('CC ou CCS insuficiente.');
   if(!override&&Object.entries(hp).some(([k,p])=>(k==='cabeca'||k==='tronco'&&s.raceId!=='raca-undead')&&p.max&&p.cur<=0))throw Error('Resolva a região vital antes de ativar uma forma.');
   if(!override&&x.parts.some(p=>p.vital&&p.cur===0))throw Error('Uma região vital da forma precisa de recuperação. Consulte o mestre.');
   if(!override&&!pay(s.resources,x,false))throw Error('Energia ou estamina insuficiente.');
   // A troca de estágio é atômica. Evita passar por um HP intermediário fictício.
   const before=active(f);
   for(const y of replaced)stop(s,y,'Estágio substituído',true);
   delete x.pending;x.on=true;x.order=++f.seq;x.left=pos(x.duration);x.wait=0;x.elapsed=0;
   if(!override)f.cc=pos(f.cc)+pos(x.cc);
   changeMax(s,before);
   for(const k in regions)if(pos(x.temp[k])&&hp[k]){
    const pool=hp[k].shields57??={};
    const others=other.filter(y=>source(y)===source(x));
    const prev=Math.max(0,...others.map(y=>pos(y.temp[k])));
    pool[x.id]=Math.max(0,pos(x.temp[k])-prev)
   }
   x.parts.forEach((p,i)=>{hp[extra(x,i)]={name57:p.name,max:p.max,cur:Math.min(p.max,p.cur??p.max),vital57:!!p.vital}});
   log(f,x,override?'Ativação pelo mestre sem custo':'Ativação · '+pos(x.energy)+' de energia e '+pos(x.stamina)+' de estamina')
 }
 function tick(s,via,stamp){
  const f=s.forms57;if(stamp&&f.stamp===stamp)return false;
  if(stamp)f.stamp=stamp;
  if(via!=='manual'){f.turn++;f.cc=0}
  for(const x of f.list){
   if(!x.on&&!x.wait)continue;
   if(via==='table'&&x.mode!=='Automática'){
     if(x.mode==='Semiautomática')x.pending=pos(x.pending)+1;
     continue
   }
   if(via==='outside'&&x.mode==='Manual')continue;
   if(via==='manual'&&x.mode!=='Manual'||via==='pending'&&!x.pending)continue;
   step(s,x)
  }
  return true
 }
 function step(s,x){
   if(x.pending)x.pending--;
   if(!x.on){if(x.wait)x.wait--;return}
   x.elapsed=pos(x.elapsed)+1;
   if(x.left&&!--x.left){stop(s,x,'Fim da duração');return}
   if(!pay(s.resources,x,true)){stop(s,x,'Sem recursos para manutenção');return}
   log(s.forms57,x,'Manutenção · '+pos(x.upEnergy)+' de energia e '+pos(x.upStamina)+' de estamina')
 }
 return {regions,stats,n,pos,empty,active,fresh,log,projection,conflicts,slots,extra,start,stop,tick,step,total}
})();
