/* Ícones do Kidō desenhados por código + animações do site */
(function () {
  var G = {
    impacto: "M14 24h18m-7-7 7 7-7 7M15 18h5M15 30h5",
    descarga: "M27 12l-10 14h7l-3 10 10-14h-7z",
    combust: "M24 13c2 6 9 9 8 16a8 8 0 0 1-16 0c0-4 3-6 4-9 1 3 2 4 3 4 2-3 1-7 1-11z",
    explos: "M24 12v7M24 29v7M12 24h7M29 24h7M16 16l5 5M27 27l5 5M32 16l-5 5M21 27l-5 5",
    bombard: "M15 14l6 14M24 12v18M33 14l-6 14M15 35h18",
    corte: "M13 35C25 31 33 23 35 13 29 22 22 28 13 35z",
    perfura: "M13 35l22-22m-12 0h12v12",
    press: "M15 15l9 9 9-9M15 33l9-9 9 9",
    barreira: "M24 12l11 5v8c0 6-5 9-11 11-6-2-11-5-11-11v-8z",
    restri: "M17 17h8a7 7 0 0 1 0 14M31 31h-8a7 7 0 0 1 0-14",
    selam: "M17 23h14v12H17zM20 23v-4a4 4 0 0 1 8 0v4M24 28v3",
    detec: "M12 24q12-14 24 0-12 14-24 0zM24 21a3 3 0 1 0 .1 0",
    comunic: "M20 24h.1M27 18q5 6 0 12M31 14q9 10 0 20M17 18q-5 6 0 12",
    cura: "M21 14h6v7h7v6h-7v7h-6v-7h-7v-6h7z",
    recup: "M33 20a10 10 0 1 0 1 7M34 13v8h-8",
    purific: "M24 12c-5 8-9 11-9 16a9 9 0 0 0 18 0c0-5-4-8-9-16zM20 29q1 4 5 4",
    estab: "M13 18h22M17 24h14M13 30h22",
    diagn: "M12 25h7l3-9 5 17 3-8h6",
    padrao: "M24 14l10 10-10 10-10-10z"
  };
  var K = [["impacto","impacto"],["descarga","descarga"],["combust","combust"],["explos","explos"],["bombard","bombard"],["composto","bombard"],["corte","corte"],["perfura","perfura"],["pressao","press"],["destrui","explos"],["dano","combust"],["barreira","barreira"],["restri","restri"],["selamento","selam"],["detec","detec"],["comunic","comunic"],["purific","purific"],["recupera","recup"],["estabiliz","estab"],["diagnos","diagn"],["condi","estab"],["fortalec","press"],["cura","cura"]];
  var F = {
    hado: "M24 2l5 9 11-3-3 11 9 5-9 5 3 11-11-3-5 9-5-9-11 3 3-11-9-5 9-5-3-11 11 3z",
    bakudo: "M24 3l18 10.500v21L24 45 6 34.500v-21z",
    kaido: "M24 3c6 0 8 5 11 7s10 5 10 14-7 11-10 14-5 7-11 7-8-4-11-7-10-5-10-14 7-12 10-14 5-7 11-7z"
  };
  function glyph(cat) {
    var t = String(cat).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), best = "padrao", at = 1e9;
    K.forEach(function (p) { var i = t.indexOf(p[0]); if (i > -1 && i < at) { at = i; best = p[1]; } });
    return G[best];
  }
  /* o número do feitiço define quantas contas (1 a 5) o selo acende */
  function icon(type, n, cat) {
    var d = "", q = Math.min(5, Math.ceil(n / 20));
    for (var i = 0; i < q; i++) d += '<circle cx="' + (24 + (i - (q - 1) / 2) * 5) + '" cy="41" r="1.400"/>';
    return '<svg class="ki ki-' + type + '" viewBox="0 0 48 48" aria-hidden="true"><path class="kf" pathLength="1" d="' + F[type] + '"/><path class="kg" pathLength="1" d="' + glyph(cat) + '"/><g class="kd">' + d + '</g></svg>';
  }
  window.KIDO = { icon: icon };

  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("p-kido")) return;
    var cat = { hado: "impacto", bakudo: "barreira", kaido: "cura" };
    document.querySelectorAll("[data-seal]").forEach(function (e) { e.innerHTML = icon(e.dataset.seal, 99, cat[e.dataset.seal]); });
    if (still) return;
    /* anima o ícone quando o cartão entra na tela */
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle("vis", x.isIntersecting); }); });
      var watch = function () { document.querySelectorAll(".hd:not([data-io])").forEach(function (h) { h.dataset.io = 1; io.observe(h); }); };
      ["hdList", "bkList", "kdList"].forEach(function (id) { var l = document.getElementById(id); if (l) new MutationObserver(watch).observe(l, { childList: true }); });
      watch();
    }
    /* partículas de reiatsu na cor da seção */
    if (matchMedia("(max-width: 760px), (pointer: coarse)").matches) return; /* celular: sem partículas, economiza bateria */
    var c = document.createElement("canvas"), x = c.getContext("2d"), P = [], col = "#f6d77c", f = 0;
    c.className = "reiatsu"; c.setAttribute("aria-hidden", "true"); document.body.appendChild(c);
    function size() { c.width = innerWidth; c.height = innerHeight; }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 28; i++) P.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .6, v: Math.random() * .0009 + .0003 });
    (function draw() {
      if (f++ % 30 === 0) col = getComputedStyle(document.body).getPropertyValue("--blood").trim() || col;
      x.clearRect(0, 0, c.width, c.height); x.fillStyle = col;
      P.forEach(function (p) {
        p.y -= p.v; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
        x.globalAlpha = .45 * Math.sin(Math.PI * Math.max(0, Math.min(1, p.y)));
        x.beginPath(); x.arc(p.x * c.width + Math.sin(p.y * 14 + p.r) * 8, p.y * c.height, p.r, 0, 7); x.fill();
      });
      requestAnimationFrame(draw);
    })();
  });
})();

/* leva 2: barra de leitura, toque com onda, invocação e revelação dos blocos */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("p-kido")) return;
    var fio = document.createElement("div"); fio.className = "fio"; document.body.appendChild(fio);
    function ler() { var m = document.documentElement.scrollHeight - innerHeight; fio.style.transform = "scaleX(" + (m > 0 ? scrollY / m : 0) + ")"; }
    addEventListener("scroll", ler, { passive: true }); ler();
    function uma(el, cls) { el.classList.add(cls); el.addEventListener("animationend", function fim(e) { if (e.target === el) { el.classList.remove(cls); el.removeEventListener("animationend", fim); } }); }
    document.addEventListener("click", function (e) {
      if (!e.target.closest("a,button,summary,.ki") || !e.detail) return;
      var o = document.createElement("i"); o.className = "onda"; o.style.left = e.clientX + "px"; o.style.top = e.clientY + "px";
      document.body.appendChild(o); setTimeout(function () { o.remove(); }, 650);
      var s = e.target.closest(".ki"); if (s) uma(s, "invoca");
    });
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { uma(x.target, "surge"); io.unobserve(x.target); } });
    });
    document.querySelectorAll(".blk, .index a, .tile").forEach(function (el) { io.observe(el); });
  });
})();
