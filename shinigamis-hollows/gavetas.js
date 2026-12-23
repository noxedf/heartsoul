/* =====================================================================
   Shinigamis & Hollows — gavetas.js
   Transforma as seções longas das páginas Hollows, Fullbringers e Quincys em
   "gavetas" (<details>) que abrem e fecham. Nada é copiado: os blocos
   existentes são só movidos para dentro da gaveta, então busca, filtros
   e botões de sorteio continuam funcionando.

   Uma gaveta nasce de:
   - cada subtítulo <h4 class="st">  (o texto vira o título da gaveta)
   - cada <div class="tool"> (sorteios e calculadoras)
   - tabelas, listas e grades soltas antes do primeiro subtítulo ("Detalhes")

   Atributos opcionais no <h4 class="st">:
   - data-open       a gaveta já abre aberta
   - data-sub="..."  resumo curto, em cinza, ao lado do título
   Um bloco solto com data-fora fica fora das gavetas (sempre visível).
   Para aplicar em outra página, acrescente o id dela em PAGINAS.
   ===================================================================== */
(function () {
  "use strict";

  var PAGINAS = ["p-shinigamis", "p-hollows", "p-fullbringers", "p-quincys", "p-regras"];
  var DADO = '<svg class="gav-die" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 2.5l8.4 4.8v9.4L12 21.5l-8.4-4.8V7.3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 2.5v6.2M3.6 7.3L12 8.7l8.4-1.4M12 8.7l-4.6 7.6h9.2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" opacity=".75"/></svg>';
  var LISTA = '<svg class="gav-die" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M8 6h12M8 12h12M8 18h12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="4" cy="6" r="1.3" fill="currentColor"/><circle cx="4" cy="12" r="1.3" fill="currentColor"/><circle cx="4" cy="18" r="1.3" fill="currentColor"/></svg>';

  function ehSeparador(el) { return el.matches("h4.st, .tool"); }
  function ehPesado(el) { return !el.hasAttribute("data-fora") && el.matches(".scroll, .grid, .evo-list, .chips, ul, ol, table, .fields"); }

  function montar(blk) {
    var filhos = Array.prototype.slice.call(blk.children), grupos = [], atual = null;
    filhos.forEach(function (el) {
      if (el.tagName === "SCRIPT") return;
      if (ehSeparador(el)) { atual = { cab: el, itens: [] }; grupos.push(atual); }
      else if (!atual && ehPesado(el)) { atual = { cab: null, itens: [el] }; grupos.push(atual); }
      else if (atual) atual.itens.push(el);
    });
    if (!grupos.length) return;

    grupos.forEach(function (g) {
      var ehTool = g.cab && g.cab.classList.contains("tool");
      var det = document.createElement("details"), sum = document.createElement("summary"), corpo = document.createElement("div");
      var titulo = "Detalhes", sub = "", aberta = false;
      det.className = "gav" + (ehTool ? " gav-tool" : "");
      corpo.className = "gav-body";

      if (ehTool) {
        var h = g.cab.querySelector("h4");
        titulo = h ? h.innerHTML : "Ferramenta";
      } else if (g.cab) {
        titulo = g.cab.innerHTML;
        sub = g.cab.getAttribute("data-sub") || "";
        aberta = g.cab.hasAttribute("data-open");
      }
      var ehSorteio = ehTool && /sorte|girar|1d\d/i.test(g.cab.textContent);
      sum.innerHTML = (ehTool ? (ehSorteio ? DADO : LISTA) : "") + '<span class="gav-t">' + titulo + "</span>" + (sub ? '<span class="gav-sub">' + sub + "</span>" : "");

      var ancora = g.cab || g.itens[0];
      blk.insertBefore(det, ancora);
      det.appendChild(sum); det.appendChild(corpo);
      if (ehTool) corpo.appendChild(g.cab);
      else if (g.cab) g.cab.parentNode.removeChild(g.cab);
      g.itens.forEach(function (el) { corpo.appendChild(el); });
      if (aberta) det.open = true;
    });

    if (grupos.length >= 2) {
      var barra = document.createElement("div");
      barra.className = "gav-bar";
      barra.innerHTML = '<button type="button" data-a="abrir">Abrir todas</button><button type="button" data-a="fechar">Fechar todas</button>';
      barra.addEventListener("click", function (ev) {
        var b = ev.target.closest("button[data-a]");
        if (!b) return;
        Array.prototype.forEach.call(blk.querySelectorAll(":scope > details.gav"), function (d) { d.open = b.getAttribute("data-a") === "abrir"; });
      });
      blk.insertBefore(barra, blk.querySelector(":scope > details.gav"));
    }
  }

  PAGINAS.forEach(function (id) {
    var pg = document.getElementById(id);
    if (!pg) return;
    Array.prototype.forEach.call(pg.querySelectorAll(":scope > .blk"), montar);
  });

  /* quem precisar mostrar um elemento escondido numa gaveta chama SH_GAV.abrir(el) */
  window.SH_GAV = {
    abrir: function (el) {
      var d = el && el.closest ? el.closest("details.gav") : null;
      while (d) { d.open = true; d = d.parentElement ? d.parentElement.closest("details.gav") : null; }
    }
  };
})();
