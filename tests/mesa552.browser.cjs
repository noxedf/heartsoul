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
 const editor=await p.evaluate(()=>[inventoryTotalWeight(),carryCapacity(),sanityMax(),state.resources.armor.tronco.cur,document.querySelector('[data-impact551]').textContent]);
 check(editor.slice(0,4).join()==='6,55,15,8','editor '+editor);
 check(await p.evaluate(()=>{
   const c=document.querySelector('#vigorBoxCurInput'),m=document.querySelector('#vigorBoxMaxInput');
   c.value='999';c.dispatchEvent(new Event('change'));
   if(+c.value!==12)return false;
   m.value='4';m.dispatchEvent(new Event('change'));
   return state.resources.vigorCur===4&&+c.value===4
 }),'limite no editor antigo');
 await go('ficha-view.html?id=one');await p.waitForSelector('.gauge-san',{state:'attached'});
 const view=await p.evaluate(()=>[document.querySelector('.weight-summary').textContent,document.querySelector('.gauge-san .gauge-num').textContent,document.querySelector('.map551 .tronco').textContent,document.querySelector('.impact551').textContent]);
 check(view[0].includes('6 / 55')&&view[1].includes('15 / 15')&&view[2].includes('8 / 20')&&view[3]===editor[4],'view '+view);
 await go('mesa.html');
 const res=await p.evaluate(async sheet=>{
   curUser={uid:'user'};curProfile={name:'Tester',role:'player'};curTable={id:'table'};
   mySheets=[{...structuredClone(sheet),id:'one'}];myColor='#aaa';
   const token={id:'user',sheetId:'old',x:3,y:5,hp:{tronco:{cur:1,max:1}},conditions:['Antiga']};
   liveTokens={user:token};
   const doc=obj=>({obj,get:async()=>({exists:true,data:()=>structuredClone(obj)})});
   let emit;
   Object.assign(db,{collection:k=>({where:()=>({onSnapshot(cb){emit=()=>cb({docs:[{id:'one',data:()=>structuredClone(sheet)}]});return()=>{}}}),doc:id=>k==='hsSheets'?doc(sheet):k==='hsUsers'?{update:async()=>{}}:{collection:()=>({doc:()=>doc(token)})}}),runTransaction:async cb=>cb({get:r=>r.get(),update:({obj},patch)=>{for(const [key,val] of Object.entries(patch)){const path=key.split('.');let node=obj;while(path.length>1)node=node[path.shift()];node[path[0]]=val}}})});
   firebase.firestore.FieldValue.arrayUnion=()=>[];
   renderMyTokenPanel();await enterBoardAsSheet('one');
   if(token.sheetId!=='one')throw Error(document.getElementById('enterErr').textContent);
   watchSheets552();emit();
   await openKit551('user','tronco');
   const form=document.querySelector('.desk551 form'),repair=[form.elements.mode.value,form.elements.piece.value,form.elements.points.value];
   form.closest('dialog').close();
   const before=[token.hp.tronco.cur,token.hp.braco_esq.cur,token.armor.tronco.cur,token.conditions.length,token.x,token.y];
   const inv=document.querySelector('#myInventoryBox'),weight=inv.querySelector('.weight-summary-row').textContent;
   const warn=inv.querySelector('.impact551').textContent;
   const san=document.querySelector('[data-res-cur=sanity]').value;
   await setMyResourceField('one','vigorCur',999);await adjustMyResource('one','vigor',-1);
   await setMyResourceField('one','estaminaCur',-1);await adjustMyResource('one','sanity',-1);
   await applyRollToBodyPart('user',['tronco'],'damage',10);emit();
   const after=[token.hp.tronco.cur,token.armor.tronco.cur,sheet.resources.hp.tronco.cur,sheet.inventoryItems[0].gear55.hp.tronco];
   const broken=inv.querySelector('.map551 .tronco').textContent;
   await setTokenHpAllParts('user',999);
   const safe=token.hp.tronco.cur===13&&token.hp.tronco.max===18;
   sheet.resources.hp.tronco.cur=11;emit();await new Promise(r=>setTimeout(r,30));
   return {safe,repair,before,weight,warn,san,after,broken,mirrored:token.hp.tronco.cur,resources:[sheet.resources.estaminaCur,sheet.resources.vigorCur,sheet.resources.sanityCur]};
 },sample);
 check(res.repair.join()==='repair,0,12','atalho de reparo '+res.repair);
 check(res.before.join()==='15,8,8,0,3,5','troca '+res.before);
 check(res.weight.includes('6 / 55')&&res.warn===editor[4]&&res.san==='15','mesa '+JSON.stringify(res));
 check(res.resources.join()==='0,11,14','limites '+res.resources);
 check(res.after.join()==='13,0,13,0'&&res.broken.includes('Quebra'),'desgaste '+JSON.stringify(res));
 check(res.safe,'HP protegido');check(res.mirrored===11,'sincronia '+res.mirrored);
 check(errors.length===0,'no page errors '+errors);console.log(checks,'checks passed');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
