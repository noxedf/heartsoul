// Leva 52. Regras puras e sessão local de condições.
window.HSStatus52=(()=>{
 const catalog=window.Condicoes52, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const grades=['Normal','I','II','III','IV'], attrs={constituicao:'Constituição',vontade:'Vontade',foco:'Foco'};
 const grade=(r,v)=>clamp(r,0,4)-clamp(v,0,4);
 const label=n=>grades[n];
 function test(dc,mod,g,dice,recovery=false){
   const die=g>=3?Math.max(...dice):g<=-3?Math.min(...dice):dice[0];
   const value=die+mod+([0,2,4][Math.abs(g)]||0)*Math.sign(g);
   const result=recovery&&die===1?0:recovery&&(die===20||value-dc>=10)?2:Number(value>=dc);
   return {value,die,result,text:`d20 [${dice.join(', ')}] · total ${value} contra CD ${dc}`}
 }
 function prepare(c){
   const level=Math.min(c.max,c.level+Number(!!c.crit));
   const dc=c.fixed?c.dc:10+c.sourceMod+level-1;
   const left=c.left&&c.crit&&c.level===c.max?c.left+1:c.left;
   return {...c,dc,left,level}
 }
 const normalize=t=>t.trim().toLocaleLowerCase('pt-BR').replace(/\s+/g,' ');
 function apply(state,c,round,passed=false){
   if(c.immune)return 'Imunidade · aplicação impedida';
   if(passed)return 'Resistiu · sem alteração';
   const level=Math.min(c.max,c.level+(c.grade===4?-1:c.grade===-4?1:0));
   if(level<1)return 'Aplicação anulada pela resistência IV';
   const key=JSON.stringify([c.id,normalize(c.name),c.zone,['bencao','maldicao'].includes(c.id)?normalize(c.origin):'']);
   const old=state.list.find(x=>x.key===key);
   let action='Aplicado';
   if(old){
     const left=!old.left||!c.left?0:Math.max(old.left,c.left);
     if(level>old.level){Object.assign(old,c,{level,age:0,fail:0});action='Substituído'}
     else if(level===old.level&&level<old.max&&state.raised[key]!==round&&c.id!=='bencao'){
       state.raised[key]=round;old.level++;old.age=0;old.fail=0;action='Agravado'
     }else action='Renovado';
     old.left=left;
     return action+' · '+label(old.level)
   }
   state.list.push({...c,key,level,age:0,fail:0});
   return action+' · '+label(level)
 }
 function create(f,m,parts,applyParts,rules,log,store){
   const s=m.status52??={list:[],raised:{}},esc=HS49.escape,opts=Dano50.opts;
   const $=k=>document.getElementById(k+'52'),val=k=>$(k).value,num=k=>Number(val(k))||0;
   const hp=()=>Object.entries(parts()),region=k=>parts()[k]?.name||'Sistêmico';
   const attr=k=>Number(f.controlMods49?.[k]??Math.floor(Math.min(150,(+f.attributes?.[k]||1)+(+f.attrManualBonus?.[k]||0))/5));
   const row=x=>catalog[x.id]?.rows[x.level-1]||x.notes;
   const dice=x=>x.id==='custom'?x.damage:catalog[x.id]?.dice[x.level-1];
   const undead=f.raceId==='raca-undead';
   const who=x=>x.name+' '+label(x.level)+' · '+region(x.zone);
   function remove(x){s.list.splice(s.list.indexOf(x),1)}
   function lower(x,n=1){
     if(n>=x.level){remove(x);return 'Removido'}
     x.level-=n;x.age=0;x.fail=0;
     return 'Reduzido para '+label(x.level)
   }
   function random(g){return [HS53.roll((g>=3?1:g<=-3?-1:0)+(+document.getElementById('saldo52')?.value||0)).die]}
   function panel(){
     const choices=opts([[0,'Nenhum'],[1,'I · 2'],[2,'II · 4'],[3,'III · 2d20'],[4,'IV · 2d20 e intensidade']]);
     const lvl=opts([1,2,3,4].map(n=>[n,label(n)]));
     return `<div class="box14 stack14 status52">
     <div class="split14"><h2>Efeitos de status</h2><span class="tag14">${s.list.length} em curso</span></div>
     <small>O dano periódico entra no início do próximo turno. Não repita o mesmo efeito em Dano contínuo. Resolva consequências específicas e custos na mesa.</small>
     ${s.last?'<output role="status">'+esc(s.last)+'</output>':''}
     <label>Saldo adicional de vantagens<input type="number" id="saldo52" value="0"></label><details id="add52"><summary>Adicionar condição</summary>
     <form id="form52" class="stack14">
     <label>Condição<select id="id52">${opts([...Object.entries(catalog).map(([k,v])=>[k,v.name]),['custom','Personalizada']])}</select></label>
     <div id="custom52" class="stack14"><label>Nome<input id="name52" maxlength="60"></label><label>Nível máximo<select id="max52">${lvl}</select></label>
     <label>Dano por turno, se houver<input id="damage52" placeholder="1d6" maxlength="50"></label></div>
     <label>Origem<input id="origin52" placeholder="Habilidade, item ou criatura" maxlength="80"></label>
     <div class="grid52"><label>Intensidade<select id="level52">${lvl}</select></label>
     <label>Alcance<select id="zone52">${opts([['sistema','Sistêmico'],...hp().map(([k,b])=>[k,b.name])])}</select></label></div>
     <p id="hint52"></p>
     <label>Rodadas · 0 para prazo manual<input id="left52" type="number" min="0" max="999" required value="0"></label>
     <label><input id="crit52" type="checkbox"> Crítico na aplicação</label>
     <label id="progressBox52"><input type="checkbox" id="progress52"> Petrificação progressiva</label>
     <div class="grid52"><label>Fonte da CD<select id="fixed52"><option value="0">Personagem</option><option value="1">CD fixa</option></select></label>
     <label><span id="sourceText52">Mod. da fonte</span><input type="number" id="source52" value="0" required></label></div>
     <div class="grid52"><label>Atributo<select id="attr52">${opts(Object.entries(attrs))}</select></label>
     <label>Mod. com perícia<input type="number" id="mod52" value="0" required></label></div>
     <div class="grid52"><label>Resistência<select id="res52">${choices}<option value="5">Imunidade</option></select></label>
     <label>Vulnerabilidade<select id="vul52">${choices}</select></label></div>
     <label>Recuperação<select id="natural52"><option value="auto">Regra da condição</option><option value="yes">Permitida pela fonte</option><option value="no">Tratamento ou controle manual</option></select></label>
     <label>Condições e tratamento<textarea id="notes52" rows="2" maxlength="600" placeholder="Ex. antídoto, falhas, restrições"></textarea></label>
     <output id="calc52" aria-live="polite"></output>
     <label>Aplicação<select id="method52"><option value="roll">Rolar resistência</option><option value="apply">Sem teste ou falha já confirmada</option></select></label>
     <button class="strong14">Resolver aplicação</button></form></details>
     ${s.list.map((x,i)=>{
       const auto=!(x.level===4&&['choque','pedra','loucura'].includes(x.id))&&(x.natural??(catalog[x.id]?.recover[x.level-1]==='1'));
       const special=!(x.id==='loucura'&&m.bars.find(b=>b.k==='sanity')?.a===0)&&x.level===4&&['choque','gelo','veneno','loucura'].includes(x.id);
       const btn=(op,msg,off=false)=>`<button type="button" data-status52="${op}" data-index="${i}" ${off?'disabled':''}>${msg}</button>`;
       return `<article class="stack14" data-effect52="${i}"><strong>${esc(who(x))}</strong>
       <small>${esc(x.origin)} · CD ${x.dc} · ${attrs[x.attr]} · ${x.left?x.left+' rodada(s)':'Prazo manual'}${dice(x)?' · '+esc(dice(x))+' por turno':''}</small>
       <p>${esc(row(x))}</p>${x.id!=='custom'&&x.notes?'<p>'+esc(x.notes)+'</p>':''}
       ${special?'<b>Falhas registradas · '+x.fail+'</b>':''}
       ${x.id==='fogo'&&x.level===4?'<small>No fim da rodada, teste Queimadura II em uma região adjacente por foco.</small>':''}
       ${x.id==='veneno'&&x.level===3&&x.age>=3?'<small>Confira a resistência ao desmaio.</small>':''}
       <div class="row14">${auto?btn('recover','Recuperação',x.tried===m.round):''}${special?btn('risk',x.id==='loucura'?'Teste da cena':'Sobrevivência',x.id!=='loucura'&&x.risk===m.round):''}
       ${x.id==='pedra'&&x.progress&&x.level<4?btn('stone','Testar progressão',x.stone===m.round):''}
       ${x.id==='sono'&&x.level===4?btn('wake','Despertar por dano'):''}
       ${x.id==='fogo'&&x.level===4?btn('spread','Testar propagação',x.spread===m.round):''}
       ${x.id==='loucura'&&x.level<3?btn('scene','Fim de cena'):''}
       ${x.id==='sangue'?btn('med','Medicina · CD '+(5+5*x.level)):''}
       ${btn('minus','−1 nível')}${btn('end','Encerrar')}</div>
       <small>${auto?'Recuperação no fim do turno':'Remoção conforme a fonte'} · mod. total ${x.mod} · grau líquido ${x.grade}.</small></article>`
     }).join('')}
     <a href="livro-de-regras.html#/mecanicas-combate">Consultar regras de status</a></div>`
   }
   function record(msg){s.last=msg;log(msg)}
   function bind(){
     const current=()=>catalog[val('id')];
     function read(){
       const def=current();
       return prepare({id:val('id'),name:def?.name||val('name').trim(),zone:val('zone'),origin:val('origin').trim()||'Fonte comum',
       max:def?4:num('max'),level:num('level'),crit:$('crit').checked,left:num('left'),fixed:!!num('fixed'),dc:num('source'),sourceMod:num('source'),
       attr:val('attr'),mod:num('mod'),grade:grade(num('res'),num('vul')),immune:num('res')===5,notes:val('notes').trim(),damage:def?'':val('damage').trim(),
       natural:val('natural')==='auto'?null:val('natural')==='yes',progress:val('id')==='pedra'&&$('progress').checked})
     }
     function draw(e){
       const k=e?.target?.id,def=current();
       $('custom').hidden=!!def;$('progressBox').hidden=val('id')!=='pedra';
       if(!e||k==='id52'){
         $('attr').value=def?.attr||'constituicao';
         $('zone').value=def?.zone==='local'&&parts().tronco?'tronco':'sistema';
         $('method').value=val('id')==='bencao'?'apply':'roll';
         $('origin').required=['bencao','maldicao'].includes(val('id'));
         $('natural').value='auto';
       }
       if(!e||k==='id52'||k==='attr52')$('mod').value=attr(val('attr'));
       const max=def?4:num('max');
       for(const op of $('level').options)op.disabled=+op.value>max;
       if(num('level')>max)$('level').value=max;
       if(k==='fixed52')$('source').value=num('fixed')?15:0;
       $('sourceText').textContent=num('fixed')?'CD da fonte':'Mod. da fonte';
       if(k==='left52')$('left').dataset.manual='1';
       if(k==='id52'||k==='level52')delete $('left').dataset.manual;
       if(!$('left').dataset.manual&&(!e||['id52','level52','crit52','max52'].includes(k)))$('left').value=def?.dur[read().level-1]||0;
       const c=read();
       $('hint').textContent=def?.rows[c.level-1]||'Registre a natureza, o alcance e os requisitos da condição.';
       $('calc').textContent=c.immune?'Imunidade · sem aplicação':`Nível ${label(c.level)} · CD ${c.dc} · ${c.grade>=3?'Vantagem':c.grade<=-3?'Desvantagem':'Ajuste '+c.grade*2} · ${c.left?c.left+' rodada(s)':'Prazo manual'}`;
     }
     $('max').value=4;draw();$('form').oninput=draw;
     $('form').onsubmit=e=>{
       e.preventDefault();const c=read();
       if(!c.name)return alert('Dê um nome à condição.');
       if(c.damage){try{if(Dano50.parse(c.damage).some(([sign,n])=>sign<0||!n))throw Error('Use dano positivo.')}catch(err){return alert(err.message)}}
       if(c.id==='fogo'&&c.level===4&&c.zone==='sistema')return alert('Escolha a região incendiada para propagar as chamas.');
       const t=!c.immune&&val('method')==='roll'?test(c.dc,c.mod,c.grade,random(c.grade)):null;
       const msg=apply(s,c,m.round,t?.result===1);
       if(['sono','choque'].includes(c.id)&&s.list.some(x=>x.id===c.id&&x.level===4))rules.stopFocus();
       record([c.name,t?.text,msg].filter(Boolean).join(' · '))
     };
     document.querySelectorAll('[data-status52]').forEach(b=>b.onclick=()=>{
       const x=s.list[+b.dataset.index];if(!x)return;
       const op=b.dataset.status52,title=who(x);
       if(op==='end'){remove(x);return record(title+' · Encerrado')}
       if(op==='minus'||op==='wake')return record(title+' · '+lower(x,op==='wake'?2:1));
       if(op==='spread'){
         const choices=hp().map(([k])=>k).filter(k=>x.zone==='tronco'?k!=='tronco':k==='tronco');
         if(!choices.length)return alert('Não há região adjacente disponível na ficha.');
         const index=prompt('Escolha uma região adjacente pelo número.\n'+choices.map((k,i)=>(i+1)+' · '+region(k)).join('\n'),'1');
         if(!index||!choices[Number(index)-1])return;
         const c=prepare({...x,zone:choices[Number(index)-1],level:2,crit:false,left:3,spread:null,tried:null});
         const t=test(c.dc,c.mod,c.grade,random(c.grade));x.spread=m.round;
         return record('Propagação · '+region(c.zone)+' · '+t.text+' · '+apply(s,c,m.round,t.result===1))
       }
       if(op==='med'){
         const n=prompt('Modificador total de Medicina com atributo','0');if(n===null||!Number.isFinite(+n))return;
         const t=test(5+5*x.level,+n,0,random(0));if(t.result)remove(x);
         return record(title+' · Medicina · '+t.text+(t.result?' · Estancado':' · Falha'))
       }
       const rec=op==='scene'||op==='recover'||(op==='risk'&&x.id==='choque');
       const t=test(x.dc,x.mod,x.grade,random(x.grade),rec);
       let out=t.result?'Sucesso':'Falha';
       if(op==='stone'){
         x.stone=m.round;
         if(!t.result&&s.raised[x.key]!==m.round){x.level++;x.age=0;s.raised[x.key]=m.round;out='Avançou para '+label(x.level)}
       }else if(rec){
         x.tried=m.round;x.risk=m.round;
         if(t.result)out=lower(x,t.result===2?x.level:1);
         else if(x.id==='choque'&&x.level===4&&++x.fail>=3)out='Três falhas · morte definitiva';
       }else{
         x.risk=m.round;
         if(!t.result)x.fail++;
         else if(x.id==='veneno')x.fail=0;
         if(x.fail>=3)out=({gelo:'Três falhas · morte definitiva',loucura:'Condição permanente',veneno:'Confira a letalidade definida pela fonte'})[x.id]||out
       }
       record(title+' · '+t.text+' · '+out)
     })
   }
   function tick(){
     const msgs=[];
     for(const x of s.list){
       const hp0=parts();
       if(HSMargem.dead(hp0,undead))break;
       x.age++;
       if(x.id==='pedra'&&x.level===4)msgs.push('Estátua · suspenda os efeitos biológicos');
       if(s.list.some(y=>y.id==='pedra'&&y.level===4)&&['sangue','veneno'].includes(x.id)){x.age--;continue}
       if(x.id==='furia'&&x.level===4){
         const b=m.bars.find(v=>v.k==='estamina');
         if(b){const loss=Math.min(b.a,Math.ceil(b.m/20));b.a-=loss;msgs.push('Fúria · −'+loss+' Estamina')}
       }
       if(x.level===4&&(x.id==='confusao'||(x.id==='loucura'&&m.bars.find(v=>v.k==='sanity')?.a!==0)))msgs.push(x.name+' · 1d6 = '+Dano50.roll('1d6'));
       if(dice(x)){
         const k=x.zone==='sistema'?'tronco':x.zone,b=m.bars.find(v=>v.k===k);
         if(b&&hp0[k]){
           const old=b.a;HSMargem.change(hp0,k,-Dano50.roll(dice(x)),undead);applyParts(hp0);rules.damage(b,old);
           msgs.push(x.name+' · '+b.name+' −'+(old-b.a)+' HP')
         }else msgs.push(x.name+' · região indisponível')
       }
       if(x.left>0&&--x.left===0){msgs.push('Fim de '+x.name);x.done=true}
     }
     s.list=s.list.filter(x=>!x.done);s.raised={};s.last=msgs.join(' · ');
     return msgs
   }
   function wake(){
     for(const x of s.list)if(x.id==='sono'&&x.level===4){
       lower(x,2);x.left=4;s.last='Dano direto · despertou com Sonolência II'
     }
   }
   return {bind,panel,tick,wake}
 }
 return {test,grade,apply,prepare,create}
})();
