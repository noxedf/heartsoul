# Verificações da versão 16

## Como reproduzir

A partir da raiz do projeto, com Node.js, jsdom, Playwright e @sparticuz/chromium instalados, execute os arquivos de teste individualmente ou rode o comando abaixo em um terminal Bash.

```sh
for suite in tests/*.cjs
do
  node "$suite" || exit 1
done
```

## Cobertura

- catalog.test.cjs verifica os 2.230 identificadores únicos dos três índices, os 1.029 registros dos catálogos espirituais e a presença dos nomes e custos de todos os Hadō, Bakudō e Kaidō de 1 a 99.
- spirits.test.cjs verifica as quatro raças, a variação Arrancar, os componentes de leitura e as imagens dos guias.
- unified.browser.cjs testa a leitura e a edição das fichas espirituais, os atalhos antigos, a criação de Arrancar, as quatro raças, o rascunho local, a importação, os cargos independentes, o painel, as duas coleções de personagens, favoritos, busca de Shakkahō sem acentos, registro no editor espiritual, combate, conflito entre edições, contagem de turnos, entrega de XP e itens, recuperação do rascunho e restauração da lixeira em outro documento. Verifica sete telas nas larguras de 320, 390 e 1.280 pixels.
- books.browser.cjs verifica a separação dos favoritos e do histórico da v14, a persistência de remoções e os links antigos de pesquisa.
- portal.browser.cjs testa a navegação em subpasta, a abertura e a troca dos três livros, resultados exclusivos por RPG e links antigos de técnicas nas larguras de 320, 390, 768 e 1.280 pixels.
- experience.browser.cjs e theme.browser.cjs cobrem login, edição, navegação por etapas e temas. offline.browser.cjs verifica o cache, a abertura da tela inicial e a busca local sem conexão.
- login.test.cjs, media.test.cjs, race-art.test.cjs e view.test.cjs verificam sessões simuladas, imagens e a visualização das fichas.

Os testes usam dados fictícios e respostas simuladas do Firebase. Não validam as permissões de contas reais, a configuração implantada, os índices remotos ou o comportamento de uma partida real com várias pessoas conectadas. Nenhum registro de produção foi lido ou alterado.
