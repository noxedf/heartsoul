const DATA = window.HEARTSOUL_DATA;
const ATTR_KEYS = [
['forca', 'Força'], ['foco', 'Foco'], ['vontade', 'Vontade'],
['intelecto', 'Intelecto'], ['destreza', 'Destreza'], ['velocidade','Velocidade'], ['carisma','Carisma'], ['constituicao', 'Constituição']
];
const ATTR_POOL_BASE = 24;
const SKILL_POOL_BASE = 6;
const TRAIT_POOL_BASE = 6;
const ATTR_PER_LEVEL = 2;

const INSPIRATION_PER_TRAIT_POINT = 3;
const TRAIT_CATS = [
['physical_benign', 'benign'],
['physical_malign', 'malign'],
['mental_benign', 'benign'],
['mental_malign', 'malign'],
['special_benign', 'benign'],
['special_malign', 'malign'],
];
const RACE_TRAIT_BUY_COST = 2;
const BODY_PARTS = [
['cabeca', 'Cabeça'], ['tronco', 'Tronco'],
['braco_esq', 'Braço Esquerdo'], ['braco_dir', 'Braço Direito'],
['perna_esq', 'Perna Esquerda'], ['perna_dir', 'Perna Direita']
];
const BODY_PART_BASE_HP = {
cabeca: 14, tronco: 18, braco_esq: 10, braco_dir: 10, perna_esq: 12, perna_dir: 12
};
const FAIRY_BODY_PART_BASE_HP = {
cabeca: 6, tronco: 9, braco_esq: 5, braco_dir: 5, perna_esq: 6, perna_dir: 6
};
const DC_BODY_PART_BASE_HP = {
cabeca: 12, tronco: 16, braco_esq: 10, braco_dir: 10, perna_esq: 14, perna_dir: 14
};
function bodyPartBaseHp(key) {
if (typeof isDeadlyCardsActive === 'function' && isDeadlyCardsActive()) return DC_BODY_PART_BASE_HP[key];
const table = (state.raceId === 'raca-fada') ? FAIRY_BODY_PART_BASE_HP : BODY_PART_BASE_HP;
return table[key];
}
function hpMaxForPart(key) {
const bonus = (state.resources && state.resources.hpDieBonus) || 0;
if (typeof isDeadlyCardsActive === 'function' && isDeadlyCardsActive()) {
return bodyPartBaseHp(key) + attrMod(attrTotalValue('constituicao')) + bonus;
}
return bodyPartBaseHp(key) + attrTotalValue('constituicao') + bonus + (state.forms57&&window.Forms57?Forms57.total(Forms57.active(state.forms57),'hp',key):0);
}
const HP_DICE_MILESTONES = HSProgress.marks;
function currentHpDieSides() {
const ms = (state.resources && state.resources.hpDieMilestones) || {};
for (let i = HP_DICE_MILESTONES.length - 1; i >= 0; i--) {
const lvl = HP_DICE_MILESTONES[i];
if (Math.min(charLevel(),5*((state.resources.hpDieRolls||0)+1)) >= lvl && ms[lvl]) return ms[lvl];
}
return 6;
}
function pendingLevelRolls(rollsDone) {
return Math.max(0, Math.floor(charLevel()/5) - (rollsDone || 0));
}
function emptyResources() {
return {
hp: {
cabeca: { max: 0, cur: 0 }, tronco: { max: 0, cur: 0 },
braco_esq: { max: 0, cur: 0 }, braco_dir: { max: 0, cur: 0 },
perna_esq: { max: 0, cur: 0 }, perna_dir: { max: 0, cur: 0 }
},
armor: {
cabeca: { max: 0, cur: 0 }, tronco: { max: 0, cur: 0 },
braco_esq: { max: 0, cur: 0 }, braco_dir: { max: 0, cur: 0 },
perna_esq: { max: 0, cur: 0 }, perna_dir: { max: 0, cur: 0 }
},
estaminaMax: 0, estaminaCur: 0, estaminaDie: null, estaminaRolls: 0,
vigorMax: 0, vigorCur: 0, vigorDie: null, vigorRolls: 0,
sanityCur: null,
hpDieBonus: 0, hpDieRolls: 0, hpDieMilestones: { 20:null, 40:null, 60:null, 80:null, 100:null },
estaminaLevelBonus: 0, estaminaLevelRolls: 0,
vigorLevelBonus: 0, vigorLevelRolls: 0,
economy: { bronze: 0, prata: 0, ouro: 0, platina: 0 }
};
}
let state = {
progressionVersion:2, inspirationPaid:0, characterName: '', energyType: '', level: 1, hand: 'Destro',
height: '', age: null, currentClass: '', xp: 0,
attributes: { forca: 1, foco: 1, vontade: 1, intelecto: 1, destreza: 1, velocidade: 1, carisma: 1, constituicao: 1 },
attrManualBonus: { forca: 0, foco: 0, vontade: 0, intelecto: 0, destreza: 0, velocidade: 0, carisma: 0, constituicao: 0 },
skills: [],
raceId: '', raceOptionalChosen: [], raceTraitsBought: [], raceVariantChosen: null,
loadedRaceId: null, raceFixedTraitOverride: null,
raceOptionalTraitsLoaded: null, raceTraitsBoughtLoaded: null,
raceOptionalTouched: false, raceBoughtTouched: false,
backgroundId: '', backgroundSkills: [],
extraTraits: [],
abilities: [],
techniques: [],
resources: emptyResources(),
inspirationPoints: 0, traitBonusFromInspiration: 0,
history: '', appearanceImage: '', inventoryItems: [{ name: '', weight: 0, qty: 1 }], notes: [''],
folderId: '', folderName: '', masterId: null, loadedFolderId: '',
complementos: {}
};
const ATTR_NAME_TO_KEY = {
'Força': 'forca', 'Foco': 'foco', 'Vontade': 'vontade',
'Intelecto': 'intelecto', 'Destreza': 'destreza', 'Velocidade':'velocidade', 'Carisma':'carisma', 'Constituição': 'constituicao'
};
// "+N em todos os atributos, exceto X (e Y)": soma N em cada um dos 8 atributos, menos nos citados como exceção.
// Aceita "exceto", "com exceção de/do/da/dos", "menos" e "salvo"; sem exceção, vale para os 8.
const ATTR_ALL_KEYS = ['forca', 'foco', 'vontade', 'intelecto', 'destreza', 'velocidade', 'carisma', 'constituicao'];
const ATTR_ANY_NAME = 'For[cç]a|Foco|Vontade|Intelecto|Destreza|Velocidade|Carisma|Constitui[cç][aã]o';
const ATTR_ALL_RE_SRC = '\\+(\\d+)\\s*(?:em\\s+|a\\s+|para\\s+)?todos\\s+(?:os\\s+)?atributos(?![\\p{L}])'
+ '(?:\\s*[,(]?\\s*(?:exceto|com\\s+exce[cç][aã]o\\s+d[eoa]s?|menos|salvo)\\s+((?:' + ATTR_ANY_NAME + ')'
+ '(?:(?:\\s*,\\s*(?:e\\s+|ou\\s+)?|\\s+e\\s+|\\s+ou\\s+)(?:' + ATTR_ANY_NAME + '))*))?';
function attrKeyFromAnyName(name) {
const n = String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
return ATTR_ALL_KEYS.includes(n) ? n : null;
}
function addAllAttrBonuses(text, bonuses) {
const re = new RegExp(ATTR_ALL_RE_SRC, 'giu');
let m;
while ((m = re.exec(text))) {
const excluded = new Set();
if (m[2]) {
(m[2].match(new RegExp(ATTR_ANY_NAME, 'giu')) || []).forEach(n => {
const k = attrKeyFromAnyName(n);
if (k) excluded.add(k);
});
}
ATTR_ALL_KEYS.forEach(k => {
if (!excluded.has(k)) bonuses[k] = (bonuses[k] || 0) + parseInt(m[1].replace('−','-'));
});
}
}
function parseAttrBonusesFromText(text) {
const bonuses = {};
if (!text || /^(?:Sangue Misturado|Pacto Sombrio|Fusão Parcial):/.test(text)) return bonuses;
text=String(text).replace(/(?:Se passar mais de 24h[^.]+|Em situações [^.]+)/gi,'');
const re = /([+−-]\d+)\s*(Força|Foco|Vontade|Intelecto|Destreza|Velocidade|Carisma|Constituição)\b(?!\s+(?:em |para |ao |quando |se |durante |por \d))/g;
let m;
while ((m = re.exec(text))) {
const key = ATTR_NAME_TO_KEY[m[2]];
bonuses[key] = (bonuses[key] || 0) + parseInt(m[1].replace('−','-'));
}
addAllAttrBonuses(text, bonuses);
return bonuses;
}
function currentRaceOptionalTexts(race) {
if (!state.raceOptionalTouched && state.raceId === state.loadedRaceId && state.raceOptionalTraitsLoaded) {
return state.raceOptionalTraitsLoaded;
}
return (state.raceOptionalChosen || []).map(i => race.optionalTraits[i]).filter(Boolean);
}
function currentRaceBoughtTexts(race) {
if (!state.raceBoughtTouched && state.raceId === state.loadedRaceId && state.raceTraitsBoughtLoaded) {
return state.raceTraitsBoughtLoaded;
}
return (state.raceTraitsBought || []).map(i => race.optionalTraits[i]).filter(Boolean);
}
function traitTextsList() {
const texts = [];
if (state.raceId) {
const race = DATA.races.find(r => r.id === state.raceId);
if (race) {
const raceOverrideActive = state.raceId === state.loadedRaceId && state.raceFixedTraitOverride;
texts.push(raceOverrideActive ? state.raceFixedTraitOverride : race.fixedTrait);
currentRaceOptionalTexts(race).forEach(t => texts.push(t));
currentRaceBoughtTexts(race).forEach(t => texts.push(t));
if (race.variantChoice && state.raceVariantChosen !== null && state.raceVariantChosen !== undefined) {
const v = race.variantChoice.options[state.raceVariantChosen];
if (v) texts.push(`${v.name}: ${v.desc}`);
}
}
}
if (state.backgroundId) {
const bg = DATA.backgrounds.find(b => b.id === state.backgroundId);
if (bg && bg.atributos) texts.push(bg.atributos);
}
state.extraTraits.forEach(t => texts.push(t.desc));
return texts;
}
function traitAttrBonuses() {
const texts = traitTextsList();
const total = { forca: 0, foco: 0, vontade: 0, intelecto: 0, destreza: 0, velocidade: 0, carisma: 0, constituicao: 0 };
if(['Aura','Fé'].includes(state.energyType)&&texts.some(t=>String(t).startsWith('Sua linhagem guarda um dom arcano.')))total.intelecto+=2;
texts.map(parseAttrBonusesFromText).forEach(b => {
Object.keys(b).forEach(k => { total[k] += b[k]; });
});
return total;
}
function attrTotalValue(k) {
const bonuses = traitAttrBonuses();
const manual = (state.attrManualBonus && state.attrManualBonus[k]) || 0;
return Math.min(150,(state.attributes[k]??1) + (bonuses[k] || 0) + manual);
}
function parseEnergyBonusFromText(text, energyType) {
let flat = 0, percent = 0;
if (!text || !energyType) return { flat, percent };
const namedRe = /\+(\d+)\s*pontos?\s+de\s+(Mana|Fé|Aura)\s+adicionais/gi;
let m;
while ((m = namedRe.exec(text))) {
if (m[2].toLowerCase() === energyType.toLowerCase()) flat += parseInt(m[1], 10);
}
if (['Aura','Fé'].includes(energyType) && /Se usar Aura ou Fé, recebe \+1 ponto adicional da energia correspondente/i.test(text)) flat++;
const anyRe = /\+(\d+)\s*pontos?\s+adicionais\s+da\s+energia\s+de\s+sua\s+classe/gi;
while ((m = anyRe.exec(text))) flat += parseInt(m[1], 10);
const pctMatch = text.match(/reservat[oó]rio\s+de\s+energia\s+de\s+classe[^.]*?(\d+)%\s+maior/i);
if (pctMatch) percent += parseInt(pctMatch[1], 10);
return { flat, percent };
}
function traitEnergyBonus() {
const total = { flat: 0, percent: 0 };
traitTextsList().forEach(t => {
const b = parseEnergyBonusFromText(t, state.energyType);
total.flat += b.flat;
total.percent += b.percent;
});
return total;
}
function parseTraitSkillFromText(text) {
if (!text) return null;
const m = text.match(/Perícia(?:\s+sugerida)?:\s*([^.]+)\./i);
if (!m) return null;
const raw = m[1].split(/\s+ou\s+/i)[0].trim();
return raw || null;
}
let editingSheetId = null;
function charLevel() { return state.level || 1; }
function attrPoolMax() {
if (typeof isDeadlyCardsActive === 'function' && isDeadlyCardsActive()) return dcCaps().attr;
return ATTR_POOL_BASE + ATTR_PER_LEVEL * (charLevel() - 1);
}
function skillPoolMax() {
if (typeof isDeadlyCardsActive === 'function' && isDeadlyCardsActive()) return dcCaps().skill;
return HSProgress.skillPool(charLevel());
}
function skillCapPerSkill() {
return HSProgress.skillCap(charLevel());
}
function traitPoolMax() {
if (typeof isDeadlyCardsActive === 'function' && isDeadlyCardsActive()) return dcCaps().trait;
return TRAIT_POOL_BASE + (state.traitBonusFromInspiration || 0);
}
function attrPoolSpent() {
return ATTR_KEYS.reduce((sum, [k]) => sum + (state.attributes[k] - 1), 0);
}
function attrMod(v) { return Math.max(0,Math.floor(v / 5)); }
// Traço que dobra a capacidade de carga (ex.: "Capacidade de carga é dobrada."): a frase precisa citar a capacidade de carga
// e "dobra/dobrada/dobro/duplica". Aplica uma vez, sobre o valor final (15 + mod. de Constituição), então os limites de
// Carga Pesada / Máxima / Sobrecarga acompanham.
function textDoublesCarry(text) {
if (!text) return false;
return String(text).split(/[.!?]+\s+/).some(s => /(?:capacidade\s+de\s+carg(?:a|ar)|peso\s+que\s+(?:voc[êe]\s+)?(?:pode|consegue)\s+carregar)/i.test(s) && /\bdobr\w*|\bdupl\w*/i.test(s));
}
function carryCapacityMultiplier() {
return (traitTextsList().some(textDoublesCarry)?2:1)*(state.raceId==='raca-fada'?.5:1);
}
// Traço que dá "+N de Constituição" só para a capacidade de carga (ex.: "Capacidade de carga como se tivesse +2 adicionais de
// Constituição."): entra na conta de 15 + mod. de Constituição, mas NÃO altera o atributo (HP etc.). Aceita também o texto antigo
// "…de Força", já salvo em fichas antigas.
function textCarryConBonus(text) {
if (!text) return 0;
let bonus = 0;
String(text).split(/[.!?]+\s+/).forEach(s => {
if (!/capacidade\s+de\s+carg(?:a|ar)/i.test(s)) return;
const m = s.match(/\+(\d+)\s+(?:adicionais?\s+)?(?:de\s+)?(?:Constitui[çc][ãa]o|For[çc]a)\b/i);
if (m) bonus += parseInt(m[1], 10);
});
return bonus;
}
function carryConBonus() {
return traitTextsList().reduce((sum, t) => sum + textCarryConBonus(t), 0);
}
// Mochila: item de inventário marcado como "Mochila" e "Equipada" soma o seu bônus (backpackBonus) direto à capacidade de carga.
// O bônus é somado DEPOIS da multiplicação por traço (não dobra junto), e só vale enquanto a mochila estiver equipada.
function backpackBonusTotal(items) {
return (items || []).reduce((sum, it) => (it && it.backpack && it.backpackEquipped && (it.qty??1)>0) ? sum + Math.max(0, parseFloat(it.backpackBonus) || 0) : sum, 0);
}
function carryCapacityNote() {
const parts = [];
const b = carryConBonus();
if (b) parts.push('Constituição +' + b + ' por traço');
if(state.raceId==='raca-fada')parts.push('metade pela fisiologia feérica');
if (carryCapacityMultiplier() > 1) parts.push('dobrada por traço');
const bp = backpackBonusTotal(state.inventoryItems);
if (bp) parts.push('Mochila +' + bp);
return parts.length ? ' · ' + parts.join(' · ') : '';
}
function carryCapacity() {
return HS55.capacity(attrTotalValue('forca'),attrTotalValue('constituicao')+carryConBonus(),state.resources,carryCapacityMultiplier(),backpackBonusTotal(state.inventoryItems));
}
function inventoryTotalWeight() {
return (state.inventoryItems || []).reduce((sum, it) => {
const w=HS55.unit(it);
const q = parseInt(it && it.qty, 10);
return sum + w * (isNaN(q) ? 1 : q);
}, 0);
}
function weightStatus(total,capacity){return HS55.load(total,capacity)}
function skillFreePoints(s) {
return HSProgress.skillFree(s);
}
function skillPoolSpent() {
return HSProgress.skillSpent(state.skills);
}
function traitPoolSpent() {
const extraCost = state.extraTraits.reduce((sum, t) => sum + t.cost, 0);
const raceCost = (state.raceTraitsBought || []).length * RACE_TRAIT_BUY_COST;
return extraCost + raceCost;
}
function hasMalignTrait() {
return state.extraTraits.some(t => t.cat.endsWith('_malign'));
}
