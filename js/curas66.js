// Sessão local de combate. Alterações só chegam à ficha pelo fluxo de confirmação do combate.
window.Cura66=(()=>{
 const types={
  'raca-vampiro':['Vampirismo',2,6,'constituicao','Linhagem Pura'],
  'raca-dampiro':['Vampirismo (Meio-Sangue)',1,6,'constituicao','Sangue Híbrido'],
  'raca-nephilim-angelical':['Toque Curativo',1,8,'vontade'],
  'raca-platae':['Seiva Vital',1,6,'constituicao']
 };
 function profile(f){
  const t=types[f.raceId];if(!Array.isArray(t))return null;
  const [name,count,die,key,bonus]=t;
  const has=n=>[...(f.raceOptionalTraits||[]),...(f.raceTraitsBought||[])].some(x=>typeof x==='string'&&x.startsWith(n+':'));
  if(f.raceId==='raca-platae'&&!has(name))return null;
  const score=f.scores57?.[key]??((+f.attributes?.[key]||1)+(+f.attrManualBonus?.[key]||0));
  const mod=f.controlMods49?.[key]??Math.floor(Math.max(0,Math.min(150,score))/5);
  const extra=bonus&&has(bonus)?2:0;
  return {name,count,die,mod,extra,blood:!!bonus,cost:bonus?0:3,formula:count+'d'+die+' + Mod. de '+(key==='vontade'?'Vontade':'Constituição')+' ('+mod+')'+(extra?' + 2 de '+bonus:'')}
 }
 function create(f,m,parts,apply,rules,log){
  const t=profile(f);if(!t)return null;
  const at=k=>document.getElementById(k+'66'),esc=HS49.escape;
  const sta=()=>m.bars.find(b=>b.k==='estamina');
  const regions=()=>Object.values(parts()).filter(b=>(!b.prosthesis67||b.prosthesis67==="Orgânica")&&b.cur>=0&&b.cur<b.max);
  const reason=()=>{
   const hp=parts();
   if(HSMargem.blocked(hp,false)||['cabeca','tronco'].some(k=>HSMargem.status(hp,k)==='out')||rules.s.asleep||rules.s.collapse)return 'Resolva o estado do personagem antes de usar esta ação.';
   if(m.cure66?.turn===m.round||m.defesa51?.form?.acaoSuporte51)return 'Ação de Suporte já utilizada.';
   if(t.cost&&(sta()?.a??0)<t.cost)return 'Estamina insuficiente.';
   return ''
  };
  function panel(){
   const a=m.cure66,active=a?.turn===m.round&&a.left>0,disabled=reason(),options=regions().map(b=>'<option value="'+esc(b.k)+'">'+esc(b.name)+' · faltam '+(b.max-b.cur)+' HP</option>').join('');
   const head='<section class="box14 stack14"><h2>Cura racial · '+t.name+'</h2><small>'+t.formula+' · Suporte · '+(t.blood?'alimentação vampírica':t.cost+' de Estamina')+'</small>';
   if(active)return head+'<strong>'+a.left+' HP disponíveis nesta rodada</strong><div class="row14"><select aria-label="Região da cura" id="part66">'+options+'</select>'+(t.blood?'<label>HP <input id="amount66" type="number" min="1" max="'+a.left+'" value="'+a.left+'" style="width:5em"></label>':'')+'<button id="heal66" '+(options?'':'disabled')+'>Aplicar cura</button></div><small>'+(t.blood?'Distribua o saldo entre regiões antes de avançar a rodada.':'Escolha uma região. O excedente é descartado.')+'</small></section>';
   return head+(disabled?'<p>'+disabled+'</p>':'<div class="row14">'+(t.blood?'<label><input type="checkbox" id="fed66"> Alimentação confirmada</label>':'<label>Alvo <select id="target66"><option value="self">Meu personagem</option><option value="ally">Aliado'+(f.raceId==='raca-platae'?' adjacente':'')+'</option></select></label>')+'<button id="roll66">Usar suporte e rolar</button></div>'+(t.blood?'':'<small>Para um aliado, aplique o resultado na ficha dele após conferir a região e a estabilização.</small>')+'')+'</section>'
  }
  function bind(){
   if(at('roll'))at('roll').onclick=()=>{
    const msg=reason();if(msg)return HSMenu84.notice(msg);
    if(t.blood&&!at('fed').checked)return HSMenu84.notice('Confirme a alimentação antes de usar a cura.');
    const ally=at('target')?.value==='ally';
    if(!ally&&!regions().length)return HSMenu84.notice('Nenhuma região elegível precisa de cura.');
    const dice=Array.from({length:t.count},()=>1+Math.floor(Math.random()*t.die));
    const total=Math.max(0,dice.reduce((a,v)=>a+v,t.mod+t.extra));
    if(t.cost)sta().a-=t.cost;
    m.defesa51.form.acaoSuporte51=true;
    m.cure66={turn:m.round,left:ally?0:total};
    log(t.name+' · '+t.formula+' · dados '+dice.join(' e ')+' · '+total+' HP'+(ally?' para o aliado. Aplique na ficha dele.':'')+(t.cost?' · −3 Estamina':''))
   };
   if(at('heal'))at('heal').onclick=()=>{
    const a=m.cure66,hp=parts(),k=at('part').value,p=hp[k],n=t.blood?Number(at('amount').value):a.left;
    if(a.turn!==m.round||!p||p.cur<0||!Number.isInteger(n)||n<=0||n>a.left)return HSMenu84.notice('Confira a região e o saldo de cura.');
    const before=p.cur;
    try{HSMargem.change(hp,k,n,false)}catch(e){return HSMenu84.notice(e.message)}
    const gain=p.cur-before;if(gain<=0)return;
    apply(hp);a.left=t.blood&&regions().length?a.left-gain:0;log(t.name+' · '+p.name+' +'+gain+' HP')
   }
  }
  return {panel,bind}
 }
 return {profile,create}
})();
