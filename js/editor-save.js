let savedEnergy74='';
function sourceHint74(){
 const field=document.getElementById('fEnergy'),hint=document.getElementById('sourceHint74');
 if(!field||!hint)return;
 const dc=typeof isDeadlyCardsActive==='function'&&isDeadlyCardsActive();
 const fixed=!dc&&editingSheetId&&savedEnergy74;
 field.disabled=!!fixed;
 if(fixed)field.value=state.energyType=savedEnergy74;
 hint.hidden=dc;
 const attr=HSProgress.sourceAttr[field.value];
 hint.textContent=(attr?'Reserva inicial de '+field.value+' = 1d12 + '+attr+'. ':'')+(fixed?'A fonte é permanente, mesmo ao evoluir de classe.':'Escolha uma única fonte. Ela fica definida ao salvar a ficha.');
}
function collectFormIntoState() {
state.characterName = document.getElementById('fCharName').value;
const dcActiveNow = typeof isDeadlyCardsActive === 'function' && isDeadlyCardsActive();
state.energyType = dcActiveNow ? dcEnergyLabel(state.dcAssimilacao) : document.getElementById('fEnergy').value;
state.level = HSProgress.level(document.getElementById('fLevel').value);
state.hand = document.getElementById('fHand').value;
state.height = document.getElementById('fHeight').value;
state.age = document.getElementById('fAge').value !== '' ? (parseInt(document.getElementById('fAge').value) || 0) : null;
state.currentClass = document.getElementById('fClass').value;
state.xp = Math.max(0, parseInt(document.getElementById('fXP').value) || 0);
state.history = document.getElementById('fHistory').value;
state.inventoryItems = (state.inventoryItems || [])
.map(ensureInventoryItemShape)
.filter(it => it.name.trim() || it.weight || it.qty !== 1);
const notesRaw = document.getElementById('fNotes') ? document.getElementById('fNotes').value : '';
state.notes = cleanLineList(notesRaw.split('\n'));
const folderSel = document.getElementById('fFolder');
state.folderId = folderSel ? (folderSel.value || '') : '';
const chosenFolder = cachedFolders.find(f => f.id === state.folderId);
state.folderName = chosenFolder ? chosenFolder.name : '';
state.masterId = chosenFolder ? (chosenFolder.createdBy || null) : null;
state.inspirationPoints = Math.max(0, parseInt(document.getElementById('fInspiration').value) || 0);
HSProgress.advance(state);
collectComplementosIntoState();
if (!state.inventoryItems.length) state.inventoryItems = [];
if (!state.notes.length) state.notes = [];
}
function populateFormFromState() {
document.getElementById('fCharName').value = state.characterName || '';
document.getElementById('fEnergy').value = state.energyType || '';sourceHint74();
document.getElementById('fLevel').value = state.level || 1;
document.getElementById('fHand').value = state.hand || 'Destro';
document.getElementById('fHeight').value = state.height || '';
document.getElementById('fAge').value = (state.age === null || state.age === undefined) ? '' : state.age;
document.getElementById('fClass').value = state.currentClass || '';
document.getElementById('fXP').value = state.xp || 0;
document.getElementById('fHistory').value = state.history || '';
document.getElementById('fBackground').value = state.backgroundId || '';
const folderSel = document.getElementById('fFolder');
if (folderSel) folderSel.value = state.folderId || '';
state.inventoryItems = (state.inventoryItems && state.inventoryItems.length)
? state.inventoryItems.map(ensureInventoryItemShape)
: [{ name: '', weight: 0, qty: 1 }];
state.notes = (state.notes && state.notes.length) ? state.notes.slice() : [''];
state.techniques = state.techniques || [];
initInventoryUI();
initNotesUI();
initAppearanceUI();
initInspirationUI();
updateInspirationDisplay();
updateXpHint();
renderAbilities();
renderTechniques();
renderResources();
}
async function syncSheetAppearanceToTokens(user, sheetId, name, image, hp) {
if (!sheetId) return;
try {
const profileDoc = await db.collection('hsUsers').doc(user.uid).get();
const activeTables = (profileDoc.exists && profileDoc.data().activeTables) || [];
if (!activeTables.length) return;
await Promise.all(activeTables.map(async (tableId) => {
try {
const tokenRef = db.collection('hsTables').doc(tableId).collection('tokens').doc(user.uid);
await db.runTransaction(async tx=>{
 const token=await tx.get(tokenRef);
 if(!token.exists||token.data().sheetId!==sheetId)return;
 const s=(await tx.get(db.collection('hsSheets').doc(sheetId))).data();
 if(!s||s.ownerId!==user.uid)return;
 const update={name:s.characterName||'Personagem',image:(window.Forms57?Forms57.projection(s):s).appearanceImage||'',undead48:s.raceId==='raca-undead',updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 if(s.resources?.hp)update.hp=s.resources.hp;
 if(s.resources?.armor)update.armor=s.resources.armor;
 tx.update(tokenRef,update);
});
} catch (err) {
console.warn('Não foi possível atualizar o token na mesa ' + tableId + ':', err);
}
}));
} catch (err) {
console.warn('Não foi possível sincronizar a aparência com as mesas ativas:', err);
}
}
async function saveSheet(user) {
if (SheetMedia.pending()) {
flashMsg('bottomMsg', 'Aguarde o preparo das imagens antes de salvar.', true);
return;
}
if(window.Editor82&&!Editor82.commit())return;
collectFormIntoState();
recalcArmorResources();const errors = validateAll();
for(const item of state.inventoryItems||[]){
 if(item.weaponDice50&&!item.armor&&!item.backpack&&!item.consumable){
  try{Dano50.parse(item.weaponDice50)}catch(e){errors.push((item.name||'Arma')+' · '+e.message)}
 }
}
const bottomMsg = document.getElementById('bottomMsg');
if (errors.length > 0) {
bottomMsg.innerHTML = `<div class="error-msg">${errors.map(escapeHtml).join('<br>')}</div>`;
window.Editor82?.issues(bottomMsg,errors);
bottomMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
return;
}
bottomMsg.innerHTML = '';
const race = DATA.races.find(r => r.id === state.raceId) || null;
const raceOptionalTraitTexts = race ? currentRaceOptionalTexts(race) : [];
const raceVariantText = (race && race.variantChoice && state.raceVariantChosen !== null && state.raceVariantChosen !== undefined)
? `${race.variantChoice.options[state.raceVariantChosen].name}: ${race.variantChoice.options[state.raceVariantChosen].desc}`
: null;
const background = state.backgroundId ? DATA.backgrounds.find(b => b.id === state.backgroundId) : null;
const dcActive = typeof isDeadlyCardsActive === 'function' && isDeadlyCardsActive();
const payload = {
characterName: state.characterName.trim(),
energyType: state.energyType,
level: state.level, progressionVersion:2, inspirationPaid:state.inspirationPaid,
hand: state.hand,
height: state.height || '',
age: (state.age === null || state.age === undefined) ? null : state.age,
currentClass: state.currentClass || '',
xp: state.xp || 0,
raceRev66:true,attributes: state.attributes,
skills: state.skills,
raceId: state.raceId || '',
raceName: race ? race.name : '',
raceFixedTrait: (race && state.raceId === state.loadedRaceId && state.raceFixedTraitOverride) ? state.raceFixedTraitOverride : (race ? race.fixedTrait : ''),
raceVariantTrait: raceVariantText,
raceOptionalTraits: raceOptionalTraitTexts,
raceTraitsBought: race ? currentRaceBoughtTexts(race) : [],
start86: state.start86||null,
applied85: state.applied85||"",
backgroundId: state.backgroundId || null,
backgroundName: background ? background.name : null,
backgroundDesc: background ? background.desc : null,
backgroundAtributos: background ? background.atributos : null,
backgroundSkills: state.backgroundSkills || [],
extraTraits: state.extraTraits,
attrManualBonus: state.attrManualBonus || {},
journey59:state.journey59||{},...(state.codex58?{codex58:state.codex58}:{}),...(state.forms57?{forms57:state.forms57}:{}),...(state.path57?{path57:state.path57}:{}),
abilities: state.abilities || [],
techniques: state.techniques || [],
resources: state.resources || emptyResources(),
controlMods49:{carisma:attrMod(attrTotalValue('carisma')),velocidade:attrMod(attrTotalValue('velocidade')),intelecto:attrMod(attrTotalValue('intelecto')),destreza:attrMod(attrTotalValue('destreza')),constituicao:attrMod(attrTotalValue('constituicao')),forca:attrMod(attrTotalValue('forca')),foco:attrMod(attrTotalValue("foco")),vontade:attrMod(attrTotalValue("vontade"))},
inspirationPoints: state.inspirationPoints || 0,
traitBonusFromInspiration: state.traitBonusFromInspiration || 0,
history: state.history,
appearanceImage: state.appearanceImage || '',
scores57:Object.fromEntries(ATTR_KEYS.map(([k])=>[k,attrTotalValue(k)])),
pack55:{forca:attrTotalValue('forca'),constituicao:attrTotalValue('constituicao'),mult:carryCapacityMultiplier(),add:carryConBonus()},
inventoryItems: (state.inventoryItems || []).map(({origin85,...item})=>item),
notes: state.notes || [],
folderId: state.folderId || null,
folderName: state.folderName || null,
masterId: state.masterId || null,
complementos: state.complementos || {},
dcActive,
updatedAt: firebase.firestore.FieldValue.serverTimestamp()
};
if (new TextEncoder().encode(JSON.stringify(payload)).length > 850000) {
bottomMsg.innerHTML = '<div class="error-msg">Esta ficha ficou muito grande. Remova algumas imagens ou reduza os textos antes de salvar. Suas alterações continuam aqui.</div>';
bottomMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
return;
}
const saveBtn = document.getElementById('saveBtn');
if(editorWriting)return;
editorWriting=true;
document.querySelector('.wizard-layout').inert=true;
saveBtn.disabled = true;
saveBtn.textContent = 'Salvando…';
try {
let sheetOwnerUid = user.uid;
if (editingSheetId) {
const ref=db.collection('hsSheets').doc(editingSheetId);
let before;
await db.runTransaction(async tx=>{
 const current=await tx.get(ref);
 if(!current.exists||sheetVersion(current.data())!==protectedBase)throw Error('A ficha mudou em outro dispositivo ou na mesa. Reabra o editor para comparar ou recuperar o rascunho como outra ficha.');
 before=current.data();sheetOwnerUid=before.ownerId;
 if(!before.dcActive&&!payload.dcActive&&Object.hasOwn(HSProgress.sourceAttr,before.energyType)&&payload.energyType!==before.energyType)throw Error('Mantenha a energia original da ficha ('+before.energyType+').');
 if(before.forms57?.list.some(x=>x.on)){
 for(const [key,h] of Object.entries(before.resources.hp)){
  if(key.startsWith('forma_'))payload.resources.hp[key]=h;
  else if(h.shields57&&payload.resources.hp[key])payload.resources.hp[key].shields57=h.shields57
 }
}
tx.update(ref,payload);
});
if(sheetOwnerUid===user.uid)await HSVault.keep(user.uid,editingSheetId,before).catch(()=>{});
} else {
payload.ownerId = user.uid;
payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
const ref = await db.collection('hsSheets').add(payload);
editingSheetId = ref.id;
}
await syncFolderMembership(sheetOwnerUid, state.loadedFolderId || '', state.folderId || '');
state.loadedFolderId = state.folderId || '';
await syncSheetAppearanceToTokens(user, editingSheetId, payload.characterName, payload.appearanceImage, payload.resources && payload.resources.hp);
editorStopped=true;clearTimeout(draftTimer);
await HSVault.del(HSVault.draftKey(user.uid,new URLSearchParams(location.search).get('id'))).catch(()=>{});
location.href = 'ficha-view.html?id=' + editingSheetId;
} catch (err) {
bottomMsg.innerHTML = `<div class="error-msg">Erro ao salvar: ${escapeHtml(err.message)}</div>`;
editorWriting=false;document.querySelector('.wizard-layout').inert=false;
document.getElementById('fCharName').dispatchEvent(new Event('input',{bubbles:true}));
saveBtn.disabled = false;
saveBtn.textContent = 'Salvar Ficha';
}
}
async function loadExistingSheet(id, user, profile,request) {
let doc;
try {
doc = await (request||db.collection('hsSheets').doc(id).get());
} catch (err) {
document.getElementById('topMsg').innerHTML = `<div class="error-msg">Ficha não encontrada ou você não tem permissão para editá-la.</div>`;
return;
}
const isOwner = doc.exists && doc.data().ownerId === user.uid;
const isMaster = profile && profile.role === 'master';
if (!doc.exists || (!isOwner && !isMaster)) {
document.getElementById('topMsg').innerHTML = `<div class="error-msg">Ficha não encontrada ou você não tem permissão para editá-la.</div>`;
return;
}
protectedBase=sheetVersion(doc.data());
const s=HSProgress.read(doc.data());
state.inspirationPaid=s.inspirationPaid;
state.characterName = s.characterName;
savedEnergy74=!s.dcActive&&Object.hasOwn(HSProgress.sourceAttr,s.energyType)?s.energyType:'';
state.energyType = s.energyType;
state.level = s.level;
state.hand = s.hand || 'Destro';
state.height = s.height || '';
state.age = (s.age === undefined) ? null : s.age;
state.currentClass = s.currentClass || '';
state.xp = s.xp || 0;
// Fichas antigas ou importadas podem não ter todos os atributos (evita "NaN" no HP).
state.attributes = Object.assign({ forca: 1, foco: 1, vontade: 1, intelecto: 1, destreza: 1, velocidade: 1, carisma: 1, constituicao: 1 }, s.attributes || {});
for(const k of Object.keys(state.attributes))state.attributes[k]=Number.isFinite(+state.attributes[k])?+state.attributes[k]:1;
state.skills = s.skills || [];
state.raceId = s.raceId;
const race = DATA.races.find(r => r.id === s.raceId);
state.loadedRaceId = s.raceId;
state.raceFixedTraitOverride = (race && s.raceFixedTrait && s.raceFixedTrait !== race.fixedTrait) ? s.raceFixedTrait : null;
state.raceOptionalChosen = race ? (s.raceOptionalTraits || []).map(text => race.optionalTraits.indexOf(text)).filter(i => i >= 0) : [];
state.raceTraitsBought = race ? (s.raceTraitsBought || []).map(text => race.optionalTraits.indexOf(text)).filter(i => i >= 0) : [];
state.raceOptionalTraitsLoaded = s.raceOptionalTraits || [];
state.raceTraitsBoughtLoaded = s.raceTraitsBought || [];
state.raceOptionalTouched = false;
state.raceBoughtTouched = false;
if (race && race.variantChoice && s.raceVariantTrait) {
const vIdx = race.variantChoice.options.findIndex(v => `${v.name}: ${v.desc}` === s.raceVariantTrait);
state.raceVariantChosen = vIdx >= 0 ? vIdx : null;
} else {
state.raceVariantChosen = null;
}
state.start86=s.start86||null;
state.applied85=s.applied85||"";
state.backgroundId = s.backgroundId || '';
state.backgroundSkills = s.backgroundSkills || [];
state.backgroundSkills.forEach(name => addBackgroundSkillToList(name));
state.extraTraits = (Array.isArray(s.extraTraits)?s.extraTraits:[]).filter(Boolean).map(raw=>{const t=typeof raw==='string'?{name:raw}:raw;return {...t,name:t.name||'',desc:t.desc||'',cat:t.cat||'mestre_benign',cost:Number(t.cost)||0}});
state.extraTraits.forEach(t => {
const skillName = parseTraitSkillFromText(t.desc);
if (skillName) addTraitSkillToList(skillName);
});
state.attrManualBonus = Object.assign({ forca: 0, foco: 0, vontade: 0, intelecto: 0, destreza: 0, velocidade: 0, carisma: 0, constituicao: 0 }, s.attrManualBonus || {});
for(const k of Object.keys(state.attrManualBonus))state.attrManualBonus[k]=+state.attrManualBonus[k]||0;
state.journey59=s.journey59||{};state.codex58=s.codex58||null;state.forms57=s.forms57||null;state.path57=s.path57||null;
state.abilities = s.abilities || [];
state.abilities.forEach(migrateAbilityCost);
state.techniques = s.techniques || [];
state.techniques.forEach(migrateTechniqueCost);
state.resources = Object.assign(emptyResources(), s.resources || {});
if (!state.resources.hp) state.resources.hp = emptyResources().hp;
migrateBodyPartsHp(state.resources.hp);
if (!state.resources.economy) state.resources.economy = { bronze: 0, prata: 0, ouro: 0, platina: 0 };
state.inspirationPoints = s.inspirationPoints || 0;
state.traitBonusFromInspiration = s.traitBonusFromInspiration || 0;
state.history = s.history || '';
state.appearanceImage = s.appearanceImage || '';
const rawInventory = s.inventoryItems || (s.inventory ? [s.inventory] : [{ name: '', weight: 0, qty: 1 }]);
state.inventoryItems = rawInventory.map(ensureInventoryItemShape);
state.notes = s.notes || [''];
state.folderId = s.folderId || '';
state.folderName = s.folderName || '';
state.masterId = s.masterId || null;
state.loadedFolderId = s.folderId || '';
state.complementos = s.complementos || {};
populateFormFromState();
await initComplementosUI();
renderAttrs(); updateAttrPoolDisplay();
renderSkills(); updateSkillPoolDisplay();
renderRaceGrid(); renderRaceDetail();
renderBackgroundDetail();
renderTraitCategories(''); renderChosenTraits(); updateTraitPoolDisplay();

document.getElementById('headTitle').textContent = 'Editar: ' + s.characterName;
document.getElementById('pageMode').textContent = 'Edição de Ficha';
}
