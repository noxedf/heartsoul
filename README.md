# HeartSoul • versão 19

**Ajuste v28:** js/v21-ficha.js move a barra de seções para a coluna lateral mesmo que ela venha montada dentro do conteúdo (arquivo antigo em cache).

**Ajuste v27 (barra lateral só no PC):** a barra de seções vira coluna apenas em computador (mouse e janela de 861px ou mais); em celular e tablet continua horizontal. CSS e JS da ficha ganharam ?v=27 e o cache do sw.js passou a v27, para o navegador não mostrar a versão antiga.

**Ajuste v26 (ficha S&H):** as seções da ficha view de Shinigamis & Hollows (Resumo, Habilidades, Kidō, Raça…) viraram uma barra lateral fixa à esquerda em telas largas, com o botão Recolher tudo no fim; no celular continua a faixa horizontal. js/espiritual.js move o nav para dentro de .v-layout; estilos em css/v25-fix.css.

**Ajuste v25 (barras e compêndios no celular):** css/v25-fix.css, carregado depois de v24-perf.css. A barra de abas inferior não fica mais presa no cabeçalho (o cabeçalho recolhe mudando `top`, sem translate nem backdrop-filter). Barra do compêndio, progresso de leitura, menu lateral, mini painel e atalhos da ficha e faixa de etapas do editor acompanham o cabeçalho por meio de `--live-top` e ficam opacos. Botão "Ler compêndio" legível; botão da lua, botão de menu e texto "Em desenvolvimento" corrigidos nos compêndios de Shinigamis & Hollows e Murim (shared/hub.css). Em telas a partir de 1181px, os atalhos das fichas HeartSoul e Shinigamis & Hollows viram barra lateral fixa à esquerda (celular e telas estreitas mantêm a faixa horizontal). Cache do sw.js: v25.

**Ajuste v24 (desempenho):** o site estava pesado porque a v23 somou aurora desfocada, degradês e sombras animados em loop, anéis de luz e vários observadores sobre o que a v19 já fazia. Agora: css/v24-perf.css (carregado depois de v23-glow.css) troca o desfoque de fundo das barras fixas por fundo quase opaco e para animações contínuas que repintavam texto e barras; v23-glow.css tem a aurora sem filtro de desfoque (parada no celular) e sem animações de background-position/box-shadow; v23-fx.js usa um laço por quadro para inclinação e parallax, não duplica barra de rolagem e saída de página que animations.js já faz, e não observa o editor nem a mesa; v19-motion.js e v23-fx.js param de observar o DOM depois de 8 s; as partículas de animations.js usam sprites prontos, 30 fps e ficam desligadas em aparelhos modestos; o painel do mestre espiritual junta atualizações do Firestore em um só redesenho; sw.js responde CSS/JS/imagens do cache e atualiza em segundo plano (páginas continuam rede primeiro). Preconnect do Firebase nas páginas.

**Ajuste v23b (painel de mestre único e nome da conta):** master.html agora reúne HeartSoul e Shinigamis & Hollows num só painel, com seletor de sistema (js/master-hub.js, css/v23-master.css). Os cargos continuam independentes: cada aba só abre para quem é mestre naquele sistema, e cada painel só carrega os dados quando a aba é aberta. master-espiritual.html e os atalhos antigos redirecionam para master.html#espiritual. Em Perfil há o painel **Nome da conta**, que atualiza o nome em hsUsers, no perfil espiritual (users), no login e nas fichas espirituais; o painel de Shinigamis & Hollows ficou só com a foto.

**Ajuste v23 (visual e movimento):** css/v23-glow.css e js/v23-fx.js, carregados por último em todas as telas HeartSoul. Fundo com aurora animada e grade de pontos, barra de progresso da rolagem, luz que segue o cursor, títulos com degradê vivo, botões com degradê em movimento e halo pulsante, cartões com anel de luz girando, inclinação 3D e zoom nas capas, herói com parallax e botões magnéticos, ícones flutuando, saída suave entre páginas e barra de rolagem colorida. Tudo usa as cores do tema escolhido e é desligado com "reduzir movimento"; inclinação, cursor e parallax só aparecem com mouse.

**Ajuste v19i:** na ficha view dos Shinigamis & Hollows, a imagem da galeria com categoria **Capa** vira o fundo do topo da ficha (com degradê para o texto continuar legível). Sem imagem de Capa, vale a capa escolhida no navegador.

**Ajuste v19h (celular):** css/v22-mobile-ficha.css, carregado por último nas telas de ficha (até 780px). Atalhos em faixa rolável que gruda no topo, títulos de seção com área de toque de 48px, atributos do HeartSoul em 3 por linha, herói compacto dos Shinigamis & Hollows (retrato ao lado do nome), cartões em coluna única, galeria em 2 colunas, imagens ampliadas em tela cheia, mini painel respeitando a área segura e espaço extra no fim da página para o dock.

**Ajuste v19g (fichas):** css/v21-ficha.css e js/v21-ficha.js na ficha view dos dois sistemas. Seções recolhíveis (clique no título; o estado fica salvo no navegador, por ficha) com botão Recolher/Expandir tudo, mini painel fixo com nome e barras de recursos ao rolar a página, e estilo de impressão limpo (preto no branco, sem menus).

**Ajuste v19f (ficha HeartSoul):** css/v20-ficha.css e js/v20-ficha.js, carregados por último em ficha-view, ficha-editor e minhas-fichas. Atributos com cor própria e brilho nos valores altos, mapa do corpo em silhueta, barras de recursos coloridas (com alerta em vida baixa), moedas metálicas, retrato com moldura e ampliação ao clicar, barra de XP animada, navegação e cartões refinados e acabamento no editor. Não altera a estrutura nem os dados das fichas.

**Ajuste v19e (Shinigamis & Hollows):** a ficha view espiritual (js/espiritual.js + css/sh-view.css) foi refeita. Agora usa os ícones coloridos de SH_ICO em atributos, recursos, seções, proficiências, técnicas (Kidō, Hollow, Gintō, Fullbring), raça, inventário e navegação. Antes, o CSS dos ícones só carregava no editor, por isso a view ficava sem eles. O retrato ganhou moldura na cor da raça, troca entre Retrato, Aparência e Máscara Hollow, ampliação ao clicar e arte de referência do estágio Hollow quando não há imagem. A galeria tem filtro por categoria e a imagem de Capa vira fundo do topo. O editor recebeu acabamento em css/sh-editor.css.

A v19 acrescenta css/v19-design.css (carregado por último): herói da home maior, atalhos e cartões com hierarquia, títulos de seção com losango, foco visível, campos refinados e ajustes de mobile.

A v19 também traz css/v19-motion.css e js/v19-motion.js: entrada em sequência, partículas e zoom lento no herói, revelação ao rolar, brilho e ondulação nos botões, luz que segue o cursor nos cartões e barras da ficha que enchem. Tudo é desligado com "reduzir movimento" no aparelho.

A tela de temas foi redesenhada (css/v19-theme.css e ajustes em js/theme.js): prévia com avatar e barra, abas com pílula deslizante, temas prontos com a cor de cada um no destaque, roda de cores maior e sliders de matiz, saturação e brilho coloridos, rodapé fixo e painel de baixo com alça no celular.

Celular (css/v19-mobile.css e js/v19-mobile.js): dock inferior flutuante com vidro e item ativo destacado, cabeçalho que recolhe ao rolar, menu Mais em grade, dock escondido com o teclado aberto, campos com 16px (sem zoom no iPhone), ficha e botões de ação mais compactos e áreas de toque de 44px.

A v18 acrescenta css/ficha-design.css (carregado depois de heartsoul-design.css em ficha-view, ficha-editor e minhas-fichas): vitais e atributos no topo da ficha, modificadores em losango, editor e cartões de personagem redesenhados.


Esta versão parte da v16 e renova o visual do HeartSoul (css/heartsoul-design.css, carregado por último em todas as telas do HeartSoul). O tema voltou a ser uma tela própria: abra pelo ícone de lua no cabeçalho, por Menu → Personalizar tema ou por #tema na URL. Shinigamis & Hollows e Murim não foram alterados. A entrada do site é index.html. O menu leva diretamente a fichas, mesas, compêndio, ferramentas e perfil. O tema continua em Início → Tema.

## Fichas de Shinigamis & Hollows

1. Abra **Fichas → Minhas fichas** e selecione **+ Ficha Shinigamis & Hollows**. Para consultar um personagem existente, clique em **Abrir ficha**. A opção **Editar** leva diretamente ao formulário.
2. Preencha os dados nas etapas do editor. A raça determina os campos, como Zanpakutō, evolução Hollow, anomalias Quincy ou Fullbring. Para criar um Arrancar, selecione Hollow e escolha a variação Arrancar no complemento racial.
3. Pressione **Salvar ficha** para enviar as alterações à nuvem e abrir a visualização. O painel de leitura mostra recursos, atributos, habilidades, Kidō, raça, inventário e história.
4. Use **Mais ações da ficha** no editor para duplicar, exportar, imprimir, gerar o texto para o Discord ou recolher as seções.

O compêndio espiritual é o livro de regras. Os endereços antigos de perfil, ficha e mestre encaminham para as telas correspondentes. Para alterar o nome ou a foto do jogador, abra **Perfil → Shinigamis & Hollows**. O painel **Menu → Mestre espiritual** continua reservado aos mestres desse sistema.

## Escolha do compêndio

Abra Compêndio para escolher entre HeartSoul, Shinigamis & Hollows e Murim. Clique na capa ou em Ler compêndio para abrir o leitor original. Para mudar de livro, use Compêndio na navegação principal ou Menu → Trocar compêndio.

Cada capa também oferece Pesquisar neste livro. A pesquisa usa um índice, filtros, favoritos e histórico próprios. Na primeira consulta, os favoritos e o histórico da versão 14 aparecem no livro a que pertencem. Os links antigos de técnicas continuam funcionando. Se abrir uma pesquisa antiga sem um livro especificado, escolha o livro e clique em Pesquisar neste livro para reaproveitar o termo.

## Publicação

Extraia o conteúdo na raiz do site, mantendo todas as subpastas. O pacote permite hospedagem estática na raiz de um domínio ou em uma subpasta. Para testar em um computador, execute `python3 -m http.server 8000` nesta pasta e abra `http://localhost:8000/`. O login e as operações de conta exigem conexão. Abrir o arquivo pelo explorador de arquivos não é suficiente.

O código usa o projeto Firebase da v15. Os arquivos firestore.rules, firestore.indexes.json, firebase.json e as configurações de conexão permanecem iguais. A atualização da interface não exige migrar fichas nem aplicar novas regras. Mantenha as regras gerais do projeto compartilhado. O arquivo dentro de shinigamis-hollows representa somente o módulo espiritual. Em outro domínio, verifique a configuração de domínios autorizados no Firebase.

O ZIP contém o código do site. Ele não contém cópias do banco de produção. A validação usou uma conta fictícia e um banco simulado. Antes de alterar o site público, recomenda-se conferir os dois tipos de ficha em uma instalação de teste com as permissões reais da sua conta.

## Personagens e conta

- Minhas fichas reúne os documentos do jogador em hsSheets e shFichas. A criação, a leitura e a edição usam as mesmas páginas e o mesmo padrão visual para os dois sistemas. Níveis, técnicas e identificadores permanecem no formato de cada jogo. Murim oferece livros, sorteios e calculadoras.
- O login compartilhado continua usando perfis e cargos independentes. O acesso ao painel de mestre de um sistema não concede o cargo no outro.
- A estrela fixa personagens no topo da lista. O painel inicial mostra até quatro personagens e até quatro mesas acessíveis. Cada jogador pode selecionar uma capa da galeria para fichas e mesas em seu navegador.
- Use **Importar JSON** em Minhas fichas para importar personagens dos dois sistemas. Para adicionar uma técnica, abra o resultado no compêndio, escolha Adicionar à ficha, selecione o personagem e confirme no catálogo. O editor verifica as condições da raça e da proficiência. Clique em Concluir e depois em Salvar ficha.

## Salvamento e recuperação

- O editor guarda automaticamente um rascunho local por ficha própria e por novo personagem de cada sistema. Em ambos os sistemas, use **Salvar ficha** para gravar no Firebase. Na ficha espiritual, se o documento mudar em outra tela, a abertura do editor preserva o rascunho anterior como cópia de recuperação.
- Em Minhas fichas → Histórico e lixeira, o jogador encontra até cinco versões anteriores de cada ficha própria, rascunhos e cópias de exclusões feitas pelo dono nos editores desta versão. A restauração de uma versão cria um novo documento. A ficha HeartSoul restaurada fica sem campanha e sem anotações do mestre. Exclusões administrativas, de conta ou feitas em outros aparelhos não alimentam a lixeira local.
- A gravação verifica alterações concorrentes. Se houver conflito, confira os dados da nuvem e a cópia local antes de continuar. O histórico local não substitui exportações JSON ou backups do Firebase.
- Favoritos, capas, histórico de consultas, cópias, notas de sessão e controles de combate ficam no navegador. Trocar de dispositivo ou domínio não transfere essas preferências. Limpar os dados do site apaga o conteúdo local. Evite guardar informações privadas em um navegador compartilhado.

## Durante a sessão

- Combate abre os recursos e habilidades da ficha. O botão de ataque rola 1d20 com o modificador informado. O jogador decide quando gastar os recursos. Efeitos, transformações e recargas usam contadores manuais. Aplicar recursos à ficha confirma a alteração de HP e energia na nuvem. O registro da luta fica local. Os tokens da mesa virtual têm seus próprios controles.
- No painel do mestre HeartSoul, filtre pela campanha e abra Conduzir sessão. Atualizar recursos consulta as fichas. Selecione os destinatários de XP ou itens e confira os nomes na confirmação. O painel usa a biblioteca de NPCs da mesa para sugerir participantes. A iniciativa, as notas e as últimas 30 sessões ficam neste navegador. O painel espiritual continua com as ações rápidas próprias.

## Manutenção dos índices

Execute `python3 scripts/build-library.py` para atualizar os três índices. Após mudar um catálogo espiritual, atualize antes os dados usados na leitura, na edição e no combate com `node scripts/catalogs.cjs http://localhost:8000/`, com o servidor local aberto e Playwright instalado. A variável CHROMIUM_PATH pode indicar um executável local. O gerador lê os mesmos catálogos que o editor. Por fim execute `node tests/catalog.test.cjs`.

Os testes de desenvolvimento usam Node.js, Playwright, @sparticuz/chromium e jsdom. Veja tests/VALIDACAO.md. Nenhuma dessas dependências precisa ser instalada no servidor estático.
