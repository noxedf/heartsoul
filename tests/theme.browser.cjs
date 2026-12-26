// Requer playwright e @sparticuz/chromium apenas nos testes. Firebase simulado; não autentica nem grava online.
const {chromium:pw}=require('playwright');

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
 const chromium=require('@sparticuz/chromium').default;
 const browser=await pw.launch({executablePath:await chromium.executablePath(),args:chromium.args});
 try{
 for(const width of [390,1280]){
 const {page,errors}=await open(browser,'index.html',width);
 await page.locator('#hsTheme').click();
 await page.locator('[data-preset="ocean"]').click();
 check(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg'))==='#07121b','ocean preview');
 await page.locator('[data-tab="custom"]').click();
 await page.locator('[data-target="primary"]').click();
 await page.locator('#hs-color-hex').fill('#ff8800');
 await page.locator('[data-save]').click();
 await page.reload();
 check(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--gold'))==='#ff8800','reload persists');
 await page.goto('http://heartsoul.test/livro-de-regras.html');
 check(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--gold'))==='#ff8800','cross page persists');
 check(await page.locator("#hsTheme").count()===1&&await page.locator(".hs-theme-dialog").isHidden(),"shared theme editor starts closed");
 await page.goto('http://heartsoul.test/index.html');
 await page.locator('#hsTheme').click();
 await page.locator('[data-preset="light"]').click();
 await page.locator('[data-close]').click();
 await page.waitForFunction(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg')==='#07121b',null,{timeout:2500});
 check(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg'))==='#07121b','closing the theme dialog cancels the preview');
 await page.locator('#hsTheme').click();
 await page.locator('[data-reset]').click();
 await page.locator('[data-save]').click();
 check(await page.evaluate(()=>localStorage.getItem('heartsoul-theme-v1'))===null,'reset clears');
 await page.locator('[data-close]').click();
 await page.locator('#hsTheme').click();
 await page.locator('[data-tab="custom"]').click();
 await page.locator('.hs-color-wheel').click({position:{x:100,y:60}});
 await page.locator('#hs-color-hex').fill('#aabbcc');
 await page.locator('#hs-hue').focus();await page.keyboard.press('ArrowRight');
 check(await page.locator('#hs-color-hex').inputValue()!=='#AABBCC','keyboard wheel controls');
 check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no horizontal overflow');
 const b=await page.locator('.hs-theme-dialog').boundingBox();check(b.x>=0&&b.x+b.width<=width+1,'editor fits');
 await page.screenshot({path:'/tmp/theme-'+width+'.png'});
 await page.locator('[data-save]').click();
 check(errors.length===0,'no page errors '+errors.join(';'));
 await page.close();
 }
 for(const width of [390,1280]){
  const {page,errors}=await open(browser,'index.html',width);
  await page.locator('#hsTheme').click();
  check(await page.locator('[data-preset]').count()>=9,'at least nine ready-made themes');
  check(await page.locator('[data-preset="violet"]').getAttribute('aria-pressed')==='true','original theme marked as active');
  await page.locator('[data-preset="sakura"]').click();
  check(await page.locator('[data-preset="sakura"]').getAttribute('aria-pressed')==='true'&&await page.locator('[data-preset="violet"]').getAttribute('aria-pressed')==='false','active preset follows choice');
  check((await page.locator('.hs-theme-current').textContent()).includes('Sakura'),'current theme name shown');
  check(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg'))==='#fdf3f7','sakura preview applied');
  check(await page.locator('[data-save]').isVisible(),'save button visible inside the Tema tab');
  check(await page.locator('.hs-theme-launch').count()===0,'no floating theme button');
  await page.locator('[data-tab="custom"]').click();
  check(await page.locator('[data-panel="presets"]').isHidden()&&await page.locator('[data-panel="custom"]').isVisible(),'tabs switch panels');
  await page.locator('[data-target="text"]').click();
  await page.locator('#hs-color-hex').fill('#f5f2fa');
  check(await page.locator('[data-fixtext]').isVisible(),'low contrast offers a fix');
  check((await page.locator('.hs-checks li[data-ok="false"]').count())>=1,'contrast list flags low contrast');
  await page.locator('[data-fixtext]').click();
  check(await page.locator('.hs-checks li[data-ok="false"]').count()===0&&await page.locator('[data-fixtext]').isHidden(),'fix restores readable text');
  const code=await page.locator('#hs-code').inputValue();
  check(/^HS1(-[0-9a-f]{6}){5}$/.test(code),'theme code format');
  await page.locator('#hs-color-hex').fill('#112233');
  await page.locator('#hs-color-hex').press('Enter');
  check(await page.locator('.hs-theme-dialog').isVisible(),'Enter in HEX field keeps the editor open');
  await page.locator('#hs-code').fill('HS1-64c8ff-52e0ce-07121b-142837-edf7ff');
  check(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--bg'))==='#07121b','pasted code is applied');
  await page.locator('#hs-code').fill('HS1-oops');
  check((await page.locator('#hs-code-msg').textContent()).includes('inválido'),'invalid code is explained');
  await page.locator('[data-save]').click();
  await page.reload();
  check(JSON.parse(await page.evaluate(()=>localStorage.getItem('heartsoul-theme-v1'))).primary==='#64c8ff','pasted theme saved');
  await page.locator('#hsTheme').click();
  check(await page.locator('[data-preset="ocean"]').getAttribute('aria-pressed')==='true','saved theme matches its preset on reopen');
  await page.locator('[data-preset="violet"]').click();
  check(await page.evaluate(()=>!document.documentElement.dataset.customTheme),'choosing the original preset shows the untouched original');
  await page.locator('[data-save]').click();
  check(await page.evaluate(()=>localStorage.getItem('heartsoul-theme-v1'))===null,'saving the original preset clears the stored theme');
  check(errors.filter(e=>!/firebase|auth/i.test(e)).length===0,'no page errors '+errors.join(';'));
  await page.close();
 }
 console.log('Theme browser checks passed:',passed);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});

