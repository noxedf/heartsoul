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
 hsSheets:{one:{characterName:'Ayla',raceName:'Elfa',ownerId:'user',level:1,xp:10,attributes:{forca:1,destreza:1,vontade:1},abilities:[{name:'Luz',flow49:{energy:40,stamina:0,mode:'comp',unit:1,pay:'estamina',rate:2,cc:2,ccs:1,sustain:true,upkeep:0,breath:0},desc:'Feixe de energia'}],resources:{hp:{tronco:{cur:14,max:15}},energyXP:3000,estaminaCur:218,estaminaMax:218,vigorCur:25,vigorMax:100}}},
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
 const data=await p.evaluate(async()=>{
   const id=x=>document.getElementById(x);
   state.level=40;id('fLevel').value=40;
   const form=id('devAbility'),q=k=>form.querySelector('[data-k="'+k+'"]');
   form.open=true;
   id('newAbilityName').value='Luz';id('abilityCost47').value=6;
   q('level').value=5;form.querySelector('[data-branch]').click();
   q('count').value=3;q('name').value='Defesa';q('ph').value=3;
   form.querySelector('[data-cut]').click();form.querySelector('[data-cuts] input').value='Anel';q('rate').value=50;
   q('enabled').click();q('energy').value=10;q('stamina').value=8;q('ccs').value=1;q('text').value='Carregar luz';
   id('energyAbility').querySelector('[data-param=energy]').value=40;
   id('addAbilityBtn').click();
   id('newTechniqueName').value='Salto';id('techCost54').value=2;id('addTechniqueBtn').click();
   id('project54').click();
   const pr=id('projects54'),f=k=>pr.querySelector('[data-k="'+k+'"]');
   f('name').value='Salto';f('name').oninput();f('hours').value=2;
   const rand=Math.random;Math.random=()=>.46;pr.querySelector('[data-roll]').click();Math.random=rand;
   const sum=HSProgress.spent(state);
   await db.collection('hsSheets').doc('one').update({level:40,abilities:state.abilities,techniques:state.techniques,'resources':{...testRecords.hsSheets.one.resources,projects54:state.resources.projects54}});
   return [sum,state.resources.projects54[0].pp,HS54.extra(3),HS54.cost({dev54:{cuts:[{name:'a',key:'hp',rate:90}]}},'tronco',9,{off:0})];
 });
 check(data.join()==='11,1.5,1,5','PH, treino e limite HP '+data);
 await go('ficha-editor.html?id=one');await p.waitForSelector('[data-edit-ability]',{state:'attached'});
 const loaded=await p.evaluate(()=>{
   startAbilityEdit(0);
   const id=x=>document.getElementById(x);
   id('step-5').style.display='block';id('training54').open=true;
   const a=[id('energyAbility').querySelector('[data-preview]').textContent.includes('16 de energia'),id('abilityCost47').value,state.resources.projects54[0].pp,HSProgress.spent(state),id('devAbility').querySelector('[data-k=name]').value];
   id('addAbilityBtn').click();return [...a,HSProgress.spent(state)];
 });
 check(loaded.join()==='true,6,1.5,11,Defesa,11','reabrir e editar '+loaded);
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile editor');
 await go('combate.html?tipo=hs&id=one');
 const press=async k=>{const btn=p.locator('[data-e49="'+k+'"]');await btn.evaluate(b=>{if(b.closest('details'))b.closest('details').open=true});await btn.click()};
 await press('charge:0');
 check((await p.innerText('#fight14')).includes('Energia · 21 / 100'),'carregamento');
 await press('cancel:0');
 check((await p.innerText('#fight14')).includes('Energia · 23 / 100'),'devolução');
 await press('charge:0');await press('cast:0');
 check((await p.innerText('#fight14')).includes('Energia · 3 / 100'),'custo multiplicativo');
 check(!(await p.innerText('#fight14')).includes('Carregando'),'CCS liberada');
 for(const key of ['habilidades-criacao','tecnicas','treinamento']){
   await go('livro-de-regras.html#/'+key);await p.waitForSelector('.e49book table');
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' mobile');
 }
 check(errors.length===0,'no page errors '+errors);console.log(checks,'checks passed');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
