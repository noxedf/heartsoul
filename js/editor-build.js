function renderAttrs() {
const grid = document.getElementById('attrGrid');
const bonuses = traitAttrBonuses();
grid.innerHTML = ATTR_KEYS.map(([k, label]) => {
const v = state.attributes[k];
const traitBonus = bonuses[k] || 0;
const manual = (state.attrManualBonus && state.attrManualBonus[k]) || 0;
const total = Math.min(150,v + traitBonus + manual);
const bonusLine = (traitBonus || manual)
? `<div class="attr-bonus">${traitBonus>=0?'+':''}${traitBonus} bônus${manual ? ` ${manual >= 0 ? '+' + manual : manual} ajuste` : ''} = <b style="color:var(--gold);">${total}</b></div>`
: '';
return `
<div class="attr-box attr-${k}">
<div class="attr-name">${label}</div>
<div class="attr-controls">
<button type="button" data-attr="${k}" data-dir="-1">−</button>
<div class="val">${v}</div>
<button type="button" data-attr="${k}" data-dir="1">+</button>
</div>
${bonusLine}
<div class="attr-mod">mod. ${attrMod(total) >= 0 ? '+' : ''}${attrMod(total)}</div>
<div class="attr-manual">
<label>Ajuste manual</label>
<input type="number" data-attr-manual="${k}" value="${manual}">
</div>
</div>`;
}).join('');
grid.querySelectorAll('button[data-attr]').forEach(btn => {
btn.addEventListener('click', () => {
const k = btn.dataset.attr;
const dir = parseInt(btn.dataset.dir);
const current = state.attributes[k];
const spent = attrPoolSpent();
if (dir === 1) {
if (!isDeadlyCardsActive() && current >= HSProgress.cap(charLevel())) return;
if (spent >= attrPoolMax()) return;
state.attributes[k]++;
} else {
if (current <= 1) return;
state.attributes[k]--;
}
renderAttrs();
updateAttrPoolDisplay();
renderResources();
});
});
grid.querySelectorAll('[data-attr-manual]').forEach(inp => {
inp.addEventListener('change', () => {
if (!state.attrManualBonus) state.attrManualBonus = {};
state.attrManualBonus[inp.dataset.attrManual] = parseInt(inp.value) || 0;
renderAttrs();
renderResources();
});
});
}
function updateAttrPoolDisplay() {
const remaining = attrPoolMax() - attrPoolSpent();
const el = document.getElementById('attrPoolCount');
el.textContent = remaining;
el.classList.toggle('over', remaining < 0);
const info = document.getElementById('attrLimitInfo');
if (info) {
info.textContent = 'Nível '+charLevel()+' · '+attrPoolMax()+' pontos para distribuição'+(isDeadlyCardsActive()?'':' · Teto natural '+HSProgress.cap(charLevel())+' por atributo · Máximo com bônus 150');
}
}
function grantFreeSkill(name, sourceFlag) {
const existing = state.skills.find(s => HSProgress.skillKey(s.name) === HSProgress.skillKey(name));
if (existing) {
if(sourceFlag==='fromBackground'&&!existing[sourceFlag]){
 existing.points=Math.min(skillCapPerSkill(),existing.points+1);
}
existing[sourceFlag] = true;
const floor = skillFreePoints(existing);
existing.points = Math.max(existing.points,Math.min(skillCapPerSkill(),floor));
} else {
state.skills.push({ name, points: 1, [sourceFlag]: true });
}
}
function revokeFreeSkill(name, sourceFlag) {
const idx = state.skills.findIndex(s => s[sourceFlag] && HSProgress.skillKey(s.name) === HSProgress.skillKey(name));
if (idx === -1) return;
const s = state.skills[idx];
s[sourceFlag] = false;
// Só a contribuição retirada deixa de valer. Preserve os pontos comprados e treinados.
s.points = Math.max(Math.min(skillFreePoints(s),skillCapPerSkill()), s.points - 1);
if (s.points<=0) state.skills.splice(idx,1);
}
function addBackgroundSkillToList(name) { grantFreeSkill(name, 'fromBackground'); }
function removeBackgroundSkillFromList(name) { revokeFreeSkill(name, 'fromBackground'); }
function clearAllBackgroundSkillsFromList() {
state.skills.filter(s => s.fromBackground).map(s => s.name).forEach(removeBackgroundSkillFromList);
}
function addTraitSkillToList(name) { grantFreeSkill(name, 'fromTrait'); }
function removeTraitSkillFromList(name) { revokeFreeSkill(name, 'fromTrait'); }
function clearAllTraitSkillsFromList() {
state.skills.filter(s => s.fromTrait).map(s => s.name).forEach(removeTraitSkillFromList);
}
function renderBackgroundSkillsBox() {
const box = document.getElementById('bgSkillsBox');
if (!box) return;
if (!state.backgroundId || state.backgroundSkills.length === 0) {
box.innerHTML = '';
return;
}
box.innerHTML = `
<div class="sheet-section-title">Perícias Extras (Antecedente)</div>
<div class="extra-skills-row">
${state.backgroundSkills.map(name => `<span class="extra-skill-chip">${escapeHtml(name)}</span>`).join('')}
</div>
<p class="hint" style="margin:-8px 0 18px;">Elas também são perícias e já entram com 1 ponto grátis (2, se a mesma perícia também vier de um Traço) — distribua pontos extras nelas na lista abaixo (marcadas como "Antecedente"), respeitando sempre o teto por perícia.</p>`;
}
function renderGnome78(){
 const box=document.getElementById('gnome78');
 if(!box)return;
 box.hidden=state.raceId!=='raca-gnomo';
 if(box.hidden){box.replaceChildren();return}
 const chosen=state.skills.find(s=>s.fromGnome78);
 box.innerHTML=chosen?
  `<p class="hint">Aprendiz Acelerado · +1 em ${escapeHtml(chosen.name)} dentro do teto.</p><button type="button" class="btn secondary">Remover ponto racial</button>`:
  `<p class="hint">Aprendiz Acelerado · Escolha uma perícia profissional ou de conhecimento, nova ou existente. O ponto racial respeita o teto e fica fora do saldo comum.</p><div class="field-row"><input id="gnomeSkill78" aria-label="Perícia profissional ou de conhecimento" placeholder="Ex.: Forjamento"><button type="button" class="btn secondary">Aplicar +1 racial</button></div>`;
 const btn=box.querySelector('button'), field=box.querySelector('input');
 if(field){
  field.oninput=()=>field.setCustomValidity('');
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();btn.click()}};
 }
 btn.onclick=()=>{
  if(chosen)revokeFreeSkill(chosen.name,'fromGnome78');
  else{
   const name=field.value.trim(),sk=state.skills.find(s=>HSProgress.skillKey(name)===HSProgress.skillKey(s.name));
   if(!name||sk?.points>=skillCapPerSkill()){
    field.setCustomValidity(name?'Perícia no teto. Escolha outra ou retire um ponto comprado.':'Informe o nome da perícia.');
    field.checkValidity();return;
   }
   if(sk){sk.fromGnome78=true;sk.points=Number(sk.points)+1}
   else grantFreeSkill(name,'fromGnome78');
  }
  renderSkills();updateSkillPoolDisplay();
 };
}
function renderSkills() {
renderGnome78();
renderBackgroundSkillsBox();
const list = document.getElementById('skillsList');
const cap=skillCapPerSkill(), available=skillPoolMax()-skillPoolSpent();
const add=document.getElementById('addSkillBtn');
add.disabled=available<=0;
add.title=available<=0?'Sem pontos livres. Redistribua os pontos ou use Jornada → Treino.':'Usa 1 ponto de perícia';
if (state.skills.length === 0) {
list.innerHTML = `<p class="hint" style="margin:0 0 10px;">Nenhuma perícia adicionada ainda.</p>`;
} else {
list.innerHTML = state.skills.map((s, i) => `
<div class="skill-row">
<span>${escapeHtml(s.name)} ${s.fromGnome78?" · Gnomo +1":""} ${s.trained59?' · treino +'+s.trained59:''} ${s.fromBackground ? '<span class="tag benign" style="margin-left:6px;">Antecedente</span>' : ''}${s.fromTrait ? '<span class="tag benign" style="margin-left:6px;">Traço</span>' : ''}</span>
<div class="skill-pts">
<button type="button" data-i="${i}" data-dir="-1" aria-label="Reduzir ${escapeHtml(s.name)}" ${s.points<=Math.min(cap,skillFreePoints(s))?'disabled':''}>−</button>
<span class="val">${s.points}</span>
<button type="button" data-i="${i}" data-dir="1" aria-label="Aumentar ${escapeHtml(s.name)}" ${s.points>=cap||available<=0?'disabled':''}>+</button>
${(s.fromBackground || s.fromTrait || s.fromGnome78) ? '' : `<button type="button" class="skill-remove" data-remove="${i}"><i class="uic uic-close" aria-hidden="true"></i></button>`}
</div>
</div>`).join('');
}
list.querySelectorAll('button[data-i]').forEach(btn => {
btn.addEventListener('click', () => {
const i = parseInt(btn.dataset.i);
const dir = parseInt(btn.dataset.dir);
const s = state.skills[i];
if (dir === 1) {
if (s.points >= skillCapPerSkill()) return;
if (skillPoolSpent() >= skillPoolMax()) return;
s.points++;
} else {
if (s.points > Math.min(skillCapPerSkill(),skillFreePoints(s))) s.points--;
}
renderSkills(); updateSkillPoolDisplay();
});
});
list.querySelectorAll('[data-remove]').forEach(btn => {
btn.addEventListener('click', async () => {
const i=Number(btn.dataset.remove);
if(state.skills[i].trained59&&!await HSMenu84.ask('Excluir a perícia e perder o bônus obtido por treino?'))return;
state.skills.splice(i,1);
renderSkills(); updateSkillPoolDisplay();
});
});
}
function updateSkillPoolDisplay() {
const remaining = skillPoolMax() - skillPoolSpent();
const el = document.getElementById('skillPoolCount');
el.textContent = remaining;
el.classList.toggle('over', remaining < 0);
const info = document.getElementById('skillLimitInfo');
if (info) info.textContent = `Nível ${charLevel()} · ${skillPoolSpent()} de ${skillPoolMax()} pontos usados · Teto +${skillCapPerSkill()} por perícia. Traço, antecedente e treino contam para o teto sem consumir pontos.`+(remaining<=0?' Para aprender outra, redistribua pontos ou use Jornada → Treino.':'');
}
document.getElementById('addSkillBtn').addEventListener('click', () => {
const input = document.getElementById('newSkillName');
const name = input.value.trim();
input.setCustomValidity('');
if (!name) return;
if (state.skills.some(s => HSProgress.skillKey(s.name) === HSProgress.skillKey(name))) {
input.setCustomValidity('Essa perícia já está na lista. Use o botão + para aumentá-la.');input.checkValidity();input.oninput=()=>input.setCustomValidity('');return;
}
if(skillPoolSpent()>=skillPoolMax())return;
state.skills.push({ name, points: 1 });
input.value = '';
renderSkills(); updateSkillPoolDisplay();
});
document.getElementById('newSkillName').addEventListener('keydown', (e) => {
if (e.key === 'Enter') { e.preventDefault(); document.getElementById('addSkillBtn').click(); }
});
function truncateWords(str, max) {
if (!str) return '';
if (str.length <= max) return str;
const cut = str.slice(0, max);
return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}
function renderRaceGrid() {
const grid = document.getElementById('raceGrid');
grid.innerHTML = DATA.races.map(r => `
<div role="button" tabindex="0" aria-pressed="${state.raceId === r.id}" class="race-card ${state.raceId === r.id ? 'selected' : ''}" data-race="${r.id}" title="${escapeHtml(truncateWords((r.flavor && r.flavor[0]) || '', 140))}">
${window.HSRaceArt ? HSRaceArt.thumbnail(r.id) : ''}
${HSIcons.race(r.id,'lg')}
<div class="rname">${escapeHtml(r.name)}</div>
</div>`).join('');
grid.querySelectorAll('.race-card').forEach(card => {
card.addEventListener('keydown', event => { if(event.key === 'Enter' || event.key === ' ') { event.preventDefault(); card.click(); } });
card.addEventListener('click', () => {
if(state.raceId===card.dataset.race)return;
state.raceId = card.dataset.race;
if(state.raceId!=='raca-gnomo')state.skills.filter(s=>s.fromGnome78).forEach(s=>revokeFreeSkill(s.name,'fromGnome78'));
renderSkills();updateSkillPoolDisplay();
state.raceOptionalChosen = [];
state.raceTraitsBought = [];
state.raceVariantChosen = null;
renderRaceGrid();
renderRaceDetail();
renderAttrs();
updateTraitPoolDisplay();
renderResources();
});
});
}
function renderRaceDetail() {
const box = document.getElementById('raceDetail');
if (!state.raceId) { box.innerHTML = ''; return; }
const race = DATA.races.find(r => r.id === state.raceId);
const buyableIdx = race.optionalTraits.map((_, i) => i).filter(i => !state.raceOptionalChosen.includes(i));
box.innerHTML = `
<div class="race-detail">
${race.flavor && race.flavor.length ? `<div class="race-flavor"><div class="sheet-section-title" style="margin-top:0;">Descrição</div>${race.flavor.map(p => `<p>${escapeHtml(p)}</p>`).join('')}</div>` : ''}
${(() => {
const fixedRaw = (state.raceId === state.loadedRaceId && state.raceFixedTraitOverride) ? state.raceFixedTraitOverride : race.fixedTrait;
const { name: fixedName, desc: fixedBody } = raceTraitNameDesc(fixedRaw);
return `
<div class="sheet-section-title" style="margin-top:0;">Traço Fixo <span style="color:var(--seal-bright);">(obrigatório)</span></div>
<div class="fixed-trait">
<div class="trait-rich-name has-ic">${HSIcons.fixed(state.raceId,'sm')}<span>${escapeHtml(fixedName)}</span></div>
${formatTraitBody(fixedBody)}
</div>`;
})()}
${race.variantChoice ? `
<div class="sheet-section-title">${escapeHtml(race.variantChoice.label)} <span style="color:var(--seal-bright);">(obrigatório)</span></div>
${race.variantChoice.hint ? `<p class="hint" style="margin:-4px 0 10px;">${escapeHtml(race.variantChoice.hint)}</p>` : ''}
${race.variantChoice.options.map((v, i) => {
const selected = state.raceVariantChosen === i;
return `
<div class="trait-pick ${selected ? 'selected' : ''}" data-variant="${i}">
<div class="thead">
<span class="tname">${HSIcons.racialTrait(state.raceId, v.name, v.desc, 'xs')} ${escapeHtml(v.name)}</span>
</div>
<div class="tdesc">${escapeHtml(v.desc)}</div>
</div>`;
}).join('')}
<p class="hint" id="raceVariantWarning" style="margin-top:10px;"></p>
` : ''}
<div class="sheet-section-title">Escolha 2 traços opcionais (gratuitos)</div>
${race.optionalTraits.map((t, i) => {
const { name, desc } = raceTraitNameDesc(t);
const selected = state.raceOptionalChosen.includes(i);
return `
<div class="trait-pick ${selected ? 'selected' : ''}" data-opt="${i}">
<div class="thead">
<span class="tname">${HSIcons.racialTrait(state.raceId, name, desc, 'xs')} ${escapeHtml(name)}</span>
<span class="tcost">Grátis</span>
</div>
${desc ? `<div class="tdesc">${formatTraitBody(desc)}</div>` : ''}
</div>`;
}).join('')}
<p class="hint" id="raceOptWarning" style="margin-top:10px;"></p>
${buyableIdx.length ? `
<div class="sheet-section-title">Traços extras da raça (comprados com Pontos de Traço)</div>
<p class="hint" style="margin:-4px 0 10px;">Além dos 2 traços opcionais gratuitos, você pode comprar os demais traços da sua própria raça gastando Pontos de Traço (custo ${RACE_TRAIT_BUY_COST} cada, junto com os traços da etapa 7).</p>
${buyableIdx.map(i => {
const { name, desc } = raceTraitNameDesc(race.optionalTraits[i]);
const selected = (state.raceTraitsBought || []).includes(i);
return `
<div class="trait-pick ${selected ? 'selected' : ''}" data-race-buy="${i}">
<div class="thead">
<span class="tname">${HSIcons.racialTrait(state.raceId, name, desc, 'xs')} ${escapeHtml(name)}</span>
<span class="tcost">Custo ${RACE_TRAIT_BUY_COST} Pts. Traço</span>
</div>
${desc ? `<div class="tdesc">${formatTraitBody(desc)}</div>` : ''}
</div>`;
}).join('')}
<p class="hint" id="raceTraitWarning" style="margin-top:6px;"></p>
` : ''}
</div>`;
box.querySelectorAll('[data-variant]').forEach(el => {
el.addEventListener('click', () => {
const idx = parseInt(el.dataset.variant);
state.raceVariantChosen = (state.raceVariantChosen === idx) ? null : idx;
renderRaceDetail();
renderAttrs();
renderResources();
});
});
box.querySelectorAll('[data-opt]').forEach(el => {
el.addEventListener('click', () => {
const idx = parseInt(el.dataset.opt);
state.raceOptionalTouched = true;
if (state.raceOptionalChosen.includes(idx)) {
state.raceOptionalChosen = state.raceOptionalChosen.filter(x => x !== idx);
} else {
if (state.raceOptionalChosen.length >= 2) {
flashMsg('raceOptWarning', 'Você já escolheu os 2 traços opcionais gratuitos.', true);
return;
}
state.raceOptionalChosen.push(idx);
// Não faz sentido comprar um traço que virou gratuito.
state.raceTraitsBought = (state.raceTraitsBought || []).filter(x => x !== idx);
}
updateRaceOptWarning();
renderRaceDetail();
renderAttrs();
updateTraitPoolDisplay();
renderResources();
});
});
box.querySelectorAll('[data-race-buy]').forEach(el => {
el.addEventListener('click', () => {
const idx = parseInt(el.dataset.raceBuy);
state.raceBoughtTouched = true;
if (!state.raceTraitsBought) state.raceTraitsBought = [];
if (state.raceTraitsBought.includes(idx)) {
state.raceTraitsBought = state.raceTraitsBought.filter(x => x !== idx);
} else {
if (traitPoolSpent() + RACE_TRAIT_BUY_COST > traitPoolMax()) {
flashMsg('raceTraitWarning', 'Pontos de Traço insuficientes para comprar este traço racial.', true);
return;
}
state.raceTraitsBought.push(idx);
}
renderRaceDetail();
updateTraitPoolDisplay();
renderAttrs();
renderResources();
});
});
updateRaceOptWarning();
updateRaceVariantWarning();
}
function updateRaceOptWarning() {
const w = document.getElementById('raceOptWarning');
if (!w) return;
const n = state.raceOptionalChosen.length;
w.textContent = n === 2 ? '2 traços opcionais escolhidos.' : `Faltam ${2 - n} traço(s) opcional(is).`;
w.style.color = n === 2 ? 'var(--benign)' : 'var(--ink-mute)';
}
function updateRaceVariantWarning() {
const w = document.getElementById('raceVariantWarning');
if (!w) return;
const race = DATA.races.find(r => r.id === state.raceId);
if (!race || !race.variantChoice) { w.textContent = ''; return; }
const chosen = state.raceVariantChosen !== null && state.raceVariantChosen !== undefined;
w.textContent = chosen ? 'Variação escolhida.' : 'Escolha uma variação.';
w.style.color = chosen ? 'var(--benign)' : 'var(--seal-bright)';
}
// ================= BACKGROUND =================
const fold85 = s => String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function populateBackgroundOptions(){
 const el=id=>document.getElementById(id), sel=el('fBackground');
 const attr=el('backgroundFilterAttr').value, category=el('category85').value, setting=el('setting85').value;
 const terms=fold85(el('search85').value).split(/\s+/);
 const opts=[new Option('Nenhum antecedente','')];
 let count=0;
 for(const b of DATA.backgrounds){
  const text=fold85([b.name,b.job,...b.skills,...b.knowledge,...b.kit].join(' '));
  const match=(!attr||parseAttrBonusesFromText(b.atributos)[attr])&&(!category||b.category===category)&&
   (!setting||b.setting===setting)&&terms.every(t=>text.includes(t));
  if(match)count++;
  if(match||b.id===state.backgroundId)opts.push(new Option(b.name+(match?'':' (atual)'),b.id));
 }
 sel.replaceChildren(...opts);
 sel.value=state.backgroundId||'';
 el('count85').textContent=count+' de '+DATA.backgrounds.length+' · Os filtros mantêm sua escolha.';
}
// Compare stable snapshots so edits and promotions survive a change of background.
function mark85(record){
 return {...record,origin85:sheetVersion(record)};
}
function keep85({origin85,...record}){
 return !origin85||origin85!==sheetVersion(record);
}
function trade85(name){
 const key=fold85(name);
 return ({ferreiro:'forja',alquimista:'alquimia',herbalista:'herbalismo',carpinteiro:'carpintaria',cozinheiro:'culinária',costureiro:'costura',ourives:'ourivesaria'})[key]||key;
}
function benefits85(bg,change){
 const j=state.journey59??={};
 const jobs=j.records??=[], knowledge=j.knowledge81??=[];
 if(change){
  j.records=jobs.filter(keep85);
  j.knowledge81=knowledge.filter(keep85);
 }
 if(bg&&(change||state.applied85!==bg.id)){
  if(bg.job&&!j.records.some(r=>r.tab===2&&trade85(r.name)===trade85(bg.job))){
   j.records.push(mark85({tab:2,type:'Profissão',name:bg.job,grade:'I',site:'Convencional',summary:'Grau I · Convencional',notes:''}));
  }
  for(const name of bg.knowledge){
   if(!j.knowledge81.some(r=>fold85(r.name)===fold85(name)))j.knowledge81.push(mark85({name,grade:'Inicial',notes:''}));
  }
  state.applied85=bg.id;
 }else if(!bg)state.applied85='';
 if(!change)return;
 Prof81.refresh(false);
}
function startChoices86(b){
 return [
  ['none','Sem recursos','Nenhum item ou moeda do antecedente',0],
  ['cash','Só dinheiro',b.cashLabel86,b.cash86],
  ['kit','Equipamentos',b.kitLabel86,b.kitCash86]
 ];
}
function startingPanel86(b){
 if(editingSheetId)return '<p class="hint">Inventário e saldo preservados. Os recursos iniciais são concedidos apenas na criação.</p>';
 // Drafts created before the choice existed already contain the starter kit.
 if(!state.start86){
  const hasKit=state.inventoryItems?.some(i=>i.origin85);
  state.start86={id:b.id,mode:hasKit?'kit':'none',amount:0,label:hasKit?b.kit.join(', '):'Sem recursos'};
 }
 return `<fieldset class="start86"><legend>Recursos iniciais</legend>
 ${startChoices86(b).map(([mode,title,detail])=>`<label>
 <input type="radio" name="start86" value="${mode}" ${state.start86.mode===mode?'checked':''}>
 <span><strong>${title}</strong><small>${escapeHtml(detail)}</small></span></label>`).join('')}
 <p class="hint" id="startStatus86" role="status">Escolha uma opção. Você pode trocar até salvar a ficha.</p></fieldset>`;
}
function chooseStart86(b,mode){
 if(editingSheetId)return true;
 const prev=state.start86;
 if(prev?.id===b?.id&&prev?.mode===mode)return true;
 const [,title,detail,amount]=b?startChoices86(b).find(row=>row[0]===mode):[null,'','',0];
 const delta=amount-(prev?.amount||0);
 const balance=Panel59.worth(ensureEconomy());
 const status=document.getElementById('startStatus86');
 if(delta&&(!Number.isSafeInteger(balance+delta)||balance+delta<0)){
  if(status)status.textContent='O saldo já foi usado. Reponha as moedas iniciais na carteira para trocar de opção.';
  return false;
 }
 if(delta)Panel59.cash(state,delta);
 // Keep edits in the draft only. A kit that is no longer selected cannot enter the saved inventory.
 const items=state.inventoryItems??=[];
 const stash=state.kits86??={};
 if(prev?.mode==='kit')stash[prev.id]=items.filter(i=>i.origin85);
 const kept=state.inventoryItems=items.filter(i=>!i.origin85);
 if(b&&mode==='kit'){
  const kit=stash[b.id]??b.kit.map(name=>mark85(ensureInventoryItemShape({name,gear55:{enchants:[]}})));
  for(const item of kit)if(!kept.some(i=>fold85(i.name)===fold85(item.name)))kept.push(item);
  delete stash[b.id];
 }
 if(!kept.length)kept.push(ensureInventoryItemShape({}));
 state.start86=b?{id:b.id,mode,amount,label:mode==='none'?title:title+' · '+detail}:null;
 renderEconomy();renderInventoryUI();renderInventoryWeightSummary();
 if(status)status.textContent=mode==='kit'?'Kit aplicado. Confira os pesos no inventário.':'Escolha aplicada. Confira o saldo na carteira.';
 return true;
}
function renderBackgroundSelect(){
 const el=id=>document.getElementById(id),sel=el('fBackground');
 for(const [key,label] of ATTR_KEYS)el('backgroundFilterAttr').add(new Option(label,key));
 for(const key of ['category','setting']){
  for(const val of [...new Set(DATA.backgrounds.map(b=>b[key]))].sort((a,b)=>a.localeCompare(b,'pt-BR')))el(key+'85').add(new Option(val,val));
 }
 for(const id of ['category85','setting85','backgroundFilterAttr'])el(id).onchange=populateBackgroundOptions;
 el('search85').oninput=populateBackgroundOptions;
 el('clear85').onclick=()=>{
  for(const id of ['category85','setting85','search85','backgroundFilterAttr'])el(id).value='';
  populateBackgroundOptions();
 };
 populateBackgroundOptions();
 sel.addEventListener('change',()=>{
  if(sel.value===state.backgroundId)return;
  if(!chooseStart86(DATA.backgrounds.find(b=>b.id===sel.value),'none')){
   sel.value=state.backgroundId||'';return;
  }
  clearAllBackgroundSkillsFromList();
  state.backgroundId=sel.value;
  state.backgroundSkills=[];
  benefits85(DATA.backgrounds.find(b=>b.id===sel.value),true);
  populateBackgroundOptions();
  renderBackgroundDetail();renderSkills();updateSkillPoolDisplay();renderAttrs();renderResources();
 });
}
function renderBackgroundDetail() {
const box=document.getElementById('backgroundDetail');
const bg=DATA.backgrounds.find(b=>b.id===state.backgroundId);
if(!bg){box.innerHTML='';return}
benefits85(bg,false);
const legacy=state.backgroundSkills.filter(n=>!bg.skills.includes(n));
box.innerHTML=`
<div class="race-detail">
<p class="hint">${escapeHtml(bg.estilo)}</p>
<p>${escapeHtml(bg.desc)}</p>
<p><strong>${escapeHtml(bg.atributos)}</strong> ${bg.job?' · '+escapeHtml(bg.job)+' I':''}</p>
<p>Conhecimentos · ${escapeHtml(bg.knowledge.join(' e '))}</p>
${startingPanel86(bg)}
<details><summary style="cursor:pointer">Contatos e história</summary>
<p>Contatos · ${escapeHtml(bg.contacts)}</p>
<p>Gancho opcional · ${escapeHtml(bg.desvantagens)}</p></details>
<div class="sheet-section-title">Escolha até duas perícias · +1 gratuito em cada</div>
${legacy.length?'<p class="hint">Escolhas antigas continuam válidas enquanto marcadas.</p>':''}
<div class="bg-skill-grid">
${[...bg.skills,...legacy].map(name => `
<label class="trait-option bg-skill-option">
<input type="checkbox" data-bgskill="${escapeHtml(name)}" ${state.backgroundSkills.includes(name) ? 'checked' : ''}>
<span>${escapeHtml(name)}</span>
</label>`).join('')}
</div>
<p class="hint" id="bgSkillWarning" style="margin-top:8px;"></p>
</div>`;
box.querySelectorAll('[name=start86]').forEach(input=>input.onchange=()=>{
 if(input.checked&&!chooseStart86(bg,input.value)){
  box.querySelectorAll('[name=start86]').forEach(r=>r.checked=r.value===state.start86.mode);
 }
});
box.querySelectorAll('input[data-bgskill]').forEach(chk => {
chk.addEventListener('change', () => {
const name = chk.dataset.bgskill;
if (chk.checked) {
if(state.skills.some(s=>HSProgress.skillKey(s.name)===HSProgress.skillKey(name)&&s.points>=skillCapPerSkill())){
 chk.checked=false;
 document.getElementById('bgSkillWarning').textContent=name+' já atingiu o limite deste nível. Escolha outra perícia ou redistribua um ponto.';
 return;
}
if (state.backgroundSkills.length >= 2) { chk.checked = false; return; }
state.backgroundSkills.push(name);
addBackgroundSkillToList(name);
} else {
state.backgroundSkills = state.backgroundSkills.filter(n => n !== name);
removeBackgroundSkillFromList(name);
if(!bg.skills.includes(name))renderBackgroundDetail();
}
updateBgSkillWarning();
renderSkills();
updateSkillPoolDisplay();
});
});
updateBgSkillWarning();
}
function updateBgSkillWarning() {
const w = document.getElementById('bgSkillWarning');
if (!w) return;
const n = state.backgroundSkills.length;
document.querySelectorAll('[data-bgskill]').forEach(chk=>chk.disabled=!chk.checked&&n>=2);
w.textContent = n === 2 ? '2 perícias extras escolhidas.' : `Você pode escolher mais ${2 - n} perícia(s) extra(s) (opcional).`;
w.style.color = n === 2 ? 'var(--benign)' : 'var(--ink-mute)';
}
// ================= TRAITS =================
// As categorias de traço funcionam como um acordeão: ficam fechadas por
// padrão (só o título aparece) e abrem ao clicar, mostrando os traços
// daquela categoria pra escolher. Clicar de novo no título fecha a categoria.
// openTraitCats guarda o estado "aberta" fora de qualquer busca/filtro (o
// que o jogador deixou aberto navegando manualmente pelo catálogo inteiro).
let openTraitCats = new Set();
// closedTraitCats guarda categorias que o jogador fechou manualmente
// ENQUANTO havia busca/filtro ativo. Existe separado de openTraitCats porque,
// com filtro ativo, toda categoria com resultado abre automaticamente (ver
// hasActiveFilter mais abaixo) — sem esse segundo set, o clique no título
// pra fechar a categoria era ignorado (a categoria reabria sozinha no
// próximo render, porque o cálculo de isOpen olhava só pra hasActiveFilter
// e nunca pra essa escolha manual). Fica esvaziado sempre que a busca/filtro
// volta a ficar vazia, porque só faz sentido dentro de uma sessão de filtro.
let closedTraitCats = new Set();
// ---- Filtro de traços (custo / atributo concedido / adicional em testes /
// elemento) ----
// O texto do traço é livre (ver parseAttrBonusesFromText mais acima), então
// esses filtros também são leitura de "melhor esforço" sobre o `desc`.
const TRAIT_ELEMENTS = [
['fogo', 'Fogo', /\bfogo\b/i],
['gelo', 'Gelo / Frio', /\bgelo\b|\bgélid[oa]\b|\bcongelamento\b/i],
['raio', 'Raio / Elétrico', /\braio\b|\belétric\w*/i],
// O \b do JS só reconhece [A-Za-z0-9_] como "caractere de palavra" — não
// conhece acento. Um padrão que COMEÇA com letra acentuada (á, é...)
// nunca bate com \b, porque o próprio primeiro caractere do padrão já
// não conta como fronteira de palavra: "ácido"/"água" ficavam sem
// resultado NENHUM no filtro de elemento, sempre (bug pego pelos testes
// em tests/client/trait-parser.test.js — ver "catálogo real" nesse
// arquivo). Por isso usam (?<!...)/(?!...) com \p{L}/\p{N} (Unicode-aware
// de verdade, ao contrário de \b) no lugar de \b. Qualquer elemento novo
// que comece com letra acentuada precisa do mesmo tratamento.
['acido', 'Ácido', /(?<![\p{L}\p{N}_])ácido(?![\p{L}\p{N}_])/iu],
['veneno', 'Veneno', /\bvenenos?\b|\btoxinas?\b/i],
['sombra', 'Sombra / Trevas', /\bsombras?\b|\btrevas?\b/i],
['luz', 'Luz', /\bluz\b/i],
['vento', 'Vento / Ar', /\bvento\b/i],
['agua', 'Água', /(?<![\p{L}\p{N}_])água(?![\p{L}\p{N}_])/iu],
];
function traitGrantedAttrs(desc) {
return Object.keys(parseAttrBonusesFromText(desc || ''));
}
function traitHasTestBonus(desc) {
return /em\s+testes|\+\d+\s+(?:em|para|ao|no|na|nos|nas)\b/i.test(desc || '');
}
function traitElementsFound(desc) {
if (!desc) return [];
return TRAIT_ELEMENTS.filter(([, , re]) => re.test(desc)).map(([key]) => key);
}
// Tira acentos pra busca não exigir digitar "é"/"ç" certinho (ex.: "eletrico"
// encontra "Elétrico", "agua" encontra "Água"). Usado só pra comparação —
// o texto exibido continua com acento normal.
function normalizeSearchText(s) {
return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function getTraitFilters() {
const costEl = document.getElementById('traitFilterCost');
const attrEl = document.getElementById('traitFilterAttr');
const testEl = document.getElementById('traitFilterTest');
const elemEl = document.getElementById('traitFilterElement');
return {
cost: costEl && costEl.value ? parseInt(costEl.value) : null,
attr: attrEl ? attrEl.value : '',
testOnly: testEl ? testEl.value === 'yes' : false,
topic: document.getElementById('topic61')?.value||'',
element: elemEl ? elemEl.value : '',
};
}
function traitMatchesFilters(it, filters) {
if(filters.topic==="v77"?!it.revised77:filters.topic==="v76"?!it.desc.startsWith("Ônus · "):filters.topic==="v75"?!it.revised75:filters.topic==="v71"?!it.revised71:filters.topic && (!it.topic61 || (filters.topic!=='*'&&it.topic61!==filters.topic)))return false;
if (filters.cost !== null && it.cost !== filters.cost) return false;
if (filters.attr && !traitGrantedAttrs(it.desc).includes(filters.attr)) return false;
if (filters.testOnly && !traitHasTestBonus(it.desc)) return false;
if (filters.element && !traitElementsFound(it.desc).includes(filters.element)) return false;
return true;
}
function initTraitFilters() {
const costEl = document.getElementById('traitFilterCost');
const attrEl = document.getElementById('traitFilterAttr');
const elemEl = document.getElementById('traitFilterElement');
if (costEl && costEl.options.length <= 1) {
const costs = new Set();
TRAIT_CATS.forEach(([catKey]) => DATA.traits[catKey].items.forEach(it => costs.add(it.cost)));
Array.from(costs).sort((a, b) => a - b).forEach(c => {
costEl.insertAdjacentHTML('beforeend', `<option value="${c}">${c} ponto${c === 1 ? '' : 's'}</option>`);
});
}
if (attrEl && attrEl.options.length <= 1) {
ATTR_KEYS.forEach(([key, label]) => {
attrEl.insertAdjacentHTML('beforeend', `<option value="${key}">${label}</option>`);
});
}
if (elemEl && elemEl.options.length <= 1) {
TRAIT_ELEMENTS.forEach(([key, label]) => {
elemEl.insertAdjacentHTML('beforeend', `<option value="${key}">${label}</option>`);
});
}
['traitFilterCost', 'traitFilterAttr', 'traitFilterTest', 'traitFilterElement','topic61'].forEach(id => {
const el = document.getElementById(id);
if (el) el.addEventListener('change', () => renderTraitCategories(document.getElementById('traitSearch').value));
});
const clearBtn = document.getElementById('traitFilterClearBtn');
if (clearBtn) {
clearBtn.addEventListener('click', () => {
document.getElementById('traitSearch').value = '';
if (costEl) costEl.value = '';
if (attrEl) attrEl.value = '';
const testEl = document.getElementById('traitFilterTest');
if (testEl) testEl.value = '';
if (elemEl) elemEl.value = ''; const topic=document.getElementById('topic61');if(topic)topic.value='';
renderTraitCategories('');
});
}
// Painel de filtros avançados (custo/atributo/teste/elemento) começa
// escondido — só aparece ao clicar no botão-funil, pra não ocupar espaço
// de tela pra quem só quer usar a busca por texto.
const toggleBtn = document.getElementById('traitFilterToggleBtn');
const filtersBox = document.getElementById('traitFilters');
if (toggleBtn && filtersBox) {
toggleBtn.addEventListener('click', () => {
const willOpen = !filtersBox.classList.contains('open');
filtersBox.classList.toggle('open', willOpen);
toggleBtn.setAttribute('aria-expanded', String(willOpen));
});
}
}
// Reflete no botão-funil (fora do painel, então continua visível mesmo com
// o painel fechado) se há algum filtro estruturado ativo — cost/attr/
// testOnly/element. A busca por texto já aparece no próprio campo, então
// não entra nessa contagem.
function updateTraitFilterToggleUI(filters) {
const btn = document.getElementById('traitFilterToggleBtn');
const badge = document.getElementById('traitFilterBadge');
if (!btn || !badge) return;
const f = filters || getTraitFilters();
const count = (f.cost !== null ? 1 : 0) + (f.attr ? 1 : 0) + (f.testOnly ? 1 : 0) + (f.element ? 1 : 0) + (f.topic ? 1 : 0);
badge.textContent = String(count);
badge.hidden = count === 0;
btn.classList.toggle('has-active', count > 0);
}
function renderTraitCategories(filter) {
const wrap = document.getElementById('traitCategories');
// Busca global: um único campo de texto cruza as 6 categorias (físico,
// mental, especial × benigno/maligno) de uma vez, e bate tanto contra o
// nome do traço quanto contra a descrição/efeito — assim "vontade" ou
// "escuridão" acham qualquer traço que mencione isso, não só quem tem
// isso no nome. Combina com os filtros estruturados (custo/atributo/
// elemento) ao mesmo tempo.
const f = normalizeSearchText(filter);
const filters = getTraitFilters();
const hasActiveFilter = !!(f || filters.cost !== null || filters.attr || filters.testOnly || filters.topic || filters.element);
// Sem filtro/busca ativos, "fechar manualmente durante o filtro" deixa de
// fazer sentido — limpa pra não sobrar estado preso de uma sessão de
// filtro anterior.
if (!hasActiveFilter) closedTraitCats.clear();
updateTraitFilterToggleUI(filters);
let totalMatches = 0;
wrap.innerHTML = TRAIT_CATS.map(([catKey, kind]) => {
const cat = DATA.traits[catKey];
const items = cat.items.filter(it => {
if (f) {
const hay = it.__searchHay || (it.__searchHay = normalizeSearchText(it.name + ' ' + it.desc+' '+(it.topic61||'')+(it.revised71?' revisados v71':'')));
if (!hay.includes(f)) return false;
}
return traitMatchesFilters(it, filters);
});
if (items.length === 0) return '';
totalMatches += items.length;
// Durante uma busca ou filtro ativo, abre automaticamente as categorias
// com resultado — a menos que o jogador já tenha fechado essa categoria
// manualmente dentro desta mesma sessão de filtro (closedTraitCats).
const isOpen = hasActiveFilter
? !closedTraitCats.has(catKey)
: openTraitCats.has(catKey);
return `
<div class="trait-cat">
<button type="button" class="trait-cat-title" data-cat-toggle="${catKey}">
<span class="tc-chevron">${isOpen ? '<i class="uic uic-chev-down" aria-hidden="true"></i>' : '<i class="uic uic-chev-right" aria-hidden="true"></i>'}</span>
${escapeHtml(cat.title)}
<span class="tag ${kind}">${kind === 'malign' ? 'Maligno' : 'Benigno'}</span>
<span class="tc-count">${items.length} traço${items.length === 1 ? '' : 's'}</span>
</button>
<div class="trait-cat-body" ${isOpen ? '' : 'style="display:none;"'}>
${(isOpen?items:[]).map(it => {
const selected = state.extraTraits.some(t => t.cat === catKey && t.name === it.name);
const grantedSkill = parseTraitSkillFromText(it.desc);
return `
<div class="trait-pick ${selected ? 'selected' : ''}" data-cat="${catKey}" data-name="${escapeHtml(it.name)}" data-cost="${it.cost}">
<div class="thead">
<span class="tname">${HSIcons.entry(it.name, it.desc, 'xs')} ${escapeHtml(it.name)}</span>
<span class="tcost">Custo ${it.cost}</span>
</div>
${it.topic61?'<small class="hint">'+escapeHtml(it.topic61)+'</small>':''}
<div class="tdesc">${escapeHtml(it.desc).replace(/^Ônus · (.*?) Bônus · (.*)$/,'<span class="onus76"><b>Ônus</b> · $1</span> <span class="bonus76"><b>Bônus</b> · $2</span>')}</div>
${grantedSkill ? `<div class="hint" style="margin:6px 0 0;"><i class="uic uic-target" aria-hidden="true"></i> Concede a perícia <b>${escapeHtml(grantedSkill)}</b> com 1 ponto grátis.</div>` : ''}
</div>`;
}).join('')}
</div>
</div>`;
}).join('');
const resultCountEl = document.getElementById('traitFilterResultCount');
if (resultCountEl) {
resultCountEl.textContent = hasActiveFilter
? `${totalMatches} traço${totalMatches === 1 ? '' : 's'} encontrado${totalMatches === 1 ? '' : 's'}.`
: '';
}
if (totalMatches === 0 && hasActiveFilter) {
wrap.innerHTML = `<p class="hint" style="margin:0;">Nenhum traço corresponde aos filtros escolhidos.</p>`;
}
wrap.querySelectorAll('[data-cat-toggle]').forEach(btn => {
btn.addEventListener('click', () => {
const key = btn.dataset.catToggle;
if (hasActiveFilter) {
// Com filtro ativo a categoria começa aberta — clicar aqui é o
// jogador fechando-a manualmente (ou reabrindo, se já tinha fechado).
if (closedTraitCats.has(key)) closedTraitCats.delete(key); else closedTraitCats.add(key);
} else {
if (openTraitCats.has(key)) openTraitCats.delete(key); else openTraitCats.add(key);
}
renderTraitCategories(document.getElementById('traitSearch').value);
});
});
wrap.querySelectorAll('.trait-pick').forEach(el => {
el.addEventListener('click', (e) => {
e.stopPropagation();
const cat = el.dataset.cat, name = el.dataset.name, cost = parseInt(el.dataset.cost);
const idx = state.extraTraits.findIndex(t => t.cat === cat && t.name === name);
if (idx >= 0) {
const skillName = parseTraitSkillFromText(state.extraTraits[idx].desc);
if (skillName) removeTraitSkillFromList(skillName);
state.extraTraits.splice(idx, 1);
} else {
if (traitPoolSpent() + cost > traitPoolMax()) {
flashMsg('traitMalignWarning', `Não há pontos suficientes para "${name}" (custo ${cost}).`, true);
return;
}
const catData = DATA.traits[cat].items.find(i => i.name === name);
state.extraTraits.push({ cat, name, cost, desc: catData.desc });
const skillName = parseTraitSkillFromText(catData.desc);
if (skillName) addTraitSkillToList(skillName);
}
renderTraitCategories(document.getElementById('traitSearch').value);
renderChosenTraits();
updateTraitPoolDisplay();
renderAttrs();
renderResources();
renderSkills();
updateSkillPoolDisplay();
});
});
}
function renderChosenTraits() {
const box = document.getElementById('chosenTraitsList');
if (state.extraTraits.length === 0) {
box.innerHTML = `<span class="hint" style="margin:0;">Nenhum traço escolhido ainda.</span>`;
return;
}
box.innerHTML = state.extraTraits.map((t, i) => `
<span class="chosen-chip">${escapeHtml(t.name)} (${t.cost}) ${t.cat.endsWith('_malign') ? '<i class="uic uic-skull" aria-hidden="true"></i>' : ''}
<button type="button" data-remove-trait="${i}"><i class="uic uic-close" aria-hidden="true"></i></button>
</span>`).join('');
box.querySelectorAll('[data-remove-trait]').forEach(btn => {
btn.addEventListener('click', () => {
const i = parseInt(btn.dataset.removeTrait);
const skillName = parseTraitSkillFromText(state.extraTraits[i].desc);
if (skillName) removeTraitSkillFromList(skillName);
state.extraTraits.splice(i, 1);
renderTraitCategories(document.getElementById('traitSearch').value);
renderChosenTraits();
updateTraitPoolDisplay();
renderAttrs();
renderResources();
renderSkills();
updateSkillPoolDisplay();
});
});
}
function updateTraitPoolDisplay() {
const remaining = traitPoolMax() - traitPoolSpent();
const el = document.getElementById('traitPoolCount');
el.textContent = remaining;
el.classList.toggle('over', remaining < 0);
const info = document.getElementById('traitLimitInfo');
if (info) info.textContent = `Limite atual: ${traitPoolMax()} pontos (6 base${state.traitBonusFromInspiration ? ' + ' + state.traitBonusFromInspiration + ' via Inspiração' : ''}).`;
const warnBox = document.getElementById('traitMalignWarning');
if (!hasMalignTrait()) {
warnBox.innerHTML = `<div class="error-msg" style="margin-bottom:14px;">Escolha ao menos 1 Traço Maligno (categorias marcadas "Maligno" abaixo).</div>`;
} else {
warnBox.innerHTML = '';
}
}
// ================= INSPIRAÇÃO =================
function updateInspirationDisplay() {
const el = document.getElementById('inspirationCount');
if (el) el.textContent = state.inspirationPoints || 0;
const btn = document.getElementById('convertInspirationBtn');
if (btn) btn.disabled = (state.inspirationPoints || 0) < INSPIRATION_PER_TRAIT_POINT;
}
function initInspirationUI() {
const input = document.getElementById('fInspiration');
if (input) {
input.value = state.inspirationPoints || 0;
input.addEventListener('input', () => {
state.inspirationPoints = Math.max(0, parseInt(input.value) || 0);
updateInspirationDisplay();
});
}
const btn = document.getElementById('convertInspirationBtn');
if (btn) {
btn.addEventListener('click', () => {
if ((state.inspirationPoints || 0) < INSPIRATION_PER_TRAIT_POINT) return;
state.inspirationPoints -= INSPIRATION_PER_TRAIT_POINT;
state.traitBonusFromInspiration = (state.traitBonusFromInspiration || 0) + 1;
if (input) input.value = state.inspirationPoints;
updateInspirationDisplay();
updateTraitPoolDisplay();
});
}
}
let traitTimer81;
document.getElementById('traitSearch').addEventListener('input', (e) => {
 clearTimeout(traitTimer81);
 traitTimer81=setTimeout(()=>renderTraitCategories(e.target.value),120);
});
