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
 hsSheets:{one:{characterName:'Ayla',inventoryItems:[{name:'Lâmina',qty:1,weaponDice50:'2d12'}],raceName:'Elfa',ownerId:'user',level:1,xp:10,attributes:{forca:1,destreza:1,vontade:1},abilities:[{name:'Luz',flow49:{energy:40,stamina:0,mode:'comp',unit:1,pay:'estamina',rate:2,cc:2,ccs:1,sustain:true,upkeep:0,breath:0},desc:'Feixe de energia'}],resources:{hp:{tronco:{cur:14,max:15}},energyXP:3000,estaminaCur:218,estaminaMax:218,vigorCur:25,vigorMax:100}}},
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

 await go('combate.html?tipo=hs&id=one');
 const body=()=>p.innerText('#fight14');
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'combat width');
 await p.selectOption('#inv50','0');check(await p.inputValue('#base50')==='2d12','weapon from inventory');
 await p.fill('#base50','10');await p.fill('#mod50','3');await p.fill('#bonus50','2');
 await p.selectOption('#mode50','seq');await p.fill('#hits50','2');await p.fill('#crits50','1');
 await p.click('#out50 button');
 check((await body()).includes('= 30 / 2º · 10 + 0 = 10'),'sequence');
 await p.selectOption('#mode50','ind');await p.click('#out50 button');
 check((await body()).includes('= 15 / 2º · 10 + 5 = 15'),'independent');
 await p.selectOption('#mode50','story');await p.check('#single50');await p.click('#out50 button');
 check((await p.innerText('#damage50 [role=status]')).endsWith('= 30'),'narrative');
 await p.selectOption('#source50','1');check(await p.inputValue('#base50')==='1d4','unarmed');
 const add=async(name,rank,dice,turns)=>{
 await p.fill('#name50',name);await p.selectOption('#kind50','system');await p.selectOption('#rank50',String(rank));
 if(rank===3||rank===4)check(await p.inputValue('#dice50')===(rank===3?'1d8':'1d12')&&await p.inputValue('#turns50')===(rank===3?'3':'4'),'severity');
 await p.fill('#dice50',dice);await p.fill('#turns50',turns);await p.click('#dot50 button')
 };
 await add('Veneno',4,'2','1');await add('veneno',3,'1','2');await add('Queimadura',1,'1','1');
 check(await p.locator('[data-stop50]').count()===2&&(await body()).includes('Tronco · 14 / 15'),'no immediate or duplicate damage');
 await p.click('#next14');check((await body()).includes('Tronco · 11 / 15'),'stack and strongest');
 await p.reload();await p.click('#next14');check((await body()).includes('Tronco · 9 / 15')&&await p.locator('[data-stop50]').count()===0,'expiration and persistence');
 await p.fill('#amount14','9');await p.click('[data-minus="0"]');
 await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>k.includes('fight14'));const m=JSON.parse(localStorage[k]);m.bars[0].margin='stable';localStorage[k]=JSON.stringify(m)});
 await p.reload();await add('Toxina',1,'5','2');await p.click('#next14');
 check((await body()).includes('Tronco · -5 / 15')&&(await body()).includes('Margem Distante'),'stable to pending');
 await p.click('#next14');check((await body()).includes('Morte definitiva'),'death');
 await go('ficha-editor.html');await p.waitForSelector('#stage47');
 const inv=await p.evaluate(()=>{
 const el=document.querySelector('[data-weapon50]');el.value='2d12';el.dispatchEvent(new Event('input'));
 return ensureInventoryItemShape(state.inventoryItems[0]).weaponDice50
 });
 check(inv==='2d12','inventory saved');
 const saved=await p.evaluate(()=>{
 const el=document.getElementById('damageAbility');el.open=true;
 const preset=el.querySelector('[data-d=preset]');preset.value='8';preset.dispatchEvent(new Event('change'));
 document.getElementById('newAbilityName').value='Onda';document.getElementById('addAbilityBtn').click();startAbilityEdit(0);
 return [state.abilities[0]?.damage50,Dano50.forms.Ability.read()]
 });
 check(saved[0]?.dice==='8d30'&&saved[1]?.dice==='8d30','ability edit');
 await go('livro-de-regras.html#/mecanicas-combate');await p.waitForSelector('.e49book table');
 check((await p.locator('.e49book table').count())>=4,'tables');
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'book fits');
 check(errors.length===0,'no page errors '+errors);console.log(checks,'checks passed');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
