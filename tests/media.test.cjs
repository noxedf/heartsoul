// Local code tests with a minimal DOM stub. Does not launch a browser or contact Firebase.
const fs=require('fs'), vm=require('vm'), assert=require('assert');
const root=require('path').resolve(__dirname,'..')+require('path').sep;
let count=0;
function check(condition,message){assert(condition,message);count++;}
class Element {
 constructor(){this.value='';this.style={};this.dataset={};this.handlers={};this.children={};this.innerHTML='';this.textContent='';this.hidden=false;}
 addEventListener(type,callback){this.handlers[type]=callback;}
 querySelector(selector){return this.children[selector] ||= new Element();}
 querySelectorAll(){return [];}
 focus(){} scrollIntoView(){} click(){return this.handlers.click?.();}
}
const elements={};
for(const match of fs.readFileSync(root+'ficha-editor.html','utf8').matchAll(/\bid="([^"]+)"/g))elements[match[1]]=new Element();
const document={getElementById:id=>elements[id]||(id.endsWith('58')?(elements[id]=new Element()):null),addEventListener(){},querySelector(){return new Element()}};
let saved;
const ctx={structuredClone,HS54:{forms:{},setup:()=>({load(){},read:()=>({})}),total:()=>0,describe:()=>"",projects(){}},document,URLSearchParams,clearTimeout,HSVault:{del:async()=>{},draftKey:()=>''},console,URL,TextEncoder,setTimeout:()=>{},window:{},location:{href:''},
 firebase:{firestore:{FieldValue:{serverTimestamp:()=>({timestamp:'stub'})}}},
 db:{collection:()=>({add:async payload=>{saved=JSON.parse(JSON.stringify(payload));return{id:'local-test'}},doc:()=>({get:async()=>({exists:false})})})},
 syncFolderMembership:async()=>{},collectComplementosIntoState:()=>{},cachedFolders:[],
 DATA:{races:[],backgrounds:[]},state:{abilities:[],techniques:[],inventoryItems:[],attributes:{},extraTraits:[]},
 editingSheetId:null,emptyResources:()=>({hp:{}}),escapeHtml:s=>String(s||'').replaceAll('<','&lt;').replaceAll('>','&gt;'),formatAbilityDesc:s=>s,
};
vm.createContext(ctx);
for(const el of Object.values(elements)){el.id="mock";} elements.mock58=new Element();
const forms={Ability:{load(){},read:()=>null},Technique:{load(){},read:()=>null}};
Object.assign(ctx,{updateAbilityPool(){},Editor49:{forms},Dano50:{forms,describe:()=>""},charLevel:()=>12,attrTotalValue:()=>1,attrMod:()=>0,ATTR_KEYS:[],carryCapacityMultiplier:()=>1,carryConBonus:()=>0,HSProgress:{level:Number,spent:()=>0,advance(){},read:x=>x}});
vm.runInContext(fs.readFileSync(root+"js/equip55.js","utf8"),ctx);ctx.HS55=ctx.window.HS55;
for(const [id,file] of [["HS53","testes53"],["HSMargem","margem"],["HS49","energia49"],["Dano50","dano50"],["HSProgress","progressao"]]){vm.runInContext(fs.readFileSync(root+"js/"+file+".js","utf8"),ctx);ctx[id]=ctx.window[id]}ctx.Dano50.forms=forms;
for(const filename of ['sheet-media.js','editor-abilities.js','editor-misc.js','editor-protection.js','editor-save.js']) {
 vm.runInContext(fs.readFileSync(root+'js/'+filename,'utf8'),ctx,{filename});
 if(filename==='sheet-media.js')ctx.SheetMedia=ctx.window.SheetMedia;
}
const run=source=>vm.runInContext(source,ctx);
const art='data:image/webp;base64,AAAA';
(async()=>{
 check(ctx.SheetMedia.safeSource('javascript:alert(1)')==='','Unsafe image scheme rejected');
 check(ctx.SheetMedia.safeSource('data:image/svg+xml;base64,AAAA')==='','Inline SVG rejected');
 check(ctx.SheetMedia.card(art,'<img onerror="bad">').includes('&lt;img'),'Card labels escaped');
 check(ctx.SheetMedia.card('','')==='','Legacy image-free card');
 await assert.rejects(ctx.SheetMedia.prepare({type:'text/plain',size:10}),/Escolha uma imagem/);count++;
 await assert.rejects(ctx.SheetMedia.prepare({type:'image/png',size:16*1024*1024}),/15 MB/);count++;
 ctx.initAbilitiesUI();ctx.initTechniquesUI();
 for(const [kind,collection,name] of [['Ability','abilities','Chama violeta'],['Technique','techniques','Passo da lua']]){
  elements['new'+kind+'Name'].value=name;
  elements['new'+kind+'Cost'].value='2 Mana';
  ctx.SheetMedia.setDraft(kind.toLowerCase(),art);
  elements['add'+kind+'Btn'].click();
  check(ctx.state[collection][0].image===art,kind+' created with image');
  check(ctx.SheetMedia.getDraft(kind.toLowerCase())==='',kind+' draft clears');
  ctx['start'+kind+'Edit'](0);
  check(ctx.SheetMedia.getDraft(kind.toLowerCase())===art,kind+' draft restored');
  elements['new'+kind+'Name'].value=name+' II';elements['add'+kind+'Btn'].click();
  check(ctx.state[collection][0].image===art,kind+' text-only edit retains image');
  ctx['start'+kind+'Edit'](0);ctx.SheetMedia.setDraft(kind.toLowerCase(),'');ctx['cancel'+kind+'Edit']();
  check(ctx.state[collection][0].image===art,kind+' cancel retains stored image');
  ctx['start'+kind+'Edit'](0);ctx.SheetMedia.setDraft(kind.toLowerCase(),'');elements['add'+kind+'Btn'].click();
  check(ctx.state[collection][0].image==='',kind+' explicit remove');
  ctx['start'+kind+'Edit'](0);ctx.SheetMedia.setDraft(kind.toLowerCase(),art);elements['add'+kind+'Btn'].click();
 }
 ctx.state.abilities.push({name:'Antiga',costAmount:2,costType:'Mana'});ctx.migrateAbilityCost(ctx.state.abilities[1]);ctx.renderAbilities();
 check(ctx.state.abilities[1].cost==='2 Mana','Legacy cost migration maintained');
 check(elements.abilitiesList.innerHTML.includes('ability-art'),'Editor image rendered');
 ctx.state.inventoryItems=[{name:'Cristal',qty:1,image:art}];
 check(ctx.ensureInventoryItemShape(ctx.state.inventoryItems[0]).image===art,'Inventory normalization retains image');
 elements.fCharName.value='Ayla';elements.fEnergy.value='Mana';elements.fLevel.value='12';elements.fHand.value='Destro';
 ctx.validateAll=()=>[];
 await ctx.saveSheet({uid:'test-user'});
 check(saved.abilities[0].image===art&&saved.techniques[0].image===art&&saved.inventoryItems[0].image===art,'Actual save payload retains all image types');
 check(ctx.location.href==='ficha-view.html?id=local-test','Successful save navigates to sheet');
 const validSaved=JSON.parse(JSON.stringify(saved));
 ctx.editingSheetId=null;ctx.location.href='';saved=undefined;
 ctx.SheetMedia.begin();await ctx.saveSheet({uid:'test-user'});ctx.SheetMedia.end();
 check(!saved&&elements.bottomMsg.innerHTML.includes('Aguarde'),'Save blocked while processing');
 ctx.state.history='';elements.fHistory.value='x'.repeat(860000);
 await ctx.saveSheet({uid:'test-user'});
 check(!saved&&elements.bottomMsg.innerHTML.includes('grande'),'Oversized document blocked before write');
 check(ctx.state.abilities[0].image===art,'Failed save retains pending state');
 // Real view renderer with minimal host UI callbacks, without browser/authentication.
 ctx.window.HEARTSOUL_DATA={backgrounds:[]};ctx.guardPage=()=>{};elements.content=new Element();
 ctx.HSIcons=new Proxy({},{get:()=>()=>''});ctx.renderComplementosView=()=>'';
 ctx.raceTraitNameDesc=()=>({name:'',desc:''});ctx.formatTraitBody=()=>'';ctx.fmtDate=()=>'';
 vm.runInContext(fs.readFileSync(root+'js/view.js','utf8'),ctx,{filename:'view.js'});
 ctx.wireSheetQuickNav=()=>{};
 const sheet=JSON.parse(JSON.stringify(ctx.state));sheet.characterName='Ayla';sheet.attributes={forca:2,foco:2,vontade:3,intelecto:4,destreza:3,constituicao:2};sheet.history='';
 try {ctx.renderSheet(sheet,null,false,'test',false);}catch(err){if(!elements.content.innerHTML)throw err; console.log('View host stub limitation:',err.message);}
 check(elements.content.innerHTML.includes('ability-art'),'View includes image cards');
 check(elements.content.innerHTML.includes('data-sheet-image'),'View includes image enlargement controls');
 const quickSource=fs.readFileSync(root+'js/mesa-tokens.js','utf8');
 const quickFunction=quickSource.slice(quickSource.indexOf('function ensureInventoryItemShapeQuick'),quickSource.indexOf('const CONSUMABLE_EFFECT_LABELS_Q'));
 const normalize=vm.runInNewContext(quickFunction+';ensureInventoryItemShapeQuick',{structuredClone,HS55:ctx.HS55});
 const quickItem=normalize({name:'Cristal',qty:2,image:art,description:'Uma arte antiga.'});quickItem.qty--;
 const normalizedAgain=normalize(quickItem);
 check(normalizedAgain.image===art&&normalizedAgain.description==='Uma arte antiga.'&&normalizedAgain.qty===1,'Tabletop inventory updates preserve artwork and description');
 ctx.db={collection:()=>({doc:()=>({get:async()=>({exists:true,data:()=>validSaved})})})};
 for(const fn of ['populateFormFromState','initComplementosUI','renderAttrs','updateAttrPoolDisplay','renderSkills','updateSkillPoolDisplay','renderRaceGrid','renderRaceDetail','renderBackgroundDetail','renderTraitCategories','renderChosenTraits','updateTraitPoolDisplay','renderResources','updateXpHint'])ctx[fn]=()=>{};
 await ctx.loadExistingSheet('local-test',{uid:'test-user'},{role:'player'});
 check(ctx.state.abilities[0].image===art&&ctx.state.techniques[0].image===art&&ctx.state.inventoryItems[0].image===art,'Actual load path restores all images from saved record');
 for(const file of fs.readdirSync(root+'js'))if(file.endsWith('.js')){new vm.Script(fs.readFileSync(root+'js/'+file,'utf8'),{filename:file});count++;}
 console.log(JSON.stringify({passed:count,scope:'Local code tests; DOM and Firebase mocked; no browser rendering or live Firebase writes.'}));
})().catch(e=>{console.error(e);process.exit(1)});
