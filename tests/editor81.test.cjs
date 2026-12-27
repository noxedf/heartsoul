const {JSDOM}=require('jsdom'),vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=process.env.BENCH_ROOT||require('node:path').resolve(__dirname,'..');
const records={hsUsers:{a:{name:'Teste',role:'player'}},hsSheets:{one:{ownerId:'a',characterName:'Ayla',level:1,energyType:'Aura',resources:{energyXP:3000},journey59:{records:[{name:'Ferreiro',tab:2,grade:'IV',site:'Convencional'}]}}}};
function collection(k){
 const r=records[k]??={};
 const doc=id=>({id,get:async()=>({id,exists:!!r[id],data:()=>structuredClone(r[id])}),set:async v=>{r[id]=v},delete:async()=>{delete r[id]}});
 const q={doc,where:()=>q,orderBy:()=>q,get:async()=>{const docs=await Promise.all(Object.keys(r).map(id=>doc(id).get()));return {docs,forEach:f=>docs.forEach(f)}}};
 return q
}
async function run(){
 const dom=new JSDOM(fs.readFileSync(root+'/ficha-editor.html','utf8'),{url:'https://test.local/ficha-editor.html?id=one',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window,d=w.document,u={uid:'a'},auth={currentUser:u,onAuthStateChanged:f=>setTimeout(()=>f(u),0)};
 Object.assign(w,{ResizeObserver:class{observe(){}},structuredClone,TextEncoder,fetch:async()=>({ok:true,json:async()=>[]}),matchMedia:()=>({matches:true,addEventListener(){}}),firebase:{initializeApp(){},auth:()=>auth,firestore:()=>({collection})}});
 Object.defineProperty(w.crypto,'subtle',{value:crypto.subtle});
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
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
 const el=id=>d.getElementById(id);
 assert.equal(el('fCharName').value,'Ayla');
 assert.match(el('jobs81').textContent,/Ferreiro.*\+5/);
 assert.match(el('e49profile').textContent,/Mestre/);
 assert.equal(el('add81'),null);el('fCharName').value='Ayla II';el('fCharName').dispatchEvent(new w.Event('input',{bubbles:true}));
 await new Promise(r=>setTimeout(r,1300));
 const key=w.HSVault.draftKey('a','one'),draft=await w.HSVault.read(key);
 assert.doesNotMatch(w.Prof81.view(draft.data),/Conhecimento|Oficina/);assert.equal(draft.data.characterName,'Ayla II');
 await w.HSVault.del(key);assert.equal(await w.HSVault.read(key),null);
 assert.equal(d.querySelectorAll('.trait-pick').length,0);
 d.querySelector('[data-cat-toggle]').click();assert.ok(d.querySelector('.trait-pick'));
 el('manage81').click();assert.ok(d.querySelector('#record59 [data-k="grade"]'));
 const dlg=d.querySelector('dialog[open]'),field=k=>dlg.querySelector('[data-k="'+k+'"]');
 w.HTMLElement.prototype.scrollIntoView=function(){};
 assert.equal(field('site'),null);
 field('name').value='Costura';field('grade').value='III';await dlg.act('record');
 await dlg.act('tab','7');
 assert.equal(field('site').value,'Sem oficina (0)');
 field('prof').selectedIndex=1;field('die').value=13;
 await dlg.act('craft');assert.match(dlg.querySelector('output').textContent,/Costura · 16 · Refinada/);
 field('site').value='Avançado';await dlg.act('craft');assert.match(dlg.querySelector('output').textContent,/Costura · 18/);
 field('site').value='Sem oficina (0)';field('item').value='Capa';await dlg.act('create');
 dlg.close=()=>dlg.remove();await dlg.act('save');
 assert.match(el('jobs81').textContent,/Costura/);
 assert.doesNotMatch(el('jobs81').textContent,/Oficina/);
 await w.HSCloud.setItem('pref','abc');assert.equal(records['hsPrivate/a/preferences'].kpref.value,'abc');
 const session=JSON.stringify(['session14','a','folder']);
 await Promise.all(['a','b','c'].map(v=>w.HSCloud.setItem(session,v)));
 assert.equal(records['hsPrivate/a/sessions'][w.HSCloud.id(session)].value,'c');
 await w.HSCloud.removeItem(session);assert.equal(w.HSCloud.getItem(session),null);
 w.close()
}
run().catch(e=>{console.error(e);process.exit(1)})
