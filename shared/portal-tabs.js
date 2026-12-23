/* Abas "Universos" e "Tema" da página inicial. O editor de tema (js/theme.js) vive na aba Tema. */
(() => {
  'use strict';
  const tabs = [...document.querySelectorAll('.portal-tab')];
  if (!tabs.length) return;
  const panels = { universos: document.getElementById('panel-universos'), tema: document.getElementById('panel-tema') };
  const names = Object.keys(panels);
  let current = 'universos';
  function show(name, focus) {
    if (!panels[name]) return;
    if (name !== current) {
      if (current === 'tema') window.HSTheme?.leave();   // descarta a prévia não salva
      if (name === 'tema') window.HSTheme?.enter();
      current = name;
    }
    tabs.forEach(t => {
      const on = t.id === 'tab-' + name;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    names.forEach(n => { panels[n].hidden = n !== name; });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { show(t.id.slice(4)); if (t.id === 'tab-tema') history.replaceState(null, '', '#tema'); else if (location.hash === '#tema') history.replaceState(null, '', '#universos'); });
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      n.click(); n.focus();
    });
  });
  document.querySelectorAll('[data-open-theme]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); show('tema'); history.replaceState(null, '', '#tema');
    document.getElementById('universos').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }));
  const fromHash = () => { if (location.hash === '#tema') show('tema'); else if (location.hash === '#universos' && current === 'tema') show('universos'); };
  // theme.js monta o editor em DOMContentLoaded; esperar o "load" garante window.HSTheme.
  if (document.readyState === 'complete') fromHash(); else window.addEventListener('load', fromHash);
  window.addEventListener('hashchange', fromHash);
})();
