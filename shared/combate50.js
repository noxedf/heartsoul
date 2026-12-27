// A sessão calcula dano de saída. Somente efeitos recebidos alteram o HP local.
window.Combate50=function(f,m,skills,parts,applyParts,rules,log,store){
 const D=Dano50,T=Tabelas50,esc=HS49.escape,$=id=>document.getElementById(id);
 const undead=f.raceId==='raca-undead';
 const regions=()=>m.bars.filter(b=>parts()[b.k]);
 const s=m.damage50??={dots:[],weapon:'1d8',mod:f.controlMods49?.forca??Math.floor(((+f.attributes?.forca||1)+(+f.attrManualBonus?.forca||0))/5),mode:'single',base:'1d8',bonus:'',name:'Arma',hits:1};
 const weapons=(Array.isArray(f.inventoryItems)?f.inventoryItems:[]).filter(it=>it?.weaponDice50&&!it.consumable&&!it.armor&&!it.backpack&&(it.qty??1)>0);
 const sources=[['Arma','',true],...T.body.map(([name,d])=>[name,d,false]),...skills.filter(v=>v.damage50).map(v=>[v.name,v.damage50.dice,v.damage50.weapon,v.damage50.mode])];
 const safe=fn=>e=>{e.preventDefault();try{fn(e)}catch(err){HSMenu84.notice(err.message)}};
 function panel(){
  const hp=regions();
  return `<div class="box14 stack14" id="damage50"><h2>Rolagem de dano</h2>
  <form id="out50" class="stack14">
  <label>Golpe ou habilidade<select id="source50">${D.opts(sources.map(([name],i)=>[i,name]))}</select></label>
  ${weapons.length?`<label>Arma do inventário<select id="inv50"><option value="">Dados manuais</option>${D.opts(weapons.map((it,i)=>[i,it.name+' · '+it.weaponDice50]))}</select></label>`:''}
  <div class="row14"><label>Dados da arma<input size="9" id="weapon50" maxlength="100" value="${esc(s.weapon)}"></label>
  <label>Mod. do atributo<input id="mod50" type="number" style="width:80px" required value="${esc(s.mod)}"></label></div>
  <small>O modificador começa em Força. Ajuste para o atributo do ataque.</small>
  <output id="magic551"></output><label id="huntBox551" hidden><input id="hunt551" type="checkbox"> Alvo da categoria de Caçador</label>
  <label>Dano por acerto, incluindo arma se aplicável<input id="base50" required maxlength="100" value="${esc(s.base)}"></label>
  <label>Bônus adicionais<input id="bonus50" maxlength="100" value="${esc(s.bonus)}" placeholder="Ex. 1d12 + 1d6 + 2"></label>
  <small>Inclua apenas o maior bônus de cada origem para o mesmo benefício. Some os de origens distintas.</small>
  <label>Execução<select id="mode50">${D.opts(Object.entries(D.modes))}</select></label>
  <label id="hitLabel50">Acertos confirmados<input type="number" min="1" max="999" required id="hits50" value="${esc(s.hits)}"></label>
  <label id="critLabel50">Críticos entre os acertos<input id="crits50" placeholder="Ex. 1, 3" maxlength="4000"></label>
  <label id="singleLabel50"><input type="checkbox" id="single50"> Crítico integral ×2</label>
  <label>Origem do ataque<select id="origem51"><option value="">Ataque normal</option><option>Contra-ataque</option><option>Ataque de oportunidade</option><option value="erro">Oportunidade por erro crítico · ×2</option><option>Suporte · habilidade preparada</option></select></label>
  <label><input id="random50" type="checkbox"> Sortear região por acerto (1d6)</label>
  <small>Resolva ataque e defesa antes de informar os acertos. A rolagem registra o dano bruto sem descontar HP ou gastar ações e energia novamente.</small>
  <button class="strong14">Rolar dano</button></form>
  ${s.result?'<p role="status">'+esc(s.result)+'</p>':''}</div>
  ${hp.length?`<div class="box14 stack14" id="ongoing50"><h2>Dano contínuo avulso</h2>
  <p>Use Efeitos de status para condições com níveis. Avançar a rodada aplica cada efeito no início do seu turno. A primeira aplicação ocorre no próximo avanço.</p>
  ${s.dots.map((x,i)=>`<div class="split14"><span>${esc(x.name)} · ${esc(hp.find(b=>b.k===x.region)?.name)} · ${T.dot[x.rank][0]} · ${esc(x.dice)} · ${x.left===null?'até tratamento':x.left+' restante(s)'}</span><button data-stop50="${i}">Encerrar</button></div>`).join('')}
  <form class="stack14" id="dot50">
  <label>Efeito e origem<input id="name50" maxlength="80" required placeholder="Ex. Sangramento da lâmina"></label>
  <label>Tipo<select id="kind50"><option>Localizado</option><option value="system">Sistêmico</option></select></label>
  <label>Região<select id="region50">${D.opts(hp.map(b=>[b.k,b.name]))}</select></label>
  <label>Intensidade<select id="rank50">${D.opts(T.dot.map(([k,d,t],i)=>[i,k+' · '+d+' · '+t+' rodadas']))}</select></label>
  <div class="row14"><label>Dano<input id="dice50" size="9" maxlength="100" required value="1"></label>
  <label>Rodadas<input type="number" min="1" max="999" style="width:84px" id="turns50" required value="2"></label></div>
  <label><input type="checkbox" id="treat50"> Até tratamento</label>
  <small>Reutilize o mesmo nome na mesma região para renovar a duração mantendo a maior intensidade. Ajuste os dados para condições com regras próprias.</small>
  <button>Adicionar ou renovar</button></form></div>`:''}`
 }
 function bind(){
  const source=$('source50'),mode=$('mode50'),count=$('hits50');
  source.value=String(sources[s.index]?.[0]===s.name?s.index:Math.max(0,sources.findIndex(a=>a[0]===s.name)));
  mode.value=s.mode;
  function magic(){
    const it=HS55.selected(f,m),a=HS55.offense(it,$('hunt551').checked);
    $('huntBox551').hidden=!HS55.has(it,'Caçador');
    $('magic551').textContent=[a.aim?'Ataque +1':'',a.bonus?'Dano +'+a.bonus:'',a.pen?'Penetração 10%':'',a.anti?'Antiarmadura +25%':'',a.rupture?'Contra DUR +25%':'',HS55.spell(it,'Caçador')?.target,HS55.spell(it,'Canalização Elemental')?.target].filter(Boolean).join(' · ');
    return a
  }
  $('hunt551').onchange=magic;
  function sync(){
    const many=['seq','ind'].includes(mode.value);
    $('hitLabel50').hidden=$('critLabel50').hidden=count.disabled=!many;
    $('singleLabel50').hidden=many;
    $('weapon50').disabled=!sources[source.value][2];
    if($('inv50'))$('inv50').disabled=$('weapon50').disabled;s.noWeapon=$('weapon50').disabled;magic();
  }
  function base(){
    const [name,dice,weapon]=sources[source.value];
    s.index=source.value;s.name=name;s.weapon=$('weapon50').value;
    $('base50').value=s.base=[weapon?s.weapon:'',dice].filter(Boolean).join(' + ');
    sync();store()
  }
  source.onchange=()=>{s.mode=mode.value=sources[source.value][3]||'single';base()};
  if($('inv50')){
    $('inv50').value=s.inv??'';
    $('inv50').onchange=e=>{
      s.inv=e.target.value;$('hunt551').checked=false;
      if(s.inv!=='')$('weapon50').value=weapons[s.inv].weaponDice50;
      base()
    }
  }
  $('weapon50').oninput=()=>{if($('inv50'))$('inv50').value=s.inv='';base()};
  mode.onchange=()=>{s.mode=mode.value;sync();store()};
  for(const k of ['base','bonus','mod','hits'])$(k+'50').oninput=e=>{s[k]=e.target.value;store()};
  sync();
  $('out50').onsubmit=safe(()=>{
    if(rules.kit?.attack().blocked)throw Error('O peso impede o esforço físico. Se a ação for mental, selecione Sem esforço físico.');
    if(s.inv!==''&&s.inv!=null&&sources[source.value][2]&&m.kit55?.all.some(x=>x.kind==='weapon'&&x.i===f.inventoryItems.indexOf(weapons[s.inv])&&x.cur===0))throw Error('Esta arma quebrou. Escolha outra arma.');
    if(!rules.canAttack())return;
    if(HSMargem.dead(parts(),undead))throw Error('Morte definitiva. Não é possível realizar ataques.');
    const n=count.disabled?1:Number(count.value);
    const crits=count.disabled?($('single50').checked?[1]:[]):$('crits50').value.trim().split(/[,;\s]+/).filter(Boolean).map(Number);
    if(crits.some(x=>!Number.isInteger(x)||x<1||x>n))throw Error('Indique a posição de cada crítico entre os acertos informados.');
    if(!Number.isSafeInteger(Number(s.mod)))throw Error('Confira o modificador.');
    const origem=$('origem51'),dobrar=origem.value==='erro';
    const result=[],a=magic(),augmented={...s,bonus:[s.bonus,a.bonus].filter(Boolean).join(' + ')};
    if(a.pen||a.anti||a.rupture)result.push([a.pen?'Penetração 10%':'',a.anti?'Antiarmadura +25%':'',a.rupture?'DUR +25%':''].filter(Boolean).join(' · '));
    for(let i=0;i<n;i++){
      const crit=crits.includes(i+1),x=D.hit(augmented,i,crit);
      const part=$('random50').checked?' · '+['Cabeça','Tronco','Braço esquerdo','Braço direito','Perna esquerda','Perna direita'][Math.floor(Math.random()*6)]:'';
      result.push(`${i+1}º${part} · ${x.basic} ${x.extra>=0?'+':'−'} ${Math.abs(x.extra)}${crit?' (total ×2)':''}${dobrar?' (oportunidade ×2)':''} = ${x.total*(dobrar?2:1)}`)
    }
    s.result=(origem.value?origem.selectedOptions[0].textContent+' · ':'')+s.name+' · '+D.modes[s.mode]+' · '+result.join(' / ');
    rules.attack();log(s.result)
  });
  if(!$('dot50'))return;
  $('kind50').onchange=e=>{if(e.target.value==='system'&&parts().tronco)$('region50').value='tronco'};
  $('rank50').onchange=e=>{const [,d,t]=T.dot[e.target.value];$('dice50').value=d;$('turns50').value=t};
  $('treat50').onchange=e=>$('turns50').disabled=e.target.checked;
  $('dot50').onsubmit=safe(()=>{
    const name=$('name50').value.trim().replace(/\s+/g,' '),region=$('region50').value,rank=+$('rank50').value,dice=$('dice50').value.trim();
    if(!name||D.parse(dice).some(([v,n])=>v<0||!n))throw Error('Informe uma origem e um dano positivo.');
    const key=name.toLocaleLowerCase('pt-BR');
    const left=$('treat50').checked?null:+$('turns50').value;
    const old=s.dots.find(x=>x.key===key&&x.region===region);
    if(old){old.left=old.left===null||left===null?null:Math.max(old.left,left);if(rank>old.rank)Object.assign(old,{rank,dice})}
    else s.dots.push({name,key,region,rank,dice,left});
    log((old?'Renovado · ':'Aplicação no próximo turno · ')+name)
  });
  document.querySelectorAll('[data-stop50]').forEach(b=>b.onclick=()=>log('Tratamento ou fim · '+s.dots.splice(+b.dataset.stop50,1)[0].name))
 }
 function tick(){
  const messages=[];
  for(const x of s.dots){
    const hp=parts(),b=m.bars.find(v=>v.k===x.region);
    if(HSMargem.dead(hp,undead))break;
    if(!b)continue;
    const before=b.a,amount=D.roll(x.dice);
    HSMargem.change(hp,x.region,-amount,undead);
    applyParts(hp);rules.damage(b,before);
    if(x.left!==null)x.left--;
    messages.push(x.name+' · '+b.name+' −'+(before-b.a)+' HP'+(x.left===0?' (fim)':''))
  }
  s.dots=s.dots.filter(x=>x.left!==0);
  return messages
 }
 return {panel,bind,tick}
};
