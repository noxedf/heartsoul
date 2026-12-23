const AVATAR_MAX_DIM = 320;
let pendingAvatar = null;
let currentUser = null;
let currentProfile = null;
function renderAvatarPreview(dataUrl) {
const box = document.getElementById('avatarPreviewBox');
box.innerHTML = dataUrl
? `<img src="${dataUrl}" alt="Foto de perfil" class="profile-avatar">`
: `<div class="profile-avatar-placeholder"><i class="uic uic-person" aria-hidden="true"></i></div>`;
}
function readAndResizeImage(file) {
return new Promise((resolve, reject) => {
if (!file.type.startsWith('image/')) {
reject(new Error('Escolha um arquivo de imagem válido.'));
return;
}
const reader = new FileReader();
reader.onload = (e) => {
const img = new Image();
img.onload = () => {
let { width, height } = img;
const side = Math.min(width, height);
const sx = (width - side) / 2;
const sy = (height - side) / 2;
const dim = Math.min(AVATAR_MAX_DIM, side);
const canvas = document.createElement('canvas');
canvas.width = dim; canvas.height = dim;
canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, dim, dim);
resolve(canvas.toDataURL('image/jpeg', 0.82));
};
img.onerror = () => reject(new Error('Não foi possível ler essa imagem.'));
img.src = e.target.result;
};
reader.onerror = () => reject(new Error('Não foi possível ler esse arquivo.'));
reader.readAsDataURL(file);
});
}
function showProfileError(msg) {
const el = document.getElementById('profileError');
if (!msg) { el.style.display = 'none'; el.textContent = ''; return; }
el.textContent = msg;
el.style.display = 'block';
}
async function saveAvatar(imageOrNull) {
const saveBtn = document.getElementById('saveAvatarBtn');
const rmBtn = document.getElementById('removeAvatarBtn');
showProfileError('');
saveBtn.disabled = true; rmBtn.disabled = true;
try {
await db.collection('hsUsers').doc(currentUser.uid).update({ avatarImage: imageOrNull || '' });
currentProfile.avatarImage = imageOrNull || '';
pendingAvatar = null;
renderAvatarPreview(imageOrNull || '');
document.getElementById('avatarMsg').textContent = imageOrNull
? 'Foto salva com sucesso.'
: 'Foto removida.';
} catch (err) {
showProfileError('Erro ao salvar: ' + err.message);
} finally {
saveBtn.disabled = false; rmBtn.disabled = false;
}
}
guardPage(null, (user, profile) => {
currentUser = user;
spiritualProfile(user,profile);
currentProfile = profile;
renderTopbar(profile);
document.getElementById('profileName').textContent = profile.name || '—';
document.getElementById('profileEmail').textContent = profile.email || user.email || '—';
document.getElementById('profileRole').textContent = profile.role === 'master' ? 'Conta de Mestre' : 'Conta de Jogador';
renderAvatarPreview(profile.avatarImage || '');
document.getElementById('avatarInput').addEventListener('change', async (e) => {
const file = e.target.files && e.target.files[0];
if (!file) return;
showProfileError('');
try {
pendingAvatar = await readAndResizeImage(file);
renderAvatarPreview(pendingAvatar);
document.getElementById('avatarMsg').textContent = 'Clique em "Salvar foto" para confirmar.';
} catch (err) {
showProfileError(err.message);
}
});
document.getElementById('saveAvatarBtn').addEventListener('click', () => {
if (!pendingAvatar) { showProfileError('Escolha uma imagem antes de salvar.'); return; }
saveAvatar(pendingAvatar);
});
document.getElementById('removeAvatarBtn').addEventListener('click', () => {
document.getElementById('avatarInput').value = '';
saveAvatar('');
});
document.getElementById('profileLogoutBtn').addEventListener('click', async () => {
await auth.signOut();
location.href = 'login.html';
});
document.getElementById('profileDeleteAccountBtn').addEventListener('click', deleteOwnAccount);
accountName(user, profile);
});

async function spiritualProfile(user,profile){
 const $=id=>document.getElementById(id),ref=db.collection('users').doc(user.uid);
 const status=text=>$('spInfo').textContent=text;
 try{
 const doc=await ref.get(),old=doc.data()||{};
 let pic=old.avatarImage||'';
 function preview(img){pic=img;$('spAvatar').hidden=!img;if(img)$('spAvatar').src=img}
 preview(pic);$('spProfile').hidden=false;status('');
 $('spPhoto').onchange=async e=>{
 if(!e.target.files[0])return;
 $('spSave').disabled=true;
 try{preview(await readAndResizeImage(e.target.files[0]));status('Salve para confirmar a foto.')}
 catch(err){status(err.message)}finally{$('spSave').disabled=false}
 };
 $('spRemove').onclick=()=>{preview('');$('spPhoto').value='';status('Salve para confirmar a remoção.')};
 $('spSave').onclick=async()=>{
 const name=(currentProfile&&currentProfile.name)||old.name||profile.name||user.displayName||'Jogador';
 $('spSave').disabled=true;
 try{
 const fields={name,avatarImage:pic};
 if((await ref.get()).exists)await ref.update(fields);
 else await ref.set({...fields,email:user.email||'',role:'player'});
 const mine=await db.collection('shFichas').where('ownerUid','==',user.uid).get();
 await Promise.all(mine.docs.map(d=>d.ref.update({ownerName:name})));
 status('Foto espiritual salva.');
 }catch{status('Não foi possível atualizar todos os dados do perfil. Tente novamente.')}
 finally{$('spSave').disabled=false}
 };
 }catch{status('Não foi possível consultar o perfil espiritual.')}
}

// Nome da conta: vale para todo o site. Atualiza o perfil HeartSoul (hsUsers), o perfil
// espiritual (users) quando existe, o nome do login e o nome gravado nas fichas espirituais.
function accountName(user, profile) {
 const $ = id => document.getElementById(id);
 const input = $('accName'), btn = $('accNameSave'), msg = $('accNameMsg');
 input.value = profile.name || user.displayName || '';
 const say = (text, kind) => { msg.textContent = text; msg.className = 'name-msg' + (kind ? ' ' + kind : ''); };
 async function save() {
  const name = input.value.replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!name) return say('Escreva um nome para a conta.', 'err');
  if (name === (currentProfile.name || '')) return say('Este já é o nome da conta.');
  btn.disabled = true; say('Salvando…');
  try {
   await db.collection('hsUsers').doc(user.uid).update({ name });
  } catch (err) {
   btn.disabled = false;
   return say('Não foi possível salvar o nome. Tente novamente.', 'err');
  }
  currentProfile.name = name;
  $('profileName').textContent = name;
  renderTopbar(currentProfile);
  let partial = false;
  try { await user.updateProfile({ displayName: name }); } catch (e) { partial = true; }
  try {
   const ref = db.collection('users').doc(user.uid);
   if ((await ref.get()).exists) await ref.update({ name });
   const mine = await db.collection('shFichas').where('ownerUid', '==', user.uid).get();
   await Promise.all(mine.docs.map(d => d.ref.update({ ownerName: name })));
  } catch (e) { partial = true; }
  btn.disabled = false;
  say(partial ? 'Nome salvo no HeartSoul. Parte dos dados de Shinigamis & Hollows não pôde ser atualizada agora; salve de novo mais tarde.' : 'Nome atualizado em todo o site.', partial ? 'err' : 'ok');
 }
 btn.addEventListener('click', save);
 input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); save(); } });
}
