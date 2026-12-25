const BODY_PARTS_TABLE = [
['cabeca', 'Cabeça'], ['tronco', 'Tronco'],
['braco_esq', 'Braço Esquerdo'], ['braco_dir', 'Braço Direito'],
['perna_esq', 'Perna Esquerda'], ['perna_dir', 'Perna Direita']
];
const BODY_PART_LABEL = Object.fromEntries(BODY_PARTS_TABLE);
const DEFAULT_PART_HP = 10;
function defaultTokenHp() {
const hp = {};
BODY_PARTS_TABLE.forEach(([k]) => { hp[k] = { max: DEFAULT_PART_HP, cur: DEFAULT_PART_HP }; });
return hp;
}
function defaultTokenArmor() {
const armor = {};
BODY_PARTS_TABLE.forEach(([k]) => { armor[k] = { max: 0, cur: 0 }; });
return armor;
}
function armorFromSheetResources(resources) {
if (!resources || !resources.armor) return defaultTokenArmor();
const armor = {};
BODY_PARTS_TABLE.forEach(([k]) => {
const part = resources.armor[k];
armor[k]={max:part?.max||0,cur:part?.cur??part?.max??0};
});
return armor;
}
function hpFromSheetResources(resources) {
if (!resources || !resources.hp) return defaultTokenHp();
const hp = {};
BODY_PARTS_TABLE.forEach(([k]) => {
const part = resources.hp[k]||resources.hp[k.startsWith('braco_')?'bracos':k.startsWith('perna_')?'pernas':''];
hp[k]={...part,max:part?.max||0,cur:part?.cur??part?.max??0};
});
for(const [k,v] of Object.entries(resources.hp))if(k.startsWith('forma_'))hp[k]=v;
return hp;
}
function hpFractionColor(pct) {
return pct > 60 ? '#7fb27a' : (pct > 25 ? '#d8b45c' : '#c9564f');
}
function tokenPartsHpPercent(tok) {
const hp = tok.hp || {};
return BODY_PARTS_TABLE.map(([k, label]) => {
const p = hp[k] || { cur: 0, max: 0 };
const max = p.max || 0;
const pct = max ? Math.max(0, Math.min(100, Math.round(((p.cur || 0) / max) * 100))) : null;
return { key: k, label, pct };
});
}
function tokenPartsArmorPercent(tok) {
const armor = tok.armor || {};
return BODY_PARTS_TABLE.map(([k, label]) => {
const p = armor[k] || { cur: 0, max: 0 };
const max = p.max || 0;
const pct = max ? Math.max(0, Math.min(100, Math.round(((p.cur || 0) / max) * 100))) : null;
return { key: k, label, pct, broken: max > 0 && (p.cur || 0) <= 0 };
});
}
function renderDiceTargetOptions() {
const select = document.getElementById('diceTargetSelect');
const targetRow = document.getElementById('diceTargetRow');
const emptyHint = document.getElementById('diceTargetEmpty');
if (!select) return;
const prevValue = select.value;
const tokens = Object.values(liveTokens).filter(t => isTokenInActiveScene(t) && !t.prop && !t.creature56);
if (!tokens.length) {
if (targetRow) targetRow.classList.add('hidden');
if (emptyHint) emptyHint.classList.remove('hidden');
select.innerHTML = '<option value="">— sem alvo (rolagem livre) —</option>';
select.value = '';
updateDiceTargetUiState();
return;
}
if (targetRow) targetRow.classList.remove('hidden');
if (emptyHint) emptyHint.classList.add('hidden');
const options = tokens.map(t => `<option value="${t.id}">${escapeHtml(t.name || 'Token')}</option>`).join('');
select.innerHTML = `<option value="">— sem alvo (rolagem livre) —</option>${options}`;
if (prevValue && tokens.some(t => t.id === prevValue)) select.value = prevValue;
updateDiceTargetUiState();
}
function getSelectedDiceAction() {
const checked = document.querySelector('#diceActionToggle input[name="diceAction"]:checked');
return checked ? checked.value : 'damage';
}
function getCheckedBodyParts() {
return Array.from(document.querySelectorAll('#diceBodyPartChecks input[type=checkbox]:checked'))
.map(cb => cb.value);
}
function updateDiceTargetUiState() {
const targetSel = document.getElementById('diceTargetSelect');
const partRow = document.getElementById('dicePartRow');
if (!targetSel || !partRow) return;
const targetId = targetSel.value;
if (!targetId) {
partRow.classList.add('hidden');
return;
}
partRow.classList.remove('hidden');
}
function kitStamp551(sheet){return JSON.stringify([sheet.inventoryItems,sheet.resources?.armor,sheet.resources?.hp])}
async function openKit551(tokenId,repairZone){
 const id=liveTokens[tokenId]?.sheetId;
 if(!id)return;
 try{
  const ref=db.collection('hsSheets').doc(id),sheet=(await ref.get()).data();
  if(!sheet)throw Error('Ficha indisponível.');
  const expected=kitStamp551(sheet),items=sheet.inventoryItems||[],rows=HS55.parts(items,sheet.resources?.armor);
  const dialog=document.createElement('dialog'),E=HS55.esc;
  dialog.className='desk551';dialog.setAttribute('aria-label','Equipamentos na mesa');
  const option=(x,i)=>`<option value="${i}">${E(items[x.i].name)} · ${HS55.regions[x.key]|| (x.kind==='shield'?'Escudo':'Arma')} · ${x.cur}/${x.max}</option>`;
  dialog.innerHTML=`<form><button type="button" data-close>Fechar</button>
    <h3>${E(sheet.characterName)} · Equipamentos</h3>
    ${HS55.diagram(items,rows)}
    <label>Operação<select name="mode"><option value="damage">Dano após defesa</option>${rows.length?'<option value="wear">Desgaste direto</option><option value="repair">Reparo</option>':''}</select></label>
    <div data-hit><label>Região atingida<select name="zone">${Object.entries(HS55.regions).filter(([k])=>sheet.resources?.hp?.[k]).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label>
    <label>Intercepção<select name="shield"><option value="-1">Sem escudo</option>${rows.filter(x=>x.active&&x.kind==='shield'&&x.cur).map(x=>option(x,x.i)).join('')}</select></label>
    <details><summary>Propriedades do ataque</summary>
    <label>Penetração (%)<input type="number" name="pen" min="0" max="100" value="0"></label>
    <label>Extra antiarmadura (%)<input type="number" name="anti" min="0" value="0"></label>
    <label>Alvo<select name="scope"><option value="armor">Armadura</option><option value="shield">Escudo</option><option value="both">Ambos</option></select></label>
    <label>Elemento<input name="element" maxlength="60"></label><label><input type="checkbox" name="impact"> Impacto</label></details></div>
    <div data-piece hidden><label>Peça<select name="piece">${rows.map(option).join('')}</select></label>
    <label><input type="checkbox" name="rust"> Corrosão</label></div>
    <label>Pontos<input name="points" type="number" min="1" step="1" required value="1"></label>
    <output aria-live="polite"></output><button type="submit">Aplicar à ficha e ao token</button></form>`;
  document.body.append(dialog);dialog.onclose=()=>dialog.remove();
  const form=dialog.querySelector('form'),v=form.elements;
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  const preview=()=>{
    const hit=v.mode.value==='damage',zone=v.zone.value,points=HS55.n(v.points.value);
    dialog.querySelector('[data-hit]').hidden=!hit;dialog.querySelector('[data-piece]').hidden=hit;
    const opts={expected,expectedId:id,shield:+v.shield.value,pen:+v.pen.value,anti:+v.anti.value,scope:v.scope.value,impact:v.impact.checked,element:v.element.value,rust:v.rust.checked};
    const out=form.querySelector('output');
    if(hit){
      const r=HS55.hit(rows,{...opts,zone,damage:points});
      if(!rows.some(x=>x.active&&x.key===zone))r.body=Math.max(0,r.body-HS55.n(sheet.resources?.armor?.[zone]?.cur));
      out.textContent=[...r.changes.map(x=>items[x.i].name+' −'+x.used),HS55.regions[zone]+' −'+r.body+' HP'].join(' · ');
    }else{
      opts.piece=+v.piece.value;const x=rows[opts.piece];
      out.textContent=x.cur+' → '+Math.max(0,Math.min(x.max,x.cur+(v.mode.value==='repair'?points:-Math.max(0,points-(opts.rust&&x.corrosion?3:0)))))+' / '+x.max;
    }
    return opts
  };
  if(repairZone){
    const j=rows.findIndex(x=>x.active&&x.key===repairZone&&x.cur<x.max);
    if(j<0)return dialog.remove(),alert('Nenhuma peça danificada nessa região. Confira o inventário.');
    v.mode.value='repair';v.piece.value=String(j);v.points.value=String(rows[j].max-rows[j].cur);
  }
  form.oninput=preview;preview();
  form.onsubmit=async e=>{
   e.preventDefault();const opts=preview(),mode=v.mode.value;
   if(mode==='damage'&&!v.zone.value)return alert('Região indisponível.');
   const b=form.querySelector('[type=submit]');if(b.disabled)return;b.disabled=true;
   const r=await applyRollToBodyPart(tokenId,mode==='damage'?[v.zone.value]:[],mode,+v.points.value,opts);
   if(r){dialog.close();alert('Ficha e token atualizados. '+r.wear.join(' · '))}
   else b.disabled=false
  };
  dialog.showModal();
 }catch(e){alert(e.code==='permission-denied'?'Este painel exige acesso à ficha do personagem.':e.message)}
}
async function applyRollToBodyPart(tokenId, partKeys, action, amount,options={}) {
const critical=!options.expected&&action==='damage'&&partKeys.includes('cabeca')&&!!document.getElementById('pierce48')?.checked;
if(!options.expected&&document.getElementById('pierce48'))document.getElementById('pierce48').checked=false;
amount=Math.max(0,amount);
const ref = db.collection('hsTables').doc(curTable.id).collection('tokens').doc(tokenId);
try {
const linked=typeof liveTokens!=='undefined'&&liveTokens[tokenId]?.sheetId;
let sheetRef=linked?db.collection('hsSheets').doc(linked):null;
if(sheetRef&&!options.expected){
 try{if(!(await sheetRef.get()).exists)sheetRef=null}
 catch(e){if(e.code==='permission-denied')sheetRef=null;else throw e}
}
if(options.expectedId&&options.expectedId!==linked)throw Error('O token mudou de ficha. Reabra o painel.');
if(options.expected&&!sheetRef)throw Error('Ficha indisponível. Reabra o painel.');
const applied = await db.runTransaction(async (tx) => {
const snap = await tx.get(ref);
if (!snap.exists) return null;
const data = snap.data();
if(data.creature56)throw Error("Use Ficha e combate para esta anatomia.");
if((linked||null)!==(data.sheetId||null))throw Error('O token mudou de ficha. Reabra o painel.');
const sheet=sheetRef?(await tx.get(sheetRef)).data():null;
if(sheetRef&&!sheet)throw Error('Ficha indisponível.');
if(options.expected&&options.expected!==kitStamp551(sheet))throw Error('A ficha mudou. Confira os valores novamente.');
const hp=sheet?.resources?.hp?hpFromSheetResources(sheet.resources):Object.assign({},defaultTokenHp(),data.hp||{});
let armor = armorFromSheetResources({armor:sheet?.resources?.armor||data.armor});
const items=sheet?.inventoryItems||[];
let rows=items.length?HS55.parts(items,armor):[];
const wear=[];
if(options.piece!=null){
 const x=rows[options.piece];if(!x)throw Error('Selecione uma peça.');
 const old=x.cur;
 x.cur=Math.max(0,Math.min(x.max,x.cur+(action==='repair'?amount:-Math.max(0,amount-(x.corrosion&&options.rust?3:0)))));
 wear.push(items[x.i].name+' · '+old+' → '+x.cur);
}

const results = partKeys.map(partKey => {
const part = hp[partKey] || { max: 0, cur: 0 };
const before = part.cur;
const armorPart = armor[partKey] || { max: 0, cur: 0 };
const armorBefore = armorPart.cur;
let remaining = amount;
if(action!=='heal'&&rows.some(x=>x.active&&(x.key===partKey||x.kind==='shield'&&x.i===options.shield))){
 const hit=HS55.hit(rows,{...options,damage:amount,zone:partKey});
 rows=hit.next;remaining=hit.body;
 for(const x of hit.changes)wear.push(items[x.i].name+' −'+x.used+' · '+x.cur+'/'+x.max);
 const next=HS55.sync(items,rows);
 if(rows.some(x=>x.active&&x.key===partKey))armor[partKey]=next[partKey];
 else if(armorPart.cur>0){const held=Math.min(armorPart.cur,remaining);remaining-=held;armorPart.cur-=held}
}else if (action !== 'heal' && armorPart.cur > 0) {
const absorbed = Math.min(armorPart.cur, amount);
armor[partKey] = { max: armorPart.max, cur: armorPart.cur - absorbed };
remaining = amount - absorbed;
}
const isCrit=!options.expected&&critical&&partKey==='cabeca'&&remaining>0;
HSMargem.change(hp,partKey,action==='heal'?amount:-remaining,data.undead48,isCrit);
const after=part.cur;
return { partKey, before, after, max: part.max, armorBefore, armorAfter: armor[partKey].cur, armorMax: armorPart.max };
});
if(sheet){
 if(rows.length){
   const next=HS55.sync(items,rows);
   for(const x of rows)if(x.active&&x.kind==='armor')armor[x.key]=next[x.key];
 }
 tx.update(sheetRef,{'resources.hp':hp,'resources.armor':armor,...(rows.length?{inventoryItems:items}:{}),updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
}
if(!sheet&&linked){
 // Um jogador sem leitura da ficha pode aplicar a rolagem somente aos recursos regionais.
 const changes={updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 for(const k of partKeys){
   changes['resources.hp.'+k]=hp[k];
   if(action!=='heal')changes['resources.armor.'+k]=armor[k];
 }
 tx.update(db.collection('hsSheets').doc(linked),changes);
}
tx.update(ref, { hp, armor, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
return { targetName: data.name || 'Token', results, hp, armor, wear, saved:!!sheet, sheetId: data.sheetId || null };
});
return applied;
} catch (err) {
alert(err.message);console.error('Erro ao aplicar dano/cura no HP do alvo:', err);
return null;
}
}
async function syncTokenHpToSheet(sheetId, hp) {
if (!sheetId) return;
try {
await db.collection('hsSheets').doc(sheetId)
.update({ 'resources.hp': hp, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
} catch (err) {
console.warn('Não foi possível sincronizar o HP com a ficha:', err);
}
}
async function syncTokenArmorToSheet(sheetId, armor) {
if (!sheetId) return;
try {
await db.collection('hsSheets').doc(sheetId)
.update({ 'resources.armor': armor, updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
} catch (err) {
console.warn('Não foi possível sincronizar o HP de Armadura com a ficha:', err);
}
}
const TABLE_QUICK_DICE = [4, 6, 8, 10, 12, 20, 100];
let tableRollHistory = [];
function tableRollDie(sides) { return 1 + Math.floor(Math.random() * sides); }
const TABLE_DICE_HELP = 'Exemplos: d20, 2d6+3, 2#d20, 4#d6kl2.';
function parseTableRollCommand(raw) {
const cmd = (raw || '').trim().toLowerCase().replace(/\s+/g, '');
if (!cmd) return { error: 'Digite um comando de rolagem.' };
if (cmd.includes('#')) return parseTableAdvantage(cmd, raw);
return parseTableSum(cmd, raw);
}
function parseTableAdvantage(cmd, raw) {
const m = cmd.match(/^(\d*)#d(\d+)(k[hl])?(\d*)([+-]\d+)?$/);
if (!m) return { error: `Não entendi "${raw}". ${TABLE_DICE_HELP}` };
const [, nStr, xStr, keepMode, keepNStr, modStr] = m;
const sides = parseInt(xStr, 10);
if (!sides || sides < 2 || sides > 1000) return { error: 'Escolha um dado entre d2 e d1000.' };
let n = nStr ? parseInt(nStr, 10) : 2;
if(n>30&&sides===20&&(!keepNStr||Number(keepNStr)===1)){
 if(!Number.isSafeInteger(n))return {error:'Quantidade inválida.'};
 const r=HS53.roll((n-1)*(keepMode==='kl'?-1:1));
 return {ok:true,label:cmd,detail:r.text,total:r.die+Number(modStr||0),isNat20:r.die===20,isNat1:r.die===1};
}
n = Math.max(2, Math.min(30, n));
const mod = modStr ? parseInt(modStr, 10) : 0;
const rolls = Array.from({ length: n }, () => tableRollDie(sides));
let keepN = keepNStr ? parseInt(keepNStr, 10) : 1;
keepN = Math.max(1, Math.min(n, keepN));
const mode = keepMode === 'kl' ? 'kl' : 'kh';
const sorted = rolls.map((v, i) => ({ v, i })).sort((a, b) => mode === 'kl' ? a.v - b.v : b.v - a.v);
const keptIdx = new Set(sorted.slice(0, keepN).map(o => o.i));
const kept = rolls.filter((_, i) => keptIdx.has(i));
const total = kept.reduce((a, b) => a + b, 0) + mod;
let label = `${n}#d${sides}${mode}${keepN}`;
if (mod) label += (mod > 0 ? `+${mod}` : `${mod}`);
const shown = rolls.map((v, i) => keptIdx.has(i) ? `<b style="color:var(--gold-dim)">${v}</b>` : v).join(', ');
const detail = `[${shown}]${mode === 'kl' ? ' · desvantagem' : (keepN === 1 && n === 2 ? ' · vantagem' : ' · melhor de ' + n)}`;
const isNat20 = sides === 20 && keepN === 1 && kept[0] === 20;
const isNat1 = sides === 20 && keepN === 1 && kept[0] === 1;
return { ok: true, label, detail, total, isNat20, isNat1 };
}
function parseTableSum(cmd, raw) {
const termRe = /([+-]?)(\d*d\d+|\d+)/gi;
const terms = [];
let idx = 0, match;
while ((match = termRe.exec(cmd)) !== null) {
if (match.index !== idx) return { error: `Não entendi "${raw}". ${TABLE_DICE_HELP}` };
idx = termRe.lastIndex;
terms.push({ sign: match[1] === '-' ? -1 : 1, text: match[2] });
}
if (idx !== cmd.length || terms.length === 0) return { error: `Não entendi "${raw}". ${TABLE_DICE_HELP}` };
let total = 0, diceCount = 0;
const parts = [];
for (const term of terms) {
const dMatch = term.text.match(/^(\d*)d(\d+)$/);
if (dMatch) {
let n = dMatch[1] ? parseInt(dMatch[1], 10) : 1;
n = Math.max(1, Math.min(30, n));
const sides = parseInt(dMatch[2], 10);
if (!sides || sides < 2 || sides > 1000) return { error: 'Escolha dados entre d2 e d1000.' };
diceCount += n;
if (diceCount > 50) return { error: 'Muitos dados na mesma rolagem — no máximo 50 ao todo.' };
const rolls = Array.from({ length: n }, () => tableRollDie(sides));
const sum = rolls.reduce((a, b) => a + b, 0);
total += term.sign * sum;
parts.push({ type: 'dice', sign: term.sign, n, sides, rolls, sum });
} else {
const value = parseInt(term.text, 10);
total += term.sign * value;
parts.push({ type: 'mod', sign: term.sign, value });
}
}
if (diceCount === 0) return { error: 'Inclua ao menos um dado na rolagem, ex: 1d20+3.' };
const label = terms.map((t, i) => (i === 0 ? (t.sign < 0 ? '-' : '') : (t.sign < 0 ? ' - ' : ' + ')) + t.text).join('');
const detail = parts.map(p => p.type === 'dice'
? `${p.sign < 0 ? '-' : ''}${p.n}d${p.sides}[${p.rolls.join(', ')}]`
: (p.sign < 0 ? '-' : '+') + p.value
).join('  ');
const isSingleD20 = parts.length === 1 && parts[0].type === 'dice' && parts[0].n === 1 && parts[0].sides === 20 && parts[0].sign === 1;
const isNat20 = isSingleD20 && parts[0].rolls[0] === 20;
const isNat1 = isSingleD20 && parts[0].rolls[0] === 1;
return { ok: true, label, detail, total, isNat20, isNat1 };
}
function renderTableDiceQuickRow() {
const el = document.getElementById('diceQuickRow');
el.innerHTML = TABLE_QUICK_DICE.map(f => `<button type="button" data-quick="d${f}">d${f}</button>`).join('') +
`<button type="button" data-quick="2#d20">Vant.</button>` +
`<button type="button" data-quick="2#d20kl">Desv.</button>` +
`<button type="button" id="saldoMesa53">Acumular</button>` +
`<button type="button" id="diceInitBtn" class="dice-quick-init" title="Rola a sua iniciativa (d20 + seu modificador) e entra na ordem de turnos"><i class="uic uic-swords" aria-hidden="true"></i> Iniciativa</button>`;
el.querySelectorAll('[data-quick]').forEach(btn => {
btn.addEventListener('click', () => {
document.getElementById('diceCmdInput').value = btn.dataset.quick;
document.getElementById('diceCmdInput').focus();
});
});
document.getElementById('saldoMesa53').onclick=()=>{
 const pair=prompt('Vantagens e desvantagens, separadas por espaço','2 1');
 if(pair===null)return;
 if(!/^\d+\s+\d+$/.test(pair.trim()))return alert('Use dois números inteiros. Exemplo 3 1.');
 const [a,b]=pair.trim().split(/\s+/).map(Number),net=a-b;
 const input=document.getElementById('diceCmdInput');
 input.value=net?(Math.abs(net)+1)+'#d20'+(net<0?'kl':'kh'):'d20';input.focus();
};
const initBtn = document.getElementById('diceInitBtn');
if (initBtn) initBtn.addEventListener('click', () => rollMyInitiativeQuick());
}
let rollsPublicMap = {};
let rollsMineMap = {};
let diceRollSeenIds = null;
let diceFreshRollIds = new Set();
function mergeAndRenderRolls() {
const merged = Object.assign({}, rollsPublicMap, rollsMineMap);
const list = Object.keys(merged)
.map(id => merged[id])
.sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt))
.slice(0, 50);
if (diceRollSeenIds === null) {
diceRollSeenIds = new Set(list.map(h => h.id));
} else {
const freshOldestFirst = list.filter(h => !diceRollSeenIds.has(h.id)).reverse();
freshOldestFirst.forEach(h => {
diceRollSeenIds.add(h.id);
diceFreshRollIds.add(h.id);
showDiceRollToast(h);
});
}
tableRollHistory = list.slice();
renderTableDiceLog();
}
function tsMillis(ts) {
if (!ts) return 0;
return ts.toDate ? ts.toDate().getTime() : new Date(ts).getTime();
}
function showRollsSyncError(context, err) {
console.error(`Erro ao sincronizar rolagens (${context}):`, err);
const errEl = document.getElementById('diceErr');
if (!errEl) return;
const isIndexError = err && (err.code === 'failed-precondition' || /index/i.test(err.message || ''));
errEl.textContent = isIndexError
? `Não foi possível sincronizar as rolagens (${context}): falta criar um índice no Firestore. Veja o console do navegador (F12) — o erro traz um link para criar o índice automaticamente, ou rode "firebase deploy --only firestore:indexes".`
: `Não foi possível sincronizar as rolagens (${context}): ${err.message || err}`;
errEl.style.display = 'block';
}
function listenRolls() {
const rollsRef = db.collection('hsTables').doc(curTable.id).collection('rolls');
if (isTableOwner()) {
rollsPublicMap = {}; rollsMineMap = {};
rollsUnsub = rollsRef.orderBy('createdAt', 'desc').limit(50)
.onSnapshot(snap => {
rollsPublicMap = {};
snap.docs.forEach(d => { rollsPublicMap[d.id] = { id: d.id, ...d.data() }; });
mergeAndRenderRolls();
}, err => showRollsSyncError('mestre', err));
return;
}
const unsubPublic = rollsRef.where('hidden', '==', false).orderBy('createdAt', 'desc').limit(50)
.onSnapshot(snap => {
rollsPublicMap = {};
snap.docs.forEach(d => { rollsPublicMap[d.id] = { id: d.id, ...d.data() }; });
mergeAndRenderRolls();
}, err => showRollsSyncError('rolagens públicas', err));
const unsubMine = rollsRef.where('by', '==', curUser.uid).orderBy('createdAt', 'desc').limit(50)
.onSnapshot(snap => {
rollsMineMap = {};
snap.docs.forEach(d => { rollsMineMap[d.id] = { id: d.id, ...d.data() }; });
mergeAndRenderRolls();
}, err => showRollsSyncError('minhas rolagens', err));
rollsUnsub = () => { unsubPublic(); unsubMine(); };
}
const DICE_LOG_COLLAPSE_KEY = 'heartsoul_diceLogCollapsed';
function isDiceLogCollapsed() {
try { return localStorage.getItem(DICE_LOG_COLLAPSE_KEY) === '1'; }
catch (err) { return false; }
}
function applyDiceLogCollapsed(collapsed) {
const log = document.getElementById('diceLog');
const btn = document.getElementById('diceLogToggle');
if (!log || !btn) return;
log.classList.toggle('hidden', collapsed);
btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
updateDiceLogCount();
}
function updateDiceLogCount() {
const el = document.getElementById('diceLogCount');
if (!el) return;
const n = tableRollHistory.length;
el.textContent = (isDiceLogCollapsed() && n) ? `(${n} ${n === 1 ? 'rolagem' : 'rolagens'})` : '';
}
function initDiceLogToggle() {
const btn = document.getElementById('diceLogToggle');
if (!btn) return;
applyDiceLogCollapsed(isDiceLogCollapsed());
btn.addEventListener('click', () => {
const collapsed = !isDiceLogCollapsed();
try { localStorage.setItem(DICE_LOG_COLLAPSE_KEY, collapsed ? '1' : '0'); } catch (err) {}
applyDiceLogCollapsed(collapsed);
});
}
function renderTableDiceLog() {
const el = document.getElementById('diceLog');
updateDiceLogCount();
if (!tableRollHistory.length) {
el.innerHTML = '<div class="dice-empty">Nenhuma rolagem ainda.</div>';
return;
}
el.innerHTML = tableRollHistory.map(h => {
const isFresh = diceFreshRollIds.has(h.id);
const freshClass = isFresh ? ' de-fresh' + (h.isNat20 ? ' de-crit' : '') + (h.isNat1 ? ' de-fail' : '') : '';
return `
<div class="dice-entry${h.hidden ? ' de-hidden' : ''}${freshClass}">
<div class="de-head">
<span class="de-cmd">${escapeHtml(h.label)}${h.byName ? ` · ${escapeHtml(h.byName)}` : ''}${h.hidden ? ' · <i class="uic uic-eyeslash" aria-hidden="true"></i> oculta' : ''}</span>
<span class="de-total${h.isNat20 ? ' crit' : ''}${h.isNat1 ? ' fail' : ''}">${h.total}</span>
</div>
<div class="de-detail">${h.detail}${h.isNat20 ? ' · <i class="uic uic-party" aria-hidden="true"></i> 20 natural!' : ''}${h.isNat1 ? ' · <i class="uic uic-skull" aria-hidden="true"></i> 1 natural' : ''}</div>
${h.applyAction ? `
<div class="de-apply">
${h.applyAction === 'heal'
? `<span class="heal"><i class="uic uic-heart" aria-hidden="true"></i> Curou</span>`
: `<span class="dmg"><i class="uic uic-swords" aria-hidden="true"></i> Dano em</span>`}
${escapeHtml(h.applyTargetName || 'alvo')}:
${(h.applyParts || []).map(p => {
const hpText = `${escapeHtml(p.partLabel || '')}: ${p.before} → ${p.after}${p.max != null ? `/${p.max}` : ''} HP`;
const hadArmor = p.armorMax != null && p.armorMax > 0;
if (!hadArmor) return hpText;
const absorbed = (p.armorBefore || 0) - (p.armorAfter || 0);
const armorText = absorbed > 0
? `<i class="uic uic-shield" aria-hidden="true"></i> absorveu ${absorbed} (${p.armorAfter}/${p.armorMax}${p.armorAfter <= 0 ? ' — quebrou!' : ''})`
: `<i class="uic uic-shield" aria-hidden="true"></i> ${p.armorAfter}/${p.armorMax}${p.armorAfter <= 0 ? ' — quebrada' : ''}`;
return `${hpText} <span class="de-armor-note">${armorText}</span>`;
}).join(' · ')}
</div>` : ''}
</div>`;
}).join('');
// A rolagem mais nova é a primeira do DOM: garante que ela apareça, mesmo
// que a pessoa estivesse com o log rolado pra baixo lendo algo antigo.
el.scrollTop = 0;
// Consumido — evita que a próxima chamada a renderTableDiceLog (ex.: um
// segundo snapshot que não trouxe rolagem nova nenhuma) reaplique o
// efeito de pouso nas mesmas entradas.
diceFreshRollIds.clear();
}
// Balão flutuante sobre o tabuleiro: gira mostrando números aleatórios por
// um instante (suspense) e então encaixa no resultado real já calculado
// (o total já veio pronto do Firestore — aqui só criamos o efeito visual
// de "o dado ainda está rolando"), com brilho dourado em 20 natural e
// tremor vermelho em 1 natural. Cada rolagem nova ganha o seu próprio
// balão independente — não fila nem espera o anterior sumir, pra não
// atrasar a resposta visual se vários jogadores rolarem ao mesmo tempo.
// Estima o teto plausível pros números aleatórios mostrados durante o
// "suspense" do balão — antes girava sempre entre 1 e 20, mesmo numa
// rolagem de d100 ou 2d6 (ficava saltando de "17" pra "84" no instante do
// resultado, quebrando a ilusão). Aqui lemos o(s) dNN do próprio rótulo da
// rolagem (ex.: "2d6+3" → 6, "1d100" → 100, "3#d20kh1" → 20) e giramos
// dentro da faixa do maior dado realmente usado.
function guessSpinCeiling(label) {
const sides = Array.from((label || '').matchAll(/d(\d+)/gi))
.map(m => parseInt(m[1], 10)).filter(n => n > 1);
if (!sides.length) return 20;
return Math.min(100, Math.max(...sides));
}
// Balão flutuante sobre o tabuleiro: o dado tomba (ícone rodando em várias
// etapas, não um giro plano) mostrando números de suspense dentro da faixa
// plausível do próprio dado, cada troca com um "tique" visual (pop rápido,
// como um contador de caça-níquel), até encaixar no resultado real já
// calculado (o total já veio pronto do Firestore — aqui só criamos o efeito
// de "o dado ainda está rolando"). No pouso: brilho dourado varrendo o
// balão em 20 natural, anel vermelho pulsante em 1 natural. A duração do
// giro varia um pouco a cada rolagem (não é sempre idêntica), pra não ficar
// mecânico numa sessão com muitas rolagens seguidas. Cada rolagem nova
// ganha o seu próprio balão independente — não fila nem espera o anterior
// sumir, pra não atrasar a resposta visual se vários jogadores rolarem ao
// mesmo tempo.
function showDiceRollToast(entry) {
const layer = document.getElementById('diceToastLayer');
if (!layer) return;
const el = document.createElement('div');
el.className = 'dice-toast';
// O dado deixou de ser o emoji  com o número solto ao lado: agora é um
// d20 desenhado (SVG), com o resultado DENTRO da face — que é como um
// dado de verdade se lê na mesa. Só o contorno tomba; o número fica
// parado no centro, senão viraria um borrão ilegível justamente no
// instante em que a pessoa quer ler.
el.innerHTML = `
<div class="dice-toast-die">
<svg class="dtd-shape" viewBox="0 0 100 100" aria-hidden="true">
<polygon points="50,4 93,28 93,72 50,96 7,72 7,28" class="dtd-body"/>
<polygon points="50,4 93,28 50,50 7,28" class="dtd-facet"/>
<polygon points="93,28 93,72 50,50" class="dtd-facet dim"/>
<polygon points="7,28 7,72 50,50" class="dtd-facet dim"/>
<polygon points="50,4 93,28 93,72 50,96 7,72 7,28" class="dtd-outline"/>
</svg>
<span class="dice-toast-total">–</span>
</div>
<div class="dice-toast-body">
<span class="dice-toast-who">${escapeHtml(entry.byName || 'Alguém')}${entry.hidden ? ' · <i class="uic uic-eyeslash" aria-hidden="true"></i>' : ''}</span>
<span class="dice-toast-cmd">${escapeHtml(entry.label)}</span>
${entry.detail ? `<span class="dice-toast-detail">${escapeHtml(String(entry.detail))}</span>` : ''}
</div>`;
layer.appendChild(el);
const totalEl = el.querySelector('.dice-toast-total');
const iconEl = el.querySelector('.dtd-shape');
const ceiling = guessSpinCeiling(entry.label);
const spinMs = 480 + Math.floor(Math.random() * 170); // varia ~480–650ms
const tickMs = 60;
const ticks = Math.max(1, Math.round(spinMs / tickMs));
iconEl.style.animationDuration = spinMs + 'ms';
let i = 0;
const setTotal = (v) => {
const txt = String(v);
totalEl.textContent = txt;
// Número comprido (ex.: soma de vários d10, d100) encolhe pra não
// vazar da face do dado.
totalEl.classList.toggle('wide', txt.replace('-', '').length >= 3);
};
const spinTimer = setInterval(() => {
setTotal(1 + Math.floor(Math.random() * ceiling));
// Reinicia a animação de "tique" a cada troca de número — remover,
// forçar reflow e reaplicar é o jeito confiável de reiniciar a mesma
// CSS animation em rápida sucessão (senão o browser ignora repetições
// da mesma classe já aplicada).
totalEl.classList.remove('ticking');
void totalEl.offsetWidth;
totalEl.classList.add('ticking');
i++;
if (i >= ticks) {
clearInterval(spinTimer);
totalEl.classList.remove('ticking');
setTotal(entry.total);
el.classList.add('settled');
if (entry.isNat20) el.classList.add('crit');
if (entry.isNat1) el.classList.add('fail');
}
}, tickMs);
// Some sozinho depois de um tempo (bate com a animação CSS de saída,
// diceToastOut, que começa em 2.35s) — remove o nó do DOM em vez de só
// deixar invisível, pra não acumular elementos escondidos numa sessão
// longa de mesa com muitas rolagens. O balão ficava 1.75s: com o detalhe
// dos dados aparecendo só depois do pouso, esse tempo mal dava pra ler o
// que tinha saído.
setTimeout(() => el.remove(), 2700);
}
// Publica uma rolagem já calculada na subcoleção de rolagens da mesa — é o
// que faz o balão aparecer sobre o tabuleiro e a entrada entrar no
// histórico de todo mundo. Extraído de doTableRoll pra que outras partes
// da mesa (hoje a iniciativa) possam registrar uma rolagem sem duplicar a
// escrita nem reimplementar o balão.
async function publishTableRoll(result, opts) {
opts = opts || {};
try {
await db.collection('hsTables').doc(curTable.id).collection('rolls').add({
by: curUser.uid,
byName: curProfile ? curProfile.name : '',
label: opts.label || result.label,
detail: result.detail,
total: result.total,
isNat20: !!result.isNat20,
isNat1: !!result.isNat1,
hidden: !!opts.hidden,
applyAction: null,
applyTargetName: null,
applyParts: null,
createdAt: firebase.firestore.FieldValue.serverTimestamp()
});
} catch (err) {
console.error('Erro ao registrar a rolagem:', err);
}
}
// d20 + modificador, no formato que o parser já entende — usado pela
// iniciativa (painel  e atalho do painel de Dados).
function rollInitiativeDice(mod) {
const m = Math.round(Number(mod) || 0);
const cmd = m === 0 ? 'd20' : (m > 0 ? `d20+${m}` : `d20-${Math.abs(m)}`);
return parseTableRollCommand(cmd);
}
async function doTableRoll() {
const input = document.getElementById('diceCmdInput');
const errEl = document.getElementById('diceErr');
const hideChk = document.getElementById('diceHideChk');
const targetSel = document.getElementById('diceTargetSelect');
const result = parseTableRollCommand(input.value);
if (result.error) {
errEl.textContent = result.error;
errEl.style.display = 'flex';
// Reinicia a animação mesmo se o erro anterior ainda não tiver sumido
// (dois comandos errados seguidos) — remover e forçar reflow antes de
// reaplicar a classe é o jeito confiável de reiniciar uma CSS animation.
input.classList.remove('dice-input-shake');
void input.offsetWidth;
input.classList.add('dice-input-shake');
return;
}
errEl.style.display = 'none';
input.classList.remove('dice-input-shake');
const targetId = targetSel ? targetSel.value : '';
const partKeys = targetId ? getCheckedBodyParts() : [];
const action = (targetId && partKeys.length) ? getSelectedDiceAction() : '';
// Se um alvo e ao menos uma parte do corpo estiverem marcados, o total da
// própria rolagem é debitado (dano) ou somado (cura) diretamente no HP de
// cada parte marcada, no token do alvo — sem precisar de nenhum passo
// manual extra.
let apply = null;
if (targetId && partKeys.length && action) {
apply = await applyRollToBodyPart(targetId, partKeys, action, result.total);
}
try {
await db.collection('hsTables').doc(curTable.id).collection('rolls').add({
by: curUser.uid,
byName: curProfile ? curProfile.name : '',
label: result.label,
detail: result.detail,
total: result.total,
isNat20: !!result.isNat20,
isNat1: !!result.isNat1,
hidden: !!(hideChk && hideChk.checked),
applyAction: apply ? action : null,
applyTargetName: apply ? apply.targetName : null,
applyParts: apply ? apply.results.map(r => ({
partKey: r.partKey,
partLabel: BODY_PART_LABEL[r.partKey],
before: r.before,
after: r.after,
max: r.max,
armorBefore: r.armorBefore,
armorAfter: r.armorAfter,
armorMax: r.armorMax
})) : null,
createdAt: firebase.firestore.FieldValue.serverTimestamp()
});
input.value = '';
input.focus();
updateDiceTargetUiState();
} catch (err) {
errEl.textContent = 'Erro ao registrar a rolagem: ' + err.message;
errEl.style.display = 'block';
}
}
