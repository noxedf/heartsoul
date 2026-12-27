function migrateAbilityCost(a) {
if (!a.cost) {
if (a.costAmount && a.costType) a.cost = `${a.costAmount} ${a.costType}`;
else if (a.costLegacyText) a.cost = a.costLegacyText;
else a.cost = a.cost || '';
}
delete a.costAmount; delete a.costType; delete a.costLegacyText;
a.actionType = a.actionType || '';
}
function abilityCostLabel(a) {
return a.cost || '';
}
let editingAbilityIndex = null;
function renderAbilities() {
updateAbilityPool();
const list = document.getElementById('abilitiesList');
if (!list) return;
if (!state.abilities.length) {
list.innerHTML = `<p class="hint" style="margin:0 0 10px;">Nenhuma habilidade criada ainda.</p>`;
} else {
list.innerHTML = state.abilities.map((a, i) => {
const costLabel = abilityCostLabel(a);
return `
<div class="ability-row">
${SheetMedia.card(a.image, a.name)}
<div class="ability-head">
<b>${escapeHtml(a.name)}</b> <small>${Number(a.pointCost)||0} PH</small>
${a.actionType ? `<span class="atype">${escapeHtml(a.actionType)}</span>` : ''}
${costLabel ? `<span class="tcost">${escapeHtml(costLabel)}</span>` : ''}
<button type="button" class="chip82" data-copy82="${i}">Duplicar</button><button type="button" class="skill-remove" data-edit-ability="${i}" title="Editar" style="margin-left:auto;"><i class="uic uic-edit" aria-hidden="true"></i></button>
<button type="button" class="skill-remove" data-remove-ability="${i}" title="Remover"><i class="uic uic-close" aria-hidden="true"></i></button>
</div>
${window.HS58&&a.flow49?'<small>'+escapeHtml(HS58.label(state))+'</small>':''}${a.components58?'<p>'+escapeHtml(a.components58)+'</p>':''}${HS54.describe(a)}${HS49.describe(a.flow49)}${Dano50.describe(a.damage50)}${a.desc ? `<div class="ability-desc">${formatAbilityDesc(a.desc)}</div>` : ''}
</div>`;
}).join('');
}
list.querySelectorAll('[data-remove-ability]').forEach(btn => {
btn.addEventListener('click', () => {
const idx = parseInt(btn.dataset.removeAbility);
if (editingAbilityIndex === idx) cancelAbilityEdit();
else if (editingAbilityIndex !== null && editingAbilityIndex > idx) editingAbilityIndex--;
state.abilities.splice(idx, 1);
renderAbilities();
});
});
list.querySelectorAll('[data-edit-ability]').forEach(btn => {
btn.addEventListener('click', () => startAbilityEdit(parseInt(btn.dataset.editAbility)));
});
}
function startAbilityEdit(index) {
const a = state.abilities[index];
if (!a) return;
editingAbilityIndex = index;
window.Editor82?.editing('Ability');
Editor49.forms.Ability.load(a.flow49);Dano50.forms.Ability.load(a.damage50);
HS54.forms.Ability.load(a);
SheetMedia.setDraft("ability", a.image || "");
document.getElementById('newAbilityName').value = a.name || '';
document.getElementById('newAbilityCost').value = a.cost || '';
document.getElementById('newAbilityActionType').value = a.actionType || '';
document.getElementById('newAbilityDesc').value = a.desc || '';document.getElementById('newAbilityDesc58').value=a.components58||'';
const addBtn = document.getElementById('addAbilityBtn');
const cancelBtn = document.getElementById('cancelAbilityEditBtn');
if (addBtn) addBtn.textContent = 'Salvar edição';
if (cancelBtn) cancelBtn.style.display = '';
document.getElementById('newAbilityName').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function cancelAbilityEdit() {
window.Editor82?.finish('Ability');
Editor49.forms.Ability.load();Dano50.forms.Ability.load();
HS54.forms.Ability.load();
SheetMedia.setDraft("ability", "");
editingAbilityIndex = null;
const nameEl = document.getElementById('newAbilityName');
const costEl = document.getElementById('newAbilityCost');
const actionTypeEl = document.getElementById('newAbilityActionType');
const descEl = document.getElementById('newAbilityDesc');
if (nameEl) nameEl.value = '';
if (costEl) costEl.value = '';
if (actionTypeEl) actionTypeEl.value = '';
if (descEl){descEl.value = '';document.getElementById(descEl.id+'58').value=''}
const addBtn = document.getElementById('addAbilityBtn');
const cancelBtn = document.getElementById('cancelAbilityEditBtn');
if (addBtn) addBtn.textContent = '+ Adicionar habilidade';
if (cancelBtn) cancelBtn.style.display = 'none';
}
function initAbilitiesUI() {
for(const t of ['Ability','Technique'])HS54.forms[t]=HS54.setup(t);
SheetMedia.initDraft("ability", "Ability");
const btn = document.getElementById('addAbilityBtn');
if (!btn) return;
btn.addEventListener('click', () => {
const nameEl = document.getElementById('newAbilityName');
const costEl = document.getElementById('newAbilityCost');
const actionTypeEl = document.getElementById('newAbilityActionType');
const descEl = document.getElementById('newAbilityDesc');
const name = nameEl.value.trim();
if (!name) return;
if (SheetMedia.busy("ability")) return;
const dev54=HS54.forms.Ability.read();if(!dev54)return;const pointCost=HS54.total(dev54);
const prior=Number(state.abilities[editingAbilityIndex]?.pointCost)||0;
if(HSProgress.spent(state)-prior+pointCost>Math.floor(charLevel()/2))return HSMenu84.notice('Pontos de habilidade insuficientes.');
const flow49=Editor49.forms.Ability.read();if(flow49===undefined)return;
const damage50=Dano50.forms.Ability.read();if(damage50===undefined)return;
const ability = {dev54,damage50,flow49,pointCost,
image: SheetMedia.getDraft("ability"),
name,
cost: costEl.value.trim(),
actionType: actionTypeEl.value,
components58:document.getElementById(descEl.id+'58').value.trim(),desc: descEl.value.trim()
};
if (editingAbilityIndex !== null && state.abilities[editingAbilityIndex]) {
state.abilities[editingAbilityIndex] = ability;
} else {
state.abilities.push(ability);
}
cancelAbilityEdit();
renderAbilities();
window.Editor82?.finish('Ability',name);
nameEl.focus({preventScroll:true});
});
const cancelBtn = document.getElementById('cancelAbilityEditBtn');
if (cancelBtn) cancelBtn.addEventListener('click', cancelAbilityEdit);
}
function migrateBodyPartsHp(hp) {
if (!hp) return;
if (hp.bracos && !hp.braco_esq && !hp.braco_dir) {
hp.braco_esq = { max: hp.bracos.max, cur: hp.bracos.cur };
hp.braco_dir = { max: hp.bracos.max, cur: hp.bracos.cur };
}
if (hp.pernas && !hp.perna_esq && !hp.perna_dir) {
hp.perna_esq = { max: hp.pernas.max, cur: hp.pernas.cur };
hp.perna_dir = { max: hp.pernas.max, cur: hp.pernas.cur };
}
delete hp.bracos;
delete hp.pernas;
}
function sanityMax() { return Math.max(1,10 + attrMod(attrTotalValue('vontade'))+(+state.resources.sanityBonus53||0)); }
const ENERGY_ATTR_MAP = { 'Aura': 'constituicao', 'Mana': 'intelecto', 'Fé': 'vontade' };
function energyAttrKey() { return ENERGY_ATTR_MAP[state.energyType] || null; }
function energyAttrLabel() {
const k = energyAttrKey();
const found = ATTR_KEYS.find(([key]) => key === k);
return found ? found[1] : '';
}
function rollDie(sides) { return 1 + Math.floor(Math.random() * sides); }
function rollDice(count, sides) {
let total = 0;
for (let i = 0; i < count; i++) total += rollDie(sides);
return total;
}
function renderHpDiceRow() {
const box = document.getElementById('hpDiceRow');
if (!box) return;
const res = state.resources;
const sides = currentHpDieSides();
const pending = pendingLevelRolls(res.hpDieRolls);
box.innerHTML = `
<div class="resource-row">
<span class="resource-label">Dado de vida — 1d${sides} a cada 5 níveis (bônus atual: +${res.hpDieBonus || 0} em cada parte natural)</span>
<div class="resource-inputs">
${pending > 0
? `<button type="button" class="btn secondary small" id="hpDiceRollBtn" style="width:auto;"><i class="uic uic-dice" aria-hidden="true"></i> Rolar 1d${sides} (${pending} pendente${pending > 1 ? 's' : ''})</button>`
: `<span class="hint" style="margin:0;">Sem rolagens pendentes.</span>`}
</div>
</div>`;
const btn = document.getElementById('hpDiceRollBtn');
if (btn) btn.addEventListener('click', () => {
const roll = rollDie(currentHpDieSides());
res.hpDieBonus = (res.hpDieBonus || 0) + roll;
res.hpDieRolls = (res.hpDieRolls || 0) + 1;
BODY_PARTS.forEach(([k]) => {
if (res.hp[k] && res.hp[k].cur !== undefined && res.hp[k].cur !== null) {
if(!res.hp[k].prosthesis67 && res.hp[k].cur>0)res.hp[k].cur += roll;
}
});
renderHpParts();
});
}
function renderHpMilestones() {
const box = document.getElementById('hpMilestonesBox');
if (!box) return;
const res = state.resources;
if (!res.hpDieMilestones) res.hpDieMilestones = { 20:null, 40:null, 60:null, 80:null, 100:null };
box.innerHTML = `
<div class="resource-row" style="flex-wrap:wrap;">
<span class="resource-label" style="flex-basis:100%;">Novo dado de vida nas Mudanças de Classe</span>
${HP_DICE_MILESTONES.map(lvl => `
<div style="display:flex; align-items:center; gap:4px; margin-right:10px;">
<label style="font-size:0.85em;">Nível ${lvl}: d</label>
<input type="number" min="1" data-hp-milestone="${lvl}" value="${res.hpDieMilestones[lvl] || ''}" style="width:56px;">
</div>`).join('')}
</div>
<p class="hint" style="margin:0 0 10px;">Preencha o novo dado (ex.: 8 para d8) quando seu personagem mudar de classe. A partir do nível informado, as rolagens do dado de vida passam a usar esse novo dado.</p>`;
box.querySelectorAll('[data-hp-milestone]').forEach(inp => {
inp.addEventListener('input', () => {
const lvl = inp.dataset.hpMilestone;
const v = parseInt(inp.value) || null;
res.hpDieMilestones[lvl] = v;
renderHpDiceRow();
});
});
}
function renderHpParts() {
const box = document.getElementById('hpPartsBox');
if (!box) return;
if (!state.resources.hp) state.resources.hp = emptyResources().hp;
renderHpDiceRow();
renderHpMilestones();
box.innerHTML = BODY_PARTS.map(([k, label]) => {
const max = state.resources.hp[k]?.prosthesis67 ? state.resources.hp[k].max : hpMaxForPart(k);
const existing = state.resources.hp[k];
const cur = existing?.max>0 && existing.cur!=null ? (existing.cur===existing.max && existing.cur>0 ? max : Math.min(max,existing.cur)) : max;
state.resources.hp[k] = { ...existing,max, cur };
return `
<div class="hp-part-row">
<span class="hp-part-name">${label}</span>
<div class="hp-part-inputs">
<div><label>Atual</label><input type="number" data-hp="${k}" data-field="cur" ${HSMargem.vital(k)?'':'min="0"'} max="${max}" value="${cur}"></div>
<span>/ ${max} (máx.)</span>
</div>
</div>`;
}).join('');
const holder=document.getElementById('limbs67');
if(holder){
 const types=['Natural','Convencional','Mecânica','Tecnológica','Mágica','Alquímica','Orgânica','Energética','Híbrida'];
 const parts=state.resources.hp;
 holder.innerHTML=BODY_PARTS.filter(([k])=>/^(braco|perna)_/.test(k)).map(([k,label])=>{
  const h=parts[k],t=h.prosthesis67;
  return `<fieldset style="min-width:0;margin:8px 0;padding:10px;border:1px solid currentColor;border-radius:10px"><legend>${label}</legend>
  <label>Tipo <select data-type67="${k}">${types.map(n=>`<option ${n===(t||'Natural')?'selected':''}>${n}</option>`).join('')}</select></label>
  ${t?`<label> HP máximo <input type="number" min="1" step="1" style="width:6em" value="${h.max}" data-max67="${k}"></label>
  <p>${h.cur>0?h.cur+' / '+h.max+' HP':'Sem função'} · ${t==='Orgânica'?'Aceita cura':'Exige restauração própria'}</p>
  ${t!=='Orgânica'?'<label>HP após reparo ou nova manifestação <input type="number" min="0" max="'+h.max+'" value="'+h.cur+'" data-fix67="'+k+'" style="width:6em"></label>':''}`:''}</fieldset>`
 }).join('');
 holder.onchange=e=>{
  const el=e.target,d=el.dataset,k=d.type67||d.max67||d.fix67,h=parts[k];if(!h)return;
  const n=Number(el.value);
  if(d.type67){
   if(!types.includes(el.value))return;
   if(el.value==='Natural'){delete h.prosthesis67;h.max=hpMaxForPart(k);h.cur=Math.min(h.cur,h.max)}
   else h.prosthesis67=el.value;
  }else if(el.value!==''&&Number.isSafeInteger(n)){
   if(d.max67&&n>0){h.max=n;h.cur=Math.min(n,h.cur)}
   if(d.fix67&&n>=0&&n<=h.max)h.cur=n;
  }
  renderHpParts()
 }
}
const panel=document.getElementById('marginEditor48'),hp=state.resources.hp,u=state.raceId==='raca-undead';
panel.innerHTML=HSMargem.panel(hp,u);
panel.onclick=async e=>{
 const b=e.target.closest('[data-margin]');if(!b)return;
 const act=await HSMargem.ask(b);if(!act)return;
 try{const msg=HSMargem.resolve(hp,b.dataset.region,act,u);renderHpParts();HSMenu84.notice(msg)}catch(err){HSMenu84.notice(err.message)}
};
box.querySelectorAll('[data-hp]').forEach(inp => {
inp.addEventListener('change', () => {
const k = inp.dataset.hp;
const max = state.resources.hp[k].max;
let v = parseInt(inp.value) || 0;
if (v > max) v = max;
if(!inp.value.trim()){inp.value=hp[k].cur;return}
try{HSMargem.change(hp,k,v-hp[k].cur,u)}catch(err){HSMenu84.notice(err.message)}
if(hp[k].prosthesis67)return renderHpParts();inp.value=hp[k].cur;panel.innerHTML=HSMargem.panel(hp,u);
});
});
}
function renderSanityBox() {
const box = document.getElementById('sanityBox');
if (!box) return;
const max = sanityMax();
if(state.resources.sanityCur!=null)state.resources.sanityCur=Math.max(0,Math.min(max,+state.resources.sanityCur||0));
const cur = (state.resources.sanityCur === null || state.resources.sanityCur === undefined) ? max : state.resources.sanityCur;
box.innerHTML = `
<div class="resource-row">
<span class="resource-label">Sanidade — 10 + mod. Vontade</span>
<div class="resource-inputs">
<input type="number" min="0" max="${max}" id="sanityCurInput" value="${cur}"> <span>/ ${max} (máx.)</span>
</div>
</div>
<p id="stage53"></p>
<label>Ajuste da reserva máxima <input type="number" id="bonus53"></label>
<label>Traumas, gatilhos, familiaridades e vínculos<textarea id="notes53" rows="3" style="width:100%" maxlength="6000"></textarea></label>`;
const update53=()=>{const r=state.resources;
if(r.sanityCur>0&&r.ruptura53?.fail<3)r.ruptura53={days:0,fail:0};
document.getElementById('stage53').textContent=HS53.stage(r.sanityCur??max,max).text+(r.ruptura53?.fail>=3?' · Loucura permanente':'')};
update53();
const bonus=document.getElementById('bonus53'),notes=document.getElementById('notes53');
bonus.value=state.resources.sanityBonus53||0;notes.value=state.resources.mentalNotes53||'';
notes.oninput=()=>state.resources.mentalNotes53=notes.value;
bonus.onchange=()=>{state.resources.sanityBonus53=parseInt(bonus.value)||0;renderSanityBox()};
document.getElementById('sanityCurInput').onchange=e=>e.target.value=state.resources.sanityCur;
document.getElementById('sanityCurInput').addEventListener('input', (e) => {
state.resources.sanityCur = Math.max(0,Math.min(max,parseInt(e.target.value)||0));update53();
});
}
function renderResourceDiceRow({ boxId, curField, dieField, rollsField, sides, diceCount, maxRerolls, attrKey, label, formulaLabel, missingAttrHint, levelBonusField, levelRollsField, energyBonusEnabled, noAttrOk, flatDisplay }) {
const box = document.getElementById(boxId);
if (!box) return;
diceCount = diceCount || 1;
maxRerolls = maxRerolls === undefined ? 2 : maxRerolls;
const res = state.resources;
const die = res[dieField];
const levelBonus = levelBonusField ? (res[levelBonusField] || 0) : 0;
const extraStamina71=boxId==='estaminaBox'&&!state.dcActive&&state.extraTraits?.some(t=>t.name==='Resistência Condicionada'&&t.cat==='physical_benign'&&t.desc?.includes('+2 de Estamina máxima.'))?2:0;
const energyBonus = energyBonusEnabled ? traitEnergyBonus() : null;
function applyEnergyBonus(base) {
if (!energyBonus) return base+extraStamina71;
const withFlat = base + energyBonus.flat;
return Math.max(0,withFlat + Math.floor(withFlat * energyBonus.percent / 100) - (energyBonusEnabled?HS49.nat(res.vigorLoss):0));
}
function energyBonusLabel() {
if(extraStamina71)return ' + 2 (Resistência Condicionada)';
if (!energyBonus || (!energyBonus.flat && !energyBonus.percent)) return '';
const parts = [];
if (energyBonus.flat) parts.push(`+${energyBonus.flat}`);
if (energyBonus.percent) parts.push(`+${energyBonus.percent}%`);
return ` + ${parts.join(' ')} (traço)`;
}
const diceLabel = diceCount > 1 ? `${diceCount}d${sides}` : `1d${sides}`;
const rollTheDice = () => (diceCount > 1 ? rollDice(diceCount, sides) : rollDie(sides));
if (die === null || die === undefined) {
if (!editingSheetId || (!state.dcActive && !res[rollsField] && !res[curField.max] && !res[curField.cur] && !res[levelRollsField])) {
if (!attrKey && !noAttrOk) {
box.innerHTML = `
<div class="resource-row">
<span class="resource-label">${label}</span>
<div class="resource-inputs"><span class="hint" style="margin:0;">${missingAttrHint}</span></div>
</div>`;
return;
}
box.innerHTML = `
<div class="resource-row">
<span class="resource-label">${label} — ${formulaLabel}</span>
<div class="resource-inputs">
<button type="button" class="btn secondary small" id="${boxId}RollBtn" style="width:auto;"><i class="uic uic-dice" aria-hidden="true"></i> Rolar ${diceLabel}</button>
</div>
</div>`;
document.getElementById(`${boxId}RollBtn`).addEventListener('click', () => {
res[dieField] = rollTheDice();
res[rollsField] = 1;
if (!flatDisplay) {
const max = applyEnergyBonus(res[dieField] + (attrKey ? attrTotalValue(attrKey) : 0) + levelBonus);
res[curField.max] = max;
res[curField.cur] = max;
}
renderStaminaVigorBox();
});
} else {
box.innerHTML = `
<div class="resource-row">
<span class="resource-label">${label}</span>
<div class="resource-inputs">
<input type="number" id="${boxId}CurInput" value="${res[curField.cur] || 0}">
<span>/</span>
<input type="number" id="${boxId}MaxInput" value="${res[curField.max] || 0}">
</div>
</div>`;
const cur=document.getElementById(`${boxId}CurInput`),limit=document.getElementById(`${boxId}MaxInput`);
const sync=()=>{
 const max=Math.max(0,parseInt(limit.value,10)||0);
 res[curField.max]=max;cur.max=max;
 res[curField.cur]=Math.max(0,Math.min(max,parseInt(cur.value,10)||0));
};
cur.min=limit.min=0;
cur.oninput=limit.oninput=sync;
cur.onchange=limit.onchange=()=>{sync();cur.value=res[curField.cur];limit.value=res[curField.max]};
cur.onchange();
}
return;
}
const max = applyEnergyBonus(die + (attrKey ? attrTotalValue(attrKey) : 0) + levelBonus);
if (!flatDisplay) {
res[curField.max] = max;
if (res[curField.cur] === undefined || res[curField.cur] === null) res[curField.cur] = max;else res[curField.cur]=Math.max(0,Math.min(max,res[curField.cur]));
}
const rolls = res[rollsField] || 0;
const canReroll = !editingSheetId && rolls < maxRerolls;
const rerollBtnHtml = canReroll ? `<button type="button" class="btn secondary small" id="${boxId}RerollBtn" style="width:auto; margin-left:8px;"><i class="uic uic-dice" aria-hidden="true"></i> Rolar de novo (${maxRerolls - rolls}/${maxRerolls})</button>` : '';
box.innerHTML = flatDisplay ? `
<div class="resource-row">
<span class="resource-label">${label} — ${diceLabel} (resultado: ${die})</span>
<div class="resource-inputs">${rerollBtnHtml || '<span class="hint" style="margin:0;">Sem rerolls restantes.</span>'}</div>
</div>` : `
<div class="resource-row">
<span class="resource-label">${label} — ${diceLabel} (rolado: ${die})${attrKey ? ` + ${attrKeyLabel(attrKey)}` : ''}${levelBonus ? ` + ${levelBonus} (dado de nível)` : ''}${energyBonusLabel()}</span>
<div class="resource-inputs">
<input type="number" id="${boxId}CurInput" min="0" max="${max}" value="${res[curField.cur]}">
<span>/ ${max} (máx.)</span>
${rerollBtnHtml}
</div>
</div>`;
if (!flatDisplay) {
document.getElementById(`${boxId}CurInput`).addEventListener('input', e => {
let v = parseInt(e.target.value) || 0;
if (v > max) v = max;
if (v < 0) v = 0;
e.target.value = v;
res[curField.cur] = v;
});
}
if (canReroll) {
document.getElementById(`${boxId}RerollBtn`).addEventListener('click', () => {
res[dieField] = rollTheDice();
res[rollsField] = rolls + 1;
if (!flatDisplay) {
const newMax = applyEnergyBonus(res[dieField] + (attrKey ? attrTotalValue(attrKey) : 0) + levelBonus);
res[curField.max] = newMax;
res[curField.cur] = newMax;
}
renderStaminaVigorBox();
});
}
}
function attrKeyLabel(k) {
const found = ATTR_KEYS.find(([key]) => key === k);
return found ? found[1] : '—';
}

function renderLevelDiceRow({ rowId, bonusField, rollsField, curField, label }) {
const box = document.getElementById(rowId);
if (!box) return;
const res = state.resources;
const pending = pendingLevelRolls(res[rollsField]);
const milestone=Math.min(100,((res[rollsField]||0)+1)*5);
const LEVEL_DIE_SIDES=rowId==='vigorDiceRow'&&!isDeadlyCardsActive()?HS49.die(milestone):10;
box.innerHTML = `
<div class="resource-row">
<span class="resource-label">Dado de nível (${label}) — ${pending?"1d"+LEVEL_DIE_SIDES+" no nível "+milestone:"a cada 5 níveis"} (bônus atual: +${res[bonusField] || 0})</span>
<div class="resource-inputs">
${pending > 0
? `<button type="button" class="btn secondary small" id="${rowId}Btn" style="width:auto;"><i class="uic uic-dice" aria-hidden="true"></i> Rolar 1d${LEVEL_DIE_SIDES} (${pending} pendente${pending > 1 ? 's' : ''})</button>`
: `<span class="hint" style="margin:0;">Sem rolagens pendentes.</span>`}
</div>
</div>`;
const btn = document.getElementById(`${rowId}Btn`);
if (btn) btn.addEventListener('click', () => {
const roll = rollDie(LEVEL_DIE_SIDES);
res[bonusField] = (res[bonusField] || 0) + roll;
res[rollsField] = (res[rollsField] || 0) + 1;
if (res[curField] !== undefined && res[curField] !== null) res[curField] += roll;
renderStaminaVigorBox();
});
}
function renderStaminaVigorBox() {
Editor49.draw();
const dc = typeof isDeadlyCardsActive === 'function' && isDeadlyCardsActive();
const estaminaHint = document.getElementById('estaminaHint');
if (estaminaHint) estaminaHint.textContent = dc
? 'Na criação (Deadly-Cards), role 2d10 + Constituição para definir seu máximo (você pode rolar novamente até 2 vezes no total).'
: 'Role 1d15 + Constituição. Antes de salvar, você pode repetir a rolagem uma vez. Depois, o dado fica fixo. Some a Constituição atual e 1d10 a cada 5 níveis.';
const vigorTitle = document.getElementById('vigorSectionTitle');
if (vigorTitle) vigorTitle.textContent = dc ? dcEnergyLabel(state.dcAssimilacao) : (state.energyType||'Energia');
const vigorHint = document.getElementById('vigorHint');
if (vigorHint) vigorHint.textContent = dc
? `Na criação, role 3d6 para definir o máximo de ${dcEnergyLabel(state.dcAssimilacao)} (você tem direito a 3 rerolls — depois disso, o resultado fica travado).`
: 'Na criação, role 1d12 + Constituição (Aura), Intelecto (Mana) ou Vontade (Fé). A cada 5 níveis, role o dado do estágio correspondente, de 1d10 a 1d20. As rolagens anteriores são preservadas.';
renderLevelDiceRow({
rowId: 'estaminaDiceRow', bonusField: 'estaminaLevelBonus', rollsField: 'estaminaLevelRolls',
curField: 'estaminaCur', label: 'Estamina'
});
renderResourceDiceRow({
boxId: 'estaminaBox', curField: { cur: 'estaminaCur', max: 'estaminaMax' },
dieField: 'estaminaDie', rollsField: 'estaminaRolls',
sides: dc ? 10 : 15, diceCount: dc ? 2 : 1, attrKey: 'constituicao', label: 'Estamina',
formulaLabel: dc ? '2d10 + Constituição' : '1d15 + Constituição', missingAttrHint: '',
levelBonusField: 'estaminaLevelBonus', levelRollsField: 'estaminaLevelRolls'
});
renderLevelDiceRow({
rowId: 'vigorDiceRow', bonusField: 'vigorLevelBonus', rollsField: 'vigorLevelRolls',
curField: 'vigorCur', label: dc ? dcEnergyLabel(state.dcAssimilacao) : 'Energia'
});
renderResourceDiceRow({
boxId: 'vigorBox', curField: { cur: 'vigorCur', max: 'vigorMax' },
dieField: 'vigorDie', rollsField: 'vigorRolls',
sides: dc ? 6 : 12, diceCount: dc ? 3 : 1, maxRerolls: dc ? 3 : 2,
attrKey: dc ? null : energyAttrKey(), noAttrOk: dc,
label: dc ? dcEnergyLabel(state.dcAssimilacao) : 'Energia',
formulaLabel: dc ? '3d6' : `1d12 + ${energyAttrLabel()}`,
missingAttrHint: 'Escolha uma energia (Aura, Mana ou Fé) na etapa 1 para poder rolar a Energia.',
levelBonusField: 'vigorLevelBonus', levelRollsField: 'vigorLevelRolls',
energyBonusEnabled: true
});
}
const COIN_TYPES = [
['bronze', 'Bronze'], ['prata', 'Prata'], ['ouro', 'Ouro'], ['platina', 'Platina']
];
function ensureEconomy() {
if (!state.resources) state.resources = emptyResources();
if (!state.resources.economy) state.resources.economy = { bronze: 0, prata: 0, ouro: 0, platina: 0 };
return state.resources.economy;
}
function economyTotalInBronze(eco) {
return (eco.bronze || 0) + (eco.prata || 0) * 10 + (eco.ouro || 0) * 100 + (eco.platina || 0) * 1000;
}
function renderEconomy() {
const box = document.getElementById('economyBox');
if (!box) return;
const eco = ensureEconomy();
box.innerHTML = COIN_TYPES.map(([k, label]) => `
<div class="resource-row">
<span class="resource-label">${label}</span>
<div class="resource-inputs">
<input type="number" min="0" data-coin="${k}" value="${eco[k] || 0}">
</div>
</div>`).join('') + `
<p class="hint" id="economyTotalHint" style="margin:8px 0 0;">Total equivalente: ${economyTotalInBronze(eco)} Bronzes.</p>`;
box.querySelectorAll('[data-coin]').forEach(inp => {
inp.addEventListener('input', () => {
const eco2 = ensureEconomy();
eco2[inp.dataset.coin] = Math.max(0, parseInt(inp.value) || 0);
const hint = document.getElementById('economyTotalHint');
if (hint) hint.textContent = `Total equivalente: ${economyTotalInBronze(eco2)} Bronzes.`;
});
});
}
function migrateTechniqueCost(t) {
if (!t.cost && t.costAmount && t.costType) t.cost = `${t.costAmount} ${t.costType}`;
t.cost = t.cost || '';
delete t.costAmount; delete t.costType;
t.actionType = t.actionType || '';
}
function techniqueCostLabel(t) {
return t.cost || '';
}
let editingTechniqueIndex = null;
function renderTechniques() {
updateAbilityPool();HS54.projects();
const list = document.getElementById('techniquesList');
if (!list) return;
if (!state.techniques.length) {
list.innerHTML = `<p class="hint" style="margin:0 0 10px;">Nenhuma técnica criada ainda.</p>`;
} else {
list.innerHTML = state.techniques.map((t, i) => {
const costLabel = techniqueCostLabel(t);
return `
<div class="ability-row">
${SheetMedia.card(t.image, t.name)}
<div class="ability-head">
<b>${escapeHtml(t.name)}</b>
${t.actionType ? `<span class="atype">${escapeHtml(t.actionType)}</span>` : ''}
${costLabel ? `<span class="tcost">${escapeHtml(costLabel)}</span>` : ''}
<button type="button" class="chip82" data-copy82="${i}">Duplicar</button><button type="button" class="skill-remove" data-edit-technique="${i}" title="Editar" style="margin-left:auto;"><i class="uic uic-edit" aria-hidden="true"></i></button>
<button type="button" class="skill-remove" data-remove-technique="${i}" title="Remover"><i class="uic uic-close" aria-hidden="true"></i></button>
</div>
${window.HS58&&t.flow49?'<small>'+escapeHtml(HS58.label(state))+'</small>':''}${t.components58?'<p>'+escapeHtml(t.components58)+'</p>':''}${HS54.describe(t)}${HS49.describe(t.flow49)}${Dano50.describe(t.damage50)}${t.desc ? `<div class="ability-desc">${formatAbilityDesc(t.desc)}</div>` : ''}
</div>`;
}).join('');
}
list.querySelectorAll('[data-remove-technique]').forEach(btn => {
btn.addEventListener('click', () => {
const idx = parseInt(btn.dataset.removeTechnique);
if (editingTechniqueIndex === idx) cancelTechniqueEdit();
else if (editingTechniqueIndex !== null && editingTechniqueIndex > idx) editingTechniqueIndex--;
state.techniques.splice(idx, 1);
renderTechniques();
});
});
list.querySelectorAll('[data-edit-technique]').forEach(btn => {
btn.addEventListener('click', () => startTechniqueEdit(parseInt(btn.dataset.editTechnique)));
});
}
function startTechniqueEdit(index) {
const t = state.techniques[index];
if (!t) return;
editingTechniqueIndex = index;
window.Editor82?.editing('Technique');
HS54.forms.Technique.load(t);Editor49.forms.Technique.load(t.flow49);Dano50.forms.Technique.load(t.damage50);
SheetMedia.setDraft("technique", t.image || "");
document.getElementById('newTechniqueName').value = t.name || '';
document.getElementById('newTechniqueCost').value = t.cost || '';
document.getElementById('newTechniqueActionType').value = t.actionType || '';
document.getElementById('newTechniqueDesc').value = t.desc || '';document.getElementById('newTechniqueDesc58').value=t.components58||'';
const addBtn = document.getElementById('addTechniqueBtn');
const cancelBtn = document.getElementById('cancelTechniqueEditBtn');
if (addBtn) addBtn.textContent = 'Salvar edição';
if (cancelBtn) cancelBtn.style.display = '';
document.getElementById('newTechniqueName').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function cancelTechniqueEdit() {
window.Editor82?.finish('Technique');
HS54.forms.Technique.load();Editor49.forms.Technique.load();Dano50.forms.Technique.load();
SheetMedia.setDraft("technique", "");
editingTechniqueIndex = null;
const nameEl = document.getElementById('newTechniqueName');
const costEl = document.getElementById('newTechniqueCost');
const actionTypeEl = document.getElementById('newTechniqueActionType');
const descEl = document.getElementById('newTechniqueDesc');
if (nameEl) nameEl.value = '';
if (costEl) costEl.value = '';
if (actionTypeEl) actionTypeEl.value = '';
if (descEl){descEl.value = '';document.getElementById(descEl.id+'58').value=''}
const addBtn = document.getElementById('addTechniqueBtn');
const cancelBtn = document.getElementById('cancelTechniqueEditBtn');
if (addBtn) addBtn.textContent = '+ Adicionar técnica';
if (cancelBtn) cancelBtn.style.display = 'none';
}
function initTechniquesUI() {
SheetMedia.initDraft("technique", "Technique");
const btn = document.getElementById('addTechniqueBtn');
if (!btn) return;
btn.addEventListener('click', () => {
const nameEl = document.getElementById('newTechniqueName');
const costEl = document.getElementById('newTechniqueCost');
const actionTypeEl = document.getElementById('newTechniqueActionType');
const descEl = document.getElementById('newTechniqueDesc');
const name = nameEl.value.trim();
if (!name) return;
if (SheetMedia.busy("technique")) return;
const flow49=Editor49.forms.Technique.read();if(flow49===undefined)return;
const damage50=Dano50.forms.Technique.read();if(damage50===undefined)return;
const dev54=HS54.forms.Technique.read();if(!dev54)return;
const pointCost=HS54.total(dev54),prior=Number(state.techniques[editingTechniqueIndex]?.pointCost)||0;
if(HSProgress.spent(state)-prior+pointCost>Math.floor(charLevel()/2))return HSMenu84.notice('Pontos de habilidade insuficientes.');
const technique = {dev54,pointCost,damage50,flow49,
image: SheetMedia.getDraft("technique"),
name,
cost: costEl.value.trim(),
actionType: actionTypeEl.value,
components58:document.getElementById(descEl.id+'58').value.trim(),desc: descEl.value.trim()
};
if (editingTechniqueIndex !== null && state.techniques[editingTechniqueIndex]) {
state.techniques[editingTechniqueIndex] = technique;
} else {
state.techniques.push(technique);
}
cancelTechniqueEdit();
renderTechniques();
window.Editor82?.finish('Technique',name);
nameEl.focus({preventScroll:true});
});
const cancelBtn = document.getElementById('cancelTechniqueEditBtn');
if (cancelBtn) cancelBtn.addEventListener('click', cancelTechniqueEdit);
}
function renderResources() {
if (!state.resources) state.resources = emptyResources();
renderHpParts();
renderSanityBox();
renderStaminaVigorBox();
renderEconomy();
if (typeof renderInventoryWeightSummary === 'function') renderInventoryWeightSummary();
}
function flashMsg(elId, text, isError) {
const el = document.getElementById(elId);
el.innerHTML = `<div class="${isError ? 'error-msg' : 'ok-msg'}">${escapeHtml(text)}</div>`;
setTimeout(() => { if (el.innerHTML.includes(text)) el.innerHTML = ''; }, 3500);
}
