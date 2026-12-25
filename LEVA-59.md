# HeartSoul · Leva 59 · Correções visuais e ícones

Base: v58. Regras, dados e Firestore não mudaram.

## Bugs corrigidos
- Ficha, Recursos: o título Economia ia para baixo das moedas. Agora são três colunas (corpo, reservas, economia).
- Traço solto no canto esquerdo dos painéis.
- "undefined" na descrição de encantamentos sem efeito.
- Mapa de integridade: "CabeçaSem proteção" em uma linha só.
- Alinhamento da linha de peso no inventário.
- Antecedente sem descrição mostrava um painel vazio.
- Menu do compêndio no celular: o fim ficava atrás da barra inferior.
- Janelas de Energia e Transformações: rodapé no meio da tela; número interno "/ 58" no cabeçalho.
- Tema claro: cartão de Energia ilegível.
- Mesa no celular: o aviso de cena sem mapa aparecia cortado.

## Compêndio
- 13 capítulos que usavam o ícone genérico de livro ganharam ícone e cor próprios.
- Ícones para Aura, Mana, Fé, ações do turno, transformações, vínculos, pactos e outros.
- Subtítulos sem palavra-chave herdam o ícone do capítulo (antes era sorteado, inclusive cadeado).
- Tabelas: ícones nos cabeçalhos, números centralizados, linhas alternadas, cores de raridade, selos Sim/Não e primeira coluna fixa quando a tabela é larga (js/tables59.js).
- Ícones no menu, na busca, no sumário e nos botões Anterior/Próximo.
- Atalhos para os 8 grupos na página inicial; tabelas e listas na cor do capítulo.
- Armas do inventário usam ícone de espadas.
- Cabeçalho com cor e marca d'água do capítulo; cartões e grupos da página inicial com ícones.

Estilos novos em css/visual59.css. Ícones em js/icons.js. Cache do app atualizado para v66.
