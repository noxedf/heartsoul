/* Shared media for character sheets. Images stay with their existing record. */
window.SheetMedia = (() => {
  const drafts = new Map();
  let pendingCount = 0;
  const escape = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function safeSource(value) {
    if (typeof value !== 'string') return '';
    if (/^assets\/races\/[a-z0-9-]+\.webp$/.test(value)) return value;
    if (/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=\r\n]+$/i.test(value)) return value;
    try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
  }
  function card(source, name) {
    const src = safeSource(source);
    return src ? `<button type="button" class="ability-art" data-sheet-image aria-label="Ampliar imagem de ${escape(name)}"><img src="${escape(src)}" alt="${escape(name || 'Arte da habilidade')}" loading="lazy"></button>` : '';
  }
  async function prepare(file) {
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) throw new Error('Escolha uma imagem PNG, JPG, WebP ou GIF.');
    if (file.size > 15 * 1024 * 1024) throw new Error('Escolha uma imagem de até 15 MB.');
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = () => reject(new Error('Não foi possível abrir essa imagem. Tente outro arquivo.')); img.src = url; });
      let scale = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      let result = '';
      for (let attempt = 0; attempt < 8; attempt++) {
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        result = canvas.toDataURL('image/webp', Math.max(.45, .82 - attempt * .06));
        if (result.length <= 36000) return result;
        scale *= .8;
      }
      throw new Error('Não foi possível reduzir essa imagem. Escolha um arquivo menor.');
    } finally { URL.revokeObjectURL(url); }
  }
  function update(kind) {
    const d = drafts.get(kind), root = document.getElementById(kind + 'Media');
    if (!d || !root) return;
    root.querySelector('[data-media-preview]').innerHTML = card(d.image, 'Prévia') || '<span aria-hidden="true"><i class="uic uic-sparkles" aria-hidden="true"></i></span>';
    root.querySelector('[data-media-remove]').hidden = !d.image && !d.loading;
    root.querySelector('input').value = '';
  }
  function setDraft(kind, image) {
    const previous = drafts.get(kind);
    drafts.set(kind, {image: safeSource(image), revision: (previous?.revision || 0) + 1, loading: false});
    update(kind);
    const status = document.getElementById(kind + 'MediaStatus');
    if (status) status.textContent = image ? 'Imagem anexada. Toque para ampliar.' : 'Escolha uma arte. A imagem será ajustada automaticamente.';
  }
  function initDraft(kind, name) {
    const root = document.getElementById(kind + 'Media');
    if (!root || root.dataset.ready) return;
    root.dataset.ready = 'true';
    setDraft(kind, '');
    const input = root.querySelector('input'), status = document.getElementById(kind + 'MediaStatus');
    input.addEventListener('change', async () => {
      const file = input.files?.[0]; if (!file) return;
      const d = drafts.get(kind), revision = ++d.revision;
      d.loading = true; pendingCount++;
      status.textContent = 'Preparando imagem…';
      try {
        const image = await prepare(file);
        if (drafts.get(kind) !== d || d.revision !== revision) return;
        d.image = image;
        update(kind);
        status.textContent = 'Imagem pronta. Salve a habilidade ou técnica e depois a ficha.';
      } catch (err) { if (drafts.get(kind) === d && d.revision === revision) status.textContent = err.message; }
      finally { pendingCount--; if (drafts.get(kind) === d && d.revision === revision) { d.loading = false; input.value = ''; update(kind); } }
    });
    root.querySelector('[data-media-remove]').addEventListener('click', () => setDraft(kind, ''));
  }
  let dialog;
  function enlarge(target) {
    const img = target.matches('img') ? target : target.querySelector('img');
    const src = safeSource(img?.getAttribute('src'));
    if (!src) return;
    if (!dialog) {
      dialog = document.createElement('dialog'); dialog.className = 'media-lightbox'; dialog.setAttribute('aria-label', 'Imagem ampliada');
      dialog.innerHTML = '<button type="button" class="media-close" aria-label="Fechar imagem"><i class="uic uic-close" aria-hidden="true"></i></button><img alt=""><p></p>';
      document.body.append(dialog);
      dialog.querySelector('button').addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    }
    dialog.querySelector('img').src = src;
    dialog.querySelector('img').alt = img.alt;
    dialog.querySelector('p').textContent = img.alt;
    dialog.showModal();
  }
  document.addEventListener('click', e => { const target = e.target.closest('[data-sheet-image]'); if (target) enlarge(target); });
  document.addEventListener('keydown', e => {
    if (['Enter',' '].includes(e.key) && e.target.matches('img[data-sheet-image]')) { e.preventDefault(); enlarge(e.target); }
  });
  return { safeSource, card, prepare, initDraft, setDraft, getDraft: kind => drafts.get(kind)?.image || '',
    busy: kind => !!drafts.get(kind)?.loading, pending: () => pendingCount > 0, begin: () => pendingCount++, end: () => pendingCount = Math.max(0, pendingCount - 1) };
})();
