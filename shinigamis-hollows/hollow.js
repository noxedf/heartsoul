/* Regras raciais compartilhadas entre o capítulo Hollow e a ficha. */
(function () {
  "use strict";

  var perfis = ["Hollow comum", "Gillian", "Adjuchas", "Vasto Lorde", "Menoscar", "Adjuchcar", "Vastocar"];
  var graus = ["", "I", "II", "III", "IV", "V"];
  var marcos = ["Gillian", "Adjuchas", "Vasto Lorde"];
  var marcasPorGrau = 3;
  var bonusCorporais = [0, 3, 4, 5];
  var categoriasAlma = [
    ["Humano comum", 75],
    ["Humano espiritualmente desperto", 100],
    ["Shinigami", 115],
    ["Quincy", 115],
    ["Fullbringer", 115],
    ["Hollow ou Arrancar", 150]
  ];
  var bonusGanancia = 10;
  var propriedadesForma = ["Bônus em dois atributos", "Dano espiritual das técnicas Hollow e da forma",
    "Ativação (% da Reiatsu máxima)", "Sustentação (% da Reiatsu máxima por turno)", "CCS exigida",
    "Redução de dano físico ou espiritual direto", "Desconto na ativação de técnicas Hollow e da forma",
    "Duração", "Técnicas ou aprimoramentos que pode desenvolver"];
  var formas = {
    ress: [
      ["12%", "+5%", "12%", "4%", "1", "5%", "—", "Enquanto sustentada", "1 técnica"],
      ["15%", "+8%", "11%", "4%", "1", "8%", "—", "Enquanto sustentada", "2 técnicas"],
      ["18%", "+12%", "10%", "3%", "2", "10%", "5%", "Enquanto sustentada", "3 técnicas"],
      ["22%", "+16%", "9%", "3%", "2", "12%", "8%", "Enquanto sustentada", "4 técnicas"],
      ["25%", "+20%", "8%", "2%", "3", "15%", "10%", "Enquanto sustentada", "5 técnicas"]
    ],
    seg: [
      ["25%", "+25%", "22%", "8%", "3", "15%", "10%", "Enquanto sustentada", "1 aprimoramento"],
      ["26%", "+27%", "21%", "7%", "3", "17%", "12%", "Enquanto sustentada", "2 aprimoramentos"],
      ["27%", "+30%", "20%", "7%", "4", "19%", "15%", "Enquanto sustentada", "3 aprimoramentos"],
      ["28%", "+32%", "18%", "6%", "4", "22%", "18%", "Enquanto sustentada", "4 aprimoramentos"],
      ["30%", "+35%", "16%", "5%", "4", "25%", "20%", "Enquanto sustentada", "5 aprimoramentos"]
    ]
  };
  var tecnicas = [
    {
      id: 1, nome: "Cero", tipo: "Ofensiva", acao: "Principal", acesso: [0, 1, 3, 5, 1, 3, 5],
      efeito: "O Hollow comprime a própria Reiatsu até formar um núcleo luminoso e a descarrega num feixe concentrado. O Cero fundamental concentra sua força em um alvo.",
      regra: "Ataque à distância com 1d20 + Mod. Foco. Trace uma linha desobstruída até o alvo e resolva a defesa normal. Some ao dano espiritual o Mod. Espírito, entre zero e o teto indicado no grau escolhido. O teto vale para o modificador. Bônus de outras origens seguem a regra geral.",
      niveis: [
        ["10 Reiatsu", "1 CCS", "15 m · 2d8 + Mod. Espírito (até +2)"],
        ["25 Reiatsu", "1 CCS", "20 m · 3d6 + Mod. Espírito (até +4)"],
        ["50 Reiatsu", "2 CCS", "25 m · 5d8 + Mod. Espírito (até +6)"],
        ["90 Reiatsu", "3 CCS", "35 m · 7d10 + Mod. Espírito (até +8)"],
        ["140 Reiatsu", "4 CCS", "45 m · 12d10 + Mod. Espírito (até +10)"]
      ]
    },
    {
      id: 2, nome: "Bala", tipo: "Ofensiva", acao: "Principal", acesso: [0, 0, 2, 5, 1, 3, 5],
      efeito: "Em vez de manter a pressão contínua de um feixe, o Hollow endurece uma porção pequena de Reiatsu e a dispara como projétil compacto. O Bala serve para atacar com uma reserva menor quando a potência de um Cero seria mais do que a situação exige.",
      regra: "Ataque à distância com 1d20 + Mod. Foco contra um alvo. Uma Ação Principal por disparo, até um Bala por turno. Resolve a defesa normalmente e causa o dano espiritual indicado na tabela, sem acrescentar Mod. Espírito.",
      niveis: [
        ["5 Reiatsu", "1 CCS", "12 m · 2d4"],
        ["12 Reiatsu", "1 CCS", "16 m · 3d4"],
        ["24 Reiatsu", "2 CCS", "20 m · 4d4"],
        ["45 Reiatsu", "3 CCS", "24 m · 5d6"],
        ["70 Reiatsu", "4 CCS", "30 m · 6d6"]
      ]
    },
    {
      id: 3, nome: "Hierro", tipo: "Defesa", acao: "Reação", acesso: [0, 0, 2, 5, 1, 3, 5],
      efeito: "Ao perceber que um golpe atravessou sua guarda, o Hollow adensa a energia na camada atingida. Hierro distribui o impacto pelo revestimento espiritual e preserva o corpo de parte do dano.",
      regra: "Declare após o acerto, antes de aplicar o dano. Gaste a Reação e a Reiatsu para reduzir um único ataque do tipo permitido no grau escolhido. Aplique a maior redução equivalente e arredonde o dano final para baixo. Condições e efeitos secundários do ataque seguem a resolução normal.",
      niveis: [
        ["10 Reiatsu", "1 CCS", "15% de redução · dano físico direto"],
        ["20 Reiatsu", "1 CCS", "20% de redução · dano físico direto"],
        ["35 Reiatsu", "2 CCS", "25% de redução · dano físico ou espiritual direto"],
        ["50 Reiatsu", "3 CCS", "30% de redução · dano físico ou espiritual direto"],
        ["70 Reiatsu", "4 CCS", "35% de redução · dano físico ou espiritual direto"]
      ]
    },
    {
      id: 4, nome: "Sonído", tipo: "Movimento", acao: "Movimento", acesso: [0, 0, 2, 5, 1, 3, 5],
      efeito: "Uma descarga curta de energia impulsiona o corpo por um trajeto contínuo. O praticante usa a velocidade para cortar ângulos, cruzar o terreno e se reposicionar antes que o adversário acompanhe seus passos.",
      regra: "Use uma vez por turno. A distância indicada é o total do Movimento, no lugar dos 5 m básicos, e pode ser repartida antes e depois de outras ações. Nos graus IV e V, a distância vertical indicada conta dentro do total e permite correr por uma superfície contínua, terminando em apoio estável. Para evitar detecção pelo som, teste 1d20 + Mod. Velocidade contra 1d20 + Mod. Foco do observador. Empates favorecem o observador. Esquivar ainda exige a Reação correspondente.",
      niveis: [
        ["10 Reiatsu", "1 CCS", "10 m no total"],
        ["17 Reiatsu", "1 CCS", "15 m no total"],
        ["25 Reiatsu", "2 CCS", "20 m no total"],
        ["40 Reiatsu", "3 CCS", "25 m no total · até 5 m por superfície vertical"],
        ["55 Reiatsu", "4 CCS", "30 m no total · até 10 m por superfície vertical"]
      ]
    },
    {
      id: 5, nome: "Pesquisa", tipo: "Percepção", acao: "Suporte", acesso: [1, 2, 3, 5, 2, 4, 5],
      efeito: "O Hollow abre a percepção para o fluxo de energia ao redor e lê a impressão que presenças e manifestações deixam no ambiente. Com domínio, consegue separar assinaturas próximas e reconhecer uma presença familiar.",
      regra: "Sinais manifestos são percebidos automaticamente no alcance. Para presenças ocultas, role 1d20 + Mod. Foco uma vez e compare com 1d20 + Mod. Controle de cada alvo. Empate favorece a ocultação. Barreiras que bloqueiam percepção espiritual interrompem a leitura. As informações descritas nos graus são cumulativas.",
      niveis: [
        ["5 Reiatsu", "1 CCS", "15 m · direção aproximada"],
        ["10 Reiatsu", "1 CCS", "25 m · posição aproximada"],
        ["20 Reiatsu", "2 CCS", "40 m · intensidade aproximada"],
        ["30 Reiatsu", "3 CCS", "60 m · reconhecimento de assinaturas conhecidas"],
        ["45 Reiatsu", "4 CCS", "80 m · distingue quem emite e onde se concentra a energia detectada"]
      ]
    },
    {
      id: 6, nome: "Garganta", tipo: "Travessia", acao: "Principal", acesso: [0, 0, 2, 5, 1, 3, 5],
      efeito: "O usuário abre uma fenda para um destino interplanar previamente visitado ou ancorado. O domínio melhora a estabilidade da passagem e permite que mais companheiros atravessem pelo mesmo caminho.",
      regra: "Sob ameaça ou interferência, teste 1d20 + Mod. Controle contra CD 15. Em caso de falha, o custo é gasto. A passagem abre no início do seu próximo turno e fecha no início do turno seguinte, salvo a extensão do grau V. Cada viajante gasta Movimento para atravessar voluntariamente, incluindo o conjurador. Selos interplanares impedem a abertura enquanto estiverem ativos.",
      niveis: [
        ["25 Reiatsu", "1 CCS", "Até 2 viajantes"],
        ["35 Reiatsu", "1 CCS", "Até 3 viajantes"],
        ["50 Reiatsu", "2 CCS", "Até 4 viajantes"],
        ["65 Reiatsu", "3 CCS", "Até 6 viajantes"],
        ["85 Reiatsu", "4 CCS", "Até 8 viajantes · fica aberta por mais 1 turno"]
      ]
    },
    {
      id: 7, nome: "Regeneração de alta velocidade", tipo: "Recuperação", acao: "Suporte", acesso: [0, 0, 2, 5, 0, 2, 5],
      efeito: "O corpo redireciona a própria Reiatsu para recompor tecidos atingidos. Em combate, é uma cura emergencial do próprio usuário e exige que ele ainda consiga agir.",
      regra: "Um uso entre descansos curtos ou longos. Calcule a cura sobre o HP máximo e arredonde para baixo, com mínimo de 1 HP se houver dano. Respeite o HP máximo. Reconstruir membros destruídos, órgãos vitais ou lesões na alma exige uma capacidade específica aprovada pelo mestre. Menoscar usa apenas a regeneração especial que uma característica própria eventualmente conceder.",
      niveis: [
        ["20 Reiatsu", "1 CCS", "5% do HP máximo"],
        ["30 Reiatsu", "1 CCS", "7% do HP máximo"],
        ["45 Reiatsu", "2 CCS", "9% do HP máximo"],
        ["60 Reiatsu", "3 CCS", "12% do HP máximo"],
        ["80 Reiatsu", "4 CCS", "15% do HP máximo"]
      ]
    },
    {
      id: 8, nome: "Negación", tipo: "Proteção", acao: "Principal", acesso: [0, 1, 3, 5, 1, 3, 5],
      efeito: "Um feixe fecha uma área em torno de um aliado voluntário e o separa temporariamente do combate. A proteção tem integridade própria e cria uma janela breve para a retirada.",
      regra: "Escolha um aliado no alcance. Dano externo atinge a barreira primeiro e o excedente da quebra chega ao aliado. O protegido fica isolado de ataques para fora. No próximo turno dele, pode gastar Movimento para sair no ponto livre e visível indicado pelo deslocamento da tabela, medido do ponto original. A barreira termina na saída, na quebra, quando a concentração cair ou no fim do próximo turno do conjurador. Some Mod. Controle à integridade, com mínimo total de 1.",
      niveis: [
        ["30 Reiatsu", "1 CCS · 1 CC", "12 m · 3d8 de integridade-base · retirada até 5 m"],
        ["45 Reiatsu", "1 CCS · 1 CC", "16 m · 4d8 de integridade-base · retirada até 7 m"],
        ["75 Reiatsu", "2 CCS · 2 CC", "20 m · 6d8 de integridade-base · retirada até 10 m"],
        ["105 Reiatsu", "3 CCS · 3 CC", "25 m · 8d8 de integridade-base · retirada até 12 m"],
        ["140 Reiatsu", "4 CCS · 4 CC", "30 m · 10d8 de integridade-base · retirada até 15 m"]
      ]
    },
    {
      id: 9, nome: "Caja Negación", tipo: "Contenção", acao: "Principal", acesso: [0, 0, 0, 0, 2, 4, 5],
      efeito: "A Caja abre um isolamento espacial em torno de outro Arrancar. A técnica separa temporariamente o alvo do combate e dá a ele oportunidades de romper a prisão.",
      regra: "Consuma uma Caja Negación e o custo de Reiatsu na tentativa. O alvo testa 1d20 + Mod. Vontade contra a CD do grau, somada a Mod. Controle do usuário. Em falha, fica isolado de interações e ataques externos até o fim do último turno indicado para ele. No fim de cada turno anterior ao último, pode repetir o teste. A quebra de concentração encerra o isolamento. O alvo retorna ao espaço original ou ao ponto livre mais próximo.",
      niveis: [
        ["50 Reiatsu + 1 Caja", "1 CCS · 1 CC", "Contato · CD-base 11 · 1 turno do alvo"],
        ["75 Reiatsu + 1 Caja", "1 CCS · 1 CC", "2 m · CD-base 12 · 1 turno do alvo"],
        ["105 Reiatsu + 1 Caja", "2 CCS · 2 CC", "2 m · CD-base 13 · até 2 turnos do alvo"],
        ["140 Reiatsu + 1 Caja", "3 CCS · 3 CC", "3 m · CD-base 14 · até 2 turnos do alvo"],
        ["175 Reiatsu + 1 Caja", "4 CCS · 4 CC", "4 m · CD-base 15 · até 2 turnos do alvo"]
      ]
    },
    {
      id: 10, nome: "Gran Rey Cero", tipo: "Ofensiva", acao: "Principal", acesso: [0, 0, 0, 0, 0, 3, 5], ceroMin: 2,
      efeito: "O Arrancar catalisa a descarga com o próprio sangue. O centro do feixe concentra a maior potência entre os Ceros do mesmo grau. A energia nas bordas também pode atingir criaturas alinhadas com o alvo principal.",
      regra: "Até dois usos por combate, contando todos os graus em conjunto. Trace a linha indicada e escolha um alvo principal alcançável nela. Role um ataque com 1d20 + Mod. Foco e resolva cada defesa separadamente. Role o dano espiritual uma vez e some o Mod. Espírito, com mínimo zero e o teto da tabela. Se só houver o alvo principal na linha, ele recebe todo o dano. Se houver outras criaturas alcançáveis, reserve metade para elas, arredondada para baixo, dividida igualmente entre elas e arredondada para baixo por criatura. O alvo principal recebe a outra metade, incluindo o ponto ímpar. Reparta antes de aplicar críticos, raspões e reduções. Cada criatura que escapar perde sua parcela, sem redistribuição.",
      niveis: [
        ["50 Reiatsu", "2 CCS", "Linha de 15 × 2 m · 5d6 + Mod. Espírito (até +2) no total"],
        ["75 Reiatsu", "2 CCS", "Linha de 20 × 2 m · 8d6 + Mod. Espírito (até +4) no total"],
        ["115 Reiatsu", "3 CCS", "Linha de 25 × 2 m · 10d8 + Mod. Espírito (até +6) no total"],
        ["185 Reiatsu", "4 CCS", "Linha de 30 × 3 m · 15d10 + Mod. Espírito (até +8) no total"],
        ["270 Reiatsu", "5 CCS", "Linha de 40 × 3 m · 24d10 + Mod. Espírito (até +10) no total"]
      ]
    },
    {
      id: 11, nome: "Cero Oscuras", tipo: "Ofensiva", acao: "Principal", acesso: [0, 0, 0, 0, 0, 3, 5], ceroMin: 2,
      efeito: "A Reiatsu da forma liberada é condensada em um feixe escuro e denso. O Oscuras concentra a força em um único ponto e exige que o Arrancar sustente a própria liberação.",
      regra: "Disponível durante Ressurreição ou Segunda Etapa. Ataque à distância com 1d20 + Mod. Foco. Some ao dano espiritual o Mod. Espírito, entre zero e o teto indicado no grau escolhido. A recarga começa após o disparo e termina após três turnos próprios completos, qualquer que tenha sido o grau usado.",
      niveis: [
        ["35 Reiatsu", "2 CCS", "20 m · 3d6 + Mod. Espírito (até +2)"],
        ["55 Reiatsu", "2 CCS", "25 m · 4d6 + Mod. Espírito (até +4)"],
        ["85 Reiatsu", "2 CCS", "30 m · 6d8 + Mod. Espírito (até +6)"],
        ["130 Reiatsu", "3 CCS", "35 m · 9d10 + Mod. Espírito (até +8)"],
        ["190 Reiatsu", "4 CCS", "45 m · 15d10 + Mod. Espírito (até +10)"]
      ]
    },
    {
      id: 12, nome: "Cero Doble", tipo: "Defesa", acao: "Reação", acesso: [0, 0, 0, 5, 0, 0, 5], ceroMin: 3,
      efeito: "O Hollow tenta envolver um Cero inimigo antes que a descarga se disperse no impacto. Se estabilizar a energia capturada, pode redirecioná-la contra outro alvo no turno seguinte.",
      regra: "O grau escolhido comporta um Cero fundamental de alvo único de grau igual ou inferior. Teste 1d20 + Mod. Controle contra o resultado do ataque, com empates a favor do atacante. A falha deixa o golpe seguir sem outra Reação. No sucesso, anule o golpe e guarde a descarga até o fim do próximo turno. Para devolver, use uma Principal, pague a CCS indicada e faça um ataque de Foco. O dano espiritual é metade do dano original rolado, limitado à rolagem indicada. A devolução não alimenta outro Doble. Recarga de um turno próprio completo após a tentativa.",
      niveis: [
        ["20 Reiatsu", "1 CCS na captura · 1 CCS na devolução", "Devolução até 12 m · limite 2d6"],
        ["35 Reiatsu", "1 CCS na captura · 1 CCS na devolução", "Devolução até 16 m · limite 3d6"],
        ["50 Reiatsu", "2 CCS na captura · 2 CCS na devolução", "Devolução até 20 m · limite 4d8"],
        ["75 Reiatsu", "3 CCS na captura · 3 CCS na devolução", "Devolução até 25 m · limite 6d8"],
        ["105 Reiatsu", "4 CCS na captura · 4 CCS na devolução", "Devolução até 30 m · limite 8d8"]
      ]
    }
  ];

  var estagios = ["Hollow", "Gillian", "Adjucha", "Vasto Lorde"];
  var classesArrancar = ["", "Menoscar", "Adjuchcar", "Vastocar"];
  var metasXp = [1000, 2000, 3500];
  function classeArrancar(estagio) { return classesArrancar[estagios.indexOf(estagio)] || ""; }
  function perfil(f) {
    var i = estagios.indexOf(f.d.hol.estagio);
    if (f.d.hol.variacao !== "Arrancar") return i < 0 ? undefined : i;
    return i >= 1 ? i + 3 : undefined;
  }

  function nivel(t, f) { return t.acesso[perfil(f)] || 0; }
  function grauUsado(t, f, item) {
    var teto = nivel(t, f);
    if (item && item.dominio) teto = Math.min(teto, item.dominio);
    return item && item.grau >= 1 ? Math.min(teto, item.grau) : teto;
  }
  function dominio(t, f, item) {
    return Math.min(nivel(t, f), item && item.dominio || 5);
  }
  function nomeGrau(g) { return "Grau " + graus[g]; }
  function valoresForma(chave, grau) {
    var forma = formas[chave], i = graus.indexOf(grau) - 1;
    return forma && forma[i] ? propriedadesForma.map(function (p, j) { return [p, forma[i][j]]; }) : [];
  }
  function acesso(t) {
    return perfis.filter(function (_, i) { return t.acesso[i]; }).join(", ");
  }

  function totalMarcos(f) {
    if(f.raca!=="Hollow") return 0;
    var p = perfil(f);
    return p === undefined ? 0 : p >= 4 ? p - 3 : p;
  }

  function treino(item) {
    return Math.max(0, Math.min(2, Math.floor((Number(item.treino) || 0) / marcasPorGrau)));
  }

  function progresso(f, item) {
    var corporal = (f.evolCarac || []).slice(0, totalMarcos(f)).filter(function (e) { return e.i === item.i; }).length;
    var treinado = treino(item);
    return {
      treino: treinado,
      corporal: corporal,
      bonus: Math.max(treinado, bonusCorporais[corporal])
    };
  }
  function xpAlma(espirito, categoria, anterior, parcela, ganancia) {
    var tipo = categoriasAlma[categoria];
    if (!tipo) return { ganho: 0, total: 0 };
    var esp = Math.max(1, Math.min(450, Math.floor(Number(espirito) || 1)));
    function pontos(percentual) {
      return Math.min(10000, Math.max(0, Math.round((Number(percentual) || 0) * 100)));
    }
    var inicio = pontos(anterior), fim = Math.min(10000, inicio + pontos(parcela));
    function acumulado(p) {
      return Math.floor(esp * tipo[1] * (ganancia ? 100 + bonusGanancia : 100) * p / 500000000);
    }
    return { ganho: acumulado(fim) - acumulado(inicio), total: acumulado(10000) };
  }

  window.SHHollow = {
    perfis: perfis, graus: graus, tecnicas: tecnicas, nivel: nivel, grauUsado: grauUsado, nomeGrau: nomeGrau, acesso: acesso,
    estagios: estagios, classesArrancar: classesArrancar, classeArrancar: classeArrancar, metasXp: metasXp, dominio: dominio,
    valoresForma: valoresForma,
    marcos: marcos, totalMarcos: totalMarcos, marcasPorGrau: marcasPorGrau, bonusCorporais: bonusCorporais, progresso: progresso,
    categoriasAlma: categoriasAlma, xpAlma: xpAlma
  };
})();
