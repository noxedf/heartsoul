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
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});p.on('dialog',d=>d.type()==='prompt'?d.accept('55'):d.accept());p.setDefaultTimeout(6500);
 await p.setViewportSize({width:320,height:890});const go=async file=>{await p.goto(base+file);await p.waitForTimeout(160)};
 try{
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push('Recurso indisponível '+r.url())});

 const sample={characterName:'Mira',ownerId:'user',level:1,attributes:{forca:10,constituicao:10,vontade:10},extraTraits:[{name:'Treino',desc:'+5 Força. +5 Vontade.'}],resources:{sanityBonus53:2,estaminaCur:4,estaminaMax:10,vigorCur:9,vigorMax:12,hp:{tronco:{cur:15,max:18},bracos:{cur:8,max:12}},armor:{tronco:{cur:8,max:20}}},inventoryItems:[{name:'Colete',qty:1,weight:7,armor:true,armorEquipped:true,armorParts:{tronco:20},gear55:{str:30,con:20,hp:{tronco:8},enchants:[{name:'Leveza',auto:true}]}},{name:'Bolsa',qty:1,weight:1,backpack:true,backpackEquipped:true,backpackBonus:5}]};
 await go('ficha-editor.html');await p.evaluate(s=>{testRecords.hsSheets.one=s;sessionStorage.setItem('records',JSON.stringify(testRecords))},sample);
 await go('ficha-editor.html?id=one');await p.waitForSelector('[data-impact551]',{state:'attached'});
 p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(30000);
 const d=p.locator('dialog[open]').last(),field=k=>d.locator('[data-k="'+k+'"]'),click=async k=>{await d.locator('[data-do="'+k+'"]').click();await p.waitForTimeout(65);console.log(k,await d.locator('output').first().textContent())};
 await p.locator('#editor57 [data-do=forms]').evaluate(b=>b.click());
 await click('new');await field('name').fill('Dracônica');
 await d.locator('#portrait57').setInputFiles({name:'teste.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')});
 await d.locator('.portrait57').waitFor();await field('mode').selectOption('Automática');
 await d.locator('summary').filter({hasText:'Custos'}).click();await field('energy').fill('2');await field('upEnergy').fill('1');await field('duration').fill('2');
 await d.locator('summary').filter({hasText:'Atributos'}).click();await field('attributes.forca').fill('5');
 await d.locator('summary').filter({hasText:'HP regional'}).click();await field('hp.tronco').fill('50');
 await d.locator('summary').filter({hasText:'Anatomia'}).click();await click('part');await field('parts.0.name').fill('Cauda');
 await d.locator('summary').filter({hasText:'Habilidades'}).click();await click('skill');await field('skills.0.name').fill('Golpe da cauda');
 check(await d.evaluate(el=>el.querySelector('main').scrollWidth<=el.querySelector('main').clientWidth+1),'mobile overflow');
 await click('save');
 check(await p.evaluate(()=>state.forms57.list[0].parts[0].name==='Cauda'),'editor');
 await p.evaluate(()=>{testRecords.hsSheets.one.forms57=state.forms57;sessionStorage.setItem('records',JSON.stringify(testRecords))});
 await go('ficha-view.html?id=one');await p.locator('[data-do=open57]').evaluate(b=>b.click());await click('on:0');
 check(await p.evaluate(()=>{const s=testRecords.hsSheets.one;return s.resources.hp.tronco.cur===65&&s.resources.vigorCur===7&&Forms57.projection(s).abilities[0].name==='Golpe da cauda'}),'activate');
 await go('ficha-view.html?id=one');await p.waitForSelector('[data-do=open57]',{state:'attached'});check(await p.locator('body').innerText().then(t=>t.includes('Dracônica')),'render');
 await go('combate.html?tipo=hs&id=one');check(await p.evaluate(()=>Forms57.projection(testRecords.hsSheets.one).attrManualBonus.forca===5),'combat');
 await go('mesa.html');
 await p.evaluate(async()=>{
 curUser={uid:'user'};curProfile={name:'Tester',role:'master'};curTable={id:'table',createdBy:'user',activeSceneId:'one'};
 liveTokens={user:{id:'user',name:'Mira',ownerId:'user',sheetId:'one'}};
 const base=db.collection;db.collection=k=>k==='hsTables'?{doc:()=>({collection:()=>({doc:()=>({get:async()=>({data:()=>liveTokens.user}),update:v=>Object.assign(liveTokens.user,v)})})})}:base(k);
 const s=testRecords.hsSheets.one;HSMargem.change(s.resources.hp,'tronco',-10);
 await Panel57.round('r2');await Panel57.round('r2');
 });
 check(await p.evaluate(()=>testRecords.hsSheets.one.resources.vigorCur===6&&liveTokens.user.hp.tronco.cur===55&&liveTokens.user.image.startsWith("data:image/jpeg")),'one charge per round');
 await p.evaluate(async()=>{
  const base=db.collection;let cursor={activeId:'user',round:2};
  liveInitiative={user:{id:'user',value:12,name:'Mira',tokenId:'user',kind:'player'}};activeInitiativeId='user';initiativeRound=2;
  const old=db.runTransaction;db.runTransaction=fn=>old(tx=>fn({...tx,set:(r,v)=>r.set(v)}));
  db.collection=k=>k==='hsTables'?{doc:()=>({collection:key=>key==='initiative'?{doc:()=>({get:async()=>({data:()=>cursor}),set:v=>cursor=v})}:base(k).doc().collection(key)})}:base(k);
  await nextInitiativeTurn();if(cursor.round!==3)throw Error('Rodada não avançou');
 });
 check(await p.evaluate(()=>{const s=testRecords.hsSheets.one;return !s.forms57.list[0].on&&s.resources.hp.tronco.cur===5&&!liveTokens.user.image&&liveTokens.user.hp.tronco.max===18&&!s.abilities?.length}),'return');
 check(!errors.length,'errors '+errors);console.log(checks,'checks passed');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
