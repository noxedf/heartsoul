// Regressões da interface de acesso. Requer jsdom; Firebase é simulado.
const {JSDOM,VirtualConsole}=require('jsdom');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');let passed=0;
const check=(value,message)=>{assert.ok(value,message);passed++};
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
async function setup(){
 const dom=new JSDOM(fs.readFileSync(path.join(root,'login.html'),'utf8'),{url:'https://heartsoul.test/login.html',runScripts:'outside-only',virtualConsole:new VirtualConsole()});
 const w=dom.window,d=w.document,calls=[];let callback;
 const user={uid:'test'};
 const auth={onAuthStateChanged(fn){callback=fn},async signOut(){calls.push(['signout']);callback(null)},async signInWithEmailAndPassword(email){calls.push(['login',email]);callback(user);return {user}},async createUserWithEmailAndPassword(email){calls.push(['signup',email]);callback(user);return {user}},async signInWithPopup(){calls.push(['google']);callback(user);return {user}},async sendPasswordResetEmail(email){calls.push(['reset',email])}};
 w.auth=auth;w.firebase={auth:{GoogleAuthProvider:function(){}}};w.escapeHtml=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 w.ensureHeartProfile=async(u,name)=>{calls.push(['ensure',name]);return {role:'player'}};
 w.getUserProfile=async()=>{calls.push(['profile']);return {role:'master'}};
 w.eval(fs.readFileSync(path.join(root,'js/login.js'),'utf8'));
 const click=id=>d.getElementById(id).click();
 const value=(id,val)=>{d.getElementById(id).value=val};
 const submit=id=>{d.getElementById(id).dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}))};
 return {dom,w,d,calls,auth,click,value,submit,callback:()=>callback};
}
(async()=>{
 const all=[];const load=async()=>{const e=await setup();all.push(e);return e};
 try{
 const e=await load();
 e.click('pModeSignup');e.click('tabMaster');e.click('mModeSignup');e.click('tabPlayer');
 check(!e.d.getElementById('playerLoginForm').classList.contains('hidden')&&e.d.getElementById('playerSignupForm').classList.contains('hidden'),'Trocar papel reinicia com um único formulário');
 e.value('plEmail','teste@example.com');e.click('pForgotLink');
 check(e.d.getElementById('pfEmail').value==='teste@example.com','Recuperação reaproveita e-mail');
 e.submit('playerForgotForm');await tick();
 check(e.calls.some(c=>c[0]==='reset')&&e.d.querySelector('.ok-msg'),'Recuperação mostra confirmação');
 e.click('pForgotBack');
 check(e.d.getElementById('pModeLogin').getAttribute('aria-pressed')==='true','Voltar restaura indicador de login');
 e.d.querySelector('[data-password=plPassword]').click();
 check(e.d.getElementById('plPassword').type==='text'&&e.d.querySelector('[data-password=plPassword]').getAttribute('aria-label')==='Ocultar senha','Mostrar senha atualiza tipo e nome acessível');
 e.d.querySelector('[data-password=plPassword]').click();check(e.d.getElementById('plPassword').type==='password','Senha pode voltar a ficar oculta');
 e.value('plPassword','teste');e.submit('playerLoginForm');await tick();
 check(e.calls.filter(c=>c[0]==='ensure').length===1,'Evento de autenticação e submit não duplicam criação do perfil');
 const signup=await load();signup.click('pModeSignup');signup.value('psName','  Nome do jogador  ');signup.value('psEmail','novo@example.com');signup.value('psPassword','123456');signup.submit('playerSignupForm');await tick();
 check(signup.calls.some(c=>c[0]==='ensure'&&c[1]==='Nome do jogador'),'Cadastro preserva nome informado');
 const denied=await load();denied.w.getUserProfile=async()=>({role:'player'});denied.click('tabMaster');denied.value('mlEmail','teste@example.com');denied.submit('masterLoginForm');await tick();
 check(denied.calls.some(c=>c[0]==='signout')&&denied.d.querySelector('.error-msg').textContent.includes('ainda não tem acesso'),'Login de Mestre mantém verificação de cargo');
 check(!denied.calls.some(c=>c[0]==='ensure'),'Login de Mestre não promove nem recria perfil');
 const master=await load();master.click('tabMaster');master.submit('masterLoginForm');await tick();check(master.calls.some(c=>c[0]==='profile')&&!master.calls.some(c=>c[0]==='signout'),'Mestre autorizado usa perfil existente');
 const pending=await load();let release;pending.auth.signInWithEmailAndPassword=()=>new Promise((_,reject)=>{release=reject});pending.submit('playerLoginForm');
 check(pending.d.getElementById('tabMaster').disabled,'Troca de papel bloqueada durante requisição');
 const button=pending.d.querySelector('#playerLoginForm [type=submit]');check(button.disabled&&button.textContent==='Aguarde…','Botão informa requisição em andamento');
 release(Object.assign(new Error('Falha'),{code:'auth/network-request-failed'}));await tick();
 check(!button.disabled&&button.textContent==='Entrar'&&pending.d.querySelector('.error-msg').textContent.includes('internet'),'Falha permite tentar novamente sem perder campos');
 const google=await load();google.click('googleLoginBtn');await tick();check(google.calls.some(c=>c[0]==='google')&&google.calls.filter(c=>c[0]==='ensure').length===1,'Google usa o mesmo fluxo de perfil');
 const existing=await load();existing.callback()({uid:'test'});await tick();check(existing.calls.filter(c=>c[0]==='ensure').length===1,'Sessão existente é reaproveitada');
 console.log(JSON.stringify({passed,scope:'Interface de login e Firebase simulados, sem autenticação online'}));
 }finally{all.forEach(e=>e.dom.window.close())}
})().catch(e=>{console.error(e);process.exitCode=1});
