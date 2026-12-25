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

 await go('combate.html?tipo=hs&id=one');
 const body=()=>p.innerText('#fight14');
 const hit=async(d,a=15,n=60)=>{
 await p.fill('#ataque51',String(a));await p.fill('#dano51',String(n));await p.fill('#dado51',String(d));
 return p.innerText('#prev51')
 };
 await p.fill('#base50','10');await p.fill('#mod50','3');await p.selectOption('#origem51','erro');await p.click('#out50 button');
 check((await p.innerText('#damage50 [role=status]')).endsWith('= 26'),'opportunity');
 check((await hit(15)).includes('Braço esquerdo −12 HP'),'corporal 20%');
 await p.click('#aplicar51');
 check((await body()).includes('Braço esquerdo · 18 / 30')&&(await body()).includes('Tronco · 14 / 15'),'redirection');
 await p.check('#anula51');check((await hit(16)).includes('−0 HP'),'skill');
 await p.click('#aplicar51');check((await body()).includes('Braço esquerdo · 18 / 30'),'skill no HP loss');
 check((await hit(13)).includes('Tronco −36 HP'),'failure');
 await p.selectOption('#tipo51','escudo');await p.check('#perf51');
 check((await p.innerText('#resumo51')).includes('Desvantagem'),'small shield');
 await p.selectOption('#bonusEscudo51','4');
 check((await p.innerText('#resumo51')).includes('Normal')&&(await p.innerText('#prev51')).includes('−0 HP'),'large shield');
 await p.selectOption('#tipo51','aparar');await p.check('#longe51');
 check((await hit(20)).includes('fora de alcance'),'projectile');
 await p.click('#aplicar51');check(await p.locator('#contra51').count()===0,'no counter');
 await p.uncheck('#longe51');await p.click('#postura51');
 check(await p.isChecked('#acaoPrincipal51'),'guard action');check((await hit(13)).includes('16 contra 15'),'posture');
 await p.click('#aplicar51');await p.click('#passar51');check((await p.innerText('#postura51')).includes('ativa'),'declined');
 await hit(13);await p.click('#aplicar51');await p.click('#contra51');check((await p.innerText('#postura51')).includes('encerrada'),'guard lost');
 check((await hit(13)).includes('150%'),'failure');
 await p.click('#next14');check(await p.isEnabled('#postura51'),'next turn');
 await p.selectOption('#tipo51','esquiva');await p.selectOption('#piso51','imovel');
 check(await p.isDisabled('#rolar51'),'immobile');
 await p.click('#init51');check((await body()).includes('Iniciativa ·'),'initiative');
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'320px');
 await p.click('#apply14');await p.getByText('Recursos aplicados à ficha.',{exact:true}).first().waitFor();
 check(await p.evaluate(()=>testRecords.hsSheets.one.resources.hp.braco_esq.cur===18),'HP saved');
 await go('livro-de-regras.html#/mecanicas-combate');await p.waitForSelector('.e49book table');
 check((await p.innerText('body')).includes('Resistência corporal'),'compendium');
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'book fits');
 check(errors.length===0,'no page errors '+errors);console.log(checks,'checks passed');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
