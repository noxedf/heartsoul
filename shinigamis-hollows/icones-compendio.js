/* =====================================================================
   Shinigamis & Hollows — icones-compendio.js
   Põe os ícones da ficha (SH_ICO.st) também no compêndio:
   - menu lateral: um ícone por capítulo e por item de bloco
   - páginas: um ícone no título de cada bloco e no cabeçalho da página
   Carregue DEPOIS de icones-tecnicas.js. Sem ele o compêndio fica como antes.
   ===================================================================== */
(function () {
  "use strict";
  var I = window.SH_ICO;
  if (!I || !I.st) return;

  /* ícone de cada capítulo (id da página -> chave de SH_ICO.st) */
  var CH = { inicio: "hab", sistema: "atributos", regras: "livro", kido: "kido", shinigamis: "r_shin", hollows: "carac", fullbringers: "fullbring",
    quincys: "quincy", mundo: "historia", forum: "notas", sobre: "progressao", perfil: "identidade", mestre: "status", ficha: "identidade" };

  /* título do bloco (sem acento, minúsculo) contém ... -> ícone. A primeira regra que casar vale. */
  var KW = [
    ["habilidades hollow e ceros", "cero"], ["cero", "cero"], ["zanjutsu", "zanjutsu"], ["hakuda", "hakuda"], ["hoh", "hoho"], ["shunk", "shunko"],
    ["espirito da arma", "zanpakuto"], ["zanpak", "zanpakuto"], ["bankai:", "bankai"], ["shikai", "shikai"], ["bankai", "bankai"], ["vaizard", "vaizard"],
    ["academia", "historia"], ["gotei", "equip"], ["criacao de personagem", "identidade"], ["proficiencias", "equip"], ["habilidades", "hab"],
    ["catalogo de 150", "fullbring"], ["catalogo de 100", "ginto"], ["hado", "kido"], ["bakudo", "kido"], ["kaido", "kido"], ["kido", "kido"],
    ["diretrizes", "autorais"], ["registro", "notas"], ["pendenc", "notas"], ["o que falta", "notas"], ["classificacao", "livro"],
    ["tecnicas autorais", "autorais"], ["criacao e valores", "pts"], ["criacao de ficha", "identidade"], ["atributos", "atributos"], ["modificadores", "pts"],
    ["niveis", "nivel"], ["reiatsu", "rei"], ["regeneracao", "regen"], ["recuperacao", "regen"], ["balanceamento", "cap"], ["pressao", "pressao"],
    ["bonus", "xp"], ["testes", "foc"], ["turno", "inic"], ["ataques", "armaP"], ["defesa", "res"], ["concentracao", "foc"], ["cc e ccs", "cc"],
    ["criticos", "xp"], ["dano", "hp"], ["combate", "combate"], ["250 caracteristicas", "carac"], ["caracteristicas", "carac"], ["aprimoramento", "carac"],
    ["aspectos", "esp"], ["evolucao", "xp"], ["progress", "progressao"], ["consumo", "consumo"], ["arrancar", "r_arr"], ["ressurre", "ressurreicao"],
    ["segunda etapa", "segunda"], ["fullbring", "fullbring"], ["twin soul", "fbc"], ["transferencia", "transf"], ["aprendizado", "livro"],
    ["resolucao", "fullbring"], ["organiza", "equip"], ["identidade e natureza", "quincy"], ["quincys", "quincy"], ["absorcao", "reishi"],
    ["armamentos", "arma"], ["blut vene", "blut"], ["anhaben", "anhaben"], ["hirenkyaku", "hir"], ["ransotengai", "ran"], ["letzt", "letzt"],
    ["vollst", "voll"], ["sklaverei", "skl"], ["auswahlen", "ausw"], ["schrift", "schrift"], ["ginto", "ginto"], ["anomalias", "anomalia"],
    ["hierarquia", "equip"], ["boas-vindas", "hab"], ["escopo", "livro"], ["novidades", "xp"], ["as racas", "r_shin"], ["racas", "galeria"],
    ["o projeto", "identidade"], ["resumo", "livro"], ["forum", "notas"], ["cada raca", "galeria"], ["o sistema em numeros", "atributos"], ["explore", "galeria"]
  ];
  function norm(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function chave(titulo, cap) {
    var n = norm(titulo);
    for (var i = 0; i < KW.length; i++) if (n.indexOf(KW[i][0]) > -1) return KW[i][1];
    return CH[cap] || "livro";
  }

  /* só anima o que está na tela (poupa bateria no celular) */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle("vivo", e.isIntersecting); });
  }, { rootMargin: "60px" }) : null;
  function criar(k, cls) {
    var s = document.createElement("span");
    s.className = "ico-c " + cls; s.setAttribute("aria-hidden", "true"); s.innerHTML = I.st(k, true);
    if (io) io.observe(s); else s.classList.add("vivo");
    return s;
  }

  function menu() {
    var nav = document.getElementById("sidebarNav"); if (!nav) return;
    Array.prototype.forEach.call(nav.querySelectorAll(".nav-chapter:not([data-ic])"), function (row) {
      row.setAttribute("data-ic", "1");
      var id = row.dataset.route, num = row.querySelector(".nav-num");
      var ic = criar(CH[id] || "livro", "ico-nav");
      if (num && num.nextSibling) row.insertBefore(ic, num.nextSibling); else row.insertBefore(ic, row.firstChild);
    });
    Array.prototype.forEach.call(nav.querySelectorAll(".nav-sub-item:not([data-ic])"), function (it) {
      it.setAttribute("data-ic", "1");
      it.insertBefore(criar(chave(it.textContent, it.dataset.route), "ico-sub"), it.firstChild);
    });
  }

  function paginas() {
    Array.prototype.forEach.call(document.querySelectorAll(".blk[data-t]"), function (b) {
      var h = b.querySelector("h3.bt"); if (!h || h.querySelector(":scope > .ico-c")) return;
      var pg = b.closest('[id^="p-"]'), cap = pg ? pg.id.slice(2) : "";
      h.insertBefore(criar(chave(b.getAttribute("data-t"), cap), "ico-bt"), h.firstChild);
    });
    cabecalho();
  }

  function rota() { var r = (location.hash || "").replace("#", "").split("/")[0]; return CH[r] ? r : "inicio"; }
  function cabecalho() {
    var h2 = document.getElementById("pageTitle"), head = h2 && h2.parentNode; if (!head) return;
    var atual = head.querySelector(":scope > .ico-pg"), k = CH[rota()];
    if (atual && atual.getAttribute("data-k") === k) return;
    if (atual) atual.parentNode.removeChild(atual);
    var ic = criar(k, "ico-pg"); ic.setAttribute("data-k", k); head.insertBefore(ic, h2);
  }

  var tick = 0;
  function agenda() { if (tick) return; tick = requestAnimationFrame(function () { tick = 0; menu(); paginas(); }); }
  function iniciar() {
    menu(); paginas();
    var nav = document.getElementById("sidebarNav");
    if (window.MutationObserver) {
      if (nav) new MutationObserver(agenda).observe(nav, { childList: true, subtree: true });
      var main = document.querySelector(".main"); if (main) new MutationObserver(agenda).observe(main, { childList: true, subtree: true });
    }
    window.addEventListener("hashchange", cabecalho);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
