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
 const list=w.HEARTSOUL_DATA.backgrounds,book=JSON.parse(fs.readFileSync(root+'/regras.json')).find(c=>c.id==='antecedentes').subsections;
 assert.equal(list.length,100);
 assert.equal(list.filter(b=>b.kitCash86).length,11);
 for(const [i,b] of list.entries()){
  assert.equal(book[i].id,b.id);
  assert.ok(!('talent' in b)&&!('vantagens' in b)&&!('talent' in book[i]));
  assert.equal(b.cash86,book[i].cash86);
  assert.ok(b.cash86>b.kitCash86&&b.kitCash86>=0);
  assert.equal(new Set(b.skills).size,8);
  assert.equal(Object.values(w.parseAttrBonusesFromText(b.atributos)).reduce((a,b)=>a+b,0),4,b.name);
  assert.ok(!('knowledge' in b));
 }
 const choose=id=>{el('fBackground').value=id;fire(el('fBackground'),'change')};
 const select=mode=>click('[name=start86][value='+mode+']');
 const balance=()=>get('Panel59.worth(state.resources.economy)');
 const names=()=>[...get("state.inventoryItems.map(i=>i.name).filter(Boolean)")];
 get("state.resources.economy.bronze=3");
 choose('ante-comerciante-viajante');
 assert.equal(balance(),3);assert.deepEqual(names(),[]);
 select('cash');assert.equal(balance(),153);assert.deepEqual(names(),[]);
 select('kit');assert.equal(balance(),33);assert.equal(names().length,2);
 get('renderBackgroundDetail()');assert.equal(balance(),33);
 select('none');assert.equal(balance(),3);assert.deepEqual(names(),[]);
 select('cash');get('Panel59.cash(state,-100)');select('none');
 assert.equal(get('state.start86.mode'),'cash');assert.equal(balance(),53);
 get('Panel59.cash(state,100)');
 choose('');assert.equal(balance(),3);
 get("state.skills.push({name:'Mineração',points:2})");
 choose('ante-ferreiro-de-aldeia');
 assert.deepEqual(errors,[]);
 assert.equal(get('state.journey59.knowledge81'),undefined);
 assert.equal(get('state.journey59.records[0].name'),'Forja');
 click('[data-bgskill="Mineração"]');click('[data-bgskill="Reparação"]');
 assert.equal(get("state.skills.find(x=>x.name==='Mineração').points"),3);
 assert.equal(d.querySelectorAll('[data-bgskill]:disabled').length,6);
 el('search85').value='medico';fire(el('search85'));
 assert.equal(el('fBackground').value,'ante-ferreiro-de-aldeia');
 assert.ok([...el('fBackground').options].some(o=>o.text==='Médico de Próteses Arcanas'));
 el('clear85').click();select('kit');assert.equal(balance(),3);
 get("state.journey59.records[0].grade='III';state.inventoryItems.find(x=>x.name==='Martelo de ferreiro').weight=2;state.inventoryItems=state.inventoryItems.map(ensureInventoryItemShape)");
 choose('ante-medico');
 assert.equal(get("state.skills.find(x=>x.name==='Mineração').points"),2);
 assert.equal(get("state.inventoryItems.filter(i=>i.name==='Avental de couro').length"),0);
 assert.deepEqual(names(),[]);
 choose('ante-ferreiro-de-aldeia');select('kit');get('renderBackgroundDetail()');
 assert.equal(get("state.inventoryItems.find(i=>i.name==='Martelo de ferreiro').weight"),2);
 select('cash');assert.deepEqual(names(),[]);assert.equal(balance(),83);
 select('kit');assert.equal(balance(),3);
 assert.equal(get('state.journey59.records.length'),1);
 assert.equal(get('state.journey59.records[0].grade'),'III');
 assert.equal(get('state.journey59.knowledge81'),undefined);
 assert.equal(get("state.inventoryItems.filter(i=>i.name==='Martelo de ferreiro').length"),1);
 get("editingSheetId='one';state.inventoryItems=[]");
 choose('ante-programador');assert.equal(get('state.inventoryItems.length'),0);assert.equal(balance(),3);assert.equal(d.querySelector('[name=start86]'),null);
 assert.deepEqual(errors,[]);w.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
