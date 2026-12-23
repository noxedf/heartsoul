/* =====================================================================
   Shinigamis & Hollows — icones.js
   Ícones desenhados por código (SVG inline, sem arquivos externos).
   - SH_ICO.fb(categoria, grau)  -> ícone de técnica Fullbring (7 categorias)
   - SH_ICO.zan(nome) / SH_ICO.el(nome) -> classificações e elementos de Zanpakutō
   - SH_ICO.tr(grupo, nome)      -> ícone de característica Hollow (11 grupos;
                                    o grupo Elementais muda de símbolo e cor
                                    conforme o elemento citado no nome)
   A cor vem de CSS: o ícone usa currentColor e a variável --ic no cartão.
   ===================================================================== */
(function () {
  "use strict";

  /* Cada glifo é desenhado em uma grade de 48x48, traço arredondado. */
  var G = {
    /* ---- Fullbring: categorias ---- */
    manipulacao: '<rect x="19" y="19" width="10" height="10" rx="2"/><path d="M9 24a15 15 0 0 1 15-15M39 24a15 15 0 0 1-15 15"/><path d="M24 9l-4 -3M24 9l-4 3M24 39l4-3M24 39l4 3"/>',
    reforco: '<path d="M24 7l13 5v10c0 9-5 15-13 19-8-4-13-10-13-19V12z"/><path d="M24 16v15M17 22h14"/>',
    alteracao: '<path d="M36 21a13 13 0 0 0-23-5M12 27a13 13 0 0 0 23 5"/><path d="M13 9v8h8M35 39v-8h-8"/>',
    movimentacao: '<path d="M25 11l11 13-11 13"/><path d="M14 17l7 7-7 7"/><path d="M6 24h6"/>',
    percepcao: '<path d="M5 24c6-9 12-13 19-13s13 4 19 13c-6 9-12 13-19 13S11 33 5 24z"/><circle cx="24" cy="24" r="5"/><circle cx="24" cy="24" r="1.5" fill="currentColor"/>',
    restauracao: '<path d="M24 11v26M11 24h26"/><path d="M12 12l4 4M36 12l-4 4M12 36l4-4M36 36l-4-4" opacity=".55"/>',
    transferencia: '<path d="M9 17h26M29 10l7 7-7 7"/><path d="M39 31H13M19 24l-7 7 7 7"/>',

    /* ---- Hollow: grupos ---- */
    anatomia: '<path d="M24 7c-9 0-15 6-15 15 0 5 2 8 6 10v7h6v-4h6v4h6v-7c4-2 6-5 6-10 0-9-6-15-15-15z"/><circle cx="18" cy="23" r="3.2"/><circle cx="30" cy="23" r="3.2"/><path d="M24 28l-2 4h4z"/>',
    ofensivas: '<path d="M11 8c7 8 9 19 6 32"/><path d="M21 7c7 9 9 21 6 34"/><path d="M31 8c6 8 8 17 5 29"/>',
    defensivas: '<path d="M24 6l15 8.5v19L24 42 9 33.5v-19z"/><path d="M24 14l8 4.5v11L24 34l-8-4.5v-11z"/>',
    regeneracao: '<path d="M24 39S8 30 8 18a8.5 8.5 0 0 1 16-4 8.5 8.5 0 0 1 16 4c0 12-16 21-16 21z"/><path d="M24 19v11M18.5 24.5h11"/>',
    mobilidade: '<path d="M7 37C10 19 24 9 41 8c-1 16-11 29-34 29z"/><path d="M7 37L28 17M17 30l1-9M24 24l1-9" opacity=".8"/>',
    sensoriais: '<circle cx="24" cy="24" r="3.4" fill="currentColor"/><path d="M15.5 15.5a12 12 0 0 0 0 17M32.5 15.5a12 12 0 0 1 0 17"/><path d="M9.5 9.5a20.5 20.5 0 0 0 0 29M38.5 9.5a20.5 20.5 0 0 1 0 29" opacity=".7"/>',
    energia: '<circle cx="24" cy="24" r="6"/><path d="M24 5v8M24 35v8M5 24h8M35 24h8M10.5 10.5l5.7 5.7M31.8 31.8l5.7 5.7M37.5 10.5l-5.7 5.7M16.2 31.8l-5.7 5.7"/>',
    mentais: '<path d="M24 8a16 16 0 1 1-16 16"/><path d="M24 15a9 9 0 1 0 9 9"/><circle cx="24" cy="24" r="2.6" fill="currentColor"/>',
    adaptacao: '<path d="M16 7c0 9 16 9 16 17s-16 8-16 17"/><path d="M32 7c0 9-16 9-16 17s16 8 16 17"/><path d="M18 13h12M18 35h12" opacity=".8"/>',
    especiais: '<path d="M24 6l5.4 11.2 12.3 1.6-9 8.5 2.3 12.2L24 33.5 13 39.5l2.3-12.2-9-8.5 12.3-1.6z"/>',

    /* ---- Zanpakutō: classificações (reaproveita glifos das outras listas) ---- */
    corpo: '<path d="M10 38L36 12M36 12h-8M36 12v8"/><path d="M38 38L12 12M12 12h8M12 12v8"/><path d="M8 40l4-4M40 40l-4-4" opacity=".7"/>',
    kido: '<path d="M24 7l14 24H10z"/><path d="M24 41L10 17h28z"/><circle cx="24" cy="24" r="3" fill="currentColor"/>',
    controle: '<path d="M24 6v10M13 16h22"/><path d="M13 16v8M35 16v8M24 16v10"/><path d="M17 42l7-16 7 16"/><circle cx="24" cy="31" r="2" fill="currentColor"/>',

    /* ---- Hollow: elementos (grupo Elementais) ---- */
    fogo: '<path d="M24 6c2 8 11 12 11 23a11 11 0 0 1-22 0c0-6 3-10 7-13 0 4 2 6 4 6 0-6-2-10 0-16z"/><path d="M24 40a5 5 0 0 1-5-5c0-3 3-5 5-8 2 3 5 5 5 8a5 5 0 0 1-5 5z" opacity=".7"/>',
    gelo: '<path d="M24 6v36M8.4 15l31.2 18M8.4 33l31.2-18"/><path d="M19 9l5 4 5-4M19 39l5-4 5 4M9 21l6 1.5-1 6M39 21l-6 1.5 1 6M9 27l6-1.5-1-6" opacity=".7"/>',
    raio: '<path d="M27 5L11 27h11l-3 16 18-24H26z"/>',
    agua: '<path d="M24 6C17 16 11 22 11 30a13 13 0 0 0 26 0c0-8-6-14-13-24z"/><path d="M18 31a6 6 0 0 0 6 6" opacity=".7"/>',
    vento: '<path d="M6 18h23a6 6 0 1 0-6-6"/><path d="M6 27h30a6 6 0 1 1-6 6"/><path d="M6 36h15" opacity=".7"/>',
    cristal: '<path d="M24 5l12 11-12 27L12 16z"/><path d="M12 16h24M24 5l-4 11 4 27 4-27z" opacity=".75"/>',
    luz: '<circle cx="24" cy="24" r="8"/><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.6 10.6l4.2 4.2M33.2 33.2l4.2 4.2M37.4 10.6l-4.2 4.2M14.8 33.2l-4.2 4.2"/>',
    sombra: '<path d="M33 8a17 17 0 1 0 8 27A14 14 0 0 1 33 8z"/>',
    onda: '<path d="M5 24h5l4-10 6 20 6-26 5 22 3-6h9"/>',
    terra: '<path d="M5 38l11-19 7 11 5-8 15 16z"/><path d="M16 19l-3-5M28 22l2-5" opacity=".7"/>',
    natureza: '<path d="M10 38C8 22 18 9 39 8c1 20-9 30-24 29z"/><path d="M10 38C17 28 24 21 32 15M22 27l-1-8M27 23l5 1" opacity=".8"/>',
    metal: '<path d="M8 32l5-12h22l5 12z"/><path d="M13 20l3-7h16l3 7M8 32v5h32v-5" /><path d="M20 26h8" opacity=".7"/>',
    veneno: '<path d="M24 6C18 15 12 21 12 29a12 12 0 0 0 24 0c0-8-6-14-12-23z"/><circle cx="20" cy="27" r="1.8" fill="currentColor"/><circle cx="28" cy="27" r="1.8" fill="currentColor"/><path d="M20 35h8M22 32v3M26 32v3" opacity=".8"/>',
    orbe: '<circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="6"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5" opacity=".7"/>'
  };

  /* Cores por categoria Fullbring (página verde) */
  var FB = {
    "Manipulação": ["manipulacao", "#7dffc4"],
    "Reforço": ["reforco", "#8fb4ff"],
    "Alteração": ["alteracao", "#d6a0ff"],
    "Movimentação": ["movimentacao", "#5fd3ff"],
    "Percepção": ["percepcao", "#ffd166"],
    "Restauração": ["restauracao", "#ff9ab8"],
    "Transferência": ["transferencia", "#ffb36b"]
  };

  /* Grupos Hollow, na mesma ordem da lista GROUPS de index.html */
  var TRG = [
    ["anatomia", "#ece3cf"], ["ofensivas", "#ff6a73"], ["defensivas", "#8fb4ff"],
    ["regeneracao", "#5be39a"], ["mobilidade", "#5fd3ff"], ["sensoriais", "#ffd166"],
    ["orbe", "#ff9a52"], ["energia", "#ff8de8"], ["mentais", "#b98aff"],
    ["adaptacao", "#7be8c8"], ["especiais", "#ffd633"]
  ];

  /* Palavras do nome que escolhem o símbolo e a cor dentro dos Elementais */
  var ELEM = [
    [/fogo|lava|plasma/, "fogo", "#ff7a45"],
    [/gelo|temperatura/, "gelo", "#8be6ff"],
    [/eletric|magn[eé]tic/, "raio", "#ffe14d"],
    [/[aá]gua|vapor/, "agua", "#4da6ff"],
    [/vento|n[eé]voa|fuma[cç]a|press[aã]o|cinza/, "vento", "#b6f2e0"],
    [/terra|areia/, "terra", "#c9a46b"],
    [/metal/, "metal", "#b8c4d6"],
    [/crist|corros/, "cristal", "#d6b3ff"],
    [/luz/, "luz", "#fff2a0"],
    [/sombra|gravita/, "sombra", "#9a8cff"],
    [/sonora|vibra/, "onda", "#ff9ee0"],
    [/vegetal/, "natureza", "#6fe58c"]
  ];

  function norm(t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }

  function svg(glyph, color, extra, cls) {
    return '<span class="ico' + (cls ? ' ' + cls : '') + '" style="--ic:' + color + '" aria-hidden="true">' +
      '<svg viewBox="0 0 48 48" width="48" height="48" focusable="false">' +
      '<circle cx="24" cy="24" r="22.5" fill="currentColor" fill-opacity=".13" stroke="currentColor" stroke-opacity=".55" stroke-width="1.5"/>' +
      '<g transform="translate(5.4 5.4) scale(.775)" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + G[glyph] + '</g>' +
      '</svg>' + (extra || "") + '</span>';
  }

  /* Classificações de Zanpakutō (1d8), pelo nome */
  var ZAN = {
    "corpo a corpo": ["corpo", "#ff6a73"], "elemental": ["fogo", "#ff9a52"], "kido": ["kido", "#b98aff"],
    "controle": ["controle", "#5fd3ff"], "ilusao": ["mentais", "#ff8de8"], "suporte": ["regeneracao", "#5be39a"],
    "transformacao": ["alteracao", "#7be8c8"], "especial": ["especiais", "#ffd633"]
  };

  /* Elementos de Zanpakutō (1d12), pelo nome */
  var ZEL = {
    "fogo": ["fogo", "#ff7a45", "Chamas, calor intenso e combustão."],
    "agua": ["agua", "#4da6ff", "Correntes, pressão e fluidez."],
    "gelo": ["gelo", "#8be6ff", "Frio extremo, congelamento e cristais de gelo."],
    "vento": ["vento", "#b6f2e0", "Ar, rajadas e cortes de pressão."],
    "terra": ["terra", "#c9a46b", "Rocha, solo e peso de montanha."],
    "eletricidade": ["raio", "#ffe14d", "Raios, descargas e velocidade."],
    "luz": ["luz", "#fff2a0", "Brilho, calor luminoso e clareza."],
    "trevas": ["sombra", "#9a8cff", "Escuridão, sombras e ocultação."],
    "natureza": ["natureza", "#6fe58c", "Plantas, raízes e crescimento vivo."],
    "metal": ["metal", "#b8c4d6", "Lâminas, ligas e dureza de aço."],
    "veneno": ["veneno", "#a6e22e", "Toxinas, corrosão e contágio."],
    "elemento especial": ["especiais", "#ffd633", "Manifestação própria, desenvolvida pelo mestre."]
  };

  /* Gintō por categoria e anomalias por raridade (glifos já existentes) */
  var GI = { "Ofensiva": ["ofensivas", "#ff6a73"], "Defensiva": ["defensivas", "#8fb4ff"], "Restritiva": ["controle", "#b98aff"], "Utilitária": ["percepcao", "#ffd166"], "Suporte": ["reforco", "#7dffc4"] };
  var AN = { "Comum": ["anatomia", "#b8c4d6"], "Incomum": ["energia", "#7dffc4"], "Rara": ["orbe", "#5cc8ff"], "Épica": ["adaptacao", "#b98aff"], "Lendária": ["especiais", "#ffd633"] };

  var ROMAN = { I: "I", II: "II", III: "III", IV: "IV", V: "V" };

  window.SH_ICO = {
    /* técnica Fullbring: categoria ("Manipulação"...) e grau ("I".."V") */
    fb: function (cat, grau) {
      var d = FB[cat] || FB["Manipulação"];
      return svg(d[0], d[1], '<b class="ico-g" title="Grau ' + (ROMAN[grau] || grau) + '">' + (ROMAN[grau] || grau) + '</b>');
    },
    /* característica Hollow: índice do grupo (0..10) e nome */
    tr: function (grupo, nome) {
      var d = TRG[grupo] || TRG[10];
      if (grupo === 6) {
        var n = norm(nome);
        for (var i = 0; i < ELEM.length; i++) {
          if (ELEM[i][0].test(n)) return svg(ELEM[i][1], ELEM[i][2]);
        }
      }
      return svg(d[0], d[1]);
    },
    /* classificação de Zanpakutō: nome ("Corpo a Corpo", "Kidō"...); pequeno = true dá a versão compacta */
    zan: function (nome, pequeno) {
      var d = ZAN[norm(nome)] || ZAN["especial"];
      return svg(d[0], d[1], "", pequeno ? "sm" : "");
    },
    /* elemento de Zanpakutō: nome ("Fogo", "Elemento especial"...) */
    el: function (nome, pequeno) {
      var d = ZEL[norm(nome)] || ZEL["elemento especial"];
      return svg(d[0], d[1], "", pequeno ? "sm" : "");
    },
    corEl: function (nome) { return (ZEL[norm(nome)] || ZEL["elemento especial"])[1]; },
    descEl: function (nome) { return (ZEL[norm(nome)] || ZEL["elemento especial"])[2]; },
    cor: function (nome) { return (ZAN[norm(nome)] || ZAN["especial"])[1]; },
    cores: { fb: FB },
    /* Gintō: categoria ("Ofensiva"...) e grau de poder em algarismo romano */
    gi: function (cat, poder) {
      var d = GI[cat] || GI["Ofensiva"];
      return svg(d[0], d[1], '<b class="ico-g" title="Poder ' + poder + '">' + poder + '</b>');
    },
    /* anomalia: raridade ("Comum"..."Lendária") */
    an: function (rar) {
      var d = AN[rar] || AN["Comum"];
      return svg(d[0], d[1]);
    }
  };
})();
