/* Botões − e + para HP, energia etc. direto na ficha. Os toques são somados e gravados numa
   transação sobre o valor atual da nuvem, para não sobrescrever mudanças feitas em outra tela. */
window.HSVitals=(function(){
  function num(v,d){v=Number(v);return v===null||!isFinite(v)?d:v}
  function clamp(old,delta,max){var hi=Math.max(max,old);return Math.max(0,Math.min(hi,old+delta))}
  function paint(box,cur,max){
    box.cur.textContent=cur;
    if(box.el.classList.contains('gauge-san')){
      const stage=document.getElementById('mentalStage53');
      if(stage)stage.textContent=HS53.stage(cur,max).text;
    }
    var p=max>0?Math.max(0,Math.min(100,cur/max*100)):0,f=box.el.querySelector('.rb-fill'),rb=box.el.querySelector('.resource-bar');
    if(f)f.style.width=p+'%';
    if(rb){rb.classList.remove('crit','low','empty');if(!(max>0))rb.classList.add('empty');else if(p<=25)rb.classList.add('crit');else if(p<=50)rb.classList.add('low')}
    box.el.style.setProperty('--p',p.toFixed(1)+'%');
  }
  function control(el,cur,max,label,save){
    if(!el||!cur||!(max>0))return;
    var box={el:el,cur:cur},pending=0,timer,busy=false;
    var row=document.createElement('div');row.className='vt-row';
    var msg=document.createElement('span');msg.className='vt-msg';msg.setAttribute('role','status');
    [-1,1].forEach(function(step){
      var b=document.createElement('button');b.type='button';b.className='vt-btn';b.textContent=step<0?'−':'+';
      b.setAttribute('aria-label',(step<0?'Diminuir ':'Aumentar ')+label);
      b.onclick=function(){
        var old=num(cur.textContent,0),next=clamp(old,step,max);if(next===old)return;
        el.dataset.saving552='1';pending+=next-old;if(!pending&&!busy)delete el.dataset.saving552;msg.textContent='';paint(box,next,max);clearTimeout(timer);timer=setTimeout(flush,600);
      };
      row.appendChild(b);
    });
    row.appendChild(msg);el.appendChild(row);
    async function flush(){
      if(busy||!pending)return;busy=true;var d=pending;pending=0;
      try{var saved=await save(d);paint(box,clamp(saved,pending,max),max)}
      catch(e){paint(box,num(cur.textContent,0)-d-pending,max);pending=0;msg.textContent='Não salvou. Verifique a conexão.'}
      busy=false;if(pending)flush();else delete el.dataset.saving552;
    }
    addEventListener('pagehide',flush);
  }
  function heartsoul(root,id){
    var ref=db.collection('hsSheets').doc(id);
    function tx(path,read,write,d,max){return db.runTransaction(async function(t){
      var data=(await t.get(ref)).data(),res=data.resources||{},limit=path==='sanityCur'&&data.controlMods49?.vontade!=null?Math.max(1,10+data.controlMods49.vontade+(+res.sanityBonus53||0)):res[path.replace('Cur','Max')]??max,next=Math.max(0,Math.min(limit,read(res,limit)+d)),u={updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
      if(path==='sanityCur'&&next>0&&res.ruptura53?.fail<3)u['resources.ruptura53']={days:0,fail:0};
      u['resources.'+path]=write(res,next,max);t.update(ref,u);return next})}
    const panel=root.querySelector('#marginView48');
    let queue=Promise.resolve();
    function hpEdit(k,delta,act){
      queue=queue.then(async()=>{
      try{
        const updated=await db.runTransaction(async t=>{
          const f=(await t.get(ref)).data(),hp=f.resources.hp,u=f.raceId==='raca-undead';
          if(!hp[k])hp[k]={...hp[k.startsWith('braco')?'bracos':'pernas']};
          let message='';
          if(act)message=HSMargem.resolve(hp,k,act,u);
          else HSMargem.change(hp,k,delta,u);
          t.update(ref,{'resources.hp':hp,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
          return {hp,u,message};
        });
        if(panel)panel.innerHTML=HSMargem.panel(updated.hp,updated.u);
        for(const [part,p] of Object.entries(updated.hp)){
          if(!/^[a-z_]+$/.test(part))continue;
          const el=root.querySelector('.body-map:not(.is-armor) .bp-'+part);
          if(el)paint({el,cur:el.querySelector('.sa-val b')},p.cur,p.max);
        }
        if(updated.message)HSMenu84.notice(updated.message);
      }catch(err){HSMenu84.notice(err.message)}
      });
    }
    if(panel)panel.onclick=async e=>{
      const b=e.target.closest('[data-margin]');if(!b)return;
      const act=await HSMargem.ask(b);if(act)hpEdit(b.dataset.region,0,act);
    };
    root.querySelectorAll('.body-map:not(.is-armor) .bp').forEach(function(el){
      var k=(el.className.match(/bp-([a-z_]+)/)||[])[1],c=el.querySelector('.sa-val b'),m=el.querySelector('.sa-val small');if(!k||!m)return;
      var max=num(m.textContent.replace('/',''),0);
      if(max<=0)return;
      const row=document.createElement('div');row.className='vt-row';
      for(const d of [-1,1]){
        const b=document.createElement('button');b.type='button';b.className='vt-btn';
        b.textContent=d===1?'+':'−';b.setAttribute('aria-label',(d===1?'Curar ':'Dano em ')+el.title);
        b.onclick=()=>hpEdit(k,d);row.append(b);
      }
      el.append(row);
    });
    [['san','sanityCur','Sanidade'],['sta','estaminaCur','Estamina'],['ene','vigorCur','energia']].forEach(function(g){
      var el=root.querySelector('.gauge-'+g[0]);if(!el)return;
      var c=el.querySelector('.gauge-num b'),max=num(c.nextSibling.textContent.replace('/',''),0);
      control(el,c,max,g[2],function(d){return tx(g[1],function(r){return r[g[1]]==null&&g[0]==='san'?max:num(r[g[1]],0)},function(r,n){return n},d,max)});
    });
  }
  function espiritual(root,id,F,f){
    var ref=db.collection('shFichas').doc(id);
    root.querySelectorAll('.v-gauge').forEach(function(el,i){
      var r=F.recursos[i];if(!r)return;var k=r[0],max=F.resMax(f,k);
      control(el,el.querySelector('.top b').firstChild,max,r[1],function(d){return db.runTransaction(async function(t){
        var raw=JSON.parse((await t.get(ref)).data().json),now=Date.now(),res=raw.res||JSON.parse(JSON.stringify(f.res));
        var next=clamp(num((res[k]||{}).a,f.res[k].a),d,max);res[k]=Object.assign({},res[k]||f.res[k],{a:next});
        t.update(ref,{updatedAt:now,json:JSON.stringify(Object.assign(raw,{res:res,atualizado:now}))});return next})});
    });
  }
  return{heartsoul:heartsoul,espiritual:espiritual};
})();
