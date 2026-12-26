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
 hsSheets:{one:{characterName:'Ayla',raceName:'Elfa',ownerId:'user',level:1,xp:10,attributes:{forca:1,destreza:1,vontade:1},abilities:[{name:'Luz',desc:'Feixe de energia'}],resources:{hp:{tronco:{cur:14,max:15}},vigorCur:9,vigorMax:10}}},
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
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)});p.on('dialog',d=>d.accept());p.setDefaultTimeout(35000);
 await p.setViewportSize({width:320,height:890});const go=async file=>{await p.goto(base+file);await p.waitForTimeout(160)};
 try{
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push('Recurso indisponível '+r.url())});
 await go('ficha-editor.html?tipo=sh&id=two');
 await p.waitForSelector('#fxEditor .fx-sec');
 check(await p.evaluate(()=>Array.from(document.querySelectorAll('#wizardNav a')).every(a=>document.querySelector(a.hash))),'spiritual navigation');
 check(await p.inputValue('[data-b=nome]')==='Yang Li','existing spirit');
 check(await p.evaluate(()=>SHFicha.snapshot().attrs.for.x===0),'missing field has a neutral bonus');
 check(await p.evaluate(()=>Object.values(SHCat.CATS).reduce((a,c)=>a+c.linhas().length,0))===1029,'full catalog outside the book');
 for(const width of [1280,320]){
 await p.setViewportSize({width,height:860});await p.waitForTimeout(180);
 if(process.env.SHOTS)await p.screenshot({path:'../edit'+width+'.png'});
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'editor fits '+width);
 }
 await p.goto(base+'shinigamis-hollows/index.html#ficha/two',{waitUntil:'commit'});await p.waitForSelector('#sec-kido');
 check(p.url().includes('ficha-view.html?tipo=sh&id=two'),'legacy route');
 check(await p.locator('#content .v-attr').count()===9 && await p.locator('#content input:not([type=search]),#content textarea').count()===0,'view mode');
 for(const width of [1280,320]){
 await p.setViewportSize({width,height:860});await p.waitForTimeout(180);
 if(process.env.SHOTS)await p.screenshot({path:'../view'+width+'.png'});
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'spirit view fits '+width);
 }
 for(const width of process.env.QUICK?[]:[1280,390,320]){
 await p.setViewportSize({width,height:890});
 for(const file of ['index.html','minhas-fichas.html','biblioteca.html?system=shinigamis&q=Shakkaho','combate.html?tipo=hs&id=one','combate.html?tipo=sh&id=two','master.html','ferramentas.html']){
 await go(file);
 if(file.includes('biblioteca'))await p.locator('#libraryResults h3').first().waitFor();
 if(file.includes('combate'))await p.locator('#roll14').waitFor();
 if(file.includes('master'))await p.locator('#session14 summary').first().click();
 const w=await p.evaluate(()=>document.documentElement.scrollWidth);
 console.log(file,width,w);
 if(process.env.SCREENSHOTS)await p.screenshot({path:path.join(process.env.SCREENSHOTS,width+'-'+file.replace(/[^a-z0-9]/g,'')+'.png')});
 check(w<=width,'width '+file+' '+width);
 }}
 await go('minhas-fichas.html');check(await p.locator('#recent14 article').count()===2,'two systems');
 await p.locator('#recent14 button').first().click();await p.selectOption('#filter14','fav');check(await p.locator('#recent14 article').count()===1,'star');
 await go('biblioteca.html?system=shinigamis&q=Shakkaho');await p.locator('#libraryResults a').first().click();
 check((await p.locator('#detail14').innerText()).includes('65 Reiatsu'),'cost');
 await p.locator('#detail14 a').click();await p.getByText('Conferir técnica').click();await p.locator('#catQ').waitFor();check(await p.inputValue('#catQ')==='Shakkahō','preselected catalog');
 console.log('picker ok');
 await p.locator('#catRes [data-pick="31"]').click();await p.keyboard.press('Escape');await p.click('#saveBtn');await p.waitForURL('**/ficha-view.html?tipo=sh&id=two');await p.waitForSelector('#sec-kido');
 check(await p.evaluate(()=>JSON.parse(testRecords.shFichas.two.json).cat.hado.some(x=>x.i===31)),'register technique');
 await go('combate.html?tipo=sh&id=two');await p.click('[data-minus="0"]');await p.click('#apply14');await p.getByText('Recursos aplicados à ficha.',{exact:true}).first().waitFor();
 check(await p.evaluate(()=>JSON.parse(testRecords.shFichas.two.json).res.hp.a===34),'spirit hp');
 await go('combate.html?tipo=hs&id=one');await p.click('[data-minus="0"]');await p.evaluate(()=>testRecords.hsSheets.one.resources.hp.tronco.cur=11);await p.click('#apply14');
 check((await p.innerText('#fight14')).includes('recursos mudaram'),'concurrent update blocked');
 await Promise.all([p.waitForEvent('load'),p.click('#reset14')]);
 await go('combate.html?tipo=hs&id=one');await p.locator('[data-minus="0"]').click();await p.locator('#roll14').click();await p.fill('#name14','Escudo');await p.locator('#effect14 button').click();await p.locator('#next14').click();check((await p.locator('#fight14').innerText()).includes('Fim de Efeito'),'turn');
 await p.locator('#apply14').click();await p.getByText('Recursos aplicados à ficha.',{exact:true}).first().waitFor();check(await p.evaluate(()=>testRecords.hsSheets.one.resources.hp.tronco.cur===13),'damage');
 await go('master.html');await p.locator('#session14 summary').first().click();await p.click('#all14');await p.fill('#xp14','10');await p.fill('#gift14','Cristal');await p.click('#award14 button');await p.getByText(/Recompensas entregues a/).waitFor();
 check(await p.evaluate(()=>testRecords.hsSheets.one.xp===20&&testRecords.hsSheets.one.inventoryItems[0].name==='Cristal'),'award');
 await go('ficha-editor.html');await p.fill('#fCharName','Guardiã');await p.waitForFunction(()=>document.querySelector('#saveStatus14')?.textContent.includes('local salvo'));await p.reload();await p.waitForFunction(()=>document.querySelector('#fCharName')?.value==='Guardiã');check(await p.inputValue('#fCharName')==='Guardiã','recover');
 await go('ficha-view.html?id=one');await p.click('#deleteBtn');await p.waitForURL('**/minhas-fichas.html');await p.click('#vaultBtn');await p.locator('#vault14 .restore').first().waitFor();check((await p.innerText('#vault14')).includes('Lixeira'),'trash');await p.locator('#vault14 .split14').filter({hasText:'Lixeira'}).locator('.restore').first().click();await p.waitForURL('**/ficha-view.html?id=new');check(await p.evaluate(()=>!!testRecords.hsSheets.new&&!testRecords.hsSheets.one),'restore');
 await go('master-espiritual.html');
 await p.waitForSelector('#sysBtnSH[aria-disabled=true]');
 check(!await p.locator('#mLista .fcard').count(),'separate master roles');
 await p.evaluate(()=>{testRecords.users.user.role='master';sessionStorage.setItem('records',JSON.stringify(testRecords))});
 await p.reload();await p.waitForSelector('[data-abrir=two]');
 await p.click('[data-q="xp+"]');await p.waitForFunction(()=>JSON.parse(testRecords.shFichas.two.json).xp===10);
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'master fits');
 await p.goto(base+'shinigamis-hollows/index.html#perfil',{waitUntil:'commit'});await p.waitForSelector('#recent14 article');
 await p.locator('a[href="ficha-editor.html?tipo=sh"]').click();await p.waitForSelector('#fxEditor .fx-sec');
 await p.fill('[data-b=nome]','Aya');
 for(const race of ['Quincy','Fullbringer','Hollow','Shinigami','Hollow']){
 await p.selectOption('[data-b=raca]',race);
 check(await p.locator('#fxRacaHead h3').innerText().then(t=>t.includes(race)),'racial header '+race);
 check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'fits '+race);
 }
 await p.evaluate(()=>{const s=document.querySelector('[data-b="d.hol.estagio"]');s.selectedIndex=s.options.length-1;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))});await p.selectOption('[data-b="d.hol.variacao"]','Arrancar');
 await p.waitForSelector('[data-bloco=ress]');
 await p.waitForFunction(()=>document.querySelector('#editorSaveHint').textContent.includes('local salvo'));
 await p.reload();await p.waitForSelector('[data-bloco=ress]');
 check(await p.inputValue('[data-b=nome]')==='Aya','spirit draft');
 await p.click('#saveBtn');await p.waitForSelector('#sec-raca');
 check((await p.innerText('#content')).includes('Arrancar'),'Arrancar saved');
 await p.click('.sh-actions a[href*="editor"]');await p.waitForSelector('[data-b=nome]');
 await p.fill('[data-b=nome]','Conflito');
 await p.evaluate(()=>{testRecords.shFichas.new.json=JSON.stringify({nome:'Outro aparelho'})});
 await p.click('#saveBtn');await p.getByText(/A ficha mudou em outra tela/).first().waitFor();
 check(await p.evaluate(()=>JSON.parse(testRecords.shFichas.new.json).nome==='Outro aparelho'),'do not overwrite remote');
 await go('minhas-fichas.html');await p.waitForSelector('#recent14 article');
 await p.setInputFiles('#importFile',{name:'quincy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({tipo:'shinigamis-hollows-ficha',ficha:{raca:'Quincy',nome:'Kira',attrs:{}}}))});
 await p.waitForSelector('#sec-raca');check((await p.innerText('.sheet-hero')).includes('Kira'),'spirit import');
 check(errors.length===0,'no page errors '+errors);console.log(checks,'checks passed');
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
