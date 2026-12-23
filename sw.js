// Unified static shell. Authentication and Firestore requests are never cached.
const CACHE_NAME = 'heartsoul-universos-v52::' + self.registration.scope;
const APP_SHELL = [
  './css/compendio-heartsoul.css?v=52','./js/livro-de-regras.js?v=52','./shared/library.js?v=52','./js/tabelas50.js','./js/dano50.js','./shared/combate50.js','./js/data/races.js?v=50',
  './js/data/traits.js?v=50','./js/editor-init.js?v=50','./js/editor-save.js?v=51','./js/editor-abilities.js?v=50','./js/view.js?v=50','./shared/combat.js?v=50','./js/livro-de-regras.js?v=50','./shared/library.js?v=51','./regras.json?v=50','./shared/library-heartsoul.json?v=51','./patch-notes.json?v=50',
  './js/energia49.js','./css/energia49.css','./js/editor-energia49.js','./shared/combate49.js',
  './js/margem.js','./css/margem.css',
  './js/editor-abilities.js?v=48', './js/view.js?v=48', './js/vitals.js?v=48', './js/mesa-tokens.js?v=50', './js/mesa-dice.js?v=48', './shared/combat.js?v=48', './js/livro-de-regras.js?v=48', './shared/library.js?v=48', './regras.json?v=48', './shared/library-heartsoul.json?v=48', './patch-notes.json?v=48',
  './js/editor-abilities.js?v=47',
  './js/editor-build.js?v=47',
  './js/editor-core.js?v=47',
  './js/editor-init.js?v=47',
  './js/editor-misc.js?v=50',
  './js/editor-protection.js?v=47',
  './js/editor-save.js?v=47',
  './js/data/races.js?v=47',
  './js/view.js?v=47',
  './js/master.js?v=47',
  './js/mesa-tokens.js?v=47',
  './shared/players.js?v=47',
  './shared/session.js?v=47',
  './js/livro-de-regras.js?v=47',
  './shared/library.js?v=47',
  './regras.json?v=47',
  './shared/library-heartsoul.json?v=47',
  './patch-notes.json?v=47',
  './js/progressao.js','./js/editor-progressao.js',
  './css/portal.css?v=41','./css/fundacao.css?v=41','./css/visual.css?v=41','./css/ficha-extra.css?v=41','./css/acabamento.css?v=41','./shared/portal-2.css?v=41','./shinigamis-hollows/compendio-sh.css?v=41','./shinigamis-hollows/fichas-sh.css?v=41',
  './js/vitals.js','./js/view.js?v=44','./css/v42-fichas.css','./js/v43-fichas.js','./css/v43-fichas.css','./css/ficha-view-v28.css','./css/v45-design.css?v=46',
  './css/v38-anim.css',
  './js/editor-labels.js',
  './js/view.js?v=33',
  './css/ficha-view.bundle.css?v=32',
  './css/espiritual.css','./css/sh-view.css','./css/v21-ficha.css','./js/v21-ficha.js?v=28','./js/v20-ficha.js','./css/sh-editor.css','./js/espiritual.js?v=41','./master-espiritual.html','./js/master-espiritual.js',
  './shared/spirit-data.js',
  "./shared/play.css","./shared/home.js","./shared/players.js","./shared/vault.js","./shared/combat.js","./shared/session.js","./ferramentas.html","./combate.html",
  
  './css/heartsoul-design.css',
  './css/ficha-design.css',
  
  './css/v23-master.css','./js/master-hub.js','./js/v23-fx.js','./js/v19-mobile.js','./js/v19-motion.js',
  './js/theme-palette.js',
  './js/theme.js',
  './',
  './index.html',
  './login.html',
  './biblioteca.html',
  
  './shared/hub.js',
  
  
  './shared/portal-fx.js',
  './shared/portal-tabs.js',
  './shared/compendio.css',
  './shinigamis-hollows/fonts/shippori-mincho-latin-500-normal.woff2',
  './shinigamis-hollows/fonts/shippori-mincho-latin-700-normal.woff2',
  './shinigamis-hollows/fonts/hanken-grotesk-latin-400-normal.woff2',
  './shinigamis-hollows/fonts/hanken-grotesk-latin-500-normal.woff2',
  './shinigamis-hollows/fonts/hanken-grotesk-latin-600-normal.woff2',
  './shared/library.js',
  './shared/books.css',
  './shared/library-heartsoul.json',
  './shared/library-shinigamis.json',
  './shared/library-murim.json',
  './assets/races/raca-nephilim-angelical.webp',
  './shinigamis-hollows/banner.webp',
  './shinigamis-hollows/bg.webp',
  './shared/register.js',
  './minhas-fichas.html',
  './ficha-editor.html',
  './ficha-view.html',
  './master.html',
  './mesa.html',
  './dados.html',
  './livro-de-regras.html',
  './regras.json',
  './patch-notes.html',
  './patch-notes.json',
  './perfil.html',
  './offline.html',
  './css/style.css',
  './css/icons.css',
  
  './js/ui-icons.js',
  './css/polish.css',
  './css/site.css',
  './css/ficha.css',
  './css/color.css',
  
  './css/topbar.css',
  
  
  
  './css/ficha-attrs.css',
  './js/animations.js',
  './js/login.js',
  './js/editor-experience.js',
  './js/race-art.js',
  './js/sheet-media.js',
  './css/ficha-icons.css',
  './js/icons.js',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(name => name.startsWith('heartsoul-universos-') && name.endsWith('::' + self.registration.scope) && name !== CACHE_NAME)
    .map(name => caches.delete(name)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url), scope = new URL(self.registration.scope);
  if (event.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const isPage = event.request.mode === 'navigate' || /\.html$/.test(url.pathname) || url.pathname === scope.pathname;
  const keep = response => {
    if (response && response.ok && response.status === 200 && response.type === 'basic') {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(c => c.put(event.request, copy)).catch(() => {}));
    }
    return response;
  };
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    /* Páginas: rede primeiro (o conteúdo novo chega logo), cache só se estiver sem conexão. */
    if (isPage) {
      try { return keep(await fetch(event.request)); }
      catch {
        const cached = await cache.match(event.request,{ignoreSearch:url.pathname===new URL('biblioteca.html',scope).pathname});
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          const fallback = await cache.match(new URL('offline.html', scope));
          if (fallback) return fallback;
        }
        return Response.error();
      }
    }
    /* CSS, JS, imagens, fontes e JSON: responde do cache na hora e atualiza em segundo plano. */
    const cached = await cache.match(event.request);
    const refresh = fetch(event.request).then(keep).catch(() => null);
    if (cached) { event.waitUntil(refresh); return cached; }
    return (await refresh) || Response.error();
  })());
});
