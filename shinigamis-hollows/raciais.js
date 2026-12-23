/* Exibe na ficha os parâmetros das mesmas tabelas usadas pelo Compêndio. */
(function () {
  "use strict";

  var fontes = {
    criacao: ["regras", "Criação de ficha no nível 1"],
    kido: ["kido", "Kidō: aprendizado e domínio"],
    qn: ["quincys", "Identidade e natureza"], reishi: ["quincys", "Absorção de Reishi"],
    arma: ["quincys", "Armamentos espirituais"], blut: ["quincys", "Blut Vene e Arterie"],
    anhaben: ["quincys", "Blut Anhaben"], hir: ["quincys", "Hirenkyaku"],
    ran: ["quincys", "Ransōtengai"], letzt: ["quincys", "Letzt Stil"],
    voll: ["quincys", "Vollständig"], skl: ["quincys", "Sklaverei"],
    ausw: ["quincys", "Auswählen"], schrift: ["quincys", "Schrift"],
    gin: ["quincys", "Gintō — fundamentos"],
    zan: ["shinigamis", "Vínculo, Shikai e Bankai"], shikai: ["shinigamis", "Shikai: graus e benefícios"],
    bankai: ["shinigamis", "Bankai: graus e benefícios"], shin: ["shinigamis", "Gotei 13 e organizações"],
    vaiz: ["shinigamis", "Vaizards"], shunk: ["shinigamis", "Shunkō"],
    shinRac: ["shinigamis", "Habilidades raciais Shinigami"],
    artes: ["shinigamis", "Proficiências dos Shinigamis"],
    espiritoZan: ["shinigamis", "Espírito da arma"],
    academia: ["shinigamis", "Academia Shin'ō"],
    holHab: ["hollows", "Habilidades Hollow e Ceros"], holConsumo: ["hollows", "Consumo de almas"],
    holEvo: ["hollows", "Evolução e XP"], fbAncora: ["fullbringers", "Fullbring e âncora"],
    holCarac: ["hollows", "Aprimoramento das características"],
    arr: ["hollows", "Arrancars"], ress: ["hollows", "Ressurreição: graus e benefícios"],
    seg: ["hollows", "Segunda Etapa: graus e benefícios"],
    fbProg: ["fullbringers", "Progressão"], fbIndividual: ["fullbringers", "Fullbring individual: estágios e custos"],
    fbc: ["fullbringers", "Twin Soul: graus e benefícios"],
    fbTrans: ["fullbringers", "Transferência Anímica"], fbUso: ["fullbringers", "Resolução das técnicas Fullbring"]
  };

  function guiaLocal(k) {
    if (!window.spiritGuides || !window.spiritGuides[k]) return null;
    var template = document.createElement("template");
    template.innerHTML = window.spiritGuides[k];
    return template.content.firstElementChild;
  }
  function fonte(k) {
    if (window.spiritGuides) return guiaLocal(k);
    var f = fontes[k];
    return f ? document.querySelector('#p-' + f[0] + ' > .blk[data-t="' + f[1] + '"]') : null;
  }

  function guia(k, rotulo) {
    var original = fonte(k);
    if (!original) return "";
    var copia = original.cloneNode(true);
    copia.querySelectorAll(".ref, .tool, .gav-bar, script, button, input, select, textarea").forEach(function (el) { el.remove(); });
    copia.querySelectorAll("details.gav").forEach(function (el) {
      var corpo = el.querySelector(".gav-body");
      if (!corpo || !corpo.children.length) { el.remove(); return; }
      if (el.classList.contains("gav-tool")) { el.replaceWith.apply(el, Array.from(corpo.children)); return; }
    });
    copia.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });
    var titulo = copia.querySelector("h3");
    var estado = titulo ? Array.from(titulo.querySelectorAll(".badge")).map(function (b) { return b.outerHTML; }).join(" ") : "";
    if (titulo) titulo.remove();
    return '<details class="fx-regra"><summary>' + (rotulo || "Regras do Compêndio") + " " + estado + '</summary><div class="fx-regra-corpo">' +
      copia.innerHTML + '</div></details>';
  }

  var tabelas = {};
  function tabela(k, indice) {
    var chave = k + ":" + indice;
    if (tabelas[chave]) return tabelas[chave];
    var bloco = fonte(k), el = bloco && bloco.querySelectorAll("table")[indice];
    return el ? (tabelas[chave] = Array.from(el.rows, function (r) {
      return Array.from(r.cells, function (c) { return c.textContent.trim(); });
    })) : [];
  }
  function valores(k, grau, indice) {
    var rows = tabela(k, indice || 0);
    if (!grau || !rows.length) return [];
    var cab = rows[0], coluna = cab.indexOf(grau);
    if (coluna > 0) return rows.slice(1).map(function (r) { return [r[0], r[coluna]]; });
    var linha = rows.slice(1).find(function (r) { return r[0] === grau; });
    return linha ? linha.slice(1).map(function (v, i) { return [cab[i + 1], v]; }) : [];
  }
  var fx = {
    arma: ["arma", "grauArma"], anhaben: ["anhaben", "grau"], hir: ["hir", "grau"],
    ran: ["ran", "grau"], letzt: ["letzt", "grau"], voll: ["voll", "grau"], skl: ["skl", "grau"],
    gin: ["gin", "grau"]
  };
  function custoForma(r, contexto) {
    if (!/^(Ativação|Manutenção por turno|Sustentação)( \(% máx\.\))?$/.test(r[0]) || !/^\d+%$/.test(r[1])) return r;
    var custo = Math.max(5, Math.ceil(contexto.reiMax * parseInt(r[1], 10) / 100));
    return [r[0], r[1] + " · " + custo.toLocaleString("pt-BR") + " Reiatsu"];
  }
  function atributosForma(r, dados) {
    var escolhas = Array.from(new Set([dados.atrib1, dados.atrib2].filter(Boolean)));
    return [r[0], (r[1].charAt(0) === "+" ? "" : "+") + r[1] + (escolhas.length ? " · " + escolhas.join(" e ") : "")];
  }
  function divisoes() { return tabela("shin", 0).slice(1); }
  function avisoCcs(linhas, contexto) {
    var requisito = linhas.find(function (r) { return r[0] === "CCS exigida"; });
    if (requisito && Number(requisito[1]) > contexto.ccs) linhas.push(["CCS da ficha", contexto.ccs + " · abaixo do custo de ativação"]);
    return linhas;
  }
  function custosRaciais(linhas, contexto) {
    return avisoCcs(linhas.map(function (r) { return custoForma(r, contexto); }), contexto);
  }
  function modEfetivo(f, contexto, k) { return contexto.mod(contexto.attrEfetivo(f, k)); }
  function custoTurno(r, maximo, fator) {
    var n = Number.parseInt(r, 10);
    var custo = Math.max(5, Math.ceil(maximo * n / 100 * fator));
    return r + " · " + custo.toLocaleString("pt-BR") + " Reiatsu/turno" + (fator < 1 ? " com especialização" : "");
  }
  function manterForma(itens, contexto) {
    return custosRaciais(itens, contexto).concat([["Ação para liberar", "Principal"], ["CC da forma", "0"]]);
  }

  function resumoFormaShinigami(k, f, contexto) {
    var d = f.d, forma = d[k], bloco = fonte(k);
    if (k === "shikai" && forma.desbl !== "Sim") return [["Progressão", "Aguardando reconhecimento da Zanpakutō e a provação com o mestre."]];
    if (k === "bankai" && d.shikai.desbl !== "Sim") return [["Progressão", "Requer Shikai avançada."]];
    if (k === "bankai" && forma.desbl !== "Sim") return [["Progressão", "Requer materialização do espírito, provação e reconhecimento."]];
    if (k === "shunk" && !forma.grau) return [["Treinamento", "Hakuda e Kidō em grau 4 ou mais, Controle compatível e treinamento narrativo."]];
    if (k === "vaiz" && !forma.hollowficado) return [["Origem", "Registre a Hollowficação após o evento aprovado pelo mestre."]];
    if (k === "vaiz" && forma.desbl !== "Sim") return [["Progressão", "As características Hollow ficam disponíveis desde a Hollowficação. A máscara é liberada no domínio I."]];

    var atributos = k === "bankai" ? d.shikai : forma;
    var baseCusto = k === "vaiz" ? { reiMax: contexto.reiAntesMascara } : contexto;
    var linhas = valores(k, forma.grau).map(function (r) {
      return r[0].indexOf("Bônus") === 0 ? atributosForma(r, atributos) : custoForma(r, baseCusto);
    });
    if (bloco && bloco.dataset.acaoForma) linhas.unshift(["Ação para liberar", bloco.dataset.acaoForma]);
    if (bloco && bloco.dataset.ccForma) linhas.push(["CC da forma", bloco.dataset.ccForma]);
    var ccs = linhas.find(function (r) { return r[0] === "CCS exigida"; });
    if (ccs && Number(ccs[1]) > contexto.ccs) {
      linhas.push(["CCS da ficha", contexto.ccs + " · abaixo do custo de ativação"]);
    }
    if (k === "shikai") {
      linhas.push(["Aplicação do bônus", "Apenas em testes que usam diretamente a Zanpakutō liberada."]);
      var classes = (window.SH_DADOS.CLASSES_ZAN || []).filter(function (c) {
        return c[0] === forma.classe || c[0] === forma.sec;
      });
      linhas = linhas.concat(classes);
    }
    if (k === "bankai") linhas.push(["Origem do bônus", "Substitui a Shikai e usa os mesmos atributos."]);
    if (k === "shunk") {
      linhas.push(["Aplicação do bônus", "Apenas nos testes de Hakuda ou Hohō que usam Shunkō."]);
      if (contexto.grau(f.prof.hakuda) < 4 || contexto.grau(f.prof.kido) < 4) {
        linhas.unshift(["Proficiência exigida", "Hakuda IV e Kidō IV"]);
      }
    }
    if (k === "vaiz" && bloco) {
      var indice = ["", "I", "II", "III", "IV", "V"].indexOf(forma.grau);
      var marco = bloco.querySelector('[data-marco-vaizard="' + indice + '"]');
      if (marco) linhas.push(["Marco do domínio", marco.textContent.trim()]);
    }
    return linhas;
  }

  function resumo(k, f, contexto) {
    if (["shikai", "bankai", "shunk", "vaiz"].indexOf(k) !== -1) return resumoFormaShinigami(k, f, contexto);
    if (k === "shin") {
      var numero = f.d.shin.divisao.match(/\b(1[0-3]|[1-9])\b/);
      var divisao = numero && divisoes().find(function (r) { return r[0] === numero[1]; });
      return divisao ? [["Especialização da " + divisao[0] + "ª Divisão", divisao[1]]] : [];
    }
    if (k === "fb") {
      var grau = f.d.fb.bringer || f.d.fb.dominio;
      var partes = [["Bringer Light", "Grau " + grau + " · Ação de Movimento, uma vez por turno"]].concat(valores("fbProg", grau).filter(function (r) {
        return r[0] !== "Domínio" && r[0] !== "Marco de aprendizado";
      }).map(function (r) { return r[0] === "Reiatsu" ? [r[0], r[1] + " Reiatsu"] : r; }));
      var peso = partes.find(function (r) { return r[0] === "CCS"; });
      if (peso && Number(peso[1]) > contexto.ccs) partes.push(["CCS da ficha", contexto.ccs + " · escolha um grau mais baixo"]);
      return partes;
    }
    if (k === "fbc") {
      var afinidade = f.d.fb.estagio, poder = f.d.fbc;
      if (!afinidade) return [["Progressão", "Registre a afinidade anímica do Fullbring."]];
      if (afinidade === "Twin Soul") {
        return [["Domínio", poder.twin], ["Predominância", "Substitui a amplificação do Fullbring Completo."]].concat(
          manterForma(valores("fbc", poder.twin).map(function (r) {
            return r[0].indexOf("Bônus") === 0 ? atributosForma(r, poder) : r;
          }), contexto));
      }
      var partes = valores("fbIndividual", afinidade).filter(function (r) { return r[0] === "Manifestação"; });
      if (afinidade !== "Fullbring Latente") partes.push(["Manifestar ou recolher a forma básica", "Suporte · 0 Reiatsu"]);
      if (afinidade !== "Fullbring Completo") return partes;
      if (!poder.amplificacao) return partes.concat([["Amplificação do Completo", "Opcional · até +15% em dois atributos"]]);
      partes.push(atributosForma(["Amplificação do Completo", poder.amplificacao + "%"], poder));
      if (!poder.atrib1 && !poder.atrib2) partes.push(["Atributos da amplificação", "Escolha até dois com o mestre."]);
      return partes.concat(manterForma(valores("fbIndividual", afinidade).filter(function (r) {
        return ["Ativação", "Manutenção por turno", "CCS exigida"].indexOf(r[0]) !== -1;
      }), contexto));
    }
    if (k === "ress" || k === "seg") {
      if (!SHHollow.classeArrancar(f.d.hol.estagio)) return [["Origem", "Defina o estágio de origem do Arrancar."]];
      if (k === "ress" && !f.d.ress.grau) return [["Ressurreição", "Adquirida ao virar Arrancar, ainda selada. Registre domínio I ao aprender a liberar."]];
      if (k === "seg" && f.d.seg.desbl !== "Sim") return [["Progressão", "Conquista narrativa com o mestre, sem exigência fixa de nível ou XP."]];
      if (!f.d[k].grau) return [["Domínio", "Registre o grau conquistado."]];
      var linhas = SHHollow.valoresForma(k, f.d[k].grau).map(function (r, i) {
        if (i === 0) return atributosForma(r, f.d.ress);
        if (i !== 2 && i !== 3) return r;
        return custoForma([i === 2 ? "Ativação" : "Sustentação", r[1]], contexto);
      });
      avisoCcs(linhas, contexto);
      if (!f.d.ress.atrib1 || !f.d.ress.atrib2) linhas.push(["Atributos", "Registre dois atributos distintos no bloco Ressurreição."]);
      return linhas.concat([["Ação para liberar", "Principal"], ["CC da forma", "0"],
        ["Predominância", k === "seg" ? "Usa os atributos da Ressurreição e substitui seus bônus." : "Dura enquanto puder pagar a sustentação."]]);
    }
    if (k === "artes") {
      var grauHoho = contexto.grau(f.prof.hoho), shunpo = document.getElementById("shTable") || guiaLocal("shTable");
      var distancia = grauHoho && shunpo && shunpo.rows[grauHoho];
      return distancia ? [["Shunpo · Ação de Movimento", "+" + distancia.cells[1].textContent.trim() + " ao deslocamento"]] : [];
    }
    if (k === "blut") {
      var vene = f.d.blut.vene || (f.d.qn.linh === "Echt" ? "I" : ""), arterie = f.d.blut.arterie;
      var modos = [[vene, "Blut Vene", 0], [arterie, "Blut Arterie", 1]];
      var fator = contexto.especialQuincy(f, "Blut") ? 0.9 : 1;
      var linhas = modos.flatMap(function (m) {
        var v = valores("blut", m[0]);
        return v.length === 3 ? [[m[1] + " " + m[0], v[m[2]][0] + " " + v[m[2]][1] +
          " · sustentação " + custoTurno(v[2][1], contexto.reiMax, fator)]] : [];
      });
      if (linhas.length) linhas.push(["Ativar ou alternar", "Suporte; os dois modos são incompatíveis."]);
      if (vene === "V" && arterie === "V") linhas.push(["Domínio V nos dois modos", "Uma alternância instantânea por rodada antes de resolver o ataque, inclusive fora do turno."]);
      var tipo = f.d.blut.modo;
      if ((tipo === "Vene" && !vene) || (tipo === "Arterie" && !arterie)) {
        linhas.push(["Modo ativo", "Registre o grau aprendido de " + tipo + " para ativá-lo."]);
      }
      return linhas;
    }
    if (k === "reishi") {
      var ambiente = tabela("reishi", 1).find(function (r) { return r[0] === f.d.reishi.ambiente; });
      var m = ambiente ? Number(ambiente[1].replace(",", ".")) : 0;
      var mc = contexto.mod(contexto.attrEfetivo(f, "con"));
      var calcular = function (n) { return Math.max(0, Math.floor(n * m)).toLocaleString("pt-BR") + " Reiatsu"; };
      return [["Passiva · início do turno", calcular(2 + mc * 0.25)], ["Ativa · Suporte", calcular(5 + mc)],
        ["Concentrada · Principal", f.d.reishi.concentrada ? calcular(10 + 2 * mc) : "A aprender"],
        ["Recuperação", "Valores antes dos limites por rodada e bônus raciais."]];
    }
    if (k === "zan") {
      var faixa = tabela("zan", 0).slice(1).find(function (r) {
        var limites = r[0].split("–").map(Number);
        return f.d.zan.vinculo >= limites[0] && f.d.zan.vinculo <= (limites[1] === undefined ? limites[0] : limites[1]);
      });
      return faixa ? [["Estado do vínculo", faixa[1]]] : [];
    }
    if (k === "hol") {
      var i = SHHollow.estagios.indexOf(f.d.hol.estagio);
      var meta = SHHollow.metasXp[i];
      return [["Evolução racial", f.d.hol.variacao === "Arrancar" ? "Consome almas, mas não evolui pelo XP Hollow." :
        !meta ? "Vasto Lorde · melhorias raciais" : f.xpHollow.toLocaleString("pt-BR") + " / " +
          meta.toLocaleString("pt-BR") + " XP"], ["Características de criação", f.cat.tr.length + " de 3 · distintas e permanentes"],
        ["Ataque natural básico", "Principal · 1d20 + Mod. Força ou Destreza · dano 1d8 + o mesmo modificador, salvo técnica com dado próprio."]];
    }
    if (k === "qn") {
      var linhagens = ["Echt", "Gemischt"];
      var bloco = fonte("qn"), i = linhagens.indexOf(f.d.qn.linh);
      var cards = bloco ? bloco.querySelectorAll(".card") : [];
      var p = i >= 0 && cards[i] && cards[i].querySelector("p");
      var quincy = p ? [[f.d.qn.linh, p.textContent.trim()]] : [];
      if (f.d.qn.nat === "Ordinário") {
        quincy.push(["Ordinário", "+5 pontos livres iniciais e uma especialização natural"]);
        var especial = tabela("qn", 1).slice(1).find(function (r) { return r[0] === f.d.qn.especial; });
        if (especial) quincy.push(especial);
      }
      return quincy;
    }
    if (k === "ausw") {
      var indice = ["Fragmentado", "Redistribuição"].indexOf(f.d.ausw.variante);
      if (indice < 0) return [];
      var itens = valores(k, f.d.ausw.grau, indice);
      if (!itens.length) return itens;
      var variantes = [["30 m", "20%", "Descanso longo"], ["20 m", "5%", "3 turnos"]];
      var variante = variantes[indice];
      itens = custosRaciais([["Ativação", variante[1]], ["Alcance", variante[0]], ["Recarga", variante[2]]].concat(itens), contexto);
      return itens.concat(valores(k, f.d.ausw.grau, 2).map(function (r) { return ["Transferência · " + r[0], r[1]]; }));
    }
    if (k === "gin") {
      var ambiente = tabela("reishi", 1).find(function (r) { return r[0] === f.d.reishi.ambiente; });
      var m = ambiente ? Number(ambiente[1].replace(",", ".")) : 0;
      var mc = modEfetivo(f, contexto, "con");
      var carga = Math.floor(Math.max(0, (5 + mc) * m * (f.d.qn.linh === "Echt" ? 1.1 : 1)));
      return valores("gin", f.d.gin.grau).concat([
        ["CCS para Gintō", contexto.ccsGinto + (contexto.especialQuincy(f, "Gintō") ? " · inclui a especialização" : "")],
        ["Carga interna · Principal", Math.max(0, 10 + 2 * mc) + " por ação"],
        ["Carga ambiental", carga + " por minuto"],
        ["Reserva dos tubos", "Separada da Reiatsu pessoal. Respeite também o número mínimo de tubos."]
      ]);
    }
    if (!fx[k]) return [];
    var spec = fx[k], grau = f.d[k][spec[1]];
    if (k === "voll" && f.d.voll.desbl !== "Sim") return [["Progressão", "Registre o desbloqueio narrativo. Schrift não é requisito."]];
    var itens = valores(spec[0], grau, spec[2]);
    if (!itens.length) return itens;
    if (k === "arma") itens.unshift(["Heilig Bogen / Heilig Pfeil", "Manifestar o arco: Suporte. Disparo: Principal, 1d20 + Mod. Foco. Dano inicial de 1d8 + Mod. Foco."]);
    if (k === "hir") {
      var mv = Math.max(0, modEfetivo(f, contexto, "vel"));
      var controle = Math.max(0, modEfetivo(f, contexto, "con"));
      var fator = Number(f.d.hir.ambiente.replace(",", "."));
      var metros = (parseInt(itens[0][1], 10) + (mv + controle) / 4) * fator;
      itens.unshift(["Distância no ambiente", Math.floor(metros * (contexto.especialQuincy(f, "Hirenkyaku") ? 1.1 : 1)) + " m"]);
      itens = itens.map(function (r) { return r[0] === "Custo (% máx.)" ? custoForma(["Ativação", r[1]], contexto) : r; });
      itens.push(["Ação", "Movimento"]);
    }
    if (k === "voll" || k === "letzt") {
      itens = manterForma(itens, contexto);
      if (k === "voll") {
        var limite = itens.find(function (r) { return r[0] === "Duração estável"; });
        if (limite) itens.push(["Duração máxima com sobrecarga", Number(limite[1]) + 5 + " turnos"]);
      } else itens.push(["Após encerrar", "Perde os poderes raciais até recuperar-se pelo procedimento definido pelo mestre."]);
    }
    if (k === "anhaben") {
      itens = custosRaciais(itens, contexto).concat(valores("anhaben", grau, 1));
      if (f.d.blut.vene !== "V") itens.unshift(["Requisito", "Blut Vene V"]);
      itens.push(["Ativação e concentração", "Principal · 2 CC propostas; no grau V, também Reação uma vez por combate."]);
    }
    if (k === "ran") {
      var desconto = contexto.especialQuincy(f, "Ransōtengai") ? 0.9 : 1;
      itens = itens.map(function (r) { return r[0] === "Custo por turno" ? [r[0], custoTurno(r[1], contexto.reiMax, desconto)] : r; });
      itens.push(["Ação para ativar", grau === "V" ? "Suporte ou Reação" : "Suporte"]);
    }
    if (k === "skl") {
      if (f.d.voll.desbl !== "Sim" || ["III", "IV", "V"].indexOf(f.d.voll.grau) === -1) {
        itens.unshift(["Requisito de aprendizado", "Vollständig III ou superior."]);
      }
      itens.push(["Ação", "Principal e Vollständig ativo. No grau III ou superior, veja também a Reação contra projéteis."]);
    }
    return itens;
  }

  function mostrarResumo(el, k, f, contexto) {
    var linhas = resumo(k, f, contexto);
    el.hidden = !linhas.length;
    var chave = JSON.stringify(linhas);
    if (el.dataset.conteudo === chave) return;
    el.dataset.conteudo = chave;
    el.innerHTML = "";
    linhas.forEach(function (r) {
      var item = document.createElement("div");
      var termo = document.createElement("dt"), valor = document.createElement("dd");
      termo.textContent = r[0]; valor.textContent = r[1];
      item.append(termo, valor); el.append(item);
    });
  }

  window.SHRacial = { guia: guia, resumo: resumo, mostrarResumo: mostrarResumo, divisoes: divisoes, valores: valores };
})();
