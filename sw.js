// Unified static shell. Authentication and Firestore requests are never cached.
const CACHE_NAME = 'heartsoul-universos-v97::' + self.registration.scope;
const APP_SHELL = [
'./js/editor-build.js?v=95','./js/editor-misc.js?v=97','./js/editor-save.js?v=95','./js/data/backgrounds.js?v=95','./js/view.js?v=97','./js/livro-de-regras.js?v=95','./shared/library.js?v=95','./regras.json?v=95','./shared/library-heartsoul.json?v=95',
'./shared/ui84.js','./shared/ui84.css',
'./js/editor82.js?v=93','./css/editor82.css?v=93',
'./shared/cloud81.js','./shared/public81.js','./js/proficiencias81.js','./shared/import81.js',
'./js/livro-de-regras.js?v=87',
'./css/v80-design.css?v=82','./shinigamis-hollows/fonts/shippori-mincho-latin-ext-500-normal.woff2','./shinigamis-hollows/fonts/shippori-mincho-latin-600-normal.woff2','./shinigamis-hollows/fonts/shippori-mincho-latin-ext-600-normal.woff2','./shinigamis-hollows/fonts/shippori-mincho-latin-ext-700-normal.woff2','./shinigamis-hollows/fonts/hanken-grotesk-latin-ext-400-normal.woff2','./shinigamis-hollows/fonts/hanken-grotesk-latin-ext-500-normal.woff2','./shinigamis-hollows/fonts/hanken-grotesk-latin-ext-600-normal.woff2','./shinigamis-hollows/fonts/hanken-grotesk-latin-700-normal.woff2','./shinigamis-hollows/fonts/hanken-grotesk-latin-ext-700-normal.woff2',
'./js/data/races.js?v=86','./js/catalog59.js?v=86','./js/livro-de-regras.js?v=86','./shared/library.js?v=86','./shared/library-heartsoul.json?v=86','./regras.json?v=86','./patch-notes.json?v=86',

'./js/data/races.js?v=85','./js/progressao.js?v=85','./js/catalog59.js?v=85','./js/editor-build.js?v=85','./js/view.js?v=85','./js/livro-de-regras.js?v=85','./shared/library.js?v=85','./shared/library-heartsoul.json?v=85','./regras.json?v=85','./patch-notes.json?v=85',

'./js/data/traits.js?v=84','./js/catalog59.js?v=84','./js/editor-build.js?v=84','./js/view.js?v=84','./js/livro-de-regras.js?v=84','./shared/library.js?v=84','./shared/library-heartsoul.json?v=84','./regras.json?v=84','./patch-notes.json?v=84','./css/tracos76.css?v=84',

'./js/data/traits.js?v=83','./js/catalog59.js?v=83','./js/editor-build.js?v=83','./js/view.js?v=83','./js/livro-de-regras.js?v=83','./shared/library.js?v=83','./shared/library-heartsoul.json?v=83','./regras.json?v=83','./patch-notes.json?v=83','./css/tracos76.css?v=83',

'./js/data/traits.js?v=82','./js/data/races.js?v=82','./js/catalog59.js?v=82','./js/editor-build.js?v=82','./js/livro-de-regras.js?v=82','./shared/library.js?v=82','./shared/library-heartsoul.json?v=82','./regras.json?v=82','./patch-notes.json?v=82',

'./shared/combate49.js?v=81','./shared/combat.js?v=81',
'./js/editor-abilities.js?v=81','./js/editor-build.js?v=81','./js/editor-core.js?v=81','./js/editor-init.js?v=81','./js/editor-misc.js?v=81','./js/editor-save.js?v=81','./js/mesa-tokens.js?v=81','./js/panel57.js?v=81','./js/panel58.js?v=81','./js/panel59.js?v=81','./js/progressao.js?v=81','./js/view.js?v=81','./patch-notes.json?v=81',
'./js/menus72.js?v=80','./css/menus72.css?v=80','./js/panel57.js?v=80','./js/panel58.js?v=80','./js/panel59.js?v=80','./patch-notes.json?v=80',
'./js/data/traits.js?v=78','./js/catalog59.js?v=78','./js/editor-build.js?v=78','./js/editor-abilities.js?v=78','./shared/combate49.js?v=78','./js/livro-de-regras.js?v=78','./shared/library.js?v=78','./shared/library-heartsoul.json?v=78','./regras.json?v=78','./patch-notes.json?v=78',

'./css/ajustes70.css','./css/ajustes87.css','./shared/library.js?v=77',
'./js/data/races.js?v=76','./js/data/backgrounds.js?v=76','./shared/players.js?v=76',
'./js/catalog59.js?v=76','./js/data/traits.js?v=76','./js/editor-build.js?v=75','./js/editor-core.js?v=75','./js/editor-energia49.js?v=75','./js/editor-init.js?v=75','./js/energia49.js?v=75','./js/forms57.js?v=75','./js/livro-de-regras.js?v=75','./js/mesa-tokens.js?v=75','./js/pact58.js?v=75','./js/panel57.js?v=75','./js/panel58.js?v=75','./js/view.js?v=75','./patch-notes.json?v=75','./regras.json?v=76','./shared/combate49.js?v=75','./shared/library-heartsoul.json?v=76','./shared/library.js?v=75',

'./js/curas66.js?v=74','./js/editor-abilities.js?v=74','./js/forms57.js?v=74','./js/livro-de-regras.js?v=74','./js/margem.js?v=74','./js/mesa-tokens.js?v=74','./js/view.js?v=74','./patch-notes.json?v=74','./regras.json?v=74','./shared/combat.js?v=74','./shared/library-heartsoul.json?v=74','./shared/library.js?v=74',

'./js/catalog59.js?v=73','./js/curas66.js?v=73','./js/data/races.js?v=73','./js/data/traits.js?v=73','./js/editor-core.js?v=73','./js/editor-save.js?v=73','./js/livro-de-regras.js?v=73','./js/mesa-tokens.js?v=73','./js/view.js?v=73','./patch-notes.json?v=73','./regras.json?v=73','./shared/combat.js?v=73','./shared/library-heartsoul.json?v=73','./shared/library.js?v=73',

'./css/jornada65.css?v=72',
'./js/bestiary56.js?v=72','./js/catalog59.js?v=72','./js/creatures56.js?v=72','./js/data/backgrounds.js?v=72','./js/data/races.js?v=72','./js/data/traits.js?v=72','./js/editor-build.js?v=72','./js/editor-core.js?v=72','./js/editor-init.js?v=72','./js/editor-labels.js?v=72','./js/editor-misc.js?v=72','./js/editor-save.js?v=72','./js/encounter56.js?v=72','./js/evolucao54.js?v=72','./js/forms57.js?v=72','./js/icons.js?v=72','./js/livro-de-regras.js?v=72','./js/mesa-tokens.js?v=72','./js/panel59.js?v=72','./js/progressao.js?v=72','./js/storage58.js?v=72','./js/view.js?v=72','./patch-notes.json?v=72','./regras.json?v=72','./shared/combat.js?v=72','./shared/condicoes52.js?v=72','./shared/defesa51.js?v=72','./shared/library-heartsoul.json?v=72','./shared/library.js?v=72',

'./js/tables59.js?v=66',
'./js/mesa-board.js?v=66',
'./css/visual59.css?v=70','./js/icons.js?v=66','./js/view.js?v=69','./js/equip55.js?v=66','./js/panel57.js?v=71','./js/panel58.js?v=71','./js/bestiary56.js?v=66','./js/livro-de-regras.js?v=66',
'./js/bestiary56.js?v=63','./js/encounter56.js?v=63','./js/forms57.js?v=63','./js/panel57.js?v=63','./js/mesa-tokens.js?v=63','./js/view.js?v=63','./js/editor-abilities.js?v=63','./js/editor-init.js?v=63','./js/editor-save.js?v=63','./shared/combate49.js?v=63','./shared/combat.js?v=63','./shared/library.js?v=63','./js/livro-de-regras.js?v=63','./patch-notes.json?v=63','./regras.json?v=63','./shared/library-heartsoul.json?v=63','./css/panel58.css?v=68','./js/pact58.js?v=63','./js/storage58.js?v=63','./js/panel58.js?v=63',
'./js/margem.js?v=61','./js/editor-core.js?v=61','./js/editor-save.js?v=61','./js/editor-init.js?v=61','./js/view.js?v=61','./js/mesa-dice.js?v=61','./js/mesa-tokens.js?v=61','./js/encounter56.js?v=61','./shared/combate49.js?v=61','./shared/combat.js?v=61','./shared/library.js?v=62','./js/livro-de-regras.js?v=62','./patch-notes.json?v=61','./regras.json?v=62','./shared/library-heartsoul.json?v=62','./css/forms57.css?v=68','./js/forms57.js?v=61','./js/panel57.js?v=61',
'./js/progressao.js?v=60','./js/editor-progressao.js?v=60',
'./js/npc-library.js?v=60','./js/creatures56.js?v=60','./js/bestiary56.js?v=60','./js/encounter56.js?v=60','./css/bestiary56.css?v=71',
'./js/mesa-board.js?v=59',
'./js/editor-core.js?v=58','./js/editor-misc.js?v=58','./js/editor-save.js?v=59','./js/view.js?v=60','./js/mesa-tokens.js?v=60','./js/mesa-dice.js?v=60','./js/tabelas50.js?v=57','./shared/combat.js?v=58','./shared/combate49.js?v=58','./shared/combate50.js?v=58','./shared/defesa51.js?v=58','./js/livro-de-regras.js?v=60','./shared/library.js?v=60','./patch-notes.json?v=60','./regras.json?v=60','./shared/library-heartsoul.json?v=60','./css/equip55.css?v=68','./js/equip55.js?v=58','./js/editor55.js?v=58','./shared/equip55.js?v=58','./js/editor-energia49.js?v=56',
'./js/evolucao54.js?v=56','./js/editor-abilities.js?v=59','./js/view.js?v=56','./js/progressao.js?v=56','./shared/combate49.js?v=56','./js/livro-de-regras.js?v=56','./shared/library.js?v=56','./regras.json?v=56','./shared/library-heartsoul.json?v=56','./patch-notes.json?v=56','./shared/condicoes52.js?v=55','./js/vitals.js?v=59',
'./js/testes53.js?v=55','./shared/mente53.js?v=58','./js/livro-de-regras.js?v=55','./shared/library.js?v=55','./regras.json?v=55','./shared/library-heartsoul.json?v=55','./patch-notes.json?v=55','./shared/combate49.js?v=55','./shared/defesa51.js?v=55','./shared/status52.js?v=55','./shared/combat.js?v=55','./js/editor-abilities.js?v=55','./js/view.js?v=55','./js/mesa-tokens.js?v=55','./js/mesa-dice.js?v=55',
 './css/status52.css','./shared/condicoes52.js','./shared/status52.js','./shared/combat.js?v=54','./shared/combate49.js?v=54','./shared/combate50.js?v=54','./js/livro-de-regras.js?v=54','./shared/library.js?v=54','./regras.json?v=54','./shared/library-heartsoul.json?v=54','./patch-notes.json?v=54',
  './css/defesa51.css','./shared/defesa51.js?v=54','./shared/combat.js?v=53','./js/editor-save.js?v=53','./js/mesa-tokens.js?v=53','./js/livro-de-regras.js?v=53','./shared/library.js?v=53','./regras.json?v=53','./shared/library-heartsoul.json?v=53','./patch-notes.json?v=53',
  './css/compendio-heartsoul.css?v=52','./js/livro-de-regras.js?v=52','./shared/library.js?v=52','./js/tabelas50.js','./js/dano50.js','./shared/combate50.js?v=53','./js/data/races.js?v=50',
  './js/data/traits.js?v=50','./js/editor-init.js?v=50','./js/editor-save.js?v=51','./js/editor-abilities.js?v=50','./js/view.js?v=50','./shared/combat.js?v=50','./js/livro-de-regras.js?v=50','./shared/library.js?v=51','./regras.json?v=50','./shared/library-heartsoul.json?v=51','./patch-notes.json?v=50',
  './js/energia49.js','./css/energia49.css','./js/editor-energia49.js','./shared/combate49.js',
  './js/margem.js','./css/margem.css',
  './js/editor-abilities.js?v=48', './js/view.js?v=48', './js/vitals.js?v=48', './js/mesa-tokens.js?v=50', './js/mesa-dice.js?v=48', './shared/combat.js?v=48', './js/livro-de-regras.js?v=48', './shared/library.js?v=48', './regras.json?v=48', './shared/library-heartsoul.json?v=48', './patch-notes.json?v=48',
  './js/editor-abilities.js?v=47',
  './js/editor-build.js?v=47',
  './js/editor-core.js?v=47',
  './js/editor-init.js?v=47',
  './js/editor-misc.js?v=50',
  './js/editor-protection.js?v=93',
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
  './css/espiritual.css','./css/sh-view.css','./css/v21-ficha.css','./js/v21-ficha.js?v=97','./js/v20-ficha.js','./css/sh-editor.css','./js/espiritual.js?v=41','./master-espiritual.html','./js/master-espiritual.js',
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
    if (!url.searchParams.has("id") && !url.searchParams.has("next") && response && response.ok && response.status === 200 && response.type === 'basic') {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(c => c.put(event.request, copy)).catch(() => {}));
    }
    return response;
  };
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    /* Páginas: rede primeiro (o conteúdo novo chega logo), cache só se estiver sem conexão. */
    if (isPage || url.pathname.endsWith(".js")) {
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
