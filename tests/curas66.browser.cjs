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

 await go('ficha-editor.html');await p.waitForSelector('#stage47');
 const results=await p.evaluate(()=>{
 const race=HEARTSOUL_RACES.find(x=>x.id==='raca-fada');
 const fairy={raceId:race.id,raceFixedTrait:race.fixedTrait};
 state.raceId=race.id;
 const carry=carryCapacityMultiplier();
 const m=HEARTSOUL_RACES.find(x=>x.id==='raca-meio-elemental');
 return [carry,Catalog59.dodge(fairy),parseAttrBonusesFromText(m.optionalTraits[2]),parseAttrBonusesFromText('Escamas Resistentes: +2 Constituição.')];
 });
 assert.deepEqual(results,[.5,2,{}, {constituicao:2}]);
 async function loadRace(id,extras=[],hp=5,sta=15){
  await p.evaluate(({id,extras,hp,sta})=>{
   localStorage.clear();const x=testRecords.hsSheets.one;
   x.attributes={constituicao:50,vontade:100,destreza:10,velocidade:30,carisma:10};
   x.raceId='raca-'+id;x.raceOptionalTraits=extras;x.resources.hp.tronco={cur:hp,max:60};x.resources.hp.braco_esq={cur:10,max:32};x.resources.estaminaCur=sta;
   sessionStorage.setItem('records',JSON.stringify(testRecords))
  },{id,extras,hp,sta});
  await go('combate.html?tipo=hs&id=one');await p.waitForSelector('#next14');await p.evaluate(()=>Math.random=()=>0);
 }
 const save=async()=>{await p.click('#apply14');await p.getByText('Recursos aplicados à ficha.',{exact:true}).first().waitFor();return p.evaluate(()=>testRecords.hsSheets.one.resources)};
 await loadRace('nephilim-angelical');
 check(await p.inputValue('#velocidade51')==='6','velocidade');
 await p.click('#roll66');check(await p.isChecked('#acaoSuporte51'),'suporte');
 await p.click('#heal66');check(await p.locator('#roll66').count()===0,'evita uso duplo');
 let v=await save();check(v.hp.tronco.cur===26&&v.estaminaCur===12,'anjo');
 await loadRace('vampiro',['Linhagem Pura: bônus']);
 await p.check('#fed66');await p.click('#roll66');await p.fill('#amount66','4');await p.click('#heal66');await p.selectOption('#part66','braco_esq');await p.click('#heal66');
 v=await save();check(v.hp.tronco.cur===9&&v.hp.braco_esq.cur===20&&v.estaminaCur===15,'distribuição');
 await loadRace('dampiro',[],59);await p.check('#fed66');await p.click('#roll66');await p.click('#heal66');v=await save();check(v.hp.tronco.cur===60&&await p.inputValue('#amount66')==='10','limite e saldo');
 await loadRace('platae');check(await p.locator('#roll66').count()===0,'sem seiva');
 await loadRace('platae',['Seiva Vital: teste']);await p.click('#roll66');await p.click('#heal66');v=await save();check(v.hp.tronco.cur===16&&v.estaminaCur===12,'platae');
 await loadRace('nephilim-angelical',[],5,2);check(!await p.locator('#roll66').count(),'custo');
 for(const hp of [-10,-5]){await loadRace('vampiro',[],hp);check(!await p.locator('#roll66').count(),'bloqueio '+hp)}
 await loadRace('nephilim-angelical');await p.selectOption('#target66','ally');await p.click('#roll66');v=await save();check(v.hp.tronco.cur===5&&v.estaminaCur===12,'aliado');
 assert.deepEqual(errors,[]);console.log(checks,'checks passed');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
