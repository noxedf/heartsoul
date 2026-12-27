const DATA_V = window.HEARTSOUL_DATA;
const ATTR_LABELS_V = { forca: 'Força', foco: 'Foco', vontade: 'Vontade', intelecto: 'Intelecto', destreza: 'Destreza', velocidade:'Velocidade', carisma:'Carisma', constituicao: 'Constituição' };
const BODY_PARTS_V = [
['cabeca', 'Cabeça'], ['tronco', 'Tronco'],
['braco_esq', 'Braço Esquerdo'], ['braco_dir', 'Braço Direito'],
['perna_esq', 'Perna Esquerda'], ['perna_dir', 'Perna Direita']
];
const BODY_SHORT_V = { cabeca: 'Cabeça', tronco: 'Tronco', braco_esq: 'Braço esq.', braco_dir: 'Braço dir.', perna_esq: 'Perna esq.', perna_dir: 'Perna dir.' };
const ATTR_NAME_TO_KEY_V = {
'Força': 'forca', 'Foco': 'foco', 'Vontade': 'vontade',
'Intelecto': 'intelecto', 'Destreza': 'destreza', 'Velocidade':'velocidade', 'Carisma':'carisma', 'Constituição': 'constituicao'
};
function attrModV(v) { return Math.max(0,Math.floor(v / 5)); }
function numberV(value, fallback = 0) {
const n = Number(value);
return value === null || value === '' || !Number.isFinite(n) ? fallback : n;
}
// Compatibilidade de leitura: não grava valores padrão por cima da ficha salva.
function normalizeSheetV(raw) {
const s = HSProgress.read(raw);
const list = value => Array.isArray(value) ? value.filter(v => v != null) : (typeof value === 'string' && value.trim() ? [value] : []);
s.attributes = Object.fromEntries(Object.keys(ATTR_LABELS_V).map(k => [k, numberV(s.attributes?.[k], 1)]));
s.attrManualBonus = Object.fromEntries(Object.keys(ATTR_LABELS_V).map(k => [k, numberV(s.attrManualBonus?.[k])]));
['raceOptionalTraits', 'raceTraitsBought', 'backgroundSkills', 'notes'].forEach(k => { s[k] = list(s[k]).map(String); });
['skills', 'abilities', 'techniques', 'extraTraits'].forEach(k => {
s[k] = list(s[k]).map(v => typeof v === 'string' ? { name: v, desc: '' } : { ...v });
});
s.inventoryItems = list(s.inventoryItems || s.inventory).map(ensureInventoryItemShapeV);
s.level = Math.max(1, numberV(s.level, 1));
s.xp = numberV(s.xp);
s.inspirationPoints = numberV(s.inspirationPoints);
s.traitBonusFromInspiration = numberV(s.traitBonusFromInspiration);
s.resources = { ...(s.resources || {}) };
HS55.sync(s.inventoryItems,HS55.parts(s.inventoryItems,s.resources.armor));
const hp = s.resources.hp || {};
const partValue = part => {
const max = Math.max(0, numberV(part?.max));
return { ...part,max, cur: numberV(part?.cur, max) };
};
s.resources.hp = Object.fromEntries(BODY_PARTS_V.map(([k]) => [k, partValue(hp[k] || (k.startsWith('braco_') ? hp.bracos : k.startsWith('perna_') ? hp.pernas : null))]));
for(const [k,v] of Object.entries(hp))if(k.startsWith("forma_"))s.resources.hp[k]=v;
s.resources.armor = Object.fromEntries(BODY_PARTS_V.map(([k]) => [k, partValue(s.resources.armor?.[k])]));
['estaminaMax', 'estaminaCur', 'vigorMax', 'vigorCur'].forEach(k => { s.resources[k] = numberV(s.resources[k]); });
if (s.resources.sanityCur != null) s.resources.sanityCur = numberV(s.resources.sanityCur);
const bg = DATA_V.backgrounds.find(b => b.id === s.backgroundId);
if (bg) {
// Atualiza apenas os textos padrão da v87. Preserva a história escrita pelo jogador.
const previous = {
 "ante-estudante": [
  "Estudante",
  2508427823
 ],
 "ante-medico": [
  "Médico",
  696692806
 ],
 "ante-policial": [
  "Policial",
  2530329153
 ],
 "ante-programador": [
  "Programador",
  3973149567
 ],
 "ante-jornalista": [
  "Jornalista",
  4209816629
 ],
 "ante-mecanico": [
  "Mecânico",
  10551498
 ],
 "ante-atleta": [
  "Atleta",
  2732288711
 ],
 "ante-cientista": [
  "Cientista",
  866524853
 ],
 "ante-bombeiro": [
  "Bombeiro",
  2799011244
 ],
 "ante-engenheiro": [
  "Engenheiro",
  1415845178
 ],
 "ante-empresario": [
  "Empresário",
  1951751990
 ],
 "ante-fotografo": [
  "Fotógrafo",
  568925555
 ],
 "ante-radialista": [
  "Radialista",
  4240306683
 ],
 "ante-atendente-de-locadora": [
  "Atendente de Locadora",
  1739072202
 ],
 "ante-tecnico-de-informatica": [
  "Técnico de Informática",
  824020850
 ],
 "ante-eletricista": [
  "Eletricista",
  1191846550
 ],
 "ante-taxista": [
  "Taxista",
  208943778
 ],
 "ante-entregador-de-bicicleta": [
  "Entregador de Bicicleta",
  2154863958
 ],
 "ante-enfermeiro": [
  "Enfermeiro",
  1125649011
 ],
 "ante-veterinario": [
  "Veterinário",
  4253996937
 ],
 "ante-psicologo": [
  "Psicólogo",
  3527591124
 ],
 "ante-advogado": [
  "Advogado",
  2405361346
 ],
 "ante-assistente-social": [
  "Assistente Social",
  2982953150
 ],
 "ante-arqueologo": [
  "Arqueólogo",
  1594231838
 ],
 "ante-operador-de-som": [
  "Operador de Som",
  3262915746
 ],
 "ante-musico-de-garagem": [
  "Músico de Garagem",
  2632209365
 ]
}[bg.id];
if(previous){
 if(s.backgroundName===previous[0])s.backgroundName=bg.name;
 const fingerprint=Array.from(String(s.backgroundDesc||'')).reduce((h,c)=>(31*h+c.codePointAt(0))>>>0,0);
 if(fingerprint===previous[1])s.backgroundDesc=bg.desc;
}
['backgroundName', 'backgroundDesc', 'backgroundAtributos'].forEach((k, i) => {
if (!s[k]) s[k] = bg[['name', 'desc', 'atributos'][i]] || '';
});
}
return s;
}
const COIN_TYPES_V = [
['bronze', 'Bronze'], ['prata', 'Prata'], ['ouro', 'Ouro'], ['platina', 'Platina']
];
function economyTotalInBronzeV(eco) {
return numberV(eco.bronze) + numberV(eco.prata) * 10 + numberV(eco.ouro) * 100 + numberV(eco.platina) * 1000;
}
function abilityCostLabelV(a) {
if (a.costAmount && a.costType) return `${a.costAmount} ${a.costType}`;
return a.costLegacyText || a.cost || '';
}
// "+N em todos os atributos, exceto X (e Y)": soma N em cada um dos 8 atributos, menos nos citados como exceção.
// Aceita "exceto", "com exceção de/do/da/dos", "menos" e "salvo"; sem exceção, vale para os 8.
const ATTR_ALL_KEYSV = ['forca', 'foco', 'vontade', 'intelecto', 'destreza', 'velocidade', 'carisma', 'constituicao'];
const ATTR_ANY_NAMEV = 'For[cç]a|Foco|Vontade|Intelecto|Destreza|Velocidade|Carisma|Constitui[cç][aã]o';
const ATTR_ALL_RE_SRCV = '\\+(\\d+)\\s*(?:em\\s+|a\\s+|para\\s+)?todos\\s+(?:os\\s+)?atributos(?![\\p{L}])'
+ '(?:\\s*[,(]?\\s*(?:exceto|com\\s+exce[cç][aã]o\\s+d[eoa]s?|menos|salvo)\\s+((?:' + ATTR_ANY_NAMEV + ')'
+ '(?:(?:\\s*,\\s*(?:e\\s+|ou\\s+)?|\\s+e\\s+|\\s+ou\\s+)(?:' + ATTR_ANY_NAMEV + '))*))?';
function attrKeyFromAnyNameV(name) {
const n = String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
return ATTR_ALL_KEYSV.includes(n) ? n : null;
}
function addAllAttrBonusesV(text, bonuses) {
const re = new RegExp(ATTR_ALL_RE_SRCV, 'giu');
let m;
while ((m = re.exec(text))) {
const excluded = new Set();
if (m[2]) {
(m[2].match(new RegExp(ATTR_ANY_NAMEV, 'giu')) || []).forEach(n => {
const k = attrKeyFromAnyNameV(n);
if (k) excluded.add(k);
});
}
ATTR_ALL_KEYSV.forEach(k => {
if (!excluded.has(k)) bonuses[k] = (bonuses[k] || 0) + parseInt(m[1].replace('−','-'));
});
}
}
function parseAttrBonusesFromTextV(text) {
const bonuses = {};
if (!text || /^(?:Sangue Misturado|Pacto Sombrio|Fusão Parcial):/.test(text)) return bonuses;
text=String(text).replace(/(?:Se passar mais de 24h[^.]+|Em situações [^.]+)/gi,'');
const re = /([+−-]\d+)\s*(Força|Foco|Vontade|Intelecto|Destreza|Velocidade|Carisma|Constituição)\b(?!\s+(?:em |para |ao |quando |se |durante |por \d))/g;
let m;
while ((m = re.exec(text))) {
const key = ATTR_NAME_TO_KEY_V[m[2]];
bonuses[key] = (bonuses[key] || 0) + parseInt(m[1].replace('−','-'));
}
addAllAttrBonusesV(text, bonuses);
return bonuses;
}
function traitTextsV(s) {
const texts = [];
if (s.raceFixedTrait) texts.push(s.raceFixedTrait);
if (s.raceVariantTrait) texts.push(s.raceVariantTrait);
(s.raceOptionalTraits || []).forEach(t => texts.push(t));
(s.raceTraitsBought || []).forEach(t => texts.push(t));
let bgAtributos = s.backgroundAtributos;
if (!bgAtributos && s.backgroundId) {
const bgFallback = DATA_V.backgrounds.find(b => b.id === s.backgroundId);
bgAtributos = bgFallback && bgFallback.atributos;
}
if (bgAtributos) texts.push(bgAtributos);
(s.extraTraits || []).forEach(t => texts.push(t.desc));
return texts;
}
function traitAttrBonusesV(s) {
const texts = traitTextsV(s);
const total = { forca: 0, foco: 0, vontade: 0, intelecto: 0, destreza: 0, velocidade: 0, carisma: 0, constituicao: 0 };
if(['Aura','Fé'].includes(s.energyType)&&texts.some(t=>String(t).startsWith('Sua linhagem guarda um dom arcano.')))total.intelecto+=2;
texts.map(parseAttrBonusesFromTextV).forEach(b => {
Object.keys(b).forEach(k => { total[k] += b[k]; });
});
return total;
}
function resourceBarHtml(cur, max, variant) {
const ratio = max > 0 ? Math.max(0, Math.min(1, cur / max)) : 0;
const state = !(max > 0) ? 'empty' : ratio <= 0.25 ? 'crit' : (ratio <= 0.5 ? 'low' : (variant || ''));
return `<div class="resource-bar ${state}"><div class="rb-fill" style="width:${Math.round(ratio * 100)}%;"></div></div>`;
}
function resourceLineHtml(cur, max) {
return `<div class="resource-row">${cur} / ${max}</div>${resourceBarHtml(cur, max)}`;
}
function gaugeHtml(label, cur, max, kind) {
return `<div class="gauge gauge-${kind}"><div class="gauge-top"><span class="gauge-label">${label}</span><span class="gauge-num"><b>${cur}</b> / ${max}</span></div>${resourceBarHtml(cur, max)}</div>`;
}
function renderLineListView(items) {
const cleaned = (items || []).map(s => (s || '').trim()).filter(Boolean);
if (!cleaned.length) return '<p class="hint" style="margin:0;">Nada registrado ainda.</p>';
return `<div class="sheet-line-list">${cleaned.map(v => `<div class="li">${escapeHtml(v)}</div>`).join('')}</div>`;
}
function ensureInventoryItemShapeV(it) {
if (typeof it === 'string') return { name: it, weight: 0, qty: 1, consumable: false, effectType: '', effectValue: '', effectDesc: '', armor: false, armorEquipped: false, armorParts: {}, backpack: false, backpackEquipped: false, backpackBonus: 0, description: '', image: '' };
return {
name: String((it && it.name) || ''),
weight: Math.max(0, numberV(it && it.weight)),
qty: Math.max(0, Math.floor(numberV(it && it.qty, 1))),
weaponDice50:String(it?.weaponDice50||''),quality50:HS55.quality(it?.quality50),gear55:it?.gear55||{},
consumable: !!(it && it.consumable),
effectType: (it && it.effectType) || '',
effectValue: (it && it.effectValue) || '',
effectDesc: (it && it.effectDesc) || '',
armor: !!(it && it.armor),
armorEquipped: !!(it && it.armorEquipped),
armorParts: Object.assign({ cabeca: 0, tronco: 0, braco_esq: 0, braco_dir: 0, perna_esq: 0, perna_dir: 0 }, (it && it.armorParts) || {}),
backpack: !!(it && it.backpack),
backpackEquipped: !!(it && it.backpackEquipped),
backpackBonus: Math.max(0, parseFloat(it && it.backpackBonus) || 0),
description: (it && it.description) || '',
image: (it && it.image) || ''
};
}
const ARMOR_PARTS_LABELS_V = { cabeca: 'Cabeça', tronco: 'Tronco', braco_esq: 'Braço Esq.', braco_dir: 'Braço Dir.', perna_esq: 'Perna Esq.', perna_dir: 'Perna Dir.' };
function armorPartsSummaryV(armorParts) {
return Object.keys(ARMOR_PARTS_LABELS_V)
.filter(k => (armorParts[k] || 0) > 0)
.map(k => `${ARMOR_PARTS_LABELS_V[k]} +${armorParts[k]}`)
.join(', ');
}
const CONSUMABLE_EFFECT_LABELS_V = { cura: '<i class="uic uic-heart" aria-hidden="true"></i> Cura', dano: '<i class="uic uic-swords" aria-hidden="true"></i> Dano', buff: '<i class="uic uic-sparkles" aria-hidden="true"></i> Buff', debuff: '<i class="uic uic-skull" aria-hidden="true"></i> Debuff', estamina: '<i class="uic uic-run" aria-hidden="true"></i> Recuperar Estamina', energia: '<i class="uic uic-bolt" aria-hidden="true"></i> Recuperar Energia' };
// Traço que dobra a capacidade de carga — mesma regra do editor (textDoublesCarry em editor-core.js).
function textDoublesCarryV(text) {
if (!text) return false;
return String(text).split(/[.!?]+\s+/).some(s => /(?:capacidade\s+de\s+carg(?:a|ar)|peso\s+que\s+(?:voc[êe]\s+)?(?:pode|consegue)\s+carregar)/i.test(s) && /\bdobr\w*|\bdupl\w*/i.test(s));
}
function carryMultiplierV(s) { return (s&&traitTextsV(s).some(textDoublesCarryV)?2:1)*(s?.raceId==='raca-fada'?.5:1); }
// Traço que dá "+N de Constituição" só para a capacidade de carga (ex.: "Capacidade de carga como se tivesse +2 adicionais de
// Constituição."): entra na conta de 15 + mod. de Constituição, mas NÃO altera o atributo (HP etc.). Aceita também o texto antigo
// "…de Força", já salvo em fichas antigas.
function textCarryConBonusV(text) {
if (!text) return 0;
let bonus = 0;
String(text).split(/[.!?]+\s+/).forEach(s => {
if (!/capacidade\s+de\s+carg(?:a|ar)/i.test(s)) return;
const m = s.match(/\+(\d+)\s+(?:adicionais?\s+)?(?:de\s+)?(?:Constitui[çc][ãa]o|For[çc]a)\b/i);
if (m) bonus += parseInt(m[1], 10);
});
return bonus;
}
function carryConBonusV(s) { return s ? traitTextsV(s).reduce((sum, t) => sum + textCarryConBonusV(t), 0) : 0; }
function carryNoteV(s) {
const parts = [];
const b = carryConBonusV(s);
if (b) parts.push('Constituição +' + b + ' por traço');
if(s?.raceId==='raca-fada')parts.push('metade pela fisiologia feérica');
if (carryMultiplierV(s) > 1) parts.push('dobrada por traço');
const bp = s ? backpackBonusTotalV(s.inventoryItems) : 0;
if (bp) parts.push('Mochila +' + bp);
return parts.length ? ' · ' + parts.join(' · ') : '';
}
// Mochila equipada soma o bônus dela à capacidade (depois do multiplicador de traço) — mesma regra do editor (backpackBonusTotal).
function backpackBonusTotalV(items) {
return (items || []).reduce((sum, it) => (it && it.backpack && it.backpackEquipped && (it.qty??1)>0) ? sum + Math.max(0, parseFloat(it.backpackBonus) || 0) : sum, 0);
}
function carryCapacityV(constTotal,s){return HS55.capacity(s.force55??s.attributes?.forca,constTotal+carryConBonusV(s),s.resources,carryMultiplierV(s),backpackBonusTotalV(s.inventoryItems))}
function inventoryTotalWeightV(items) {
return items.reduce((sum, it) => {
const w=HS55.unit(it);
const q = parseInt(it.qty, 10);
return sum + w * (isNaN(q) ? 1 : q);
}, 0);
}
function weightStatusV(total,capacity){return HS55.load(total,capacity)}
function renderInventoryView(rawItems, constTotal, sheet) {
const items = (rawItems || []).map(ensureInventoryItemShapeV).filter(it => it.name.trim());
const capacity = carryCapacityV(constTotal, sheet);
const capNote = carryNoteV(sheet);
const total = inventoryTotalWeightV(items);
const st = weightStatusV(total, capacity);
const tagClass = st.key === 'normal' ? 'benign' : (st.key === 'pesada' ? 'info' : 'malign');
const listHtml = items.length
? `<div class="inv-card-list">${items.map(it => `
<article class="inv-card${it.armor ? ' is-armor' : (it.backpack ? ' is-backpack' : (it.consumable ? ' is-consumable' : ''))}">
<div class="inv-card-head">
${it.image ? `<img src="${escapeHtml(SheetMedia.safeSource(it.image))}" data-sheet-image tabindex="0" role="button" aria-label="Ampliar imagem do item" alt="Imagem de ${escapeHtml(it.name)}" class="inv-card-thumb">` : `<span class="inv-card-icon">${it.armor ? '<i class="uic uic-shield" aria-hidden="true"></i>' : (it.backpack ? '<i class="uic uic-backpack" aria-hidden="true"></i>' : (it.consumable ? '<i class="uic uic-flask" aria-hidden="true"></i>' : (it.weaponDice50 ? '<i class="uic uic-swords" aria-hidden="true"></i>' : '<i class="uic uic-box" aria-hidden="true"></i>')))}</span>`}
<div class="inv-card-name">${escapeHtml(it.name)}${it.weaponDice50&&!it.consumable&&!it.armor&&!it.backpack?'<p class="e49desc">'+escapeHtml((it.quality50||'Arma')+' · '+it.weaponDice50)+'</p>':''}</div>
<span class="inv-card-qty" title="Quantidade">×${it.qty}</span>
</div>
${HS55.warning(it,sheet.force55??sheet.attributes?.forca??0,constTotal)}${HS55.summary(it)}${it.consumable ? `
<div class="inv-card-tags"><span class="effect-tag ${escapeHtml(it.effectType || '')}">${CONSUMABLE_EFFECT_LABELS_V[it.effectType] || '<i class="uic uic-flask" aria-hidden="true"></i> Consumível'}</span></div>
${(it.effectValue || it.effectDesc) ? `<span class="item-effect-detail">${it.effectValue ? 'Valor: ' + escapeHtml(it.effectValue) : ''}${it.effectValue && it.effectDesc ? ' · ' : ''}${it.effectDesc ? escapeHtml(it.effectDesc) : ''}</span>` : ''}
` : ''}${it.armor ? `
<div class="inv-card-tags"><span class="effect-tag armor"><i class="uic uic-shield" aria-hidden="true"></i> Armadura${it.armorEquipped ? ' (equipada)' : ' (guardada)'}</span></div>
${!it.gear55?.shield&&!it.gear55?.hp&&armorPartsSummaryV(it.armorParts) ? `<span class="item-effect-detail">${escapeHtml(armorPartsSummaryV(it.armorParts))}</span>` : ''}
` : ''}${it.backpack ? `
<div class="inv-card-tags"><span class="effect-tag backpack"><i class="uic uic-backpack" aria-hidden="true"></i> Mochila${it.backpackEquipped ? ' (equipada)' : ' (guardada)'}</span></div>
${it.backpackBonus ? `<span class="item-effect-detail">+${escapeHtml(String(it.backpackBonus))} de capacidade de carga</span>` : ''}
` : ''}
${it.description ? `<p class="inv-card-desc">${escapeHtml(it.description)}</p>` : ''}
${it.qty>1?`<div class="inv-card-foot">
<span>Peso un. <b>${HS55.unit(it)}</b></span>
<span>Subtotal <b>${HS55.mass([it])}</b></span>
</div>`:''}
</article>`).join('')}</div>`
: '<p class="hint" style="margin:0;">Nada registrado ainda.</p>';
return `
${HS55.diagram(items)}${listHtml}
<div class="weight-summary" style="margin-top:10px;">
<div class="weight-summary-row">
<span>Peso total (kg): <b style="color:var(--gold);">${total}</b> / ${capacity} (Capacidade de Carga${capNote})</span>
<span class="tag ${tagClass}">${st.label}</span>
</div>
${st.blocked?`<p class="hint">${st.note}</p>`:st.penalty ? `<p class="hint" style="margin:6px 0 0;">${st.penalty} em todos os testes físicos (Força, Destreza, Velocidade e Constituição)${st.note ? ' · ' + st.note : ''}</p>` : ''}
</div>`;
}
let masterFixedTraitDraft = null;
let masterTraitDraft = null;
let masterRaceOptDraft = null;
let masterRaceBoughtDraft = null;
function newMasterTrait() {
return { cat: 'mestre_benign', name: '', cost: 0, desc: '' };
}
function masterStringListHtml(list, kind) {
if (!list.length) return '<p class="hint" style="margin:0 0 10px;">Nenhum traço aqui ainda.</p>';
return list.map((val, i) => `
<div class="master-trait-row-string">
<div class="mtrs-head">
<span class="mtrs-index">Traço ${i + 1}</span>
<button type="button" class="btn danger small" data-mstr-remove="${kind}:${i}" style="width:auto;">Remover</button>
</div>
<textarea data-mstr="${kind}:${i}" placeholder="Nome: Descrição do traço racial" style="min-height:70px;">${escapeHtml(val)}</textarea>
</div>`).join('');
}
function masterTraitEditorHtml(s) {
if (masterFixedTraitDraft === null) masterFixedTraitDraft = s.raceFixedTrait || '';
if (!masterTraitDraft) masterTraitDraft = (s.extraTraits || []).map(t => Object.assign({}, t));
if (!masterRaceOptDraft) masterRaceOptDraft = (s.raceOptionalTraits || []).slice();
if (!masterRaceBoughtDraft) masterRaceBoughtDraft = (s.raceTraitsBought || []).slice();
const rows = masterTraitDraft.map((t, i) => `
<div class="master-trait-row ${(t.cat || '').endsWith('_malign') ? 'malign' : 'benign'}" data-trait-row="${i}">
<div class="field-row">
<div class="field">
<label>Nome do traço</label>
<input type="text" data-mt-name="${i}" value="${escapeHtml(t.name || '')}" placeholder="Nome do traço">
</div>
<div class="field">
<label>Custo (Pts. de Traço)</label>
<input type="number" min="0" data-mt-cost="${i}" value="${t.cost || 0}">
</div>
</div>
<div class="field">
<label>Descrição</label>
<textarea data-mt-desc="${i}" placeholder='Descrição do traço — use algo como "+2 Força" para dar bônus automático de atributo'>${escapeHtml(t.desc || '')}</textarea>
</div>
<div class="field-row" style="align-items:end;">
<div class="field" style="margin-bottom:0;">
<label>Natureza</label>
<select data-mt-cat="${i}">
<option value="benign" ${!(t.cat || '').endsWith('_malign') ? 'selected' : ''}>Benigno</option>
<option value="malign" ${(t.cat || '').endsWith('_malign') ? 'selected' : ''}>Maligno</option>
</select>
</div>
<button type="button" class="btn danger small" data-mt-remove="${i}" style="width:auto; margin-bottom:2px;">Remover traço</button>
</div>
</div>`).join('');
return `
<div class="panel master-trait-editor">
<h2>Editar Traços (Mestre)</h2>
<p class="hint" style="margin-top:-10px;">Visível e editável apenas pelo Mestre. Use quando um traço evoluir ou se fundir com outro durante o RPG — os bônus de atributo do personagem são recalculados sozinhos a partir do texto de cada traço.</p>
<div class="master-trait-group">
<div class="sheet-section-title">Traço Fixo da Raça</div>
<div class="field" style="margin-bottom:0;">
<textarea id="masterFixedTraitInput" style="min-height:100px;">${escapeHtml(masterFixedTraitDraft)}</textarea>
</div>
</div>
<div class="master-trait-group">
<div class="sheet-section-title">Traços Raciais Opcionais (escolhidos na criação)</div>
<div id="masterRaceOptRows">${masterStringListHtml(masterRaceOptDraft, 'opt')}</div>
<button type="button" class="btn secondary small" id="masterAddRaceOptBtn" style="width:auto;">+ Adicionar traço opcional</button>
</div>
<div class="master-trait-group">
<div class="sheet-section-title">Traços Raciais Extras (comprados com Pontos de Traço)</div>
<div id="masterRaceBoughtRows">${masterStringListHtml(masterRaceBoughtDraft, 'bought')}</div>
<button type="button" class="btn secondary small" id="masterAddRaceBoughtBtn" style="width:auto;">+ Adicionar traço comprado</button>
</div>
<div class="master-trait-group">
<div class="sheet-section-title">Traços Adicionais</div>
<div id="masterTraitRows">${rows || '<p class="hint" style="margin:0 0 12px;">Nenhum traço adicional ainda.</p>'}</div>
<button type="button" class="btn secondary small" id="masterAddTraitBtn" style="width:auto;">+ Adicionar traço</button>
</div>
<div class="master-trait-actions">
<button type="button" class="btn small" id="masterSaveTraitsBtn" style="width:auto;"><i class="uic uic-save" aria-hidden="true"></i> Salvar Traços</button>
<span id="masterTraitsMsg" style="font-size:13px; color:var(--benign);"></span>
</div>
</div>`;
}
function rerenderMasterTraitEditor(s, sheetId, onSaved) {
const container = document.querySelector('.master-trait-editor');
if (!container) return;
container.outerHTML = masterTraitEditorHtml(s);
wireMasterTraitEditor(s, sheetId, onSaved);
}
function wireMasterTraitEditor(s, sheetId, onSaved) {
const fixedInput = document.getElementById('masterFixedTraitInput');
fixedInput.addEventListener('input', () => { masterFixedTraitDraft = fixedInput.value; });
function wireStringList(containerId, draftGetter) {
const listBox = document.getElementById(containerId);
if (!listBox) return;
listBox.querySelectorAll('[data-mstr]').forEach(ta => {
ta.addEventListener('input', () => {
const i = parseInt(ta.dataset.mstr.split(':')[1]);
draftGetter()[i] = ta.value;
});
});
listBox.querySelectorAll('[data-mstr-remove]').forEach(btn => {
btn.addEventListener('click', () => {
const i = parseInt(btn.dataset.mstrRemove.split(':')[1]);
draftGetter().splice(i, 1);
rerenderMasterTraitEditor(s, sheetId, onSaved);
});
});
}
wireStringList('masterRaceOptRows', () => masterRaceOptDraft);
wireStringList('masterRaceBoughtRows', () => masterRaceBoughtDraft);
document.getElementById('masterAddRaceOptBtn').addEventListener('click', () => {
masterRaceOptDraft.push('');
rerenderMasterTraitEditor(s, sheetId, onSaved);
});
document.getElementById('masterAddRaceBoughtBtn').addEventListener('click', () => {
masterRaceBoughtDraft.push('');
rerenderMasterTraitEditor(s, sheetId, onSaved);
});
const box = document.getElementById('masterTraitRows');
box.querySelectorAll('[data-mt-name]').forEach(inp => {
inp.addEventListener('input', () => { masterTraitDraft[parseInt(inp.dataset.mtName)].name = inp.value; });
});
box.querySelectorAll('[data-mt-cost]').forEach(inp => {
inp.addEventListener('input', () => { masterTraitDraft[parseInt(inp.dataset.mtCost)].cost = parseInt(inp.value) || 0; });
});
box.querySelectorAll('[data-mt-desc]').forEach(ta => {
ta.addEventListener('input', () => { masterTraitDraft[parseInt(ta.dataset.mtDesc)].desc = ta.value; });
});
box.querySelectorAll('[data-mt-cat]').forEach(sel => {
sel.addEventListener('change', () => {
const i = parseInt(sel.dataset.mtCat);
const base = (masterTraitDraft[i].cat || 'mestre_benign').replace(/_(benign|malign)$/, '');
masterTraitDraft[i].cat = `${base}_${sel.value}`;
const row = sel.closest('.master-trait-row');
if (row) {
row.classList.toggle('benign', sel.value === 'benign');
row.classList.toggle('malign', sel.value === 'malign');
}
});
});
box.querySelectorAll('[data-mt-remove]').forEach(btn => {
btn.addEventListener('click', () => {
masterTraitDraft.splice(parseInt(btn.dataset.mtRemove), 1);
rerenderMasterTraitEditor(s, sheetId, onSaved);
});
});
document.getElementById('masterAddTraitBtn').addEventListener('click', () => {
masterTraitDraft.push(newMasterTrait());
rerenderMasterTraitEditor(s, sheetId, onSaved);
});
document.getElementById('masterSaveTraitsBtn').addEventListener('click', async () => {
const msg = document.getElementById('masterTraitsMsg');
const btn = document.getElementById('masterSaveTraitsBtn');
const fixedTraitVal = fixedInput.value.trim();
const cleanedTraits = masterTraitDraft
.map(t => ({ cat: t.cat || 'mestre_benign', name: (t.name || '').trim(), cost: parseInt(t.cost) || 0, desc: (t.desc || '').trim() }))
.filter(t => t.name || t.desc);
const cleanedRaceOpt = masterRaceOptDraft.map(t => t.trim()).filter(Boolean);
const cleanedRaceBought = masterRaceBoughtDraft.map(t => t.trim()).filter(Boolean);
btn.disabled = true;
msg.style.color = 'var(--benign)';
msg.textContent = 'Salvando…';
try {
const next={...s,raceFixedTrait:fixedTraitVal,extraTraits:cleanedTraits,raceOptionalTraits:cleanedRaceOpt,raceTraitsBought:cleanedRaceBought};
const bonuses=traitAttrBonusesV(next);
const score=k=>Math.min(150,(+next.attributes?.[k]||0)+bonuses[k]+(+next.attrManualBonus?.[k]||0));
const pack55={forca:score('forca'),constituicao:score('constituicao'),add:carryConBonusV(next),mult:carryMultiplierV(next)};
const controlMods49=Object.fromEntries(['forca','constituicao','vontade','destreza','velocidade','carisma','intelecto','foco'].map(k=>[k,attrModV(score(k))]));
await db.collection('hsSheets').doc(sheetId).update({
pack55,controlMods49,scores57:Object.fromEntries(Object.keys(ATTR_LABELS_V).map(k=>[k,score(k)])),updatedAt:firebase.firestore.FieldValue.serverTimestamp(),
raceFixedTrait: fixedTraitVal,
extraTraits: cleanedTraits,
raceOptionalTraits: cleanedRaceOpt,
raceTraitsBought: cleanedRaceBought
});
s.pack55=pack55;s.controlMods49=controlMods49;s.raceFixedTrait = fixedTraitVal;
s.extraTraits = cleanedTraits;
s.raceOptionalTraits = cleanedRaceOpt;
s.raceTraitsBought = cleanedRaceBought;
masterFixedTraitDraft = fixedTraitVal;
masterTraitDraft = cleanedTraits.map(t => Object.assign({}, t));
masterRaceOptDraft = cleanedRaceOpt.slice();
masterRaceBoughtDraft = cleanedRaceBought.slice();
msg.textContent = 'Traços salvos — atributos recalculados.';
setTimeout(() => { const m = document.getElementById('masterTraitsMsg'); if (m) m.textContent = ''; }, 3500);
onSaved && onSaved(s);
} catch (err) {
msg.style.color = 'var(--seal-bright)';
msg.textContent = 'Erro ao salvar: ' + err.message;
} finally {
btn.disabled = false;
}
});
}
function renderSheet(s, ownerProfile, canManage, sheetId, isMaster, activeTab) {
s = normalizeSheetV(s);
const base57=s;if(window.Forms57)s=Forms57.projection(s);
if (!isMaster) activeTab = 'jogador';
const el = document.getElementById('content');
const traitBonuses = traitAttrBonusesV(s);
const manualBonus = s.attrManualBonus || {};
s.force55=Math.min(150,(s.attributes.forca||0)+(traitBonuses.forca||0)+(manualBonus.forca||0));
const constTotalV = Math.min(150,(s.attributes.constituicao || 0) + (traitBonuses.constituicao || 0) + (manualBonus.constituicao || 0));
const attrHtml = Object.entries(ATTR_LABELS_V).map(([k, label]) => {
const base = s.attributes[k];
const tb = traitBonuses[k] || 0;
const mb = manualBonus[k] || 0;
const total = Math.min(150,base + tb + mb);
const mod = attrModV(total);
const modTxt = (mod >= 0 ? '+' : '') + mod;
const bonusFull = `base ${base}${tb ? ` ${tb>=0?'+':''}${tb} bônus` : ''}${mb ? ` ${mb >= 0 ? '+' + mb : mb} ajuste` : ''}`;
const bonusNote = (tb || mb) ? `<div class="ap-note" title="${bonusFull}">${bonusFull}</div>` : '';
return `<div class="sum-attr attr-plate attr-${k}"><div class="sa-name">${label}</div><div class="sa-val">${total}</div><div class="ap-mod" title="Modificador">${modTxt}</div>${bonusNote}</div>`;
}).join('');
const initiative74=HSProgress.initiative(s.attributes.velocidade+traitBonuses.velocidade+s.attrManualBonus.velocidade,s);
const cap74=HSProgress.skillCap(s.level);
const bgSkillsHtml = (s.backgroundSkills || []).length
? `<div class="sheet-section-title">Perícias Extras (Antecedente)</div>
<div class="extra-skills-row">${s.backgroundSkills.map(n => `<span class="extra-skill-chip">${escapeHtml(n)}</span>`).join('')}</div>`
: '';
const skillsHtml = (s.skills || []).length
? s.skills.map(sk => `<div class="sheet-item"><div class="si-head"><span class="si-name">${escapeHtml(sk.name)}${sk.fromGnome78?" · Aprendiz Acelerado":""}</span><span class="si-meta">+${HS49.nat(sk.points)}</span></div>${!s.dcActive&&sk.points>cap74?`<p class="skill-over">Acima do teto +${cap74}. Revise no editor.</p>`:''}</div>`).join('')
: '<p class="hint" style="margin:0;">Nenhuma perícia registrada.</p>';
const raceTraitCardHtml = (t) => {
const { name, desc } = raceTraitNameDesc(t);
const rg = HSIcons.racialTrait(s.raceId, name, desc, 'sm');
const rt = HSIcons.racialTone(s.raceId, name, desc);
return `<div class="sheet-item race tn-${rt}"><div class="si-head">${rg}<span class="si-name">${escapeHtml(name)}</span></div>${desc ? formatTraitBody(desc) : ''}</div>`;
};
const raceOptHtml = (s.raceOptionalTraits || []).map(raceTraitCardHtml).join('');
const raceBoughtHtml = (s.raceTraitsBought || []).map(raceTraitCardHtml).join('');
const traitsHtml = (s.extraTraits || []).length
? s.extraTraits.map(t => {
const malign = /(?:^|_)malign$/.test(t.cat || '');
return `<div class="sheet-item ${malign ? 'malign' : 'benign'}"><div class="si-head">${HSIcons.entry(t.name, t.desc, 'sm')}<span class="si-name">${escapeHtml(t.name)}</span><span class="tag ${malign ? 'malign' : 'benign'}">${malign ? 'Maligno' : 'Benigno'}</span></div><div class="si-desc">${escapeHtml(t.desc).replace(/^Ônus · (.*?) Bônus · (.*)$/,'<span class="onus76"><b>Ônus</b> · $1</span> <span class="bonus76"><b>Bônus</b> · $2</span>')}</div></div>`;
}).join('')
: '<p class="hint" style="margin:0;">Nenhum traço adicional.</p>';
const traitLimit = 6 + (s.traitBonusFromInspiration || 0);
const abilitiesHtml = (s.abilities || []).length
? s.abilities.map(a => `<div class="sheet-item">${SheetMedia.card(a.image, a.name)}<div class="si-head"><span class="si-name">${escapeHtml(a.name)}</span>${a.actionType ? `<span class="atype">${escapeHtml(a.actionType)}</span>` : ''}${abilityCostLabelV(a) ? `<span class="si-meta">${escapeHtml(abilityCostLabelV(a))}</span>` : ''}</div>${window.HS58&&a.flow49?'<small>'+escapeHtml(HS58.label(s))+'</small>':''}${a.components58?'<p>'+escapeHtml(a.components58)+'</p>':''}${HS54.describe(a)}${HS49.describe(a.flow49)}${Dano50.describe(a.damage50)}${a.desc ? `<div class="si-desc">${formatAbilityDesc(a.desc)}</div>` : ''}</div>`).join('')
: '<p class="hint" style="margin:0;">Nenhuma habilidade registrada.</p>';
const techniqueCostLabelV = (t) => t.cost || (t.costAmount && t.costType ? `${t.costAmount} ${t.costType}` : '');
const techniquesHtml = (s.techniques || []).length
? s.techniques.map(t => `<div class="sheet-item">${SheetMedia.card(t.image, t.name)}<div class="si-head"><span class="si-name">${escapeHtml(t.name)}</span>${t.actionType ? `<span class="atype">${escapeHtml(t.actionType)}</span>` : ''}${techniqueCostLabelV(t) ? `<span class="si-meta">${escapeHtml(techniqueCostLabelV(t))}</span>` : ''}</div>${window.HS58&&t.flow49?'<small>'+escapeHtml(HS58.label(s))+'</small>':''}${t.components58?'<p>'+escapeHtml(t.components58)+'</p>':''}${HS54.describe(t)}${HS49.describe(t.flow49)}${Dano50.describe(t.damage50)}${t.desc ? `<div class="si-desc">${formatAbilityDesc(t.desc)}</div>` : ''}</div>`).join('')
: '<p class="hint" style="margin:0;">Nenhuma técnica registrada.</p>';
const res = s.resources || {};
const hp = res.hp || {};
if (hp.bracos && !hp.braco_esq && !hp.braco_dir) {
hp.braco_esq = hp.braco_dir = { max: hp.bracos.max, cur: hp.bracos.cur };
}
if (hp.pernas && !hp.perna_esq && !hp.perna_dir) {
hp.perna_esq = hp.perna_dir = { max: hp.pernas.max, cur: hp.pernas.cur };
}
const hpHtml = BODY_PARTS_V.map(([k, label]) => {
const part = hp[k] || { max: 0, cur: 0 };
return `<div class="sum-attr bp bp-${k}" title="${label}"><div class="sa-name">${BODY_SHORT_V[k]}${part.prosthesis67?" · Prótese":""}</div><div class="sa-val"><b>${part.cur}</b><small>/${part.max}</small></div>${resourceBarHtml(part.cur, part.max)}</div>`;
}).join('');
const armorRes = res.armor || {};
const armorPartsWithGear = BODY_PARTS_V.filter(([k]) => armorRes[k] && armorRes[k].max > 0);
const armorHtml = armorPartsWithGear.map(([k, label]) => {
const part = armorRes[k] || { max: 0, cur: 0 };
const broken = part.cur <= 0;
return `<div class="sum-attr bp bp-${k}${broken ? ' is-broken' : ''}" title="${label}${broken ? ' — armadura quebrada' : ''}"><div class="sa-name">${BODY_SHORT_V[k]}</div><div class="sa-val"><b>${part.cur}</b><small>/${part.max}</small>${broken ? '<span class="bp-warn"><i class="uic uic-warn" aria-hidden="true"></i></span>' : ''}</div>${resourceBarHtml(part.cur, part.max, 'steel')}</div>`;
}).join('');
const econ = res.economy || { bronze: 0, prata: 0, ouro: 0, platina: 0 };
const sanityMaxV = Math.max(1,(+res.sanityBonus53||0)+10 + attrModV(Math.min(150,(s.attributes.vontade || 0) + (traitBonuses.vontade || 0) + (manualBonus.vontade || 0))));
const sanityCurV=Math.max(0,Math.min(sanityMaxV,res.sanityCur??sanityMaxV));
const energyLabelV = s.dcActive ? (s.energyType || 'Porcentagem') : (s.energyType||'Energia');
const pending74=['hpDieRolls','estaminaLevelRolls','vigorLevelRolls'].map((key,i)=>{
 const n=Math.max(0,Math.floor(s.level/5)-HS49.nat(res[key]));
 return n?n+' de '+['HP','estamina','energia'][i]:''
}).filter(Boolean);
const portraitHtml = `
<div class="sheet-portrait">
${s.appearanceImage
? `<img src="${escapeHtml(s.appearanceImage)}" alt="Aparência de ${escapeHtml(s.characterName || 'personagem')}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'no-img',textContent:''}));">`
: `<div class="no-img"><i class="uic uic-person" aria-hidden="true"></i></div>`}
</div>
`;
const sheetSideHtml = `
${portraitHtml}
<div class="panel">
<h2>Atributos</h2><p class="hint">Teto natural ${HSProgress.cap(s.level)} · Inspiração ${s.inspirationPoints} · PH livres ${Math.floor(s.level/2)-HSProgress.spent(s)}</p>
<div class="attr-plates">${attrHtml}</div>
${s.dcActive?'':`<p class="hint"><b>Iniciativa · 1d20 + ${initiative74}</b><br>Inclui Velocidade e traços automáticos. Some os ajustes da cena, habilidades e equipamentos uma só vez.</p>`}
</div>
<div class="panel">
<h2>Recursos</h2>
${!s.dcActive&&pending74.length?`<p class="hint"><b>Dados de nível pendentes</b> · ${pending74.join(' · ')}. Confira as rolagens no editor antes de atualizar os máximos.</p>`:''}
<div class="res-cols">
<div class="res-col res-body">
<div class="sheet-section-title">HP por partes do corpo</div>
<div class="body-map">${hpHtml}</div><div id="marginView48">${HSMargem.panel(hp,s.raceId==="raca-undead")}</div>
${armorPartsWithGear.length ? `
<div class="sheet-section-title"><i class="uic uic-shield" aria-hidden="true"></i> HP de Armadura</div>
<div class="body-map is-armor">${armorHtml}</div>` : ''}
</div>
<div class="res-col res-pools">
<div class="sheet-section-title">Reservas</div>
<div class="gauge-stack">
${gaugeHtml('Sanidade', sanityCurV, sanityMaxV, 'san')}
<p><span id="mentalStage53">${HS53.stage(sanityCurV,sanityMaxV).text}</span>${res.ruptura53?.fail>=3?' · Loucura permanente':''}</p>
${res.mentalNotes53?'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+escapeHtml(res.mentalNotes53)+'</p>':''}
${gaugeHtml('Estamina', res.estaminaCur || 0, res.estaminaMax || 0, 'sta')}
${gaugeHtml(escapeHtml(energyLabelV), res.vigorCur || 0, res.vigorMax || 0, 'ene')}
</div>
${s.dcActive?'':HS49.summary(res.energyXP,s)+'<p class="e49desc" id="condition49"></p>'}
</div>
<div class="res-col res-eco">
<div class="sheet-section-title">Economia</div>
<div class="coin-row">${COIN_TYPES_V.map(([k, label]) => `<div class="sum-attr coin coin-${k}"><div class="sa-name">${label}</div><div class="sa-val">${(econ[k] || 0)}</div></div>`).join('')}</div>
<p class="coin-total">Total equivalente: <b>${economyTotalInBronzeV(econ)}</b> bronzes</p>
${(res.catalog55||[]).length?'<details><summary>Materiais e receitas</summary>'+res.catalog55.map(x=>'<article class="e49card" style="overflow-wrap:anywhere;white-space:pre-wrap">'+[x.name,x.origin,x.props,x.recipe,x.history].filter(Boolean).map(HS55.esc).join('<br>')+'</article>').join('')+'</details>':''}
${(res.projects54||[]).map(x=>'<p class="e49desc">'+escapeHtml(x.name||'Projeto')+' · '+Number(x.pp)+' / '+Number(x.goal)+' PP · CD '+Number(x.dc)+'<br>'+escapeHtml(x.notes||'')+'</p>').join('')}
</div>
</div>
</div>
`;
// Complementos de campanha (js/complementos.js) — só existe algo aqui se
// o Mestre cadastrou complemento(s) na pasta em que esta ficha estava
// quando foi salva; a função já devolve '' nesse caso.
const complementosHtml = renderComplementosView(s);
const sheetMainHtml = `
<div class="panel" id="sec-proficiencias">
<h2>Proficiências</h2>
${window.Prof81?.view(s)||""}
</div>
<div class="panel" id="sec-pericias">
<h2>Perícias</h2>
${s.dcActive?'':`<p class="hint">${HSProgress.skillSpent(s.skills)} de ${HSProgress.skillPool(s.level)} pontos distribuídos · Teto +${cap74}<br>Role 1d20 + modificador do atributo + bônus da perícia. <a href="livro-de-regras.html#/pericias-criacao">Consultar a regra</a></p>`}
${bgSkillsHtml}
<div class="sheet-item-list">${skillsHtml}</div>
</div>
<div class="panel" id="sec-habilidades">
<h2>Habilidades e Técnicas</h2>
${canManage?'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px"><a class="btn secondary small" href="ficha-editor.html?id='+encodeURIComponent(sheetId)+'#step-5">+ Habilidade</a><a class="btn secondary small" href="ficha-editor.html?id='+encodeURIComponent(sheetId)+'&amp;criar=tecnica#step-5">+ Técnica</a></div>':''}
<div class="sheet-item-list">${abilitiesHtml}</div>
<div class="sheet-section-title">Técnicas</div>
<div class="sheet-item-list">${techniquesHtml}</div>
</div>
<div class="panel" id="sec-raca">
<h2 class="has-ic">${HSIcons.race(s.raceId,'md')}<span>Raça — ${escapeHtml(s.raceName)}</span></h2>
<div class="sheet-section-title">Traço Fixo</div>
${(() => {
const { name: fixedName, desc: fixedBody } = raceTraitNameDesc(s.raceFixedTrait);
if (!fixedName && !fixedBody) return '<p class="hint" style="margin:0;">Nenhum traço fixo registrado.</p>';
return `<div class="sheet-item-list"><div class="sheet-item race tn-${HSIcons.raceTone(s.raceId)}"><div class="si-head">${HSIcons.fixed(s.raceId,'sm')}<span class="si-name">${escapeHtml(fixedName)}</span></div>${fixedBody ? formatTraitBody(fixedBody) : ''}</div></div>`;
})()}
${s.raceVariantTrait ? `<div class="sheet-section-title">Variação</div><p class="sheet-list">${escapeHtml(s.raceVariantTrait)}</p>` : ''}
<div class="sheet-section-title">Traços Opcionais Escolhidos</div>
<div class="sheet-item-list">${raceOptHtml}</div>
${raceBoughtHtml ? `<div class="sheet-section-title">Traços Extras Comprados (Pontos de Traço)</div><div class="sheet-item-list">${raceBoughtHtml}</div>` : ''}
</div>
<div class="panel" id="sec-tracos">
<h2>Traços Adicionais</h2>
<p class="hint" style="margin:-4px 0 12px;">Pontos de Inspiração: <b style="color:var(--gold)">${s.inspirationPoints || 0}</b> · Limite de traço atual: <b style="color:var(--gold)">${traitLimit}</b> (3 Inspiração = 1 Ponto de Traço)</p>
<div class="sheet-item-list">${traitsHtml}</div>
</div>
${s.backgroundName ? `<div class="panel" id="sec-antecedente">
<h2>Antecedente — ${escapeHtml(s.backgroundName)}</h2>
${(() => {
const bgFallback = s.backgroundId ? DATA_V.backgrounds.find(b => b.id === s.backgroundId) : null;
const desc = s.backgroundDesc || (bgFallback && bgFallback.desc) || '';
const atributos = s.backgroundAtributos || (bgFallback && bgFallback.atributos) || '';
const b=bgFallback;
const info=b?.skills?[[s.start86?.id===b.id?'Escolha inicial':'Recursos de criação',s.start86?.id===b.id?s.start86.label:'Consulte o inventário e a carteira da ficha.'],['Ofício inicial',b.job&&b.job+' I'],['Contatos',b.contacts],['Gancho opcional',b.desvantagens]].filter(([,v])=>v).map(([label,value])=>`<p class="sheet-list"><strong>${escapeHtml(label)}</strong> · ${escapeHtml(value)}</p>`).join(''):'';
return !desc && !atributos ? '<p class="sheet-list">Sem descrição registrada para este antecedente.</p>' : `${desc ? `<p class="sheet-list">${escapeHtml(desc)}</p>` : ''}${atributos ? `<p class="sheet-list"><b style="color:var(--gold)">Atributos:</b> ${escapeHtml(atributos)}</p>` : ''}${info}`;
})()}
</div>` : ''}
${(s.history || (s.inventoryItems && s.inventoryItems.length) || (s.notes && s.notes.length)) ? `<div class="panel" id="sec-detalhes">
<h2>Detalhes</h2>
<div class="sheet-section-title" style="margin-top:0;">Inventário</div>
${renderInventoryView(s.inventoryItems, constTotalV, s)}
${s.history ? `<div class="sheet-section-title">História</div><p class="sheet-list" style="white-space:pre-wrap;">${escapeHtml(s.history)}</p>` : ''}
<div class="sheet-section-title">Anotações</div>
${renderLineListView(s.notes)}
</div>` : ''}
${complementosHtml ? `<div class="panel" id="sec-complementos">
<h2>Complementos</h2>
${complementosHtml}
</div>` : ''}
`;
// ---- Navegação rápida entre as seções da coluna principal ----
// A coluna lateral (Retrato/Recursos/Atributos) já fica fixa na tela; isso
// dá o mesmo tipo de atalho pro que sobra (Perícias, Habilidades, Raça,
// Traços, e Antecedente/Detalhes quando existem) — sem precisar rolar a
// ficha inteira pra achar uma seção. Mesmo tratamento visual do .tab-btn
// usado nas abas Jogador/Mestre logo acima, só que em pílulas horizontais
// que grudam no topo da coluna principal (ver .sheet-quicknav em
// style.css) porque aqui são vários links, não 2 estados exclusivos.
const quickNavItems = [
['sec-proficiencias', 'Proficiências', 'book'],
['sec-pericias', 'Perícias', 'star5'],
['sec-habilidades', 'Habilidades', 'bolt'],
['sec-raca', 'Raça', 'shield'],
['sec-tracos', 'Traços', 'sparkles'],
...(s.backgroundName ? [['sec-antecedente', 'Antecedente', 'book']] : []),
...((s.history || (s.inventoryItems && s.inventoryItems.length) || (s.notes && s.notes.length)) ? [['sec-detalhes', 'Detalhes', 'backpack']] : []),
...(complementosHtml ? [['sec-complementos', 'Complementos', 'plus']] : []),
];
const sheetQuickNavHtml = `
<nav class="sheet-quicknav" id="sheetQuickNav" aria-label="Seções da ficha">
${quickNavItems.map(([id, label, icon]) => `<a href="#${id}" data-target="${id}"><i class="uic uic-${icon}" aria-hidden="true"></i><span>${label}</span></a>`).join('')}
</nav>
`;
const playerTabHtml = `
<div class="sheet-layout">
<div class="sheet-side">${sheetSideHtml}</div>
<div class="sheet-main">${sheetQuickNavHtml}${sheetMainHtml}</div>
</div>
`;
const masterTabHtml = isMaster ? `
<div class="panel master-notes-box">
<h2>Anotações do Mestre</h2>
<p class="hint" style="margin-top:-10px;">Visível apenas para o Mestre. Use para segredos, ganchos de história ou lembretes sobre este personagem.</p>
<textarea id="masterNotesInput" placeholder="Anotações privadas sobre este personagem...">${escapeHtml(s.masterNotes || '')}</textarea>
<button class="btn secondary small" id="saveMasterNotesBtn" style="width:auto; margin-top:10px;"><i class="uic uic-save" aria-hidden="true"></i> Salvar Anotações</button>
<span id="masterNotesMsg" style="margin-left:10px; font-size:13px; color:var(--benign);"></span>
</div>
${masterTraitEditorHtml(s)}
${s.dcActive && typeof dcMasterPanelHtml === 'function' ? dcMasterPanelHtml(s) : ''}
` : '';
const xpNeed = s.level >= 100 ? 0 : HSProgress.need(s.level);
const xpPct = xpNeed ? Math.max(0, Math.min(100, Math.round(((s.xp || 0) / xpNeed) * 100))) : 100;
const heroSub = (s.dcActive
? [escapeHtml(DC_LEVELS[Number.isInteger(s.corruptionLevel) ? s.corruptionLevel : 0]), `Nível ${s.level}`, escapeHtml(s.energyType || 'Porcentagem'), s.currentClass ? `Carta: ${escapeHtml(s.currentClass)}` : '']
: [escapeHtml(s.raceName), `Nível ${s.level}`, escapeHtml(s.energyType || ''), s.currentClass ? escapeHtml(s.currentClass) : '']
).filter(Boolean).map(t => `<span${/^Nível\b/.test(t) ? ' class="lv"' : ''}>${t}</span>`).join('');
const heroFacts = [
s.height ? ['Altura', s.height] : null,
(s.age !== null && s.age !== undefined) ? ['Idade', String(s.age)] : null,
ownerProfile ? ['Jogador', ownerProfile.name] : null,
s.folderName ? ['Campanha', s.folderName] : null,
].filter(Boolean);
el.innerHTML = `
<header class="sheet-hero">
<div class="sh-main">
<p class="sh-sub">${heroSub}</p>
<h1>${escapeHtml(s.characterName)}</h1>
${heroFacts.length ? `<dl class="sh-facts">${heroFacts.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`).join('')}</dl>` : ''}
<div class="sh-xp">
<div class="sh-xp-label"><span>Experiência · ${HSProgress.stage(s.level)}</span><b>${s.xp || 0} / ${s.level >= 100 ? 'Máximo' : xpNeed}</b></div>
<div class="sh-xp-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${xpPct}"><i style="width:${xpPct}%"></i></div>
</div>
</div>
${canManage ? `<div class="sh-actions">
<a href="combate.html?tipo=hs&id=${encodeURIComponent(sheetId)}" class="btn secondary small">Combate</a>
<a href="ficha-editor.html?id=${encodeURIComponent(sheetId)}" class="btn secondary small"><i class="uic uic-edit" aria-hidden="true"></i> Editar</a>
<button class="btn danger small" id="deleteBtn" type="button"><i class="uic uic-trash" aria-hidden="true"></i> Excluir ficha</button>
<span id="sheetActionMsg" role="status" aria-live="polite"></span>
</div>` : ''}
</header>
${isMaster ? `<div class="tabs">
<button type="button" class="tab-btn ${activeTab === 'mestre' ? '' : 'active'}" data-tab="jogador"><i class="uic uic-person" aria-hidden="true"></i> Jogador</button>
<button type="button" class="tab-btn ${activeTab === 'mestre' ? 'active' : ''}" data-tab="mestre"><i class="uic uic-shield" aria-hidden="true"></i> Mestre</button>
</div>` : ''}
<div id="tabJogador" style="${activeTab === 'mestre' ? 'display:none;' : ''}">${playerTabHtml}</div>
${isMaster ? `<div id="tabMestre" style="${activeTab === 'mestre' ? '' : 'display:none;'}">${masterTabHtml}</div>` : ''}
`;
if (isMaster) {
const tabBtns = el.querySelectorAll('.tab-btn');
tabBtns.forEach(btn => {
btn.addEventListener('click', () => {
tabBtns.forEach(b => b.classList.remove('active'));
btn.classList.add('active');
document.getElementById('tabJogador').style.display = btn.dataset.tab === 'jogador' ? '' : 'none';
document.getElementById('tabMestre').style.display = btn.dataset.tab === 'mestre' ? '' : 'none';
if (btn.dataset.tab === 'jogador' && sheetQuickNavScrollHandler) sheetQuickNavScrollHandler();
});
});
const notesInput = document.getElementById('masterNotesInput');
notesInput.addEventListener('input', () => { s.masterNotes = notesInput.value; });
document.getElementById('saveMasterNotesBtn').addEventListener('click', async (event) => {
const btn = event.currentTarget;
if (btn.disabled) return;
const val = document.getElementById('masterNotesInput').value;
const msg = document.getElementById('masterNotesMsg');
btn.disabled = true;
msg.style.color = 'var(--benign)';
msg.textContent = 'Salvando…';
try {
await db.collection('hsSheets').doc(sheetId).update({ masterNotes: val });
msg.textContent = 'Salvo.';
setTimeout(() => { msg.textContent = ''; }, 2500);
} catch (err) {
msg.style.color = 'var(--seal-bright)';
msg.textContent = 'Erro ao salvar: ' + err.message;
} finally {
btn.disabled = false;
}
});
wireMasterTraitEditor(base57, sheetId, (updatedS) => {
// Redesenha a ficha inteira (os totais de atributo na aba Jogador
// dependem do texto dos traços) mas mantém a aba Mestre aberta, já
// que foi de lá que a ação de salvar partiu.
renderSheet(updatedS, ownerProfile, canManage, sheetId, isMaster, 'mestre');
});
if (s.dcActive && typeof wireDcMasterPanel === 'function') {
wireDcMasterPanel(s, sheetId, (updatedS) => {
renderSheet(updatedS, ownerProfile, canManage, sheetId, isMaster, 'mestre');
});
}
}
if (canManage) {
document.getElementById('deleteBtn').addEventListener('click', async (event) => {
const btn = event.currentTarget;
if (btn.disabled) return;
if (!await HSMenu84.ask('Excluir esta ficha da nuvem? Para fichas próprias, a lixeira da conta guardará uma cópia.')) return;
btn.disabled = true;
const msg = document.getElementById('sheetActionMsg');
msg.textContent = 'Excluindo…';
try {
const ref=db.collection('hsSheets').doc(sheetId);
const current=(await ref.get()).data();
if(current.ownerId===auth.currentUser.uid)await HSVault.keep(current.ownerId,sheetId,current,'Lixeira');
await db.runTransaction(async tx=>{
 const latest=await tx.get(ref);
 if(JSON.stringify(current)!==JSON.stringify(latest.data()))throw Error('A ficha mudou. Recarregue antes de excluir.');
 tx.delete(ref);
});
location.href = document.body.dataset.backTo || 'minhas-fichas.html';
} catch (err) {
msg.textContent = 'Não foi possível excluir a ficha: ' + err.message;
btn.disabled = false;
}
});
}
if(window.Book56&& !s.dcActive){
 const tab=el.querySelector('#tabJogador');
 if(tab){const m=document.createElement('div');m.className='menus61';if(window.Panel58)m.append(Panel58.card(base57,sheetId,isMaster));if(window.Panel57)m.append(Panel57.card(base57,sheetId,isMaster));if(window.Panel59&&!base57.dcActive)m.append(Panel59.card(sheetId,base57));tab.prepend(m)}
 if(tab)tab.append(Book56.discoveries(s,sheetId,typeof auth!=='undefined'&&auth.currentUser?.uid===s.ownerId))
}
if(window.HSCover&&typeof auth!=='undefined')HSCover(el.querySelector('.sheet-hero'),auth.currentUser?.uid,'hs:'+sheetId);
wireSheetQuickNav();
if(document.getElementById('condition49')){
 const info=document.getElementById('condition49');
 const status=()=>{
 const get=k=>Number(el.querySelector('.gauge-'+k+' .gauge-num b')?.textContent)||0;
 const st=HS49.fatigue(get('sta'),res.estaminaMax),[en,pen]=HS49.strain(get('ene'),res.vigorMax);
 info.textContent=['Cansaço: '+st.name,st.physical?'Físico −'+st.physical:'',st.mental?'Mental −'+st.mental:'',(s.energyType||'Energia')+': '+en,pen?'Concentração −'+pen:''].filter(Boolean).join(' · ');
 };
 status();const ob=new MutationObserver(status);el.querySelectorAll('.gauge-num b').forEach(b=>ob.observe(b,{childList:true,characterData:true,subtree:true}));
}
if (canManage && window.HSVitals) HSVitals.heartsoul(document.getElementById('content'), sheetId);
}
// Handler de scroll do menu de navegação rápida da Ficha (view) — guardado
// aqui pra poder tirar o "ouvinte" antigo antes de recriar a cada render
// (renderSheet roda de novo, por ex., depois que o Mestre salva uma
// anotação), evitando empilhar vários ouvintes de scroll pra mesma página.
let sheetQuickNavScrollHandler = null;
function wireSheetQuickNav() {
if (sheetQuickNavScrollHandler) {
window.removeEventListener('scroll', sheetQuickNavScrollHandler);
window.removeEventListener('resize', sheetQuickNavScrollHandler);
sheetQuickNavScrollHandler = null;
}
const nav = document.getElementById('sheetQuickNav');
if (!nav) return; // não existe na aba Mestre, só na aba Jogador
const links = Array.from(nav.querySelectorAll('a'));
const sections = links
.map(a => document.getElementById(a.dataset.target))
.filter(Boolean);
if (!sections.length) return;
let frame87 = 0, last87 = '';
const update87 = () => {
if (!nav.getClientRects().length) return;
const topbarHeight = document.querySelector('.topbar')?.getBoundingClientRect().height || 0;
const navHeight = nav.getBoundingClientRect().height;
const offset = topbarHeight + (navHeight < 160 ? navHeight : 0) + 20; // no computador o menu é lateral e não cobre a página
let current = sections[0];
sections.forEach(sec => { if (sec.getBoundingClientRect().top <= Math.max(offset, (parseFloat(getComputedStyle(sec).scrollMarginTop) || 0) + (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)) + 4) current = sec; });
const key = offset + '/' + topbarHeight + '/' + current.id;
if (key === last87) return;
last87 = key;
document.documentElement.style.setProperty('--sheet-anchor-offset', offset + 'px');
document.documentElement.style.setProperty('--sheet-nav-top', (topbarHeight + 8) + 'px');
links.forEach(a => {
const active = a.dataset.target === current.id;
a.classList.toggle('active', active);
if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
});
};
sheetQuickNavScrollHandler = () => { if (frame87) return; update87(); frame87 = requestAnimationFrame(() => { frame87 = 0; }); };
window.addEventListener('scroll', sheetQuickNavScrollHandler, { passive: true });
window.addEventListener('resize', sheetQuickNavScrollHandler);
update87(); // o primeiro destaque sai na hora
}
guardPage(null, async (user, profile) => {
renderTopbar(profile);
if(new URLSearchParams(location.search).get('tipo')==='sh')return HSSpirit.start('view',user,profile);
const params = new URLSearchParams(location.search);
const id = params.get('id');
const content = document.getElementById('content');
if (!id) { content.innerHTML = '<div class="error-msg">Ficha não especificada.</div>'; return; }
try {
const doc = await db.collection('hsSheets').doc(id).get();
if (!doc.exists) { content.innerHTML = '<div class="error-msg">Ficha não encontrada.</div>'; return; }
const s = doc.data();
const isOwner = s.ownerId === user.uid;
const isMaster = profile.role === 'master' && s.masterId === user.uid;
if (!isOwner && !isMaster) {
content.innerHTML = '<div class="error-msg">Você não tem permissão para ver esta ficha.</div>';
return;
}
document.body.dataset.backTo = isMaster && !isOwner ? 'master.html' : 'minhas-fichas.html';
let ownerProfile = null;
if (isMaster && s.ownerId) {
try { ownerProfile = await getUserProfile(s.ownerId); }
catch (err) { console.warn('Perfil do jogador indisponível; exibindo a ficha.', err); }
}
if(isOwner)try{HSCloud.setItem('hs14:'+user.uid+':last',JSON.stringify('hs:'+id))}catch{}
let last552=JSON.stringify(s),dirty552=false;
renderSheet(s, ownerProfile, true, id, isMaster);
const ref552=db.collection('hsSheets').doc(id);
if(typeof ref552.onSnapshot==='function'){
 let timer;
 content.addEventListener('input',e=>{if(e.target.closest('#tabMestre,.b56'))dirty552=true});
 content.addEventListener('click',e=>{if(e.target.closest('#tabMestre button'))dirty552=true});
 const stop=ref552.onSnapshot(snapshot=>{
   if(!snapshot.exists||snapshot.metadata?.hasPendingWrites)return;
   const next=snapshot.data(),sig=JSON.stringify(next);
   if(!next||sig===last552)return;
   last552=sig;clearTimeout(timer);
   const redraw=()=>{
     if(!content.isConnected)return;
     if(content.querySelector('[data-saving552]')){timer=setTimeout(redraw,250);return}
     if(dirty552||document.querySelector('#tabMestre:not([style*="display:none"])')?.offsetHeight){
       if(!document.getElementById('refresh552')){
         const b=document.createElement('button');b.id='refresh552';b.className='btn secondary small';b.textContent='Ficha atualizada · recarregar após salvar edições';
         b.onclick=()=>location.reload();content.prepend(b)
       }
       return
     }
     const open=[...content.querySelectorAll('details')].map(x=>x.open),y=window.scrollY;
     renderSheet(next,ownerProfile,true,id,isMaster);
     content.querySelectorAll('details').forEach((x,i)=>{if(open[i])x.open=true});
     window.scrollTo(0,y)
   };
   timer=setTimeout(redraw,180)
 },e=>console.warn('Atualização da ficha indisponível',e));
 window.addEventListener('pagehide',e=>{if(!e.persisted){stop?.();clearTimeout(timer)}})
}
} catch (err) {
if (err && err.code === 'permission-denied') {
content.innerHTML = '<div class="error-msg">Você não tem permissão para ver esta ficha.</div>';
return;
}
content.innerHTML = `<div class="error-msg">Erro ao carregar ficha: ${escapeHtml(err.message)}</div>`;
}
});
