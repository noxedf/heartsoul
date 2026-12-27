# HeartSoul v87 · Correções da ficha

- Editor: o HP de armadura por região volta a aparecer dentro dos campos.
- Perícia acima do teto: o aviso saiu de dentro do losango.
- Habilidades com dano sem modo definido não mostram mais "undefined".
- Barra fixa: reservas baixas aparecem em amarelo ou vermelho.
- Linha de cansaço sem "−0", com rótulos, em caixa discreta.
- Inventário: peso unitário e subtotal só quando há mais de uma unidade. Valor do consumível com rótulo.
- Ajustes de layout: "Grátis" sem quebra, traço fixo, dados de Mudança de Classe e seletor de imagem.

Publicação: substitua os arquivos do site. Regras e índices do Firebase não mudaram.

## Desempenho

- View: a rolagem calcula no máximo uma vez por quadro e só grava o que mudou. A barra fixa só é redesenhada quando os valores mudam.
- Editor: as caixas de texto crescem sem recalcular a página inteira, nos navegadores com suporte.
- Seções fora da tela são desenhadas só quando chegam perto.
- No celular, os brilhos de fundo e de ícones foram desligados.
- Atalhos de seção: a seção para logo abaixo do menu e o destaque acompanha a seção certa.
