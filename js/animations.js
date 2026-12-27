/* Heartsoul v11 — animações. Carregue com defer. Não depende de Firebase.
   Desligar: HSCloud.setItem('hs-anim','off') (ou "reduzir movimento" no sistema). */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduced = false, off = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  try { off = HSCloud.getItem('hs-anim') === 'off'; } catch (e) {}
  if (reduced || off || location.pathname.endsWith('/ficha-editor.html')) { root.classList.add('hs-noanim'); return; }

  var path = (location.pathname.split('/').pop() || 'login.html').toLowerCase();
  var isMesa = path.indexOf('mesa') === 0;
  var isEditor = path.indexOf('ficha-editor') === 0;
  var isAuth = path === '' || path === 'login.html';
  var coarse = false, canHover = false;
  try { coarse = window.matchMedia('(pointer: coarse)').matches; canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) {}
  var t0 = Date.now(), lastClick = 0;

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  /* ---------- 1. Revelar elementos ao rolar ---------- */
  var REVEAL = [
    '.page-head', '.panel', '.danger-zone', '.master-toolbar', '.empty-state', '.player-group',
    '.sheet-card', '.complemento-card', '.npc-lib-card', '.table-card', '.attr-box', '.sum-attr', '.sheet-item',
    '.patch-timeline > *', '.profile-actions', '.hero', '.home-part', '.chapter-card', '.deity-card', '.callout',
    '.entry', '.welcome-features > div'
  ];
  if (isEditor) REVEAL = ['.editor-heading', '.panel'];
  if (isAuth) REVEAL = [];
  var REVEAL_SEL = REVEAL.join(',');
  var seen = Object.create(null);   // evita repetir a animação quando a lista é redesenhada
  var io = null;

  function keyOf(el) {
    return el.tagName + '|' + (el.className + '').replace(/\bhs-\w+\b/g, '').trim() + '|' + (el.textContent || '').trim().slice(0, 60);
  }
  function inHidden(el) { return !!el.closest('.hidden,[hidden]'); }

  function prime(el) {
    if (!io || el.__hs) return;
    el.__hs = 1;
    var k = keyOf(el);
    if (seen[k] && !isEditor) return;          // já apareceu antes: entra direto
    el.classList.add('hs-pre');
    io.observe(el);
  }
  function scan(node) {
    if (!REVEAL_SEL || node.nodeType !== 1) return;
    if (node.matches && node.matches(REVEAL_SEL)) prime(node);
    var list = node.querySelectorAll ? node.querySelectorAll(REVEAL_SEL) : [];
    for (var i = 0; i < list.length; i++) prime(list[i]);
  }
  function dynamicOK() { var n = Date.now(); return (n - t0 < 3200) || (n - lastClick < 700); }

  function setupReveal() {
    if (!REVEAL_SEL || !('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(function (entries) {
      var vis = entries.filter(function (e) { return e.isIntersecting; });
      vis.sort(function (a, b) { var A = a.boundingClientRect, B = b.boundingClientRect; return (A.top - B.top) || (A.left - B.left); });
      vis.forEach(function (en, i) {
        var el = en.target;
        io.unobserve(el);
        seen[keyOf(el)] = 1;
        el.style.setProperty('--hs-d', Math.min(i, 7) * 55 + 'ms');
        el.classList.remove('hs-pre');
        el.classList.add('hs-in');
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });

    root.classList.add('hs-anim');
    scan(document.body);

    if (!isEditor && !isMesa && 'MutationObserver' in window) {
      new MutationObserver(function (muts) {
        if (!dynamicOK()) return;
        for (var i = 0; i < muts.length; i++) {
          var add = muts[i].addedNodes;
          for (var j = 0; j < add.length; j++) scan(add[j]);
        }
      }).observe(document.body, { childList: true, subtree: true });
    }
    // rede de segurança: nada fica invisível por mais de 6s
    setTimeout(function () {
      var pend = document.querySelectorAll('.hs-pre');
      for (var i = 0; i < pend.length; i++) { if (!inHidden(pend[i])) { pend[i].classList.remove('hs-pre'); pend[i].classList.add('hs-in'); } }
    }, 6000);
  }

  /* ---------- 2. Título da entrada palavra por palavra ---------- */
  function splitWords(el) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parts = c.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var s = document.createElement('span'); s.className = 'hs-word'; s.style.setProperty('--w', n++); s.textContent = p; frag.appendChild(s);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(el);
  }

  /* ---------- 3. Efeito de toque (ripple) ---------- */
  function setupRipple() {
    var SEL = '.btn,.btn-link,.quick-btn,.tab-btn,.who-tabs button,.mode-toggle button,.chat-send-btn';
    document.addEventListener('pointerdown', function (e) {
      lastClick = Date.now();
      var b = e.target.closest ? e.target.closest(SEL) : null;
      if (!b || b.disabled) return;
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
      b.classList.add('hs-ripple-host');
      var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
      var s = document.createElement('span');
      s.className = 'hs-ripple';
      s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
      b.appendChild(s);
      setTimeout(function () { s.remove(); }, 700);
    }, { passive: true });
  }

  /* ---------- 4. Inclinação 3D + brilho nos cartões ---------- */
  function setupTilt() {
    if (!canHover || isMesa || isEditor) return;
    var SEL = '.sheet-card,.chapter-card,.complemento-card,.npc-lib-card';
    var cur = null;
    document.addEventListener('pointermove', function (e) {
      var c = e.target.closest ? e.target.closest(SEL) : null;
      if (cur && cur !== c) reset(cur);
      cur = c;
      if (!c) return;
      if (!c.classList.contains('hs-tilt')) {
        c.classList.add('hs-tilt');
        var g = document.createElement('i'); g.className = 'hs-glow'; g.setAttribute('aria-hidden', 'true'); c.appendChild(g);
      }
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
      c.style.transform = 'perspective(800px) translateY(-2px) rotateX(' + ((0.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 6).toFixed(2) + 'deg)';
    }, { passive: true });
    function reset(c) { c.style.transform = ''; }
    document.addEventListener('pointerleave', function () { if (cur) { reset(cur); cur = null; } }, true);
  }

  /* ---------- 5. Faíscas de alma ao fundo ---------- */
  var SPARK_PAGES = ['login.html', '', 'minhas-fichas.html', 'perfil.html', 'master.html', 'patch-notes.html', 'dados.html', 'livro-de-regras.html', 'ficha-view.html'];
  function setupSparks() {
    if (SPARK_PAGES.indexOf(path) < 0) return;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    if ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4) return; // aparelho modesto: sem partículas
    var cv = document.createElement('canvas');
    cv.className = 'hs-sparks'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5), W = 0, H = 0, P = [], running = true, last = 0;
    var COLORS = ['188,156,255', '195,108,222', '232,172,215', '255,224,150'];
    var SPR = {};
    function sprite(c) {
      if (SPR[c]) return SPR[c];
      var s = document.createElement('canvas'); s.width = s.height = 64;
      var x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(' + c + ',1)'); g.addColorStop(1, 'rgba(' + c + ',0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      return (SPR[c] = s);
    }
    function make(initial) {
      return {
        x: Math.random() * W, y: initial ? Math.random() * H : H + 20,
        r: 0.7 + Math.random() * 1.9, vy: 0.12 + Math.random() * 0.4, sw: Math.random() * 6.28, sp: 0.4 + Math.random() * 1.1,
        amp: 6 + Math.random() * 22, a: 0.25 + Math.random() * 0.55, c: COLORS[(Math.random() * COLORS.length) | 0],
        star: Math.random() < 0.18
      };
    }
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(coarse ? 8 : 16, (W * H) / (coarse ? 52000 : 80000)));
      while (P.length < n) P.push(make(true));
      P.length = n;
    }
    function star(x, y, r) {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 2.4); ctx.quadraticCurveTo(x, y, x + r * 2.4, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 2.4); ctx.quadraticCurveTo(x, y, x - r * 2.4, y);
      ctx.quadraticCurveTo(x, y, x, y - r * 2.4); ctx.fill();
    }
    function frame(t) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (t - last < 33) return;                  // ~30fps em todo lugar
      var dt = Math.min((t - last) / 16.7 || 1, 3); last = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.y -= p.vy * dt; p.sw += 0.012 * p.sp * dt;
        var x = p.x + Math.sin(p.sw) * p.amp;
        if (p.y < -20) { P[i] = make(false); continue; }
        var fade = Math.min(1, (H - p.y) / 120, p.y / 120 + 0.2);
        var tw = 0.65 + 0.35 * Math.sin(p.sw * 3.1);
        var al = Math.max(0, p.a * tw * fade);
        ctx.fillStyle = 'rgba(' + p.c + ',' + al.toFixed(3) + ')';
        if (p.star) { star(x, p.y, p.r); }
        else {
          ctx.globalAlpha = al;
          ctx.drawImage(sprite(p.c), x - p.r * 5, p.y - p.r * 5, p.r * 10, p.r * 10);
          ctx.globalAlpha = 1;
        }
      }
    }
    resize();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 200); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) running = false; else if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }

  /* ---------- 6. Brilho que segue o cursor (entrada) ---------- */
  function setupSpot() {
    if (!canHover || !isAuth) return;
    var s = document.createElement('div'); s.className = 'hs-spot'; s.setAttribute('aria-hidden', 'true'); document.body.appendChild(s);
    var raf = 0, x = 0, y = 0;
    window.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY; s.classList.add('on');
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; s.style.setProperty('--sx', x + 'px'); s.style.setProperty('--sy', y + 'px'); });
    }, { passive: true });
  }

  /* ---------- 7. Barra de rolagem, topbar e transição de página ---------- */
  function setupScroll() {
    var bar = null, top = document.querySelector('.topbar'), tick = false;
    if (!document.querySelector('.reading-progress') && !isMesa && !isAuth) {
      bar = document.createElement('div'); bar.className = 'hs-scroll'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    }
    function upd() {
      tick = false;
      var y = window.pageYOffset || 0, h = root.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
      if (top) top.classList.toggle('hs-scrolled', y > 8);
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  function setupPageTransitions() {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      var u; try { u = new URL(a.href, location.href); } catch (er) { return; }
      if (u.origin !== location.origin || !/\.html?$|\/$/.test(u.pathname)) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      e.preventDefault();
      root.classList.add('hs-leaving');
      setTimeout(function () { location.href = u.href; }, 190);
    });
    window.addEventListener('pageshow', function () { root.classList.remove('hs-leaving'); });
  }

  /* ---------- 8. Números: contagem na ficha, rolagem de dados ---------- */
  function countUp(el) {
    var txt = (el.textContent || '').trim();
    if (!/^-?\d{1,4}$/.test(txt) || el.__cu) return;
    el.__cu = 1;
    var to = parseInt(txt, 10), start = performance.now(), dur = 700;
    (function step(t) {
      var k = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e);
      if (k < 1) requestAnimationFrame(step); else el.textContent = String(to);
    })(start);
  }
  function setupNumbers() {
    if (isMesa || isEditor) return;
    var obs = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          var vals = n.matches && n.matches('.sa-val') ? [n] : (n.querySelectorAll ? n.querySelectorAll('.sa-val') : []);
          Array.prototype.forEach.call(vals, function (v) { if (dynamicOK()) countUp(v); });
          var tot = n.matches && n.matches('.roll-entry.is-latest') ? n : (n.querySelector ? n.querySelector('.roll-entry.is-latest') : null);
          if (tot) flicker(tot.querySelector('.re-total'));
        });
      });
    });
    obs.observe(document.body, { childList: true, subtree: true });
    Array.prototype.forEach.call(document.querySelectorAll('.sa-val'), countUp);
  }
  function flicker(el) {
    if (!el) return;
    var final = el.textContent, n = parseInt(final, 10);
    if (isNaN(n) || !/^-?\d+$/.test(final.trim())) return;
    var max = Math.max(20, Math.abs(n) * 2), i = 0;
    var iv = setInterval(function () {
      el.textContent = Math.floor(Math.random() * max) + 1;
      if (++i > 9) { clearInterval(iv); el.textContent = final; }
    }, 45);
  }

  /* ---------- 9. Pequenos detalhes ---------- */
  function setupBits() {
    // número que muda nos contadores do editor dá um "pulinho"
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.attr-controls button,.skill-pts button') : null;
      if (!b) return;
      setTimeout(function () {
        var v = b.parentNode && b.parentNode.querySelector('.val');
        if (v) { v.classList.remove('hs-bump'); void v.offsetWidth; v.classList.add('hs-bump'); }
      }, 0);
    });
    var roll = document.getElementById('rollBtn');
    if (roll) roll.addEventListener('click', function () { roll.classList.remove('hs-rolling'); void roll.offsetWidth; roll.classList.add('hs-rolling'); });
    // livro de regras: o conteúdo "troca" ao navegar entre capítulos
    var content = document.querySelector('.content');
    if (content && document.querySelector('.sidebar-nav')) {
      var first = true;
      new MutationObserver(function () {
        if (first) { first = false; return; }
        content.classList.remove('hs-swap'); void content.offsetWidth; content.classList.add('hs-swap');
      }).observe(content, { childList: true });
    }
  }

  /* ---------- Início ---------- */
  ready(function () {
    try {
      if (isAuth) {
        var h = document.querySelector('.welcome-copy h2'); if (h) splitWords(h);
        var card = document.querySelector('.auth-card');
        if (card && !isMesa) { var b = document.createElement('i'); b.className = 'hs-card-border'; b.setAttribute('aria-hidden', 'true'); card.appendChild(b); }
      }
      setupReveal();
      setupRipple();
      setupTilt();
      if (!isMesa && !isEditor) setupSparks();
      setupSpot();
      setupScroll();
      setupPageTransitions();
      setupNumbers();
      setupBits();
    } catch (err) { /* animação nunca pode quebrar o site */
      root.classList.remove('hs-anim');
      Array.prototype.forEach.call(document.querySelectorAll('.hs-pre'), function (n) { n.classList.remove('hs-pre'); });
      if (window.console) console.warn('animations.js:', err);
    }
  });
})();
