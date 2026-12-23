# Livro de Shinigamis & Hollows no HeartSoul v16

A versão integrada usa a raiz do pacote. Siga as instruções em [README do portal](../README.md) para publicar e atualizar o site completo.

As fichas ficam em **Minhas fichas**. O editor usa os cálculos e componentes desta pasta. A visualização e a gravação ficam em `../js/espiritual.js`. O perfil e o painel do mestre agora ficam no portal. Ao atualizar as regras, gere os dados das fichas com `scripts/catalogs.cjs` e depois os índices com `scripts/build-library.py` a partir da raiz.

## Histórico anterior à integração

As indicações de publicação, as rotas e as regras de versões antigas abaixo documentam o desenvolvimento do projeto original.

# Shinigamis & Hollows

Site do sistema de RPG de mesa Shinigamis & Hollows (Bleach). Página única em HTML, CSS e JavaScript, sem dependências para instalar.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie todos os arquivos desta pasta para a raiz dele.
2. Em **Settings > Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`.
3. Aguarde alguns minutos. O site abre em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

As fontes (Shippori Mincho, Hanken Grotesk e IBM Plex Mono) ficam na pasta `fonts/` e são declaradas com `@font-face` no topo de `design.css`; o site funciona offline.

## Conteúdo

A página **Kidō** traz os catálogos de Hadō, Bakudō e Kaidō (1 a 99), com filtros. Os dados ficam em `index.html`, nas listas `HADO`, `HADOX`, `BAKUDO` e `KAIDO`. As fórmulas e os efeitos de mesa usados pelo Compêndio e pelas fichas ficam em `kido-efeitos.js`.

As ilustrações vetoriais locais ficam em `art/`.


Tema preto e dourado (redesenho: coluna única centralizada, sem barra lateral no PC, índice do capítulo no topo). Imagens originais em azul ficam em art/originais/ Ícone e card incluídos em art/. Para prévias em redes sociais, substitua o valor relativo de og:image pela URL pública absoluta de art/share-card.jpg após publicar.

Banner e fundo atualizados com os novos cenários espirituais azul-noite e dourado. O card social permanece separado em art/share-card.jpg.

## Hollows (09/12/2026)

O catálogo de 250 características Hollow (lista `TR` em `index.html`) substituiu o de 150. O sorteio é 3#1d250, sem repetição de duplicatas. A página Hollows e Arrancars também traz a progressão até Arrancar, as habilidades universais, os Ceros e os Vaizards (propostas, ainda sem balanceamento).

## Fase 4 — Fullbringers (09/12/2026)

Nova página **Fullbringers** (`#fullbringers`, entre Hollows e Mundo de Bleach): tipo e âncora, progressão (Manipulação da Alma da Matéria, Afinidade Anímica, Twin Soul), Transferência Anímica, organizações, aprendizado racial, regras de revisão e o catálogo de 150 técnicas com busca e filtros (dados na lista `D`, dentro da própria página). Custos de Reiatsu foram omitidos de propósito. Home, rodapé, navegação e Novidades atualizados.


## Redesign visual, leva 1 (09/12/2026)

- `design.css` (novo, carregado por último) dá a cada seção a sua cor: Sistema azul, Kidō violeta, Regras turquesa, Hollows carmesim, Fullbringers verde, Mundo ametista, Fórum âmbar, Sobre rosa-sakura. As cores ficam no bloco "cores por seção" no topo do arquivo. O fundo (`bg.jpg`) é colorizado pela cor da seção.
- `art/hero/*.svg`: 8 imagens de abertura, uma por página. Elas aparecem no topo de cada página, nas capas dos cartões da home e no rodapé.
- Ícones e ilustrações do Kidō recoloridos por tipo: Hadō laranja, Bakudō azul, Kaidō verde.
- `tools/gerar-imagens.py` gera os SVG de `art/hero/`. Rode `python3 tools/gerar-imagens.py` na raiz do projeto para refazê-los.
- O bloco de CSS da navegação lateral foi movido do meio do `<body>` para o `<head>`, antes de `design.css`.

## Redesign visual, leva 2 (09/12/2026)

- Aspectos da Morte: 10 ícones coloridos em `art/aspectos/`, cada Aspecto com a sua cor.
- Fullbringers: três cartões ilustrados dos tipos (Objeto, Revestimento, Especial) com ícones em `art/fullbring/`.
- Evolução do Hollow: o anel e o título de cada estágio mudam de cor (osso, âmbar, carmesim, violeta).
- Kanji em marca d'água em cada seção, divisor ornamental acima da navegação entre páginas e faixa das quatro raças no título da home.
- Novo card de compartilhamento colorido, `art/share-card-cores.jpg`, já apontado em `og:image` e `twitter:image`. Depois de publicar, troque o endereço pelo seu endereço público, se ele for diferente.
- `tools/gerar-imagens-2.py` gera os ícones novos.

## Página Shinigamis separada (09/12/2026)

- Nova página **Shinigamis** (`#shinigamis`, no grupo Mundo, antes de Hollows). Ela recebeu todas as seções de Shinigami que estavam em Sistema de Jogo: habilidades, proficiências, Zanjutsu, Hakuda, Hohō, Shunkō, Zanpakutō, Shikai e Bankai, Academia, Gotei 13 e criação de personagem. O conteúdo não mudou, só de lugar.
- Sistema de Jogo ficou com os nove atributos e um bloco com atalhos para as páginas de cada raça. Home, rodapé, menu e Novidades foram atualizados.
- Cores: Shinigamis usa amarelo (`--c-shinigamis`). Sistema de Jogo passou a ser prata. O azul fica livre para os Quincies. Nas ilustrações, o orbe de Shinigami do Mundo de Bleach e o card de compartilhamento também viraram amarelos.

## Ícones do Kidō por código

`kido.js` desenha em SVG os selos de Hadō, Bakudō e Kaidō (substitui `art/kido-icons/` e `art/{hado,bakudo,kaido}.svg`) e cuida das partículas e animações.

## Gavetas, ícones e sorteio do tipo de Fullbringer (09/12/2026)

- `gavetas.js` (novo, carregado no fim do `<body>`): nas páginas Hollows e Fullbringers, cada subtítulo `<h4 class="st">`, cada sorteio/calculadora (`.tool`) e cada tabela solta vira uma gaveta (`<details>`) que abre e fecha. Os blocos só são movidos, então busca, filtros e botões continuam funcionando. Cada seção ganha os botões "Abrir todas" e "Fechar todas". No `<h4 class="st">` dá para usar `data-open` (gaveta já aberta) e `data-sub="..."` (resumo ao lado do título); `data-fora` num bloco solto o mantém sempre visível. Para usar em outra página, acrescente o id dela em `PAGINAS` no topo do arquivo.
- `icones.js` (novo, carregado no `<head>`): ícones desenhados por código. `SH_ICO.fb(categoria, grau)` dá um ícone por categoria de técnica Fullbring (7 categorias, com o grau em algarismo romano no canto). `SH_ICO.tr(grupo, nome)` dá um ícone por grupo de característica Hollow (11 grupos); nos Elementais o símbolo e a cor mudam conforme o elemento do nome (fogo, gelo, raio, água, vento, cristal, luz, sombra, onda).
- Página Fullbringers: novo sorteio **1d6 do tipo** (1 ou 4 Objeto, 2 ou 5 Revestimento, 3 ou 6 Especial), com dado animado e o cartão do tipo sorteado destacado em "Os três tipos".
- Correção: havia um `</div>` a mais no fim da página Fullbringers, que fechava o contêiner das páginas seguintes antes da hora. Foi removido.
- A classe `.ic` já existia no site (ícones do menu); os cartões com ícone usam `.card.tec`.
- Página Shinigamis: as 8 classificações de Zanpakutō (Corpo a Corpo, Elemental, Kidō, Controle, Ilusão, Suporte, Transformação, Especial) ganharam ícone na tabela do 1d8, via `SH_ICO.zan(nome)`.
- Sorteio do mestre (Shinigamis): ao sortear, aparece um card com o ícone da classificação principal (e o da secundária, se houver), as descrições, o elemento, a raridade e o espírito.

## Ícones dos elementos de Zanpakutō (09/12/2026)

- Os 12 elementos do 1d12 (Fogo, Água, Gelo, Vento, Terra, Eletricidade, Luz, Trevas, Natureza, Metal, Veneno, Elemento especial) ganharam ícone e cor nos chips da página Shinigamis, via `SH_ICO.el(nome)`. Glifos novos em `icones.js`: terra, natureza, metal e veneno.
- O card do "Sorteio do mestre" agora mostra, além das classificações, um bloco com o ícone e a descrição do elemento sorteado.
- Nos Hollows, os elementos Terra, Metal e Vegetal passaram a usar os glifos próprios (antes usavam cristal e regeneração).

## Página Quincys (09/12/2026), publicada por levas

Nova página **Quincys** (`#quincys`, no grupo Mundo, depois de Fullbringers), montada a partir do manual consolidado dos Quincys. Cor azul-celeste (`--c-quincys`), imagem de abertura `art/hero/quincys.svg` (gerada por `tools/gerar-imagens.py`), kanji 滅却師, cartões na home, no Sistema de Jogo e no Mundo de Bleach. As gavetas (`gavetas.js`) valem também para `p-quincys`.

- **Leva 1 (capítulos 1 a 8):** regras gerais (com as propostas separadas), linhagens Echt e Gemischt, sorteio 1d100 da natureza, natureza Ordinária e especializações, absorção de Reishi (com calculadora), armamentos espirituais e Seele Schneider, Blut Vene e Arterie, Blut Anhaben (proposta), Hirenkyaku (com calculadora) e Ransōtengai.
- Os selos Definido, Proposta e Pendente seguem o manual: o que ele marca como proposto ou a revisar ficou como Proposta ou Pendente.
- Os blocos novos entram antes do comentário `<!-- QUINCYS:FIM -->` dentro de `#p-quincys` em `index.html`.

- **Levas 2 a 4 (09/12/2026), refeitas a partir do manual:** § 9 Letzt Stil; § 10 Vollständig (com calculadora de custos e sobrecarga); § 11 Sklaverei (calculadora de energia); § 12 Auswählen; § 13 Schrift (sorteio 1d26 da letra); § 14 fundamentos dos Gintō (calculadora de CC, CCS e carga dos tubos); § 15 catálogo dos 100 Gintō, com busca e filtros por categoria, poder, complexidade, ativação e origem; § 16 as 150 anomalias, com sorteio (quantidade 85/13/2%, raridade 45/30/15/8/2%, sem duplicatas) e filtros por raridade, potencial e origem dos efeitos; § 17 hierarquia; § 18 pendências.
- Os dados dos 100 Gintō e das 150 anomalias foram extraídos do manual por programa (100 de 100 e 150 de 150, numeração 001–100 e 001–150). As 110 anomalias reconstruídas aparecem marcadas como proposta, como no manual.
- `icones.js` ganhou `SH_ICO.gi(categoria, poder)` (5 categorias de Gintō) e `SH_ICO.an(raridade)` (5 raridades).

## Quincys, leva 1 do redesign: ícones dos Gintō (09/12/2026)

- `icones-quincy.js` (novo, carregado no `<head>` logo depois de `icones.js`): `SH_ICO.gi(categoria, poder, numero)` desenha um ícone **próprio para cada um dos 100 Gintō** (antes eram só 5, um por categoria). Moldura exclusiva dos Quincys: anel com a cruz de quatro pontas nos pontos cardeais e cinco arcos de Poder que se acendem de 1 a 5. A cor segue a categoria (Ofensiva vermelha, Defensiva azul, Restritiva violeta, Utilitária dourada, Suporte verde). `SH_ICO.giCat(categoria)` dá o selo da categoria.
- O arquivo é **gerado** por `tools/gerar-icones-quincy.py`. Para mudar um desenho, edite o glifo no dicionário `GI` do script e rode `python3 tools/gerar-icones-quincy.py`. O dicionário `AN` já está reservado para a leva das anomalias.
- Catálogo de Gintō: cartão novo (ícone maior, nome, tradução, descrição e chips de Poder, Complexidade, ativação, consumo, tubos, alcance e duração) e **legenda clicável das 5 categorias** com contagem, sincronizada com o filtro de categoria.
- Página Quincys: faixa de números na abertura (100 Gintō, 150 anomalias, 4 formas superiores, 18 capítulos). Estilos no fim de `design.css`, bloco "Quincys — leva 1".
- Próxima leva: ícones das 150 anomalias.

## Revisão de organização — 10/12/2026

- Regras reúne os atributos, modificadores, níveis/XP espiritual, Reiatsu, recuperação por rodada, pressão espiritual, predominância, testes, ações/reações, defesa, críticos, concentração e propostas de dano/custos.
- Sistema de Jogo funciona como índice. Kidō permanece em uma página de catálogo vinculada a Shinigamis (para manter a consulta das 297 técnicas).
- Vaizards passa a integrar Shinigamis; o catálogo e o sorteio de características Hollow preservam seus IDs.
- As páginas raciais possuem visão geral e roteiro de desenvolvimento. Foram revisadas as descrições raciais, as 250 características Hollow e as 150 técnicas Fullbring, com separação entre conceito e efeito.
- Até 7 o modificador é −2, em 8 e 9 é −1. De 10 em diante, use piso((atributo − 10) ÷ 5). O teto permanente agora é 300 (+58) e o temporário é 450 (+88). O limite por nível é `10 + 3 × (nível − 1)`, acompanhando os 3 pontos recebidos por avanço até o nível 100.
- A criação usa `2d4 + 2` para cada atributo e `2d20 + Resistência inicial` para o HP. A ficha aplica as rolagens automaticamente e permite refazê-las no nível 1 mediante confirmação.
- Todos os 297 Kidō recebem custo de Reiatsu calculado por Poder e Complexidade, em uma matriz calibrada pela escala energética dos Gintō. Técnicas mantidas pagam 20% do custo-base por turno, arredondado para cima em múltiplos de 5.
- As anomalias Quincy não concedem mais aumentos no atributo bruto. Os antigos bônus fixos foram convertidos em bônus de teste equivalentes (+1 para cada 5 pontos), enquanto amplificações percentuais continuam temporárias e limitadas ao teto efetivo 450.
- O núcleo de combate foi balanceado: Reiatsu máxima `50 + Espírito × 5 + Nível × 5`, HP ganha de 5 a 15 pontos por avanço, CDs padrão usam 10 + modificador de execução + grau, redução normal para em 50% e cura/regeneração recebeu limites. As faixas de dano por Poder são somente uma régua aproximada para compreender a ordem de grandeza de cada Grau; não calculam, limitam ou modificam o dano individual das habilidades.
- As tabelas, efeitos originais dos catálogos e propostas pendentes permanecem. A revisão editorial não representa um rebalanceamento.

## Ficha, leva 1 (10/12/2026)

- `ficha.html`, `ficha.css`, `nuvem.js` e `fichas.js` foram refeitos no visual do compêndio (fundo e abertura coloridos por raça, tipografia e cartões iguais aos do site). `fichas.css` e `tema.css` saíram.
- Nada é guardado no navegador: as fichas ficam só no Firestore (`shFichas`); o único dado local é a sessão de login do próprio Firebase. Exportar/importar JSON continua, como arquivo.
- Telas: login, Meu perfil (nome, imagem, fichas, trocar senha) e editor. O perfil usa o mesmo documento `users/{uid}` do Never Heroes.
- Leva 2: Painel do Mestre (#mestre), só para contas com role master.
- Painel do Mestre: todas as fichas ao vivo, agrupadas por jogador, com busca, filtro por raça, ordem, tabela de atributos e botões de Dano, Cura, Reiatsu e XP (aplicados por transação). As suas fichas aparecem como NPCs e vilões. Não precisa mudar o `firestore.rules`.

## Ficha, leva 3: redesign de ficha, perfil e Painel do Mestre (10/12/2026)

- **Ficha:** cabeçalho de dossiê (retrato com cantoneiras, anel de nível que mostra o progresso de XP, kanji da raça em marca d'água, medidores de HP e Reiatsu com marcações de 10% e aviso de "ferido"/"caído"). Atributos viraram placas com modificador em hexágono, medidor até 300 e total em destaque. A barra de seções acompanha a rolagem e destaca a seção atual. Os IDs e `data-*` do editor não mudaram, então cálculos, rolagens, exportação e Discord seguem iguais.
- **Perfil:** abertura com avatar circular e números da conta; fichas em cartões com retrato, nível, estado (Ferido/Caído) e medidores; "Nova ficha" em cartão tracejado; bloco "Minha conta" com prévia da imagem.
- **Painel do Mestre:** resumo da mesa (fichas, jogadores, nível médio, feridos, caídos e barra de raças), barra de filtros fixa com busca, chips de raça com contagem, ordem e modo (cartões/tabela). Cartões de combate com borda da cor da raça, ações coloridas (Dano, Cura, ± Rei, + XP) e estados Ferido (HP ≤ 30%) e Caído (HP 0). A tabela tem cabeçalho fixo, minibarras de HP/Reiatsu e linhas por estado.
- Estilos no fim de `ficha.css` (bloco "REDESIGN — leva 3"). Arquivos alterados: `ficha.css`, `fichas.js`, `nuvem.js`. Nada muda em `firestore.rules`.


---

## Leva 5 · ficha dentro do Compêndio (11/12/2026)

**Um site só.** Perfil, Painel do Mestre e o editor da ficha agora são páginas do próprio `index.html`
(`#perfil`, `#mestre`, `#ficha/<id>`), com a mesma barra lateral. O grupo "Fichas" da barra mostra "Painel do
Mestre" só para contas de mestre. `ficha.html` virou um redirecionador para o `index.html`, para links antigos.

**Catálogos na ficha (`catalogos.js`, novo).** O `index.html` publica os dados em `window.SH_DADOS`
(TR, GRUPOS_TR, AN, GI, FB, HADO, HADOX, BAKUDO, KAIDO, kidoCost). Seções com seletor (busca, filtros, "adicionar"),
sorteio e anotação por item: Características Hollow, Anomalias Quincy (sorteio 45/30/15/8/2), Gintō, Técnicas
Fullbring, Hadō, Bakudō e Kaidō. A ficha guarda só o número da entrada (`f.cat.<chave> = [{i, n}]`);
nome, efeito e descrição vêm sempre do catálogo. Listas e campos de texto antigos só aparecem se tiverem conteúdo.
Quincy ganhou o campo Natureza (Ordinário/Anômalo). Para ligar outro catálogo: adaptador em `CATS` (catalogos.js) + chave em `CATCH` (fichas.js).

**Galeria de imagens (`f.imgs`).** Até 16 imagens por ficha, reduzidas para 900 px (JPEG) no navegador, com
orçamento de ~600 KB no total (o Firestore limita o documento a ~1 MB). Categorias: Retrato, Capa, Máscara Hollow,
Aparência, Zanpakutō, Shikai, Bankai, Ressurreição, Fullbring, Arma Quincy, Vollständig, Cenário, Outro. A galeria
fica logo após a Identidade, e cada seção racial mostra as imagens da sua categoria com botão "+ Imagem". "Capa"
vira o fundo do topo da ficha. Clique na imagem para ampliar.

**CSS.** `ficha.css` agora é todo escopado em `.fxs` (páginas da ficha), então não interfere no resto do Compêndio.

**Mobile, leva 1.** O trilho de seções que cobria o conteúdo virou um botão "Seções" no canto; o seletor de
catálogo abre em tela cheia; cartões e galeria ajustados; campos com 16 px (sem zoom no iPhone).
Próximas levas sugeridas: (2) cabeçalho/herói e atributos, (3) blocos raciais e listas, (4) Painel do Mestre e perfil.

Arquivos que **não** vieram no zip e continuam sendo os seus: `design.css`, `kido.js`, `bg.jpg` e parte de `art/`.

## Ficha: redundâncias removidas

Estágio evolutivo, habilidades raciais, variação, afiliação, retrato, transformação em Arrancar e botões de HP/Reiatsu agora aparecem em um lugar só. Os dados antigos são migrados ao abrir a ficha (`migrar` em `fichas.js`).

## Ficha, mobile leva 2 (11/12/2026)

Só `ficha.css` (bloco "MOBILE · LEVA 2" no fim) e o `?v=10` do `ficha.css` em `index.html`. Nenhum JS mudou.

- A faixa grande "Ficha" some (no celular em Ficha, Perfil e Painel do Mestre; no PC só na Ficha). O cabeçalho da própria ficha já mostra o nome.
- Cabeçalho compacto: retrato 72×92, nome menor sem quebrar sob o anel de nível, HP e Reiatsu logo abaixo.
- Botões: Discord em destaque, Duplicar/Exportar e Imprimir/Excluir em duas colunas.
- Campos em 2 colunas (Nome ocupa a linha toda); retrato ao lado do botão "Escolher"; Progressão com 2 campos e 3 caixas lado a lado.
- Atributos: cada um ocupa cerca de 160 px em vez de 245 px (nome, modificador, medidor e Base/Ajuste/Total/rolagem em linha única).
- Próximas levas sugeridas: (3) blocos raciais e listas de catálogo, (4) Perfil e Painel do Mestre.

### Leva 2b (11/12/2026)

- Removida a seção "Testes e rolagens" (testes, rolagem livre e histórico) e os botões "1d20 + mod" dos atributos. A iniciativa tem um botão próprio na seção Combate na versão integrada.
- Celular: barra fixa com nome, HP e Reiatsu que aparece sob o topo quando o cabeçalho da ficha sai da tela.
- Atributos: Base, Ajuste e Total em uma linha, com o Total em caixa tracejada.
- `index.html`: `ficha.css?v=11` e `fichas.js?v=21`.

### Ficha, PC leva 1 (11/12/2026)

- Coluna da ficha mais larga (até 1200 px, 1280 px em telas grandes), com faixa reservada para o menu de seções à direita.
- Cabeçalho em uma linha: retrato maior, nome menor sem quebrar em 3 linhas, anel de nível e HP/Reiatsu. Entre 761 e 1199 px, HP/Reiatsu descem para uma linha própria.
- Barra fixa com nome, HP e Reiatsu também no PC, ao rolar a página.
- Progressão com os 5 itens numa linha; atributos com Base, Ajuste e Total alinhados.
- Lado a lado: Outras proficiências + Habilidades, Equipamentos + Inventário. `fichas.js` marca cada seção com `data-s` (slug do título) para o CSS poder escolher quais.
- `index.html`: `ficha.css?v=14` e `fichas.js?v=22`.

### Pressão espiritual na Leva 32

- Compare os modificadores de Espírito. Diferenças positivas de 1, 3, 6, 10, 16 e 25 iniciam os graus 1 a 6. Pressão suprimida ou diferença não positiva dispensa o teste.
- CD = 7 + grau + intensidade (1 a 4). Role 1d20 + trunc((Mod. Vontade do alvo − Mod. Espírito do emissor) ÷ 2), limitando o ajuste entre −2 e +4.
- A ficha e o compêndio usam SH_DADOS.pressao para calcular chance, teste e efeito. Veja Regras, § 7. Os campos de simulação não são salvos na ficha.

### Ficha, mobile leva 3 (11/12/2026)

- **Seções recolhíveis no celular:** toque no título de uma seção para recolher ou abrir (seta à direita). O botão "Recolher seções / Abrir seções" na barra de ações faz todas de uma vez, e o menu "Seções" abre a seção de destino se ela estiver recolhida. Começam recolhidas: Pressão espiritual e a Galeria sem imagens. O estado fica só na memória da página. No PC nada recolhe. Em `fichas.js`: `fechadas`, `dobrar`, `celular`.
- **Listas** (proficiências, equipamentos, inventário): rótulos Nome, Qtd. e Detalhes visíveis, e o × ao lado do nome.
- **Checkbox** (ex.: Absorção concentrada) em cartão de largura total.
- **Complemento racial:** título empilhado, sem as linhas laterais quebradas.
- `index.html`: `ficha.css?v=17` e `fichas.js?v=24`.

### Integração da leva 3

- A seção Combate inclui a rolagem de iniciativa (1d20 + Mod. Velocidade).
- O CSS de recolhimento vale na tela do celular. As seções podem ser impressas abertas.
- `index.html` carrega `ficha.css?v=18` e `fichas.js?v=25`.

## Ícones das técnicas e dos status (11/12/2026)

- `icones-tecnicas.js` (novo, carregado depois de `icones-quincy.js`): um ícone próprio para cada técnica que não tinha. `SH_ICO.hol(id, tipo)` (12 técnicas Hollow), `SH_ICO.arte(chave, id, grau)` (26 Zanjutsu, 26 Hakuda e 18 Hohō; os pontos na base acendem de 1 a 6 conforme o grau) e `SH_ICO.st(chave)` (status: 9 atributos, HP, Reiatsu, CC, CCS, nível, XP, pontos, limite, dinheiro, pressão, regeneração, deslocamento, armas, iniciativa, proficiências e títulos de seção). A cor segue o tipo da técnica (ataque, defesa, espiritual, furtiva, mestria).
- `ficha3.css` (novo, depois de `ficha2.css`): brilho dos ícones, atributos e medidores com ícone.
- `catalogos.js` usa os ícones nos cartões e no seletor; `fichas.js` põe os ícones de status nos atributos, recursos, cabeçalho e, via `SH_ICO.decorar`, nos campos e títulos. Sem `icones-tecnicas.js` a ficha funciona como antes.
- `index.html`: `ficha3.css?v=1`, `icones-tecnicas.js?v=1`, `catalogos.js?v=9`, `fichas.js?v=26`.

### Ícones dos títulos, leva 8 (11/12/2026)

- `icones-tecnicas.js` (`?v=2`): glifos refeitos, mais grossos e legíveis em tamanho pequeno. Asas novas (três penas cheias por lado) em **Letzt Stil** e **Vollständig** (esta com halo). Refeitos também: Shinigami, Vaizard, Arrancar, Segunda Etapa, Consumo de almas, Ransōtengai (marionete), Combate (espadas cruzadas), Artes Shinigami, Status espirituais e Habilidades (estrela). Antes, Status repetia o ícone de Espírito e Habilidades o de XP.
- **Anotações** agora tem ícone (`SH_ICO.st("notas")`), colocado por `SH_ICO.decorar` no título `#fxNotasTitulo`. Com isso os 35 títulos de seção têm ícone.

### Ícones animados, leva 9 (11/12/2026)

- `ficha4.css` (novo, depois de `ficha3.css`; `index.html` carrega `ficha4.css?v=1` e `icones-tecnicas.js?v=4`): só CSS, anima apenas transform e opacity. Todos os ícones ganham entrada com pulinho, halo colorido que respira, flutuação leve e um brilho que passa de tempos em tempos; ao tocar ou passar o mouse dão um pulo. Cada ícone começa num ponto diferente (`--d`).
- Movimentos próprios, por classe `k-<chave>` no ícone de status: coração e Pressão batem (HP, Recursos), chamas tremem (Espírito, Status, Ressurreição, Bankai), Reishi, Regeneração e Auswählen giram só o desenho, XP, Habilidades, Nível e Autorais brilham, as asas (Letzt Stil e Vollständig) batem, raios dão um tranco (Shunkō, Iniciativa, Cero, Velocidade).
- Respeita "reduzir movimento" do sistema e some na impressão. Para desfazer, remova o `<link>` de `ficha4.css`.

### Ícones no compêndio, leva 10 (11/12/2026)

- `icones-compendio.js` (novo, depois de `icones-tecnicas.js`; `index.html` carrega `icones-compendio.js?v=1`): reaproveita `SH_ICO.st` no compêndio. Menu lateral: um ícone por capítulo (13) e por item de bloco (102, escolhido pelo título na tabela `KW`; sem correspondência, vale o ícone do capítulo). Páginas: ícone no título de cada bloco (`h3.bt`, 103) e no cabeçalho da página (`#pageTitle`, que troca ao mudar de rota). Um `MutationObserver` recoloca os ícones quando o menu é reconstruído.
- `compendio.css` (novo, `?v=1`): tamanhos, halo e as mesmas animações da ficha, mas **só nos ícones visíveis na tela** (classe `.vivo`, via `IntersectionObserver`), para não pesar no celular. Respeita "reduzir movimento" e some na impressão.
- Para mudar o ícone de um item, edite a tabela `KW` (por título) ou `CH` (por capítulo). Para desfazer, remova o `<link>` e o `<script>` novos.

## Leva 12 — Ajuste manual e ficha dinâmica (12/12/2026)

- O bloco Base / Ajuste manual / Total de cada atributo foi redesenhado: campos com botões − e + (Shift multiplica por 10), ajuste manual verde quando positivo, vermelho quando negativo e tracejado quando zerado, e o Total numa faixa de destaque.
- Atributos dinâmicos: o número e o hexágono do modificador "pulam" ao mudar, a barra brilha ao subir e o cartão ganha mais brilho conforme o valor (camadas a partir de 40, 100, 200 e 300).
- Entrada escalonada dos cartões, elevação ao passar o mouse e microinterações em botões, medidores e campos.
- `ficha5.css` (novo, carregado depois de `ficha4.css`) guarda todo o visual; `fichas.js` ganhou o novo markup, a classe de camada e o clique dos botões.

## Acabamento geral do design (12/12/2026)

- `design3.css` (novo, carregado depois de `design2.css`; `index.html` carrega `design3.css?v=1`): camada de acabamento que usa as cores de cada seção. Para desfazer, remova o `<link>`.
- Leitura: linha de texto mais larga (76ch), entrelinha 1,78, negritos na cor da seção e marcadores de lista coloridos.
- Blocos com mais profundidade e espaço entre eles; título com filete em degradê.
- Gavetas: trilho de cor ao abrir, título realçado e animação suave do conteúdo.
- Tabelas: cantos arredondados, linhas alternadas, destaque ao passar o mouse e primeira coluna em destaque.
- Botões e campos: estados de foco, toque e hover consistentes; barra de rolagem no tema.
- Celular: blocos e tabelas mais compactos, gavetas com altura de toque maior. Respeita "reduzir movimento".

## Celular e desempenho (12/12/2026)

- `mobile.css` (novo, carregado depois de `design3.css`; `index.html` carrega `mobile.css?v=1`). Para desfazer, remova o `<link>`.
- Desempenho: `content-visibility: auto` nos blocos e nas listas do Kidō (o navegador só desenha o que está perto da tela; a página tem cerca de 37 mil elementos). No celular, animações contínuas rodam uma vez só e o desfoque de fundo some.
- `kido.js`: as partículas de reiatsu (canvas) não rodam em tela pequena ou de toque.
- Imagens: `banner.jpg` e `bg.jpg` viraram `banner.webp` e `bg.webp` no tamanho original (1920×640 e 1672×941) com qualidade 92, visualmente idênticas; `index.html` aponta para os novos. Os JPG antigos foram removidos do zip; apague-os também do repositório. `art/site-icon.png` foi mantido como no original.
- Uso: campos com 16 px (sem zoom automático no iOS), alvos de toque de 44 px, abertura de página mais curta, blocos com menos margem lateral e área segura do aparelho respeitada.

## Visual do celular (12/12/2026)

- `mobile2.css` (novo, carregado depois de `mobile.css`; `index.html` carrega `mobile2.css?v=1`). Para desfazer, remova o `<link>`.
- Botões de ação em coluna, com largura total e altura igual; gavetas abertas com moldura leve (só o trilho de cor); kanji de fundo menor; botão de voltar ao topo menor e translúcido; cartões com resposta ao toque; chips "Nesta página" com encaixe na rolagem lateral; rodapé com espaço para o botão flutuante.

## Menos molduras e novo banner (12/12/2026)

- `design4.css` (novo, carregado por último; `index.html` carrega `design4.css?v=1`). Para desfazer, remova o `<link>`.
- O bloco é o único "cartão": gavetas, cartões, ferramentas e tabelas dentro dele ficam mais planos (sem sombra e com borda suave). Brilho das aberturas de página reduzido.
- Celular: o banner da home mostra a lua, o portal e o personagem (`background-position: 84% center`), e os cartões dentro das gavetas ficam mais compactos.

## Cartão de compartilhamento (12/12/2026)

- As tags `og:*` e `twitter:*` foram movidas para o começo do `<head>` (antes, ficavam depois de 35 KB de CSS, e alguns apps de mensagem leem só o início da página). Foram acrescentados `og:image:secure_url` e `link rel="image_src"`, e a imagem passou a ter `?v=2` para forçar atualização do cache.
- Os endereços apontam para `https://noxedf.github.io/shinigamis-hollows/` (o endereço antigo, `victorhugo74744-source.github.io/shinigamis-hollows-site/`, estava errado e era a causa do cartão não aparecer). Teste abrindo `https://noxedf.github.io/shinigamis-hollows/art/share-card-cores.jpg` no navegador: ela precisa abrir. Depois de publicar, use o depurador de links do Facebook ou o Post Inspector para limpar o cache do WhatsApp/Discord.

## Leva 20 (12/12/2026)

- `ficha6.css` (novo): botão "Voltar às fichas" em pílula com seta, botões de consulta (`.fx-linkbtn`) no lugar dos links crus e sublinhado pontilhado nos links dentro de texto das fichas.

## Leva 22 (12/12/2026) — seções de raça da ficha

- Novo cabeçalho do complemento racial (`#fxRacaHead`): kanji da raça, resumo em chips (estágio, aspecto, linhagem, tipo de Fullbring etc.), link para a página do Compêndio e atalhos para cada seção racial. Estilos em `ficha6.css`.
- Seções raciais numeradas, avisos em destaque, selects com seta própria e "Regras do Compêndio" como cartão recolhível.
- Coerência com o Compêndio: o estágio Hollow mostra os nomes do Compêndio ("Hollow comum", "Gillian (Menos Grande)", "Adjuchas"), sem alterar o valor salvo; Arrancar avisa quando o estágio de origem é Hollow comum ou quando a classificação não segue o estágio de origem; Auswählen "Original" esconde o grau (o Compêndio diz que não tem graus convencionais).

## Leva 23 — Coerência das fichas raciais

- **Hollow e Arrancar.** Pesquisa I fica registrada desde a criação do Hollow. O domínio de técnica e o grau usado são campos separados. O teto de estágio, o domínio de Cero exigido e a CCS aparecem na ficha. O XP confirmado aplica a evolução e reinicia o XP da etapa para Hollows, conforme a tabela do Compêndio. A classificação de Arrancar segue o estágio de origem e o XP Hollow já não muda esse estágio. A Ressurreição pode estar adquirida e ainda selada. A Segunda Etapa mantém os atributos da primeira forma.
- **Quincy.** A ficha permite anomalias distintas de qualquer raridade, até três. Registros Épicos e Lendários antes arquivados pela restrição podem ser recuperados ao abrir uma ficha Anômala com vagas. Há sorteio para natureza e letra de Schrift. Os resumos usam as tabelas do Compêndio e aplicam as especializações quando pertinentes. Gintō mostra o domínio individual, peso de ativação, CDs da tabela identificadas como anterior e proposta, carga, quantidade mínima de tubos e avisos de disponibilidade. A carga dos tubos é registrada separadamente da Reiatsu.
- **Fullbringer.** A ficha oferece o sorteio de tipo e apresenta a âncora, a afinidade e os resumos de Fullbring Completo e Twin Soul. A forma básica e a amplificação têm custos distintos. O catálogo e a ficha usam a mesma tabela para os cinco graus básicos de Bringer Light. Entradas existentes acima da manipulação atual permanecem registradas com aviso.
- O texto para Discord usa os mesmos resumos raciais. Domínio antigo de técnicas Hollow sem registro explícito conserva a leitura anterior por estágio até ser informado. O gasto de recursos e a definição dos efeitos autorais continuam sob controle da mesa.

## Leva 24 — Ícones nas habilidades raciais (12/12/2026)

- `design5.css` (novo, carregado depois de `design4.css`; `index.html` carrega `design5.css?v=1`). Para desfazer, remova o `<link>`.
- Habilidades raciais dos Shinigamis (seis cartões): ícone de cada área (Corpo Espiritual, Percepção, Reiatsu, Zanpakutō, Resistência e Desenvolvimento), usando `SH_ICO.st`.
- Técnicas raciais dos Hollows (12 cartões): cada técnica ganha o próprio ícone (`SH_ICO.hol`), o mesmo da ficha.
- Tabela "Habilidades raciais por estágio": ícone pequeno ao lado do nome de cada técnica.

## Caixas de texto expansíveis (12/12/2026)

- Na ficha, os campos de uma linha (nomes, detalhes das listas, legenda das imagens e os campos de texto simples) viraram caixas que crescem conforme o texto, sem barra de rolagem. Todas as áreas de texto também podem ser esticadas pelo canto inferior direito.
- Nos campos curtos, a tecla Enter não quebra linha; em "Detalhes" e nas áreas maiores, quebra. O campo Divisão do Shinigami continua de uma linha, por causa da lista de sugestões. O código está em `fichas.js` (função `crescer`) e `ficha6.css`.

## Leva 26 — Texto expansível em todas as fichas

- Campos de texto quebram a linha e crescem para baixo, inclusive nomes, Divisão de Shinigami, detalhes, anotações de catálogo e legendas. Enter cria uma quebra manual. A Divisão mantém um seletor de preenchimento rápido.
- Ficha e Compêndio usam o mesmo sorteio de anomalias. Um Quincy Anômalo pode ter até três anomalias com números distintos, inclusive três da mesma raridade. As probabilidades de quantidade e raridade foram preservadas.

## Leva 27 — Seções recolhíveis no computador

- O título de cada seção abre ou recolhe a seção por clique, Enter ou Espaço tanto no computador quanto no celular. A barra de ações também permite recolher ou abrir todas.
- Os atalhos da ficha e do complemento racial abrem a seção de destino. O estado de recolhimento é de visualização e o conteúdo continua disponível na impressão.

## Leva 28 — HP na progressão

- O botão de subir de nível e o campo de nível manual usam o mesmo cálculo de ganho de HP. Os campos de HP atual e máximo são atualizados na hora. O botão consome XP, enquanto a edição manual deixa o XP no valor registrado.
- A ficha registra o maior nível já contabilizado para evitar somar HP novamente ao corrigir um nível manualmente. Fichas antigas mantêm os valores registrados e passam a contabilizar ganhos nos níveis seguintes.

## Leva 35 — Transformações

O bestiário é distribuído em PDF separado. A seção antiga de status espirituais saiu da ficha. As anotações anteriores ficam preservadas no JSON. A calculadora de pressão continua na ficha.

Em Regras e Atributos, use Simular transformações para comparar o valor permanente, os bônus de origens distintas e o espaço até 450. O teste não gasta recursos e não muda os bônus ativos. A prévia permite consultar qualquer raça e grau. O mestre valida os desbloqueios, os atributos selecionados, o treinamento e os custos.

Em Bônus de atributo por origem, informe o nome com o grau (por exemplo, Bankai V ou Máscara Hollow V), a unidade % da base e o percentual. O valor manual é preservado, mas o cálculo limita percentuais reconhecidos à tabela. Bônus fixos são registrados em pontos. As etapas de uma mesma liberação não se somam. Desative a forma anterior ao trocar. Shikai e Shunkō são contextuais. Letzt Stil suspende Vollständig. O Letzt Stil III concede 45% em Força, Destreza e Velocidade, 55% em Foco e Espírito, 65% em Controle e 35% em Resistência. O teto de 450 permanece. Ao encerrar, o Quincy perde os poderes raciais. O dano espiritual mantém o bônus de 65%.

## Leva 36 — Anomalias Quincy

As 150 entradas conservam os identificadores, nomes, raridades e potenciais. A revisão altera o texto de uso ou o efeito de 73 entradas e identifica o peso de ativação de cada manifestação. O sorteio continua permitindo três anomalias distintas da mesma raridade.

A ficha inclui a reserva extra no máximo automático, a CC da 048 e a resistência à pressão da 129. Um máximo de Reiatsu preenchido manualmente prevalece. PV, efeitos condicionais, bônus de teste, duração e consumo são controlados na mesa. A ficha mostra os limites aplicáveis, sem alterar a vida atual ou gastar energia. Os exemplos e limites estão no capítulo Quincy.

Os valores foram testados numericamente. A força relativa das combinações deve ser avaliada em campanha.

## Leva 37 — Características Hollow e Bankai

- Revisão dos 250 efeitos no catálogo compartilhado pela ficha e pelo compêndio. Os números foram preservados para manter os vínculos das fichas salvas.
- O grupo aplica os limites situacionais conforme o teste, o dano e a cena. A ficha calcula a progressão individual e inclui as características 084 e 183 na pressão espiritual.
- O Arrancar conserva os marcos de origem. O Vaizard usa apenas treino.
- Bankai e máscara usam até dois atributos cada. A ficha prioriza os atributos indicados e completa vagas na ordem dos bônus ativos. Para combinar com Bankai, a máscara exige grau IV ou V.
## Leva 38 — Essência da Transcendência

A anomalia 150 concede +4 nos testes dos três atributos escolhidos, +2 nos demais e +25% de Reiatsu máxima. O limite conjunto das anomalias continua em 30% da reserva.

## Leva 39 — Anomalias Quincy épicas

| Número | Ajuste | Referência lendária |
|---|---|---|
| 108 | Recarga de 4 para 5 turnos para conter o dano sustentado em Controle alto | 137 |
| 110 | Prolongamento de 2 para 1 turno | 135 |
| 111 | Liberação de +25% para +15% de dano espiritual | 140 |
| 112 | Forma ofensiva de +30% para +20% de dano espiritual | 140 |
| 126 | Redução de integridade de 35% para 30%, uma tentativa por descanso curto. O reparo mantém a recarga de 5 turnos | 139 |
| 128 | Uma repetição por descanso longo, mantendo o segundo resultado | 141 |

Os números das anomalias nas fichas permanecem os mesmos. As 20 lendárias conservam os efeitos da Leva 38.

## Leva 40 — Anomalias lendárias Quincy

| Anomalia | Efeito | Antes | Agora |
|---|---|---|---|
| 131 — Corpo do Deus Guerreiro | Força e Resistência | +4 nos testes | +5 nos testes |
| 132 — Alma Imortal | Espírito e Vontade | +4 em testes | +5 em testes |
| 133 — Núcleo do Infinito | Recuperação interna por turno | internamente 4% | internamente 5% |
| 134 — Autoridade sobre o Espaço | Raio | raio 10 m | raio 11 m |
| 135 — Autoridade sobre o Tempo | Movimento | +30% movimento | +35% movimento |
| 136 — Transcendência Evolutiva | Testes de três atributos | +3 em testes | +4 em testes |
| 137 — Autoridade Elemental Primordial | Dano do elemento ativo | +25% dano | +30% dano |
| 138 — Arquivo Akáshico | Inteligência | +4 em testes | +5 em testes |
| 139 — Autoridade sobre a Realidade Espiritual | Integridade da construção adversária | −40% integridade | −45% integridade |
| 140 — Universo Interior Manifestado | Dano espiritual do domínio | +20% dano | +25% dano |
| 141 — Autoridade sobre a Probabilidade | Alcance da Reação | até 15 m | até 20 m |
| 142 — Existência Multidimensional | Dano físico recebido | −35% dano | −40% dano |
| 143 — Devorador de Fenômenos | Integridade assimilável | 40+2MC | 45+2MC |
| 144 — Gêmeos da Existência | Integridade da projeção | 10d10+2MC | 11d10+2MC |
| 145 — Olhos da Verdade Espiritual | Foco | +4 em testes | +5 em testes |
| 146 — Coração das Estrelas | Reiatsu máxima | +20% de Reiatsu | +25% de Reiatsu |
| 147 — Tecelão do Destino | Teste com vínculo | +5 em um único teste | +6 em um único teste |
| 148 — Trono da Criação | Integridade das estruturas | 20d10+4MC | 21d10+4MC |
| 149 — Singularidade Espiritual | Redução de movimento em caso de falha | movimento em 50% | movimento em 55% |
| 150 — Essência da Transcendência | Redução do tempo de desenvolvimento de técnicas próprias | reduza em 20% | reduza em 25% |


## Leva 41 — Balanceamento geral de HP

- HP inicial: 2d10 (2 a 20, média 11), independentemente de Resistência.
- Cada novo nível adiciona exatamente 5 HP máximos e 5 HP atuais, respeitando o limite de armazenamento. Do nível 1 ao 100 são 99 avanços (+495 HP); a reserva base no nível 100 fica entre 497 e 515 (média 506).
- Fichas antigas não perdem HP automaticamente. Em Recursos, a opção **Adequar HP à nova regra** permite informar o novo máximo aprovado pelo mestre (a sugestão usa a média 11 + 5 × avanços). O HP atual conserva aproximadamente sua proporção; uma ficha com HP zero permanece com zero. A opção é concluída uma única vez e não altera atributos, XP ou outros recursos.
- A edição manual de nível e a subida por XP aplicam o mesmo ganho. Níveis já contabilizados não dão HP novamente. O gerador de criação e a tabela de exemplo dos Ceros seguem os novos valores.
- Nenhuma fórmula de dano, habilidade, bônus racial específico, custo, modificador, Reiatsu ou regra de cura foi alterada. É recomendável testar o nível 1: rolagens baixas de HP podem tornar um ataque forte decisivo.
