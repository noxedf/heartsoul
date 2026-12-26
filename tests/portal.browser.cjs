// Integration tests for the unified portal. Firebase is mocked: no real accounts or writes.
const {chromium}=require('playwright');
const bin=require('@sparticuz/chromium').default;
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');let checks=0;
const check=(value,message)=>{assert.ok(value,message);checks++;};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://local');let rel=decodeURIComponent(u.pathname).replace(/^\/portal\//,'');if(rel.endsWith('/'))rel+='index.html';const p=path.resolve(root,rel);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end('Not found');return;}const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg'};res.setHeader('Content-Type',mime[path.extname(p)]||'text/plain');res.end(fs.readFileSync(p));});
const authModule=`export const getAuth=()=>({currentUser:null});export const onAuthStateChanged=(a,fn)=>{setTimeout(()=>fn(null),0);return()=>{}};export const GoogleAuthProvider=class{};export const signInWithEmailAndPassword=async()=>{throw {code:'auth/invalid-credential'}};export const createUserWithEmailAndPassword=signInWithEmailAndPassword;export const sendPasswordResetEmail=async()=>{};export const signInWithPopup=signInWithEmailAndPassword;export const signOut=async()=>{};`;
const firestoreModule=['initializeFirestore','memoryLocalCache','doc','getDoc','setDoc','updateDoc','deleteDoc','collection','query','where','onSnapshot','runTransaction'].map(k=>`export const ${k}=()=>({});`).join('\n');
async function setup(browser,width){const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',serviceWorkers:'block'});await context.addInitScript(()=>{const auth={currentUser:null,onAuthStateChanged(fn){setTimeout(()=>fn(null),0)},signOut:async()=>{}};const firestore=()=>({collection(){return {doc(){return {get:async()=>({exists:false})}}}}});firestore.FieldValue={serverTimestamp:()=>({})};const authFn=()=>auth;authFn.GoogleAuthProvider=function(){};window.firebase={initializeApp(){},auth:authFn,firestore};});await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname==='127.0.0.1')return route.continue();let body='';if(u.pathname.endsWith('/firebase-app.js'))body='export const initializeApp=()=>({});';else if(u.pathname.endsWith('/firebase-auth.js'))body=authModule;else if(u.pathname.endsWith('/firebase-firestore.js'))body=firestoreModule;return route.fulfill({body,contentType:u.pathname.endsWith('.js')?'application/javascript':'text/plain'});});return context;}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/portal/`;const browser=await chromium.launch({executablePath:await bin.executablePath(),args:bin.args});try{
for(const width of [320,390,768,1280]){
 const context=await setup(browser,width),page=await context.newPage(),errors=[],missing=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)missing.push(r.url());});
 for(const file of ['index.html','biblioteca.html','login.html','livro-de-regras.html','shinigamis-hollows/index.html','murim/index.html','murim/index.html#sistema','dados.html']){
  await page.goto(base+file);await page.waitForFunction(()=>document.querySelector('.hub-header'));
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow: '+width+' '+file);
  check(await page.locator('.hub-brand').getAttribute('href')===base+'index.html','Subdirectory-safe home link');
  if(file==='shinigamis-hollows/index.html')check(await page.locator('#p-perfil,#p-ficha,#p-mestre,#p-forum,#fichasApp,#fLogin').count()===0,'Reader only');
 }
 await page.goto(base+'index.html');
 check(await page.locator('.hs-theme-launch').count()===0,'No floating theme button on the home page');await page.locator('#hsTheme').click();check(await page.locator('.hs-theme-dialog').isVisible(),'Theme dialog opened');await page.locator('[data-preset="ocean"]').click();await page.locator('[data-save]').click();
 for(const file of ['shinigamis-hollows/index.html','murim/index.html','livro-de-regras.html']){
  await page.goto(base+file);
  check(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--portal-background'))==='#07121b','Theme shared with '+file);
  const ink=await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--ink').trim());
  check(ink===(file.startsWith('livro')?'#edf7ff':'#07121b'),'Text/background tokens keep their meaning');
 }
 await page.goto(base+'murim/index.html');await page.locator('#q').fill('Mãos Divinas');await page.waitForFunction(()=>document.querySelector('#cnt').textContent.startsWith('1 de'));check((await page.locator('#list').innerText()).includes('Mãos Divinas'),'Murim destination search');
 await page.locator('[data-t="sis"]').click();const before=await page.locator('#c-r').innerText();await page.locator('#c-a').fill('80');await page.locator('#c-a').dispatchEvent('input');check(await page.locator('#c-r').innerText()!==before,'Cultivation calculator updates');
 await page.goto(base+'biblioteca.html');
 check(await page.locator('.book-card').count()===3,'three books');
 check(!await page.locator('#libraryQuery').isVisible(),'no mixed search');
 if(process.env.SCREENSHOTS)await page.screenshot({path:path.join(process.env.SCREENSHOTS,'shelf-'+width+'.png')});
 for(const [system,reader] of [['heartsoul','livro-de-regras.html'],['shinigamis','shinigamis-hollows/index.html'],['murim','murim/index.html']]){
   await page.locator('[data-book="'+system+'"] .book-open').click();
   check(new URL(page.url()).pathname.endsWith('/'+reader),'open '+system);
   await page.locator('#hsMore').click();
   await page.locator('#hsLinks .book-return').click();
   await page.locator('#shelf').waitFor();
   await page.locator('[data-book="'+system+'"] .book-find').click();
   await page.locator('#libraryResults li').first().waitFor();
   check(await page.locator('#libraryResults li:not([data-book="'+system+'"])').count()===0,'only selected book');
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'search fits '+width);
   await page.locator('#libraryQuery').fill('Shakkaho');
   if(system==='shinigamis'){
     check((await page.locator('#libraryResults').innerText()).includes('Shakkahō'),'find by name');
     await page.locator('#libraryQuery').fill('Shikai');check((await page.locator('#libraryResults').innerText()).includes('Shinigamis'),'Shikai found');
   }else check(await page.locator('#libraryResults li').count()===0,'no cross-book results');
   await page.locator('#changeBook').click();
 }
 await page.locator('[data-book="murim"] .book-find').click();
 await page.locator('#libraryResults li').first().waitFor();await page.locator('#libraryQuery').fill('Mãos Divinas');check(await page.locator('#libraryResults li').count()===1,'Search indexes Murim catalog');await page.locator('#libraryResults li a').click();check(new URL(page.url()).hash==='#destinos','Search opens correct book');
 await page.goto(base+'biblioteca.html?system=heartsoul&q=xyzwithoutresults');await page.locator('#libraryEmpty').waitFor({state:'visible'});check(await page.locator('#libraryResults li').count()===0,'Search empty state');
 await page.goto(base+'biblioteca.html?item=hado-31');await page.locator('#detail14[open]').waitFor();check((await page.locator('#detail14').innerText()).includes('Shakkahō'),'legacy technique link');
 await page.goto(base+'shinigamis-hollows/index.html#kido');check(await page.locator('#hdList').locator('article').count()>0,'Kido catalog preserved');
 await page.goto(base+'index.html');await page.locator('#hsTheme').click();await page.locator('[data-preset="light"]').click();await page.locator('[data-save]').click();await page.goto(base+'shinigamis-hollows/index.html#kido');check(await page.locator('.hs-theme-launch').count()===0,'No theme button inside Shinigamis');check(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor)==='rgb(245, 242, 250)','Light theme reaches Shinigami body');
 await page.locator("#hsMore").click();check(await page.locator("#hsLinks").isVisible(),"Menu opens");await page.locator("#hsLinks a").filter({hasText:"Personalizar tema"}).click();await page.locator(".hs-theme-dialog[open]").waitFor();check(await page.locator("[data-preset=light]").isVisible(),"Theme opens in current page");
 check(errors.length===0,'No JS exceptions: '+errors.join('; '));check(missing.length===0,'No missing assets: '+missing.join('; '));
 if(process.env.SCREENSHOTS){fs.mkdirSync(process.env.SCREENSHOTS,{recursive:true});for(const file of ['index.html','shinigamis-hollows/index.html','murim/index.html']){await page.goto(base+file);await page.screenshot({path:path.join(process.env.SCREENSHOTS,width+'-'+file.replaceAll('/','-')+'.png')});}}
 await context.close();console.log('Passed UI width',width);
}
console.log('Portal integration assertions:',checks);
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
