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
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/portal/';
 const browser=await chromium.launch({executablePath:await bin.executablePath(),args:bin.args});
 try{
 const context=await setup(browser,390),page=await context.newPage();page.setDefaultTimeout(6500);
 await page.goto(base+'biblioteca.html');
 await page.evaluate(()=>{
    for(const k of ['stars','history'])localStorage.setItem('books14-'+k,JSON.stringify(['book-0','hado-31','book-31']));
 });
 for(const [book,title] of [['heartsoul','Mecânicas Gerais'],['shinigamis','Shakkahō'],['murim','Destinos de origem']]){
    await page.locator('[data-book="'+book+'"] .book-find').click();
    await page.locator('#libraryResults li').first().waitFor();
    for(const mode of ['history','stars']){
      await page.selectOption('#view14',mode);
      check(await page.locator('#libraryResults li').count()===1,book+' - '+mode);
      check(await page.locator('#libraryResults h3').innerText()===title,'legacy item for '+book);
    }
    await page.locator('#libraryResults button').first().click();
    await page.reload();await page.locator('#libraryEmpty').waitFor();
    check(await page.locator('#libraryResults li').count()===0,'local save for '+book);
    await page.click('#changeBook');
 }
 await page.goto(base+'biblioteca.html?q=Shakkaho');
 await page.locator('[data-book="shinigamis"] .book-find').click();
 await page.locator('#libraryResults h3').first().waitFor();
 check(await page.locator('#libraryResults h3').first().innerText()==='Shakkahō','legacy query');
 console.log(checks,'book preference checks passed');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
