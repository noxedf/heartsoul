// Integration tests for the unified portal. Firebase is mocked: no real accounts or writes.
const {chromium}=require('playwright');
const bin=require('@sparticuz/chromium').default;
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');let checks=0;
const check=(value,message)=>{assert.ok(value,message);checks++;};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://local');let rel=decodeURIComponent(u.pathname).replace(/^\/portal\//,'');if(rel.endsWith('/'))rel+='index.html';const p=path.resolve(root,rel);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end('Not found');return;}const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};res.setHeader('Content-Type',mime[path.extname(p)]||'text/plain');res.end(fs.readFileSync(p));});
const authModule=`export const getAuth=()=>({currentUser:null});export const onAuthStateChanged=(a,fn)=>{setTimeout(()=>fn(null),0);return()=>{}};export const GoogleAuthProvider=class{};export const signInWithEmailAndPassword=async()=>{throw {code:'auth/invalid-credential'}};export const createUserWithEmailAndPassword=signInWithEmailAndPassword;export const sendPasswordResetEmail=async()=>{};export const signInWithPopup=signInWithEmailAndPassword;export const signOut=async()=>{};`;
const firestoreModule=['initializeFirestore','memoryLocalCache','doc','getDoc','setDoc','updateDoc','deleteDoc','collection','query','where','onSnapshot','runTransaction'].map(k=>`export const ${k}=()=>({});`).join('\n');
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/portal/';
 const b=await chromium.launch({executablePath:await bin.executablePath(),args:bin.args});
 const ctx=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{
 const u={uid:'user',displayName:'Luna'},au={currentUser:u,onAuthStateChanged(fn){setTimeout(()=>fn(u),5)}};
 const data=window.testRecords=JSON.parse(sessionStorage.getItem('records')||'null')||{
 hsUsers:{user:{name:'Luna',role:'master'}},users:{user:{name:'Luna',role:'player'}},
 hsSheets:{one:{characterName:'Ayla',inventoryItems:[{name:'Lâmina',qty:1,weaponDice50:'2d12'}],raceName:'Elfa',ownerId:'user',level:1,xp:10,attributes:{forca:1,destreza:1,vontade:1},abilities:[{name:'Luz',flow49:{energy:40,stamina:0,mode:'comp',unit:1,pay:'estamina',rate:2,cc:2,ccs:1,sustain:true,upkeep:0,breath:0},desc:'Feixe de energia'}],resources:{hp:{tronco:{cur:14,max:15},braco_esq:{cur:30,max:30}},energyXP:3000,estaminaCur:218,estaminaMax:218,vigorCur:25,vigorMax:100}}},
 shFichas:{two:{ownerUid:'user',ownerName:'Luna',json:JSON.stringify({nome:'Yang Li',raca:'Shinigami',nivel:5,prof:{kido:700},attrs:{esp:{b:20,x:0}},res:{hp:{m:40,a:35},rei:{a:120,m:null}},cat:{hado:[{i:4,n:''}]}})}},
 hsTables:{table:{name:'A cidade perdida',createdBy:'user'}}};
 function persist(){sessionStorage.setItem('records',JSON.stringify(data))}
 const coll=name=>{
 const rows=data[name]||{};
 function doc(id='new'){return {id,async get(){return {id,exists:!!rows[id],data:()=>structuredClone(rows[id])}},async set(x){rows[id]=x;persist()},async update(x){Object.assign(rows[id],x);persist()},async delete(){delete rows[id];persist()}}}
 const docs=Object.keys(rows).map(id=>({id,data:()=>structuredClone(rows[id])}));
 const q={doc,onSnapshot(fn){fn({forEach:cb=>docs.forEach(cb)});return ()=>{}},where(){return q},orderBy(){return q},limit(){return q},add:async x=>{await doc().set(x);return doc()},get:async()=>({docs,empty:!docs.length,forEach:fn=>docs.forEach(fn)})};
 return q;
 };
 const fs=()=>({collection:coll,collectionGroup:coll,runTransaction:fn=>fn({get:r=>r.get(),update:(r,x)=>r.update(x),delete:r=>r.delete()})});
 fs.FieldValue={serverTimestamp:()=>({seconds:100})};const auth=()=>au;window.firebase={initializeApp(){},auth,firestore:fs};
 });
 await ctx.route(/^https:/,r=>{
 const u=new URL(r.request().url());if(u.hostname==='127.0.0.1')return r.continue();
 let body='';
 if(u.pathname.endsWith('/firebase-app.js'))body='export const initializeApp=()=>({});';
 if(u.pathname.endsWith('/firebase-auth.js'))body=authModule.replace('fn(null)','fn({uid:"user",email:"demo@localhost"})');
 if(u.pathname.endsWith('/firebase-firestore.js'))body=firestoreModule.replace('getDoc=()=>({})','getDoc=async()=>({data:()=>({name:"Luna",role:"player"})})').replace('onSnapshot=()=>({})','onSnapshot=(q,fn)=>{setTimeout(()=>fn({docChanges:()=>Object.entries(window.testRecords.shFichas).map(([id,x])=>({type:"added",doc:{id,data:()=>x,metadata:{}}}))}),10);return ()=>{}}').replace('runTransaction=()=>({})','runTransaction=async(db,fn)=>fn({get:async()=>({exists:()=>true,data:()=>window.testRecords.shFichas.two}),update:(ref,x)=>Object.assign(window.testRecords.shFichas.two,x)})');
 return r.fulfill({body,contentType:'application/javascript'});
 });
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});p.on('dialog',d=>console.log(d.message()));p.on('dialog',d=>d.type()==='prompt'?d.accept('55'):d.accept());p.setDefaultTimeout(6500);
 await p.setViewportSize({width:320,height:890});const go=async file=>{await p.goto(base+file);await p.waitForTimeout(160)};
 try{
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push('Recurso indisponível '+r.url())});

 const sample={characterName:'Mira',ownerId:'user',level:1,attributes:{forca:10,constituicao:10,vontade:10},extraTraits:[{name:'Treino',desc:'+5 Força. +5 Vontade.'}],resources:{sanityBonus53:2,estaminaCur:4,estaminaMax:10,vigorCur:9,vigorMax:12,hp:{tronco:{cur:15,max:18},bracos:{cur:8,max:12}},armor:{tronco:{cur:8,max:20}}},inventoryItems:[{name:'Colete',qty:1,weight:7,armor:true,armorEquipped:true,armorParts:{tronco:20},gear55:{str:30,con:20,hp:{tronco:8},enchants:[{name:'Leveza',auto:true}]}},{name:'Bolsa',qty:1,weight:1,backpack:true,backpackEquipped:true,backpackBonus:5}]};
 await go('mesa.html');p.setDefaultTimeout(18000);
 await p.evaluate(s=>{
 curUser={uid:'user'};curProfile={name:'Tester',role:'master'};curTable={id:'table',createdBy:'user',activeSceneId:'one'};
 liveTokens={user:{id:'user',name:'Mira',ownerId:'user',sheetId:'one'}};
 const records=window.records56={hsSheets:{one:s},hsNpcTemplates:{},tokens:{},initiative:{}};
 let serial=0;
 const collection=k=>{const a=records[k];return {
 where:()=>({get:async()=>({docs:Object.keys(a).map(id=>({id,data:()=>a[id]}))})}),
 add:async v=>{a[++serial]=v},
 doc:(id=String(++serial))=>({id,collection,get:async()=>({exists:!!a[id],data:()=>structuredClone(a[id])}),delete:()=>{delete a[id];if(k==='tokens')delete liveTokens[id]},set:v=>{a[id]=v;if(k==='tokens')liveTokens[id]={id,...v}},update:v=>{for(const [key,x] of Object.entries(v))a[id][key]=x?.inc!=null?(a[id][key]||0)+x.inc:x}})
 }};
 const batch=()=>({delete:r=>r.delete(),get:r=>r.get(),set:(r,v)=>r.set(v),update:(r,v)=>r.update(v),commit:async()=>{}});
 Object.assign(db,{collection,batch,runTransaction:f=>f(batch())});firebase.firestore.FieldValue.increment=inc=>({inc});
 s.energyType='Aura';s.resources.energyXP=100;return Panel59.open('one');
 },sample);
 const d=p.locator('dialog[open]').last(),click=async x=>{await d.locator('[data-do="'+x+'"]').click();await p.waitForTimeout(90);console.log(x,await d.locator('output').first().textContent())},field=k=>d.locator('[data-k="'+k+'"]');
 await field('value').fill('1478');await click('cash');
 await click('tab:2');await field('name').fill('Forja');await field('grade').selectOption('V');await click('record');await click('tab:7');await field('site').selectOption('Avançado');
 await field('die').fill('16');await field('item').fill('Espada');await click('create');
 await click('tab:3');await click('travel');
 await click('tab:4');await field('food').fill('3');await field('water').fill('6');await click('consume');
 await click('tab:5');await field('nameSkill').fill('Forjamento');await field('pp').fill('55');await field('teacher').fill('5');await click('train');
 await click('tab:6');await field('name').fill('Reino');await field('rep').selectOption('3');await click('record');
 assert.equal(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
 await d.locator('[data-do="save"]').click();await p.waitForTimeout(200);
 const y=await p.evaluate(()=>records56.hsSheets.one);
 assert.equal(y.skills[0].trained59,1);assert.equal(y.journey59.food,2);assert.equal(y.journey59.effort,1);assert.equal(y.inventoryItems.at(-1).quality50,'Superior');assert.equal(y.journey59.records[1].rep,'3');assert.equal(y['resources.economy'].ouro,4);
 await go('ficha-editor.html');await p.waitForSelector('#stage47');
 assert.deepEqual(await p.evaluate(()=>[ATTR_KEYS.length,attrPoolMax(),attrMod(1),attrMod(5),HSProgress.cap(5),parseAttrBonusesFromText('−2 Velocidade. +1 Carisma. +2 Destreza em testes de precisão.')]),[8,24,0,1,15,{velocidade:-2,carisma:1}]);
 await p.evaluate(()=>document.querySelector('[data-do=journey59]').click());await click('tab:5');await field('nameSkill').fill('Forjamento');await field('pp').fill('60');await click('train');await d.locator('[data-do="save"]').click();
 assert.deepEqual(await p.evaluate(()=>[state.skills[0].points,skillPoolSpent()]),[1,0]);
 assert.deepEqual(errors,[]);console.log('Jornada 59 OK');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
