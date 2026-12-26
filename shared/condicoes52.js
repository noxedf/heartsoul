window.Condicoes52 = {
  "sangue": {
    "name": "Sangramento",
    "attr": "constituicao",
    "zone": "local",
    "dur": [
      0,
      0,
      0,
      0
    ],
    "dice": [
      "1d4",
      "1d6",
      "1d10",
      "2d10"
    ],
    "recover": "0000",
    "rows": [
      "Escoriação · 1d4 por turno, sem penalidade.",
      "Ferida Moderada · 1d6 por turno e −1 em testes físicos.",
      "Ferida Grave · 1d10 por turno, −2 em testes físicos e metade do deslocamento.",
      "Hemorragia · 2d10 por turno e −4 em testes físicos. Teste Constituição imediatamente contra a CD do efeito. Falha causa inconsciência até atendimento. O sangramento continua."
    ],
    "notes": [
      "Cada região sangra separadamente. O dano ignora armaduras. Sem recuperação natural ou morte automática por contagem de rodadas. Estabilizar não interrompe a perda de sangue. Criaturas sem circulação funcional podem ser imunes.",
      "Medicina interrompe a condição com CD 10, 15, 20 ou 25, respectivamente, sem restaurar HP. Cauterização, habilidades e magias apropriadas também podem interrompê-la."
    ]
  },
  "paralisia": {
    "name": "Paralisia",
    "attr": "constituicao",
    "zone": "sistema",
    "dur": [
      2,
      3,
      3,
      2
    ],
    "dice": [],
    "recover": "1111",
    "rows": [
      "Formigamento · −2 em precisão manual, ataques à distância e conjurações gestuais precisas. Dura 2 rodadas.",
      "Dificuldade Motora · Metade do deslocamento e −2 nos testes físicos, inclusive Esquiva, Bloqueio e Parry. Aplique uma vez. Dura 3 rodadas.",
      "Paralisia Parcial · Por 3 a 4 rodadas, braços afetados não funcionam. Uma perna reduz o movimento à metade e impõe desvantagem na esquiva. Ambas impedem movimento e esquiva. Tronco impõe desvantagem em ações que o mobilizem. Cabeça dificulta a fala e impede conjuração verbal precisa. Outras funções permanecem.",
      "Paralisia Completa · Por 2 a 3 rodadas, não há ações físicas, defesa ativa de qualquer tipo, mesmo mental ou energética, nem revide físico. Passivas já ativas seguem suas regras. A vítima permanece consciente salvo exceção e pode tentar se recuperar."
    ],
    "notes": [
      "Teste Constituição ou, contra origem mental, Vontade. Tratamento e purificação dependem da origem."
    ]
  },
  "confusao": {
    "name": "Confusão e Desorientação",
    "attr": "vontade",
    "zone": "sistema",
    "dur": [
      2,
      3,
      3,
      4
    ],
    "dice": [],
    "recover": "1111",
    "rows": [
      "Distração · −1 em ataques, defesas, concentração e percepção por 2 rodadas.",
      "Desorientação · −2 em percepção e concentração por 3 rodadas. Ao escolher um alvo, role 1d4. Em 1, o mestre indica outro alvo válido ao alcance. Sem alternativa, desperdice a ação.",
      "Confusão Mental · Por 3 a 4 rodadas, não use técnicas complexas, ataques direcionados, preparações, transferência ou empréstimo de Suporte. Desvantagem em concentração. Ataques básicos, movimento e defesa continuam.",
      "Delírio · Por 4 a 6 rodadas, role 1d6 no início do turno. Use apenas ataques básicos e habilidades simples, pagando seus custos, salvo na lucidez. Defesa com desvantagem fora da lucidez."
    ],
    "notes": [
      "|1d6|Comportamento;1|Ataque o inimigo mais próximo;2|Ataque o aliado mais próximo;3|Ataque a criatura mais próxima;4|Fuja de uma ameaça imaginária;5|Fique imóvel;6|Lucidez e ações normais neste turno",
      "Fora da lucidez, habilidades complexas, preparadas, supremas ou sacrificiais estão indisponíveis. Use Vontade para origem mental, Foco para sensorial e Constituição para fisiológica."
    ]
  },
  "gelo": {
    "name": "Congelamento",
    "attr": "constituicao",
    "zone": "local",
    "dur": [
      2,
      3,
      4,
      0
    ],
    "dice": [],
    "recover": "0000",
    "rows": [
      "Calafrio · −1 em testes de Força, Destreza, Velocidade e Constituição por 2 rodadas.",
      "Membros Dormentes · Metade do movimento, −2 em testes físicos e desvantagem em precisão manual por 3 rodadas.",
      "Congelamento Parcial · Por 4 rodadas ou até descongelar, membros afetados ficam inutilizados. Uma perna reduz o movimento à metade e impõe desvantagem na esquiva. Ambas impedem movimento e esquiva. Tronco impõe desvantagem em testes físicos. Cabeça impede fala e conjuração verbal. Forçar a região causa 1d6 nela.",
      "Congelamento Total · Imóvel, sem ação física, defesa ativa ou revide. Teste Constituição ao fim de cada turno. Três falhas acumuladas antes de sair do nível IV causam morte."
    ],
    "notes": [
      "Só golpes físicos capazes de fragmentar a região e habilidades com essa propriedade podem despedaçá-la. Compare o dano líquido de um único golpe com o HP máximo regional.",
      "|Dano no golpe|Resultado;Abaixo de 25%|Dano normal;De 25% a menos de 50%|Fissuras;De 50% a menos de 75%|Constituição para evitar despedaçamento;75% ou mais|Despedaçamento automático",
      "Perde-se o membro despedaçado. Despedaçar cabeça ou tronco causa morte definitiva sem Margem Distante. Aquecimento, Calor apropriado e remoção mágica podem descongelar. Fogo ainda causa dano. Só teste recuperação natural se a fonte permitir."
    ]
  },
  "fogo": {
    "name": "Queimadura",
    "attr": "constituicao",
    "zone": "local",
    "dur": [
      2,
      3,
      4,
      0
    ],
    "dice": [
      "1d4",
      "1d6",
      "1d12",
      "2d12"
    ],
    "recover": "0000",
    "rows": [
      "Superficial · 1d4 por turno durante 2 rodadas. Extinção convencional simples.",
      "Dolorosa · 1d6 por turno, −1 em testes físicos e concentração por 3 rodadas.",
      "Carbonização Parcial · 1d12 por turno, −2 em testes físicos e concentração por 4 rodadas ou até extinção. Pode danificar equipamentos vulneráveis e deixar cicatrizes.",
      "Incineração · 2d12 por turno, −4 em testes físicos e desvantagem na concentração. A cada turno, teste Constituição contra a CD para evitar choque e inconsciência enquanto durar o choque."
    ],
    "notes": [
      "No fim de cada rodada, cada foco IV pode atingir uma única região adjacente. Após falha na resistência, aplique Queimadura II ali. A morte segue as regras de HP, sem prazo automático. Não há recuperação natural.",
      "Rolar no chão com sucesso em Velocidade reduz um nível. Abafar reduz um ou dois. Imersão apaga chamas convencionais. Água mágica, gelo e purificação dependem da potência e da natureza das chamas."
    ]
  },
  "veneno": {
    "name": "Envenenamento",
    "attr": "constituicao",
    "zone": "sistema",
    "dur": [
      3,
      5,
      0,
      0
    ],
    "dice": [
      "",
      "1d4",
      "1d8",
      "2d8"
    ],
    "recover": "0000",
    "rows": [
      "Náusea · −1 em testes físicos e concentração por 3 rodadas. Sem dano obrigatório.",
      "Febre · 1d4 por turno, −2 em testes físicos e mentais e −1 m de movimento por 5 rodadas.",
      "Colapso Orgânico · 1d8 por turno, −3 em testes físicos e mentais, metade do movimento. Após 3 turnos nesse nível, teste Constituição ou desmaie. Persiste até recuperação ou neutralização.",
      "Morte Lenta · 2d8 por turno, −5 em testes físicos e mentais, desvantagem na concentração. Teste Constituição ao final do turno sem a penalidade do próprio veneno. O veneno define a letalidade, as falhas e a neutralização. Três falhas consecutivas são referência para venenos letais, não uma regra universal."
    ],
    "notes": [
      "Dano no tronco salvo exceção. Venenos comuns admitem recuperação natural. Persistentes exigem tratamento. Outras propriedades incluem neurotóxica, hemotóxica, corrosiva, energética, espiritual e amaldiçoada. O mestre pode combiná-las.",
      "Antídoto básico reduz um nível de veneno comum. Avançado reduz dois quando compatível. Específico neutraliza o correspondente. Universal cobre os convencionais indicados e especial atua em toxinas sobrenaturais compatíveis. Nenhum deles restaura HP automaticamente."
    ]
  },
  "encanto": {
    "name": "Enfeitiçado",
    "attr": "vontade",
    "zone": "sistema",
    "dur": [
      5,
      3,
      3,
      3
    ],
    "dice": [],
    "recover": "0000",
    "rows": [
      "Fascinação · −2 para perceber, investigar ou identificar mentiras do encantador. Autonomia preservada, inclusive para reconhecer hostilidade. Dura 5 rodadas ou uma cena.",
      "Sugestão · Uma ordem simples por turno durante 3 a 5 rodadas. Vontade para recusar, com vantagem contra os próprios princípios. Perigo extremo provoca recusa automática.",
      "Dominação Parcial · Por 3 a 4 rodadas, teste Vontade no início do turno. Sucesso dá autonomia naquele turno e 20 natural liberta. Falha entrega a Ação Principal ao controlador, limitada a ataques básicos e habilidades simples. Movimento, Suporte e reações permanecem com a vítima.",
      "Dominação Absoluta · Por 3 a 5 rodadas ou enquanto sustentada, o controlador dirige todas as ações, defesas, revides, alvos e ativações, inclusive transformações, habilidades supremas e sacrificiais. Requisitos e custos continuam. Consequências permanentes sobrevivem ao fim do controle."
    ],
    "notes": [
      "Vontade ou Foco contra manipulação sensorial. A fonte define recuperação, dissipação e quebra por perda de concentração ou incapacidade do controlador. Para sustentações, sugira 0, 1, 2 ou 3–4 CCS por alvo conforme o nível. O mestre define o custo."
    ]
  },
  "pedra": {
    "name": "Petrificação",
    "attr": "constituicao",
    "zone": "local",
    "dur": [
      0,
      0,
      0,
      0
    ],
    "dice": [],
    "recover": "0000",
    "rows": [
      "Rigidez · −1 em Velocidade e −1 m de movimento. Reduza em 1 o dano físico na região afetada.",
      "Enrijecimento · −2 em testes físicos, metade do movimento e desvantagem na esquiva. Reduza em 3 o dano físico na região.",
      "Petrificação Parcial · Membros petrificados ficam inutilizados. Uma perna reduz o movimento à metade e impõe desvantagem na esquiva. Ambas impedem locomoção. Tronco impõe desvantagem física. Cabeça perde fala e sentidos afetados. A parte mineralizada reduz 8 de dano físico e é imune a Sangramento e Envenenamento local.",
      "Estátua · Vivo e inconsciente, sem ações, defesas, envelhecimento, respiração, alimentação, sono ou recuperação natural de recursos. Efeitos biológicos ficam suspensos."
    ],
    "notes": [
      "|Material|Redução de dano físico;Calcário|5;Pedra comum|10;Mármore|15;Granito|20;Cristal mágico|25;Mineral sobrenatural|30 ou mais",
      "Na estátua, uma região que chega a 0 HP após a redução é destruída. Destruir cabeça ou tronco causa morte definitiva. Reunir e reconstruir fragmentos antes de restaurar pode salvar membros.",
      "A fonte define a forma estática ou progressiva. Na progressiva, uma falha de resistência por rodada agrava um nível. Use Constituição contra transformação física ou Vontade contra origem espiritual ou amaldiçoada. Recuperação natural em I e II depende da origem, em III exige previsão explícita e em IV é impossível. Reversão por restauração, antídoto, ritual ou artefato específico."
    ]
  },
  "furia": {
    "name": "Enfurecido",
    "attr": "vontade",
    "zone": "sistema",
    "dur": [
      3,
      4,
      4,
      5
    ],
    "dice": [],
    "recover": "1111",
    "rows": [
      "Irritação · −1 em Foco e Vontade. Teste Vontade contra provocações para evitar resposta agressiva. Autonomia preservada por 3 rodadas.",
      "Fúria · +1 em Força, −2 em concentração e ataques à distância. Priorize o inimigo mais próximo. Sem Postura de Defesa por 4 rodadas.",
      "Frenesi · +2 em Força, +3 de dano físico corpo a corpo, −3 nas defesas ativas. Ataque a criatura mais próxima ou objetos se não houver criaturas. Sem concentração ou postura por 4 rodadas.",
      "Fúria Incontrolável · +4 em Força, +6 de dano físico corpo a corpo e desvantagem nas defesas ativas. Busque a criatura mais próxima sem distinguir aliados. Sem concentração ou recuperação voluntária de Estamina ou energia. Dura 5 rodadas."
    ],
    "notes": [
      "Em IV é obrigatório revidar sempre que possível, inclusive em cadeia, respeitando alcance e custos. Perca 5% da Estamina máxima no início de cada turno, arredondando para cima. Em zero, aplique colapso.",
      "Recupere com Vontade ou Constituição contra origem química ou fisiológica. Ignore a penalidade da própria fúria nesse teste. Intervenções calmantes e purificação podem ajudar. Fúria voluntária de classe depende das habilidades adquiridas."
    ]
  },
  "choque": {
    "name": "Eletrificado",
    "attr": "constituicao",
    "zone": "sistema",
    "dur": [
      2,
      3,
      3,
      0
    ],
    "dice": [
      "",
      "1d4",
      "2d6",
      ""
    ],
    "recover": "1110",
    "rows": [
      "Formigamento · −1 em Destreza, concentração e precisão manual por 2 rodadas.",
      "Contrações Musculares · 1d4 por turno, −2 em Destreza e concentração por 3 rodadas. Ações complexas exigem Constituição contra a CD da condição ou são perdidas.",
      "Sobrecarga Nervosa · 2d6 por turno durante 3 rodadas. Desvantagem em concentração, esquiva e aparo. Sem Suporte de precisão manual. Para se mover, teste Constituição. Se falhar, caia e perca o movimento.",
      "Parada Cardíaca · Inconsciência, sem ações ou defesas. Interrompa a concentração. No fim de cada turno, teste Constituição. Sucesso reduz para III. Com 20 natural ou margem de 10, remova. Três falhas acumuladas causam morte definitiva."
    ],
    "notes": [
      "Reanimação por Medicina, restauração adequada ou descarga estabilizadora pode intervir. Recuperar apenas HP não resolve. Adapte ao organismo, como uma pane em construtos. Somente descargas especiais descritas pela fonte alteram CC, CCS ou reservas."
    ]
  },
  "loucura": {
    "name": "Loucura",
    "attr": "vontade",
    "zone": "sistema",
    "dur": [
      0,
      0,
      0,
      0
    ],
    "dice": [],
    "recover": "0000",
    "rows": [
      "Paranoia Leve · −1 em Foco e Vontade. Uma vez por cena, teste Vontade se o mestre pedir para evitar interpretar algo inofensivo como ameaça. Dura uma cena. Descanso ou teste ao fim da cena.",
      "Alucinações · −2 em Foco e Vontade e desvantagem para distinguir ilusões. O mestre pode provocar uma alucinação por cena. Ações e recursos gastos continuam consumidos. Dura 1d4 cenas. Teste ao fim da cena ou trate.",
      "Delírio Persistente · −3 em testes mentais e sociais, desvantagem em concentração. O mestre estabelece uma crença falsa. Agir contra ela exige Vontade. Exige tratamento ou resolução da causa.",
      "Ruptura Mental · A cada turno role 1d6. Em 1–2, o mestre controla o turno. Em 3–4, fique incapacitado. Em 5, aja com −5 nas rolagens. Em 6, aja com lucidez. Com Sanidade positiva, teste Vontade ao fim da cena. Três falhas acumuladas tornam a condição permanente. Em zero, o mestre assume o controle e vale apenas a contagem diária."
    ],
    "notes": [
      "Só a fonte pode determinar perda de Sanidade. Não desconte Sanidade pela condição em si. Recupere sem penalidades da própria Loucura. O nível IV requer restauração mental ou narrativa. A incapacidade por Sanidade zero prevalece sobre o 1d6. Respeite as faixas específicas de Sanidade."
    ]
  },
  "sono": {
    "name": "Sonolência",
    "attr": "vontade",
    "zone": "sistema",
    "dur": [
      3,
      4,
      4,
      0
    ],
    "dice": [],
    "recover": "1111",
    "rows": [
      "Bocejo · −1 em Foco, Intelecto, concentração e percepção por 3 rodadas.",
      "Cansaço Profundo · −2 em Foco e Intelecto, −1 m de movimento e desvantagem em concentração. No início de cada turno, falha na resistência custa o Suporte. Dura 4 rodadas.",
      "Torpor · −3 em testes físicos e mentais, metade do movimento. No início do turno, falha custa a Ação Principal. Duas falhas consecutivas fazem dormir por uma rodada. Dura 4 rodadas.",
      "Sono Profundo · Inconsciente, sem ações, defesas ou revides. Interrompa sustentações com concentração. Não restaura recursos nem causa morte por contagem de falhas. Dano direto desperta imediatamente no nível II, sem perder o turno inteiro."
    ],
    "notes": [
      "Independe da Estamina. Constituição contra substâncias, gases e causas físicas. Vontade contra magia mental ou espiritual. Barulho intenso, ser sacudido ou sofrer dano contínuo podem conceder teste extra. Antídoto ou dissipação compatível podem remover."
    ]
  },
  "selo": {
    "name": "Desabilitado",
    "attr": "vontade",
    "zone": "sistema",
    "dur": [
      2,
      3,
      4,
      3
    ],
    "dice": [],
    "recover": "0000",
    "rows": [
      "Limitação Leve · Por 2 a 3 rodadas, suprima uma perícia, uma habilidade ativa ou uma propriedade de item, ou imponha −2 nos testes de um atributo.",
      "Bloqueio Parcial · Por 3 a 4 rodadas, suprima uma função, como sentido, Suporte, ataque à distância, passiva, defesa específica ou ativação de transformação.",
      "Supressão Maior · Por 4 a 5 rodadas ou enquanto sustentada, bloqueie uma categoria, como técnicas de Aura, magias de Mana, invocações de Fé, habilidades de classe ou raciais ativas, transformações, manipulação energética ou uso de um membro.",
      "Anulação Total · Por 3 a 5 rodadas, ou conforme selo condicional ou permanente, suprima habilidades, passivas, técnicas, manipulação, transformações e capacidades de classe compatíveis. Preserve atributos naturais, perícias aprendidas, ataques, movimento e defesas básicas."
    ],
    "notes": [
      "A natureza da fonte limita a supressão em todos os níveis. Um selo energético não remove asas biológicas. Encerre as sustentações afetadas e libere CCS sem reembolsar custos ou apagar a reserva. Constituição contra origem física, Vontade contra mental ou espiritual, Foco contra sensorial e Foco ou Vontade contra energética. A fonte define a recuperação."
    ]
  },
  "bencao": {
    "name": "Abençoado",
    "attr": "vontade",
    "zone": "sistema",
    "dur": [
      0,
      0,
      0,
      0
    ],
    "dice": [],
    "recover": "0000",
    "rows": [
      "Favor Leve · Por uma cena ou combate, sugira +1 em resistência, perícia ou testes de atributo, ou repetir um teste de sorte por cena e ficar com o melhor.",
      "Graça Protetora · Por um combate ou dia, sugira +2 em defesa, Resistência II, vantagem específica ou converter um crítico recebido em acerto normal uma vez por combate.",
      "Toque do Sagrado · Por um dia, missão ou arco, sugira +2 em modificadores específicos, Resistência III ou IV, imunidade específica, amplificação compatível ou habilidade exclusiva.",
      "Avatar Divino · A entidade define o prazo. Pode oferecer imunidades, manifestação de características, transformação, habilidades divinas ou proteção fatal dentro dos limites descritos."
    ],
    "notes": [
      "A fonte escolhe benefícios, não todos automaticamente. Pode ser divina, demoníaca, ancestral, espiritual, elemental, cósmica, natural ou dracônica. Normalmente dispensa resistência. Recuperação em 0 HP não impede morte em −10 HP sem proteção explícita ou ressurreição.",
      "Múltiplas bênçãos coexistem conforme as entidades. Para o mesmo benefício da mesma origem, use o maior. Origens distintas somam se compatíveis."
    ]
  },
  "maldicao": {
    "name": "Amaldiçoado",
    "attr": "vontade",
    "zone": "sistema",
    "dur": [
      0,
      0,
      0,
      0
    ],
    "dice": [],
    "recover": "0000",
    "rows": [
      "Mau Agouro · Sugira −1 em resistência ou testes específicos, azar ou repetir um sucesso por cena ficando com o pior. Purificação simples, condição ou prazo podem remover.",
      "Marca do Infortúnio · Sugira −2 em defesa, Vulnerabilidade II, erros críticos agravados, recuperação prejudicada, pesadelos ou marcas. Remova por magia, ritual ou destruição da fonte.",
      "Maldição Maior · Sugira −2 em modificadores específicos, drenagem, supressão, Vulnerabilidade III ou IV, redução de máximos, contágio ou transformação. Exige ritual avançado, entidade, artefato ou condição especial.",
      "Condenação · Pode impor −5 em modificadores específicos, deterioração física ou espiritual, perda de capacidades, transformação, hereditariedade, aprisionamento espiritual, morte sob condições específicas ou restrição à ressurreição. Remova por intervenção divina, ritual, missão ou condição excepcional."
    ],
    "notes": [
      "Escolha consequências compatíveis. Combine propriedades corporais, mentais, espirituais, energéticas, hereditárias, territoriais, condicionais, progressivas, vinculadas e conceituais. Maldições idênticas podem se agravar. Origens diferentes coexistem. Remover uma não encerra as demais.",
      "Bênçãos e maldições podem coexistir, entrar em conflito, suprimir uma à outra ou gerar manifestações próprias conforme suas fontes. Não há cancelamento automático por nível."
    ]
  }
};
