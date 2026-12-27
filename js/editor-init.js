guardPage(null, async (user, profile) => {
const params = new URLSearchParams(location.search);
const idParam = params.get('id');
renderTopbar(profile);
if(new URLSearchParams(location.search).get('tipo')==='sh')return HSSpirit.start('editor',user,profile);
renderAttrs(); updateAttrPoolDisplay();
renderSkills(); updateSkillPoolDisplay();
renderRaceGrid();
renderBackgroundSelect();
initTraitFilters();
renderTraitCategories(''); renderChosenTraits(); updateTraitPoolDisplay();
initInventoryUI();
initNotesUI();
await initFolderUI();
await initComplementosUI();
document.getElementById('fFolder').addEventListener('change', () => initComplementosUI());
initAppearanceUI();
initInspirationUI();
updateInspirationDisplay();
Editor49.init();Dano50.init();
initAbilitiesUI();
renderAbilities();
initTechniquesUI();
renderTechniques();
initXPUI();
renderResources();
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
await loadExistingSheet(idParam, user, profile);
}
if(idParam&&!protectedBase){document.getElementById('saveBtn').disabled=true;return}
await startProtection(user,idParam);sourceHint74();
if(window.Panel57)Panel57.setup();if(window.Panel59)Panel59.setup();if(window.Panel58)Panel58.setup();
document.getElementById('saveBtn').addEventListener('click', () => saveSheet(user));
window.dispatchEvent(new Event('editor:ready'));
});
