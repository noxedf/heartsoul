function updateAbilityPool() {
  const el=document.getElementById('abilityPool');
  const total=Math.floor(charLevel()/2);
  if(el) el.textContent='Pontos de habilidade disponíveis • '+(total-HSProgress.spent(state))+' de '+total+' ganhos por nível';
}
function updateXpHint(){
  const n=charLevel(), next=HSProgress.marks.find(m=>m>n);
  const info=document.getElementById('xpNeededInfo');
  info.textContent=n===100?'Nível máximo atingido. O saldo de XP fica registrado.':
    'Faltam '+Math.max(0,HSProgress.need(n)-state.xp)+' de '+HSProgress.need(n)+' XP. O excedente passa para o próximo nível.';
  document.getElementById('stage47').textContent=HSProgress.stage(n)+' · Nível '+n+(next?' · Próxima classe no nível '+next:' · Classe final');
  document.getElementById('gains47').textContent='Ganhos acumulados por nível • '+(2*(n-1))+' de atributo · '+Math.floor(n/2)+' de habilidade · '+Math.floor(n/5)+' de perícia · '+HSProgress.inspiration(n)+' de inspiração';
  updateAbilityPool();
  if(window.previewReward) window.previewReward();
}
function applyXpLevelUp(){
  HSProgress.advance(state);
  for(const [id,key] of [['fLevel','level'],['fXP','xp'],['fInspiration','inspirationPoints']]) document.getElementById(id).value=state[key];
  updateInspirationDisplay();
  renderAttrs(); updateAttrPoolDisplay(); updateSkillPoolDisplay(); renderSkills(); renderResources(); updateXpHint();
}
function initXPUI(){
  const by=id=>document.getElementById(id);
  by('fXP').addEventListener('change',()=>{
    state.xp=Math.max(0,parseInt(by('fXP').value)||0);
    applyXpLevelUp();
  });
  const p=HSProgress, type=by('xpType47'), kind=by('xpKind47'), target=by('xpEnemy47'), amount=by('xpAmount47');
  const groups=[p.threats,p.missions,p.arcs,p.deeds];
  let award=0;
  window.previewReward=()=>{
    const i=type.selectedIndex, v=groups[i][kind.value], n=charLevel();
    if(v===undefined)return;
    const manual=i===0&&kind.value==="Entidade",range=Array.isArray(v);
    amount.parentElement.hidden=!range&&!manual;
    if(manual){amount.min=1;amount.removeAttribute('max')}
    target.parentElement.hidden=i!==0||manual;
    if(range){amount.min=v[0];amount.max=v[1];}
    award=manual?Number(amount.value):i===0?p.enemy(n,target.value,kind.value):i===2?Math.floor(p.need(n)*v/100):Number(amount.value);
    const valid=Number.isSafeInteger(award)&&award>0&&(!range||(award>=v[0]&&award<=v[1]))&&(i!==0||manual||(target.value&&target.checkValidity()))&&n<100;
    by('xpAward47').disabled=!valid;
    const result=p.advance({...state,xp:state.xp+award});
    by('xpPreview47').textContent=n===100?'Nível máximo':(range?'Faixa de '+v[0]+' a '+v[1]+' XP · ':'')+(valid?'+'+award+' XP → nível '+result.level+' com '+result.xp+' XP':award===0&&!range?'Sem recompensa':'Confira os valores');
  };
  function pick(){
    const v=groups[type.selectedIndex][kind.value];
    if(Array.isArray(v))amount.value=v[0];else if(v===null)amount.value="";
    window.previewReward();
  }
  function source(){
    kind.replaceChildren(...Object.keys(groups[type.selectedIndex]).map(k=>new Option(k,k)));
    if(!type.selectedIndex){kind.value='Comum';target.value=charLevel();}
    pick();
  }
  type.onchange=source;kind.onchange=pick;
  target.oninput=amount.oninput=window.previewReward;
  by('xpAward47').onclick=()=>{
    window.previewReward();
    if(by('xpAward47').disabled)return;
    state.xp+=award;applyXpLevelUp();
  };
  by('calc47').addEventListener('toggle',()=>{if(by('calc47').open){target.value=charLevel();window.previewReward();}});
  source();updateXpHint();
}
