// Requer playwright e @sparticuz/chromium apenas nos testes. Firebase simulado; não autentica nem grava online.
const {chromium:pw}=require('playwright');
const chromium=require('@sparticuz/chromium').default;
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const shots=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'heartsoul-ui-'));
console.log('Capturas de teste:',shots);
let passed=0;const check=(v,msg)=>{assert.ok(v,msg);passed++};
async function open(browser,file,width){
 const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block',reducedMotion:'reduce'});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.__ready=false;window.__authCalls=[];window.addEventListener('editor:ready',()=>window.__ready=true);
  const user={uid:'tester',email:'teste@example.com',displayName:'Jogador'};
  const auth={currentUser:null,onAuthStateChanged(fn){setTimeout(()=>fn(location.pathname.endsWith('login.html')?null:user),0)},signOut:async()=>{},
   async signInWithEmailAndPassword(email,password){window.__authCalls.push({kind:'login',email});await new Promise(r=>setTimeout(r,100));throw Object.assign(new Error('simulado'),{code:'auth/invalid-credential'})},
   async sendPasswordResetEmail(email){window.__authCalls.push({kind:'reset',email})},
   async createUserWithEmailAndPassword(){throw Object.assign(new Error('simulado'),{code:'auth/email-already-in-use'})},
   async signInWithPopup(){throw Object.assign(new Error('simulado'),{code:'auth/popup-closed-by-user'})}};
  const snap={docs:[],empty:true,forEach(){}};
  function collection(name){const query={orderBy(){return query},where(){return query},limit(){return query},get:async()=>snap,doc(id){return {get:async()=>({exists:name==='hsUsers',data:()=>({name:'Jogador de teste',role:'player',activeTables:[]})}),collection,update:async()=>{},set:async()=>{}}}};return query}
  const firestore=()=>({collection});firestore.FieldValue={serverTimestamp:()=>({})};
  const authFn=()=>auth;authFn.GoogleAuthProvider=function(){};
  window.firebase={initializeApp(){},auth:authFn,firestore};
 });
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url());if(url.hostname!=='heartsoul.test')return route.fulfill({body:'',contentType:url.pathname.endsWith('.js')?'application/javascript':'text/plain'});
  const filename=path.join(root,decodeURIComponent(url.pathname));
  if(!fs.existsSync(filename)||!fs.statSync(filename).isFile())return route.fulfill({status:404,body:'Not found'});
  const ext=path.extname(filename);await route.fulfill({body:fs.readFileSync(filename),contentType:({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png'})[ext]||'text/plain'});
 });
 await page.goto('http://heartsoul.test/'+file);
 if(file==='ficha-editor.html')await page.waitForFunction(()=>window.__ready,{timeout:15000});
 return {page,errors};
}
(async()=>{
 const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
 try{
  for(const width of [1440,390,320,768]){
   const {page,errors}=await open(browser,'login.html',width);
   check(await page.locator('#playerLoginForm').isVisible(),'login visible '+width);
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'login fits '+width);
   await page.screenshot({path:path.join(shots,`login-${width}.png`),fullPage:true});
   await page.locator('#pModeSignup').click();await page.locator('#tabMaster').click();await page.locator('#tabPlayer').click();
   check(await page.locator('#playerLoginForm').isVisible()&&!await page.locator('#playerSignupForm').isVisible(),'role switches keep one form '+width);
   await page.locator('[data-password=plPassword]').click();check(await page.locator('#plPassword').getAttribute('type')==='text','password reveal '+width);
   await page.locator('#plEmail').fill('teste@example.com');await page.locator('#plPassword').fill('senha-teste');
   await page.locator('#playerLoginForm [type=submit]').click();await page.locator('#errorBox').getByText('E-mail ou senha incorretos.').waitFor();
   check(await page.locator('#playerLoginForm [type=submit]').isEnabled(),'login retry '+width);
   await page.locator('#pForgotLink').click();check(await page.locator('#pfEmail').inputValue()==='teste@example.com','email preserved '+width);
   await page.locator('#playerForgotForm [type=submit]').click();await page.locator('.ok-msg').waitFor();check(await page.locator('.ok-msg').isVisible(),'reset feedback '+width);
   check(errors.length===0,'login no JS errors '+width+': '+errors.join(';'));await page.close();
  }
  for(const width of [1440,390,320,768]){
   const {page,errors}=await open(browser,'ficha-editor.html',width);
   console.log('editor',width,'errors',errors);
   await page.locator('#fCharName').fill('Ayla, Guardiã da Lua');
   check(await page.locator('#editorCharacterLabel').innerText()==='Ayla, Guardiã da Lua','save name '+width);
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'editor fits '+width);
   await page.screenshot({path:path.join(shots,`editor-${width}.png`)});
   const box=await page.locator('#saveBtn').boundingBox();check(box&&box.y+box.height<=900,'save visible without scrolling '+width);
   if(width<=780){
    await page.locator('#editorSectionsToggle').click();check(await page.locator('#wizardNav').isVisible(),'section menu opens '+width);
    await page.locator('#wizardNav a[href="#step-6"]').click();
    check(!await page.locator('#wizardNav').isVisible(),'section menu closes '+width);
    await page.waitForFunction(()=>document.getElementById('editorActiveSection').textContent==='Raça');
    await page.screenshot({path:path.join(shots,`editor-races-${width}.png`)});
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'races fit '+width);
    await page.locator('#editorNext').click();await page.waitForFunction(()=>document.getElementById('editorActiveSection').textContent==='Traços');
    check(await page.locator('#editorActiveSection').innerText()==='Traços','next section '+width);
    await page.locator('#editorSectionsToggle').click();await page.keyboard.press('Escape');check(!await page.locator('#wizardNav').isVisible(),'escape closes '+width);
   }
   check(errors.length===0,'editor no errors '+width+': '+errors.join(';'));await page.close();
  }
  console.log(JSON.stringify({passed,scope:'Chromium local, Firebase simulado, desktop e 320/390/768px'}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
