const IC = window.HSIcons;
(async function(){
let CH = [];
try {
const resp = await fetch('regras.json?v=95');
if(!resp.ok) throw new Error('regras.json: HTTP ' + resp.status);
CH = await resp.json();
} catch(err) {
console.error('Não foi possível carregar regras.json?v=95', err);
document.getElementById('content').innerHTML =
'<div class="chat-empty">Não foi possível carregar o livro de regras. Verifique sua conexão e recarregue a página.</div>';
return;
}
const RACE_ICON = '<i class="uic uic-mask" aria-hidden="true"></i>';
const PARTS = [
{ label: 'Fundamentos das Regras', ids: ['mecanicas-gerais','atributos-pericias','sorte-inspiracao','furtividade'] },
{ label: 'Combate e Poder', ids: ['mecanicas-combate','estamina','mao-peso','equipamentos55','sobrevivencia67','encantamentos55','tecnicas','tracos-conceito','tracos-catalogo','habilidades-criacao'] },
{ label: 'Energia e vínculos', ids: ['afinidades58','elementos58','invocacoes58','vinculos58','marcas58','pactos58','mesa58'] },
{ label: 'Criaturas e encontros', ids: ['criaturas56','anatomia56','encontros56','recompensas56'] },
{ label: 'Progressão do Personagem', ids: ['energias-classes','classes57','formas57','niveis','experiencia','treinamento','pericias-criacao'] },
{ label: 'Vida na Campanha', ids: ['economia','descanso','sanidade','oficios','comercio59','viagem59','sobrevivencia59','reputacao59'] },
{ label: 'Criação de Personagem', ids: ['antecedentes','racas'] },
{ label: 'O Mundo', ids: ['lore-mundo'] },
];
const PART_ICON = {'Fundamentos das Regras':['dice','gold'],'Combate e Poder':['swords','blood'],'Energia e vínculos':['triad','arcane'],'Criaturas e encontros':['claw','orc'],'Progressão do Personagem':['stairs','amber'],'Vida na Campanha':['tent','life'],'Criação de Personagem':['mask','nature'],'O Mundo':['globe','water']};
const PART_OF = {};
PARTS.forEach(p => p.ids.forEach(id => { PART_OF[id] = p.label; }));
const sidebarNav = document.getElementById('sidebarNav');
const content = document.getElementById('content');
const searchInput = document.getElementById('searchInput');
const searchClear = document.getElementById('searchClear');
const sidebar = document.getElementById('sidebar');
const scrim = document.getElementById('scrim');
const menuBtn = document.getElementById('menuBtn');
const topbarTitle = document.getElementById('topbarTitle');
const readingProgress = document.getElementById('readingProgress');
const backToTop = document.getElementById('backToTop');
function slugify(s){ return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }
function wordCount(arr){
let n = 0;
(arr||[]).forEach(p => { if(typeof p === 'string') n += (p.match(/\S+/g)||[]).length; });
return n;
}
function chapterWords(c){
let n = wordCount(c.paragraphs) + wordCount(c.intro);
(c.subsections||[]).forEach(s => {
n += wordCount(s.paragraphs);
if(s.desc) n += wordCount([s.desc]);
if(s.quote) n += wordCount([s.quote]);
});
(c.subsections_search||[]).forEach(s => { n += wordCount(s.paragraphs); });
return n;
}
function readMinutes(c){ return Math.max(1, Math.round(chapterWords(c) / 200)); }
function buildSidebar(){
sidebarNav.innerHTML = '';
let lastPart = null;
CH.forEach((c, i) => {
const part = PART_OF[c.id];
if(part && part !== lastPart){
const label = document.createElement('div');
label.className = 'nav-part-label';
label.innerHTML = (PART_ICON[part] ? IC.badge(PART_ICON[part][0], PART_ICON[part][1], 'xs') : '') + '<span>' + escapeHtml(part) + '</span>';
sidebarNav.appendChild(label);
lastPart = part;
}
const hasSub = !!c.subsections;
const group = document.createElement('div');
group.className = 'nav-group';
group.id = 'navgroup-' + c.id;
const row = document.createElement('div');
row.className = 'nav-chapter';
row.dataset.chapter = c.id;
row.innerHTML = `<span class="nav-num">${String(i+1).padStart(2,'0')}</span><span class="nav-ic">${IC.chapter(c.id,'xs')}</span><span>${c.title}</span>${hasSub ? '<span class="nav-caret"><i class="uic uic-chev-right" aria-hidden="true"></i></span>' : ''}`;
row.addEventListener('click', () => {
if(hasSub){
const wasExpanded = group.classList.contains('expanded');
document.querySelectorAll('.nav-group').forEach(g => g.classList.remove('expanded'));
if(!wasExpanded) group.classList.add('expanded');
}
navigate(c.id);
closeSidebarMobile();
});
group.appendChild(row);
if(hasSub){
const subWrap = document.createElement('div');
subWrap.className = 'nav-sub';
c.subsections.forEach(s => {
const item = document.createElement('div');
item.className = 'nav-sub-item';
item.dataset.chapter = c.id;
item.dataset.sub = s.id;
item.innerHTML = `${IC.heading(s.title, 'xs')}<span>${escapeHtml(s.title)}</span>`;
item.addEventListener('click', (e) => {
e.stopPropagation();
navigate(c.id, s.id);
closeSidebarMobile();
});
subWrap.appendChild(item);
});
group.appendChild(subWrap);
}
sidebarNav.appendChild(group);
});
}
function closeSidebarMobile(){
sidebar.classList.remove('open');
scrim.classList.remove('show');
}
menuBtn && menuBtn.addEventListener('click', () => {
sidebar.classList.toggle('open');
scrim.classList.toggle('show');
showActiveNav();
});
scrim && scrim.addEventListener('click', closeSidebarMobile);
const appEl = document.querySelector('.app');
const sidebarToggle = document.getElementById('sidebarToggle');
await HSCloud.ready;
if(HSCloud.getItem('livroSidebarCollapsed') === '1'){ appEl.classList.add('collapsed'); }
sidebarToggle && sidebarToggle.addEventListener('click', () => {
const collapsed = appEl.classList.toggle('collapsed');
HSCloud.setItem('livroSidebarCollapsed', collapsed ? '1' : '0');
sidebarToggle.querySelector('svg').style.transform = collapsed ? 'rotate(180deg)' : 'rotate(0deg)';
});
if(appEl.classList.contains('collapsed') && sidebarToggle){
sidebarToggle.querySelector('svg').style.transform = 'rotate(180deg)';
}
const FONT_STEPS = [0.88, 1, 1.12, 1.26, 1.4];
const storedFontStep = HSCloud.getItem('livroFontStep');
let fontStepIdx = storedFontStep === null ? 1 : Number(storedFontStep);
if(!Number.isInteger(fontStepIdx) || fontStepIdx < 0 || fontStepIdx >= FONT_STEPS.length) fontStepIdx = 1;
function applyFontStep(){
document.documentElement.style.setProperty('--font-scale', FONT_STEPS[fontStepIdx]);
HSCloud.setItem('livroFontStep', String(fontStepIdx));
}
applyFontStep();
document.getElementById('fontUp')?.addEventListener('click', () => {
fontStepIdx = Math.min(FONT_STEPS.length - 1, fontStepIdx + 1);
applyFontStep();
});
document.getElementById('fontDown')?.addEventListener('click', () => {
fontStepIdx = Math.max(0, fontStepIdx - 1);
applyFontStep();
});
document.getElementById('fontReset')?.addEventListener('click', () => {
fontStepIdx = 1;
applyFontStep();
});
function updateScrollUI(){
const doc = document.documentElement;
const scrollTop = window.scrollY || doc.scrollTop;
const height = doc.scrollHeight - doc.clientHeight;
const pct = height > 0 ? Math.min(100, (scrollTop / height) * 100) : 0;
if(readingProgress) readingProgress.style.width = pct + '%';
if(backToTop) backToTop.classList.toggle('show', scrollTop > 600);
}
window.addEventListener('scroll', updateScrollUI, { passive:true });
backToTop && backToTop.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
function setActiveNav(chapterId, subId){
document.querySelectorAll('.nav-chapter').forEach(el => el.classList.toggle('active', el.dataset.chapter === chapterId && !subId));
document.querySelectorAll('.nav-sub-item').forEach(el => el.classList.toggle('active', el.dataset.chapter === chapterId && el.dataset.sub === subId));
const group = document.getElementById('navgroup-' + chapterId);
if(group && subId){
document.querySelectorAll('.nav-group').forEach(g => g.classList.remove('expanded'));
group.classList.add('expanded');
}
showActiveNav();
}
// Rola só o menu lateral até o capítulo ou tópico aberto, sem mexer na página.
function showActiveNav(){
const el = sidebarNav.querySelector('.nav-sub-item.active') || sidebarNav.querySelector('.nav-chapter.active');
if(!el) return;
const box = sidebarNav.getBoundingClientRect(), r = el.getBoundingClientRect();
if(r.top < box.top || r.bottom > box.bottom) sidebarNav.scrollTop += r.top - box.top - (box.height - r.height) / 2;
}
function paraIsLabel(p){
return p.length < 60 && /[:：]$/.test(p.trim());
}
function ruleList(items){
return `<ul class="rule-list">${items.map(i => `<li>${mdBold(i)}</li>`).join('')}</ul>`;
}
function renderEntryParagraphs(paragraphs, headingsOut, nature, ictx){
let html = '';
const usedIds = new Set();
// Marcadores no JSON: "> Título: texto" = destaque; "- item" = lista (itens seguidos entram no destaque anterior, se houver);
// "~ texto" = parágrafo comum (evita que uma frase com ":" no meio seja lida como verbete "Nome: descrição")
const blocks = [];
paragraphs.forEach(p => {
const c = p.match(/^>\s+(.+)$/s), li = p.match(/^-\s+(.+)$/s), pl = p.match(/^~\s+(.+)$/s), last = blocks[blocks.length - 1];
if(pl){ blocks.push({ kind:'plain', text:pl[1] }); }
else if(c){ blocks.push({ kind:'callout', text:c[1], items:[] }); }
else if(li){
if(last && (last.kind === 'callout' || last.kind === 'list')) last.items.push(li[1]);
else blocks.push({ kind:'list', items:[li[1]] });
}
else blocks.push({ kind:'p', text:p });
});
blocks.forEach(b => {
if(b.kind === 'callout'){
const cm = b.text.match(/^([^:]{2,40}):\s+(.+)$/s);
const cg = cm ? IC.guess(cm[1], cm[2], ictx) : null;
html += `<aside class="callout${cg ? ' tn-' + cg.t : ''}">${cm ? `<div class="callout-title has-ic">${IC.badge(cg.g, cg.t, 'xs')}<span>${escapeHtml(cm[1])}</span></div>` : ''}<div class="callout-body">${mdBold(cm ? cm[2] : b.text)}</div>${b.items.length ? ruleList(b.items) : ''}</aside>`;
return;
}
if(b.kind === 'list'){ html += ruleList(b.items); return; }
if(b.kind === 'plain'){ html += `<p>${mdBold(b.text)}</p>`; return; }
const p = b.text;
if(p.startsWith('|')){
const [header,...rows]=p.slice(1).split(';');
const cells=(row,tag)=>'<tr>'+row.split('|').map(v=>'<'+tag+'>'+escapeHtml(v)+'</'+tag+'>').join('')+'</tr>';
html+='<div class="e49book" tabindex="0"><table><thead>'+cells(header,'th')+'</thead><tbody>'+rows.map(r=>cells(r,'td')).join('')+'</tbody></table></div>';
return;
}
const heading = p.match(/^##\s*(.+)$/) ||
(p.trim().length <= 60 && /^[A-ZÀ-Ý][\wÀ-ÿ'\-]*(?:\s+(?:(?:de|da|do|das|dos|e|em|a|o|ou|com|para|por|no|na|ao|à|às)\s+)?[A-ZÀ-Ý][\wÀ-ÿ'\-]*){0,5}$/.test(p.trim())
? [null, p.trim()] : null);
const m = p.match(/^([A-ZÀ-Ý][^():]{2,60}?)\s*\((Custo|Custo aproximado)[:\s]*([^)]*)\)\s*[:\-–]?\s*(.*)$/s);
const n = p.match(/^([A-ZÀ-Ý][^():]{1,40}?(?:\s*\([^()]{1,60}\))?)\s*:\s+(.+)$/s) ||
p.match(/^(Resultado\s+\d+\s*[-–—]\s*\d+\s*[—–-]\s*[A-ZÀ-Ý][^:()]{1,60})\s*:\s+(.+)$/s);
if(heading){
const text = heading[1].trim();
let id = 'h-' + slugify(text);
let uniq = id, i2 = 2;
while(usedIds.has(uniq)){ uniq = id + '-' + (i2++); }
usedIds.add(uniq);
if(headingsOut) headingsOut.push({ id: uniq, text });
{ const hg = IC.section(text, content.dataset.chapter); html += `<h4 class="mini-heading has-ic tn-${hg.t}" id="${uniq}">${IC.badge(hg.g, hg.t, 'xs')}<span>${escapeHtml(text)}</span></h4>`; }
} else if(m){
const [, name, , cost, rest] = m;
{ const eg = IC.guess(name, rest, ictx); html += `<div class="entry cost tn-${eg.t}${nature ? ' ' + nature : ''}"><div class="entry-head">${IC.badge(eg.g, eg.t, 'sm')}<span class="entry-name">${escapeHtml(name.trim())}</span><span class="entry-cost">${escapeHtml(cost.trim())}</span></div><div class="entry-body">${mdBold(rest.trim()).replace(/^Ônus · (.*?) Bônus · (.*)$/,'<span class="onus76"><b>Ônus</b> · $1</span> <span class="bonus76"><b>Bônus</b> · $2</span>')}</div></div>`; }
} else if(paraIsLabel(p)){
{ const lg = IC.guess(p.replace(/\*/g,''), null, ictx); html += `<p class="label-line has-ic">${IC.badge(lg.g, lg.t, 'xs')}<span>${mdBold(p)}</span></p>`; }
} else if(n){
const [, name, rest] = n;
{ const eg = IC.guess(name, rest, ictx); const note = /^(Exemplo|Observação|Lembrete|Nota\b|Importante|Exceção)/.test(name) ? ' note' : '';
html += `<div class="entry tn-${eg.t}${note}${nature ? ' ' + nature : ''}"><div class="entry-head">${IC.badge(eg.g, eg.t, 'sm')}<span class="entry-name">${escapeHtml(name.trim())}</span></div><div class="entry-body">${mdBold(rest.trim()).replace(/^Ônus · (.*?) Bônus · (.*)$/,'<span class="onus76"><b>Ônus</b> · $1</span> <span class="bonus76"><b>Bônus</b> · $2</span>')}</div></div>`; }
} else {
html += `<p>${mdBold(p)}</p>`;
}
});
return html;
}
function renderAntecedenteCard(s){
const meta = [
['Categoria e ambientação',s.estilo],
['Atributos',s.atributos],

['Ofício inicial',s.job&&s.job+' I'],
['Conhecimentos',s.knowledge.join(' · ')],
['Só dinheiro',s.cashLabel86],
['Kit inicial',s.kitLabel86],
['Contatos',s.contacts],
['Gancho opcional',s.desvantagens],
].filter(([,v]) => v);
const metaHtml = meta.map(([k,v]) => `<div class="ante-meta-item"><div class="mk">${escapeHtml(k)}</div><div class="mv">${escapeHtml(v)}</div></div>`).join('');
const skillsHtml = (s.skills||[]).map(sk => `<span class="ante-skill-chip">${escapeHtml(sk)}</span>`).join('');
return `<div class="ante-card" id="sub-${s.id}">
<div class="ante-head"><span class="ante-icon">${HSUI.ic(s.icon||'ic:scroll')}</span><h3>${escapeHtml(s.title)}</h3></div>
<p class="ante-desc">${mdBold(s.desc||'')}</p>
${s.quote ? `<p class="ante-quote">“${mdBold(s.quote)}”</p>` : ''}
<div class="ante-meta">${metaHtml}</div>
<div class="ante-skills-label">Perícias disponíveis</div>
<div class="ante-skills">${skillsHtml}</div>
</div>`;
}
function renderDeityCard(d, kind){
const prefix = kind === 'divine' ? 'deus' : 'demonio';
return `<div class="deity-card ${kind}" data-accordion id="sub-${prefix}-${d.id}">
<div class="deity-card-head" data-toggle>
<span class="deity-icon">${HSUI.ic(d.icon)}</span>
<div class="deity-name-wrap">
<div class="deity-name">${escapeHtml(d.name)}</div>
<div class="deity-epithet">${escapeHtml(d.epithet)}</div>
</div>
<span class="deity-caret"><i class="uic uic-chev-down" aria-hidden="true"></i></span>
</div>
<div class="deity-card-body"><div><p>${mdBold(d.desc)}</p></div></div>
</div>`;
}
function renderKingdomCard(k){
const sectionsHtml = k.sections.map(s =>
`<div class="kingdom-section"><div class="ks-label">${escapeHtml(s.label)}</div>${s.paragraphs.map(p => `<p>${mdBold(p)}</p>`).join('')}</div>`
).join('');
return `<div class="kingdom-card" data-accordion id="sub-${k.id}">
<div class="kingdom-card-head" data-toggle>
<span class="kingdom-icon">${HSUI.ic(k.icon)}</span>
<div class="kingdom-name-wrap">
<div class="kingdom-name">${escapeHtml(k.name)}</div>
<div class="kingdom-epithet">${escapeHtml(k.epithet)}</div>
</div>
<span class="deity-caret"><i class="uic uic-chev-down" aria-hidden="true"></i></span>
</div>
<div class="kingdom-card-body"><div>${sectionsHtml}</div></div>
</div>`;
}
function renderLoreChapter(chapter){
let html = '';
// A introdução (chapter.intro) já é desenhada por renderChapter, acima do corpo; repetir aqui duplicava o texto do Panteão.
html += `<div class="subsection-title" id="sub-panteao-deuses"><i class="uic uic-star5" aria-hidden="true"></i> Os Doze Deuses da Alma</div>`;
if(chapter.pantheon.gods_intro) html += renderEntryParagraphs(chapter.pantheon.gods_intro);
html += `<div class="deity-grid">${chapter.pantheon.gods.map(g => renderDeityCard(g,'divine')).join('')}</div>`;
html += `<div class="subsection-title" id="sub-panteao-demonios"><i class="uic uic-skull" aria-hidden="true"></i> Os Doze Demônios do Coração</div>`;
if(chapter.pantheon.demons_intro) html += renderEntryParagraphs(chapter.pantheon.demons_intro);
html += `<div class="deity-grid">${chapter.pantheon.demons.map(d => renderDeityCard(d,'infernal')).join('')}</div>`;
chapter.continents.forEach(c => {
html += `<div class="lore-continent-head" id="sub-continente-${c.id}"><span class="lc-icon">${HSUI.ic(c.icon)}</span> ${escapeHtml(c.name)} <span class="lc-epithet">— ${escapeHtml(c.epithet)}</span></div>`;
if(c.intro && c.intro.length) html += renderEntryParagraphs(c.intro);
html += `<div class="kingdom-grid">${c.kingdoms.map(k => renderKingdomCard(k)).join('')}</div>`;
});
return html;
}
function plainText(p){ return p.replace(/^(?:##|>|-|~)\s*/, '').replace(/\*\*/g, ''); }
function cutWords(text, max){
if(text.length <= max) return text;
return text.slice(0, max+1).replace(/\s+\S*$/, '').replace(/[\s,;:.\u2014-]+$/, '') + '…';
}
function summary(paragraphs, max){
const first = paragraphs.find(p => !/^(##|\|)/.test(p) && p.length > 40);
return first ? cutWords(plainText(first), max) : '';
}
function escapeHtml(s){
return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function mdBold(s){
return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*\*/g, '');
}
function chapterMeta(chapterId){
const idx = CH.findIndex(c => c.id === chapterId);
return { chapter: CH[idx], idx };
}
function renderHome(){
delete content.dataset.chapter; delete content.dataset.tone;
document.title = 'Heartsoul — Sistema de RPG';
topbarTitle.textContent = 'Heartsoul';
setActiveNav(null, null);
function cardFor(c){
const i = CH.indexOf(c);
const desc = c.subtitle || summary([...(c.intro||[]), ...(c.paragraphs||[])], 110);
return `<div class="chapter-card tn-${IC.chapterTone(c.id)}" data-nav="${c.id}">
${IC.chapter(c.id,'lg')}
<div class="cc-num">${String(i+1).padStart(2,'0')} ${c.subsections ? '· '+c.subsections.length+' entradas' : ''} · ${readMinutes(c)} min</div>
<h3>${escapeHtml(c.title)}</h3>
<p>${mdBold(desc)}</p>
</div>`;
}
let partsHtml = '';
const seen = new Set();
PARTS.forEach(part => {
const chapters = part.ids.map(id => CH.find(c => c.id === id)).filter(Boolean);
if(!chapters.length) return;
chapters.forEach(c => seen.add(c.id));
partsHtml += `<div class="home-part" id="part-${PARTS.indexOf(part)}">
<div class="home-part-head"><span class="home-part-line"></span>${PART_ICON[part.label] ? IC.badge(PART_ICON[part.label][0], PART_ICON[part.label][1], 'md') : ''}<h2>${escapeHtml(part.label)}</h2><span class="home-part-line"></span></div>
<div class="chapter-grid">${chapters.map(cardFor).join('')}</div>
</div>`;
});
const leftover = CH.filter(c => !seen.has(c.id));
if(leftover.length){
partsHtml += `<div class="home-part">
<div class="home-part-head"><span class="home-part-line"></span><h2>Outros</h2><span class="home-part-line"></span></div>
<div class="chapter-grid">${leftover.map(cardFor).join('')}</div>
</div>`;
}
const jumps = '<nav class="part-jumps" aria-label="Seções do livro">' + PARTS.map((p,i) => `<button type="button" class="tn-${PART_ICON[p.label][1]}" data-part="${i}">${IC.badge(PART_ICON[p.label][0], PART_ICON[p.label][1], 'md')}<span>${escapeHtml(p.label)}</span></button>`).join('') + '</nav>';
partsHtml = jumps + partsHtml;
content.innerHTML = `
<div class="hero">
${sealSVG()}
<h1>HEARTSOUL</h1>
<p class="tagline">Sua alma escolhe o caminho<span class="sep">·</span>seu coração os meios</p>
<div class="hero-divider"><span class="line"></span>${diamondSVG()}<span class="line"></span></div>
<div class="stats-row">
<div class="stat"><b>${CH.length}</b><span>Capítulos</span></div>
<div class="stat"><b>${(CH.find(c=>c.id==='racas')||{subsections:[]}).subsections.length}</b><span>Raças</span></div>
<div class="stat"><b>${(CH.find(c=>c.id==='antecedentes')||{subsections:[]}).subsections.length}</b><span>Antecedentes</span></div>
<div class="stat"><b>${(CH.find(c=>c.id==='tracos-catalogo')||{subsections:[]}).subsections.length}</b><span>Categorias de Traços</span></div>
<div class="stat"><b>150+</b><span>Traços catalogados</span></div>
</div>
</div>
${window.HSRaceArt ? HSRaceArt.feature() : ''}
${partsHtml}
`;
content.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', () => navigate(el.dataset.nav)));
window.scrollTo(0,0);
updateScrollUI();
content.querySelectorAll('[data-part]').forEach(b => b.addEventListener('click', () => document.getElementById('part-' + b.dataset.part)?.scrollIntoView({behavior:'smooth', block:'start'})));
}
function renderChapter(chapterId, subId){
const { chapter, idx } = chapterMeta(chapterId);
if(!chapter){ renderHome(); return; }
document.title = chapter.title + ' — Heartsoul';
topbarTitle.textContent = chapter.title;
setActiveNav(chapterId, subId);
const subList = chapter.subsections || chapter.subsections_search;
const subTitle = subId && subList ? (subList.find(s=>s.id===subId)||{}).title||'' : '';
content.dataset.chapter = chapter.id;
content.dataset.tone = IC.chapterTone(chapter.id);
{ const probe = document.createElement('span'); probe.className = 'tn-' + content.dataset.tone; content.appendChild(probe); content.style.setProperty('--chapter', getComputedStyle(probe).getPropertyValue('--c').trim()); probe.remove(); }
let html = `<div class="crumb"><a data-nav-home>Heartsoul</a> / ${escapeHtml(chapter.title)}${subTitle ? ' / ' + escapeHtml(subTitle) : ''}</div>`;
html += `<div class="chapter-header tn-${IC.chapterTone(chapter.id)}"><span class="ch-mark" aria-hidden="true">${IC.chapter(chapter.id,'mark')}</span>
<div class="chapter-number">Capítulo ${String(idx+1).padStart(2,'0')} · ~${readMinutes(chapter)} min de leitura</div>
<div class="chapter-title-row">${IC.chapter(chapter.id,'xl')}<h1>${escapeHtml(chapter.title)}</h1></div>
${chapter.subtitle ? `<div class="subtitle">${escapeHtml(chapter.subtitle)}</div>` : ''}
</div>`;
html += `<div class="prose">`;
const pageHeadings = [];
if(chapter.intro && chapter.intro.length){
html += renderEntryParagraphs(chapter.intro, pageHeadings);
}
let bodyHtml = '';
if(chapter.topics61){
 const themes=[...new Set(Object.values(chapter.topics61))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 bodyHtml+=`<aside class="callout" style="display:grid;gap:.7rem;grid-template-columns:minmax(0,1fr)">
 <label for="find61">Buscar por nome ou efeito</label>
 <input type="search" id="find61" placeholder="Ex. Memória Muscular" style="font:inherit;color:inherit;background:transparent;border:1px solid currentColor;padding:.6em;border-radius:8px;width:100%;box-sizing:border-box">
 <label for="book61">Filtrar por revisão ou tema da Leva 61</label>
 <select id="book61" style="font:inherit;max-width:100%;padding:.55em;border-radius:8px"><option value="">Catálogo completo</option><option value="*">Leva 61 completa</option><option value="v71">Revisados na v71 (67)</option><option value="v75">Simplificados na v75 (71)</option><option value="v76">Malignos · ônus e bônus (121)</option><option value="v77">Equilíbrio por custo · v77 (62)</option>
 ${themes.map(k=>'<option>'+escapeHtml(k)+'</option>').join('')}</select>
 <small id="hits61" role="status"></small></aside>`;
}
if(chapter.id === 'lore-mundo'){
bodyHtml += renderLoreChapter(chapter);
} else if(chapter.id === 'antecedentes' && chapter.subsections){
const filter85=(key,label)=>`<label>${label} <select id="${key}85" style="font:inherit;padding:.45em;max-width:100%"><option value="">Todas</option>${[...new Set(chapter.subsections.map(b=>b[key]))].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(t=>'<option>'+escapeHtml(t)+'</option>').join('')}</select></label>`;
bodyHtml+=`<aside class="callout" style="display:flex;flex-wrap:wrap;gap:1em;align-items:center">
<input aria-label="Buscar antecedentes" id="find85" autocomplete="off" placeholder="Nome, equipamento ou perícia" style="font:inherit;color:inherit;background:transparent;border:1px solid currentColor;padding:.6em;border-radius:8px;width:100%;box-sizing:border-box">
${filter85('category','Categoria')}${filter85('setting','Ambientação')}<small role="status" id="hits85"></small></aside>`;
bodyHtml += `<div class="race-subnav">${chapter.subsections.map(s => `<span class="race-chip${s.id===subId?' active':''}" data-jump="${s.id}">${escapeHtml(s.title)}</span>`).join('')}</div>`;
chapter.subsections.forEach(s => { bodyHtml += renderAntecedenteCard(s); });
} else if(chapter.subsections){
const isRaces = chapter.id === 'racas';
if(isRaces && window.HSRaceArt) bodyHtml += HSRaceArt.gallery(chapter.subsections);
bodyHtml += `<div class="race-subnav">${chapter.subsections.map(s => `<span class="race-chip${s.id===subId?' active':''}" data-jump="${s.id}">${isRaces?IC.race(s.id,'xs'):''}${escapeHtml(s.title)}</span>`).join('')}</div>`;
chapter.subsections.forEach(s => {
const isBenign = /benign/i.test(s.title);
const isMalign = /malign/i.test(s.title);
let tag = '';
if(isBenign) tag = '<span class="tag benign">Benigno</span>';
if(isMalign) tag = '<span class="tag malign">Maligno</span>';
const sIc = isRaces ? IC.race(s.id,'lg') : (chapter.id === 'tracos-catalogo' ? IC.cat(s.title,'lg') : IC.heading(s.title,'md'));
const sCtx = isRaces ? { tone: IC.raceTone(s.id), glyph: IC.raceGlyph(s.id) } : null;
bodyHtml += `<div class="subsection-title has-ic" id="sub-${s.id}">${sIc}<span>${escapeHtml(s.title)} ${tag}</span></div>`;
if(isRaces && window.HSRaceArt) bodyHtml += HSRaceArt.figure(s.id);
bodyHtml += renderEntryParagraphs(s.paragraphs, pageHeadings, isBenign ? 'benign' : (isMalign ? 'malign' : ''), sCtx);
});
} else {
bodyHtml += renderEntryParagraphs(chapter.paragraphs || [], pageHeadings);
}
if(pageHeadings.length >= 3){
html += `<details class="page-toc"${pageHeadings.length <= 10 ? ' open' : ''}><summary class="page-toc-label">Nesta página <span class="page-toc-count">${pageHeadings.length} tópicos</span></summary><div class="page-toc-list">${
pageHeadings.map(h => { const g = IC.section(h.text, chapter.id); return `<a data-jump-anchor="${h.id}">${IC.badge(g.g, g.t, 'xs')}<span>${escapeHtml(h.text)}</span></a>`; }).join('')
}</div></details>`;
}
html += bodyHtml;
html += `</div>`;
const prev = CH[idx-1];
const next = CH[idx+1];
html += `<div class="chapter-nav-footer">
${prev ? `<div class="nav-footer-btn prev tn-${IC.chapterTone(prev.id)}" data-nav="${prev.id}">${IC.chapter(prev.id,'md')}<div class="fk"><i class="uic uic-arrow-left" aria-hidden="true"></i> Anterior</div><div class="ft">${escapeHtml(prev.title)}</div></div>` : `<div></div>`}
${next ? `<div class="nav-footer-btn next tn-${IC.chapterTone(next.id)}" data-nav="${next.id}">${IC.chapter(next.id,'md')}<div class="fk">Próximo <i class="uic uic-arrow-right" aria-hidden="true"></i></div><div class="ft">${escapeHtml(next.title)}</div></div>` : `<div></div>`}
</div>`;
content.innerHTML = html;
if(chapter.id==='antecedentes'){
 const fold=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const find=content.querySelector('#find85'),cat=content.querySelector('#category85'),setting=content.querySelector('#setting85');
 const rows=chapter.subsections.map(b=>({b,card:document.getElementById('sub-'+b.id),chip:content.querySelector('[data-jump="'+b.id+'"]'),text:fold(Object.values(b).join(' '))}));
 const filter=()=>{
  const terms=fold(find.value).split(/\s+/);let n=0;
  for(const {b,card,chip,text} of rows){
   const show=(!cat.value||cat.value===b.category)&&(!setting.value||setting.value===b.setting)&&terms.every(t=>text.includes(t));
   if(show)n++;
   card.style.display=chip.style.display=show?'':'none';
  }
  content.querySelector('#hits85').textContent=n+' de '+rows.length;
 };
 find.oninput=cat.onchange=setting.onchange=filter;filter();
}
if(chapter.topics61){
 const search=content.querySelector('#find61'), select=content.querySelector('#book61');
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const entries=[...content.querySelectorAll('.entry.cost')].map(el=>{
 const traitName=el.querySelector('.entry-name').textContent.trim();
 const topic=chapter.topics61[traitName],revised=chapter.revised71?.includes(traitName);
 return {el,topic,revised,price:chapter.revised77?.includes(traitName),simple:chapter.revised75?.includes(traitName),text:norm(el.textContent+' '+(topic||''))};
 });
 const update=()=>{
  const q=norm(search.value),theme=select.value;
  let hits=0;
  for(const {el,topic,revised,price,simple,text} of entries){
    const ok=(!theme||(theme==='v77'?price:theme==='v76'?!!el.querySelector('.onus76'):theme==='v75'?simple:theme==='v71'?revised:theme==='*'?!!topic:theme===topic))&&text.includes(q);
    el.style.display=ok?'':'none';if(ok)hits++;
  }
  content.querySelectorAll('.subsection-title').forEach(title=>{
   let el=title.nextElementSibling,shown=false;
   while(el&&!el.classList.contains('subsection-title')){
    if(el.matches('.entry.cost')&&el.style.display!=='none'){shown=true;break}
    el=el.nextElementSibling;
   }
   title.style.display=shown?'':'none';
   const chip=content.querySelector('[data-jump="'+title.id.slice(4)+'"]');
   if(chip)chip.style.display=shown?'':'none';
  });
  content.querySelector('#hits61').textContent=hits?hits+' de '+entries.length+' traços':'Nenhum traço encontrado. Altere o tema ou a busca.';
 };
 search.oninput=select.onchange=update;update();
}
window.HSTables?.enhance(content);
content.querySelectorAll('[data-nav]').forEach(el => el.addEventListener('click', () => navigate(el.dataset.nav)));
content.querySelector('[data-nav-home]')?.addEventListener('click', () => navigate(null));
content.querySelectorAll('[data-jump]').forEach(el => el.addEventListener('click', () => {
navigate(chapterId, el.dataset.jump, true);
}));
content.querySelectorAll('[data-jump-anchor]').forEach(el => el.addEventListener('click', () => {
document.getElementById(el.dataset.jumpAnchor)?.scrollIntoView({ behavior:'smooth', block:'start' });
}));
content.querySelectorAll('[data-toggle]').forEach(el => el.addEventListener('click', () => {
el.closest('[data-accordion]').classList.toggle('expanded');
}));
if(subId){
const target = document.getElementById('sub-' + subId);
if(target){
if(target.hasAttribute('data-accordion')) target.classList.add('expanded');
target.scrollIntoView({behavior:'smooth', block:'start'});
}
} else {
window.scrollTo(0,0);
}
updateScrollUI();
}
function navigate(chapterId, subId, skipHash){
if(!chapterId){
location.hash = '';
renderHome();
return;
}
const hash = '#/' + chapterId + (subId ? '/' + subId : '');
if(location.hash !== hash) location.hash = hash;
else renderChapter(chapterId, subId);
}
function routeFromHash(){
const h = location.hash.replace(/^#\/?/, '');
if(!h){ renderHome(); return; }
const [chapterId, subId] = h.split('/');
renderChapter(chapterId, subId);
}
window.addEventListener('hashchange', routeFromHash);
let searchTimer;
let activeHitIndex = -1;
searchInput.addEventListener('input', () => {
searchClear.classList.toggle('show', searchInput.value.length > 0);
clearTimeout(searchTimer);
searchTimer = setTimeout(doSearch, 120);
});
searchClear.addEventListener('click', () => {
searchInput.value = '';
searchClear.classList.remove('show');
buildSidebar();
searchInput.focus();
});
searchInput.addEventListener('keydown', (e) => {
const hitEls = () => Array.from(sidebarNav.querySelectorAll('.search-hit'));
if(e.key === 'Escape'){
if(searchInput.value){ searchInput.value=''; searchClear.classList.remove('show'); buildSidebar(); }
else searchInput.blur();
return;
}
if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
const els = hitEls();
if(!els.length) return;
e.preventDefault();
els.forEach(el => el.classList.remove('kbd-active'));
activeHitIndex += (e.key === 'ArrowDown' ? 1 : -1);
if(activeHitIndex < 0) activeHitIndex = els.length - 1;
if(activeHitIndex >= els.length) activeHitIndex = 0;
els[activeHitIndex].classList.add('kbd-active');
els[activeHitIndex].scrollIntoView({ block:'nearest' });
} else if(e.key === 'Enter'){
const els = hitEls();
if(!els.length) return;
e.preventDefault();
(els[activeHitIndex] || els[0]).click();
}
});
window.addEventListener('keydown', (e) => {
if(e.key === '/' && document.activeElement !== searchInput && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){
e.preventDefault();
searchInput.focus();
}
});
function doSearch(){
activeHitIndex = -1;
const tokens = fold(searchInput.value.trim()).split(/\s+/).filter(t => t.length >= 2);
if(tokens.length === 0){ buildSidebar(); return; }
function matchesAll(textLower){
return tokens.every(t => fold(textLower).includes(t));
}
const hits = [];
CH.forEach(c => {
let scanList = c.subsections ? c.subsections : (c.subsections_search ? c.subsections_search : [{id:null, title:null, paragraphs:c.paragraphs||[]}]);
if(c.intro && c.intro.length){
scanList = [{ id:null, title:null, paragraphs:c.intro }, ...scanList];
}
if(matchesAll(c.title.toLowerCase())){
hits.push({ chapterId: c.id, subId: null, chapterTitle: c.title, snippet: markTokens(escapeHtml(c.title), tokens), isTitle:true });
}
scanList.forEach(block => {
if(block.title && matchesAll(block.title.toLowerCase())){
hits.push({ chapterId: c.id, subId: block.id, chapterTitle: c.title, snippet: markTokens(escapeHtml(block.title), tokens), isTitle:true });
}
(block.paragraphs||[]).forEach(p => {
p = p.startsWith('|') ? p.slice(1).replace(/\|/g, ' · ').replace(/;/g, '; ') : plainText(p);
const pLower = fold(p);
if(matchesAll(pLower)){
const firstIdx = pLower.indexOf(tokens[0]);
hits.push({
chapterId: c.id, subId: block.id, chapterTitle: c.title,
snippet: makeSnippet(p, firstIdx === -1 ? 0 : firstIdx, tokens[0].length, tokens)
});
}
});
});
});
sidebarNav.innerHTML = '';
const wrap = document.createElement('div');
wrap.className = 'search-results';
if(hits.length === 0){
wrap.innerHTML = `<div class="no-results">Nenhum resultado para "${escapeHtml(searchInput.value)}"</div>`;
} else {
const shown = hits.slice(0, 80);
wrap.innerHTML = `<div class="search-meta">${hits.length} resultado${hits.length===1?'':'s'} para "${escapeHtml(searchInput.value.trim())}"</div>`;
let lastChapter = null;
shown.forEach(h => {
if(h.chapterId !== lastChapter){
const groupLabel = document.createElement('div');
groupLabel.className = 'search-group-label';
groupLabel.innerHTML = IC.chapter(h.chapterId,'xs') + '<span>' + escapeHtml(h.chapterTitle) + '</span>';
wrap.appendChild(groupLabel);
lastChapter = h.chapterId;
}
const el = document.createElement('div');
el.className = 'search-hit';
el.innerHTML = `<div class="sh-snip">${h.snippet}</div>`;
el.addEventListener('click', () => { navigate(h.chapterId, h.subId); closeSidebarMobile(); });
wrap.appendChild(el);
});
if(hits.length > shown.length){
const hint = document.createElement('div');
hint.className = 'search-hint';
hint.textContent = `Mostrando os ${shown.length} primeiros — refine a busca para ver mais.`;
wrap.appendChild(hint);
}
}
sidebarNav.appendChild(wrap);
}
function fold(s){ return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
function markTokens(escapedText, tokens){
if(!tokens.length) return escapedText;
const plain = fold(escapedText);
if(plain.length !== escapedText.length) return escapedText;
const re = new RegExp(tokens.map(escapeRegex).join('|'), 'g');
let out = '', last = 0, m;
while((m = re.exec(plain))){
out += escapedText.slice(last, m.index) + '<mark>' + escapedText.slice(m.index, re.lastIndex) + '</mark>';
last = re.lastIndex;
}
return out + escapedText.slice(last);
}
function makeSnippet(text, idx, len, tokens){
let start = Math.max(0, idx - 40);
let end = Math.min(text.length, idx + len + 60);
while(start > 0 && !/\s/.test(text[start-1])) start--;
while(end < text.length && !/\s/.test(text[end])) end++;
const snip = (start>0?'… ':'') + text.slice(start,end).trim() + (end<text.length?' …':'');
return markTokens(escapeHtml(snip), tokens || []);
}
function escapeRegex(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }
function sealSVG(){
return `<svg class="hero-seal" width="120" height="120" viewBox="0 0 120 120" fill="none">
<circle cx="60" cy="60" r="54" stroke="#C9A15C" stroke-width="1" opacity="0.5"/>
<circle cx="60" cy="60" r="44" stroke="#9C2B2B" stroke-width="1" opacity="0.6"/>
<circle cx="60" cy="60" r="4" fill="#C9A15C"/>
<g stroke="#C9A15C" stroke-width="1" opacity="0.7">
<path d="M60 16 L60 34"/><path d="M60 86 L60 104"/>
<path d="M16 60 L34 60"/><path d="M86 60 L104 60"/>
<path d="M27 27 L38 38"/><path d="M82 82 L93 93"/>
<path d="M93 27 L82 38"/><path d="M38 82 L27 93"/>
</g>
<path d="M60 24 L84 60 L60 96 L36 60 Z" stroke="#9C2B2B" stroke-width="1" opacity="0.55" fill="none"/>
</svg>`;
}
function diamondSVG(){
return `<svg width="10" height="10" viewBox="0 0 10 10"><path d="M5 0L10 5L5 10L0 5Z" fill="#9C2B2B"/></svg>`;
}
buildSidebar();
routeFromHash();
})();
