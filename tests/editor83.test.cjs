const {JSDOM}=require('jsdom'),vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=process.env.BENCH_ROOT||require('node:path').resolve(__dirname,'..');
const records={hsUsers:{a:{name:'Teste',role:'player'}},hsSheets:{one:{ownerId:'a',characterName:'Ayla',level:1,energyType:'Aura',resources:{energyXP:3000},journey59:{records:[{name:'Ferreiro',tab:2,grade:'IV',site:'Convencional'}]}}}};
function collection(k){
 const r=records[k]??={};
 const doc=id=>({id,get:async()=>({id,exists:!!r[id],data:()=>structuredClone(r[id])}),set:async v=>{r[id]=v},delete:async()=>{delete r[id]}});
 const q={doc,add:async value=>{r.created=structuredClone(value);return doc('created')},where:()=>q,orderBy:()=>q,get:async()=>{const docs=await Promise.all(Object.keys(r).map(id=>doc(id).get()));return {docs,forEach:f=>docs.forEach(f)}}};
 return q
}
async function run(reopen=false){
 const dom=new JSDOM(fs.readFileSync(root+'/ficha-editor.html','utf8'),{url:'https://test.local/ficha-editor.html',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document,u={uid:'a'},auth={currentUser:u,onAuthStateChanged:f=>setTimeout(()=>f(u),0)};
 Object.assign(w,{ResizeObserver:class{observe(){}},structuredClone,TextEncoder,fetch:async()=>({ok:true,json:async()=>[]}),matchMedia:()=>({matches:true,addEventListener(){}}),firebase:{initializeApp(){},auth:()=>auth,firestore:()=>({collection})}});
 Object.defineProperty(w.crypto,'subtle',{value:crypto.subtle});
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.firebase.firestore.FieldValue={serverTimestamp:()=>({seconds:123})};
 w.confirm=()=>true;w.HTMLElement.prototype.scrollIntoView=function(){};
 const ready=new Promise(resolve=>w.addEventListener('editor:ready',resolve));
 const scripts=Array.from(d.scripts).filter(x=>x.src.startsWith('https://test.local/')).sort((a,b)=>a.defer-b.defer);
 for(const tag of scripts){
  Object.defineProperty(d,"currentScript",{value:tag,configurable:true});
  const path=new URL(tag.src).pathname;
  vm.runInContext(fs.readFileSync(root+path,'utf8'),dom.getInternalVMContext(),{filename:path});
 }
 w.HSMenu84.ask=async()=>true;
 const timer=setTimeout(()=>{throw Error('Editor não carregou')},5000);
 await ready;clearTimeout(timer);
 console.log('Elementos:',d.querySelectorAll('*').length,'Traços montados:',d.querySelectorAll('.trait-pick').length);
 if(process.env.BENCH_ROOT)return w.close();
 w.HTMLElement.prototype.scrollIntoView=function(){};
 const el=id=>d.getElementById(id),fire=(x,t='input')=>x.dispatchEvent(new w.Event(t,{bubbles:true})),get=code=>vm.runInContext(code,dom.getInternalVMContext());
 const errors=[];w.addEventListener('error',e=>errors.push(e.message));w.alert=msg=>errors.push(msg);
 const click=selector=>{const n=d.querySelector(selector);assert.ok(n,selector);n.click()};
 if(reopen){
  assert.equal(w.Editor82.current,'step-5');
  assert.equal(el('newAbilityName').value,'Pulso concentrado');
  assert.equal(el('newTechniqueName').value,'Corte em arco');
  assert.equal(el('newTechniqueDesc').value,'Corte personalizado');
  assert.equal(el('newTechniqueDesc58').value,'Proteção de mão');
  assert.equal(get('state.abilities.length'),0);
  assert.ok(w.Editor82.commit());
  assert.equal(get('state.abilities[0].pointCost'),0);
  assert.equal(get('state.abilities[0].flow49.energy'),3);
  assert.equal(get('state.abilities[0].damage50.dice'),'1d6');
  assert.equal(get('state.techniques[0].damage50.weapon'),true);
  assert.equal(get('state.techniques[0].damage50.dice'),'1d4');
  assert.equal(get('state.techniques[0].desc'),'Corte personalizado');
  assert.deepEqual(errors,[]);w.close();return
 }
 el('fCharName').value='Lia';fire(el('fCharName'));el('fEnergy').value='Aura';fire(el('fEnergy'),'change');
 el('remaining83').click();assert.equal(w.Editor82.current,'step-6');
 w.Editor82.jump('step-1');
 el('starter83').open=true;
 const apply='#starter83 .row82:last-child button:first-child';
 for(const b of d.querySelectorAll('#starter83 .row82:first-of-type button')){
  b.click();click(apply);
  assert.equal(get('attrPoolSpent()'),24);assert.equal(get('skillPoolSpent()'),6);
  assert.ok(get('Math.max(...Object.values(state.attributes))<=HSProgress.cap(charLevel())'));
  assert.equal(get('state.energyType'),'Aura');
  click('#starter83 .row82:last-child button:last-child');
  assert.equal(get('attrPoolSpent()'),0);assert.equal(get('skillPoolSpent()'),0);
 }
 el('fLevel').value=2;fire(el('fLevel'),'change');
 w.Editor82.jump('step-5');
 for(const t of ['Ability','Technique']){
  const root='.area82:not(.off82) ';
  if(t==='Technique')click('.tabs82 button:last-child');
  const models=d.querySelectorAll(root+'.templatesGrid83 button');assert.equal(models.length,4);
  for(const b of models){
   b.click();await new Promise(r=>setImmediate(r));assert.ok(el('new'+t+'Name').value);assert.ok(el('new'+t+'ActionType').value);assert.ok(el('new'+t+'Desc').value);
   assert.ok(get("Editor49.forms."+t+".read()!==undefined"));
  }
  models[0].click();await new Promise(r=>setImmediate(r));
 }
 el('newTechniqueDesc').value='Corte personalizado';el('newTechniqueDesc58').value='Proteção de mão';fire(el('newTechniqueDesc58'));
 await new Promise(r=>setTimeout(r,1450));
 const draft=await w.HSVault.read(w.HSVault.draftKey('a',null));
 assert.equal(draft.data.pending83.Ability.name,'Pulso concentrado');
 assert.deepEqual(errors,[]);w.close();await run(true)
}
run().catch(e=>{console.error(e);process.exit(1)})
