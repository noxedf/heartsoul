function Mente53(f,m,log){
 const b=m.bars.find(x=>x.k==='sanity');
 if(!b)return null;
 const s=m.ruptura53??=structuredClone(f.resources.ruptura53||{days:0,fail:0});
 const el=k=>document.getElementById(k+'53'),num=k=>Math.trunc(+el(k).value||0);
 const will=f.controlMods49?.vontade??Math.floor(((+f.attributes?.vontade||1)+(+f.attrManualBonus?.vontade||0))/5);
 const field=(k,name,v=0,min='')=>`<label>${name}<input type="number" id="${k}53" value="${v}" min="${min}"></label>`;
 const sources=k=>field(k+'a','Vantagens',0,0)+field(k+'d','Desvantagens',0,0);
 const net=k=>Math.max(0,num(k+'a'))-Math.max(0,num(k+'d'));
 const dice=['1','1d2','1d4','1d6','1d8','1d10','2d6','2d10'];
 function reset(){if(b.a>0&&s.fail<3)s.days=s.fail=0}
 function panel(){
   reset();
   return `<section class="box14 stack14 status52" id="mind53">
   <h2>Testes e Sanidade</h2><article><strong>${b.a} / ${b.m} · ${HS53.stage(b.a,b.m).text}</strong>
   ${s.fail>=3?'<p>Loucura permanente</p><button id="clear53">Registrar intervenção excepcional</button>':b.a===0?' <p>'+s.days+' dias · '+s.fail+' de 3 falhas</p><button id="day53">Passaram 24 h · testar CD 20</button><small>Usa Vontade e o saldo de vantagens de Perda e recuperação.</small>':''}</article>
   <details id="general53"><summary>Teste geral e desempate</summary>
   <div class="grid52">${field('dc','CD',15,1)}${field('mod','Bônus total')}${sources('t')}</div>
   <label>Encantamento pertinente<select id="spell53"><option value="0">Sem bônus adicional</option>${[['Estabilidade',2],['Proteção Espiritual',1],['Condutividade',1],['Contenção',2],['Silenciamento',2],['Amplificação',2]].filter(([k])=>HS55.active(f,m,k)).map(([k,v])=>'<option value="'+v+'">'+k+' +'+v+'</option>').join('')}</select></label>
   <label><input type="checkbox" id="risk53"> Exigir rolagem por risco</label>
   <div class="row14"><button id="test53">Testar</button><button id="war53">Guerra de D100 · A × B</button></div>
   <output style="display:block;margin-top:8px" id="out53" aria-live="polite"></output></details>
   <details ${m.open53?'open':''}><summary>Perda e recuperação</summary>
   <div class="grid52"><label>Manifestação<select id="sev53">${['Insignificante','Leve','Moderada','Severa','Grave','Extrema','Devastadora','Transcendente'].map((x,i)=>`<option value="${i}">${x} · ${dice[i]} · CD ${5*i+5}</option>`).join('')}</select></label>
   <label>Fonte<select id="type53"><option>Resistível</option><option>Parcialmente resistível</option><option>Inevitável</option></select></label>
   <label>Familiaridade<select id="fam53"><option>0 · Nenhuma</option><option>I · +2</option><option>II · +4</option><option>III · +4 e vantagem</option><option>IV · Habitual</option></select></label>
   ${field('will','Vontade com perícia',will)}${sources('s')}</div>
   <small>O estágio já ajusta Vontade. Para fontes especiais, ajuste a barra manualmente.</small>
   <button id="loss53">Resolver exposição</button>
   <label>Recuperação<select id="heal53">${['Recreação','Companhia','Reencontro ou superação de medo','Conflito resolvido','Trauma superado','Objetivo pessoal','Fim de arco'].map((x,i)=>`<option value="${dice[i]}">${x} · ${dice[i]}</option>`).join('')}</select></label>
   <button id="recover53">Recuperar Sanidade</button></details>
   <output hidden id="last53" aria-live="polite"></output></section>`;
 }
 function bind(){
   el('last').hidden=!m.result53;el('last').textContent=m.result53||'';
   const record=msg=>{reset();m.result53=msg;log(msg)};
   el('test').onclick=()=>{
     const dc=Math.max(1,num('dc')),mod=num('mod')+num('spell');
     if(mod>=dc&&!el('risk').checked){el('out').textContent='Sucesso automático';return}
     const r=HS53.roll(net('t'));
     el('out').textContent=r.text+' · total '+(r.die+mod)+' contra CD '+dc+' · '+HS53.outcome(dc,mod,r.die);
   };
   el('war').onclick=()=>{const r=HS53.war();el('out').textContent=r.text+(r.win?' · Vitória de '+(r.win==='sim'?'A':'B'):' · Repita')};
   el('loss').onclick=()=>{
     const i=num('sev'),type=el('type').selectedIndex,h=el('fam').selectedIndex,st=HS53.stage(b.a,b.m);
     let amount=Dano50.roll(dice[i]),msg=el('sev').selectedOptions[0].text+' · '+el('type').value;
     if(type!==2){
       if(h===4){amount=0;msg+=' · dispensado'}
       else{
         const r=HS53.roll(net('s')+(h===3?1:0)-(st.i===4?1:0));
         const total=r.die+num('will')+[0,2,4,4][h]-st.pen('vontade');
         msg+=' · '+r.text+' · total '+total;
         if(total>=5*i+5)amount=type?Math.floor(amount/2):0;
       }
     }
     amount=Math.min(b.a,amount);b.a-=amount;m.open53=true;record(msg+' · −'+amount+' SAN');
   };
   el('recover').onclick=()=>{
     const n=Math.min(b.m-b.a,Dano50.roll(el('heal').value));b.a+=n;record(el('heal').selectedOptions[0].text+' · +'+n+' SAN');
   };
   if(el('day'))el('day').onclick=()=>{
     const r=HS53.roll(net('s')),v=r.die+num('will');s.days++;if(v<20)s.fail++;
     record('Dia '+s.days+' · Vontade '+v+' contra CD 20 · '+s.fail+' falhas');
   };
   if(el('clear'))el('clear').onclick=async ()=>{if(await HSMenu84.ask('O mestre autorizou a remoção da Loucura permanente?')){s.days=s.fail=0;record('Intervenção excepcional registrada')}};
 }
 return {panel,bind,reset};
}
