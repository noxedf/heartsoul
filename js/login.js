/* Entrada do Heartsoul: um único estado de formulário por vez. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
let role = 'player', mode = 'login', busy = false, routing = false;
const messages = {
 'auth/email-already-in-use': 'Esse e-mail já tem uma conta. Entre com sua senha.',
 'auth/invalid-email': 'Confira o endereço de e-mail.',
 'auth/weak-password': 'Use uma senha com pelo menos 6 caracteres.',
 'auth/user-not-found': 'E-mail ou senha incorretos.',
 'auth/wrong-password': 'E-mail ou senha incorretos.',
 'auth/invalid-credential': 'E-mail ou senha incorretos.',
 'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco antes de tentar novamente.',
 'auth/network-request-failed': 'Não foi possível conectar. Confira sua internet e tente novamente.',
 'auth/popup-blocked': 'Seu navegador bloqueou a janela do Google. Permita a abertura e tente novamente.',
 'auth/popup-closed-by-user': 'A janela do Google foi fechada. Você pode tentar novamente.'
};
function message(text, ok = false) {
 $('errorBox').innerHTML = text ? `<div class="${ok ? 'ok-msg' : 'error-msg'}">${escapeHtml(text)}</div>` : '';
}
function setBusy(value, button) {
 busy = value;
 document.querySelector('.auth-card').setAttribute('aria-busy', String(value));
 document.querySelectorAll('.auth-card button').forEach(b => { b.disabled = value; });
 if (button) {
  if (value) { button.dataset.label = button.innerHTML; button.textContent = 'Aguarde…'; }
  else if (button.dataset.label) { button.innerHTML = button.dataset.label; delete button.dataset.label; }
 }
}
function show(nextRole, nextMode = 'login') {
 if (busy) return;
 role = nextRole; mode = nextMode;
 message('');
 $('playerPane').classList.toggle('hidden', role !== 'player');
 $('masterPane').classList.toggle('hidden', role !== 'master');
 ['playerLoginForm','playerSignupForm','playerForgotForm','masterLoginForm','masterForgotForm','masterInfoPanel'].forEach(id => $(id).classList.add('hidden'));
 const active = role === 'player' ? {login:'playerLoginForm',signup:'playerSignupForm',forgot:'playerForgotForm'}[mode] : {login:'masterLoginForm',signup:'masterInfoPanel',forgot:'masterForgotForm'}[mode];
 $(active).classList.remove('hidden');
 [['tabPlayer',role==='player'],['tabMaster',role==='master'],['pModeLogin',mode==='login'],['pModeSignup',mode==='signup'],['mModeLogin',mode==='login'],['mModeSignup',mode==='signup']].forEach(([id,selected]) => {
  $(id).classList.toggle('active',selected); $(id).setAttribute('aria-pressed',String(selected));
 });
 document.querySelectorAll('.mode-toggle').forEach(el=>el.classList.toggle('hidden',mode==='forgot'));
 $('authTitle').textContent = mode==='forgot' ? 'Vamos recuperar seu acesso.' : mode==='signup' ? (role==='player' ? 'Comece sua história.' : 'Conduza novas aventuras.') : (role==='master' ? 'Sua mesa espera por você.' : 'Sua aventura continua.');
 $('authSubtitle').textContent = mode==='forgot' ? 'Receba um link para escolher uma nova senha.' : mode==='signup' ? (role==='player' ? 'Crie seu acesso e dê vida ao primeiro personagem.' : 'O acesso de Mestre é liberado pelo administrador do grupo.') : 'Entre para encontrar seus personagens e sua mesa.';
}
async function routeUser(user, asMaster = false, name = '') {
 if (!user || routing) return;
 routing = true;
 try {
  const profile = asMaster ? await getUserProfile(user.uid) : await ensureHeartProfile(user, name);
  if (asMaster && (!profile || profile.role !== 'master')) {
   await auth.signOut();
   message('Essa conta ainda não tem acesso de Mestre no Heart Soul. Entre como jogador ou fale com o administrador.');
   return;
  }
  if(profile){let next='';try{next=sessionStorage.getItem('hsNext14')||''; sessionStorage.removeItem('hsNext14')}catch{} location.href=/^[a-z-]+\.html([?#].*)?$/.test(next)?next:'index.html'}
 } finally { routing = false; }
}
async function submit(button, action) {
 if (busy) return;
 message('');setBusy(true,button);
 try { await action(); }
 catch (err) { message(messages[err.code] || 'Não foi possível concluir. Tente novamente em instantes.'); }
 finally { setBusy(false,button); }
}
$('tabPlayer').addEventListener('click',()=>show('player'));
$('tabMaster').addEventListener('click',()=>show('master'));
['p','m'].forEach(prefix=>{
 const who = prefix==='p' ? 'player' : 'master';
 $(prefix+'ModeLogin').addEventListener('click',()=>show(who));
 $(prefix+'ModeSignup').addEventListener('click',()=>show(who,'signup'));
 $(prefix+'ForgotLink').addEventListener('click',()=>{
  $(prefix+'fEmail').value = $(prefix+'lEmail').value;
  show(who,'forgot'); $(prefix+'fEmail').focus();
 });
 $(prefix+'ForgotBack').addEventListener('click',()=>show(who));
 $(who+'LoginForm').addEventListener('submit',e=>{
  e.preventDefault();
  const email=$(prefix+'lEmail').value.trim(),password=$(prefix+'lPassword').value;
  submit(e.submitter || e.currentTarget.querySelector('[type=submit]'),async()=>{
   const result=await auth.signInWithEmailAndPassword(email,password);
   await routeUser(result.user,who==='master');
  });
 });
 $(who+'ForgotForm').addEventListener('submit',e=>{
  e.preventDefault();const email=$(prefix+'fEmail').value.trim();
  submit(e.submitter || e.currentTarget.querySelector('[type=submit]'),async()=>{
   await auth.sendPasswordResetEmail(email);message('Solicitação enviada. Confira sua caixa de entrada e a pasta de spam.',true);
  });
 });
});
$('playerSignupForm').addEventListener('submit',e=>{
 e.preventDefault();
 const name=$('psName').value.trim(),email=$('psEmail').value.trim(),password=$('psPassword').value;
 if (!name) { message('Informe como você quer ser chamado.'); $('psName').focus(); return; }
 submit(e.submitter || e.currentTarget.querySelector('[type=submit]'),async()=>{
  const result=await auth.createUserWithEmailAndPassword(email,password);await routeUser(result.user,false,name);
 });
});
$('googleLoginBtn').addEventListener('click',e=>submit(e.currentTarget,async()=>{
 const result=await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());await routeUser(result.user);
}));
document.querySelectorAll('[data-password]').forEach(button=>button.addEventListener('click',()=>{
 const input=$(button.dataset.password),visible=input.type==='password';input.type=visible?'text':'password';
 button.setAttribute('aria-label',visible?'Ocultar senha':'Mostrar senha');button.setAttribute('aria-pressed',String(visible));
 button.innerHTML=`<i class="uic uic-${visible?'eyeslash':'eye'}" aria-hidden="true"></i>`;
}));
show('player');
auth.onAuthStateChanged(user=>{
 if (!user || busy || routing) return;
 submit(null,()=>routeUser(user));
});
})();
