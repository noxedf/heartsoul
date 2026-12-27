guardPage(null, async (user, profile) => {
const params = new URLSearchParams(location.search);
const idParam = params.get('id');
renderTopbar(profile);
if(new URLSearchParams(location.search).get('tipo')==='sh')return HSSpirit.start('editor',user,profile);
const layout=document.querySelector(".wizard-layout");layout.inert=true;
const folders=initFolderUI();
const sheet=idParam?db.collection('hsSheets').doc(idParam).get():null;
sheet?.catch(()=>{});
const draft=HSVault.read(HSVault.draftKey(user.uid,idParam));
draft.catch(()=>{});
renderBackgroundSelect();
initTraitFilters();
await folders;
if(!idParam){
 renderAttrs();updateAttrPoolDisplay();renderSkills();updateSkillPoolDisplay();
 renderRaceGrid();renderTraitCategories('');renderChosenTraits();updateTraitPoolDisplay();
 initInventoryUI();initNotesUI();initAppearanceUI();initInspirationUI();updateInspirationDisplay();
 await initComplementosUI();
}
document.getElementById('fFolder').addEventListener('change', () => initComplementosUI());

Editor49.init();Dano50.init();
initAbilitiesUI();
if(!idParam)renderAbilities();
initTechniquesUI();
if(!idParam)renderTechniques();
initXPUI();
if(!idParam)renderResources();
document.getElementById('fLevel').addEventListener('change', () => {
state.level = HSProgress.level(document.getElementById('fLevel').value);
applyXpLevelUp();
});
document.getElementById('fEnergy').addEventListener('change', () => {
state.energyType = document.getElementById('fEnergy').value;sourceHint74();renderAttrs();
renderResources();
});
if (idParam) {
editingSheetId = idParam;
await loadExistingSheet(idParam, user, profile,sheet);
}
if(idParam&&!protectedBase){document.getElementById('saveBtn').disabled=true;return}
await startProtection(user,idParam,draft);sourceHint74();
if(window.Panel57)Panel57.setup();if(window.Panel59)Panel59.setup();if(window.Panel58)Panel58.setup();
document.getElementById('saveBtn').addEventListener('click', () => saveSheet(user));
Prof81.setup();Editor82.setup();layout.inert=false;window.dispatchEvent(new Event('editor:ready'));
});
