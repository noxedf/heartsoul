if(window.firebase)firebase.initializeApp(window.FIREBASE_CONFIG);
const auth = window.firebase?.auth();
const db = window.firebase?.firestore();
window.HSCloud?.connect(auth,db);
async function getUserProfile(uid) {
const doc = await db.collection('hsUsers').doc(uid).get();
return doc.exists ? doc.data() : null;
}
// Um login Firebase pode pertencer a vários sites. A função cria somente
// o perfil Heart Soul, sem sobrescrever um perfil existente ou conceder cargo.
async function ensureHeartProfile(user, preferredName = '') {
const ref = db.collection('hsUsers').doc(user.uid);
return db.runTransaction(async tx => {
const snap = await tx.get(ref);
if (snap.exists) return snap.data();
const profile = {
name: (preferredName || user.displayName || (user.email || '').split('@')[0] || 'Jogador').trim().slice(0, 60),
email: user.email || '',
role: 'player'
};
tx.set(ref, { ...profile, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
return profile;
});
}
async function getFolders() {
const snap = await db.collection('hsFolders').orderBy('name').get();
return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
async function syncFolderMembership(ownerUid, oldFolderId, newFolderId) {
oldFolderId = oldFolderId || null;
newFolderId = newFolderId || null;
if (oldFolderId === newFolderId) return;
try {
if (newFolderId) {
await db.collection('hsFolders').doc(newFolderId).collection('hsMembers').doc(ownerUid).set({
uid: ownerUid,
updatedAt: firebase.firestore.FieldValue.serverTimestamp()
});
}
if (oldFolderId) {
const stillThere = await db.collection('hsSheets')
.where('ownerId', '==', ownerUid)
.where('folderId', '==', oldFolderId)
.limit(1).get();
if (stillThere.empty) {
await db.collection('hsFolders').doc(oldFolderId).collection('hsMembers').doc(ownerUid).delete();
}
}
} catch (err) {
console.warn('Não foi possível atualizar a marca de pasta/mesa:', err);
}
}
function escapeHtml(str) {
if (str === null || str === undefined) return '';
return String(str)
.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function formatAbilityDesc(text) {
if (!text) return '';
const lines = String(text).replace(/\r\n/g, '\n').split('\n');
const blocks = [];
let curList = null;
let curPara = null;
lines.forEach(raw => {
const line = raw.trim();
const li = line.match(/^[-•]\s+(.+)$/);
if (!line) {
curList = null; curPara = null;
} else if (li) {
if (!curList) { curList = { kind: 'list', items: [] }; blocks.push(curList); }
curList.items.push(li[1]);
curPara = null;
} else {
if (!curPara) { curPara = { kind: 'p', lines: [] }; blocks.push(curPara); }
curPara.lines.push(line);
curList = null;
}
});
return blocks.map(b => b.kind === 'list'
? `<ul class="ability-desc-list">${b.items.map(it => `<li>${escapeHtml(it)}</li>`).join('')}</ul>`
: `<p class="ability-desc-p">${escapeHtml(b.lines.join(' '))}</p>`
).join('');
}
function raceTraitNameDesc(str) {
if (!str) return { name: '', desc: '' };
const idx = str.indexOf(':');
if (idx === -1) return { name: str, desc: '' };
return { name: str.slice(0, idx).trim(), desc: str.slice(idx + 1).trim() };
}
function formatTraitBody(body) {
if (!body) return '';
const labelRe = /\.\s+(\p{Lu}[^.:]{0,44}):\s+/gu;
const matches = [];
let m;
while ((m = labelRe.exec(body))) {
matches.push({ label: m[1].trim(), start: m.index, contentStart: m.index + m[0].length });
}
if (matches.length === 0) {
return `<p class="trait-rich-body">${escapeHtml(body)}</p>`;
}
const intro = body.slice(0, matches[0].start + 1).trim();
const items = matches.map((mm, i) => {
const end = i + 1 < matches.length ? matches[i + 1].start + 1 : body.length;
return { label: mm.label, text: body.slice(mm.contentStart, end).trim() };
});
return `${intro ? `<p class="trait-rich-body">${escapeHtml(intro)}</p>` : ''}<ul class="trait-rich-list">${items.map(it => `<li><b>${escapeHtml(it.label)}:</b> ${escapeHtml(it.text)}</li>`).join('')}</ul>`;
}
function fmtDate(ts) {
if (!ts) return '';
const d = ts.toDate ? ts.toDate() : new Date(ts);
return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function guardPage(requiredRole, onReady) {
let started = false;
let responded = false;
const connTimeout = setTimeout(() => {
if (!responded) showConnectionError();
}, 9000);
auth.onAuthStateChanged(async (user) => {
responded = true;
clearTimeout(connTimeout);
if (!user) {
location.href='login.html?next='+encodeURIComponent(location.pathname.split('/').pop()+location.search+location.hash);
return;
}
const profile = await getUserProfile(user.uid) || await ensureHeartProfile(user);
if (!profile) {
await auth.signOut();
location.href = 'login.html';
return;
}
if (requiredRole && profile.role !== requiredRole) {
location.href = profile.role === 'master' ? 'master.html' : 'minhas-fichas.html';
return;
}
if (started) return;
started = true;
if(document.readyState!=="complete"&&!window.HSCover&&document.querySelector('script[src="shared/hub.js"]'))await new Promise(resolve=>document.addEventListener("DOMContentLoaded",resolve,{once:true}));
await window.HSCloud?.ready;
onReady(user, profile);
});
}
function showConnectionError() {
if (document.getElementById('connErrorOverlay')) return;
const overlay = document.createElement('div');
overlay.id = 'connErrorOverlay';
overlay.className = 'conn-error-overlay';
overlay.innerHTML = `
<div class="conn-error-box">
<p class="conn-error-title"><i class="uic uic-warn" aria-hidden="true"></i> Não foi possível conectar</p>
<p class="hint">Verifique sua internet e tente novamente.</p>
<button class="btn" type="button">Recarregar</button>
</div>`;
overlay.querySelector('.btn').addEventListener('click', () => location.reload());
document.body.appendChild(overlay);
}
function initOfflineBanner() {
if (document.getElementById('offlineBanner')) return;
const banner = document.createElement('div');
banner.id = 'offlineBanner';
banner.className = 'offline-banner';
if(document.querySelector('.portal-page'))return;
banner.setAttribute('role', 'status');
banner.setAttribute('aria-live', 'polite');
banner.innerHTML = `<span class="dot" aria-hidden="true"></span> Sem conexão — reconectando automaticamente quando a internet voltar…`;
document.body.appendChild(banner);
function update() {
banner.classList.toggle('show', !navigator.onLine);
}
window.addEventListener('online', update);
window.addEventListener('offline', update);
update();
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', initOfflineBanner);
} else {
initOfflineBanner();
}
function renderTopbar(profile) {
const el = document.getElementById('topbarRight');
if (!el) return;
const roleLabel = profile.role === 'master' ? '<span class="badge-master">Mestre</span>' : '';
const avatarImg = profile.avatarImage
? `<img src="${profile.avatarImage}" alt="" class="topbar-avatar">`
: `<span class="topbar-avatar ph" aria-hidden="true">${escapeHtml(((profile.name || '?').trim().charAt(0) || '?').toUpperCase())}</span>`;
const currentPage = location.pathname.split('/').pop() || 'login.html';
const navLink = (file, icon, label, extra = '', after = '') => {
const isActive = currentPage === file;
const cls = 'btn-link' + (isActive ? ' active' : '');
const aria = isActive ? ' aria-current="page"' : '';
const shortMap = { 'master.html': 'Painel', 'minhas-fichas.html': 'Fichas', 'mesa.html': 'Mesa', 'dados.html': 'Dados', 'livro-de-regras.html': 'Regras', 'perfil.html': 'Perfil', 'patch-notes.html': 'Novidades' };
return `<a href="${file}" class="${cls}" title="${label}"${aria}${extra}>${icon}<span class="nav-label" data-short="${shortMap[file] || label}">${label}</span>${after}</a>`;
};
const homeHref = profile.role === 'master' ? 'master.html' : 'minhas-fichas.html';
const fichasGroup = profile.role === 'master'
? navLink('master.html', '<i class="uic uic-shield" aria-hidden="true"></i>', 'Painel do Mestre') + navLink('minhas-fichas.html', '<i class="uic uic-scroll" aria-hidden="true"></i>', 'Minhas Fichas (Jogador)')
: navLink('minhas-fichas.html', '<i class="uic uic-scroll" aria-hidden="true"></i>', 'Minhas Fichas');
const userChip = (cls) => `<span class="topbar-user${cls}">${avatarImg}<span class="user-text"><span class="hello">Olá,</span> <span class="who">${escapeHtml(profile.name)}</span></span>${roleLabel}</span>`;
el.innerHTML = `
${userChip(' topbar-user-m')}
<button class="topbar-toggle" id="topbarToggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="topbarMenu"><i class="uic uic-menu" aria-hidden="true"></i></button>
<div class="topbar-menu" id="topbarMenu">
<span class="topbar-user">${avatarImg}<span class="user-text"><span class="hello">Olá,</span> <span class="who">${escapeHtml(profile.name)}</span></span>${roleLabel}</span>
<span class="topbar-group" data-group-label="Fichas">${fichasGroup}</span>
<span class="topbar-divider" aria-hidden="true"></span>
<span class="topbar-group" data-group-label="Ferramentas">
${navLink('mesa.html', '<i class="uic uic-map" aria-hidden="true"></i>', 'Mesa')}
${navLink('dados.html', '<i class="uic uic-dice" aria-hidden="true"></i>', 'Rolagem de Dados')}
${navLink('livro-de-regras.html', '<i class="uic uic-book" aria-hidden="true"></i>', 'Livro de Regras', ' target="_blank" rel="noopener"')}
</span>
<span class="topbar-divider" aria-hidden="true"></span>
<span class="topbar-group" data-group-label="Conta">
${navLink('perfil.html', '<i class="uic uic-person" aria-hidden="true"></i>', 'Meu Perfil')}
${navLink('patch-notes.html', '<i class="uic uic-sparkles" aria-hidden="true"></i>', 'Novidades', '', '<span id="patchNotesBadge" class="new-dot hidden"></span>')}
</span>
</div>
`;
const brand = document.querySelector('.topbar .brand');
if (brand && !brand.closest('a')) {
const brandLink = document.createElement('a');
brandLink.href = homeHref;
brandLink.className = 'brand-link';
brandLink.setAttribute('aria-label', 'Ir para o início');
while (brand.firstChild) brandLink.appendChild(brand.firstChild);
brand.appendChild(brandLink);
}
const toggleBtn = document.getElementById('topbarToggle');
const menu = document.getElementById('topbarMenu');
const closeMenu = () => { menu.classList.remove('open'); toggleBtn.setAttribute('aria-expanded', 'false'); toggleBtn.setAttribute('aria-label', 'Abrir menu'); };
toggleBtn.addEventListener('click', () => {
const open = menu.classList.toggle('open');
toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
toggleBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
});
menu.querySelectorAll('a, button').forEach(elMenu => elMenu.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', (e) => {
if (e.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); toggleBtn.focus(); }
});
document.addEventListener('click', (e) => {
if (!menu.classList.contains('open')) return;
if (menu.contains(e.target) || toggleBtn.contains(e.target)) return;
closeMenu();
});
const badge = document.getElementById('patchNotesBadge');
if (badge) {
fetch('patch-notes.json').then(r => r.ok ? r.json() : []).then(notes => {
if (Array.isArray(notes) && notes.length && notes[0].id !== HSCloud.getItem('hsPatchNotesSeen')) {
badge.classList.remove('hidden');
}
}).catch(() => {});
}
}
const TABLE_SUBCOLLECTIONS = [
'tokens', 'rolls', 'scenes', 'drawings', 'fog', 'pings',
'templates', 'initiative', 'presence', 'chatMessages'
];
async function deleteAllDocs(queryOrCollectionRef) {
const snap = await queryOrCollectionRef.get();
const docs = snap.docs;
for (let i = 0; i < docs.length; i += 450) {
const batch = db.batch();
docs.slice(i, i + 450).forEach(d => batch.delete(d.ref));
await batch.commit();
}
}
async function deleteTableCascade(tableId) {
const tableRef = db.collection('hsTables').doc(tableId);
for (const sub of TABLE_SUBCOLLECTIONS) {
await deleteAllDocs(tableRef.collection(sub));
}
await tableRef.delete();
}
async function cleanupMasterOwnedData(uid) {
const foldersSnap = await db.collection('hsFolders').where('createdBy', '==', uid).get();
for (const folderDoc of foldersSnap.docs) {
try {
const sheetsSnap = await db.collection('hsSheets')
.where('folderId', '==', folderDoc.id)
.where('masterId', '==', uid)
.get();
if (!sheetsSnap.empty) {
const batch = db.batch();
sheetsSnap.forEach(d => batch.update(d.ref, { folderId: null, folderName: null, masterId: null }));
await batch.commit();
}
} catch (err) {
console.error('Não foi possível desvincular fichas da pasta ' + folderDoc.id + ':', err);
}
await folderDoc.ref.delete();
}
const tablesSnap = await db.collection('hsTables').where('createdBy', '==', uid).get();
for (const tableDoc of tablesSnap.docs) {
await deleteTableCascade(tableDoc.id);
}
}
async function deleteOwnAccount() {
const user = auth.currentUser;
if (!user) return;
const sure = await HSMenu84.ask('Excluir seu perfil e fichas do Heart Soul? Se você for mestre, suas campanhas e mesas do Heart Soul também serão excluídas. Seu login compartilhado e seus dados nos outros RPGs serão mantidos. Esta ação não pode ser desfeita. Deseja continuar?');
if (!sure) return;
try {
const providers = user.providerData.map(p => p.providerId);
if (providers.includes('password')) {
const password = await HSMenu84.password('Digite sua senha para confirmar a exclusão do perfil HeartSoul.');
if (!password) return;
const cred = firebase.auth.EmailAuthProvider.credential(user.email, password);
await user.reauthenticateWithCredential(cred);
} else if (providers.includes('google.com')) {
await user.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
} else {
throw new Error('Não foi possível confirmar a identidade com o método de login atual.');
}
const profile = await getUserProfile(user.uid);
if (profile && profile.role === 'master') {
await cleanupMasterOwnedData(user.uid);
}
const sheetsSnap = await db.collection('hsSheets').where('ownerId', '==', user.uid).get();
if (!sheetsSnap.empty) {
const batch = db.batch();
sheetsSnap.forEach(doc => batch.delete(doc.ref));
await batch.commit();
}
await db.collection('hsUsers').doc(user.uid).delete();
await HSMenu84.message('Seu perfil HeartSoul foi excluído. Seu login nos outros RPGs continua ativo.');
await auth.signOut();
location.href = 'login.html';
} catch (err) {
const wrongPass = err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential';
HSMenu84.notice('Erro ao excluir conta: ' + (wrongPass ? 'senha incorreta.' : err.message));
}
}
