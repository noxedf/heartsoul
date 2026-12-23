window.startSpiritMaster=async (user,profile)=>{
 const $=id=>document.getElementById(id);
 const estado=(text,style)=>{const el=$('estado');el.textContent=text;el.className='fx-st '+(style||'')};
 try{
 const account=(await db.collection('users').doc(user.uid).get()).data();
 if(account?.role!=='master'){
 estado('Acesso reservado ao mestre de Shinigamis & Hollows.');return;
 }
 const eu={...account,uid:user.uid},F=await HSSpirit.load('master'),esc=F.esc;
 const usuarios=new Map(),fichas=new Map(),dono=Object.create(null);
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? "agora" : m < 60 ? m + " min" : m < 1440 ? Math.round(m / 60) + " h" : Math.round(m / 1440) + " d"; };
const avatar = (img, nome) => img ? `<img src="${esc(img)}" alt="">` : `<b>${esc((nome || "?").trim().charAt(0).toUpperCase())}</b>`;
const pct = (a, m) => m > 0 ? Math.max(0, Math.min(100, a / m * 100)) : 0;
const medidor = (cls, rot, a, m, extra) => `<span class="g ${cls}"><span class="g-h"><b>${rot}</b><span>${F.fmt(a)} <i>/ ${F.fmt(m)}</i></span></span><span class="g-b"><i style="width:${pct(a, m)}%"></i></span></span>`;
const estadoHp = f => { const m = f.res.hp.m, a = f.res.hp.a; return m > 0 && a <= 0 ? "down" : m > 0 && a / m <= 0.3 ? "low" : ""; };
/* ---------- painel do Mestre ---------- */
const flt = { q: "", raca: "", modo: "cards", ord: "rec" }, qv = {};
const RACAS = ["Shinigami", "Hollow", "Quincy", "Fullbringer"];
const nomeDe = uid => { const u = usuarios.get(uid); return (u && u.name) || (Object.values(dono).find(d => d.uid === uid) || {}).nome || "Jogador"; };
function mestre() {
  const v = $("vMestre");
  if (!$("mLista")) {
    const seg = (id, rot, op, atual) => `<div class="seg" role="group" aria-label="${rot}" id="${id}">${op.map(o => `<button type="button" data-v="${o[0]}" class="${o[0] === atual ? "on" : ""}">${o[1]}</button>`).join("")}</div>`;
    v.innerHTML = `<header class="ms-hero"><div class="ms-hero-t"><span class="seal">Mestre</span><h1>Painel do Mestre</h1><p>A mesa inteira ao vivo. Abra um cartão para consultar a ficha ou aplique dano, cura, Reiatsu e XP direto daqui.</p></div><div id="mStats" class="ms-stats"></div></header>
    <div class="ms-tool" id="mTool">
      <label class="ms-search"><span class="sr">Buscar</span><input id="mQ" type="search" placeholder="Buscar personagem ou jogador" autocomplete="off"></label>
      <div class="chips" role="group" aria-label="Raça" id="mR"><button type="button" data-v="" class="on">Todas<em></em></button>${RACAS.map(r => `<button type="button" data-v="${r}" data-r="${r}">${r}<em></em></button>`).join("")}</div>
      ${seg("mO", "Ordem", [["rec", "Recentes"], ["niv", "Nível"], ["nom", "Nome"]], flt.ord)}
      ${seg("mM", "Exibir", [["cards", "Cartões"], ["tab", "Tabela"]], flt.modo)}
    </div>
    <div id="mLista"></div>`;
    $("mQ").oninput = e => { flt.q = e.target.value; mestreLista(); };
    const ligar = (id, chave) => $(id).addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return; flt[chave] = b.dataset.v; mestreLista(); });
    ligar("mR", "raca"); ligar("mO", "ord"); ligar("mM", "modo");
    $("mLista").addEventListener("click", cliqueMestre);
    $("mLista").addEventListener("input", e => { if (e.target.classList.contains("qn")) qv[e.target.closest("[data-id]").dataset.id] = e.target.value; });
  }
  mestreLista();
}
function mestreLista() {
  const todas = [...fichas.values()], q = flt.q.trim().toLowerCase();
  const eff = F.attrEfetivo;
  let l = todas.filter(f => (!flt.raca || f.raca === flt.raca) && (!q || (f.nome + " " + nomeDe((dono[f.id] || {}).uid)).toLowerCase().includes(q)));
  l.sort(flt.ord === "niv" ? (a, b) => b.nivel - a.nivel : flt.ord === "nom" ? (a, b) => a.nome.localeCompare(b.nome) : (a, b) => b.atualizado - a.atualizado);
  const por = RACAS.map(r => [r, todas.filter(f => f.raca === r).length]);
  const media = todas.length ? Math.round(todas.reduce((s, f) => s + f.nivel, 0) / todas.length) : 0;
  const donos = new Set(todas.map(f => (dono[f.id] || {}).uid));
  const feridos = todas.filter(f => estadoHp(f) === "low").length, caidos = todas.filter(f => estadoHp(f) === "down").length;
  $("mStats").innerHTML = `<div class="ms-n"><b>${todas.length}</b><span>fichas</span></div><div class="ms-n"><b>${donos.size}</b><span>jogadores</span></div><div class="ms-n"><b>${media || "—"}</b><span>nível médio</span></div><div class="ms-n warn"><b>${feridos}</b><span>feridos</span></div><div class="ms-n bad"><b>${caidos}</b><span>caídos</span></div>` +
    `<div class="ms-dist" role="img" aria-label="Fichas por raça: ${por.map(p => p[1] + " " + p[0]).join(", ")}">${por.filter(p => p[1]).map(p => `<i data-r="${p[0]}" style="flex:${p[1]}" title="${p[0]}s: ${p[1]}"></i>`).join("")}</div>`;
  // estado dos controles
  const marcar = (id, val) => document.querySelectorAll("#" + id + " button[data-v]").forEach(b => b.classList.toggle("on", b.dataset.v === val));
  marcar("mR", flt.raca); marcar("mO", flt.ord); marcar("mM", flt.modo);
  document.querySelectorAll("#mR button[data-v]").forEach(b => { const n = b.dataset.v ? por.find(p => p[0] === b.dataset.v)[1] : todas.length; b.querySelector("em").textContent = n; });
  const box = $("mLista");
  if (!l.length) { box.innerHTML = `<div class="pane"><p class="fx-empty">Nenhuma ficha encontrada.</p></div>`; return; }
  if (flt.modo === "tab") {
    const barra = (cls, a, m) => `<span class="tb-g ${cls}"><i style="width:${pct(a, m)}%"></i></span>`;
    box.innerHTML = `<div class="pane tbpane"><div class="tbl-w"><table class="tbl"><thead><tr><th>Personagem</th><th>Jogador</th><th class="n">Nv</th><th>HP</th><th>Reiatsu</th>${F.ATTRS.map(a => `<th class="n" title="${a[1]}">${a[1].slice(0, 3)}</th>`).join("")}</tr></thead><tbody>` +
      l.map(f => { const rm = F.resMax(f, "rei"); return `<tr data-abrir="${esc(f.id)}" data-r="${esc(f.raca)}" class="${estadoHp(f)}"><td class="who"><i class="dot" title="${esc(f.raca)}"></i><b>${esc(f.nome)}</b></td><td>${esc(nomeDe((dono[f.id] || {}).uid))}</td><td class="n">${f.nivel}</td><td><span class="tb-v">${F.fmt(f.res.hp.a)}<i>/${F.fmt(f.res.hp.m)}</i></span>${barra("hp", f.res.hp.a, f.res.hp.m)}</td><td><span class="tb-v">${F.fmt(f.res.rei.a)}<i>/${F.fmt(rm)}</i></span>${barra("rei", f.res.rei.a, rm)}</td>${F.ATTRS.map(a => `<td class="n">${eff(f, a[0])}</td>`).join("")}</tr>`; }).join("") + `</tbody></table></div></div>`;
    return;
  }
  const grupos = new Map(); l.forEach(f => { const u = (dono[f.id] || {}).uid; if (!grupos.has(u)) grupos.set(u, []); grupos.get(u).push(f); });
  const ordem = [...grupos.keys()].sort((a, b) => a === eu.uid ? -1 : b === eu.uid ? 1 : nomeDe(a).localeCompare(nomeDe(b)));
  box.innerHTML = ordem.map(u => { const us = usuarios.get(u) || {};
    return `<section class="pane grp"><div class="pane-h"><h3><span class="av sm">${avatar(us.avatarImage, nomeDe(u))}</span>${u === eu.uid ? "Suas fichas · NPCs e vilões" : esc(nomeDe(u))}</h3><span class="badge">${grupos.get(u).length} ${grupos.get(u).length === 1 ? "ficha" : "fichas"}</span>${us.role === "master" && u !== eu.uid ? '<span class="badge">Mestre</span>' : ""}</div>
    <div class="grid mcs">${grupos.get(u).map(cartaoMestre).join("")}</div></section>`; }).join("");
  if (!flt.q && !flt.raca) {
    const sem = [...usuarios.entries()].filter(([id, u]) => !donos.has(id)).map(([, u]) => esc(u.name || u.email || "?"));
    if (sem.length) box.insertAdjacentHTML("beforeend", `<p class="fx-hint">Sem ficha ainda: ${sem.join(", ")}.</p>`);
  }
}
function cartaoMestre(f) {
  const rm = F.resMax(f, "rei"), st = estadoHp(f);
  return `<article class="fcard mc ${st}" data-r="${esc(f.raca)}" data-id="${esc(f.id)}">
  <button type="button" class="top" data-abrir="${esc(f.id)}"><span class="av">${avatar(f.retrato, f.nome)}</span><span class="who"><span class="tag">${esc(f.raca)}${st ? ` <em class="est">${st === "down" ? "Caído" : "Ferido"}</em>` : ""}</span><strong>${esc(f.nome)}</strong><small>editada há ${ago(f.atualizado)}</small></span><span class="lvl"><b>${f.nivel}</b><i>nível</i></span></button>
  <span class="gs">${medidor("hp", "HP", f.res.hp.a, f.res.hp.m)}${medidor("rei", "Reiatsu", f.res.rei.a, rm)}</span>
  <div class="qa"><input class="qn" type="number" min="0" aria-label="Valor" value="${esc(qv[f.id] || 10)}"><span class="qg"><button type="button" class="dmg" data-q="hp-">Dano</button><button type="button" class="heal" data-q="hp+">Cura</button></span><span class="qg"><button type="button" class="rei" data-q="rei-">− Rei</button><button type="button" class="rei" data-q="rei+">+ Rei</button></span><button type="button" class="xp" data-q="xp+">+ XP</button></div></article>`;
}
async function cliqueMestre(e) {
  const t = e.target.closest("[data-abrir],[data-q]"); if (!t) return;
  if (t.dataset.abrir) { location.href = "ficha-view.html?tipo=sh&id=" + encodeURIComponent(t.dataset.abrir); return; }
  const card = t.closest("[data-id]"), id = card.dataset.id, n = Math.max(0, parseInt(card.querySelector(".qn").value, 10) || 0), [k, sinal] = [t.dataset.q.slice(0, -1), t.dataset.q.slice(-1)];
  const d = sinal === "+" ? n : -n;
  try {
    const ref = db.collection("shFichas").doc(id);
    await db.runTransaction(async tx => {
      const x = (await tx.get(ref)).data(), f = F.normalize(JSON.parse(x.json)); f.id = id;
      if (k === "hp") f.res.hp.a = Math.max(0, Math.min(Math.max(f.res.hp.m, f.res.hp.a), f.res.hp.a + d));
      else if (k === "rei") f.res.rei.a = Math.max(0, Math.min(Math.max(F.resMax(f, "rei"), f.res.rei.a), f.res.rei.a + d));
      else f.xp = Math.max(0, f.xp + d);
      f.atualizado = Date.now(); const json = JSON.stringify({...JSON.parse(x.json),...f});
      tx.update(ref, { json, updatedAt: Date.now() });
    });
    estado("Aplicado", "ok");
  } catch (er) { estado("Não aplicou (" + (er.code || er.message) + ")", "err"); }
}

 let _mr=0;const _mestre=mestre;const mestreLento=()=>{if(_mr)return;_mr=setTimeout(()=>{_mr=0;_mestre()},120)};
 const failed=()=>estado('Não foi possível atualizar o painel. Confira sua conexão.','err');
 const sheets=db.collection('shFichas').onSnapshot(snapshot=>{
 fichas.clear();let invalid=0;
 snapshot.forEach(doc=>{
 try{const x=doc.data(),f=F.normalize(JSON.parse(x.json));
 f.id=doc.id;fichas.set(doc.id,f);dono[doc.id]={uid:x.ownerUid,nome:x.ownerName};
 }catch{invalid++}
 });
 mestreLento();estado(invalid?'Algumas fichas não puderam ser lidas.':'');
 },failed);
 const players=db.collection('users').onSnapshot(snapshot=>{
 usuarios.clear();snapshot.forEach(d=>usuarios.set(d.id,d.data()));mestreLento();
 },failed);
 window.addEventListener('pagehide',e=>{if(!e.persisted){sheets();players()}});
 }catch(e){estado('Não foi possível carregar o painel. '+e.message,'err')}
};
