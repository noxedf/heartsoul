/* =====================================================================
   Shinigamis & Hollows — icones-tecnicas.js
   Ícones desenhados por código (SVG inline, sem arquivos externos) para:
   - SH_ICO.hol(id, tipo)            técnicas Hollow (12), um desenho para cada
   - SH_ICO.arte(chave, id, grau)    Zanjutsu (26), Hakuda (26) e Hohō (18)
                                     chave: "zanjutsu" | "hakuda" | "hoho"
                                     os pontos na base acendem conforme o grau (1 a 6)
   - SH_ICO.st(chave, pequeno)       status da ficha: 9 atributos, HP, Reiatsu, CC,
                                     nível, XP, pressão, regeneração, iniciativa...
   - SH_ICO.corHol(id) / SH_ICO.corArte(chave, id) / SH_ICO.stCor(chave)
   - SH_ICO.decorar(raiz)            põe os ícones de status na ficha já desenhada
   Carregue DEPOIS de icones.js. A cor vem de --ic (como nos outros ícones).
   ===================================================================== */
(function () {
  "use strict";
  var I = window.SH_ICO = window.SH_ICO || {};

  /* ---------- pequenos atalhos de desenho (grade 48 x 48) ---------- */
  var HL = ' stroke="#fff" stroke-opacity=".9" stroke-width="1.5"';          /* realce claro */
  var FL = ' fill="currentColor" fill-opacity=".38"';                        /* preenchimento suave */
  var SO = ' fill="currentColor" stroke="none"';                             /* sólido */
  var DM = ' opacity=".5"';                                                  /* apagado */
  var DS = ' stroke-dasharray="2.5 3.5"';                                    /* tracejado */
  function P(d, x) { return '<path d="' + d + '"' + (x || "") + "/>"; }
  function C(x, y, r, a) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + (a || "") + "/>"; }
  function G(x, y, rot, s, inner, o) {
    return '<g transform="translate(' + x + " " + y + ") rotate(" + (rot || 0) + ") scale(" + s + ') translate(-24 -24)" stroke-width="' + (3 / s).toFixed(2) + '"' + (o || "") + ">" + inner + "</g>";
  }
  function star(cx, cy, r, a) {                                                /* brilho de 4 pontas */
    var q = r * 0.28;
    return P("M" + cx + " " + (cy - r) + "L" + (cx + q) + " " + (cy - q) + "L" + (cx + r) + " " + cy + "L" + (cx + q) + " " + (cy + q) + "L" + cx + " " + (cy + r) + "L" + (cx - q) + " " + (cy + q) + "L" + (cx - r) + " " + cy + "L" + (cx - q) + " " + (cy - q) + "z", a || SO);
  }
  function chev(x, y, s, a) { return P("M" + x + " " + (y - s) + "l" + s + " " + s + "l" + (-s) + " " + s, a); }
  function ripples(cx, cy, rs, a0, a1, a) {                                    /* arcos concêntricos */
    return rs.map(function (r, i) {
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      return P("M" + x0.toFixed(1) + " " + y0.toFixed(1) + "A" + r + " " + r + " 0 0 1 " + x1.toFixed(1) + " " + y1.toFixed(1), (a || "") + (i ? ' opacity="' + (1 - i * 0.28).toFixed(2) + '"' : ""));
    }).join("");
  }
  var RAD = Math.PI / 180;
  function pent(cx, cy, r, a) {                                                /* pentagrama (estrela quincy) */
    var v = [0, 2, 4, 1, 3].map(function (k) { var t = (-90 + k * 72) * RAD; return (cx + r * Math.cos(t)).toFixed(1) + " " + (cy + r * Math.sin(t)).toFixed(1); });
    return P("M" + v.join("L") + "z", a);
  }
  var ASA = P("M22 36C13 36 7 29 4 18c6 3 11 3 15 1M22 29C16 29 11 25 9 18M22 22C18 21 15 18 14 12") + P("M26 36c9 0 15-7 18-18-6 3-11 3-15 1M26 29c6 0 11-4 13-11M26 22c4-1 7-4 8-10");
  /* asas limpas: três penas cheias de cada lado (a direita é o espelho da esquerda) */
  var ALA = P("M22 25C16 23 9 19 5 9C12 11 19 14 22 19z", FL) + P("M22 31C15 30 9 26 6 19C12 20 18 23 22 26z", FL) + P("M22 37C16 37 11 34 9 28C14 29 19 31 22 32z", FL);
  var ASAS = ALA + '<g transform="translate(48 0) scale(-1 1)">' + ALA + "</g>";
  var ALA2 = P("M22 28C17 27 11 24 8 17C14 18 19 21 22 23z", FL) + P("M22 35C17 35 12 32 10 27C15 27 19 29 22 31z", FL);
  var ASAS2 = ALA2 + '<g transform="translate(48 0) scale(-1 1)">' + ALA2 + "</g>";
  function burst(cx, cy, r0, r1, n, a) {                                       /* raios saindo de um ponto */
    var s = "";
    for (var i = 0; i < n; i++) {
      var t = (i * 360 / n) * RAD;
      s += P("M" + (cx + r0 * Math.cos(t)).toFixed(1) + " " + (cy + r0 * Math.sin(t)).toFixed(1) + "L" + (cx + r1 * Math.cos(t)).toFixed(1) + " " + (cy + r1 * Math.sin(t)).toFixed(1), a);
    }
    return s;
  }

  /* ---------- peças reaproveitadas ---------- */
  /* espada em pé (ponta para cima), centrada em (24,24) */
  var SWORD = P("M24 3l3.4 6.6V29h-6.8V9.6z", FL) + P("M16 29h16") + P("M24 29v8") + C(24, 40, 2.1, SO);
  var DAGGER = P("M24 9l2.8 5v13h-5.6V14z", FL) + P("M18 27h12") + P("M24 27v8") + C(24, 37.5, 1.8, SO);
  function sword(x, y, rot, s, o) { return G(x, y, rot, s, SWORD, o); }
  function dagger(x, y, rot, s, o) { return G(x, y, rot, s, DAGGER, o); }
  /* punho visto de frente */
  var FIST = P("M12 22v-3.5a4.2 4.2 0 0 1 8.4 0 4.2 4.2 0 0 1 8.4 0 4.2 4.2 0 0 1 8.4 0V22", "") +
    P("M12 22v9c0 5.600 4.500 10 10.500 10h5c6 0 10.500-4.400 10.500-10v-9z", FL) + P("M12 29h8c3 0 4 3 7 3h9", HL);
  function fist(x, y, rot, s, o) { return G(x, y, rot, s, FIST, o); }
  /* palma aberta (dedos para cima) */
  var PALM = P("M15 25V12.500a2.300 2.300 0 0 1 4.600 0V23M19.600 23V8.500a2.300 2.300 0 0 1 4.600 0V23M24.200 23V8a2.300 2.300 0 0 1 4.600 0V23M28.800 23V11a2.300 2.300 0 0 1 4.600 0V30c0 7-4 12-11 12-5 0-8.500-2.500-11-7.500l-4.500-8.500a2.300 2.300 0 0 1 3.900-2.300L15 29") + P("M15 25v4", DM);
  function palm(x, y, rot, s, o) { return G(x, y, rot, s, PALM, o); }
  /* pegada (dedos para cima) */
  var FOOT = P("M18.500 25c0-5 2.600-8 5.500-8s5.500 3 5.500 8c0 4.500-1.800 6.500-1.800 10.500 0 3-1.600 5-3.700 5s-3.700-2-3.700-5c0-4-1.800-6-1.800-10.500z", FL) +
    C(16.800, 15.500, 2, SO) + C(21.600, 12, 2, SO) + C(26.800, 12, 2, SO) + C(31.500, 15.500, 2, SO);
  function foot(x, y, rot, s, o) { return G(x, y, rot, s, FOOT, o); }
  /* osso */
  var BONE = P("M13 35L35 13") + C(11.500, 36.500, 3.200, SO) + C(9.500, 32.500, 3, SO).replace("/>", "/>") + C(15.500, 38.500, 3, SO) + C(36.500, 11.500, 3.200, SO) + C(38.500, 15.500, 3, SO) + C(32.500, 9.500, 3, SO);
  function bone(x, y, rot, s, o) { return G(x, y, rot, s, BONE, o); }
  /* silhueta de busto */
  var TORSO = C(24, 12, 5.500, FL) + P("M9 40c0-9 6-15 15-15s15 6 15 15z", FL);

  /* =====================================================================
     TÉCNICAS HOLLOW  (id -> desenho)
     ===================================================================== */
  var HOL = {
    /* Cero: núcleo carregado e feixe que se abre */
    1: C(10, 24, 5.500, FL) + C(10, 24, 2, HL) + P("M16 20L43 13M16 28l27 7") + P("M16 24h27", HL) + P("M43 13v22", DM),
    /* Bala: projétil compacto com rastro */
    2: C(33, 24, 7, FL) + C(33, 24, 2.600, HL) + P("M25 24H7M25 17.500H13M25 30.500H13", "") + P("M38 17l4-4M38 31l4 4", DM),
    /* Hierro: escudo de pele endurecida em escamas */
    3: P("M24 5l15.500 8v14c0 8-7 13.500-15.500 17C15.500 40.500 8.500 35 8.500 27V13z", FL) + P("M16 19q3.500 3 7 0M25 19q3.500 3 7 0M20.500 26q3.500 3 7 0M16 33q3.500 3 7 0M25 33q3.500 3 7 0", HL),
    /* Sonído: passo sônico, ondas e lança de velocidade */
    4: P("M5 15h13M2 24h16M5 33h13", DM) + P("M24 8l17 16-17 16z", FL) + P("M24 8l-4 16 4 16", "") + P("M33 17l5 7-5 7", HL),
    /* Pesquisa: radar de reiatsu */
    5: C(24, 24, 17, DS) + C(24, 24, 9, "") + P("M24 24L38 11", HL) + C(24, 24, 2.200, SO) + C(15, 18, 1.800, SO) + C(31, 33, 1.800, SO) + C(34, 22, 1.500, SO),
    /* Garganta: fenda dimensional */
    6: P("M25 4C13 14 13 34 25 44") + P("M23 4c12 10 12 30 0 40", FL) + P("M24 10v28", HL + DS) + star(37, 13, 4) + star(10, 36, 3),
    /* Regeneração de alta velocidade: tecidos se recompondo */
    7: P("M38 24a14 14 0 1 1-4.500-10.300") + P("M35 6v8.500h-8.500", "") + P("M24 17v14M17 24h14", HL) + C(24, 24, 9, DM),
    /* Negación: coluna de luz isolando um aliado */
    8: P("M13 8v32M35 8v32") + P("M13 8a11 3.800 0 0 1 22 0 11 3.800 0 0 1-22 0z", FL) + P("M13 40a11 3.800 0 0 0 22 0", "") + C(24, 24, 3.600, SO) + P("M24 29.500v6.500M20.500 31l3.500 4 3.500-4", HL),
    /* Caja Negación: cubo de isolamento */
    9: P("M24 5l16 8.500v19L24 41 8 32.500v-19z", FL) + P("M8 13.500L24 22l16-8.500M24 22v19") + P("M24 22l16-8.500", "") + P("M16 18l8 4.200", HL) + C(24, 30, 2.400, SO),
    /* Gran Rey Cero: Cero imenso, coroado, com borda larga */
    10: C(11, 27, 6, FL) + C(11, 27, 2.400, HL) + P("M3 17l1.500-8 4.500 4 3-6 3 6 4.500-4 1.500 8z", SO) + P("M18 22L43 9M18 32L43 45") + P("M18 27h25", HL) + P("M43 9v36", DM),
    /* Cero Oscuras: núcleo escuro e feixe denso e rasgado */
    11: C(12, 24, 7, SO) + C(12, 24, 12, DS) + P("M9 19a6 6 0 0 1 5-2", HL) + P("M21 20L43 14v20L21 28z", FL) + P("M21 24h22", DM) + star(40, 8, 3.500),
    /* Cero Doble: envolve o Cero inimigo e o devolve em outra direção */
    12: P("M4 7l15 15") + P("M19 22l-1-6M19 22l-6-1", HL) + C(24, 27, 8, FL) + C(24, 27, 3, HL) + P("M30 21L44 7") + P("M44 7v7M44 7h-7", HL) + P("M12 41h24", DM),
  };
  var HOL_TIPO = {
    "Ofensiva": "#ff6a73", "Defesa": "#8fb4ff", "Movimento": "#5fd3ff", "Percepção": "#ffd166",
    "Travessia": "#c49bff", "Recuperação": "#5be39a", "Proteção": "#7be8c8", "Contenção": "#ff9a52"
  };
  var HOL_COR = { 10: "#ff4f87", 11: "#a58bff" };                              /* destaques dentro do tipo */

  /* =====================================================================
     ZANJUTSU  (26)
     ===================================================================== */
  var ZJ = {
    1: sword(24, 26, 40, 0.92) + P("M7 38C16 36 28 30 41 12", DM),
    2: sword(24, 27, 0, 0.82) + P("M10 20a15 15 0 0 1 28 0", HL) + P("M13 30a14 14 0 0 1-3-10M35 30a14 14 0 0 0 3-10", DM),
    3: P("M7 40C9 24 22 12 40 9", "") + P("M7 40C16 33 26 24 40 9L33 22C25 27 15 34 7 40z", FL) + P("M34 5l7 3-3 7", HL),
    4: P("M8 9C26 12 38 24 41 41", "") + P("M8 9C17 19 28 31 41 41L28 34C19 28 12 19 8 9z", FL) + P("M7 15L8 8l7 1", HL),
    5: sword(24, 21, 180, 0.8) + P("M8 41h32") + P("M13 45l5-4M35 45l-5-4", DM) + P("M14 36h20", DM),
    6: P("M7 30L28 9M16 40L40 16") + P("M7 30L28 9M16 40L40 16", HL.replace("1.5", "0.9")) + P("M30 8l5 1-1 5M40 16l-5-1", DM),
    7: sword(18, 26, -38, 0.78) + sword(30, 26, 38, 0.78) + star(24, 12, 6) + P("M8 42c6 4 12 4 16 0", DM),
    8: P("M5 33C12 18 18 42 26 27s9-14 17-17", "") + P("M5 33C12 20 18 40 26 27s9-12 17-17l-2 8", FL, "") + P("M39 8l5 1-2 5", HL),
    9: sword(24, 24, 0, 0.62) + P("M39 22a16 16 0 0 0-29-7") + P("M9 26a16 16 0 0 0 29 7") + P("M10 8v7h7M38 40v-7h-7", HL),
    10: sword(24, 24, 0, 0.72) + P("M13 12c-3 6-3 12 0 18M35 12c3 6 3 12 0 18", "") + P("M9 18c-2 4-2 7 0 11M39 18c2 4 2 7 0 11", DM) + star(36, 9, 4.500),
    11: sword(24, 24, 0, 0.72) + ripples(24, 24, [11, 16, 21], -50 * RAD, 50 * RAD) + ripples(24, 24, [11, 16, 21], 130 * RAD, 230 * RAD),
    12: P("M6 36L18 22M16 36L30 20M26 36L42 18") + P("M6 36L18 22M16 36L30 20M26 36L42 18", HL.replace("1.5", ".8")) + C(8, 40, 1.600, SO) + C(18, 40, 1.600, SO) + C(28, 40, 1.600, SO),
    13: P("M6 38A26 26 0 0 1 42 8A20 20 0 0 0 6 38z", FL) + P("M12 32C20 24 28 18 36 13", HL) + sword(11, 37, 0, 0.42),
    14: P("M9 21a15 15 0 0 1 27-4M39 27a15 15 0 0 1-27 4") + P("M36 10v7h-7M12 38v-7h7") + sword(24, 24, 0, 0.62),
    15: P("M24 3C12 9 12 33 24 43M24 3c12 6 12 30 0 40", DS) + sword(24, 24, 0, 0.74) + P("M24 8v26", HL.replace("1.5", ".8")),
    16: sword(30, 26, 40, 0.82, ' opacity="1"') + sword(21, 29, 40, 0.82, ' opacity=".42"') + sword(12, 32, 40, 0.82, ' opacity=".2"'),
    17: sword(13, 31, 40, 0.58) + P("M25 38c4-14 10-22 21-26-3 6-4 10-5 14 2-4 4-5 6-7", "").replace('d="M25 38', 'd="M24 38') + P("M22 42C26 30 33 20 44 14", DM),
    18: sword(24, 21, 180, 0.8) + P("M7 40a17 5 0 0 0 34 0 17 5 0 0 0-34 0z", FL) + P("M3 40a21 7 0 0 0 42 0", DM),
    19: P("M26 6l12 7v13l-12 7-12-7V13z", FL) + P("M26 6l-3 9 5 5-4 7 5 4", HL) + sword(11, 36, 40, 0.58),
    20: sword(24, 21, 40, 0.78) + P("M9 32a15 15 0 0 0 30 0") + P("M39 32l-3.500-5M39 32l5-3", HL),
    21: sword(24, 26, 0, 0.82) + P("M24 6c-4 5-6 8-6 12a6 6 0 0 0 12 0c0-4-2-7-6-12z", FL.replace(".38", ".7")) + C(24, 18, 2.200, HL),
    22: P("M6 40A28 28 0 0 1 42 8A22 22 0 0 0 6 40z", FL) + star(20, 14, 7.500) + burst(32, 30, 4, 8, 6, DM) + sword(14, 33, 40, 0.42),
    23: sword(24, 24, 40, 0.9, DS) + P("M32 10c3 3 3 7 0 10M36 7c5 5 5 11 0 16", DM) + P("M6 8L42 40", HL),
    24: P("M24 3l17 9v13c0 9-8 15-17 19C15 40 7 34 7 25V12z", FL) + sword(24, 24, 0, 0.6) + P("M24 8l11 6v10", DM),
    25: sword(16.500, 30, -34, 0.72) + sword(31.500, 30, 34, 0.72) + sword(24, 27, 0, 0.8) + C(24, 42, 2.400, SO),
    26: sword(24, 24, 0, 0.7) + star(24, 24, 11, HL.replace('stroke="#fff"', 'fill="#fff"').replace('stroke-width="1.5"', "stroke=\"none\"")) + C(24, 24, 18, DS)
  };
  /* classe de cada técnica -> cor */
  var ZJ_CLS = {
    1: "a", 2: "d", 3: "a", 4: "a", 5: "d", 6: "a", 7: "d", 8: "a", 9: "d", 10: "e", 11: "e", 12: "a", 13: "e", 14: "d", 15: "e", 16: "f",
    17: "e", 18: "d", 19: "e", 20: "d", 21: "e", 22: "e", 23: "f", 24: "d", 25: "m", 26: "m"
  };
  var ZJ_COR = { a: "#ff6b78", d: "#6fb4ff", e: "#46e0ff", f: "#c49bff", m: "#ffd633" };

  /* =====================================================================
     HAKUDA  (26)
     ===================================================================== */
  var HK = {
    1: burst(24, 25, 15, 21, 12, DM) + fist(24, 26, 0, 0.78),
    2: P("M9 12l30 24", ' stroke-width="7" stroke-opacity=".9"') + P("M39 12L9 36", ' stroke-width="7" stroke-opacity=".9"') + P("M9 12l30 24M39 12L9 36", HL.replace("1.5", ".9")),
    3: C(24, 9, 4.200, FL) + P("M24 14v13M12 20h24M24 27L13 42M24 27l11 15") + P("M8 42h32", DM),
    4: C(24, 24, 15) + C(24, 24, 8, "") + C(24, 24, 2.600, SO) + P("M24 2v8M24 38v8M2 24h8M38 24h8", HL),
    5: P("M5 32c8-14 12 8 20-4s10-12 18-14") + P("M5 40c8-10 12 6 20-2s10-8 18-10", DM) + C(40, 12, 3, SO) + P("M5 24c6-8 9 4 15-1", DM),
    6: fist(14, 27, 0, 0.56) + fist(34, 27, 0, 0.56) + star(24, 9, 5) + P("M24 15v6", DM),
    7: palm(24, 25, 0, 0.8) + C(24, 22, 19, DS),
    8: palm(18, 25, -10, 0.64) + P("M30 12a13 13 0 0 1 8 18M38 30l-5-1 2-6") + P("M33 8a17 17 0 0 1 10 24", DM),
    9: fist(32, 25, 0, 0.62) + P("M4 17h15M2 25h14M4 33h15", DM) + P("M10 21h10M8 29h10", HL),
    10: C(24, 11, 5, FL) + P("M10 40c0-8 5-14 14-14s14 6 14 14z", FL) + P("M5 41c0-12 7-20 19-20s19 8 19 20", DS),
    11: fist(20, 27, 0, 0.66) + ripples(20, 27, [17, 22], -50 * RAD, 50 * RAD),
    12: fist(11, 28, 0, 0.42) + fist(24, 28, 0, 0.52) + fist(37, 28, 0, 0.62) + P("M6 41h36", DM) + star(40, 11, 4),
    13: fist(14, 25, 0, 0.62) + ripples(14, 25, [13, 20, 27], -55 * RAD, 55 * RAD),
    14: palm(17, 27, -8, 0.62) + P("M25 8c9 0 14 7 14 14M39 22l-3.500-4M39 22l-5 1.500") + P("M25 16c5 0 8 3 8 8", DM) + P("M24 37c6 3 12 2 17-3", HL),
    15: C(24, 10, 4.500, FL) + P("M9 39c0-9 5-15 15-15s15 6 15 15z", FL) + P("M24 25v14M16 30h16", HL) + P("M24 4v-1M7 28L3 24M41 28l4-4", DM),
    16: burst(24, 24, 15, 21, 12, DM) + palm(24, 26, 0, 0.74) + P("M9 40h30", HL),
    17: P("M7 9A18 18 0 0 0 7 39A12 14 0 0 1 7 9z", FL) + P("M18 24h24") + P("M26 24h18", ' stroke-width="6"') + C(43, 24, 2.600, SO),
    18: bone(24, 24, -90 + 90, 0.8) + bone(24, 24, 90, 0.8).replace("rotate(90", "rotate(90"),
    19: bone(24, 24, 0, 0.86) + C(24, 24, 18, DS) + star(38, 10, 4),
    20: P("M24 18v25") + P("M24 16C18 16 9 14 4 8c8-1 16 2 20 8z", FL) + P("M24 16c6 0 15-2 20-8-8-1-16 2-20 8z", FL) + C(24, 16, 2.600, SO) + P("M16 40h16", DM),
    21: C(24, 10, 4.500, FL) + P("M9 39c0-9 5-15 15-15s15 6 15 15z", FL) + ripples(24, 29, [14, 19], -150 * RAD, -30 * RAD) + ripples(24, 29, [14, 19], 30 * RAD, 150 * RAD),
    22: star(24, 13, 9) + fist(24, 33, 0, 0.58) + ripples(24, 30, [17, 22], 210 * RAD, 330 * RAD),
    23: C(24, 24, 20, DS) + P("M24 4l16 8.500v13c0 8-7 14-16 17-9-3-16-9-16-17v-13z", FL) + C(24, 16, 4, SO) + P("M15 33c0-6 4-9 9-9s9 3 9 9z", SO),
    24: C(24, 10, 4.200, FL) + P("M10 40c0-9 5-15 14-15s14 6 14 15z", FL) + P("M24 27c-6 3 6 6 0 10", HL) + P("M17 34l-3 3M31 34l3 3", DM),
    25: C(24, 17, 10, "") + C(16, 31, 10, "") + C(32, 31, 10, "") + star(24, 26, 5, SO),
    26: fist(24, 27, 0, 0.66) + star(24, 8, 6) + star(8, 14, 3) + star(40, 14, 3) + P("M24 4v-2", DM)
  };
  var HK_CLS = {
    1: "a", 2: "d", 3: "d", 4: "a", 5: "v", 6: "a", 7: "e", 8: "d", 9: "v", 10: "e", 11: "e", 12: "a", 13: "e", 14: "d", 15: "d",
    16: "a", 17: "e", 18: "a", 19: "e", 20: "v", 21: "e", 22: "e", 23: "d", 24: "v", 25: "m", 26: "m"
  };
  var HK_COR = { a: "#ff9a3c", d: "#6fb4ff", e: "#46e0ff", v: "#5be39a", m: "#ffd633" };

  /* =====================================================================
     HOHŌ  (18)
     ===================================================================== */
  var HH = {
    1: chev(11, 24, 10, DM) + chev(20, 24, 10, "") + chev(29, 24, 10, HL) + P("M4 24h4", DM) + star(40, 24, 4),
    2: foot(24, 27, 0, 0.82) + P("M7 7L41 41", HL) + P("M8 24c-3 3-3 8 0 11M40 14c3 3 3 8 0 11", DM),
    3: P("M8 40C8 21 20 9 40 8c0 20-12 32-32 32z", FL) + P("M8 40L32 16M17 31l1-9M24 24l1-9M13 35l-6 1M20 28l6 0", HL),
    4: P("M7 38c2-10 14-4 16-14s-4-14 5-17c6-2 9 3 12 1", "") + P("M38 4l5 4-6 4", HL) + C(7, 38, 2.600, SO) + P("M7 24c3-3 6-3 9 0", DM),
    5: foot(18, 31, 0, 0.62) + P("M34 40V10M26 18l8-8 8 8M26 28l8-8 8 8", ""),
    6: foot(24, 19, 0, 0.62) + P("M6 36a18 5 0 0 0 36 0 18 5 0 0 0-36 0z", FL) + P("M2 42a22 7 0 0 0 44 0", DM) + P("M14 30l-3 4M34 30l3 4", DM),
    7: foot(32, 24, 0, 0.62, "") + foot(21, 27, 0, 0.62, ' opacity=".5"') + foot(10, 30, 0, 0.62, ' opacity=".25"'),
    8: P("M5 37l11-11 9 5 12-14") + C(5, 37, 3, SO) + C(16, 26, 3, SO) + C(25, 31, 3, SO) + C(37, 17, 3, SO) + P("M37 17l-6 0M37 17l0 6", HL) + P("M40 10l5 0", DM),
    9: foot(26, 26, 0, 0.7) + P("M10 8a22 22 0 0 0 0 32", HL) + P("M6 14a22 22 0 0 0 0 20", DM),
    10: sword(27, 22, 38, 0.74) + P("M4 38h14M8 32h14M2 44h12", DM) + star(11, 14, 5),
    11: P("M24 10c-5 0-7 5-7 10s2 14 7 22c5-8 7-17 7-22s-2-10-7-10z", FL) + P("M18 20L6 12M30 20l12-8M19 26L7 30M29 26l12 4", "") + P("M24 12v26", HL + DS) + C(24, 10, 3, SO),
    12: P("M24 24a2 2 0 0 1 4 0 4 4 0 0 1-8 0 8 8 0 0 1 16 0 12 12 0 0 1-24 0 16 16 0 0 1 32 0") + P("M40 24l4.500 5M40 24l-5.500 4", HL),
    13: foot(24, 25, 0, 0.7, ' opacity=".55"') + C(24, 24, 20, DS) + P("M4 38c6-3 10-3 14 0M30 10c5-2 9-1 14 2", DM),
    14: chev(8, 24, 12, DM) + chev(18, 24, 12, "") + chev(28, 24, 12, HL) + star(40, 11, 5) + star(40, 37, 3.500),
    15: foot(24, 25, 0, 0.62) + ripples(24, 25, [15, 21], -50 * RAD, 50 * RAD) + ripples(24, 25, [15, 21], 130 * RAD, 230 * RAD),
    16: P("M24 26V6M24 26L8 35M24 26l16 9") + P("M20 10l4-5 4 5M10 30l-1 6 6 1M38 30l1 6-6 1", HL) + C(24, 5, 2.200, SO) + C(8, 36, 3, FL) + C(40, 36, 3, FL) + C(24, 26, 3.400, SO) + P("M16 40c5 3 11 3 16 0", DM),
    17: foot(10, 38, -30, 0.5) + foot(38, 38, 30, 0.5) + foot(24, 12, 180, 0.5) + C(24, 26, 5.500, FL) + C(24, 26, 2, HL),
    18: foot(24, 29, 0, 0.62) + star(24, 9, 6.500) + star(9, 17, 3) + star(39, 17, 3) + C(24, 26, 20, DS)
  };
  var HH_CLS = {
    1: "r", 2: "f", 3: "r", 4: "r", 5: "c", 6: "c", 7: "f", 8: "r", 9: "d", 10: "r", 11: "f", 12: "r", 13: "f", 14: "r", 15: "r", 16: "c", 17: "m", 18: "m"
  };
  var HH_COR = { r: "#4de8b5", f: "#c49bff", c: "#7bd8ff", d: "#6fb4ff", m: "#ffd633" };

  var ARTE = {
    zanjutsu: [ZJ, ZJ_CLS, ZJ_COR, "a"],
    hakuda: [HK, HK_CLS, HK_COR, "a"],
    hoho: [HH, HH_CLS, HH_COR, "r"]
  };

  /* =====================================================================
     STATUS DA FICHA (hexágono)
     ===================================================================== */
  var ST = {
    /* atributos */
    for: [fist(24, 26, 0, 0.86) + P("M4 12l5 4M44 12l-5 4M24 3v5", DM), "#ff6b6b"],
    des: [dagger(24, 24, 40, 0.92) + P("M8 12a22 22 0 0 1 13-8M40 36a22 22 0 0 1-13 8", DM) + P("M13 40l3-3", HL), "#ffb44d"],
    foc: [C(24, 24, 13) + C(24, 24, 5, FL) + C(24, 24, 1.800, SO) + P("M24 3v9M24 36v9M3 24h9M36 24h9", HL), "#ffd633"],
    esp: [P("M24 4c1 8 11 11 11 22a11 11 0 0 1-22 0c0-6 3-9 6-12 0 4 2 6 4 6 0-6-1-10 1-16z", FL) + P("M24 40a5 5 0 0 1-5-5c0-3 3-5 5-8 2 3 5 5 5 8a5 5 0 0 1-5 5z", HL), "#59d2ff"],
    int: [P("M24 12C19 8 11 8 5 10v28c6-2 14-2 19 2 5-4 13-4 19-2V10c-6-2-14-2-19 2z", FL) + P("M24 12v28", HL) + star(37, 8, 6), "#b98aff"],
    res: [P("M24 4l16 6v12c0 10-7 17-16 20C15 39 8 32 8 22V10z", FL) + P("M24 4v38", DM) + P("M15 22h18", HL) + C(24, 22, 3, SO), "#8fb4ff"],
    vel: [P("M6 36a18 18 0 1 1 36 0") + P("M24 36L35 19", HL) + C(24, 36, 3.200, SO) + P("M12 36h3M33 36h3M24 14v3M13 22l2 2M35 22l-2 2", DM), "#5fd3ff"],
    con: [P("M12 6v36M24 6v36M36 6v36", DM) + C(12, 31, 4.500, FL) + C(24, 15, 4.500, FL) + C(36, 27, 4.500, FL) + C(24, 15, 1.700, SO), "#7be8c8"],
    von: [P("M24 4l14 10-5 20-9 10-9-10-5-20z", FL) + P("M10 14h28M18 14l6 30 6-30M24 4l-6 10M24 4l6 10", HL), "#ff8de8"],
    /* recursos */
    hp: [P("M24 41S6 31 6 18a9.500 9.500 0 0 1 18-4.500A9.500 9.500 0 0 1 42 18c0 13-18 23-18 23z", FL) + P("M10 23h8l3-7 5 12 3-5h9", HL), "#ff5a63"],
    rei: [C(24, 24, 14, FL) + P("M24 10a14 14 0 0 1 0 28 7 7 0 0 1 0-14 7 7 0 0 0 0-14z", HL) + star(38, 9, 5) + star(9, 38, 3.500), "#5cc8ff"],
    cc: [P("M24 4l9 5.200v10.400L24 24.800l-9-5.200V9.200z", FL) + P("M15 24.800l9 5.200v10.400L15 45.600l-9-5.200V30z", "") + P("M33 24.800l9 5.200v10.400l-9 5.200-9-5.200V30z", FL), "#b57bff"],
    nivel: [P("M10 24l14-12 14 12M10 36l14-12 14 12", "") + P("M10 44h28", HL) + star(24, 4, 3.500), "#ffd633"],
    xp: [star(24, 24, 19, FL + ' stroke-linejoin="round"') + C(24, 24, 4, HL), "#ffd633"],
    pts: [C(24, 24, 18, FL) + P("M24 14v20M14 24h20", HL), "#7dffc4"],
    cap: [P("M6 9h36") + P("M24 40V16M14 26l10-10 10 10", HL) + P("M12 40h24", DM), "#ff9a52"],
    falta: [P("M8 40V8M8 10h26l-5 8 5 8H8", FL) + P("M8 40h10", DM), "#ffb44d"],
    ccs: [P("M24 4l9 5.200v10.400L24 24.800l-9-5.200V9.200z", FL) + P("M15 24.800l9 5.200v10.400L15 45.600l-9-5.200V30zM33 24.800l9 5.200v10.400l-9 5.200-9-5.200V30z", DM), "#9f8cff"],
    dinheiro: [C(24, 24, 18, FL) + C(24, 24, 13, DM) + P("M16 14l8 11 8-11M24 25v14M17 28h14M17 33h14", HL), "#ffd633"],
    /* status espirituais e combate */
    pressao: [C(24, 24, 4, SO) + C(24, 24, 11) + C(24, 24, 18, DM) + P("M24 2v5M24 41v5M2 24h5M41 24h5", HL), "#c46bff"],
    regen: [P("M38 24a14 14 0 1 1-4-10M35 6v8h-8", "") + P("M24 17v14M17 24h14", HL) + C(24, 24, 9, DM), "#5be39a"],
    desloc: [foot(14, 29, -10, 0.72) + foot(33, 21, 10, 0.72) + P("M4 44h40", DM), "#5be39a"],
    armaP: [sword(24, 24, 40, 1), "#ff6b78"],
    armaS: [dagger(24, 24, 40, 1) + P("M30 8l6 3-3 6", DM), "#ff9a52"],
    inic: [P("M24 3l18 10v22L24 45 6 35V13z", FL) + P("M24 12l10 18H14z", HL) + P("M6 13l18 17 18-17M24 30v15", DM), "#5fd3ff"],
    /* proficiências */
    zanjutsu: [sword(24, 24, 40, 1), "#ff6b78"],
    hakuda: [fist(24, 26, 0, 0.88), "#ff9a3c"],
    hoho: [foot(24, 27, 0, 0.86) + P("M5 24h8M3 32h8M5 40h8", DM), "#4de8b5"],
    kido: [P("M24 6l14 24H10z", FL) + P("M24 42L10 18h28z", "") + C(24, 24, 3, SO), "#b98aff"],
    /* títulos de seção */
    identidade: [P("M6 10h36v28H6z", FL) + C(17, 21, 4.500, SO) + P("M10 33c0-5 3-7 7-7s7 2 7 7M28 19h10M28 25h10M28 31h6", HL), "#ecdca8"],
    galeria: [P("M6 8h36v32H6z", FL) + C(16, 19, 4, SO) + P("M6 36l11-10 8 7 7-8 10 9", HL), "#ff9ab8"],
    equip: [P("M24 4l16 6v10c0 9-7 17-16 20C15 37 8 29 8 20V10z", FL) + P("M24 4v36", HL), "#8fb4ff"],
    inv: [P("M10 18h28l3 24H7z", FL) + P("M17 18v-4a7 7 0 0 1 14 0v4M19 28h10", HL), "#d9a86b"],
    historia: [P("M12 6h26v36H12a5 5 0 0 1 0-10h26", FL) + P("M18 14h14M18 20h14M18 26h8", HL), "#c9a46b"],
    atributos: [P("M24 4l18 10v20L24 44 6 34V14z", FL) + P("M24 4v40M6 14l18 10 18-10", HL), "#ffd633"],
    progressao: [P("M6 40h36M8 34l10-10 8 6 14-18", "") + P("M40 12v8M40 12h-8", HL), "#7dffc4"],
    recursos: [P("M24 41S6 31 6 18a9.500 9.500 0 0 1 18-4.500A9.500 9.500 0 0 1 42 18c0 13-18 23-18 23z", FL), "#ff5a63"],
    status: [C(24, 19, 6, FL) + P("M12 41c0-8 5-12 12-12s12 4 12 12") + P("M9 11a20 20 0 0 0 0 22M39 11a20 20 0 0 1 0 22", DM) + star(24, 19, 2.500, SO), "#59d2ff"],
    carac: [P("M24 5c-9 0-15 6-15 15 0 5 2 8 6 10v8h6v-4h6v4h6v-8c4-2 6-5 6-10 0-9-6-15-15-15z", FL) + C(18, 21, 3.200, SO) + C(30, 21, 3.200, SO) + P("M24 27l-2.500 4.500h5z", HL), "#ece3cf"],
    cero: [C(10, 24, 5.500, FL) + P("M16 20L43 13M16 28l27 7") + P("M16 24h27", HL) + P("M43 13v22", DM), "#ff6a73"],
    anomalia: [C(24, 24, 9, FL) + star(24, 24, 20, DM + ' stroke-linejoin="round"') + C(24, 24, 3, HL), "#b98aff"],
    ginto: [C(24, 24, 18) + P("M24 3v10M24 35v10M3 24h10M35 24h10", HL) + C(24, 24, 5.500, FL), "#7fb0ff"],
    fullbring: [P("M24 5l16 8.500v19L24 41 8 32.500v-19z", FL) + P("M8 13.500L24 22l16-8.500M24 22v19", HL), "#7dffc4"],
    /* seções raciais: Shinigami */
    r_shin: [P("M17 7a14 14 0 1 0 0 34a11 11 0 0 1 0-34z", FL) + sword(31, 24, 28, 0.95), "#ffd633"],
    zanpakuto: [sword(24, 25, 40, 0.95) + C(24, 24, 19, DS), "#ffe27a"],
    shikai: [sword(24, 24, 0, 0.85) + P("M10 40c-4-10 0-20 6-26M38 40c4-10 0-20-6-26", DM) + star(36, 9, 4.500), "#ff9a52"],
    bankai: [sword(24, 24, 0, 0.8) + burst(24, 24, 15, 21, 12, DM) + star(24, 8, 5), "#ff5c6c"],
    vaizard: [P("M24 5C14 5 10 13 10 22c0 8 5 14 9 18h10c4-4 9-10 9-18 0-9-4-17-14-17z", FL) + P("M14 22l7 3M34 22l-7 3", HL) + P("M24 5v13M19 34h10", HL) + P("M16 12l5 4M32 12l-5 4", DM), "#f4f0e6"],
    shunko: [P("M27 4L11 27h11l-3 17 18-24H26z", FL) + C(24, 24, 20, DS), "#7be0ff"],
    /* Hollow */
    r_arr: [P("M7 22C7 11 14 5 24 5s17 6 17 17", FL) + P("M10 22h7l-3.500 13zM20.500 22h7L24 38zM31 22h7l-3.500 13z", FL) + P("M24 5l-3 7 4 4-3 6", HL), "#ece3cf"],
    ressurreicao: [P("M24 4c1 8 11 11 11 22a11 11 0 0 1-22 0c0-6 3-9 6-12 0 4 2 6 4 6 0-6-1-10 1-16z", FL) + burst(24, 28, 15, 20, 8, DM) + P("M24 40a5 5 0 0 1-5-5c0-3 3-5 5-8 2 3 5 5 5 8a5 5 0 0 1-5 5z", HL), "#ff8a3d"],
    segunda: [P("M9 5c-2 11 2 17 9 19M39 5c2 11-2 17-9 19", FL) + P("M16 26h16v7l-4 7h-8l-4-7z", FL) + P("M19 31l3 1.500M29 31l-3 1.500", HL), "#c46bff"],
    consumo: [P("M9 13l3 10 3-10M21 11l3 12 3-12M33 13l3 10 3-10", FL) + P("M9 35l3-10 3 10M21 37l3-12 3 12M33 35l3-10 3 10", FL) + C(24, 24, 3, SO), "#ff6a73"],
    /* Quincy */
    quincy: [pent(24, 26, 17, "") + C(24, 26, 19, DM), "#59b8ff"],
    arma: [P("M12 5C34 14 34 34 12 43") + P("M12 5v38", DM) + P("M12 24h31", HL) + P("M37 18l6 6-6 6", HL), "#7fd0ff"],
    schrift: [P("M13 8h22M24 8v32M13 40h22") + P("M13 21l11 8 11-8", HL) + star(38, 8, 4), "#a5c8ff"],
    blut: [P("M24 4C17 15 11 22 11 30a13 13 0 0 0 26 0c0-8-6-15-13-26z", FL) + P("M24 17v18M24 26l-6 5M24 23l6 5", HL), "#ff5a6e"],
    anhaben: [P("M24 6C18 15 13 21 13 28a11 11 0 0 0 22 0c0-7-5-13-11-22z", FL) + C(24, 28, 17, DS) + P("M24 20v14M17 27h14", HL), "#ff8fa3"],
    hir: [foot(22, 26, 0, 0.62) + chev(34, 24, 9, "") + chev(41, 24, 9, DM) + P("M4 14h10M2 24h8M4 34h10", DM), "#7be0ff"],
    ran: [P("M10 8h28", HL) + P("M14 8l8 15M24 8v11M34 8l-8 15", DM) + C(24, 26, 4, FL) + P("M24 30v8M16 33h16M24 38l-5 6M24 38l5 6"), "#c49bff"],
    letzt: [ASAS2 + pent(24, 25, 9, HL), "#e9f4ff"],
    skl: [P("M10 30a6 6 0 0 1 0-9l6-6a6 6 0 0 1 9 9l-3 3") + P("M38 18a6 6 0 0 1 0 9l-6 6a6 6 0 0 1-9-9l3-3") + P("M20 28l8-8", HL), "#b0b8d0"],
    ausw: [C(24, 24, 3.500, SO) + C(24, 24, 9, DM) + C(9, 11, 2.600, FL) + C(39, 12, 2.600, FL) + C(10, 38, 2.600, FL) + C(38, 37, 2.600, FL) + P("M6 24h9M42 24h-9M24 6v9M24 42v-9", HL), "#ffd166"],
    reishi: [P("M24 24a2 2 0 0 1 4 0 4 4 0 0 1-8 0 8 8 0 0 1 16 0 12 12 0 0 1-24 0 16 16 0 0 1 32 0") + C(24, 24, 2, SO) + star(40, 8, 4) + star(8, 40, 3), "#59d2ff"],
    voll: [ASAS + P("M15 7a9 3 0 1 0 18 0a9 3 0 1 0-18 0", HL) + pent(24, 26, 6, HL), "#bfe4ff"],
    /* Fullbring */
    fbr: [C(24, 31, 12) + P("M24 4l6 6-6 6-6-6z", FL) + P("M24 16v3", HL), "#7dffc4"],
    fbc: [C(17, 24, 11, FL) + C(31, 24, 11, FL) + star(24, 24, 5), "#7dffc4"],
    /* listas */
    hab: [P("M24 5l5.600 12 13 1.600-9.600 9 2.600 13L24 34l-11.600 6.600 2.600-13-9.600-9 13-1.600z", FL + ' stroke-linejoin="round"'), "#ffd633"],
    autorais: [P("M40 6C24 8 15 20 11 38l6-6M40 6C38 22 26 32 17 32M11 38l-3 4") + star(38, 38, 5), "#ffb44d"],
    livro: [P("M24 12C19 8 11 8 5 10v28c6-2 14-2 19 2 5-4 13-4 19-2V10c-6-2-14-2-19 2z", FL) + P("M24 12v28", HL), "#ffd633"],
    transf: [P("M9 17h26M29 10l7 7-7 7") + P("M39 31H13M19 24l-7 7 7 7", HL), "#ffb36b"],
    combate: [sword(24, 23, -40, 0.92) + sword(24, 23, 40, 0.92), "#ff6b78"],
    notas: [P("M12 6h18l8 8v28H12z", FL) + P("M30 6v8h8", DM) + P("M18 24h14M18 31h10", HL), "#d9c27a"],
    artes: [P("M24 14L12 33h24z", DM) + sword(24, 15, 0, 0.62) + fist(12, 34, 0, 0.44) + foot(36, 34, 0, 0.42), "#ffd633"]
  };

  /* =====================================================================
     MONTAGEM
     ===================================================================== */
  var ESC = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function norm(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }

  function rings(extra) {
    return '<circle cx="24" cy="24" r="22.500" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-opacity=".75" stroke-width="1.600"/>' +
      '<circle cx="24" cy="24" r="19.500" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="1"/>' + (extra || "");
  }
  function envelopa(corpo, cor, cls, titulo, sub) {
    return '<span class="ico ico2 ' + cls + '" style="--ic:' + cor + '" aria-hidden="true"' + (titulo ? ' title="' + ESC(titulo) + '"' : "") + '>' +
      '<svg viewBox="0 0 48 48" width="48" height="48" focusable="false">' + corpo + "</svg></span>";
  }
  function glifo(g, esc, dy) {
    return '<g transform="translate(' + (24 - 24 * esc).toFixed(2) + " " + (24 - 24 * esc + (dy || 0)).toFixed(2) + ") scale(" + esc + ')" fill="none" stroke="currentColor" stroke-width="' + (3 / esc * 0.9).toFixed(2) +
      '" stroke-linecap="round" stroke-linejoin="round">' + g + "</g>";
  }

  /* técnica Hollow */
  I.hol = function (id, tipo, pequeno) {
    var g = HOL[id] || HOL[1], cor = HOL_COR[id] || HOL_TIPO[tipo] || "#ff6a73";
    var fangs = '<path d="M24 1.500v3.200M24 43.300v3.200M1.500 24h3.200M43.300 24h3.200" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    return envelopa(rings(fangs) + glifo(g, 0.76), cor, "ico-hol" + (pequeno ? " sm" : ""));
  };
  I.corHol = function (id, tipo) { return HOL_COR[id] || HOL_TIPO[tipo] || "#ff6a73"; };

  /* arte Shinigami: grau 1 a 6 acende os pontos da base */
  I.arte = function (chave, id, grau, pequeno) {
    var A = ARTE[chave]; if (!A) return "";
    var g = A[0][id] || A[0][1], cor = A[2][A[1][id] || A[3]];
    var n = Math.max(0, Math.min(6, parseInt(grau, 10) || 0)), pips = "";
    for (var i = 0; i < 6; i++) pips += '<circle cx="' + (24 + (i - 2.5) * 4.6).toFixed(1) + '" cy="41.200" r="1.500" fill="currentColor" fill-opacity="' + (i < n ? 1 : 0.22) + '"/>';
    return envelopa(rings(pips) + glifo(g, 0.74, -1.8), cor, "ico-arte" + (pequeno ? " sm" : ""), "Grau " + n);
  };
  I.corArte = function (chave, id) {
    var A = ARTE[chave]; if (!A) return "#ffd633";
    return A[2][A[1][id] || A[3]];
  };
  I.arteTotal = function (chave) { var A = ARTE[chave]; return A ? Object.keys(A[0]).length : 0; };

  /* status da ficha */
  I.st = function (chave, pequeno, titulo) {
    var d = ST[chave]; if (!d) return "";
    var hex = '<path d="M24 2.500l19.500 11.200v20.600L24 45.500 4.500 34.300V13.700z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-opacity=".8" stroke-width="1.700" stroke-linejoin="round"/>' +
      '<path d="M24 6.500l16 9.200v16.600L24 41.500 8 32.300V15.700z" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="1" stroke-linejoin="round"/>';
    return envelopa(hex + '<g class="gl">' + glifo(d[0], 0.72) + "</g>", d[1], "ico-st k-" + chave + (pequeno ? " sm" : ""), titulo || "");
  };
  I.stCor = function (chave) { return ST[chave] ? ST[chave][1] : "#ffd633"; };
  I.stTem = function (chave) { return !!ST[chave]; };

  /* =====================================================================
     DECORAR A FICHA: põe ícones nos campos e títulos que já existem
     ===================================================================== */
  var CAMPOS = {                                   /* valor de data-b -> ícone */
    "d.status.pressao": "pressao", "d.status.regen": "regen",
    "d.combate.desloc": "desloc", "d.combate.armaP": "armaP", "d.combate.armaS": "armaS"
  };
  var TITULOS = {                                  /* data-s da seção -> ícone */
    "identidade": "identidade", "galeria": "galeria", "progressao": "progressao", "recursos": "recursos", "atributos": "atributos",
    "status-espirituais": "status", "combate": "combate", "pressao-espiritual": "pressao", "outras-proficiencias": "equip",
    "equipamentos": "equip", "inventario": "inv", "historia": "historia", "artes-shinigami": "artes", "kido": "kido",
    "hado": "kido", "bakudo": "kido", "kaido": "kido",
    "tecnicas-de-zanjutsu": "zanjutsu", "tecnicas-de-hakuda": "hakuda", "tecnicas-de-hoho": "hoho",
    "caracteristicas-hollow": "carac", "tecnicas-hollow": "cero", "anomalias-quincy": "anomalia",
    "tecnicas-de-ginto": "ginto", "tecnicas-fullbring": "fullbring",
    "shinigami": "r_shin", "zanpakuto": "zanpakuto", "shikai": "shikai", "bankai": "bankai", "vaizard": "vaizard", "shunko": "shunko",
    "hollow": "carac", "caracteristicas-raciais": "carac", "arrancar": "r_arr", "ressurreicao": "ressurreicao", "segunda-etapa": "segunda",
    "quincy": "quincy", "arma-espiritual": "arma", "schrift": "schrift", "blut": "blut", "blut-anhaben": "anhaben", "hirenkyaku": "hir",
    "ransotengai": "ran", "letzt-stil": "letzt", "sklaverei": "skl", "auswahlen": "ausw", "absorcao-de-reishi": "reishi", "vollstandig": "voll",
    "ginto": "ginto", "fullbringer": "fbr", "fullbring": "fullbring", "fullbring-completo-e-twin-soul": "fbc",
    "habilidades": "hab", "habilidades-raciais": "hab", "ceros-autorais": "cero", "tecnicas-autorais": "autorais",
    "fundamentos-dos-shinigamis": "livro", "consumo-de-almas": "consumo", "transferencia-animica": "transf", "resolucao-das-tecnicas-fullbring": "fullbring"
  };
  var CAIXAS = { fxNeed: "falta", fxPts: "pts", fxCap: "cap", fxCcs: "ccs" };   /* id do <b> -> ícone */
  var PROFS = { zanjutsu: "zanjutsu", hakuda: "hakuda", hoho: "hoho", kido: "kido" };

  I.decorar = function (raiz) {
    if (!raiz || !raiz.querySelectorAll) return;
    function antes(el, html, cls) {
      if (!el || el.querySelector(":scope > .ico-dec")) return;
      var s = document.createElement("span"); s.className = "ico-dec " + (cls || ""); s.innerHTML = html; s.setAttribute("aria-hidden", "true");
      el.insertBefore(s, el.firstChild);
    }
    Object.keys(CAMPOS).forEach(function (b) {
      var inp = raiz.querySelector('[data-b="' + b + '"]'); if (!inp) return;
      var lab = inp.closest("label"), sp = lab && lab.querySelector(":scope > span");
      antes(sp, I.st(CAMPOS[b], true), "ico-lbl");
    });
    Array.prototype.forEach.call(raiz.querySelectorAll(".fx-sec[data-s] > .st"), function (h) {
      var k = TITULOS[h.parentNode.getAttribute("data-s")]; if (k) antes(h, I.st(k, true), "ico-h");
    });
    var notasT = raiz.querySelector("#fxNotasTitulo"); if (notasT) antes(notasT, I.st("notas", true), "ico-h");
    Object.keys(CAIXAS).forEach(function (id) {
      var b = raiz.querySelector("#" + id), box = b && b.parentNode; if (!box) return;
      antes(box, I.st(CAIXAS[id], true), "ico-box");
    });
    Array.prototype.forEach.call(raiz.querySelectorAll(".fx-prof > b"), function (b) {
      var k = PROFS[norm(b.textContent)]; if (k) antes(b, I.st(k, true), "ico-lbl");
    });
    var ini = raiz.querySelector('[data-act="iniciativa"]'); if (ini) antes(ini, I.st("inic", true), "ico-btn");
    var din = raiz.querySelector('[data-b="dinheiro"]');
    if (din) { var ls = din.closest("label"), sp2 = ls && ls.querySelector(":scope > span"); if (sp2) { sp2.innerHTML = sp2.innerHTML.replace("💴", "").trim(); antes(sp2, I.st("dinheiro", true), "ico-lbl"); } }
  };
})();
