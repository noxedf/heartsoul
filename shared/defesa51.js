// Um resultado por golpe. O HP só muda na confirmação da defesa.
window.HSDefesa51=(()=>{
 const bloqueios=['corpo','arma','escudo'];
 function resolve({tipo,ataque,defesa,dano,alvo,membro,anula=false,natural=0,alcance=true,empate}){
   const bloqueio=bloqueios.includes(tipo),parry=tipo==='aparar',dif=defesa-ataque;
   if(!bloqueio&&dif===0&&empate==null)return {desempatar:true};
   const venceu=dif>0||(dif===0&&(bloqueio||empate===true));
   let percentual=100,regiao=alvo;
   if(venceu){
     percentual=0;
     if(tipo==='corpo'){regiao=membro;percentual=anula?0:20}
   }else if(dif===-1)percentual=50;
   else if(bloqueio)percentual=Math.min(100,40-10*dif);
   else if(parry)percentual=150;
   const especial=natural===20||(bloqueio?dif>=13:defesa>=2*ataque);
   const revida=venceu&&(parry||especial);
   const contra=revida?(alcance?(parry&&especial?'automático':'teste'):'fora de alcance'):'';
   return {venceu,regiao,percentual,contra,dif,valor:Math.floor(dano*percentual/100)};
 }
 const nomes={corpo:'Bloqueio corporal',arma:'Bloqueio com arma',escudo:'Bloqueio com escudo',esquiva:'Esquiva',aparar:'Aparar'};
 const escudos=['Broquel','Pequeno','Médio','Grande','Torre'];
 function criar(f,m,parts,applyParts,rules,log,store){
   const $=id=>document.getElementById(id+'51'),esc=HS49.escape,opts=Dano50.opts;
   const s=m.defesa51??={form:{}},u=f.raceId==='raca-undead';
   const mod=k=>f.controlMods49?.[k]??Math.floor(Math.min(150,(+f.attributes?.[k]||1)+(+f.attrManualBonus?.[k]||0))/5);
   const nome=k=>m.bars.find(b=>b.k===k)?.name||k;
   const limbs=()=>Object.keys(parts()).filter(k=>/^(braco|perna)/.test(k)&&parts()[k].cur>0);
   const options=keys=>opts(keys.map(k=>[k,nome(k)]));
   const d20=()=>1+Math.floor(Math.random()*20);
   const guard=()=>s.postura===m.round;
   function panel(){
    const hp=Object.keys(parts());
    return `<div class="box14 stack14 d51" id="defesa51">
    <div class="split14"><h2>Defesas e reações</h2><a href="livro-de-regras.html#/mecanicas-combate">Regras</a></div>
    <div class="grid51"><label>Mod. Velocidade<input type="number" id="velocidade51" value="${mod('velocidade')}"></label><label>Mod. Destreza<input type="number" id="destreza51" value="${mod('destreza')}"></label>
    <label>Bônus de iniciativa<input type="number" id="initBonus51" value="${window.Catalog59?.initiative(f)||0}"></label></div>
    <button id="init51">Rolar iniciativa</button>
    ${s.init?'<strong>'+esc(s.init)+'</strong>':''}
    <div class="grid51">${['Principal','Movimento','Suporte'].map(k=>`<label><input type="checkbox" id="acao${k}51"> ${k} usada</label>`).join('')}</div>
    <small>Marque as ações usadas. Movimento é contínuo, salvo habilidade específica. Suporte ofensivo exige preparo prévio.</small>
    <button id="postura51" ${s.usada===m.round?'disabled':''}>${guard()?'Postura ativa · +3':s.usada===m.round?'Postura encerrada':'Assumir postura · +3'}</button>
    <small>Usa a Ação Principal. Dura até seu primeiro contra-ataque ou o início do próximo turno.</small>
    ${hp.length?`<form class="stack14" id="form51">
    <label>Defesa<select id="tipo51">${opts(Object.entries(nomes))}</select></label>
    <div class="grid51"><label>Ataque total<input id="ataque51" type="number" required placeholder="Ex. 25"></label>
    <label>Dano recebido<input id="dano51" type="number" required min="0" max="999999" placeholder="Ex. 60"></label></div>
    ${rules.kit.fields()}<label>Região atacada<select id="alvo51">${options(hp)}</select></label>
    <div id="corpo51" class="stack14">
    <label>Membro usado<select id="membro51">${options(limbs())}</select></label>
    <small>Em caso de sucesso, apenas o membro recebe 20%. Escolha um membro funcional capaz de interceptar o golpe.</small>
    <label><input id="anula51" type="checkbox"> Habilidade anula o dano neste membro</label></div>
    <label id="escudo51">Escudo<select id="bonusEscudo51">${opts(escudos.map((n,i)=>[i+1,n+' +'+(i+1)]))}</select></label>
    <label id="parry51">Aparo<select id="atrib51"><option value="destreza">Técnico · Destreza</option><option value="forca">Força</option></select></label>
    <label id="esquiva51">Condição<select id="piso51"><option value="0">Normal</option><option value="-1">Irregular · −1</option><option value="-2">Escorregadio ou reduzido · −2</option><option value="des">Espaço apertado ou perna incapacitada</option><option value="imovel">Imobilizado</option></select></label>
    <label id="perfBox51"><input type="checkbox" id="perf51"> Ataque perfurante</label>
    <label>Saldo adicional de vantagens (negativo para desvantagens)<input id="saldo51" type="number" value="0"></label><label><input type="checkbox" id="dir51"> Ataque direcionado · vantagem</label>
    <label><input type="checkbox" id="longe51"> Sem meios de atingir o agressor</label>
    <small>Você pode aparar um projétil mesmo sem poder revidar. Resolva acertos inevitáveis diretamente em Recursos. Confirme o valor já ajustado para a armadura, pois a defesa desconta HP diretamente.</small>
    <div class="grid51"><label id="attrBox51"><span id="nomeAttr51"></span><input type="number" id="modDef51" required></label>
    <label>Perícia e ajustes (esquiva já inclui ${window.Catalog59?.dodge(f)||0} de traços)<input id="ajuste51" type="number" value="0" required></label></div>
    <small id="resumo51"></small>
    <label>Resultado natural do d20<input id="dado51" type="number" min="1" max="20" placeholder="Rolar ou digitar o dado escolhido"></label>
    <button type="button" id="rolar51">Rolar defesa</button>
    <label id="desempate51">Desempate<select id="vence51"><option value="">Informe o resultado da Guerra de D100</option><option value="sim">Defensor venceu</option><option value="nao">Atacante venceu</option></select><button type="button" id="war51">Guerra de D100</button></label>
    <output id="prev51" aria-live="polite"></output>
    <button class="strong14" id="aplicar51" disabled>Confirmar defesa</button></form>`:''}
    ${s.ultimo?'<div class="last51" role="status">'+esc(s.ultimo)+'</div>':''}
    ${s.contra?'<div class="row14"><button id="contra51">Contra-atacar</button><button id="passar51">Recusar</button></div>':''}
    </div>`
   }
   function bind(status){
    const num=k=>Number($(k).value)||0,checked=k=>$(k).checked;
    const inputs=[...$('defesa').querySelectorAll('input,select')];
    for(const el of inputs){
      if(["velocidade51","destreza51","modDef51"].includes(el.id))continue;const v=s.form[el.id];if(v===undefined)continue;
      if(el.id.startsWith('pick')&&[...el.options].some(o=>o.value===v&&o.disabled))continue;
      if(el.type==='checkbox')el.checked=v;
      else if(el.tagName!=='SELECT'||[...el.options].some(o=>o.value===v))el.value=v
    }
    function save(){
      for(const el of inputs)s.form[el.id]=el.type==='checkbox'?el.checked:el.value;
      store()
    }
    $('init').onclick=()=>{const d=d20();s.init='Iniciativa · '+d+' no d20 · total '+(d+num('velocidade')+num('initBonus'));save();log(s.init)};
    $('postura').onclick=()=>{
      if($('acaoPrincipal').checked){HSMenu84.notice('A Ação Principal já foi usada.');return}
      if(s.usada===m.round||HSMargem.dead(parts(),u)||rules.s.asleep||rules.s.collapse||rules.s.rested===m.round)return;
      $('acaoPrincipal').checked=true;save();s.usada=s.postura=m.round;log('Postura de Defesa · +3 até o primeiro revide ou próximo turno')
    };
    if(m.status52?.list.some(x=>x.id==='furia'&&x.level>=2)){
      $('postura').disabled=true;
      if($('passar')&&m.status52.list.some(x=>x.id==='furia'&&x.level===4))$('passar').disabled=true
    }
    if($('contra')){
      $('passar').onclick=()=>{s.contra=null;log('Revide recusado')};
      $('contra').onclick=()=>{
        if(!rules.canAttack()||HSMargem.dead(parts(),u))return;
        rules.attack();s.postura=null;const msg=s.contra;s.contra=null;
        log('Contra-ataque · '+msg+' · resolva o golpe em Ataques e habilidades')
      }
    }
    if(!$('form')){ $('defesa').oninput=save;return }
    if(!s.form.alvo51&&parts().tronco)$('alvo').value='tronco';
    const tipo=()=>$('tipo').value;
    function attr(){
      const k=tipo()==='aparar'?$('atrib').value:tipo()==='esquiva'?'velocidade':'constituicao';
      $('nomeAttr').textContent='Mod. '+({velocidade:'Velocidade',destreza:'Destreza',forca:'Força',constituicao:'Constituição'})[k];
      return ['destreza','velocidade'].includes(k)?num(k):mod(k)
    }
    let rollInfo='';
    function preview(){
      const t=tipo(),block=bloqueios.includes(t),ev=t==='esquiva',piso=$('piso').value;
      for(const [id,on] of Object.entries({corpo:t==='corpo',escudo:t==='escudo',parry:t==='aparar',esquiva:ev,perfBox:block}))$(id).hidden=!on;
      const a=rules.kit.defense(t,$('membro').value,$('alvo').value);const shieldBonus=a.fixed??num('bonusEscudo');
      const des=(block&&checked('perf')&&!(t==='escudo'&&shieldBonus>=4))||(ev&&piso==='des');
      const adv=Number(checked('dir'))-Number(des)+num('saldo')-a.disCount;
      const st=m.bars.find(x=>x.k==='estamina');
      const pen=rules.s.last===m.round?0:HS49.fatigue(st?.a,st?.m).physical;
      const bonus=(ev?(window.Catalog59?.dodge(f)||0):0)+num('modDef')+num('ajuste')+(t==='escudo'?shieldBonus:0)+a.penalty+a.bonus+(ev?num('piso'):0)+(guard()?3:0)-pen;
      $('resumo').textContent=(adv>0?'Vantagem':adv<0?'Desvantagem':'Normal')+' · bônus total '+(bonus>=0?'+':'')+bonus+(pen?' · exaustão −'+pen:'')+(guard()?' · postura +3':'')+rollInfo;
      const locked=m.status52?.list.some(x=>x.level===4&&['paralisia','gelo','pedra','choque','sono'].includes(x.id));
      const stop=a.unusable?'Selecione uma peça funcional.':a.blocked?'Imobilizado pela carga.':locked?'Condição impede defesa ativa.':s.contra?'Resolva ou recuse o revide anterior.':HSMargem.dead(parts(),u)||rules.s.asleep||rules.s.collapse?'Defesa indisponível.':ev&&piso==='imovel'?'Imobilização impede esquiva.':t==='corpo'&&!limbs().includes($('membro').value)?'Nenhum membro funcional disponível.':'';
      $('rolar').disabled=!!stop;$('aplicar').disabled=true;$('desempate').hidden=true;
      $('prev').textContent=stop||'Informe o ataque, o dano e o dado da defesa.';
      if(stop||!$('form').checkValidity()||!num('dado'))return {adv};
      const defesa=num('dado')+bonus;
      let x=resolve({tipo:t,ataque:num('ataque'),defesa,dano:num('dano'),alvo:$('alvo').value,membro:$('membro').value,anula:checked('anula'),natural:num('dado'),alcance:!checked('longe'),empate:$('vence').value?$('vence').value==='sim':null});
      $('desempate').hidden=block||defesa!==num('ataque');
      if(x.desempatar){$('prev').textContent='Empate em '+defesa+'. Informe o vencedor.';return {adv}}
      x=rules.kit.resolve(t,x,num('dano'),a,num('dado'));
      const msg=nomes[t]+' · '+defesa+' contra '+num('ataque')+' · '+(x.venceu?'Sucesso':x.dif===-1?'Raspão':'Falha')+' · '+nome(x.regiao)+' −'+x.valor+' HP (defesa · '+x.percentual+'% de '+num('dano')+' antes das peças)'+(x.contra?' · Revide '+x.contra:'');
      const full=msg+rules.kit.desc(x.hit);$('prev').textContent=full;$('aplicar').disabled=false;
      return {x,msg:full,adv}
    }
    if(s.form.membro51!==$('membro').value)$('anula').checked=false;
    const auto=attr();$('modDef').value=auto;
    $('defesa').oninput=e=>{
     if(['tipo51','atrib51','velocidade51','destreza51'].includes(e.target.id))$('modDef').value=attr();
     if(e.target.id==='membro51'||e.target.id==='tipo51')$('anula').checked=false;
     if(e.target.id!=='vence51')$('vence').value='';
     if(e.target.id==='dado51')rollInfo='';
     preview();save()
    };
    $('war').onclick=()=>{const r=HS53.war();$('vence').value=r.win;rollInfo=' · Defesa × Ataque '+r.text;preview();save()};
    $('rolar').onclick=()=>{
      const {adv}=preview();const r=HS53.roll(adv);
      $('dado').value=r.die;
      rollInfo=adv?' · dados '+r.text:'';
      $('vence').value='';preview();save()
    };
    $('form').onsubmit=e=>{
      e.preventDefault();const {x,msg}=preview();if(!x)return;
      const hp=parts(),b=m.bars.find(y=>y.k===x.regiao),before=b.a;
      if(x.valor){HSMargem.change(hp,b.k,-x.valor,u);applyParts(hp);rules.damage(b,before);if(b.a<before)status?.wake()}
      rules.kit.commit(x.hit);s.ultimo=msg;
      if(!HSMargem.dead(hp,u)&&['automático','teste'].includes(x.contra))s.contra=x.contra==='automático'?'acerto automático':'teste de acerto'+(tipo()==='aparar'&&checked('dir')?' com +2':'');
      for(const id of ['dado','ataque','dano','vence'])$(id).value='';
      document.getElementById('pen55').value=document.getElementById('anti55').value=0;
      document.getElementById('element55').value='';
      for(const id of ['impact55','rupture55'])document.getElementById(id).checked=false;
      $('anula').checked=false;save();log(msg)
    };
    preview()
   }
   return {panel,bind,next(){s.contra=null;s.postura=null;s.usada=null;s.ultimo='';for(const k of ['dado51','ataque51','dano51','vence51','anula51','acaoPrincipal51','acaoMovimento51','acaoSuporte51'])delete s.form[k]}}
 }
 return {criar,resolve}
})();
