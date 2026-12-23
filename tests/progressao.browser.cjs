// Requer playwright e @sparticuz/chromium apenas nos testes. Firebase simulado; não autentica nem grava online.
const {chromium:pw}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const shots=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'heartsoul-ui-'));
console.log('Capturas de teste:',shots);
let passed=0;const check=(v,msg)=>{assert.ok(v,msg);passed++};
async function open(browser,file,width){
 const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block',reducedMotion:'reduce'});const errors=[];
 page.on("pageerror",e=>{console.error(e);errors.push(e.message)});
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
const browser=await pw.launch({executablePath:process.env.CHROME_PATH||await require('@sparticuz/chromium').default.executablePath(),args:['--no-sandbox']});
try{
for(const width of [390,1440]){
 const {page,errors}=await open(browser,'ficha-editor.html',width);
 const stats=await page.evaluate(()=>{
 const el=id=>document.getElementById(id);
 const change=(id,v)=>{el(id).value=v;el(id).dispatchEvent(new Event('change',{bubbles:true}))};
 el('calc47').open=true;
 change('fXP',700);
 const multi=[state.level,state.xp];
 change('fLevel',20);
 change('fXP',0);
 change('xpType47','Arco');change('xpKind47','Principal');el('xpAward47').click();
 const arc=[state.level,state.xp,state.inspirationPoints];
 change('fLevel',100);
 change('fLevel',10);change('fLevel',100);
 const end=[attrPoolMax(),skillPoolMax(),pendingLevelRolls(0),state.inspirationPoints,attrMod(100),skillCapPerSkill()];
 return {multi,arc,end,overflow:document.documentElement.scrollWidth-innerWidth};
 });
 console.log(width,stats);
 assert.deepEqual(stats.multi,[3,75]);assert.deepEqual(stats.arc,[21,0,7]);assert.deepEqual(stats.end,[214,26,20,35,20,7]);assert.equal(stats.overflow,0);
 assert.deepEqual(errors,[]);await page.close();
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
