/* =====================================================================
   Shinigamis & Hollows — catalogos.js
   Liga a ficha aos catálogos do Compêndio. O index.html publica os dados em
   window.SH_DADOS (TR, GRUPOS_TR, AN, GI, FB, HADO, BAKUDO, KAIDO, kidoCost).
   Aqui cada catálogo vira um "adaptador" com a mesma forma, e o seletor
   (janela com busca e filtros) funciona igual para todos.
   A ficha guarda só o número da entrada (+ uma anotação). Nome, efeito e
   descrição vêm sempre do catálogo, então uma correção no Compêndio chega
   a todas as fichas.
   Para ligar mais um catálogo: acrescente um adaptador em CATS e a chave
   em f.cat (fichas.js).
   ===================================================================== */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(t) { return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function pad3(n) { return ("00" + n).slice(-3); }
  function dados() { return window.SH_DADOS || {}; }
  function efeitoKido(tipo, numero, descricao) {
    var efeito = dados().kidoEfeito(tipo, numero);
    return efeito + " " + descricao;
  }
  function ico(fn) { try { return fn() || ""; } catch (e) { return ""; } }
  function num(v) { var n = parseInt(v, 10); return isNaN(n) ? 0 : n; }

  /* ---------- adaptadores ---------- */
  /* linha normalizada: { i, nome, sub, tags[], efeito, desc, extra, f1, f2, icone, cor } */
  var RCOR = { "Comum": "#b8c4d6", "Incomum": "#7dffc4", "Rara": "#5cc8ff", "Épica": "#b98aff", "Lendária": "#ffd633" };
  var GCOR = { "Ofensiva": "#ff6b6b", "Defensiva": "#5cc8ff", "Restritiva": "#b98aff", "Utilitária": "#ffd633", "Suporte": "#7dffc4" };
  var FBCOR = { "I": "#b8c4d6", "II": "#7dffc4", "III": "#5cc8ff", "IV": "#b98aff", "V": "#ffd633" };
  var NOMEARTE = { ZANJ: "zanjutsu", HAKU: "hakuda", HOHO: "hoho" };
  function arte(titulo, chave) {
    return {
      titulo: titulo, f1: "Proficiência", prefixo: "Nº ",
      dica: "Registre as técnicas aprendidas. O grau indicado vem da proficiência da arte.",
      linhas: function () {
        return (dados()[chave] || []).map(function (r) {
          var grau = "Grau " + r[2];
          return { i: r[0], nome: r[1], sub: "Proficiência " + r[2], tags: [], efeito: r[3], f1: grau, grau: r[2],
            cor: ico(function () { return SH_ICO.corArte(NOMEARTE[chave], r[0]); }) || undefined,
            icone: ico(function () { return SH_ICO.arte(NOMEARTE[chave], r[0], r[2]); }) || '<span class="cat-grau" aria-hidden="true">' + r[2] + '</span>' };
        });
      }
    };
  }
  function dadosKido(poder, complexidade, atributo, sustentado) {
    var d = dados(), custo = d.kidoCost && poder && complexidade ? d.kidoCost(poder, complexidade) : null;
    var peso = d.kidoPeso && complexidade ? d.kidoPeso(complexidade) : null;
    var tags = ["Poder " + poder, "Complexidade " + complexidade];
    if (atributo) tags.push(atributo.replace(/\.$/, ""));
    if (custo != null) tags.push(custo + " Reiatsu");
    if (peso != null) tags.push(peso + " CCS");
    if (sustentado && custo != null && peso != null && d.kidoMaintenance) {
      tags.push(d.kidoMaintenance(custo) + " Reiatsu/turno", peso + " CC");
    }
    return { grau: complexidade, prof: "kido", tags: tags };
  }

  var CATS = {
    tr: {
      titulo: "Características Hollow", um: "característica", limite: 3,
      dica: "Todo Hollow começa com três características permanentes de 1d250, sem duplicatas. Os resultados seguem com o Arrancar. Use o maior bônus entre efeito básico, treino e evolução por característica. Some até +6 por teste.",
      f1: "Grupo", f2: null, sortear: true, prefixo: "#",
      linhas: function () {
        var d = dados(), G = d.GRUPOS_TR || [];
        return (d.TR || []).map(function (t) {
          return { i: t[0], nome: t[1], traco:true, sub: G[t[3]] || "", tags: [], efeito: t[2], desc: t[4], f1: G[t[3]] || "",
            icone: ico(function () { return SH_ICO.tr(t[3], t[1]); }) };
        });
      }
    },
    holTec: {
      titulo: "Técnicas Hollow", f1: "Categoria", prefixo: "Nº ",
      dica: "Registre o domínio aprendido e escolha qual grau usar. O estágio limita o domínio. Pesquisa I é conhecida desde a criação Hollow.",
      linhas: function () {
        return window.SHHollow ? SHHollow.tecnicas.map(function (t) {
          return { i: t.id, nome: t.nome, sub: t.tipo + " · " + t.acao, f1: t.tipo,
            tags: [], efeito: t.efeito, desc: t.regra, hollow: t,
            cor: ico(function () { return SH_ICO.corHol(t.id, t.tipo); }) || undefined,
            icone: ico(function () { return SH_ICO.hol(t.id, t.tipo); }) || '<span class="cat-grau" aria-hidden="true">◆</span>' };
        }) : [];
      }
    },
    an: {
      titulo: "Anomalias Quincy", um: "anomalia", limite: 3,
      dica: "Só o Quincy de natureza Anômala tem anomalia (a Ordinária não tem). Quantidade no sorteio: 85% uma, 13% duas, 2% três. Raridade: 45% Comum, 30% Incomum, 15% Rara, 8% Épica, 2% Lendária. Pode ter até três anomalias da mesma raridade, inclusive Lendárias, Épicas ou Raras. Cada anomalia deve ter um número diferente.",
      f1: "Raridade", f2: "Origem", sortear: true, prefixo: "#",
      linhas: function () {
        return (dados().AN || []).map(function (a) {
          return { i: a[0], nome: a[1], sub: a[2], anomalia:true, pesoAn:a[10], tags: [a[10]?a[10]+" CCS ao ativar":"Passiva", a[7] === "A definir" ? "potencial a definir" : "potencial " + a[7] + (a[8] ? " até " + a[8] : "")],
            efeito: a[5], desc: a[4], extra: a[6] ? "Uso em mesa: " + a[6] : "",
            f1: a[2], f2: a[3] === "Recuperada" ? "Recuperada do manual" : "Reconstruída (proposta)", cor: RCOR[a[2]],
            icone: ico(function () { return SH_ICO.an(a[2]); }) };
        });
      }
    },
    gi: {
      titulo: "Técnicas de Gintō", um: "Gintō",
      dica: "Técnicas de Gintō aprendidas. Os tubos disponíveis ficam no bloco Gintō, acima.",
      f1: "Categoria", f2: "Poder", sortear: false, prefixo: "#",
      linhas: function () {
        var d = dados();
        return (d.GI || []).map(function (g) {
          var peso = d.kidoPeso && d.kidoPeso(g[7]);
          var mantido = /concentra[cç][aã]o/i.test(g[5]);
          return { i: g[0], nome: g[1], sub: g[3] + " · " + g[2], ginto: { poder: g[6], complex: g[7], peso: peso, energia: g[9], tubos: g[10], mantido: mantido },
            tags: ["Poder " + g[6], "Complexidade " + g[7], peso && peso + " CCS", g[8], g[9] + " de carga base", g[10] + (g[10] === 1 ? " tubo" : " tubos") + " mín.", g[11], g[12], mantido && peso ? peso + " CC de sustentação" : ""].filter(Boolean),
            efeito: g[5], desc: "", f1: g[3], f2: "Poder " + g[6], cor: GCOR[g[3]],
            icone: ico(function () { return SH_ICO.gi(g[3], g[6], g[0]); }) };
        });
      }
    },
    fb: {
      titulo: "Técnicas Fullbring", um: "técnica",
      dica: "As 150 técnicas do catálogo Fullbringer. Cada cartão indica Reiatsu, CCS e o peso de CC se o efeito for sustentado.",
      f1: "Grau", f2: "Categoria", sortear: false, prefixo: "#",
      linhas: function () {
        var d = dados();
        return (d.FB || []).map(function (t) {
          var p = d.fbParametros(t[3], t[0]);
          return { i: t[0], nome: t[1], sub: "Grau " + t[3] + " · " + t[4], fullbring: { nivel: t[3], peso: p.peso },
            tags: [p.custo + " Reiatsu", p.peso + " CCS", p.movimento ? "Ação de Movimento" : p.peso + " CC se sustentada"],
            efeito: p.movimento || t[2], desc: t[5], f1: "Grau " + t[3], f2: t[4], cor: FBCOR[t[3]],
            icone: ico(function () { return SH_ICO.fb(t[4], t[3]); }) };
        });
      }
    },
    zanjutsu: arte("Técnicas de Zanjutsu", "ZANJ"),
    hakuda: arte("Técnicas de Hakuda", "HAKU"),
    hoho: arte("Técnicas de Hohō", "HOHO"),
    hado: {
      titulo: "Hadō", dica: "Feitiços ofensivos.", f1: "Classificação", f2: "Poder", kido: true, prefixo: "Nº ",
      linhas: function () {
        var d = dados(), X = d.HADOX || [];
        return (d.HADO || []).map(function (h) {
          var x = X[h[0] - 1] || [];
          return Object.assign(dadosKido(h[3], h[4], h[5], d.hadoMantido(h[0])), { i: h[0], nome: h[1], sub: h[2] + (x[1] ? " · " + x[1] : ""),
            efeito: efeitoKido("hado", h[0], h[6]), desc: x[2], extra: x[3], f1: h[2], f2: "Poder " + h[3],
            icone: ico(function () { return KIDO.icon("hado", h[0], x[1]); }) });
        });
      }
    },
    bakudo: {
      titulo: "Bakudō", dica: "Feitiços de contenção, defesa e utilidade.", f1: "Classificação", f2: "Poder", kido: true, prefixo: "Nº ",
      linhas: function () {
        var d = dados();
        return (d.BAKUDO || []).map(function (b) {
          return Object.assign(dadosKido(b[3], b[4], b[5], b[12] === "Necessária"), {
            i: b[0], nome: b[1], sub: b[2] + " · " + b[6], efeito: efeitoKido("bakudo", b[0], b[7]),
            desc: [b[11], b[13]].filter(Boolean).join(" "), extra: b[14], f1: b[2], f2: "Poder " + b[3],
            icone: ico(function () { return KIDO.icon("bakudo", b[0], b[6]); }) });
        });
      }
    },
    kaido: {
      titulo: "Kaidō", dica: "Feitiços de cura e fortalecimento.", f1: "Categoria", f2: "Poder", kido: true, prefixo: "Nº ",
      linhas: function () {
        var d = dados();
        return (d.KAIDO || []).map(function (k) {
          var p = num(k["Poder"]), c = num(k["Complexidade"]);
          var categoria = String(k["Categoria"] || "").replace(/\.$/, "");
          return Object.assign(dadosKido(p, c, k["Atributo principal de execução"], k.Manutenção === "Necessária."), {
            i: k.n, nome: k.nome, sub: categoria, efeito: efeitoKido("kaido", k.n, k.Descrição),
            desc: [k["Funcionamento sistemático"], k.Resolução].filter(Boolean).join(" "), extra: k.Limitações,
            f1: categoria, f2: "Poder " + p,
            icone: ico(function () { return KIDO.icon("kaido", k.n, k["Categoria"]); }) });
        });
      }
    }
  };
  var ORDEM = ["tr", "holTec", "an", "gi", "fb", "zanjutsu", "hakuda", "hoho", "hado", "bakudo", "kaido"];

  var cache = {};
  function linhas(k) {
    if (!CATS[k]) return [];
    var l = cache[k];
    if (l && l.length) return l;
    l = CATS[k].linhas();
    var m = {}; l.forEach(function (r) { m[r.i] = r; }); l.por = m;
    if (l.length) cache[k] = l;
    return l;
  }
  function achar(k, i) { var l = linhas(k); return l.por ? l.por[i] : null; }

  function tagsDaFicha(r, f, item) {
    if (!r.hollow) return r.tags;
    var t = r.hollow, g = SHHollow.grauUsado(t, f, item);
    return g ? [SHHollow.nomeGrau(g)].concat(t.niveis[g - 1]) : ["Indisponível no estágio atual"];
  }
  function tagHtml(tags) {
    return tags.map(function (t) { return "<i>" + esc(t) + "</i>"; }).join("");
  }
  function grausHtml(teto, atual, auto) {
    var opcoes = auto ? '<option value="0">' + esc(auto) + '</option>' : "";
    return opcoes + SHHollow.graus.slice(1, teto + 1).map(function (nome, i) {
      var g = i + 1;
      return '<option value="' + g + '"' + (atual === g ? " selected" : "") + '>Grau ' + nome + '</option>';
    }).join("");
  }
  function seletorGrau(r, f, item, caminho) {
    var max = SHHollow.nivel(r.hollow, f), teto = SHHollow.dominio(r.hollow, f, item);
    if (!max) return "";
    var grau = item.grau ? SHHollow.grauUsado(r.hollow, f, item) : 0;
    return '<label class="fx-f cat-n"><span>Domínio aprendido</span><select data-b="' + caminho +
      'dominio" data-t="n" data-min="0" data-max="' + max + '">' + grausHtml(max, item.dominio ? teto : 0, "Pelo estágio (registro antigo)") +
      '</select></label><label class="fx-f cat-n"><span>Grau de execução</span><select data-b="' + caminho +
      'grau" data-t="n" data-min="0" data-max="' + teto + '">' + grausHtml(teto, grau, "Maior domínio disponível") + '</select></label>';
  }
  function atualizarGrauHollow(f, idx) {
    var item = f.cat.holTec[idx], el = $("hol-tags-" + idx);
    if (el && item) el.innerHTML = tagHtml(tagsDaFicha(achar("holTec", item.i), f, item));
  }
  function motivoHollow(r, f) {
    if (!SHHollow.nivel(r.hollow, f)) return "Disponível em " + SHHollow.acesso(r.hollow) + ".";
    var requisito = r.hollow.ceroMin;
    var cero = f.cat.holTec.find(function (it) { return it.i === 1; });
    if (requisito && (!cero || SHHollow.dominio(achar("holTec", 1).hollow, f, cero) < requisito)) {
      return "Registre o Cero fundamental com domínio de grau " + SHHollow.graus[requisito] + " ou superior.";
    }
    return "";
  }
  function motivoFullbring(r, f) {
    return SHHollow.graus.indexOf(r.fullbring.nivel) > SHHollow.graus.indexOf(f.d.fb.dominio)
      ? "Requer Manipulação da Alma da Matéria " + r.fullbring.nivel + "." : "";
  }
  function parametros(r, f, it, contexto) {
    if (r.traco) {
      if (f.raca==="Shinigami" && !f.d.vaiz.hollowficado) return ["Inativa sem Hollowficação."];
      var dicas=[], mc=contexto.mod(contexto.attrEfetivo(f,"con"));
      if (/\bCD\b/.test(r.efeito) && r.i!==183 && r.i!==110) dicas.push("CD de resistência "+(11+mc)+".");
      if (/\bME\b/.test(r.efeito)) dicas.push("Mod. Espírito "+contexto.mod(contexto.attrEfetivo(f,"esp"))+".");
      if (/\bMC\b/.test(r.efeito)) dicas.push("Mod. Controle "+mc+".");
      if (/1 CC\./.test(r.efeito)&&contexto.cc<=f.res.con.a) dicas.push("Sem CC livre para sustentar outra manifestação.");
      if (r.i===84 || r.i===183) dicas.push("Incluída na calculadora de pressão.");
      return dicas;
    }
    if (r.anomalia) {
      if(f.raca!=="Quincy" || f.d.qn.nat!=="Anômalo")return ["Inativa nesta natureza."];
      var avisosAn=[], mc=contexto.mod(contexto.attrEfetivo(f,"con"));
      var cdAn=r.efeito.match(/CD \((\d+) \+ MC\)/);
      if(cdAn)avisosAn.push("CD de resistência "+(Number(cdAn[1])+mc)+".");
      if(r.pesoAn>contexto.ccs)avisosAn.push("CCS insuficiente para ativar. Passivos continuam disponíveis.");
      return avisosAn;
    }
    if (r.hollow) {
      var g = SHHollow.grauUsado(r.hollow, f, it);
      var linha = g && r.hollow.niveis[g - 1];
      var avisos = [motivoHollow(r, f)];
      if (linha && Number.parseInt(linha[1], 10) > contexto.ccs) avisos.push("CCS insuficiente para executar neste grau.");
      if (r.i === 11) avisos.push("A execução exige Ressurreição ou Segunda Etapa ativa.");
      return avisos.filter(Boolean);
    }
    if (r.fullbring) {
      return [motivoFullbring(r, f), r.fullbring.peso > contexto.ccs ? "CCS insuficiente para ativar." : ""].filter(Boolean);
    }
    if (r.ginto) {
      var t = r.ginto;
      var mc = contexto.mod(contexto.attrEfetivo(f, "con"));
      var mf = contexto.mod(contexto.attrEfetivo(f, "foc"));
      var dominio = it.dominio || 1;
      var bonus = dominio >= 5 ? 5 : dominio >= 2 ? 2 : 0;
      var custo = Math.ceil(t.energia * (dominio >= 3 ? 0.9 : 1));
      var cds = SHRacial.valores("gin", SHHollow.graus[t.complex], 1);
      var linhas = ["Execução: 1d20 + (" + (mc + bonus) + ") · acerto à distância: 1d20 + (" + mf +
        ") quando aplicável · CD resistida: " + (10 + mc + t.poder) + ".",
        "Carga por uso: " + custo + " · mínimo " + t.tubos + (t.tubos === 1 ? " tubo." : " tubos.")];
      if (cds.length) linhas.push(cds.map(function (v) { return v.join(" "); }).join(" · ") + ".");
      var peso = dominio === 5 ? Math.max(1, t.peso - 1) : t.peso;
      linhas.push("CCS para ativar no domínio atual: " + peso + ".");
      if (peso > contexto.ccsGinto) linhas.push("CCS insuficiente para ativar.");
      if (t.mantido && t.peso > contexto.cc - f.res.con.a) linhas.push("CC livre insuficiente para sustentar em conjunto com os efeitos já ocupados.");
      if (f.d.gin.tubos < t.tubos) linhas.push("Faltam tubos registrados para esta técnica.");
      if (f.d.gin.medirCarga && f.d.gin.carga < custo) linhas.push("Carga total registrada insuficiente.");
      return linhas;
    }
    return [];
  }
  function atualizarParametros(f, contexto) {
    document.querySelectorAll("[data-cat-param]").forEach(function (el) {
      var partes = el.dataset.catParam.split(":"), k = partes[0], it = f.cat[k][Number(partes[1])];
      var r = it && achar(k, it.i);
      if (!r) return;
      var conteudo = parametros(r, f, it, contexto).join(" ");
      if (el.textContent !== conteudo) el.textContent = conteudo;
      el.hidden = !conteudo;
    });
  }
  function resumoCarac(f, it) {
    if (!window.SHHollow) return "";
    var p = SHHollow.progresso(f, it);
    var gm = ["", " I", " II", " III"];
    if(it.i===84 || it.i===183) return "Treino "+p.treino+" · Corporal "+p.corporal+" · "+(it.i===84?"Resistência à pressão +"+Math.min(2,Math.max(1,p.bonus))+" até +4":"CD de pressão +1 até 17");
    return "Treino" + (p.treino ? gm[p.treino] : " inicial") + " · " +
      (p.corporal ? "Corporal" + gm[p.corporal] : "Sem aprimoramento corporal") +
      " · " + (p.bonus ? "+" + p.bonus + " em teste ligado à característica" : "Sem bônus de evolução");
  }

  /* ---------- cartão de um item escolhido (dentro da ficha) ---------- */
  function cartao(k, it, idx, f) {
    var C = CATS[k], r = achar(k, it.i), p = "cat." + k + "." + idx + ".";
    var media = window.SHFicha ? SHFicha.imagemHabilidade(it, p.slice(0, -1)) : "";
    if (!r) return '<article class="cat-it sem"><div class="cat-b"><span class="tag">' + esc(C.prefixo + (C.prefixo === "#" ? pad3(it.i) : it.i)) + '</span><h5>Entrada ' + esc(it.i) + '</h5><p class="fx-hint">Não achei essa entrada no catálogo carregado.</p></div>' +
      '<button type="button" class="fx-x" data-catdel="' + k + ":" + idx + '" aria-label="Remover">×</button>' + media + '</article>';
    var tags = tagsDaFicha(r, f, it);
    var fixo = k === "holTec" && r.i === 5 && f.raca === "Hollow" && f.d.hol.variacao !== "Arrancar";
    return '<article class="cat-it" style="--c:' + (r.cor || "var(--blood)") + '">' +
      '<div class="cat-ic">' + r.icone + '</div>' +
      '<div class="cat-b"><span class="tag">' + esc(C.prefixo + (C.prefixo === "#" ? pad3(r.i) : r.i)) + (r.sub ? " · " + esc(r.sub) : "") + '</span>' +
      '<h5>' + esc(r.nome) + '</h5>' +
      (C.kido ? '<p class="fx-hint fx-aviso" data-req-kido="' + r.grau + '"' +
        (window.SHFicha && SHFicha.grauDe(f.prof.kido) >= r.grau ? " hidden" : "") +
        '>Esse Kidō requer proficiência de grau ' + r.grau + '.</p>' : "") +
      (r.hollow ? seletorGrau(r, f, it, p) : "") +
      (tags.length ? '<div class="cat-tags"' + (r.hollow ? ' id="hol-tags-' + idx + '" aria-live="polite"' : "") + '>' + tagHtml(tags) + "</div>" : "") +
      ((r.hollow || r.ginto || r.fullbring || r.anomalia || r.traco) ? '<p class="fx-hint fx-aviso" data-cat-param="' + k + ":" + idx + '" hidden></p>' : "") +
      (r.ginto ? '<label class="fx-f cat-n"><span>Domínio individual</span><select data-b="' + p +
        'dominio" data-t="n" data-min="1" data-max="5">' + grausHtml(5, it.dominio || 1, "") + '</select></label>' : "") +
      (r.efeito ? '<p class="cat-ef">' + esc(r.efeito) + "</p>" : "") +
      ((r.desc || r.extra) ? '<details class="cat-d"><summary>Descrição completa</summary>' + (r.desc ? "<p>" + esc(r.desc) + "</p>" : "") + (r.extra ? '<p class="fx-hint">' + esc(r.extra) + "</p>" : "") + "</details>" : "") +
      (k === "tr" ? '<label class="fx-f cat-n"><span>Marcas de treino (0–6)</span><input type="number" inputmode="numeric" min="0" max="6" data-min="0" data-max="6" data-t="n" data-b="' +
        p + 'treino" value="' + (it.treino || 0) + '"></label><p class="fx-hint" data-resumo-carac="' + idx + '">' + esc(resumoCarac(f, it)) + '</p>' : "") +
      '<label class="fx-f cat-n"><span>Anotação</span><textarea class="fx-grow" rows="1" data-b="' + p + 'n" data-t="s" maxlength="300" placeholder="Seu uso, restrições, observações do mestre">\n' + esc(it.n) + '</textarea></label></div>' +
      (fixo ? "" : '<button type="button" class="fx-x" data-catdel="' + k + ":" + idx + '" aria-label="Remover ' + esc(r.nome) + '">×</button>') + media + '</article>';
  }
  function lista(k, f) {
    var a = (f.cat && f.cat[k]) || [];
    return a.length ? a.map(function (it, i) { return cartao(k, it, i, f); }).join("") :
      '<p class="fx-empty">' + (CATS[k].kido ? "Nenhum feitiço registrado." : "Nada escolhido ainda.") + "</p>";
  }
  /* limite de entradas: o Hollow tem 3 características; o Vaizard (Shinigami) tem até 2 */
  function limiteDe(k, f) {
    var C = CATS[k];
    if (k === "tr" && f && f.raca === "Shinigami") return 2;
    return C.limite;
  }
  function contagem(k, f) {
    var C = CATS[k], n = f.cat[k].length, lim = limiteDe(k, f);
    return lim ? n + " de " + lim : String(n);
  }
  /* seção completa: usada por fichas.js dentro do complemento racial */
  function secao(k, f, extra, embutido) {
    var C = CATS[k], vaiz = k === "tr" && f.raca === "Shinigami";
    var tag = embutido ? "div" : "section", cab = embutido ? "h5" : "h4";
    return '<' + tag + ' class="' + (embutido ? "fx-subsec" : "fx-sec") + '" data-cat="' + k + '"><' + cab + (embutido ? "" : ' class="st"') + '>' + esc(vaiz ? "Características Hollow do Vaizard" : C.titulo) + ' <span class="badge b-def" id="fx-catn-' + k + '">' + esc(contagem(k, f)) + "</span></h4>" +
      (k==="an"?'<p class="fx-hint" id="fxAnLimites" hidden></p>':"") +
      '<div class="cat-list" id="fx-cat-' + k + '">' + lista(k, f) + "</div>" +
      '<div class="cat-bar fx-noprint" id="fx-catbar-' + k + '">' + acoes(k, f) + "</div>" +
      '<p class="fx-hint">' + esc(vaiz ? "O Vaizard pode ter até duas características Hollow, sorteadas com 1d250 (sem duplicatas). Registre aqui as que o mestre liberou. Treino até +2 por característica, sem marcos corporais." : C.dica) + "</p>" + arquivo(k, f) + (extra || "") + "</" + tag + ">";
  }
  function arquivo(k, f) {
    var itens = f.catArquivo && f.catArquivo[k];
    if (!itens || !itens.length) return "";
    return '<details class="fx-regra"><summary>Entradas antigas excedentes</summary><ul class="plain">' + itens.map(function (r) {
      var entrada = achar(k, r.i);
      return "<li><b>" + esc(entrada ? entrada.nome : "#" + r.i) + "</b>" +
        (r.n ? " · " + esc(r.n) : "") + (r.img ? '<details><summary>Imagem arquivada</summary><img class="fx-arquivo-img" src="' + esc(r.img) + '" alt="" loading="lazy"></details>' : "") + "</li>";
    }).join("") + "</ul></details>";
  }
  function acoes(k, f) {
    var C = CATS[k], n = f.cat[k].length;
    var erro = motivoAdicionar(k, f);
    return (k === "an" && f.d.qn.nat !== "Anômalo" ? '<p class="fx-hint fx-aviso">Anomalias ficam inativas nesta natureza. Selecione Anômalo para registrar resultados.</p>' : "") +
      '<button type="button" class="go alt" data-catadd="' + k + '">' + (C.sortear ? "Registrar resultado do catálogo" : C.kido ? "+ Registrar " + C.titulo : "+ Escolher no catálogo") + '</button>' +
      (C.sortear && !erro && (k !== "an" || n === 0) ? '<button type="button" class="go alt" data-catroll="' + k + '">' +
      (k === "tr" ? (n === 0 ? (limiteDe(k, f) === 2 ? "Sortear as duas" : "Sortear as três") : "Sortear restantes") : "Sortear anomalias") + "</button>" : "");
  }
  function redesenhar(k, f) {
    var a = $("fx-cat-" + k); if (a) a.innerHTML = lista(k, f);
    var b = $("fx-catn-" + k); if (b) b.textContent = contagem(k, f);
    var bar = $("fx-catbar-" + k); if (bar) bar.innerHTML = acoes(k, f);
  }
  function texto(k, f) {
    var a = (f.cat && f.cat[k]) || [];
    if (!a.length) return "➤ N/A";
    if (k === "an" && f.d.qn.nat !== "Anômalo") return "➤ Anomalias registradas estão inativas nesta natureza.";
    return a.map(function (it) {
      var r = achar(k, it.i), C = CATS[k];
      if (!r) return "➤ " + C.prefixo + it.i;
      var dadosFicha = r.hollow ? tagsDaFicha(r, f, it) : k === "tr" ? [resumoCarac(f, it)] :
        (r.ginto || r.fullbring || r.anomalia) ? r.tags : [];
      if (window.SHFicha && (r.hollow || r.ginto || r.fullbring || r.anomalia || r.traco)) dadosFicha = dadosFicha.concat(parametros(r, f, it, SHFicha.contextoRacial(f)));
      return "➤ " + C.prefixo + (C.prefixo === "#" ? pad3(r.i) : r.i) + " " + r.nome + (r.sub ? " (" + r.sub + ")" : "") + (dadosFicha.length ? " [" + dadosFicha.join(" · ") + "]" : "") + (r.efeito ? " — " + r.efeito : "") + (r.anomalia && r.extra ? " " + r.extra : "") + (it.n ? " [" + it.n + "]" : "");
    }).join("\n");
  }

  /* ---------- sorteio ---------- */
  function ri(n) { return Math.floor(Math.random() * n); }
  function tem(f, k, i) { return ((f.cat && f.cat[k]) || []).some(function (x) { return x.i === i; }); }
  function motivoAdicionar(k, f, entrada) {
    var a = f.cat[k], C = CATS[k];
    if (k === "an" && f.d.qn.nat !== "Anômalo") return "Selecione a natureza Anômalo para registrar anomalias.";
    if (k === "tr" && f.raca === "Shinigami" && !f.d.vaiz.hollowficado) {
      return "Registre a Hollowficação para adicionar características.";
    }
    var lim = limiteDe(k, f) || (k === "fb" || k === "gi" ? linhas(k).length : 80);
    if (a.length >= lim) return "Limite de " + lim + " entradas atingido.";
    if (entrada && entrada.hollow) return motivoHollow(entrada, f);
    if (entrada && entrada.fullbring) return motivoFullbring(entrada, f);
    if (entrada && entrada.grau && window.SHFicha && SHFicha.grauDe(f.prof[entrada.prof || k]) < entrada.grau) {
      return (C.kido ? "Exige proficiência em Kidō de grau " : "Esta técnica exige proficiência de grau ") + entrada.grau + ".";
    }
    return "";
  }
  function sortear(k, f) {
    var l = linhas(k), pool = l.filter(function (r) { return !tem(f, k, r.i) && !motivoAdicionar(k, f, r); });
    if (!pool.length) return null;
    if (k === "an") {
      return achar(k, dados().sortearAnomalia(f.cat.an.map(function (r) { return r.i; })).numero);
    }
    return pool[ri(pool.length)];
  }
  function sortearOrigem(k, f) {
    if (motivoAdicionar(k, f) || (k === "an" && f.cat.an.length)) return;
    var dado = k === "an" ? ri(100) + 1 : 0;
    var total = k === "tr" ? limiteDe(k, f) - f.cat.tr.length : dado <= 85 ? 1 : dado <= 98 ? 2 : 3;
    var nomes = [];
    while (nomes.length < total) {
      var r = sortear(k, f);
      if (!r) break;
      f.cat[k].push({ i: r.i, n: "" }); nomes.push(r.nome);
    }
    return nomes.length ? (dado ? "1d100 = " + dado + " · " : "") + nomes.join(", ") : "";
  }

  /* ---------- janela do seletor ---------- */
  var modal = null, est = null;
  function fechar() { if (!modal) return; modal._casca.remove(); modal = null; est = null; document.removeEventListener("keydown", tecla); document.documentElement.classList.remove("fx-trava"); if (est0 && est0.onFechar) est0.onFechar(); est0 = null; }
  var est0 = null;
  function tecla(e) { if (e.key === "Escape") fechar(); }
  function opcoes(l, fn) { var s = {}, o = []; l.forEach(function (r) { var v = fn(r); if (v && !s[v]) { s[v] = 1; o.push(v); } }); return o; }
  function abrir(k, f, cb) {
    var C = CATS[k], l = linhas(k);
    est0 = cb || {};
    fechar0();
    est = { k: k, f: f, q: "", a: "", b: "", ate: 40, cb: cb || {} };
    /* o CSS da ficha só vale dentro de .fxs, então a janela leva um invólucro .fxs */
    var casca = document.createElement("div"); casca.className = "fxs";
    var tema = document.querySelector("#p-ficha"); if (tema && tema.getAttribute("data-tema")) casca.setAttribute("data-tema", tema.getAttribute("data-tema"));
    modal = document.createElement("div"); modal.className = "cat-wrap"; casca.appendChild(modal); modal._casca = casca;
    var oa = C.f1 ? opcoes(l, function (r) { return r.f1; }) : [], ob = C.f2 ? opcoes(l, function (r) { return r.f2; }) : [];
    modal.innerHTML = '<div class="cat-m" role="dialog" aria-modal="true" aria-label="' + esc(C.titulo) + '">' +
      '<header class="cat-mh"><h3>' + esc(C.titulo) + '</h3><button type="button" class="fx-x" data-cx="fechar" aria-label="Fechar">×</button></header>' +
      '<div class="cat-mt"><label class="fx-f cat-q"><span>Buscar</span><input type="search" id="catQ" placeholder="Nome, efeito ou descrição" autocomplete="off"></label>' +
      (C.f1 ? '<label class="fx-f"><span>' + esc(C.f1) + '</span><select id="catA"><option value="">Todos</option>' + oa.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + "</option>"; }).join("") + "</select></label>" : "") +
      (C.f2 ? '<label class="fx-f"><span>' + esc(C.f2) + '</span><select id="catB"><option value="">Todos</option>' + ob.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + "</option>"; }).join("") + "</select></label>" : "") +
      "</div>" +
      '<div class="cat-ms"><span id="catCnt"></span></div>' +
      '<div class="cat-mr" id="catRes"></div>' +
      '<footer class="cat-mf"><button type="button" class="go" data-cx="fechar">Concluir</button></footer></div>';
    document.body.appendChild(casca);
    document.documentElement.classList.add("fx-trava");
    document.addEventListener("keydown", tecla);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) { fechar(); return; }
      var b = e.target.closest("button"); if (!b) return;
      var x = b.getAttribute("data-cx");
      if (x === "fechar") fechar();
      else if (x === "mais") { est.ate += 40; desenhar(); }
      else if (b.hasAttribute("data-pick") && alternar(parseInt(b.getAttribute("data-pick"), 10))) desenhar(true);
    });
    var t; modal.querySelector("#catQ").addEventListener("input", function (e) { var v = e.target.value; clearTimeout(t); t = setTimeout(function () { est.q = norm(v.trim()); est.ate = 40; desenhar(); }, 120); });
    if ($("catA")) $("catA").addEventListener("change", function (e) { est.a = e.target.value; est.ate = 40; desenhar(); });
    if ($("catB")) $("catB").addEventListener("change", function (e) { est.b = e.target.value; est.ate = 40; desenhar(); });
    desenhar();
    setTimeout(function () { var q = $("catQ"); if (q && !window.matchMedia("(hover:none)").matches) q.focus(); }, 30);
  }
  function fechar0() { if (modal) { modal._casca.remove(); modal = null; document.removeEventListener("keydown", tecla); } }
  function alternar(i) {
    var f = est.f, k = est.k, a = f.cat[k], j = -1;
    a.forEach(function (x, n) { if (x.i === i) j = n; });
    if (j > -1) {
      if (k === "holTec" && i === 5 && f.raca === "Hollow" && f.d.hol.variacao !== "Arrancar") return false;
      a.splice(j, 1);
    } else {
      var erro = motivoAdicionar(k, f, achar(k, i));
      if (erro) { var el = $("catCnt"); if (el) el.textContent = erro; return false; }
      var item = { i: i, n: "" };
      if (k === "holTec" || k === "gi") item.dominio = 1;
      a.push(item);
    }
    if (est.cb.mudou) est.cb.mudou(k);
    return true;
  }
  function desenhar(manter) {
    if (!modal) return;
    var C = CATS[est.k], l = linhas(est.k), box = $("catRes"), st = box.scrollTop;
    if (!l.length) { box.innerHTML = '<p class="fx-empty">O catálogo ainda não carregou. Abra o Compêndio por inteiro (recarregue a página) e tente de novo.</p>'; $("catCnt").textContent = ""; return; }
    var r = l.filter(function (x) {
      return (!est.a || x.f1 === est.a) && (!est.b || x.f2 === est.b) &&
        (!est.q || norm(x.nome + " " + x.efeito + " " + x.desc + " " + x.sub + " " + x.i).indexOf(est.q) > -1);
    });
    $("catCnt").textContent = r.length + " de " + l.length + " · " + (est.f.cat[est.k] || []).length + " na ficha";
    box.innerHTML = r.slice(0, est.ate).map(function (x) {
      var on = tem(est.f, est.k, x.i), motivo = on ? "" : motivoAdicionar(est.k, est.f, x);
      var tags = tagsDaFicha(x, est.f);
      return '<article class="cat-r' + (on ? " on" : "") + '" data-i="' + x.i + '" style="--c:' + (x.cor || "var(--blood)") + '"><div class="cat-ic">' + x.icone + '</div><div class="cat-b">' +
        '<span class="tag">' + esc(C.prefixo + (C.prefixo === "#" ? pad3(x.i) : x.i)) + (x.sub ? " · " + esc(x.sub) : "") + "</span><h5>" + esc(x.nome) + "</h5>" +
        (tags.length ? '<div class="cat-tags">' + tags.map(function (t) { return "<i>" + esc(t) + "</i>"; }).join("") + "</div>" : "") +
        (x.efeito ? '<p class="cat-ef">' + esc(x.efeito) + "</p>" : "") +
        ((x.desc || x.extra) ? '<details class="cat-d"><summary>Descrição completa</summary>' + (x.desc ? "<p>" + esc(x.desc) + "</p>" : "") + (x.extra ? '<p class="fx-hint">' + esc(x.extra) + "</p>" : "") + "</details>" : "") +
        (motivo ? '<p class="fx-hint">' + esc(motivo) + '</p>' : "") +
        '</div><button type="button" class="go' + (on ? " alt" : "") + ' cat-pk" data-pick="' + x.i + '" aria-pressed="' + on + '"' + (motivo ? " disabled" : "") + ">" + (on ? "✓ Na ficha" : "Adicionar") + "</button></article>";
    }).join("") + (r.length > est.ate ? '<button type="button" class="go alt cat-mais" data-cx="mais">Mostrar mais (' + (r.length - est.ate) + ")</button>" : "") + (!r.length ? '<p class="fx-empty">Nada encontrado com esses filtros.</p>' : "");
    if (manter) box.scrollTop = st;
  }

  window.SHCat = { parametros:parametros, tagsDaFicha:tagsDaFicha, CATS: CATS, ORDEM: ORDEM, linhas: linhas, achar: achar, secao: secao, lista: lista, redesenhar: redesenhar, texto: texto,
    resumoCarac: resumoCarac, atualizarParametros: atualizarParametros, atualizarGrauHollow: atualizarGrauHollow, sortearOrigem: sortearOrigem, limiteDe: limiteDe, abrir: abrir, fechar: fechar, tem: tem, limpar: function () { cache = {}; } };
})();
