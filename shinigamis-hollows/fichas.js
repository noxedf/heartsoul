/* =====================================================================
   Shinigamis & Hollows — fichas.js (editor de ficha)
   O portal abre a ficha, guarda o rascunho local e salva no Firebase via js/espiritual.js.
   - Exportar em JSON, imprimir, duplicar, excluir.
   - "Texto para o Discord": gera a ficha no formato de texto do modelo,
     dividida em partes de até 1.900 caracteres.
   - Cálculos das regras: modificador, limite por nível, pontos por nível,
     Reiatsu máxima, XP do nível, grau de proficiência.
   Para mudar campos de uma raça, edite o objeto BLOCOS abaixo.
   ===================================================================== */
(function () {
  "use strict";
  var root = document.getElementById("fichasApp");
  if (!root) return;

  /* ---------- dados das regras ---------- */
  var ATTRS = [   /* mesma ordem do modelo */
    ["for", "Força", "Poder físico, ataques corporais e aparar golpes"],
    ["des", "Destreza", "Precisão manual e manejo de armas"],
    ["foc", "Foco", "Percepção, mira e precisão a longa distância"],
    ["esp", "Espírito", "Poder espiritual e reserva de Reiatsu"],
    ["int", "Inteligência", "Conhecimento, aprendizado e raciocínio"],
    ["res", "Resistência", "Resistência física e tolerância a danos"],
    ["vel", "Velocidade", "Agilidade, movimentação e rapidez"],
    ["con", "Controle", "Manipulação da energia espiritual e execução de técnicas"],
    ["von", "Vontade", "Resistência mental e à pressão espiritual"]
  ];
  var ATTR_NAME = {};
  ATTRS.forEach(function (a) { ATTR_NAME[a[0]] = a[1]; });
  var OPCOES_ATRIBUTOS = [""].concat(ATTRS.map(function (a) { return a[1]; }));

  var RACAS = ["Shinigami", "Hollow", "Quincy", "Fullbringer"];
  var RACA_LINK = {
    Shinigami: ["#shinigamis", "Shinigamis"], Hollow: ["#hollows", "Hollows e Arrancars"],
    Quincy: ["#quincys", "Quincys"], Fullbringer: ["#fullbringers", "Fullbringers"]
  };
  var ARTES_SHINIGAMI = [["zanjutsu", "Zanjutsu", "Força / Destreza"], ["hakuda", "Hakuda", "Força / Destreza"], ["hoho", "Hohō", "Velocidade / Controle"]];
  var PROF_KIDO = ["kido", "Kidō", "Controle / Inteligência / Foco"];
  var PROFS = ARTES_SHINIGAMI.concat([PROF_KIDO]);
  var SHIN_REGRAS = window.SH_DADOS.shinigami;
  var PROF_GRAUS = SHIN_REGRAS.profGraus;
  var ASP_NOMES = [""].concat(window.SHAsp ? SHAsp.nomes : []);
  var GRAUS = ["", "I", "II", "III", "IV", "V"];
  var AFINIDADES = ["", "Fullbring Latente", "Fullbring Incompleto", "Fullbring Completo", "Twin Soul"];
  var ESTAGIOS_HOLLOW = SHHollow.estagios;
  var CLASSES_ZAN = [""].concat(((window.SH_DADOS || {}).CLASSES_ZAN || []).map(function (c) { return c[0]; }));
  var AMBIENTES_HIR = ["0", "0,5", "0,75", "1", "1,25", "1,5", "2"];
  var LIMITE_HISTORIA = 4500;

  /* ---------- campos de texto ---------- */
  /* t = texto curto, l = texto longo, s = lista de opções, c = marcação */
  function T(k, label, def) { return { k: k, label: label, kind: "t", def: def || "" }; }
  function L(k, label, max) { return { k: k, label: label, kind: "l", def: "", max: max || 4000 }; }
  function S(k, label, opts, def) { return { k: k, label: label, kind: "s", opts: opts, def: def === undefined ? opts[0] : def }; }
  function C(k, label, def) { return { k: k, label: label, kind: "c", def: !!def }; }
  function N(k, label, max) { return { k: k, label: label, kind: "n", def: 0, max: max }; }
  var NS = ["Não", "Sim"];

  var BLOCOS = {
    ident:   { t: "Identidade", f: [T("idade", "Idade"), T("altura", "Altura"), T("variacao", "Variação Racial"), T("afiliacao", "Afiliação"), T("patente", "Patente"), T("titulo", "Título")] },
    /* Compatibilidade com anotações de fichas antigas. */
    status:  { t: "", f: [T("pressao", "Pressão Espiritual"), T("regen", "Regeneração Espiritual")] },
    combate: { t: "Combate", f: [T("desloc", "Deslocamento", "5 metros"), T("armaP", "Arma Principal"), T("armaS", "Arma Secundária")] },
    historia:{ t: "História", f: [T("pers", "Personalidade"), T("objetivo", "Objetivo"), L("historia", "História", LIMITE_HISTORIA)] },

    /* Shinigami */
    shin:    { t: "Formação e Divisão", f: [S("formacao", "Formação na Academia Shin’ō", [""].concat(SHIN_REGRAS.formacao)), T("divisao", "Divisão do Gotei 13"), T("espec", "Especialização do personagem"), T("variacao", "Variação racial")] },
    zan:     { t: "Zanpakutō", f: [T("nome", "Nome", "Desconhecido"), T("selada", "Forma Selada"), T("espirito", "Identidade do espírito"), T("mundo", "Mundo interior"), T("pers", "Personalidade do espírito"), T("aparencia", "Aparência do espírito"), T("comportamento", "Comportamento do espírito"), T("relacao", "Relacionamento inicial"), N("vinculo", "Vínculo com a Zanpakutō", 100)] },
    shikai:  { t: "Shikai", f: [S("desbl", "Desbloqueada", NS), S("classe", "Classificação da Zanpakutō", CLASSES_ZAN), S("sec", "Classificação secundária", CLASSES_ZAN), S("elemento", "Elemento da Zanpakutō", [""].concat(SHIN_REGRAS.elementos)), S("raridade", "Raridade da Zanpakutō", [""].concat(SHIN_REGRAS.raridades)), S("grau", "Domínio", GRAUS.slice(1)), S("atrib1", "Primeiro atributo da Zanpakutō", OPCOES_ATRIBUTOS), S("atrib2", "Segundo atributo da Zanpakutō", OPCOES_ATRIBUTOS), T("comando", "Comando de liberação"), T("forma", "Forma liberada"), T("elementoEspecial", "Manifestação do elemento especial"), L("poder", "Poder fundamental"), L("hab", "Habilidades derivadas e anotações")] },
    bankai:  { t: "Bankai", f: [S("desbl", "Desbloqueada", NS), S("classe", "Classificação da Bankai", [""].concat(SHIN_REGRAS.bankaiClasses)), S("grau", "Domínio", GRAUS.slice(1)), T("nome", "Nome"), T("manif", "Manifestação"), L("central", "Técnica central"), L("hab", "Refinamentos e anotações")] },
    vaiz:    { t: "Vaizard e Hollowficação", f: [C("hollowficado", "Hollowficação reconhecida pelo mestre"), S("desbl", "Máscara desbloqueada", NS), T("mascara", "Máscara Hollow"), S("grau", "Domínio da máscara", GRAUS.slice(1)), S("atrib1", "Primeiro atributo da máscara", OPCOES_ATRIBUTOS), S("atrib2", "Segundo atributo da máscara", OPCOES_ATRIBUTOS), T("dominio", "Notas de domínio"), L("hab", "Habilidades")] },

    shunk:   { t: "Shunkō", f: [S("grau", "Estágio de domínio", GRAUS), S("afinidade", "Afinidade do Shunkō", [""].concat(SHIN_REGRAS.shunkoAfinidades)), S("atrib1", "Primeiro atributo do Shunkō", OPCOES_ATRIBUTOS), S("atrib2", "Segundo atributo do Shunkō", OPCOES_ATRIBUTOS), L("notas", "Manifestação individual")] },

    /* Hollow / Arrancar */
    hol:     { t: "Hollow", f: [S("variacao", "Variação", ["Hollow", "Arrancar"]), S("estagio", "Estágio Evolutivo", ESTAGIOS_HOLLOW), S("aspecto", "Aspecto da Morte", ASP_NOMES, ""), T("mascara", "Aparência da Máscara")] },
    carac:   { t: "Características raciais", f: [T("c1", "Característica I"), T("c2", "Característica II")] },
    arr:     { t: "Arrancar", f: [S("classif", "Classificação", SHHollow.classesArrancar, ""), T("fragmento", "Fragmento da Máscara"), T("buraco", "Localização do Buraco Hollow")] },
    arrzan:  { t: "Zanpakutō", f: [T("nome", "Nome"), T("selada", "Forma Selada")] },
    ress:    { t: "Ressurreição", f: [T("nome", "Nome"), T("comando", "Comando de Liberação"), S("grau", "Domínio da liberação", GRAUS, ""), S("atrib1", "Primeiro atributo amplificado", OPCOES_ATRIBUTOS), S("atrib2", "Segundo atributo amplificado", OPCOES_ATRIBUTOS), T("manif", "Manifestação"), L("hab", "Habilidades"), T("dominio", "Notas de domínio")] },
    seg:     { t: "Segunda Etapa", f: [S("desbl", "Desbloqueada", NS), S("grau", "Grau de domínio", GRAUS, "I"), T("manif", "Manifestação"), L("hab", "Habilidades")] },

    /* Quincy */
    qn:      { t: "Quincy", f: [S("linh", "Linhagem", ["", "Echt", "Gemischt"], ""), S("nat", "Natureza", ["", "Ordinário", "Anômalo"], ""), S("especial", "Especialização natural", ["", "Armamentos", "Gintō", "Blut", "Hirenkyaku", "Reishi", "Ransōtengai", "Controle espiritual"]), T("classif", "Classificação"), T("cruz", "Cruz Quincy")] },
    arma:    { t: "Arma Espiritual", f: [T("nome", "Nome"), T("forma", "Forma"), S("grauArma", "Domínio do armamento", GRAUS, "I"), L("prop", "Propriedades individuais")] },
    schrift: { t: "Schrift", f: [S("desp", "Despertada", NS), S("letra", "Letra", [""].concat("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""))), T("poder", "Nome do Poder"), L("hab", "Habilidade Individual")] },
    blut:    { t: "Blut", f: [S("vene", "Domínio de Blut Vene", GRAUS), S("arterie", "Domínio de Blut Arterie", GRAUS), S("modo", "Modo ativo", ["Nenhum", "Vene", "Arterie"]), L("notas", "Anotações de Blut")] },
    anhaben: { t: "Blut Anhaben", f: [S("grau", "Domínio", GRAUS)] },
    hir:     { t: "Hirenkyaku", f: [S("grau", "Domínio", GRAUS), S("ambiente", "Multiplicador do ambiente", AMBIENTES_HIR, "1")] },
    ran:     { t: "Ransōtengai", f: [S("grau", "Domínio", GRAUS)] },
    letzt:   { t: "Letzt Stil", f: [S("grau", "Preparação", GRAUS.slice(0, 4)), L("notas", "Luva Sanrei e recuperação de poderes")] },
    skl:     { t: "Sklaverei", f: [S("grau", "Domínio", GRAUS)] },
    ausw:    { t: "Auswählen", f: [S("variante", "Variante", ["", "Original", "Fragmentado", "Redistribuição"]), S("grau", "Domínio da variante", GRAUS)] },
    reishi:  { t: "Absorção de Reishi", f: [S("ambiente", "Concentração ambiental", ["Nula", "Muito baixa", "Baixa", "Normal", "Elevada", "Muito elevada", "Excepcional"], "Normal"), C("concentrada", "Aprendeu absorção concentrada")] },
    voll:    { t: "Vollständig", f: [S("desbl", "Desbloqueado", NS), T("nome", "Nome"), S("grau", "Domínio", GRAUS), T("manif", "Manifestação"), L("hab", "Habilidades individuais")] },
    gin:     { t: "Gintō", f: [N("tubos", "Total de tubos disponíveis", 1000000), C("medirCarga", "Registrar carga total dos tubos"), N("carga", "Carga total disponível (separada da Reiatsu)", 400000000), S("grau", "Grau do tubo consultado", GRAUS.slice(1), "I")] },

    /* Fullbringer */
    fbr:     { t: "Fullbringer", f: [T("objeto", "Objeto de Afinidade"), T("vinculo", "Vínculo Emocional")] },
    fb:      { t: "Fullbring", f: [T("nome", "Nome"), S("cat", "Categoria", ["", "Objeto", "Revestimento", "Especial"], ""), S("estagio", "Afinidade anímica", AFINIDADES, AFINIDADES[2]), S("dominio", "Manipulação da alma da matéria", GRAUS.slice(1), "I"), S("bringer", "Grau de execução do Bringer Light", GRAUS), T("manif", "Manifestação"), L("prop", "Propriedades"), L("limit", "Limitações")] },
    fbc:     { t: "Fullbring Completo e Twin Soul", f: [T("manif", "Manifestação"), L("hab", "Habilidades individuais"), N("amplificacao", "Amplificação do Fullbring Completo (%)", 15), S("twin", "Domínio da Twin Soul", ["Incompleta", "Desperta", "Dominada", "Aperfeiçoada", "Perfeita"]), S("atrib1", "Primeiro atributo amplificado", OPCOES_ATRIBUTOS), S("atrib2", "Segundo atributo amplificado", OPCOES_ATRIBUTOS)] }
  };

  /* listas (➤ item): [chave, título, tem quantidade?] */
  var LISTAS = {
    prof: ["Proficiências"], habRac: ["Habilidades Raciais"], hab: ["Habilidades"], equip: ["Equipamentos"], inv: ["Inventário", true],
    hadou: ["Hadō"], bakudo: ["Bakudō"], kaido: ["Kaidō"],
    ginTec: ["Técnicas Aprendidas"], ceros: ["Ceros autorais"], autorais: ["Técnicas autorais"]
  };

  /* o que cada raça mostra no complemento: nome de bloco, "L:lista" ou "P" (artes Shinigami) */
  /* "C:xx" = seção ligada a um catálogo do Compêndio (catalogos.js) */
  var RACA_SECOES = {
    Shinigami: ["shin", "zan", "shikai", "bankai", "P", "C:zanjutsu", "C:hakuda", "C:hoho", "shunk", "vaiz", "R:shinRac", "L:habRac"],
    Hollow: ["hol", "C:tr", "carac", "C:holTec", "L:ceros", "R:holConsumo", "L:habRac"],
    Quincy: ["qn", "C:an", "reishi", "arma", "blut", "anhaben", "hir", "ran", "schrift", "letzt", "voll", "skl", "ausw", "gin", "C:gi", "L:habRac"],
    Fullbringer: ["fbr", "fb", "fbc", "C:fb", "R:fbTrans", "R:fbUso", "L:habRac"]
  };
  var TITULOS_GUIAS = {
    shinRac: "Fundamentos dos Shinigamis", holConsumo: "Consumo de almas",
    fbTrans: "Transferência Anímica", fbUso: "Resolução das técnicas Fullbring"
  };
  var REGRAS_BLOCO = { fb: "fbProg", fbr: "fbAncora", hol: "holEvo" };
  /* listas de texto livre que o catálogo substituiu: só aparecem se ainda tiverem linhas antigas */
  var LEGADO = { hado: "hadou", bakudo: "bakudo", kaido: "kaido", gi: "ginTec" };
  var KIDO_CATS = ["hado", "bakudo", "kaido"];
  var CATCH = ["tr", "holTec", "an", "gi", "fb", "zanjutsu", "hakuda", "hoho"].concat(KIDO_CATS);
  var LISTAS_COM_IMAGEM = ["hab", "habRac", "hadou", "bakudo", "kaido", "ginTec", "ceros", "autorais"];
  var DICAS_LISTAS = {
    ceros: 'Registre o autor, o Cero-base, os graus aprovados e o que muda no disparo. Consulte a regra de criação e ensino na página <a href="#hollows">Hollows</a>.',
    autorais: 'Registre a disciplina, a autoria, a técnica-base ou referência e os parâmetros aprovados, como grau, ação, custo e efeito. Consulte a criação e o ensino de técnicas autorais no capítulo <a href="#regras">Regras</a>.'
  };
  var LIMITE_NOTAS = 12000;

  /* galeria: categorias de imagem e em quais seções cada uma aparece */
  var IMG_CATS = ["Capa", "Máscara Hollow", "Aparência", "Zanpakutō", "Shikai", "Bankai", "Ressurreição", "Fullbring", "Arma Quincy", "Vollständig", "Cenário", "Outro"];
  var IMG_BLOCO = {
    hol: ["Máscara Hollow", "Aparência"], vaiz: ["Máscara Hollow"], zan: ["Zanpakutō"], shikai: ["Shikai"], bankai: ["Bankai"],
    arr: ["Aparência", "Máscara Hollow"], arrzan: ["Zanpakutō"], ress: ["Ressurreição"], seg: ["Ressurreição"],
    arma: ["Arma Quincy"], voll: ["Vollständig"], fb: ["Fullbring"], fbc: ["Fullbring"]
  };
  var IMG_MAX = 16, IMG_ORCAMENTO = 600000;   /* o Firestore aceita ~1 MB por ficha; a conta é feita em caracteres */

  var RECURSOS = [["hp", "HP", "❤️"], ["rei", "Reiatsu", "💠"], ["con", "CC ocupada", "🔮"]];

  /* ---------- utilidades ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* ícone de status (icones-tecnicas.js); sem o arquivo, a ficha funciona igual, só sem o desenho */
  function icoSt(k, pequeno) { try { return window.SH_ICO && SH_ICO.st ? SH_ICO.st(k, pequeno) : ""; } catch (e) { return ""; } }
  function icoCor(k) { try { return window.SH_ICO && SH_ICO.stCor ? SH_ICO.stCor(k) : ""; } catch (e) { return ""; } }
  function fmt(n) { return Number(n).toLocaleString("pt-BR"); }
  function sgn(n) { return (n >= 0 ? "+" : "−") + fmt(Math.abs(n)); }
  var mod = window.SHModificador;
  function clamp(v, lo, hi) { v = parseInt(v, 10); if (isNaN(v)) v = lo; return Math.min(hi, Math.max(lo, v)); }
  function uid() { return "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function $(id) { return document.getElementById(id); }
  function pick(v, list, def) { return list.indexOf(v) > -1 ? v : def; }
  function str(v, max) { return typeof v === "string" ? v.slice(0, max || 200) : ""; }
  function roll(n) { return Math.floor(Math.random() * n) + 1; }
  function slug(t) { return String(t || "ficha").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "ficha"; }
  function hoje() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function xpNeed(n) { return 100 + n * 50; }
  function attrCap(n) { return Math.min(300, 10 + 3 * (n - 1)); }
  function rollInitial() {
    var values = {};
    ATTRS.forEach(function (a) { values[a[0]] = roll(4) + roll(4) + 2; });
    var hpDice = roll(10) + roll(10);
    return {
      values: values,
      sum: ATTRS.reduce(function (sum, a) { return sum + values[a[0]]; }, 0),
      hpDice: hpDice,
      hp: hpDice
    };
  }

  /* ---------- modelo ---------- */
  var LIMITE_BUFFS = 60;
  var TIPOS_BUFF = ["Pontos", "% da base"];

  function blank() {
    var at = {}, d = {}, l = {}, origin = rollInitial();
    ATTRS.forEach(function (a) { at[a[0]] = { b: origin.values[a[0]], x: 0 }; });
    Object.keys(BLOCOS).forEach(function (b) { d[b] = {}; BLOCOS[b].f.forEach(function (c) { d[b][c.k] = c.def; }); });
    Object.keys(LISTAS).forEach(function (k) { l[k] = []; });
    return {
      id: uid(), nome: "Novo personagem", raca: "Shinigami", nivel: 1, nivelHp: 1, hpRegra: 2, xp: 0, xpHollow: 0, retrato: "", ptsIni: origin.sum, dinheiro: 0,
      attrs: at, buffs: [],
      res: { hp: { a: origin.hp, m: origin.hp }, rei: { a: 55 + origin.values.esp * 5, m: null }, con: { a: 0, m: 0 } },
      reiBaseForma: null,
      prof: { zanjutsu: 0, hakuda: 0, hoho: 0, kido: 0 },
      d: d, l: l, cat: novoCat(), catArquivo: { tr: [], an: [] },
      evolCarac: [{ i: 0, n: "" }, { i: 0, n: "" }, { i: 0, n: "" }], imgs: [], notas: "", criado: Date.now(), atualizado: Date.now()
    };
  }
  function novoCat() { var c = {}; CATCH.forEach(function (k) { c[k] = []; }); return c; }

  /* aceita qualquer objeto (ficha importada) e devolve uma ficha válida */
  function normalize(src) {
    var f = blank();
    if (!src || typeof src !== "object") return f;
    f.nome = str(src.nome, 80) || "Sem nome";
    f.raca = src.raca === "Arrancar" ? "Hollow" : pick(src.raca, RACAS, "Shinigami");
    f.nivel = clamp(src.nivel, 1, 100);
    f.nivelHp = clamp(src.nivelHp, f.nivel, 100);
    f.hpRegra = src.hpRegra === 2 ? 2 : 1;
    f.xp = clamp(src.xp, 0, 1e9);
    f.xpHollow = clamp(src.xpHollow, 0, 1e9);
    f.dinheiro = clamp(src.dinheiro, 0, 1e12);
    f.ptsIni = clamp(src.ptsIni, 0, 100000);
    f.retrato = (typeof src.retrato === "string" && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(src.retrato) && src.retrato.length < 400000) ? src.retrato : "";
    ATTRS.forEach(function (a) {
      var s = src.attrs && src.attrs[a[0]];
      f.attrs[a[0]] = { b: (s && s.b !== undefined) ? clamp(s.b, 1, 300) : 10, x: s && s.x != null ? clamp(s.x, -450, 450) : 0 };
    });
    f.buffs = (Array.isArray(src.buffs) ? src.buffs : []).slice(0, LIMITE_BUFFS).filter(function (buff) {
      return buff && typeof buff === "object";
    }).map(function (buff) {
      return {
        origem: str(buff.origem, 80),
        atributo: pick(buff.atributo, OPCOES_ATRIBUTOS, ""),
        tipo: pick(buff.tipo, TIPOS_BUFF, TIPOS_BUFF[0]),
        valor: clamp(buff.valor, 0, 450),
        ativo: buff.ativo !== false
      };
    });
    RECURSOS.forEach(function (r) {
      var s = (src.res && src.res[r[0]]) || {};
      f.res[r[0]] = { a: clamp(s.a, 0, 1e9), m: r[0] === "rei" ? ((s.m !== null && s.m !== undefined && s.m !== "") ? clamp(s.m, 0, 1e9) : null) : clamp(s.m, 0, 1e9) };
    });
    if (src.reiBaseForma !== undefined && src.reiBaseForma !== null && src.reiBaseForma !== "") {
      f.reiBaseForma = clamp(src.reiBaseForma, 0, 1e9);
    }
    if (!src.res || !src.res.rei) f.res.rei.a = 50 + f.attrs.esp.b * 5 + f.nivel * 5;
    PROFS.forEach(function (p) { f.prof[p[0]] = clamp(src.prof && src.prof[p[0]], 0, 1e7); });
    Object.keys(BLOCOS).forEach(function (b) {
      var s = (src.d && src.d[b]) || {};
      BLOCOS[b].f.forEach(function (c) {
        var v = s[c.k];
        if (c.kind === "c") f.d[b][c.k] = v === undefined ? c.def : !!v;
        else if (c.kind === "n") f.d[b][c.k] = clamp(v, 0, c.max);
        else if (c.kind === "s") f.d[b][c.k] = pick(v, c.opts, c.def);
        else f.d[b][c.k] = (typeof v === "string") ? v.slice(0, c.kind === "l" ? c.max : 160) : c.def;
      });
    });
    f.imgs = [];
    (Array.isArray(src.imgs) ? src.imgs : []).slice(0, IMG_MAX).forEach(function (m) {
      if (!m || typeof m.src !== "string" || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(m.src) || m.src.length > 300000) return;
      f.imgs.push({ id: (typeof m.id === "string" && /^[\w-]{3,40}$/.test(m.id)) ? m.id : uid(), cat: pick(m.cat, IMG_CATS, "Outro"), leg: str(m.leg, 80), src: m.src });
    });
    if (src.raca === "Arrancar") f.d.hol.variacao = "Arrancar";
    var saldoImagens = IMG_ORCAMENTO - imgBytes(f);
    function copiarImagem(destino, origem) {
      var img = origem && origem.img;
      if (typeof img !== "string" || img.length > saldoImagens || img.length > 290000 ||
          !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(img)) return;
      destino.img = img;
      saldoImagens -= img.length;
    }
    Object.keys(LISTAS).forEach(function (k) {
      var arr = (src.l && Array.isArray(src.l[k])) ? src.l[k] : [];
      var comImagem = LISTAS_COM_IMAGEM.indexOf(k) !== -1;
      f.l[k] = arr.slice(0, 200).map(function (r) {
        r = r || {};
        var item = { n: str(r.n, 120), d: str(r.d, 500), q: clamp(r.q === undefined ? 1 : r.q, 0, 1e6) };
        if (comImagem) copiarImagem(item, r);
        return item;
      });
    });
    CATCH.forEach(function (k) {
      var arr = (src.cat && Array.isArray(src.cat[k])) ? src.cat[k] : [], seen = {};
      arr.forEach(function (r) {
        r = r || {};
        var i = parseInt(r.i, 10);
        if (!(i >= 1 && i <= 9999) || seen[i] || f.cat[k].length >= (k === "fb" ? 150 : k === "gi" ? 100 : 80)) return;
        seen[i] = 1;
        var item = { i: i, n: str(r.n, 300) };
        if (k === "tr") item.treino = clamp(r.treino, 0, 6);
        if (k === "holTec") {
          item.grau = clamp(r.grau, 0, 5);
          item.dominio = clamp(r.dominio, 0, 5);
        }
        if (k === "gi") item.dominio = r.dominio === undefined ? 1 : clamp(r.dominio, 1, 5);
        copiarImagem(item, r);
        var excedeu = (k === "tr" || k === "an") && f.cat[k].length >= (k === "tr" && f.raca === "Shinigami" ? 2 : 3);
        if (excedeu) f.catArquivo[k].push(item);
        else f.cat[k].push(item);
      });
    });
    ["tr", "an"].forEach(function (k) {
      var antigos = src.catArquivo && src.catArquivo[k];
      if (!Array.isArray(antigos)) return;
      antigos.slice(0, 80).forEach(function (r) {
        if (!r || !Number.isInteger(r.i) || r.i < 1 || r.i > 9999) return;
        var item = { i: r.i, n: str(r.n, 300) };
        if (k === "tr" && r.treino !== undefined) item.treino = clamp(r.treino, 0, 6);
        copiarImagem(item, r);
        var restaurar = k === "an" && item.i >= 106 && f.raca === "Quincy" && f.d.qn.nat === "Anômalo" &&
          f.cat.an.length < 3 && !f.cat.an.some(function (x) { return x.i === item.i; });
        (restaurar ? f.cat.an : f.catArquivo[k]).push(item);
      });
    });
    f.evolCarac.forEach(function (e, i) {
      var s = Array.isArray(src.evolCarac) && src.evolCarac[i];
      if (!s) return;
      var id = parseInt(s.i, 10);
      if (f.cat.tr.some(function (r) { return r.i === id; })) e.i = id;
      e.n = str(s.n, 160);
    });
    migrar(f, src);
    f.criado = typeof src.criado === "number" ? src.criado : Date.now();
    f.atualizado = typeof src.atualizado === "number" ? src.atualizado : Date.now();
    f.id = (typeof src.id === "string" && /^[\w-]{3,40}$/.test(src.id)) ? src.id : uid();
    sincronizarRaca(f);
    return f;
  }

  /* ---------- estado (só em memória) ---------- */
  var state = { f: null, hooks: {}, pendente: false, ocupado: false };
  var saveTimer = null;
  function cur() { return state.f; }
  function touch(f) { f.atualizado = Date.now(); }
  function save(now) {
    var f = state.f; if (!f) return;
    state.pendente = true; clearTimeout(saveTimer);
    if (state.hooks.status) state.hooks.status("pendente");
    if (now) flush(); else saveTimer = setTimeout(flush, 700);
  }
  function flush() {
    clearTimeout(saveTimer);
    var f = state.f; if (!f || !state.pendente) return Promise.resolve();
    state.pendente = false;
    var p = state.hooks.salvar ? state.hooks.salvar(JSON.parse(JSON.stringify(f))) : Promise.resolve();
    return Promise.resolve(p).catch(function () { state.pendente = true; });
  }

  /* Arrancar é uma variação de Hollow: só ela mostra os blocos extras */
  function arrancar(f) { return f.raca === "Hollow" && f.d.hol.variacao === "Arrancar"; }
  function sincronizarRaca(f) {
    if (f.raca !== "Hollow") return;
    if (arrancar(f)) {
      f.d.arr.classif = SHHollow.classeArrancar(f.d.hol.estagio);
      return;
    }
    if (!f.cat.holTec.some(function (t) { return t.i === 5; })) {
      f.cat.holTec.unshift({ i: 5, n: "", grau: 0, dominio: 1 });
    }
  }
  function evoluirPorXp(f) {
    if (f.raca !== "Hollow" || arrancar(f)) return false;
    var i = ESTAGIOS_HOLLOW.indexOf(f.d.hol.estagio);
    var meta = SHHollow.metasXp[i];
    if (!meta || f.xpHollow < meta) return false;
    f.d.hol.estagio = ESTAGIOS_HOLLOW[i + 1];
    f.xpHollow = 0;
    return true;
  }
  function secs(f) { return arrancar(f) ? ["hol", "C:tr", "carac", "arr", "arrzan", "ress", "seg", "C:holTec", "L:ceros", "R:holConsumo", "L:habRac"] : RACA_SECOES[f.raca]; }
  function getPath(o, p) { var k = p.split("."); for (var i = 0; i < k.length; i++) { if (o == null) return undefined; o = o[k[i]]; } return o; }
  function setPath(o, p, v) { var k = p.split("."); for (var i = 0; i < k.length - 1; i++) { o = o[k[i]]; if (o == null) return; } o[k[k.length - 1]] = v; }

  /* ---------- HTML auxiliar ---------- */
  /* o valor salvo não muda; só o texto exibido acompanha o nome usado no Compêndio */
  var ROTULOS = { "d.hol.estagio": { "Hollow": "Hollow comum", "Gillian": "Gillian (Menos Grande)", "Adjucha": "Adjuchas" } };
  function optHtml(list, val, rot) {
    return list.map(function (v) { return '<option value="' + esc(v) + '"' + (v === val ? " selected" : "") + ">" + esc(v === "" ? "—" : (rot && rot[v]) || v) + "</option>"; }).join("");
  }
  function inpT(path, val, label, o) {
    o = o || {};
    return '<label class="fx-f' + (o.wide ? " wide" : "") + '"><span>' + esc(label) + '</span>' +
      '<textarea class="fx-grow" rows="1" data-b="' + path + '" data-t="s" maxlength="' + (o.max || 160) + '">\n' +
      esc(val) + "</textarea></label>";
  }
  function inpN(path, val, label, min, max, id) {
    return '<label class="fx-f"><span>' + esc(label) + '</span><input type="number" inputmode="numeric" data-b="' + path + '" data-t="n" data-min="' + min + '" data-max="' + max + '" min="' + min + '" max="' + max + '" value="' + esc(val) + '"' + (id ? ' id="' + id + '"' : "") + "></label>";
  }
  function sel(path, val, label, list) {
    return '<label class="fx-f"><span>' + esc(label) + '</span><select data-b="' + path + '" data-t="s">' + optHtml(list, val, ROTULOS[path]) + "</select></label>";
  }
  /* leva os dados dos campos repetidos antigos para o campo único */
  function migrar(f, src) {
    var d = src.d || {}, l = src.l || {}, ident = d.ident || {};
    var dominioAntigo = str((d.ress || {}).dominio, 160).trim().toUpperCase().replace(/^GRAU\s+/, "");
    if (!(d.ress || {}).grau && GRAUS.indexOf(dominioAntigo) > 0) f.d.ress.grau = dominioAntigo;
    var mascara = d.vaiz || {};
    var grauMascara = str(mascara.dominio, 160).trim().toUpperCase().replace(/^GRAU\s+/, "");
    if (!mascara.grau && GRAUS.indexOf(grauMascara) > 0) f.d.vaiz.grau = grauMascara;
    if (GRAUS.indexOf(f.d.fb.bringer) > GRAUS.indexOf(f.d.fb.dominio)) f.d.fb.bringer = "";
    ["ress", "shikai", "vaiz", "shunk", "fbc"].forEach(function (k) {
      if (f.d[k].atrib1 === f.d[k].atrib2) f.d[k].atrib2 = "";
    });
    var antecedentes = str(ident.origem, 160).trim(), despertar = str((d.fbr || {}).origem, 160).trim();
    var partesHistoria = [f.d.historia.historia];
    if (antecedentes) partesHistoria.push("Antecedentes\n" + antecedentes);
    if (despertar) partesHistoria.push("Despertar do Fullbring\n" + despertar);
    f.d.historia.historia = partesHistoria.filter(Boolean).join("\n\n").slice(0, LIMITE_HISTORIA);
    var combate = d.combate || {}, relacoes = d.relacoes || {};
    var notasAntigas = [
      ["Condições ativas", combate.cond], ["Efeitos temporários", combate.efeitos],
      ["Aliados", relacoes.aliados], ["Rivais", relacoes.rivais], ["Inimigos", relacoes.inimigos]
    ].map(function (item) {
      var valor = str(item[1], 160).trim();
      return valor ? item[0] + ": " + valor : "";
    }).filter(Boolean).join("\n");
    f.notas = [str(src.notas, LIMITE_NOTAS), notasAntigas].filter(Boolean).join("\n\n").slice(0, LIMITE_NOTAS);
    var blut = d.blut || {};
    ["vene", "arterie"].forEach(function (k) {
      var original = str(blut[k], 160).trim();
      if (!original || GRAUS.indexOf(original) !== -1) return;
      var grau = original.toUpperCase().match(/^(?:GRAU\s+)?(I{1,3}|IV|V|[1-5])$/);
      if (grau) f.d.blut[k] = GRAUS[Number(grau[1])] || grau[1];
      else f.d.blut.notas += (f.d.blut.notas ? "\n" : "") + (k === "vene" ? "Blut Vene: " : "Blut Arterie: ") + original;
    });
    var fb = d.fb || {};
    if ((d.fbc || {}).desbl === "Sim" && (!fb.estagio || AFINIDADES.indexOf(fb.estagio) === -1)) f.d.fb.estagio = "Fullbring Completo";
    if (fb.estagio && AFINIDADES.indexOf(fb.estagio) === -1) {
      var mapa = { latente: AFINIDADES[1], incompleto: AFINIDADES[2], completo: AFINIDADES[3], "twin soul": AFINIDADES[4] };
      var antigo = str(fb.estagio, 160);
      if (mapa[antigo.trim().toLowerCase()]) f.d.fb.estagio = mapa[antigo.trim().toLowerCase()];
      else f.d.fb.prop = (f.d.fb.prop + (f.d.fb.prop ? "\n" : "") + "Estágio anotado anteriormente: " + antigo).slice(0, 4000);
    }
    var est = ESTAGIOS_HOLLOW, ev = d.evol || {};
    var estagioAntigo = (d.hol || {}).estagio;
    var nomesAntigos = { "Hollow comum": "Hollow", "Gillian (Menos Grande)": "Gillian", "Menos Grande": "Gillian", Adjuchas: "Adjucha" };
    if (Object.prototype.hasOwnProperty.call(nomesAntigos, estagioAntigo)) f.d.hol.estagio = nomesAntigos[estagioAntigo];
    if (!est.includes(estagioAntigo) && !Object.prototype.hasOwnProperty.call(nomesAntigos, estagioAntigo)) {
      ["gillian", "adjucha", "vasto"].forEach(function (k, i) { if (ev[k] && est.indexOf(f.d.hol.estagio) < i + 1) f.d.hol.estagio = est[i + 1]; });
    }
    ["artesHol", "artesQn", "artesFb"].forEach(function (k) {
      (Array.isArray(l[k]) ? l[k] : []).forEach(function (r) {
        if (r && f.l.habRac.length < 200 && (str(r.n) || str(r.d))) f.l.habRac.push({ n: str(r.n, 120), d: str(r.d, 500), q: 1 });
      });
    });
    var afil = str((d.qn || {}).afil, 160).trim(), atual = f.d.ident.afiliacao;
    if (afil && atual.indexOf(afil) < 0) f.d.ident.afiliacao = (atual ? atual + " / " + afil : afil).slice(0, 160);
    var v = str(ident.variacao, 160).trim();
    if (v && f.raca === "Shinigami") { if (!f.d.shin.variacao) f.d.shin.variacao = v; f.d.ident.variacao = ""; }
    if (f.raca === "Shinigami" && mascara.hollowficado === undefined) {
      f.d.vaiz.hollowficado = mascara.desbl === "Sim" || /vaizard|vizored|hollowficação/i.test(f.d.shin.variacao)
        || !!(f.cat.tr.length || f.catArquivo.tr.length);
    }
    if (f.d.shikai.classe === f.d.shikai.sec) f.d.shikai.sec = "";
    if (v && f.raca === "Hollow") {
      if (/arrancar/i.test(v)) f.d.hol.variacao = "Arrancar";
      if (/^(arrancar|hollow)$/i.test(v)) f.d.ident.variacao = "";
    }
    if (arrancar(f) && f.d.hol.estagio === "Hollow") {
      var indiceOrigem = SHHollow.classesArrancar.indexOf(f.d.arr.classif);
      if (indiceOrigem > 0) f.d.hol.estagio = ESTAGIOS_HOLLOW[indiceOrigem];
    }
    var letra = str((d.schrift || {}).letra, 160).trim();
    if (/^[a-z]$/i.test(letra)) f.d.schrift.letra = letra.toUpperCase();
    else if (letra) {
      f.d.schrift.hab = [f.d.schrift.hab, "Letra anotada anteriormente: " + letra].filter(Boolean).join("\n").slice(0, 4000);
    }
  }
  function campo(b, c, f) {
    var path = "d." + b + "." + c.k, v = f.d[b][c.k];
    if (c.kind === "l") return '<label class="fx-f wide"><span>' + esc(c.label) + '</span><textarea class="fx-grow" data-b="' + path + '" data-t="s" rows="3" maxlength="' + c.max + '">\n' + esc(v) + "</textarea></label>";
    if (c.kind === "n") return inpN(path, v, c.label, 0, c.max);
    if (path === "d.arr.classif") return '<label class="fx-f"><span>Classificação pela origem</span><textarea class="fx-grow" rows="1" id="fxClasseArr" readonly>\n' + esc(v || "—") + '</textarea></label>';
    if (path === "d.hol.estagio" && arrancar(f)) {
      return sel(path, v, "Estágio de origem", v === "Hollow" ? c.opts : c.opts.slice(1));
    }
    if (c.kind === "s") return sel(path, v, c.label, c.opts);
    if (c.kind === "c") return '<label class="fx-chk"><input type="checkbox" data-b="' + path + '" data-t="c"' + (v ? " checked" : "") + "><span>" + esc(c.label) + "</span></label>";
    return inpT(path, v, c.label);
  }
  function campoVisivel(b, chave, f) {
    var d = f.d;
    if (b === "zan") return chave === "selada" || chave === "vinculo" || d.shikai.desbl === "Sim";
    if (b === "shikai") {
      if (chave === "desbl") return true;
      if (d.shikai.desbl !== "Sim") return false;
      var elemental = d.shikai.classe === "Elemental" || d.shikai.sec === "Elemental";
      if (chave === "elemento") return elemental;
      if (chave === "elementoEspecial") return elemental && d.shikai.elemento === "Elemento especial";
    }
    if (b === "bankai") return chave === "desbl" || (d.shikai.desbl === "Sim" && d.bankai.desbl === "Sim");
    if (b === "ress") return chave === "grau" || chave === "nome" || !!d.ress.grau ||
      (d.seg.desbl === "Sim" && (chave === "atrib1" || chave === "atrib2"));
    if (b === "seg" || b === "voll") return chave === "desbl" || d[b].desbl === "Sim";
    if (b === "schrift") return chave === "desp" || d.schrift.desp === "Sim";
    if (b === "qn" && chave === "especial") return d.qn.nat === "Ordinário";
    if (b === "ausw" && chave === "grau") return !!d.ausw.variante && d.ausw.variante !== "Original";
    if (b === "gin" && chave === "carga") return d.gin.medirCarga;
    if (b === "fbc") {
      if (chave === "twin") return d.fb.estagio === "Twin Soul";
      if (["amplificacao", "atrib1", "atrib2"].includes(chave)) {
        return d.fb.estagio === "Fullbring Completo" || d.fb.estagio === "Twin Soul";
      }
    }
    if (b === "shunk") return chave === "grau" || !!d.shunk.grau;
    if (b === "vaiz") {
      return chave === "hollowficado" || (d.vaiz.hollowficado &&
        (chave === "desbl" || chave === "mascara" || d.vaiz.desbl === "Sim"));
    }
    return true;
  }

  function blocoHtml(b, f, extra) {
    var B = BLOCOS[b], chk = B.f.every(function (c) { return c.kind === "c"; });
    var regra = window.SHRacial ? SHRacial.guia(Object.prototype.hasOwnProperty.call(REGRAS_BLOCO, b) ? REGRAS_BLOCO[b] : b) : "";
    var sorteio = b === "qn" ? ["d.qn.nat", "Sortear natureza · 1d100"] :
      b === "fb" ? ["d.fb.cat", "Sortear tipo · 1d6"] :
      b === "schrift" ? ["d.schrift.letra", "Sortear letra · 1d26"] : null;
    if (sorteio) {
      extra = (extra || "") + '<div class="fx-actions fx-noprint"><button type="button" class="go alt" data-sorteio-racial="' +
        sorteio[0] + '">' + sorteio[1] + '</button></div>';
    }
    return '<section class="fx-sec" data-bloco="' + b + '"><h4 class="st">' + esc(B.t) + '</h4><div class="' + (chk ? "fx-checks" : "fx-grid") + '">' + B.f.map(function (c) {
      var html = campo(b, c, f);
      return campoVisivel(b, c.k, f) ? html : html.replace("<label ", "<label hidden ");
    }).join("") + "</div>" +
      '<dl class="fx-resumo-racial" data-resumo-racial="' + b + '" hidden></dl>' + (extra || "") + regra + miniGal(b, f) + "</section>";
  }

  /* ---------- pressão espiritual ---------- */
  var PRESSAO = window.SH_DADOS && window.SH_DADOS.pressao;
  function pressaoHtml() {
    if (!PRESSAO) return "";
    var opt = PRESSAO.intensidades.map(function (i, k) { return '<option value="' + k + '"' + (k === 2 ? " selected" : "") + ">" + i[0] + " (+" + i[1] + ")</option>"; }).join("");
    function num(id, label, v) { return '<label class="fx-f"><span>' + label + '</span><input type="number" inputmode="numeric" id="' + id + '" min="1" max="450" value="' + v + '"></label>'; }
    function box(id, label) { return '<div class="fx-box"><span>' + label + '</span><b id="' + id + '">—</b></div>'; }
    return '<section class="fx-sec fx-press"><h4 class="st">Pressão espiritual</h4>' +
      '<p class="fx-hint">Calculada com o Espírito e a Vontade desta ficha (valores efetivos, com bônus). Os campos abaixo são só para simular e não são salvos.</p>' +
      '<div class="fx-pself">' + box("fxp-me", "Seu Mod. Espírito") + box("fxp-mv", "Seu Mod. Vontade") + box("fxp-bon", "Seu teste de resistência") + "</div>" +
      '<div class="fx-pgrid">' +
      '<div class="fx-pp"><h5>Quando você pressiona</h5><div class="fx-grid">' + num("fxp-a-esp", "Espírito do alvo", 10) + num("fxp-a-von", "Vontade do alvo", 10) + '<label class="fx-f"><span>Intensidade</span><select id="fxp-a-int">' + opt + '</select></label><label class="fx-f inline"><input type="checkbox" id="fxp-a-alma"> Alvo com Alma Soberana (129)</label><label class="fx-f"><span>Alvo com característica 084</span><select id="fxp-a-84"><option value="0">Sem 084</option><option value="1">Inicial / Treino I (+1)</option><option value="2">Treino II ou corporal (+2)</option></select></label></div>'  +
      '<div class="fx-pout">' + box("fxp-a-dif", "Diferença") + box("fxp-a-cd", "CD do alvo") + '<div class="fx-box wide"><span>Classificação</span><b class="txt" id="fxp-a-cls">—</b></div></div>' +
      '<p class="fx-pmsg" id="fxp-a-msg"></p><button type="button" class="go alt fx-noprint" id="fxp-a-roll" data-press-roll="a">Rolar resistência</button><p class="fx-pmsg" aria-live="polite" id="fxp-a-res"></p></div>' +
      '<div class="fx-pp"><h5>Quando você é pressionado</h5><div class="fx-grid">' + num("fxp-b-esp", "Espírito do emissor", 10) + '<label class="fx-f"><span>Intensidade</span><select id="fxp-b-int">' + opt + '</select></label><label class="fx-f inline"><input type="checkbox" id="fxp-b-183"> Emissor com Reiatsu intimidante (183)</label></div>'  +
      '<div class="fx-pout">' + box("fxp-b-dif", "Diferença") + box("fxp-b-cd", "Sua CD") + '<div class="fx-box wide"><span>Classificação</span><b class="txt" id="fxp-b-cls">—</b></div></div>' +
      '<p class="fx-pmsg" id="fxp-b-msg"></p><button type="button" class="go alt fx-noprint" id="fxp-b-roll" data-press-roll="b">Rolar resistência</button><p class="fx-pmsg" aria-live="polite" id="fxp-b-res"></p></div></div>' +
      '<p class="fx-hint">A diferença entre os modificadores de Espírito determina o grau. CD = 7 + grau + intensidade. Role 1d20 com metade da diferença entre o Mod. Vontade do alvo e o Mod. Espírito do emissor, descartando decimais e limitando o ajuste entre −2 e +4. Igualar a CD evita o efeito. Os efeitos de várias pressões não se somam.</p></section>';
  }
  function updPressao(rolar) {
    var f = cur(); if (!f || !$("fxp-me")) return;
    var esp = attrEfetivo(f, "esp"), von = attrEfetivo(f, "von");
    setT("fxp-me",sgn(mod(esp))); setT("fxp-mv",sgn(mod(von)));
    function val(id) { return clamp($(id).value,1,450); }
    function painel(lado,emissor,alvo,vontade) {
      var k = "fxp-" + lado + "-", n = +$(k+"int").value;
      var alma=lado==="b" ? temAn(f,129) : $("fxp-a-alma").checked;
      var tracos=f.raca==="Hollow" || (f.raca==="Shinigami" && f.d.vaiz.hollowficado) ? f.cat.tr : [];
      var defesa=tracos.find(function(it){return it.i===84;});
      var d84=lado==="a" ? +$("fxp-a-84").value : defesa ? Math.min(2,Math.max(1,SHHollow.progresso(f,defesa).bonus)) : 0;
      var a183=lado==="b" ? $("fxp-b-183").checked : tracos.some(function(it){return it.i===183;});
      var p = PRESSAO.simular(emissor,alvo,vontade,n,alma,d84,a183);
      if(p.ativa && d84) p.resumo+=" Resistência 084 (+"+d84+", até +4).";
      if(p.ativa && a183) p.resumo+=" Reiatsu intimidante (+1 na CD, até 17).";
      setT(k+"dif",sgn(p.diff)); setT(k+"cd",p.ativa ? String(p.cd) : "—");
      setT(k+"cls",p.nome); setT(k+"msg",p.resumo + (alma && p.ativa ? " Alma Soberana incluída (+2 até +4)." : ""));
      if (lado === "b") setT("fxp-bon",p.teste || "—");
      var btn = $(k+"roll"), chave = [emissor,alvo,vontade,n,alma,d84,a183].join("/");
      btn.disabled = !p.ativa;
      if (btn.dataset.cenario !== chave) setT(k+"res","");
      btn.dataset.cenario = chave;
      if (rolar === lado && p.ativa) setT(k+"res",PRESSAO.resolver(p,roll(20)));
    }
    painel("a",esp,val("fxp-a-esp"),val("fxp-a-von"));
    painel("b",val("fxp-b-esp"),esp,von);
  }

  function notasHtml(f) {
    return '<section class="fx-sec"><h4 class="st" id="fxNotasTitulo">Anotações</h4>' +
      '<div class="fx-notas"><span class="fx-notas-espelho" aria-hidden="true">' + esc(f.notas) + ' </span>' +
      '<textarea class="fx-grow" data-b="notas" data-t="s" aria-labelledby="fxNotasTitulo" rows="5" maxlength="' + LIMITE_NOTAS +
      '" placeholder="Condições, efeitos, relações e outras anotações…">\n' + esc(f.notas) + '</textarea></div></section>';
  }

  function listRows(f, k) {
    var rows = f.l[k], q = LISTAS[k][1];
    var comImagem = LISTAS_COM_IMAGEM.indexOf(k) !== -1;
    if (!rows.length) return '<p class="fx-empty">Nada aqui ainda.</p>';
    return rows.map(function (r, i) {
      var p = "l." + k + "." + i + ".";
      return '<div class="fx-row lst' + (q ? " q" : "") + (comImagem ? " fx-hab" : "") + '">' +
        '<label class="fx-f"><span>Nome</span><textarea class="fx-grow" rows="1" data-b="' + p + 'n" data-t="s" maxlength="120">\n' + esc(r.n) + '</textarea></label>' +
        (q ? '<label class="fx-f qtd"><span>Qtd.</span><input type="number" inputmode="numeric" data-b="' + p + 'q" data-t="n" data-min="0" data-max="1000000" min="0" value="' + r.q + '"></label>' : "") +
        '<label class="fx-f wide"><span>Detalhes</span><textarea class="fx-grow" rows="1" data-b="' + p + 'd" data-t="s" maxlength="500">\n' + esc(r.d) + '</textarea></label>' +
        '<button type="button" class="fx-x" data-del="' + k + ":" + i + '" aria-label="Remover item">×</button>' +
        (comImagem ? imagemHabilidade(r, p.slice(0, -1)) : "") + '</div>';
    }).join("");
  }
  function listaHtml(k, f, titulo) {
    var dica = DICAS_LISTAS[k] ? '<p class="fx-hint">' + DICAS_LISTAS[k] + '</p>' : "";
    return '<section class="fx-sec"><h4 class="st">' + esc(titulo || LISTAS[k][0]) + '</h4>' + dica + '<div id="fx-list-' + k + '">' + listRows(f, k) + '</div><button type="button" class="go alt fx-noprint" data-add="' + k + '">+ Adicionar</button></section>';
  }


  /* ---------- galeria de imagens ---------- */
  function imgBytes(f) {
    var total = f.imgs.reduce(function (n, m) { return n + m.src.length; }, 0);
    function somar(r) { if (r.img) total += r.img.length; }
    LISTAS_COM_IMAGEM.forEach(function (k) { f.l[k].forEach(somar); });
    CATCH.forEach(function (k) { f.cat[k].forEach(somar); });
    if (f.catArquivo) ["tr", "an"].forEach(function (k) { f.catArquivo[k].forEach(somar); });
    return total;
  }
  function kb(n) { return Math.round(n / 1024).toLocaleString("pt-BR") + " KB"; }
  function thumb(m) {
    return '<figure class="gal-i" data-img="' + m.id + '"><button type="button" class="gal-v" data-ver="' + m.id + '" aria-label="Ampliar imagem' + (m.leg ? ": " + esc(m.leg) : "") + '"><img src="' + m.src + '" alt="' + esc(m.leg || m.cat) + '" loading="lazy"></button>' +
      '<figcaption><span class="tag">' + esc(m.cat) + "</span>" + (m.leg ? "<b>" + esc(m.leg) + "</b>" : "") + "</figcaption></figure>";
  }
  function galeriaHtml(f) {
    var n = f.imgs.length;
    return '<section class="fx-sec" id="fxGal"><h4 class="st">Galeria <span class="badge b-def" id="galN">' + n + " de " + IMG_MAX + "</span></h4>" +
      '<div class="gal-bar fx-noprint"><label class="fx-f"><span>Categoria da nova imagem</span><select id="galCat">' + optHtml(IMG_CATS, "Aparência") + "</select></label>" +
      '<label class="go alt fx-file">+ Adicionar imagens<input type="file" accept="image/png,image/jpeg,image/webp" id="galFile" multiple hidden></label></div>' +
      '<div class="gal" id="galGrid">' + galGrade(f) + "</div>" +
      '<p class="fx-hint" id="galInfo">' + galInfo(f) + "</p></section>";
  }
  function galInfo(f) {
    return "As imagens da galeria ficam salvas na ficha e dividem o espaço com as imagens das habilidades (" + kb(imgBytes(f)) + " de " + kb(IMG_ORCAMENTO) + "). A categoria Capa vira o fundo do topo da ficha; as outras aparecem nas seções ligadas a elas (máscara, Zanpakutō, Fullbring…).";
  }
  function galGrade(f) {
    if (!f.imgs.length) return '<p class="fx-empty">Nenhuma imagem ainda. Adicione a máscara Hollow, a aparência de uma forma liberada, a Zanpakutō ou o que quiser dar vida à ficha.</p>';
    return f.imgs.map(function (m, i) {
      var p = "imgs." + i + ".";
      return '<figure class="gal-i" data-img="' + m.id + '"><button type="button" class="gal-v" data-ver="' + m.id + '" aria-label="Ampliar imagem"><img src="' + m.src + '" alt="' + esc(m.leg || m.cat) + '" loading="lazy"></button>' +
        '<div class="gal-f fx-noprint"><select data-b="' + p + 'cat" data-t="s" data-gal="1" aria-label="Categoria">' + optHtml(IMG_CATS, m.cat) + "</select>" +
        '<textarea class="fx-grow" rows="1" data-b="' + p + 'leg" data-t="s" maxlength="80" placeholder="Legenda" aria-label="Legenda">\n' + esc(m.leg) + '</textarea>' +
        '<button type="button" class="fx-x" data-imgdel="' + m.id + '" aria-label="Remover imagem">×</button><button type="button" class="go alt" data-editimg="' + m.id + '">Enquadrar</button></div>' +
        '<figcaption class="gal-p"><span class="tag">' + esc(m.cat) + "</span>" + (m.leg ? "<b>" + esc(m.leg) + "</b>" : "") + "</figcaption></figure>";
    }).join("");
  }
  function miniGal(b, f) {
    var cats = IMG_BLOCO[b], extra = "";
    if (b === "hol") {   /* arte do estágio evolutivo, quando não há imagem própria */
      var e = ["Hollow", "Gillian", "Adjucha", "Vasto Lorde"].indexOf(f.d.hol.estagio);
      if (e > -1) extra = '<img class="gal-ref" src="shinigamis-hollows/hollow' + (e + 1) + '.jpg" alt="" width="120" height="120" onerror="this.remove()">';
    }
    if (!cats) return "";
    var ms = f.imgs.filter(function (m) { return cats.indexOf(m.cat) > -1; });
    return '<div class="gal-mini">' + extra + '<div class="gal-mini-l">' + ms.map(thumb).join("") + "</div>" +
      '<label class="go alt fx-file fx-noprint" title="Salva na categoria ' + esc(cats[0]) + '">+ Imagem<input type="file" accept="image/png,image/jpeg,image/webp" data-galadd="' + esc(cats[0]) + '" hidden></label></div>';
  }
  function galRefresh(soMini) {
    var f = cur(); if (!f) return;
    if (!soMini) {
      var g = $("galGrid"); if (g) g.innerHTML = galGrade(f);
      setT("galN", f.imgs.length + " de " + IMG_MAX);
      var i = $("galInfo"); if (i) i.textContent = galInfo(f);
    }
    Array.prototype.forEach.call(root.querySelectorAll(".fx-sec[data-bloco]"), function (sec) {
      var b = sec.getAttribute("data-bloco"), old = sec.querySelector(".gal-mini");
      if (old && IMG_BLOCO[b]) { var tmp = document.createElement("div"); tmp.innerHTML = miniGal(b, f); old.replaceWith(tmp.firstChild); }
    });
    capa(f);
  }
  function capa(f) {
    var h = $("fxHero"); if (!h) return;
    var c = f.imgs.filter(function (m) { return m.cat === "Capa"; })[0];
    if (c) { h.setAttribute("data-capa", "1"); h.style.setProperty("--capa", "url(" + c.src + ")"); }
    else { h.removeAttribute("data-capa"); h.style.removeProperty("--capa"); }
  }
  function reduzirImg(file, cb, compacto, cat) {
    var hero = $("fxHero"), ratio = cat === "Capa" && hero && hero.clientHeight ? hero.clientWidth / hero.clientHeight : 0;
    window.enquadrar(file, compacto ? "Habilidade" : cat, ratio).then(cb, function (err) { msg(err.message); cb(null); });
  }
  async function editarGaleria(f,id) {
    var m = f && f.imgs.find(item => item.id === id);
    if (!m) return;
    reduzirImg(m.src, function(url) {
      if (!url || cur() !== f || !f.imgs.includes(m)) return;
      if (imgBytes(f) - m.src.length + url.length > IMG_ORCAMENTO) return msg("O recorte ultrapassa o espaço disponível na ficha.");
      m.src = url; touch(f); save(); galRefresh(); msg("Enquadramento atualizado.");
    }, false, m.cat);
  }
  function galAdd(files, cat) {
    var f = cur(); if (!f || !files || !files.length) return;
    var lista = Array.prototype.slice.call(files), feitas = 0, recusadas = 0;
    (function prox() {
      if (cur() !== f) return;
      var file = lista.shift();
      if (!file) { if (feitas) { touch(f); save(); galRefresh(); msg(feitas + (feitas === 1 ? " imagem adicionada." : " imagens adicionadas.") + (recusadas ? " " + recusadas + " não coube(ram)." : "")); } else if (recusadas) msg("Não coube: a ficha já está no limite de imagens."); return; }
      if (f.imgs.length >= IMG_MAX) { recusadas += 1 + lista.length; lista = []; return prox(); }
      reduzirImg(file, function (url) {
        if (cur() !== f) return;
        if (!url) return prox();
        if (imgBytes(f) + url.length > IMG_ORCAMENTO) { recusadas++; msg("Limite de tamanho da ficha atingido. Remova uma imagem para colocar outra."); return prox(); }
        f.imgs.push({ id: uid(), cat: cat, leg: "", src: url }); feitas++; prox();
      }, false, cat);
    })();
  }
  function ver(id) {
    var f = cur(), m = f && f.imgs.filter(function (x) { return x.id === id; })[0]; if (!m) return;
    ampliar(m);
  }
  function ampliar(m) {
    var o = document.createElement("div"); o.className = "fxs gal-lb"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Imagem ampliada");
    if (root.closest(".fxs")) o.setAttribute("data-tema", root.closest(".fxs").getAttribute("data-tema") || "");
    o.innerHTML = '<figure><img src="' + m.src + '" alt="' + esc(m.leg || m.cat) + '"><figcaption><span class="tag">' + esc(m.cat) + "</span>" + (m.leg ? " <b>" + esc(m.leg) + "</b>" : "") + '</figcaption></figure><button type="button" class="fx-x" aria-label="Fechar">×</button>';
    var anterior = document.activeElement;
    function fim() { o.remove(); document.removeEventListener("keydown", tk); if (anterior && anterior.isConnected) anterior.focus(); }
    function tk(e) { if (e.key === "Escape") fim(); }
    o.addEventListener("click", fim); document.addEventListener("keydown", tk);
    document.body.appendChild(o);
    o.querySelector("button").focus();
  }

  /* ---------- imagens das habilidades ---------- */
  function imagemHabilidade(r, p) {
    var acao = r.img ? "Trocar imagem" : "+ Adicionar imagem";
    return '<div class="fx-hab-media" data-hab-media="' + p + '">' +
      (r.img ? '<button type="button" class="fx-hab-preview" data-hab-ver="' + p + '" aria-label="Ampliar imagem da habilidade">' +
        '<img src="' + esc(r.img) + '" alt="" loading="lazy"></button>' : "") +
      '<div class="fx-hab-acoes fx-noprint"><label class="go alt fx-file fx-hab-file">' + acao +
      '<input type="file" accept="image/png,image/jpeg,image/webp" data-hab-file="' + p + '"></label>' +
      (r.img ? '<button type="button" class="go alt" data-edithab="' + p + '">Enquadrar</button><button type="button" class="go alt" data-hab-remover="' + p + '">Remover imagem</button>' : "") +
      '</div></div>';
  }
  function atualizarImagemHabilidade(f, r, p, url) {
    if (url) r.img = url;
    else delete r.img;
    touch(f); save();
    setT("galInfo", galInfo(f));
    var media = root.querySelector('[data-hab-media="' + p + '"]');
    if (media) media.outerHTML = imagemHabilidade(r, p);
  }
  var uploadsHabilidade = new WeakMap();
  function carregarImagemHabilidade(file, p) {
    var f = cur(), r = f && getPath(f, p);
    if (!file || !r) return;
    var upload = {};
    uploadsHabilidade.set(r, upload);
    reduzirImg(file, function (url) {
      if (cur() !== f || uploadsHabilidade.get(r) !== upload) return;
      uploadsHabilidade.delete(r);
      var partes = p.split("."), pos = f[partes[0]][partes[1]].indexOf(r);
      if (pos < 0) return;
      if (!url) return;
      if (imgBytes(f) - (r.img || "").length + url.length > IMG_ORCAMENTO) {
        msg("O espaço para imagens da ficha está cheio. Remova uma imagem ou escolha um arquivo menor."); return;
      }
      atualizarImagemHabilidade(f, r, partes[0] + "." + partes[1] + "." + pos, url);
      msg("Imagem da habilidade salva na ficha.");
    }, true);
  }

  /* ---------- editor ---------- */
  function attrCard(f, a) {
    var k = a[0], v = f.attrs[k];
    var ic = icoSt(k);
    return '<div class="fx-attr" id="fx-card-' + k + '" title="' + esc(a[2]) + '"' + (ic ? ' style="--ic:' + icoCor(k) + '"' : "") + '>' +
      '<div class="fx-attr-h"><span class="fx-attr-id">' + (ic ? '<span class="fx-ico">' + ic + '</span>' : "") + '<span class="fx-attr-n"><b>' + esc(a[1]) + '</b><small>' + esc(a[1].slice(0, 3)) + '</small></span></span><span class="fx-mod" id="fx-mod-' + k + '">+0</span></div>' +
      '<div class="fx-attr-g" aria-hidden="true"><i id="fx-g-' + k + '"></i></div>' +
      '<div class="fx-attr-in">' +
      '<div class="fx-st fx-st-b"><span class="fx-st-l">Base</span><div class="fx-st-c">' +
      '<button type="button" class="fx-step fx-noprint" data-step="attrs.' + k + '.b:-1" aria-label="Diminuir base de ' + esc(a[1]) + '">−</button>' +
      '<input type="number" inputmode="numeric" data-b="attrs.' + k + '.b" data-t="n" data-min="1" data-max="300" min="1" max="300" value="' + v.b + '" aria-label="Base de ' + esc(a[1]) + '">' +
      '<button type="button" class="fx-step fx-noprint" data-step="attrs.' + k + '.b:1" aria-label="Aumentar base de ' + esc(a[1]) + '">+</button></div></div>' +
      '<div class="fx-st fx-st-x ' + (v.x > 0 ? "pos" : v.x < 0 ? "neg" : "zero") + '" id="fx-x-' + k + '"><span class="fx-st-l">Ajuste manual</span><div class="fx-st-c">' +
      '<button type="button" class="fx-step fx-noprint" data-step="attrs.' + k + '.x:-1" aria-label="Diminuir ajuste manual de ' + esc(a[1]) + '">−</button>' +
      '<input type="number" inputmode="numeric" data-b="attrs.' + k + '.x" data-t="n" data-min="-450" data-max="450" min="-450" max="450" value="' + v.x + '" aria-label="Ajuste manual de ' + esc(a[1]) + '">' +
      '<button type="button" class="fx-step fx-noprint" data-step="attrs.' + k + '.x:1" aria-label="Aumentar ajuste manual de ' + esc(a[1]) + '">+</button></div></div>' +
      '<div class="fx-eff"><span>Total</span><b id="fx-eff-' + k + '">10</b></div></div>' +
      '<p class="fx-warn-attr" id="fx-warn-' + k + '" hidden></p></div>';
  }

  function linhasBuffs(f) {
    return f.buffs.map(function (buff, i) {
      var path = "buffs." + i + ".";
      return '<div class="fx-grid fx-subgrid">' +
        inpT(path + "origem", buff.origem, "Origem do bônus", { max: 80 }) +
        sel(path + "atributo", buff.atributo, "Atributo", OPCOES_ATRIBUTOS) +
        sel(path + "tipo", buff.tipo, "Unidade", TIPOS_BUFF) +
        inpN(path + "valor", buff.valor, "Bônus", 0, 450) +
        '<label class="fx-f inline"><input type="checkbox" data-b="' + path + 'ativo" data-t="c"' +
        (buff.ativo ? " checked" : "") + '> Ativo</label>' +
        '<button type="button" class="go alt" data-buff-del="' + i + '">Remover bônus</button></div>';
    }).join("");
  }

  function meter(f, r) {
    var k = r[0], isRei = k === "rei", isCon = k === "con", o = f.res[k];
    return '<div class="fx-meter ' + k + '"><div class="fx-meter-h"><b>' + (icoSt(k === "con" ? "cc" : k) ? '<span class="fx-ico">' + icoSt(k === "con" ? "cc" : k) + '</span>' : r[2] + " ") + r[1] + '</b><span id="fx-' + k + '-txt"></span></div><div class="fx-bar2"><i id="fx-' + k + '-bar"></i></div>' +
      '<div class="fx-meter-in">' + inpN("res." + k + ".a", o.a, isCon ? "Ocupada" : "Atual", 0, 1000000000, "fx-" + k + "-a") +
      (isRei
        ? '<label class="fx-f"><span>Máximo (vazio = automático)</span><input type="number" inputmode="numeric" data-b="res.rei.m" data-t="nopt" data-min="0" data-max="1000000000" min="0" id="fx-rei-m" value="' + (o.m === null ? "" : o.m) + '" placeholder="auto"></label>'
        : isCon ? '<div class="fx-box"><span>Máximo automático</span><b id="fx-con-max">—</b></div>' : inpN("res." + k + ".m", o.m, "Máximo", 0, 1000000000, "fx-" + k + "-m")) + "</div>" +
      '<div class="fx-quick fx-noprint"><button type="button" data-adj="' + k + ':-10">−10</button><button type="button" data-adj="' + k + ':-1">−1</button><button type="button" data-adj="' + k + ':1">+1</button><button type="button" data-adj="' + k + ':10">+10</button><button type="button" data-adj="' + k + ':full">Cheio</button></div></div>';
  }

  function profHtml(f, p) {
    return '<div class="fx-prof"><b>' + p[1] + "</b><small>" + p[2] + "</small>" +
      inpN("prof." + p[0], f.prof[p[0]], "XP de proficiência", 0, 10000000) +
      '<span class="fx-grau" id="fx-grau-' + p[0] + '"></span></div>';
  }

  function catalogoHtml(k, f, extra) {
    var legado = LEGADO[k];
    return (window.SHCat ? SHCat.secao(k, f, extra) : "") +
      (legado && f.l[legado].length ? listaHtml(legado, f, "Registros antigos · " + LISTAS[legado][0]) : "");
  }

  function evolCaracHtml(f) {
    if (!window.SHHollow || !window.SHCat) return "";
    var alcance = SHHollow.totalMarcos(f);
    var escolha = f.cat.tr.length;
    if (!alcance) return '<p class="fx-hint">O primeiro aprimoramento corporal fica disponível ao alcançar Gillian.</p>';
    if (!escolha) return '<p class="fx-hint">Registre as características para escolher as mudanças físicas da evolução.</p>';
    return '<div class="fx-grid fx-subgrid">' + SHHollow.marcos.slice(0, alcance).map(function (nome, i) {
      var e = f.evolCarac[i], path = "evolCarac." + i + ".";
      var selecao = '<option value="0">Escolha a característica</option>' + f.cat.tr.map(function (r) {
        var t = SHCat.achar("tr", r.i);
        return '<option value="' + r.i + '"' + (e.i === r.i ? " selected" : "") + '>' + esc(t ? t.nome : "#" + r.i) + '</option>';
      }).join("");
      return '<div class="fx-prof"><label class="fx-f"><span>Evolução para ' + esc(nome) + '</span>' +
        '<select data-b="' + path + 'i" data-t="n" data-min="0" data-max="250">' + selecao + "</select></label>" +
        inpT(path + "n", e.n, "Mudança física ou espiritual") + "</div>";
    }).join("") + "</div>";
  }
  function atualizarEvolCarac(f) {
    var painel = $("fxEvolCarac");
    if (painel) painel.innerHTML = evolCaracHtml(f);
  }
  function limparEscolhasCarac(f) {
    f.evolCarac.forEach(function (e) {
      if (e.i && !f.cat.tr.some(function (r) { return r.i === e.i; })) { e.i = 0; e.n = ""; }
    });
  }

  function kidoHtml(f) {
    return '<section class="fx-sec fx-kido"><h4 class="st">Kidō</h4>' +
      '<p class="fx-hint">Shinigamis, Hollows e Arrancars, Quincys e Fullbringers podem aprender Hadō, Bakudō e Kaidō. ' +
      'Para registrar uma técnica aprendida, o grau de proficiência em Kidō deve alcançar a complexidade dela.</p>' +
      profHtml(f, PROF_KIDO) +
      (window.SHRacial ? SHRacial.guia("kido") : "") +
      '<p class="fx-hint"><a class="fx-linkbtn" href="#kido">Consultar o Compêndio de Kidō</a></p></section>' +
      KIDO_CATS.map(function (k) { return catalogoHtml(k, f); }).join("");
  }

  var RACA_CAB = {
    Shinigami: ["死", "Zanpakutō, Shikai, Bankai e as artes de combate."],
    Hollow: ["虚", "Aspecto da Morte, características, evolução e consumo de almas."],
    Quincy: ["滅", "Linhagem, Reishi, Blut, Gintō e anomalias."],
    Fullbringer: ["完", "Âncora, Fullbring, Twin Soul e técnicas."]
  };
  function racaChips(f) {
    var d = f.d, c = [];
    if (f.raca === "Hollow") {
      c.push(["Estágio", (ROTULOS["d.hol.estagio"][d.hol.estagio] || d.hol.estagio)]);
      c.push(["Aspecto", d.hol.aspecto || "—"]);
      c.push(["Características", f.cat.tr.length + " de 3"]);
      if (arrancar(f)) c.push(["Classificação", d.arr.classif || "—"]);
    } else if (f.raca === "Quincy") {
      c.push(["Linhagem", d.qn.linh || "—"]); c.push(["Natureza", d.qn.nat || "—"]);
      if (d.qn.nat === "Ordinário") c.push(["Especialização", d.qn.especial || "—"]);
      c.push(["Blut", d.blut.modo && d.blut.modo !== "Nenhum" ? d.blut.modo : "—"]);
    } else if (f.raca === "Fullbringer") {
      c.push(["Tipo", d.fb.cat || "—"]); c.push(["Afinidade", d.fb.estagio || "—"]);
      c.push(["Domínio", d.fb.dominio || "—"]);
    } else {
      c.push(["Formação", d.shin.formacao || "—"]);
      c.push(["Shikai", d.shikai.desbl === "Sim" ? "Sim · " + (d.shikai.grau || "I") : "Não"]);
      c.push(["Bankai", d.bankai.desbl === "Sim" ? "Sim" : "Não"]);
    }
    return c;
  }
  function racaCabHtml(f) {
    var cab = RACA_CAB[f.raca] || RACA_CAB.Shinigami, link = RACA_LINK[f.raca];
    return '<header class="fx-racahead" id="fxRacaHead" data-r="' + esc(f.raca) + '"><span class="fx-rh-kanji" aria-hidden="true">' + cab[0] + "</span>" +
      '<div class="fx-rh-t"><span class="fx-eyebrow">Complemento racial</span><h3>' + esc(f.raca) + (arrancar(f) ? " · Arrancar" : "") + "</h3><p>" + esc(cab[1]) + "</p></div>" +
      '<a class="fx-linkbtn fx-noprint" href="' + link[0] + '">Compêndio: ' + esc(link[1]) + "</a>" +
      '<ul class="fx-rh-chips" id="fxRhChips"></ul><nav class="fx-rh-nav fx-noprint" id="fxRhNav" aria-label="Seções raciais"></nav></header>';
  }

  function racaHtml(f) {
    var h = "";
    secs(f).forEach(function (s) {
      if (s === "P") {
        h += '<section class="fx-sec"><h4 class="st">Zankensōki · Artes Shinigami</h4><div class="fx-profs">' +
          ARTES_SHINIGAMI.map(function (p) { return profHtml(f, p); }).join("") +
          '</div><dl class="fx-resumo-racial" data-resumo-racial="artes" hidden></dl>' +
          '<p class="fx-hint">A quarta arte fica na seção Kidō desta ficha.</p>' +
          (window.SHRacial ? SHRacial.guia("artes", "Proficiência e ganhos de XP") : "") + '</section>';
      } else if (s === "shin" && window.SHRacial) {
        h += blocoHtml(s, f, '<div class="fx-grid fx-subgrid fx-noprint"><label class="fx-f"><span>Preencher divisão do Gotei 13</span>' +
          '<select id="fxShinDivisoes"><option value="">Escolher divisão…</option>' + SHRacial.divisoes().map(function (r) {
            return '<option value="' + esc(r[0]) + '">' + esc(r[0] + " · " + r[1]) + '</option>';
          }).join("") + '</select></label></div>' + SHRacial.guia("academia", "Formação na Academia Shin’ō"));
      } else if (s === "zan" && window.SHRacial) {
        h += blocoHtml(s, f, SHRacial.guia("espiritoZan", "Sorteios do espírito da Zanpakutō"));
      } else if (s.indexOf("C:") === 0) {
        var ck = s.slice(2);
        var extra = ck === "holTec" && window.SHRacial ? SHRacial.guia("holHab") : "";
        if (ck === "tr" && f.raca === "Hollow") extra = '<h5>Aprimoramentos corporais</h5><div id="fxEvolCarac">' + evolCaracHtml(f) + '</div>' +
          (window.SHRacial ? SHRacial.guia("holCarac") : "");
        h += catalogoHtml(ck, f, extra);
      } else if (s.indexOf("R:") === 0) {
        var regra = s.slice(2);
        if (window.SHRacial) h += '<section class="fx-sec"><h4 class="st">' + esc(TITULOS_GUIAS[regra]) + '</h4>' + SHRacial.guia(regra) + '</section>';
      } else if (s === "carac") {
        if (f.d.carac.c1 || f.d.carac.c2) h += blocoHtml("carac", f, '<p class="fx-hint">Campos antigos de texto livre. Use a seção do catálogo acima e apague estes quando migrar.</p>');
      } else if (s.indexOf("L:") === 0) h += listaHtml(s.slice(2), f);
      else if (s === "hol") {
        h += blocoHtml("hol", f, '<div class="fx-grid fx-subgrid">' + inpN("xpHollow", f.xpHollow, "XP Hollow", 0, 1000000000) + '</div>' +
          '<div class="fx-actions fx-noprint"><button type="button" class="go alt" data-act="aspecto" id="fxAspDado">Sortear Aspecto · 1d10</button></div>' +
          '<div id="fxAsp" class="fx-asp" aria-live="polite"></div><p class="fx-hint">O Aspecto é permanente, inclusive após virar Arrancar. O XP Hollow é separado do XP Espiritual.</p>');
      }
      else if (s === "vaiz") h += blocoHtml("vaiz", f, window.SHCat ?
        '<div data-fx-carac-vaiz' + (f.d.vaiz.hollowficado ? "" : " hidden") + '>' + SHCat.secao("tr", f, "", true) + '</div>' : "");
      else h += blocoHtml(s, f, s === "fbc" && window.SHRacial ? SHRacial.guia("fbIndividual", "Regras do Fullbring individual") :
        s === "arr" ? '<p class="fx-hint fx-arr-dica" id="fxArrDica"></p>' :
        s === "ausw" ? '<p class="fx-hint" id="fxAuswDica" hidden>O Auswählen original é exclusivo de Yhwach ou de autoridade equivalente e não tem graus convencionais; o uso é narrativo, definido pelo mestre.</p>' : "");
    });
    var link = RACA_LINK[f.raca];
    return h + '<p class="fx-hint fx-hint-link"><a class="fx-linkbtn" href="' + link[0] + '">Abrir a página ' + esc(link[1]) + "</a><span>para consultar regras e catálogos.</span></p>" +
      (arrancar(f) ? '<p class="fx-hint">A Ressurreição é obtida automaticamente ao se tornar Arrancar.</p>' : "");
  }

  function renderEditor() {
    var box = $("fxEditor"), f = cur();
    if (!f) { box.innerHTML = ""; return; }
    setTema(TEMA[f.raca] || "shinigami");
    var I = BLOCOS.ident.f;
    var sy = window.pageYOffset;
    box.innerHTML =
      '<div class="fx-hud fx-noprint" id="fxHud" aria-hidden="true"><b id="fxHudN"></b><span class="hp"><i id="fxHudHp"></i><u id="fxHudHpT"></u></span><span class="rei"><i id="fxHudRe"></i><u id="fxHudReT"></u></span></div>' +
      '<header class="fx-hero" id="fxHero"><div class="fx-hero-av" id="fxHeroAv"></div>' +
      '<div class="fx-hero-t"><span class="fx-eyebrow" id="fxHeroRaca"></span><h2 id="fxHeroNome"></h2><p id="fxHeroSub"></p>' +
      '<div class="fx-xpline" aria-hidden="true"><i id="fxHeroXp"></i></div></div>' +
      '<div class="fx-hero-lv" id="fxHeroRing"><b id="fxHeroLv">1</b><span>Nível</span></div>' +
      '<div class="fx-hero-m">' +
      '<div class="fx-hm hp"><div class="fx-hm-h"><b>' + (icoSt("hp") ? '<span class="fx-ico">' + icoSt("hp") + '</span>' : "") + 'HP</b><span id="fxHhTxt"></span></div><div class="fx-bar2"><i id="fxHhBar"></i></div>' +
      '</div>' +
      '<div class="fx-hm rei"><div class="fx-hm-h"><b>' + (icoSt("rei") ? '<span class="fx-ico">' + icoSt("rei") + '</span>' : "") + 'Reiatsu</b><span id="fxHrTxt"></span></div><div class="fx-bar2"><i id="fxHrBar"></i></div>' +
      '</div>' +
      '</div></header>' +
      '<div class="fx-bar fx-noprint">' +
      '<button type="button" class="go" data-act="discord">Texto para o Discord</button>' +
      '<button type="button" class="go alt" data-act="dup">Duplicar</button>' +
      '<button type="button" class="go alt" data-act="export">Exportar (JSON)</button>' +
      '<button type="button" class="go alt" data-act="print">Imprimir</button>' +
      '<button type="button" class="go alt fx-danger" data-act="del">Excluir</button>' +
      '<button type="button" class="go alt fx-fold-all" data-act="fold">Recolher seções</button></div>' +
      '<div class="fx-txtbox fx-noprint" id="fxTxtBox" hidden></div>' +

      '<section class="fx-sec"><h4 class="st">Identidade</h4><div class="fx-ident">' +
      '<div class="fx-portrait"><div class="fx-pic" id="fxPic">' + (f.retrato ? '<img src="' + esc(f.retrato) + '" alt="Retrato de ' + esc(f.nome) + '">' : "<span>Sem retrato</span>") + "</div>" +
      '<div class="fx-pbtn fx-noprint"><label class="go alt fx-file">Escolher<input type="file" accept="image/png,image/jpeg,image/webp" id="fxPhoto" hidden></label>' +
      '<button type="button" class="go alt" id="editPhoto"' + (f.retrato ? "" : " hidden") + '>Enquadrar</button><button type="button" class="go alt" data-act="nophoto"' + (f.retrato ? "" : " hidden") + ' id="fxNoPhoto">Remover</button></div></div>' +
      '<div class="fx-grid">' + inpT("nome", f.nome, "Nome", { max: 80 }) + inpT("d.ident.idade", f.d.ident.idade, "Idade") + inpT("d.ident.altura", f.d.ident.altura, "Altura") +
      sel("raca", f.raca, "Raça", RACAS) + I.slice(2).filter(function (c) { return c.k !== "variacao" || f.d.ident.variacao; }).map(function (c) { return campo("ident", c, f); }).join("") + "</div></div>" +
      (window.SHRacial ? SHRacial.guia("criacao", "Criação no nível 1") : "") + "</section>" +

      galeriaHtml(f) +

      '<div class="fx-flags" id="fxFlags" hidden></div>' +

      '<section class="fx-sec"><h4 class="st">Progressão</h4>' +
      '<div class="fx-grid fx-xprow">' + inpN("nivel", f.nivel, "Nível Espiritual (1 a 100)", 1, 100, "fxNivel") + inpN("xp", f.xp, "XP Espiritual", 0, 1000000000) +
      '<div class="fx-box"><span>XP para o próximo nível</span><b id="fxNeed">—</b></div>' +
      '<div class="fx-box"><span>Pontos de Atributo</span><b id="fxPts">—</b><small id="fxPtsSub"></small></div>' +
      '<div class="fx-box"><span>Limite Permanente</span><b id="fxCap">—</b></div></div>' +
      '<div class="fx-bar2" aria-hidden="true"><i id="fxXpBar"></i></div>' +
      '<div class="fx-actions fx-noprint"><button type="button" class="go alt" id="fxLvUp" data-act="lvup">Subir de nível</button>' +
      '<label class="fx-f inline"><span>Soma inicial dos atributos</span><input type="number" inputmode="numeric" data-b="ptsIni" data-t="n" data-min="0" data-max="100000" min="0" value="' + f.ptsIni + '"></label></div>' +
      '<p class="fx-hint">XP do nível = 100 + (nível × 50). Cada avanço dá 3 pontos de atributo. Limite permanente = 10 + 3 × (nível − 1), até 300; teto temporário: 450.</p>' +
      '<p class="fx-hint">Subir de nível gasta XP. A edição manual mantém o XP registrado e concede HP pelos níveis novos. Se você baixar o nível para corrigir o registro, a ficha mantém o HP já aplicado.</p></section>' +

      '<section class="fx-sec"><h4 class="st">Recursos</h4><div class="fx-res">' + RECURSOS.map(function (r) { return meter(f, r); }).join("") + "</div>" +
      '<div class="fx-grid" style="margin-top:12px">' + inpN("dinheiro", f.dinheiro, "💴 Dinheiro", 0, 1000000000000) + '<div class="fx-box"><span>CCS máxima</span><b id="fxCcs">—</b><small>derivada do Controle permanente</small></div></div>' +
      '<div class="fx-grid fx-subgrid"><label class="fx-f"><span>Reiatsu máxima antes da liberação</span>' +
      '<input id="fxReiBaseForma" type="number" inputmode="numeric" data-b="reiBaseForma" data-t="nopt" data-min="0" data-max="1000000000" min="0" max="1000000000" value="' +
      (f.reiBaseForma === null ? "" : f.reiBaseForma) + '"></label></div>' +
      '<p class="fx-hint">O custo das formas usa a reserva sem a amplificação. Informe a reserva anterior se ela já incluía algum efeito. Com o campo vazio, a ficha usa o máximo manual ou calcula a base pelo Espírito permanente.</p>' +
      '<p class="fx-hint">Reiatsu máxima automática = 50 + (Espírito × 5) + (Nível × 5). HP inicial = 2d10; cada novo nível concede +5 HP fixos, sem somar Resistência. CC e CCS são calculadas pelo Controle permanente; registre no campo de CC apenas o espaço atualmente ocupado.</p>' +
      (f.hpRegra !== 2 ? '<div class="note fx-noprint"><b>Ficha criada antes do balanceamento de HP.</b> Os valores salvos foram preservados. Adeque o máximo à nova regra com a aprovação do mestre, mantendo os bônus específicos que se aplicarem.<div class="fx-actions"><button type="button" class="go alt" data-act="hp-rebalance">Adequar HP à nova regra</button></div></div>' : '') + '</section>' +

      '<section class="fx-sec"><h4 class="st">Atributos <span class="badge b-def">Definido</span></h4>' +
      '<div class="fx-attrs">' + ATTRS.map(function (a) { return attrCard(f, a); }).join("") + "</div>" +
      '<details class="fx-subgrid fx-noprint"><summary>Simular transformações</summary><div id="simFicha" class="formas-previa"></div></details>' +
      '<details class="fx-subgrid"' + (f.buffs.length ? " open" : "") + '><summary>Bônus de atributo por origem</summary>' +
      '<p class="fx-hint">A ficha aplica o maior bônus ativo por origem e soma os de origens diferentes. Em Origem, use o nome e o grau, como Bankai V. Selecione “% da base” e digite o bônus. Sem grau, a ficha usa o limite máximo da forma reconhecida. Shikai e Shunkō entram apenas na prévia de testes. Bankai e máscara usam até dois atributos cada. As escolhas da ficha têm prioridade e os espaços livres seguem a ordem dos bônus ativos. Desative a forma anterior ao trocar. Os bônus de Shikai e Shunkō valem nos testes ligados à forma e podem ser consultados nos cartões das liberações.</p>' +
      '<div id="fxBuffs">' + linhasBuffs(f) + '</div>' +
      '<div class="fx-actions fx-noprint"><button type="button" class="go alt" data-act="buff-add">Adicionar bônus</button></div></details>' +
      '<div class="fx-actions fx-noprint"><button type="button" class="go alt" data-act="origin">Rolar novamente os valores iniciais</button></div>' +
      '<p class="fx-hint">Cada atributo inicial usa 2d4 + 2. Até 7, o modificador é −2. Para 8 e 9, é −1. A partir de 10, use (atributo − 10) ÷ 5 e arredonde para baixo. Bônus temporários podem elevar o valor efetivo até 450.</p></section>' +

      blocoHtml("combate", f,
        '<div class="fx-actions fx-noprint"><button type="button" class="go alt" data-act="iniciativa">Rolar iniciativa</button>' +
        '<output id="fxIniciativa" aria-live="polite">1d20 + Mod. Velocidade</output></div>') + pressaoHtml() + notasHtml(f) +


      listaHtml("prof", f, "Outras proficiências") + listaHtml("hab", f) + listaHtml("autorais", f) + kidoHtml(f) +
      listaHtml("equip", f) + listaHtml("inv", f) +
      racaCabHtml(f) + racaHtml(f) + blocoHtml("historia", f);
    SHFormas.montar($("simFicha"), function(i){ return f.attrs[ATTRS[i][0]].b; });
    /* etiqueta cada seção pelo título, para o CSS do PC poder dispor algumas lado a lado */
    Array.prototype.forEach.call(box.querySelectorAll(".fx-sec"), function (sec) {
      var h = sec.querySelector("h4"); if (!h) return;
      var key = slug((h.childNodes[0] || h).textContent || ""); sec.setAttribute("data-s", key);
      var fechada = Object.prototype.hasOwnProperty.call(fechadas, key) ? fechadas[key] : (key === "pressao-espiritual" || (key === "galeria" && !f.imgs.length));
      sec.classList.toggle("fechada", !!fechada);
    });
    var cabR = $("fxRacaHead");
    if (cabR) {
      var navR = $("fxRhNav"), irmaos = [], el = cabR.nextElementSibling;
      while (el && el.getAttribute("data-bloco") !== "historia") { if (el.classList.contains("fx-sec")) { el.classList.add("fx-racesec"); irmaos.push(el); } el = el.nextElementSibling; }
      navR.innerHTML = irmaos.map(function (sec) {
        var h = sec.querySelector(".st"), t = h ? (h.childNodes[0] || h).textContent.trim() : "";
        return '<button type="button" data-rgo="' + esc(sec.getAttribute("data-s") || "") + '">' + esc(t) + "</button>";
      }).join("");
      navR.onclick = function (ev) {
        var b = ev.target.closest("[data-rgo]"); if (!b) return;
        var alvo = box.querySelector('.fx-sec[data-s="' + b.getAttribute("data-rgo") + '"]'); if (!alvo) return;
        dobrar(alvo, false);
        rotuloDobrar();
        alvo.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    }
    atualizarTitulos();
    if (!root.closest(".spirit-editor")) buildNav(box);
    if (window.SH_ICO && SH_ICO.decorar) { try { SH_ICO.decorar(box); } catch (e) { /* os ícones são só enfeite */ } }
    rotuloDobrar();
    derive();
    capa(f);
    window.scrollTo(0, sy);
    atualizarHud();
    root.dispatchEvent(new Event("spirit:render"));
  }

  var spy = null;
  var TEMA = { Shinigami: "shinigami", Hollow: "hollow", Quincy: "quincy", Fullbringer: "fullbringer" };
  function setTema(t) { var p = root.closest(".fxs") || document.body; if (t) p.setAttribute("data-tema", t); else p.removeAttribute("data-tema"); }
  /* Estado visual da ficha enquanto a página estiver aberta. */
  var fechadas = {};
  function atualizarTitulos() {
    root.querySelectorAll(".fx-sec[data-s] > .st").forEach(function (h) {
      h.setAttribute("role", "button");
      h.setAttribute("tabindex", "0");
      h.setAttribute("aria-expanded", h.parentNode.classList.contains("fechada") ? "false" : "true");
      var seta = document.createElement("span");
      seta.className = "fx-fold-chevron";
      seta.setAttribute("aria-hidden", "true");
      h.appendChild(seta);
    });
  }
  function dobrar(sec, fechar) {
    var key = sec.getAttribute("data-s"), h = sec.querySelector(".st"); if (!key) return;
    fechadas[key] = fechar; sec.classList.toggle("fechada", fechar);
    if (h) h.setAttribute("aria-expanded", fechar ? "false" : "true");
  }
  function rotuloDobrar() {
    var bt = root.querySelector('[data-act="fold"]'); if (!bt) return;
    bt.textContent = root.querySelector(".fx-sec:not(.fechada)[data-s]") ? "Recolher seções" : "Abrir seções";
  }
  root.addEventListener("click", function (e) {
    var h = e.target.closest && e.target.closest(".fx-sec[data-s] > .st[role=button]");
    if (h && root.contains(h)) { var sc = h.parentNode; dobrar(sc, !sc.classList.contains("fechada")); rotuloDobrar(); return; }
    var bt = e.target.closest && e.target.closest('[data-act="fold"]');
    if (bt && root.contains(bt)) {
      var secs = root.querySelectorAll(".fx-sec[data-s]"), algumaAberta = !!root.querySelector(".fx-sec:not(.fechada)[data-s]");
      Array.prototype.forEach.call(secs, function (sc) { dobrar(sc, algumaAberta); });
      rotuloDobrar();
    }
  });
  root.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".fx-sec > .st[role=button]")) { e.preventDefault(); e.target.click(); }
  });
  function buildNav(box) {
    var nav = document.createElement("nav");
    nav.className = "fx-nav fx-noprint"; nav.setAttribute("aria-label", "Seções da ficha");
    var tg = document.createElement("button");
    tg.type = "button"; tg.className = "fx-nav-t"; tg.setAttribute("aria-expanded", "false");
    tg.setAttribute("aria-label", "Mostrar ou ocultar os nomes das seções"); tg.innerHTML = "<span>Seções</span><i aria-hidden=\"true\"></i>";
    tg.onclick = function () { var o = nav.classList.toggle("open"); tg.setAttribute("aria-expanded", o ? "true" : "false"); };
    nav.appendChild(tg);
    Array.prototype.forEach.call(box.querySelectorAll(".fx-sec > .st"), function (t) {
      var a = document.createElement("a"), tx = (t.firstChild && t.firstChild.textContent || t.textContent).trim();
      a.href = "#"; a.title = tx;
      a.innerHTML = '<span class="l"></span><i class="d" aria-hidden="true"></i>';
      a.firstChild.textContent = tx;
      a.onclick = function (e) {
        e.preventDefault(); if (t.parentNode.classList.contains("fechada")) { dobrar(t.parentNode, false); rotuloDobrar(); }
        t.parentNode.scrollIntoView({ behavior: "smooth", block: "start" });
        if (window.matchMedia && window.matchMedia("(hover:none)").matches) { nav.classList.remove("open"); tg.setAttribute("aria-expanded", "false"); }
      };
      nav.appendChild(a);
    });
    var bar = box.querySelector(".fx-bar"); box.insertBefore(nav, bar.nextSibling);
    if (spy) spy.disconnect();
    if (window.IntersectionObserver) {
      var links = nav.querySelectorAll("a"), secs = box.querySelectorAll(".fx-sec");
      spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var i = Array.prototype.indexOf.call(secs, e.target); if (i < 0) return;
          Array.prototype.forEach.call(links, function (l, j) { l.classList.toggle("on", j === i); });
          if (links[i] && nav.scrollHeight > nav.clientHeight) nav.scrollTo({ top: links[i].offsetTop - nav.clientHeight / 2, behavior: "smooth" });
        });
      }, { rootMargin: "-130px 0px -65% 0px" });
      Array.prototype.forEach.call(secs, function (x) { spy.observe(x); });
    }
  }
  function heroAv(f) {
    var e = $("fxHeroAv"); if (!e) return;
    var k = f.retrato ? "i" + f.retrato.length : "n" + (f.nome || "?").charAt(0);
    if (e.getAttribute("data-k") === k && (!f.retrato || e.firstChild?.src === f.retrato)) return; e.setAttribute("data-k", k);
    e.innerHTML = f.retrato ? '<img src="' + esc(f.retrato) + '" alt="">' : "<b>" + esc((f.nome || "?").trim().charAt(0).toUpperCase() || "?") + "</b>";
  }

  /* ---------- cálculos ---------- */
  function setT(id, t) { var e = $(id); if (e && e.textContent !== t) e.textContent = t; }
  function pct(a, m) { return m > 0 ? Math.max(0, Math.min(100, a / m * 100)) : 0; }
  function origemBuff(texto) {
    var nome = texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ");
    if (/^(bankai|shikai)( |$)/.test(nome)) return "zanpakuto";
    if (SHFormas.identificar(nome) === "mascara") return "hollowficacao";
    if (/^(letzt stil|vollstandig)( |$)/.test(nome)) return "liberacao quincy";
    if (/^(ressurreicao|segunda etapa)( |$)/.test(nome)) return "ressurreicao";
    if (/^(fullbring completo|twin soul)( |$)/.test(nome)) return "fullbring";
    return nome;
  }

  function idForma(buff) {
    var nome=buff.origem.normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase().replace(/\s+/g," ");
    return SHFormas.identificar(nome);
  }
  function atributosLiberados(f,forma) {
    var dados=forma==="bankai"?f.d.shikai:f.d.vaiz;
    var nomes=[dados.atrib1,dados.atrib2].filter(Boolean);
    f.buffs.forEach(function(b){
      if(b.ativo && b.valor>0 && b.atributo && idForma(b)===forma) nomes.push(b.atributo);
    });
    return Array.from(new Set(nomes)).slice(0,2);
  }
  function attrAntesDoTeto(f, k, ignorarOrigem, avisos) {
    var atributo = f.attrs[k], maiores = new Map();
    (f.buffs || []).forEach(function (buff) {
      if (!buff.ativo || buff.atributo !== ATTR_NAME[k]) return;
      var origem = origemBuff(buff.origem);
      if (!origem || origem === ignorarOrigem) return;
      var forma = idForma(buff), valor = buff.valor;
      if (forma==="bankai" || forma==="mascara") {
        if(!atributosLiberados(f,forma).includes(buff.atributo)){
          if(avisos) avisos.push("Fora dos dois atributos da forma. Confira as escolhas e os bônus ativos.");
          return;
        }
        var tetoForma=SHFormas.taxa(forma,buff.atributo,buff.origem);
        if(forma==="bankai" && f.d.bankai.desbl==="Sim"){
          tetoForma=Math.min(tetoForma,SHFormas.taxa(forma,buff.atributo,f.d.bankai.grau));
        }
        if(forma==="mascara" && f.d.vaiz.desbl==="Sim"){
          tetoForma=Math.min(tetoForma,SHFormas.taxa(forma,buff.atributo,f.d.vaiz.grau));
        }
        if(forma==="mascara" && f.buffs.some(function(b){return b.ativo && b.atributo && b.valor>0 && idForma(b)==="bankai";}) && tetoForma<16){
          if(avisos) avisos.push("A máscara exige domínio IV para combinar com a Bankai.");
          return;
        }
        var maximo= buff.tipo==="% da base" ? tetoForma : Math.floor(atributo.b*tetoForma/100);
        if(valor>maximo && avisos) avisos.push(buff.origem+" limitada a "+tetoForma+"% da base.");
        valor=Math.min(valor,maximo);
      }
      if (forma === "shikai" || forma === "shunko") {
        if (avisos) avisos.push("Bônus contextual. Use o simulador para o teste específico.");
        return;
      }
      if (forma === "voll" && f.buffs.some(function(b){return b.ativo && b.atributo && b.valor > 0 && idForma(b)==="letzt";})) {
        if (avisos) avisos.push("Vollständig suspenso durante o Letzt Stil.");
        return;
      }
      if (forma && buff.tipo === "% da base") {
        var teto = SHFormas.taxa(forma,buff.atributo,buff.origem);
        if (valor > teto && avisos) avisos.push(buff.origem + " limitado a " + teto + "% neste atributo.");
        valor = Math.min(valor,teto);
      }
      var pontos = buff.tipo === "% da base" ? Math.floor(atributo.b * valor / 100) : valor;
      maiores.set(origem, Math.max(maiores.get(origem) || 0, pontos));
    });
    var total = atributo.b + atributo.x;
    maiores.forEach(function (pontos) { total += pontos; });
    return total;
  }
  function attrEfetivo(f, k) { return Math.min(450, attrAntesDoTeto(f, k)); }
  function temAn(f,id) {
    return f.raca==="Quincy" && f.d.qn.nat==="Anômalo" && f.cat.an.some(function(it){return it.i===id;});
  }
  function reservasAn(f) {
    var rei=0,hp=0;
    [[5,10],[44,15],[133,25],[146,25],[150,25]].forEach(function(x){if(temAn(f,x[0])) rei+=x[1];});
    [[1,5],[76,15],[106,15],[131,20]].forEach(function(x){if(temAn(f,x[0])) hp+=x[1];});
    return {rei:Math.min(30,rei),hp:Math.min(20,hp)};
  }
  function reiPorEspirito(f, esp) {
    var base = Math.max(0,50 + esp*5 + f.nivel*5);
    return base + Math.floor(base*reservasAn(f).rei/100);
  }
  function autoRei(f) { return reiPorEspirito(f, attrEfetivo(f, "esp")); }
  function reiDaForma(f) {
    if (f.reiBaseForma !== null) return f.reiBaseForma;
    return f.res.rei.m === null ? reiPorEspirito(f, f.attrs.esp.b) : f.res.rei.m;
  }
  function ccMax(control) { return control >= 300 ? 8 : control >= 250 ? 7 : control >= 200 ? 6 : control >= 160 ? 5 : control >= 120 ? 4 : control >= 80 ? 3 : control >= 40 ? 2 : 1; }
  function ccsMax(control) { return control >= 300 ? 7 : control >= 250 ? 6 : control >= 200 ? 5 : control >= 150 ? 4 : control >= 100 ? 3 : control >= 50 ? 2 : 1; }
  function especialQuincy(f, nome) {
    return f.raca === "Quincy" && f.d.qn.nat === "Ordinário" && f.d.qn.especial === nome;
  }
  function ccsFicha(f, catalogo) {
    return ccsMax(f.attrs.con.b) + (catalogo === "gi" && especialQuincy(f, "Gintō") ? 1 : 0);
  }
  function resMax(f, k) {
    if (k === "rei") return f.res.rei.m !== null ? f.res.rei.m : autoRei(f);
    if (k === "con") return ccMax(f.attrs.con.b) + (temAn(f,48) ? 1 : 0) + (especialQuincy(f, "Controle espiritual") ? 1 : 0);
    return f.res[k].m;
  }
  function grauDe(xp) { var g = 0; PROF_GRAUS.forEach(function (t, i) { if (xp >= t[0]) g = i; }); return g; }

  function contextoRacial(f) {
    var anteriorMascara = f.reiBaseForma;
    if (anteriorMascara === null) {
      anteriorMascara = f.res.rei.m === null
        ? reiPorEspirito(f, Math.min(450, attrAntesDoTeto(f, "esp", "hollowficacao")))
        : f.res.rei.m;
    }
    return { mod: mod, reiMax: reiDaForma(f), reiAntesMascara: anteriorMascara, grau: grauDe,
      attrEfetivo: attrEfetivo, ccs: ccsFicha(f), cc: resMax(f, "con"),
      ccsGinto: ccsFicha(f, "gi"), especialQuincy: especialQuincy };
  }

  var ultimoEff = {};
  function derive() {
    var f = cur(); if (!f || !$("fxEditor").firstChild) return;
    updPressao();
    var painelAn=$("fxAnLimites");
    if(painelAn){
      var limites=reservasAn(f), ativo=f.raca==="Quincy" && f.d.qn.nat==="Anômalo" && f.cat.an.length;
      painelAn.hidden=!ativo;
      if(ativo) painelAn.textContent=[
        ativo===3?"Três anomalias. Apenas uma manifestação ativa por vez.":"",
        "Limites combinados de +6 por teste e +40% no dano de um ataque.",
        limites.rei?"Reiatsu máxima +"+limites.rei+"%"+(f.res.rei.m===null?" já incluída no máximo automático.":" com máximo manual. Confira se o bônus já está incluído."):"",
        limites.hp?"PV máximos +"+limites.hp+"%. Aplique uma vez sobre a base sem anomalias no campo manual de PV.":"",
        temAn(f,48)?"+1 CC já incluída.":"",
        temAn(f,129)?"Alma Soberana incluída na resistência à pressão.":""
      ].filter(Boolean).join(" ");
    }
    if ($("simFicha")) $("simFicha").atualizar();
    var cap = attrCap(f.nivel), soma = 0, flags = [];
    ATTRS.forEach(function (a) {
      var k = a[0], b = f.attrs[k].b, w = [], total = attrAntesDoTeto(f, k, null, w), eff = Math.min(450, total);
      soma += b;
      var antes = ultimoEff[k]; ultimoEff[k] = eff;
      setT("fx-eff-" + k, fmt(eff)); setT("fx-mod-" + k, sgn(mod(eff)));
      var cardEl = $("fx-card-" + k);
      if (cardEl) {
        cardEl.setAttribute("data-tier", eff >= 300 ? "4" : eff >= 200 ? "3" : eff >= 100 ? "2" : eff >= 40 ? "1" : "0");
        if (antes !== undefined && antes !== eff) {
          cardEl.setAttribute("data-dir", eff > antes ? "up" : "down");
          var alvos = [$("fx-eff-" + k), $("fx-mod-" + k)];
          alvos.forEach(function (el) { if (!el) return; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); });
        }
      }
      var xBox = $("fx-x-" + k);
      if (xBox) { xBox.classList.toggle("pos", f.attrs[k].x > 0); xBox.classList.toggle("neg", f.attrs[k].x < 0); xBox.classList.toggle("zero", f.attrs[k].x === 0); }
      var gb = $("fx-g-" + k); if (gb) gb.style.width = pct(Math.max(0, eff), 300) + "%";
      var mc = $("fx-mod-" + k); if (mc) mc.classList.toggle("neg", mod(eff) < 0);
      if (b > cap) { w.push("Base acima do limite (" + fmt(cap) + ") do nível " + f.nivel + "."); flags.push(a[1] + " acima do limite do nível"); }
      if (total > 450) w.push("Teto de 450 atingido. Excedente de " + (total - 450) + " pontos.");
      var wEl = $("fx-warn-" + k); if (wEl) { wEl.hidden = !w.length; wEl.textContent = w.join(" "); }
      var card = $("fx-card-" + k); if (card) card.classList.toggle("over", w.length > 0);
    });
    var disp = f.ptsIni + 3 * (f.nivel - 1) - soma;
    setT("fxCap", fmt(cap));
    setT("fxPts", (disp >= 0 ? "" : "−") + fmt(Math.abs(disp)));
    setT("fxPtsSub", "iniciais " + fmt(f.ptsIni) + " + níveis " + fmt(3 * (f.nivel - 1)) + " − gastos " + fmt(soma));
    var pe = $("fxPts"); if (pe) pe.classList.toggle("neg", disp < 0);
    if (disp < 0) flags.push("Você gastou " + fmt(-disp) + " ponto(s) a mais do que tem");

    var need = xpNeed(f.nivel);
    setT("fxNeed", f.nivel >= 100 ? "Nível máximo" : fmt(need));
    var xb = $("fxXpBar"); if (xb) xb.style.width = (f.nivel >= 100 ? 100 : pct(f.xp, need)) + "%";
    var lu = $("fxLvUp"); if (lu) { lu.disabled = !(f.nivel < 100 && f.xp >= need); lu.classList.toggle("ready", !lu.disabled); }

    RECURSOS.forEach(function (r) {
      var k = r[0], m = resMax(f, k), a = f.res[k].a;
      setT("fx-" + k + "-txt", fmt(a) + " / " + fmt(m) + (k === "rei" && f.res.rei.m === null ? " (auto)" : ""));
      var bar = $("fx-" + k + "-bar"); if (bar) bar.style.width = pct(a, m) + "%";
      if (m > 0 && a > m) flags.push(r[1] + " atual acima do máximo");
    });
    if (f.raca === "Hollow" && f.cat.tr.length < 3) flags.push("Registre as três características raciais do Hollow");
    if (f.raca === "Hollow" && !f.d.hol.aspecto) flags.push("Registre o Aspecto da Morte");
    if (f.raca === "Quincy" && f.d.qn.nat === "Anômalo" && !f.cat.an.length) flags.push("Registre pelo menos uma anomalia");
    if (f.raca === "Quincy" && f.d.qn.nat === "Ordinário" && !f.d.qn.especial) flags.push("Registre a especialização Quincy");
    if (f.nivel === 1 && f.raca === "Quincy" && (!f.d.qn.linh || !f.d.qn.nat)) flags.push("Registre a linhagem e a natureza Quincy");
    if (f.nivel === 1 && f.raca === "Fullbringer" && (!f.d.fb.cat || !f.d.fbr.objeto)) flags.push("Registre o tipo de Fullbring e a âncora");
    setT("fxHeroNome", f.nome || "Sem nome");
    setT("fxHeroRaca", f.raca + (arrancar(f) ? " · Arrancar" : ""));
    setT("fxHeroSub", fmt(f.xp) + " XP espiritual" + (f.nivel < 100 ? " · próximo nível em " + fmt(need) : ""));
    setT("fxHeroLv", String(f.nivel)); var hx = $("fxHeroXp"); if (hx) hx.style.width = (f.nivel >= 100 ? 100 : pct(f.xp, need)) + "%";
    var hr = $("fxHeroRing"); if (hr) hr.style.setProperty("--p", (f.nivel >= 100 ? 100 : pct(f.xp, need)) + "%");
    var hh = $("fxHero"); if (hh) { var pv = pct(f.res.hp.a, f.res.hp.m); hh.classList.toggle("low", f.res.hp.m > 0 && pv <= 30 && pv > 0); hh.classList.toggle("down", f.res.hp.m > 0 && f.res.hp.a <= 0); }
    setT("fxHhTxt", fmt(f.res.hp.a) + " / " + fmt(f.res.hp.m)); var hb = $("fxHhBar"); if (hb) hb.style.width = pct(f.res.hp.a, f.res.hp.m) + "%";
    setT("fxHrTxt", fmt(f.res.rei.a) + " / " + fmt(resMax(f, "rei"))); var rb = $("fxHrBar"); if (rb) rb.style.width = pct(f.res.rei.a, resMax(f, "rei")) + "%";
    setT("fxHudN", f.nome || "Sem nome"); setT("fxHudHpT", "HP " + fmt(f.res.hp.a)); setT("fxHudReT", "Rei " + fmt(f.res.rei.a));
    var h1 = $("fxHudHp"); if (h1) h1.style.width = pct(f.res.hp.a, f.res.hp.m) + "%";
    var h2 = $("fxHudRe"); if (h2) h2.style.width = pct(f.res.rei.a, resMax(f, "rei")) + "%";
    heroAv(f);
    var rmI = $("fx-rei-m"); if (rmI) rmI.placeholder = "auto (" + fmt(autoRei(f)) + ")";
    var formaI = $("fxReiBaseForma"); if (formaI) formaI.placeholder = "auto (" + fmt(reiDaForma(f)) + ")";
    setT("fx-con-max", fmt(resMax(f, "con")));
    setT("fxCcs", fmt(ccsMax(f.attrs.con.b)));

    PROFS.forEach(function (p) {
      var el = $("fx-grau-" + p[0]); if (!el) return;
      var g = grauDe(f.prof[p[0]]), nxt = PROF_GRAUS[g + 1];
      el.textContent = "Grau " + g + " · " + PROF_GRAUS[g][1] + (nxt ? " (próximo: " + fmt(nxt[0]) + " XP)" : "");
    });
    var grauKido = grauDe(f.prof.kido);
    root.querySelectorAll("[data-req-kido]").forEach(function (el) {
      el.hidden = grauKido >= Number(el.dataset.reqKido);
    });
    if (window.SHCat) root.querySelectorAll("[data-resumo-carac]").forEach(function (el) {
      var item = f.cat.tr[Number(el.dataset.resumoCarac)];
      if (!item) return;
      var resumo = SHCat.resumoCarac(f, item);
      if (el.textContent !== resumo) el.textContent = resumo;
    });
    var aspecto = $("fxAsp");
    if (aspecto && window.SHAsp && aspecto.dataset.nome !== f.d.hol.aspecto) {
      aspecto.dataset.nome = f.d.hol.aspecto;
      aspecto.innerHTML = SHAsp.cartao(f.d.hol.aspecto);
      $("fxAspDado").hidden = !!f.d.hol.aspecto;
    }
    if (window.SHRacial) {
      var contexto = contextoRacial(f);
      root.querySelectorAll("[data-resumo-racial]").forEach(function (el) {
        SHRacial.mostrarResumo(el, el.dataset.resumoRacial, f, contexto);
      });
    }
    ["ress", "shikai", "vaiz", "shunk", "fbc"].forEach(function (bloco) {
      ["atrib1", "atrib2"].forEach(function (chave, i) {
        var campo = root.querySelector('[data-b="d.' + bloco + '.' + chave + '"]');
        var outro = f.d[bloco][i === 0 ? "atrib2" : "atrib1"];
        if (campo) Array.prototype.forEach.call(campo.options, function (opcao) {
          opcao.disabled = !!outro && opcao.value === outro;
        });
      });
    });
    var bringer = root.querySelector('[data-b="d.fb.bringer"]');
    if (bringer) {
      var tetoBringer = GRAUS.indexOf(f.d.fb.dominio);
      Array.prototype.forEach.call(bringer.options, function (opcao) {
        opcao.disabled = GRAUS.indexOf(opcao.value) > tetoBringer;
        if (!opcao.value) opcao.textContent = "Máximo disponível (" + f.d.fb.dominio + ")";
      });
      bringer.value = f.d.fb.bringer;
    }
    /* Arrancar: o Compêndio diz que só se transforma a partir de Gillian e que a classificação segue o estágio de origem */
    var dicaArr = $("fxArrDica");
    if (arrancar(f)) {
      var classeOrigem = SHHollow.classeArrancar(f.d.hol.estagio);
      var nomeOrigem = ROTULOS["d.hol.estagio"][f.d.hol.estagio] || f.d.hol.estagio;
      if (!classeOrigem) flags.push("Um Hollow só se transforma em Arrancar a partir de Gillian (Menos Grande)");
      var classe = $("fxClasseArr");
      if (classe && classe.value !== (f.d.arr.classif || "—")) {
        classe.value = f.d.arr.classif || "—";
        crescer(classe);
      }
      if (dicaArr) {
        dicaArr.classList.toggle("fx-alerta", !classeOrigem);
        dicaArr.textContent = classeOrigem ? "Estágio de origem: " + nomeOrigem + ". A classificação permanente que acompanha esse estágio é " + classeOrigem + "." :
          "Defina o estágio de origem na seção Hollow: a transformação só é possível a partir de Gillian (Menos Grande).";
      }
    }
    var auswDica = $("fxAuswDica");
    if (auswDica) auswDica.hidden = f.d.ausw.variante !== "Original";
    var chipsRaca = $("fxRhChips");
    if (chipsRaca) chipsRaca.innerHTML = racaChips(f).map(function (c) { return "<li><small>" + esc(c[0]) + "</small><b>" + esc(c[1]) + "</b></li>"; }).join("");
    if (f.raca === "Shinigami") atualizarCamposShinigami(f);
    else atualizarCamposRaciais(f);
    if (window.SHCat) SHCat.atualizarParametros(f, contextoRacial(f));
    var fl = $("fxFlags");
    if (fl) { fl.hidden = !flags.length; fl.innerHTML = flags.length ? "<b>Conferir:</b> " + flags.map(esc).join(" · ") : ""; }
    }

  function atualizarCamposShinigami(f) {
    ["zan", "shikai", "bankai", "shunk", "vaiz"].forEach(function (bloco) {
      BLOCOS[bloco].f.forEach(function (c) {
        var el = root.querySelector('[data-b="d.' + bloco + "." + c.k + '"]');
        if (el) el.closest("label").hidden = !campoVisivel(bloco, c.k, f);
      });
    });
    ["classe", "sec"].forEach(function (chave) {
      var el = root.querySelector('[data-b="d.shikai.' + chave + '"]');
      if (!el) return;
      var outro = f.d.shikai[chave === "classe" ? "sec" : "classe"];
      Array.from(el.options).forEach(function (opcao) {
        opcao.disabled = !!outro && opcao.value === outro;
      });
    });
    var bankai = root.querySelector('[data-b="d.bankai.desbl"]');
    if (bankai) bankai.options[1].disabled = f.d.shikai.desbl !== "Sim" && f.d.bankai.desbl !== "Sim";
    var vaiz = root.querySelector("[data-fx-carac-vaiz]");
    if (vaiz) vaiz.hidden = !f.d.vaiz.hollowficado;
  }

  function atualizarCamposRaciais(f) {
    secs(f).forEach(function (bloco) {
      if (!BLOCOS[bloco]) return;
      BLOCOS[bloco].f.forEach(function (c) {
        var el = root.querySelector('[data-b="d.' + bloco + "." + c.k + '"]');
        if (el) el.closest("label").hidden = !campoVisivel(bloco, c.k, f);
      });
    });
    root.querySelectorAll("[data-sorteio-racial]").forEach(function (el) {
      var caminho = el.dataset.sorteioRacial;
      el.hidden = !!getPath(f, caminho) || (caminho === "d.schrift.letra" && f.d.schrift.desp !== "Sim");
    });
    var vene = root.querySelector('[data-b="d.blut.vene"]');
    if (vene) vene.options[0].textContent = f.d.qn.linh === "Echt" ? "Inato · Grau I" : "—";
    var modo = root.querySelector('[data-b="d.blut.modo"]');
    if (modo) Array.from(modo.options).forEach(function (o) {
      var aprendeu = o.value === "Vene" ? (f.d.blut.vene || f.d.qn.linh === "Echt") :
        o.value === "Arterie" ? f.d.blut.arterie : true;
      o.disabled = !aprendeu && o.value !== f.d.blut.modo;
    });
    var variacao = root.querySelector('[data-b="d.hol.variacao"]');
    if (variacao) variacao.options[1].disabled = !arrancar(f) && !SHHollow.classeArrancar(f.d.hol.estagio);
  }

  /* ---------- texto para o Discord ---------- */
  function toText(f) {
    var N = function (v) { v = (v === undefined || v === null) ? "" : String(v).trim(); return v === "" ? "N/A" : v; };
    var H = function (t) { return "<───────────「" + t + "」───────────>"; };
    var kv = function (k, v) { return "{" + k + "}《" + N(v) + "》"; };
    var items = function (k) {
      var a = f.l[k].filter(function (r) { return r.n.trim() || r.d.trim(); });
      if (!a.length) return "➤ N/A";
      return a.map(function (r) { return "➤ " + (r.n.trim() || "—") + (LISTAS[k][1] && r.q !== 1 ? " ×" + r.q : "") + (r.d.trim() ? " — " + r.d.trim() : ""); }).join("\n");
    };
    var blk = function (b, nomeTitulo) {
      var campos = BLOCOS[b].f.filter(function (c) { return campoVisivel(b, c.k, f); }).map(function (c) {
        var v = f.d[b][c.k]; if (c.kind === "c") v = v ? "Sim" : "Não"; return kv(c.label, v);
      });
      if (window.SHRacial) {
        campos = campos.concat(SHRacial.resumo(b, f, contextoRacial(f)).map(function (r) { return kv(r[0], r[1]); }));
      }
      return H(nomeTitulo || BLOCOS[b].t.toUpperCase()) + "\n\n" + campos.join("\n");
    };
    var sec = [], d = f.d, ni = xpNeed(f.nivel), cap = attrCap(f.nivel), soma = 0;
    function profTexto(p) {
      var xp = f.prof[p[0]], g = grauDe(xp);
      return kv(p[1], "Grau " + g + " · " + PROF_GRAUS[g][1] + " (" + xp + " XP)");
    }
    function catalogoTexto(k) {
      var legado = LEGADO[k];
      if (window.SHCat) sec.push(H(SHCat.CATS[k].titulo.toUpperCase()) + "\n\n" + SHCat.texto(k, f));
      if (legado && f.l[legado].length) sec.push(H("REGISTROS ANTIGOS · " + LISTAS[legado][0].toUpperCase()) + "\n\n" + items(legado));
      if (k !== "tr" || f.raca !== "Hollow" || !window.SHHollow || !window.SHCat) return;
      var mudancas = f.evolCarac.slice(0, SHHollow.totalMarcos(f)).map(function (e, i) {
        var t = e.i && SHCat.achar("tr", e.i);
        return t ? "➤ " + SHHollow.marcos[i] + " · " + t.nome + (e.n ? " — " + e.n : "") : "";
      }).filter(Boolean);
      if (mudancas.length) sec.push(H("APRIMORAMENTOS CORPORAIS") + "\n\n" + mudancas.join("\n"));
    }
    ATTRS.forEach(function (a) { soma += f.attrs[a[0]].b; });
    var disp = f.ptsIni + 3 * (f.nivel - 1) - soma;
    var pad = function (s, n) { while (s.length < n) s += " "; return s; };
    var two = function (n) { return n < 10 ? "0" + n : String(n); };

    sec.push("╔══════════════════════════════════╗\n       SHINIGAMIS & HOLLOWS\n          Ficha de Personagem\n╚══════════════════════════════════╝");
    sec.push(H("IDENTIDADE") + "\n\n" + [["Nome", f.nome], ["Idade", d.ident.idade], ["Altura", d.ident.altura], ["Raça", f.raca], ["Afiliação", d.ident.afiliacao], ["Patente", d.ident.patente], ["Título", d.ident.titulo]].concat(d.ident.variacao ? [["Variação Racial", d.ident.variacao]] : []).map(function (r) { return "| " + r[0] + " | " + N(r[1]); }).join("\n"));
    sec.push(H("PROGRESSÃO") + "\n\n{Nível Espiritual-✨}《" + f.nivel + "/100》\n{XP Espiritual-📈}《" + f.xp + "/" + (f.nivel >= 100 ? "máx." : ni) + "》\n{Pontos de Atributo-🔹}《" + Math.max(0, disp) + "》\n{Limite Permanente}《" + cap + "》");
    sec.push(H("RECURSOS") + "\n\n" + RECURSOS.map(function (r) { var k = r[0]; return "{" + r[1] + "-" + r[2] + "}《" + two(f.res[k].a) + "/" + two(resMax(f, k)) + "》"; }).join("\n") + "\n{Dinheiro-💴}《" + two(f.dinheiro) + "》");
    sec.push(H("ATRIBUTOS") + "\n\n                 Base | Bônus | Mod.\n\n" + ATTRS.map(function (a) {
      var v = f.attrs[a[0]], efetivo = attrEfetivo(f, a[0]);
      return pad("{" + a[1] + "}", 16) + "《" + two(v.b) + "》|《" + (efetivo - v.b) + "》|《" + mod(efetivo) + "》";
    }).join("\n"));
    sec.push(blk("combate"));
    sec.push(H("ANOTAÇÕES") + "\n\n" + N(f.notas));
    ["prof:PROFICIÊNCIAS", "hab:HABILIDADES", "autorais:TÉCNICAS AUTORAIS", "equip:EQUIPAMENTOS", "inv:INVENTÁRIO"].forEach(function (s) { var p = s.split(":"); sec.push(H(p[1]) + "\n\n" + items(p[0])); });
    sec.push(H("KIDŌ") + "\n\n" + profTexto(PROF_KIDO));
    KIDO_CATS.forEach(catalogoTexto);

    sec.push("◆ COMPLEMENTO · " + f.raca.toUpperCase());
    secs(f).forEach(function (s) {
      if (s.indexOf("R:") === 0) return;
      if (s === "P") {
        sec.push(H("ARTES SHINIGAMI") + "\n\n" + ARTES_SHINIGAMI.map(profTexto).join("\n"));
      } else if (s.indexOf("C:") === 0) {
        catalogoTexto(s.slice(2));
      } else if (s.indexOf("L:") === 0) {
        var k = s.slice(2);
        sec.push(H(LISTAS[k][0].toUpperCase()) + "\n\n" + items(k));
      } else if (s === "hol") {
        sec.push(blk("hol") + "\n" + kv("XP Hollow", f.xpHollow));
        if (window.SHAsp && SHAsp.texto && d.hol.aspecto) sec.push(H("ASPECTO DA MORTE") + "\n\n" + SHAsp.texto(d.hol.aspecto));
      } else if (s === "carac") { if (d.carac.c1 || d.carac.c2) sec.push(H("CARACTERÍSTICAS RACIAIS") + "\n\n" + kv("Característica I", d.carac.c1) + "\n" + kv("Característica II", d.carac.c2)); }
      else if (s === "shikai" || s === "bankai" || s === "seg" || s === "voll" || s === "fbc") sec.push(blk(s));
      else if (s === "vaiz") { sec.push(blk("vaiz")); if (d.vaiz.hollowficado) catalogoTexto("tr"); }
      else if (s === "arrzan") sec.push(blk(s, "ZANPAKUTŌ"));
      else sec.push(blk(s));
    });
    sec.push(blk("historia"), "╚══════════════════════════════════╝");
    return sec;
  }
  /* junta as seções em partes de até 1.900 caracteres (limite de 2.000 do Discord) */
  function chunks(sections) {
    var out = [], cur = "";
    sections.forEach(function (s) {
      var add = (cur ? "\n\n" : "") + s;
      if ((cur + add).length <= 1900) { cur += add; return; }
      if (cur) out.push(cur);
      while (s.length > 1900) {
        var quebra = s.lastIndexOf("\n", 1899);
        var fim = quebra >= 950 ? quebra + 1 : 1900;
        if (/[\uD800-\uDBFF]/.test(s.charAt(fim - 1))) fim--;
        out.push(s.slice(0, fim));
        s = s.slice(fim);
      }
      cur = s;
    });
    if (cur) out.push(cur);
    return out;
  }
  var lastChunks = [];
  function showDiscord() {
    var f = cur(); if (!f) return;
    lastChunks = chunks(toText(f));
    var box = $("fxTxtBox");
    box.hidden = false;
    box.innerHTML = '<div class="fx-txt-h"><b>Texto para o Discord</b><button type="button" class="fx-x" data-act="closetxt" aria-label="Fechar">×</button></div>' +
      '<p class="fx-hint" style="margin-top:0">O Discord aceita até 2.000 caracteres por mensagem, então a ficha foi dividida em ' + lastChunks.length + " parte(s). Copie e envie uma de cada vez, na ordem.</p>" +
      lastChunks.map(function (c, i) {
        return '<div class="fx-chunk"><div class="fx-chunk-h"><span>Parte ' + (i + 1) + " de " + lastChunks.length + " · " + c.length + ' caracteres</span><button type="button" class="go alt" data-copy="' + i + '">Copiar</button></div><textarea class="fx-grow" aria-label="Parte ' + (i + 1) + ' do texto para Discord" readonly rows="8" spellcheck="false">\n' + esc(c) + "</textarea></div>";
      }).join("");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function copyChunk(i, btn) {
    var t = lastChunks[i]; if (t === undefined) return;
    var done = function () { var o = btn.textContent; btn.textContent = "Copiado!"; setTimeout(function () { btn.textContent = o; }, 1500); };
    var fallback = function () {
      var ta = btn.closest(".fx-chunk").querySelector("textarea");
      ta.focus(); ta.select();
      try { document.execCommand("copy") ? done() : msg("Selecione o texto e copie com Ctrl+C."); } catch (e) { msg("Selecione o texto e copie com Ctrl+C."); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
  }

  function rolarIniciativa(f) {
    var modificador = mod(attrEfetivo(f, "vel")), dado = roll(20);
    setT("fxIniciativa", "1d20 (" + dado + ") " + sgn(modificador) + " = " + fmt(dado + modificador));
  }

  var msgTimer = null;
  function msg(t) {
    var e = $("fxMsg"); if (!e) return;
    e.textContent = t; e.hidden = !t;
    clearTimeout(msgTimer); if (t) msgTimer = setTimeout(function () { e.hidden = true; }, 5000);
  }

  /* ---------- arquivos ---------- */
  function download(name, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function exportOne() { var f = cur(); if (!f) return; download("ficha-" + slug(f.nome) + ".json", { tipo: "shinigamis-hollows-ficha", versao: 2, ficha: f }); msg("Ficha exportada."); }
  async function photo(file) {
    var f = cur(); if (!f || !file) return;
    try {
      var url = await window.enquadrar(file, "Retrato");
      if (!url || cur() !== f) return;
      f.retrato = url; touch(f); save();
      $("fxPic").innerHTML = '<img src="' + url + '" alt="Retrato de ' + esc(f.nome) + '">';
      heroAv(f); $("fxNoPhoto").hidden = $("editPhoto").hidden = false;
    } catch (err) { msg(err.message); }
  }

  /* ---------- ações ---------- */
  function duplicate() {
    var f = cur(); if (!f) return;
    var c = normalize(JSON.parse(JSON.stringify(f)));
    c.id = uid(); c.nome = (f.nome + " (cópia)").slice(0, 80); c.criado = c.atualizado = Date.now();
    flush().then(function () { if (state.hooks.duplicar) state.hooks.duplicar(c); });
  }
  var delTimer = null;
  function remove(btn) {
    var f = cur(); if (!f) return;
    if (btn.getAttribute("data-sure") !== "1") {
      btn.setAttribute("data-sure", "1"); btn.textContent = "Confirmar exclusão";
      clearTimeout(delTimer);
      delTimer = setTimeout(function () { btn.removeAttribute("data-sure"); btn.textContent = "Excluir"; }, 4000);
      return;
    }
    clearTimeout(saveTimer); state.pendente = false;
    if (state.hooks.excluir) state.hooks.excluir(f);
  }
  function atualizarNivel(f, nivel, xpGasto) {
    var hp = f.res.hp;
    var novosNiveis = Math.max(0, nivel - f.nivelHp);
    var ganho = Math.min(novosNiveis * 5, 1000000000 - hp.m);
    f.nivel = nivel;
    f.nivelHp = Math.max(f.nivelHp, nivel);
    f.xp -= xpGasto;
    hp.m += ganho;
    hp.a = Math.min(1000000000, hp.a + ganho);
    [["fxNivel", nivel], ["fx-hp-m", hp.m], ["fx-hp-a", hp.a]].forEach(function (campo) {
      var input = $(campo[0]);
      if (input) input.value = campo[1];
    });
    var xp = root.querySelector('[data-b="xp"]');
    if (xp) xp.value = f.xp;
    touch(f); save(); derive();
    return ganho;
  }

  function levelUp() {
    var f = cur(); if (!f) return;
    var need = xpNeed(f.nivel);
    if (f.nivel >= 100 || f.xp < need) return;
    var ganho = atualizarNivel(f, f.nivel + 1, need);
    msg("Nível " + f.nivel + ". Você ganhou 3 pontos de atributo" +
      (ganho ? " e " + ganho + " de HP máximo." : "."));
  }

  async function adequarHp() {
    var f = cur(); if (!f || f.hpRegra === 2) return;
    var hp = f.res.hp;
    var niveis = f.nivelHp - 1;
    var sugestao = 11 + 5 * niveis;
    var resposta = await HSMenu84.input("Novo HP máximo aprovado pelo mestre (2d10 + 5 × " + niveis +
      ", mais os bônus específicos aplicáveis). A sugestão usa a média de 2d10 (11). O HP atual será ajustado proporcionalmente. Informe o máximo final:", String(sugestao));
    if (resposta === null) return;
    var maximo = Number(resposta.trim());
    if (!Number.isInteger(maximo) || maximo < 1 || maximo > 1000000000) {
      msg("Informe um HP máximo inteiro e maior que zero."); return;
    }
    var proporcao = hp.m > 0 ? Math.max(0, Math.min(1, hp.a / hp.m)) : (hp.a > 0 ? 1 : 0);
    hp.a = proporcao > 0 ? Math.max(1, Math.round(maximo * proporcao)) : 0;
    hp.m = maximo;
    f.hpRegra = 2;
    touch(f); save(true); renderEditor();
    msg("HP adequado: " + fmt(hp.a) + " / " + fmt(hp.m) + ".");
  }

  function rerollOrigin(btn) {
    var f = cur();
    if (!f) return;
    if (f.nivel !== 1) { msg("Os valores iniciais só podem ser rolados novamente no nível 1."); return; }
    if (btn.getAttribute("data-sure") !== "1") {
      btn.setAttribute("data-sure", "1");
      btn.textContent = "Confirmar nova rolagem";
      setTimeout(function () { if (btn && btn.isConnected) { btn.removeAttribute("data-sure"); btn.textContent = "Rolar novamente os valores iniciais"; } }, 5000);
      return;
    }
    var origin = rollInitial();
    ATTRS.forEach(function (a) { f.attrs[a[0]] = { b: origin.values[a[0]], x: 0 }; });
    f.ptsIni = origin.sum;
    f.res.hp = { a: origin.hp, m: origin.hp };
    f.nivelHp = 1;
    f.hpRegra = 2;
    f.res.rei.a = 55 + origin.values.esp * 5;
    touch(f); save(); renderEditor(); msg("Novos valores iniciais aplicados. HP: " + origin.hp + " (2d10).");
  }
  function adjust(k, how) {
    var f = cur(); if (!f || !f.res[k]) return;
    var o = f.res[k];
    if (how === "full") o.a = resMax(f, k); else o.a = Math.max(0, o.a + parseInt(how, 10));
    touch(f); save();
    var i = $("fx-" + k + "-a"); if (i) i.value = o.a;
    derive();
  }

  /* ---------- eventos ---------- */
  /* Native content sizing also works on fields inserted by the catalog. */
  var crescimentoNativo = window.CSS && CSS.supports("field-sizing", "content");
  var seletorTexto = "textarea.fx-grow";
  function crescer(t) {
    if (crescimentoNativo || !t.matches || !t.matches(seletorTexto) || !t.getClientRects().length) return;
    t.style.height = "auto";
    t.style.height = (t.scrollHeight + t.offsetHeight - t.clientHeight) + "px";
  }
  if (!crescimentoNativo) {
    var larguras = new WeakMap();
    var roGrow = window.ResizeObserver ? new ResizeObserver(function (entradas) {
      entradas.forEach(function (e) {
        var largura = e.contentRect.width;
        if (larguras.get(e.target) === largura) return;
        larguras.set(e.target, largura);
        crescer(e.target);
      });
    }) : null;
    function caixasEm(no, visitar) {
      if (no.matches && no.matches(seletorTexto)) visitar(no);
      if (no.querySelectorAll) no.querySelectorAll(seletorTexto).forEach(visitar);
    }
    function prepararCrescer(no) {
      caixasEm(no, function (t) {
        if (roGrow) roGrow.observe(t);
        crescer(t);
      });
    }
    if (window.MutationObserver) new MutationObserver(function (mudancas) {
      mudancas.forEach(function (m) {
        if (roGrow) m.removedNodes.forEach(function (no) {
          caixasEm(no, function (t) { if (!root.contains(t)) roGrow.unobserve(t); });
        });
        m.addedNodes.forEach(prepararCrescer);
      });
    }).observe(root, { childList: true, subtree: true });
    prepararCrescer(root);
    root.addEventListener("input", function (e) { crescer(e.target); });
    root.addEventListener("toggle", function (e) { prepararCrescer(e.target); }, true);
    window.addEventListener("resize", function () { prepararCrescer(root); });
    if (document.fonts) document.fonts.ready.then(function () { prepararCrescer(root); });
  }
  root.addEventListener("input", function(e) {
    if(e.target.id==="fxp-a-alma" && e.target.checked) $("fxp-a-84").value="0";
    if(e.target.id==="fxp-a-84" && +e.target.value) $("fxp-a-alma").checked=false;
    if(e.target.id && e.target.id.indexOf("fxp-")===0) updPressao();
  });
  root.addEventListener("change", function (e) { if (e.target.id && e.target.id.indexOf("fxp-") === 0) updPressao(); });
  root.addEventListener("input", function (e) {
    var t = e.target, p = t.getAttribute && t.getAttribute("data-b"), f = cur();
    if (!p || !f || p === "nivel") return;
    var type = t.getAttribute("data-t"), v;
    if (type === "n") v = clamp(t.value, parseInt(t.getAttribute("data-min"), 10), parseInt(t.getAttribute("data-max"), 10));
    else if (type === "nopt") v = t.value.trim() === "" ? null : clamp(t.value, parseInt(t.getAttribute("data-min"), 10), parseInt(t.getAttribute("data-max"), 10));
    else if (type === "c") v = t.checked;
    else v = t.value;
    setPath(f, p, v);
    if (p === "raca" || p === "d.hol.variacao" || p === "d.hol.estagio") sincronizarRaca(f);
    if (p === "d.vaiz.hollowficado" && window.SHCat) SHCat.redesenhar("tr", f);
    touch(f); save();
    if (p === "d.fb.dominio" && GRAUS.indexOf(f.d.fb.bringer) > GRAUS.indexOf(v)) f.d.fb.bringer = "";
    if (p === "notas") { t.previousElementSibling.textContent = v + " "; return; }
    if (p === "raca") { save(true); renderEditor(); return; }
    if ((p === "d.qn.nat" || p === "d.hol.variacao") && window.SHCat) {
      if (p === "d.qn.nat") { SHCat.redesenhar("an", f); }
      else { renderEditor(); return; }
    }
    if (p === "d.hol.estagio") galRefresh(true);
    if (window.SHCat && (p === "d.hol.estagio" || p === "d.arr.classif")) {
      SHCat.redesenhar("holTec", f);
      atualizarEvolCarac(f);
    }
    if (window.SHCat && /^cat\.holTec\.\d+\.(grau|dominio)$/.test(p)) {
      if (p.endsWith(".dominio")) SHCat.redesenhar("holTec", f);
      else SHCat.atualizarGrauHollow(f, Number(p.split(".")[2]));
    }
    derive();
  });
  root.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-step]");
    if (!b || !root.contains(b)) return;
    var partes = b.getAttribute("data-step").split(":"), campo = root.querySelector('[data-b="' + partes[0] + '"]');
    if (!campo) return;
    var passo = parseInt(partes[1], 10) * (e.shiftKey ? 10 : 1);
    var min = parseInt(campo.getAttribute("data-min"), 10), max = parseInt(campo.getAttribute("data-max"), 10);
    campo.value = clamp((parseInt(campo.value, 10) || 0) + passo, min, max);
    campo.dispatchEvent(new Event("input", { bubbles: true }));
    campo.dispatchEvent(new Event("change", { bubbles: true }));
  });
  root.addEventListener("change", function (e) {
    var t = e.target, p = t.getAttribute && t.getAttribute("data-b"), f = cur();
    if (p === "nivel" && f) {
      var nivel = t.value.trim() ? clamp(t.value, 1, 100) : f.nivel;
      if (nivel === f.nivel) { t.value = nivel; return; }
      var ganho = atualizarNivel(f, nivel, 0);
      msg("Nível " + nivel + " registrado." + (ganho ? " +" + ganho + " de HP máximo." : ""));
      return;
    }
    if (p === "xpHollow" && f && evoluirPorXp(f)) {
      touch(f); save(true); renderEditor(); msg("Evolução Hollow registrada. O XP Hollow desta etapa foi zerado.");
      return;
    }
    if (p && f) {
      var type = t.getAttribute("data-t");
      if (type === "n") t.value = getPath(f, p);
      if (type === "nopt") t.value = getPath(f, p) === null ? "" : getPath(f, p);
    }
    if (t.id === "fxShinDivisoes" && t.value) {
      var divisao = root.querySelector('[data-b="d.shin.divisao"]');
      if (divisao) {
        divisao.value = t.value;
        divisao.dispatchEvent(new Event("input", { bubbles: true }));
      }
      t.value = "";
    }
    if (t.id === "fxPhoto") { photo(t.files && t.files[0]); t.value = ""; }
    if (t.id === "galFile") { galAdd(t.files, ($("galCat") || {}).value || "Aparência"); t.value = ""; }
    if (t.hasAttribute && t.hasAttribute("data-galadd")) { galAdd(t.files, t.getAttribute("data-galadd")); t.value = ""; }
    if (t.hasAttribute("data-hab-file")) { carregarImagemHabilidade(t.files && t.files[0], t.getAttribute("data-hab-file")); t.value = ""; }
    if (p && /^imgs\.\d+\.cat$/.test(p)) galRefresh();
    else if (p && /^imgs\.\d+\.leg$/.test(p)) galRefresh(true);
  });
  root.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button"); if (!b || !root.contains(b)) return;
    var f = cur();
    if (b.hasAttribute("data-press-roll")) return updPressao(b.dataset.pressRoll);
    if (b.hasAttribute("data-adj")) { var a = b.getAttribute("data-adj").split(":"); adjust(a[0], a[1]); return; }
    if (b.id === "editPhoto" && f) return photo(f.retrato);
    if (b.hasAttribute("data-editimg")) return editarGaleria(f,b.dataset.editimg);
    if (b.hasAttribute("data-edithab") && f) {
      var item = getPath(f,b.dataset.edithab);
      if (item) carregarImagemHabilidade(item.img,b.dataset.edithab);
      return;
    }
    if (b.hasAttribute("data-ver")) { ver(b.getAttribute("data-ver")); return; }
    if (b.hasAttribute("data-hab-ver")) {
      var p = b.getAttribute("data-hab-ver"), r = f && getPath(f, p);
      if (r && r.img) {
        var partes = p.split("."), entrada = partes[0] === "cat" && window.SHCat && SHCat.achar(partes[1], r.i);
        ampliar({ src: r.img, cat: "Habilidade", leg: entrada ? entrada.nome : partes[0] === "l" ? r.n : "" });
      }
      return;
    }
    if (b.hasAttribute("data-hab-remover")) {
      var caminho = b.getAttribute("data-hab-remover"), habilidade = f && getPath(f, caminho);
      if (habilidade && habilidade.img) {
        uploadsHabilidade.delete(habilidade);
        atualizarImagemHabilidade(f, habilidade, caminho, "");
        var seletor = root.querySelector('[data-hab-file="' + caminho + '"]');
        if (seletor) seletor.focus();
      }
      return;
    }
    if (b.hasAttribute("data-imgdel")) {
      if (!f) return; var iid = b.getAttribute("data-imgdel");
      f.imgs = f.imgs.filter(function (m) { return m.id !== iid; }); touch(f); save(); galRefresh(); return;
    }
    if (b.hasAttribute("data-catadd")) {
      if (!f || !window.SHCat) return;
      SHCat.abrir(b.getAttribute("data-catadd"), f, { mudou: function (k) {
        if (k === "tr") { limparEscolhasCarac(f); atualizarEvolCarac(f); }
        touch(f); save(); SHCat.redesenhar(k, f); setT("galInfo", galInfo(f)); derive();
      } });
      return;
    }
    if (b.hasAttribute("data-sorteio-racial")) {
      if (!f) return;
      var caminho = b.dataset.sorteioRacial;
      if (getPath(f, caminho) || (caminho === "d.schrift.letra" && f.d.schrift.desp !== "Sim")) return;
      var dado = roll(caminho === "d.qn.nat" ? 100 : caminho === "d.fb.cat" ? 6 : 26);
      var resultado = caminho === "d.qn.nat" ? (dado <= 60 ? "Ordinário" : "Anômalo") :
        caminho === "d.fb.cat" ? BLOCOS.fb.f[1].opts[1 + (dado - 1) % 3] : "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[dado - 1];
      setPath(f, caminho, resultado);
      var campoSorteado = root.querySelector('[data-b="' + caminho + '"]');
      if (campoSorteado) campoSorteado.value = resultado;
      if (caminho === "d.qn.nat" && window.SHCat) SHCat.redesenhar("an", f);
      touch(f); save(); derive(); msg(dado + " · " + resultado);
      return;
    }
    if (b.hasAttribute("data-catroll")) {
      if (!f || !window.SHCat) return;
      var rk = b.getAttribute("data-catroll"), rr = SHCat.sortearOrigem(rk, f);
      if (!rr) { msg("Nenhum sorteio disponível para este catálogo."); return; }
      if (rk === "tr") atualizarEvolCarac(f);
      touch(f); save(); SHCat.redesenhar(rk, f); derive(); msg(rr);
      return;
    }
    if (b.hasAttribute("data-catdel")) {
      if (!f) return; var cd = b.getAttribute("data-catdel").split(":");
      var idxCat = parseInt(cd[1], 10);
      if (cd[0] === "holTec" && f.cat.holTec[idxCat].i === 5 && f.raca === "Hollow" && !arrancar(f)) return;
      f.cat[cd[0]].splice(idxCat, 1);
      if (cd[0] === "tr") { limparEscolhasCarac(f); atualizarEvolCarac(f); }
      touch(f); save(); SHCat.redesenhar(cd[0], f); setT("galInfo", galInfo(f)); derive(); return;
    }
    if (b.hasAttribute("data-copy")) { copyChunk(parseInt(b.getAttribute("data-copy"), 10), b); return; }
    if (b.hasAttribute("data-buff-del")) {
      if (!f) return;
      f.buffs.splice(Number(b.getAttribute("data-buff-del")), 1);
      touch(f); save(); $("fxBuffs").innerHTML = linhasBuffs(f); derive();
      return;
    }
    if (b.hasAttribute("data-add")) {
      if (!f) return; var k = b.getAttribute("data-add");
      if (f.l[k].length >= 200) { msg("Limite de 200 linhas."); return; }
      f.l[k].push({ n: "", d: "", q: 1 });
      touch(f); save(); $("fx-list-" + k).innerHTML = listRows(f, k);
      var last = $("fx-list-" + k).querySelector(".fx-row:last-child textarea"); if (last) last.focus();
      return;
    }
    if (b.hasAttribute("data-del")) {
      if (!f) return; var d = b.getAttribute("data-del").split(":");
      f.l[d[0]].splice(parseInt(d[1], 10), 1); touch(f); save(); $("fx-list-" + d[0]).innerHTML = listRows(f, d[0]); setT("galInfo", galInfo(f)); return;
    }
    switch (b.getAttribute("data-act")) {
      case "dup": duplicate(); break;
      case "export": exportOne(); break;
      case "print": window.print(); break;
      case "del": remove(b); break;
      case "lvup": levelUp(); break;
      case "origin": rerollOrigin(b); break;
      case "hp-rebalance": adequarHp(); break;
      case "buff-add":
        if (!f) break;
        if (f.buffs.length >= LIMITE_BUFFS) { msg("Limite de " + LIMITE_BUFFS + " bônus."); break; }
        f.buffs.push({ origem: "", atributo: "", tipo: TIPOS_BUFF[0], valor: 0, ativo: true });
        touch(f); save(); $("fxBuffs").innerHTML = linhasBuffs(f);
        $("fxBuffs").querySelector('[data-b="buffs.' + (f.buffs.length - 1) + '.origem"]').focus();
        break;
      case "iniciativa": if (f) rolarIniciativa(f); break;
      case "aspecto":
        if (f && f.raca === "Hollow" && !f.d.hol.aspecto && ASP_NOMES.length === 11) {
          var dado = roll(10);
          f.d.hol.aspecto = ASP_NOMES[dado];
          root.querySelector('[data-b="d.hol.aspecto"]').value = f.d.hol.aspecto;
          touch(f); save(); derive(); msg("1d10 = " + dado + " · " + f.d.hol.aspecto);
        }
        break;
      case "discord": showDiscord(); break;
      case "closetxt": $("fxTxtBox").hidden = true; break;
      case "nophoto": if (f) { f.retrato = ""; touch(f); save(); $("fxPic").innerHTML = "<span>Sem retrato</span>"; heroAv(f); $("editPhoto").hidden = b.hidden = true; } break;
    }
  });
  window.addEventListener("beforeprint", function () {
    root.querySelectorAll(seletorTexto).forEach(crescer);
  });
  window.addEventListener("pagehide", function () { flush(); });
  /* A barra de HP e Reiatsu aparece quando o cabeçalho da ficha sai da tela. */
  function atualizarHud() {
    var h = $("fxHud"), hero = $("fxHero"); if (!h || !hero) return;
    h.classList.toggle("on", hero.getBoundingClientRect().bottom < 56);
  }
  window.addEventListener("scroll", atualizarHud, { passive: true });

  /* ---------- interface do portal ---------- */
  function emUso() { var a = document.activeElement; return !!(a && root.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }
  window.SHFicha = {
    campoVisivel:campoVisivel, blocos:BLOCOS, listas:LISTAS, secoes:secs, recursos:RECURSOS, profs:PROFS,
    snapshot:function(){return JSON.parse(JSON.stringify(state.f));},
    ATTRS: ATTRS, RACAS: RACAS, blank: blank, normalize: normalize, resMax: resMax, attrEfetivo: attrEfetivo, xpNeed: xpNeed, mod: mod, uid: uid, slug: slug, fmt: fmt, esc: esc, clamp: clamp,
    /* abre uma ficha no editor; hooks: salvar(f) -> Promise, excluir(f), duplicar(f), status(texto) */
    abrir: function (f, hooks) {
      state.f = normalize(f); state.f.id = f.id; state.hooks = hooks || {}; state.pendente = false;
      renderEditor(); window.scrollTo(0, 0);
    },
    /* chegou uma versão nova da nuvem: aplica se ninguém estiver digitando */
    externo: function (f) {
      if (!state.f || state.f.id !== f.id) return false;
      if (state.pendente || emUso() || $("enquadrar")) return false;
      state.f = normalize(f); state.f.id = f.id; renderEditor(); return true;
    },
    aplicar: function (f) { if (!state.f) return; clearTimeout(saveTimer); state.pendente = false; state.f = normalize(f); state.f.id = f.id; renderEditor(); },
    pendente: function () { return state.pendente; },
    salvarAgora: flush,
    fechar: function () { flush(); state.f = null; state.hooks = {}; $("fxEditor").innerHTML = ""; setTema(null); },
    baixar: download, msg: msg, imagemHabilidade: imagemHabilidade, grauDe: grauDe, contextoRacial: contextoRacial
  };
})();
