const {JSDOM}=require('jsdom'),vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=process.env.BENCH_ROOT||require('node:path').resolve(__dirname,'..');
const records={hsUsers:{a:{name:'Teste',role:'player'}},hsSheets:{one:{ownerId:'a',characterName:'Ayla',level:1,energyType:'Aura',resources:{energyXP:3000},journey59:{records:[{name:'Ferreiro',tab:2,grade:'IV',site:'Convencional'}]}}}};
function collection(k){
 const r=records[k]??={};
 const doc=id=>({id,get:async()=>({id,exists:!!r[id],data:()=>structuredClone(r[id])}),set:async v=>{r[id]=v},delete:async()=>{delete r[id]}});
 const q={doc,add:async value=>{r.created=structuredClone(value);return doc('created')},where:()=>q,orderBy:()=>q,get:async()=>{const docs=await Promise.all(Object.keys(r).map(id=>doc(id).get()));return {docs,forEach:f=>docs.forEach(f)}}};
 return q
}
async function run(){
 const dom=new JSDOM(fs.readFileSync(root+'/ficha-editor.html','utf8'),{url:'https://test.local/ficha-editor.html',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document,u={uid:'a'},auth={currentUser:u,onAuthStateChanged:f=>setTimeout(()=>f(u),0)};
 Object.assign(w,{ResizeObserver:class{observe(){}},structuredClone,TextEncoder,fetch:async()=>({ok:true,json:async()=>[]}),matchMedia:()=>({matches:true,addEventListener(){}}),firebase:{initializeApp(){},auth:()=>auth,firestore:()=>({collection})}});
 Object.defineProperty(w.crypto,'subtle',{value:crypto.subtle});
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.firebase.firestore.FieldValue={serverTimestamp:()=>({seconds:123})};
 const ready=new Promise(resolve=>w.addEventListener('editor:ready',resolve));
 const scripts=Array.from(d.scripts).filter(x=>x.src.startsWith('https://test.local/')).sort((a,b)=>a.defer-b.defer);
 for(const tag of scripts){
  Object.defineProperty(d,"currentScript",{value:tag,configurable:true});
  const path=new URL(tag.src).pathname;
  vm.runInContext(fs.readFileSync(root+path,'utf8'),dom.getInternalVMContext(),{filename:path});
 }
 const timer=setTimeout(()=>{throw Error('Editor não carregou')},5000);
 await ready;clearTimeout(timer);
 console.log('Elementos:',d.querySelectorAll('*').length,'Traços montados:',d.querySelectorAll('.trait-pick').length);
 if(process.env.BENCH_ROOT)return w.close();
 w.HTMLElement.prototype.scrollIntoView=function(){};
 const el=id=>d.getElementById(id),fire=(x,t='input')=>x.dispatchEvent(new w.Event(t,{bubbles:true})),get=code=>vm.runInContext(code,dom.getInternalVMContext());
 const errors=[];w.addEventListener('error',e=>errors.push(e.message));w.alert=msg=>errors.push(msg);
 const click=selector=>{const n=d.querySelector(selector);assert.ok(n,selector);n.click()};
 assert.equal(w.Editor82.current,'step-1');
 await w.saveSheet(u);
 assert.ok(el('bottomMsg').querySelector('button'));
 assert.equal(records.hsSheets.created,undefined);
 el('fCharName').value='Iara';fire(el('fCharName'));
 el('fEnergy').value='Mana';fire(el('fEnergy'),'change');
 click('#step-1 .footer82 button:last-child');assert.equal(w.Editor82.current,'step-2');
 el('roll82').click();assert.ok(get('state.resources.estaminaDie && state.resources.vigorDie'));
 assert.ok(el('roll82').disabled);
 w.Editor82.jump('step-3');
 click('.attr82 button');assert.equal(get('attrPoolSpent()'),24);
 click('.attr82 button:last-child');assert.equal(get('attrPoolSpent()'),0);
 click('.attr82 button');
 w.Editor82.jump('step-4');click('#skills82 button');assert.equal(get('state.skills.length'),1);
 w.Editor82.jump('step-6');click('[data-race="raca-humano"]');click('[data-opt="0"]');click('[data-opt="1"]');
 if(d.querySelector('[data-variant]'))click('[data-variant]');
 w.Editor82.jump('step-7');click('[data-cat-toggle="physical_malign"]');click('.trait-pick[data-cat="physical_malign"]');
 w.Editor82.jump('step-5');click('.primary82 button');
 el('newAbilityName').value='Raio';el('newAbilityDesc').value='Atinge um alvo.';
 const energy=d.querySelector('.grid82 [data-param="energy"]');energy.value=4;fire(energy);
 const dice=d.querySelector('.grid82 [data-d="dice"]');dice.value='2d6';fire(dice);
 el('addAbilityBtn').click();
 assert.deepEqual(errors,[]);
 assert.equal(get('state.abilities[0].damage50.dice'),'2d6');assert.equal(get('state.abilities[0].flow49.energy'),4);
 assert.equal(get('state.abilities[0].actionType'),'Ação Principal');
 click('[data-copy82]');el('newAbilityName').value='Raio II';el('addAbilityBtn').click();
 assert.equal(get('state.abilities.length'),2);
 click('[data-edit-ability="0"]');assert.equal(energy.value,'4');assert.equal(dice.value,'2d6');
 el('newAbilityName').value='Faísca';el('addAbilityBtn').click();assert.equal(get('state.abilities[0].name'),'Faísca');
 click('.tabs82 button:last-child');el('newTechniqueName').value='Corte';assert.ok(w.Editor82.commit());assert.equal(get('state.techniques.length'),1);
 get('collectFormIntoState()');assert.deepEqual([...get('validateAll()')],[]);
 click('.guide82 button');assert.equal(w.Editor82.current,null);click('.guide82 button');assert.equal(w.Editor82.current,'step-5');
 el('fBackground').value='ante-ferreiro-de-aldeia';fire(el('fBackground'),'change');
 click('[name=start86][value=kit]');
 click('[data-bgskill="Forjamento"]');
 el('newAbilityName').value='Muralha';energy.value=3;
 await w.saveSheet(u);
 const saved=records.hsSheets.created;
 assert.ok(saved,el('bottomMsg').textContent);
 assert.equal(saved.start86.mode,'kit');
 assert.equal(saved.applied85,'ante-ferreiro-de-aldeia');
 assert.equal(saved.journey59.knowledge81,undefined);
 assert.ok(saved.inventoryItems.some(i=>i.name==='Martelo de ferreiro'&&!i.origin85));
 assert.equal(saved.backgroundSkills[0],'Forjamento');
 assert.equal(saved.abilities.length,3);
 assert.equal(saved.abilities[2].name,'Muralha');
 assert.equal(saved.abilities[2].flow49.energy,3);
 assert.equal(saved.techniques[0].name,'Corte');
 assert.equal(saved.energyType,'Mana');assert.equal(saved.raceOptionalTraits.length,2);
 assert.deepEqual(errors,[]);w.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
