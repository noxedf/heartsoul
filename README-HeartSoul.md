## Atualização v14 — Tema só em "Todos os universos" (19/12/2026)

O botão flutuante **Tema** saiu de todas as páginas. Agora o editor de tema é a aba **Tema** da página inicial (Todos os universos), ao lado da aba **Universos**. Também abre pelo link **Personalizar o tema** ou por `index.html#tema`. 19 temas prontos (10 novos: Meia-noite, Pôr do sol, Esmeralda, Brasa, Real, Café, Neon, Gelo, Menta, Sépia), círculo cromático, HEX, legibilidade e código do tema continuam iguais. O tema salvo vale para todas as páginas e universos; sair da aba sem salvar descarta a prévia.

Arquivos alterados: index.html, js/theme.js, css/theme.css, css/topbar.css, shared/hub.css, shared/portal.css, shared/portal-tabs.js (novo), sw.js (cache heartsoul-universos-v9), tests/theme.browser.cjs, tests/portal.browser.cjs.

---

## Atualização v13 — Escolha de temas renovada (18/12/2026)

O botão **Tema** agora abre um painel com duas abas. **Temas prontos** mostra nove opções com miniatura das cores (Violeta, Oceano, Floresta, Carmesim, Âmbar, Grafite, Claro, Sakura e Alto contraste); o tema ativo fica marcado. **Personalizar** reúne as cinco cores em atalhos, o círculo cromático (agora ao lado dos controles), o código HEX, a lista de legibilidade e o código do tema.

Novidades: miniatura de ficha que muda ao vivo no topo do painel; no celular o painel é uma gaveta que deixa a página visível acima; botão **Salvar tema** sempre à vista; botão **Corrigir cor do texto** quando o contraste fica baixo (mostra a razão de contraste de cada par); **código do tema** (`HS1-...`) para copiar e colar entre amigos ou dispositivos; HEX aceita com ou sem `#` e com 3 dígitos; Enter no campo HEX não fecha mais o painel; Escape descarta a prévia na hora. Escolher Violeta e salvar volta ao visual original (remove a personalização).

Temas salvos na v12 continuam funcionando, pois o formato guardado no navegador não mudou. Arquivos alterados: css/theme.css, js/theme.js, tests/theme.browser.cjs, sw.js (cache heartsoul-shell-v51), patch-notes.json.

Validação: teste de navegador do tema (57 verificações, celular 390px e computador 1280px), mais os testes de login, visualização, mídia, artes e experiência existentes. Nenhuma gravação no Firebase real.

---

## Atualização v12 — Tema personalizável (18/12/2026)

Use o botão **Tema**, disponível em todas as páginas. Escolha Destaque, Cor secundária, Fundo, Painéis ou Texto; ajuste pelo círculo cromático, pelos controles de matiz/saturação/luminosidade ou pelo código HEX. Há quatro predefinições e aviso de contraste baixo.

A prévia é imediata. **Salvar tema** guarda as cores neste navegador, inclusive entre páginas e após recarregar. Fechar ou pressionar Escape descarta alterações não salvas. **Restaurar original** seguido de **Salvar tema** remove a personalização. Não altera outras contas, imagens, dados das fichas nem as cores de alerta/recursos de combate. Não sincroniza entre dispositivos.

Arquivos novos: css/theme.css, js/theme.js, js/theme-palette.js. As cores fixas de identidade nas folhas de estilo usam tokens com o valor original como fallback. Cache atualizado para heartsoul-shell-v50, incluindo todos os arquivos do personalizador.

Validação: testes Chromium com Firebase simulado; prévia, HEX, teclado, cancelamento, restauração, persistência entre páginas, recarregamento e layout em celular/computador. Teste adicional de login/editor em 320, 390, 768 e 1440px. Nenhuma gravação no Firebase real.

---

## Atualização v11 — Animações (18/12/2026)

### O que mudou

- Novos arquivos: `css/animations.css` e `js/animations.js` (já ligados em todas as páginas; `offline.html` usa só o CSS). Cache `heartsoul-shell-v49`.
- Entrada: título palavra por palavra, órbitas da alma girando, núcleo flutuando, brilho no destaque, borda luminosa girando no cartão, troca de aba/formulário com deslize e campos em sequência, brilho que segue o mouse (computador).
- Todas as páginas: faíscas de alma flutuando ao fundo, barra de progresso de rolagem, topbar que entra e ganha sombra ao rolar, transição suave entre páginas, ondinha ao tocar em botões.
- Cartões, painéis e listas aparecem em sequência ao rolar; fichas e cartões de capítulo ganham inclinação 3D com brilho (só com mouse).
- Ficha: retrato com zoom, atributos que contam até o valor, barras de vida/peso/durabilidade que enchem, barra crítica pulsando.
- Dados: o número "sorteia" antes de parar, 20 natural brilha, 1 natural treme.
- Livro de regras: selo do início, capítulos em sequência, conteúdo desliza ao trocar de capítulo, menu lateral com microinterações.
- Novidades: linha da linha do tempo se desenha; janelas, avisos de erro e carregamento também animados.
- Respeita "reduzir movimento" do sistema. Para desligar manualmente: `localStorage.setItem('hs-anim','off')` no console. Na Mesa e no editor só há efeitos leves (sem faíscas nem revelar listas), para não pesar.

---

## Atualização v10 — Editor, login e celular (18/12/2026)

### O que mudou

- Login com composição em duas colunas no computador e acesso direto ao formulário no celular.
- Seleção de jogador/Mestre, cadastro e recuperação com estado consistente; mostrar/ocultar senha, autocomplete, rótulos acessíveis e bloqueio de cliques repetidos durante a requisição.
- O cargo de Mestre continua sendo verificado no perfil existente; não há promoção de contas pela interface.
- Editor com capa mais organizada, índice lateral e navegação por etapas adaptada ao celular, incluindo anterior/próxima e fechamento por Escape.
- Barra de salvar fixa com nome do personagem. Não há salvamento automático: use Salvar ficha para gravar no Firebase.
- Cabeçalho persistente e melhorias gerais de toque, tipografia, formulários, cartões, menus e espaçamento para telas estreitas.
- Arquivos novos: `css/experience.css`, `js/login.js` e `js/editor-experience.js`. Cache `heartsoul-shell-v45`.

### Instalação

Substitua a pasta inteira pelo conteúdo deste ZIP. Inclua os novos arquivos CSS e JS. As configurações, rules e indexes do Firebase foram preservados; não é necessário alterá-los para esta atualização.

### Validação da versão

- Chromium local: 63 verificações do login/editor em 1440, 768, 390 e 320 pixels, com capturas inspecionadas.
- Mais 22 verificações nas páginas Minhas Fichas, Perfil, Dados, Novidades, Livro de Regras e lobby da Mesa em 390 pixels.
- 16 verificações dos fluxos de acesso, 30 regressões da ficha view, 60 verificações da suíte existente de mídia/código e conferência das 24 raças/48 imagens.
- Firebase simulado, sem acesso a dados ou gravações no projeto online. Login real, Google real e sessão de mesa conectada não foram validados nesta execução. Teclado virtual de um aparelho físico também não foi simulado.

Para repetir os testes locais, na pasta do site:

```sh
npm install --no-save --package-lock=false jsdom playwright @sparticuz/chromium
node tests/login.test.cjs
node tests/view.test.cjs
node tests/media.test.cjs
node tests/race-art.test.cjs
node tests/experience.browser.cjs
```

As dependências acima são apenas de teste. Não envie `node_modules` para a hospedagem. O teste de navegador salva capturas numa pasta temporária e intercepta as requisições do Firebase.

---

## Atualização v9 — Menus e ficha view (18/12/2026)

- Ícones visíveis nos menus da ficha/editor, abas do Mestre e subseções do livro.
- Correção dos ícones reduzidos a pontos e dos símbolos pequenos/rotacionados nos títulos da ficha.
- Compatibilidade de leitura com fichas antigas/incompletas, sem gravar os valores padrão no banco.
- Moedas numéricas em texto somam corretamente; preservação de HP zero e dos membros já individualizados em migrações parciais.
- Antecedente recupera nome, descrição e bônus ausentes do catálogo, preservando os textos personalizados.
- Anotações salvas e rascunhos do Mestre permanecem na tela após salvar traços. Só o botão Salvar Anotações grava o rascunho no banco.
- Erros de salvamento/exclusão têm mensagem e nova tentativa; perfil secundário indisponível não bloqueia a ficha.
- A aba Mestre aparece para o Mestre vinculado à ficha. Proprietários continuam com edição/exclusão conforme as regras existentes.
- Atalhos usam a posição real das seções; menus e textos longos se adaptam melhor a telas estreitas.
- Cache atualizado para `heartsoul-shell-v44`.

**Instalação:** substitua a pasta inteira pela versão deste ZIP. Esta atualização não requer alterar as rules ou os indexes do Firebase.

**Validação desta versão:** 30 verificações de regressão da ficha em DOM local (jsdom), 58 verificações da suíte existente de mídia/código, validação das 24 raças e 48 imagens, sintaxe dos JS e dos scripts inline. O Firebase foi simulado: não foram feitas gravações online. Não houve validação visual em navegador nesta versão, pois o navegador local estava indisponível e a prévia não estava acessível pelo navegador remoto.

Para repetir os testes a partir da pasta do site:

```sh
node tests/media.test.cjs
node tests/race-art.test.cjs
npm install --no-save --package-lock=false jsdom
node tests/view.test.cjs
```

`jsdom` é usado apenas nos testes; o site continua sem depender dele. Não inclua `node_modules` no deploy. A conferência com login real e Firebase online deve cobrir abertura de ficha, navegação em celular/PC e salvamento de anotações/traços pelo Mestre da campanha.

---

## Ícones novos no lugar dos emojis — 18/12/2026

- Todos os emojis do site (HTML, JavaScript, CSS, `regras.json` e antecedentes) foram substituídos por ícones SVG no estilo do design Midnight Bloom.
- Novo conjunto de interface: `css/ui-icons.css` (164 ícones em máscara SVG duotone, com gradiente violeta e rosa) e `js/ui-icons.js` (`HSUI.icon(nome)`, `HSUI.ic('ic:nome')`, figurinhas do chat `:nome:`). Uso em HTML: `<i class="uic uic-dice"></i>`; para herdar a cor do texto, a classe `mono`.
- Os tiles coloridos de raças, traços e capítulos (`js/icons.js`, `css/icons.css`) foram redesenhados: novo acabamento, brilho e preenchimento duotone nas formas fechadas.
- Os campos `icon` de `regras.json` e `js/data/backgrounds.js` agora guardam `ic:nome` em vez de emoji.
- O seletor de emojis do chat virou seletor de figurinhas em ícone. A mensagem guarda `:nome:` e mensagens antigas com emoji são mostradas como ícone.
- As marcas de porta e de luz no mapa usam SVG. O cache do service worker foi para a versão 43.
- Instale a pasta completa, incluindo `css/ui-icons.css` e `js/ui-icons.js`.

---

## Artes refeitas conforme referência — versão 7

As 24 imagens foram redesenhadas usando a referência visual enviada: traço anime fino, rostos expressivos, cabelos detalhados, iluminação suave e reflexos delicados. A galeria do livro e a seleção da ficha utilizam as novas versões.

Instale a pasta completa para atualizar também o cache (versão 42). As regras, as fichas e a configuração Firebase permanecem iguais à versão anterior.

---

## Atlas anime — atualização de 18/12/2026

- 24 novas ilustrações em estilo anime, com contornos desenhados e sombreamento de animação.
- Uma referência em cada seção de raça, galeria no capítulo Raças e miniaturas no editor da ficha.
- Clique ou toque nas ilustrações grandes para ampliar; Escape ou o botão de fechar encerra a visualização.
- As legendas explicam o exemplo retratado. As imagens não impõem roupas, gênero, classe ou uma única aparência aos personagens.
- Arquivos de arte em `assets/races/`, metadados em `js/race-art.js` e acabamento visual em `css/atlas.css`.
- Instale o conteúdo completo desta pasta, incluindo os novos arquivos de arte, CSS e JavaScript. O cache foi atualizado para a versão 42.
- Os textos das regras e a configuração Firebase foram preservados.

Verificações locais: `node tests/media.test.cjs` e `node tests/race-art.test.cjs`. Os testes utilizam código e dados locais; a conferência visual em navegador e a gravação em um Firebase real não foram executadas neste ambiente.

---

## Atualização visual — 17/12/2026

Esta versão reúne a identidade em preto, roxo e rosa e imagens para habilidades, técnicas e itens.

- No editor, abra **Habilidades e Técnicas**, escolha uma imagem, adicione ou salve a habilidade/técnica e depois clique em **Salvar Ficha**.
- Para trocar ou remover a imagem de uma habilidade/técnica existente, use seu botão de edição. Cancelar mantém a imagem anterior.
- Nos itens, use **Tipo, imagem e descrição**. Imagens e descrições também são preservadas ao alterar o inventário pela mesa.
- Toque ou clique na imagem para ampliar; feche com o botão de fechar ou com Escape.
- PNG, JPG, WebP e GIF são aceitos até 15 MB. O arquivo é convertido em uma imagem estática compacta; a animação de GIFs não é mantida.
- As imagens ficam nos mesmos registros da ficha. Esta alteração não exige novos índices ou novas regras do Firebase.

### Como colocar esta versão no ar

Extraia o ZIP e substitua os arquivos do site pelo conteúdo de `heartsoulfichas-main`, mantendo os arquivos na mesma estrutura. A configuração Firebase existente foi preservada. O service worker foi atualizado para a versão 42 para renovar o cache. Após a publicação, recarregue o site.

### Verificações desta entrega

Testes locais de lógica com DOM e Firebase simulados: criação, edição, cancelamento, remoção e serialização das imagens; conteúdo enviado ao salvamento; leitura de fichas antigas; preservação de imagens no inventário; bloqueio de salvamento enquanto imagens estão sendo processadas e de fichas excessivamente grandes; sintaxe JavaScript e referências locais.

Para repetir os testes locais de lógica, execute `node tests/media.test.cjs` com Node.js. Esses testes utilizam DOM e Firebase simulados.

A conferência visual em navegador e a gravação em um Firebase real não foram executadas neste ambiente.

---

# Heartsoul — Sistema de Fichas

Site para os jogadores criarem, salvarem e consultarem suas fichas de personagem
do sistema Heartsoul, com um painel separado para o mestre ver todas as fichas.

## O que tem aqui

- **Cadastro/login de jogadores** (e-mail e senha)
- **Login separado de mestre** (promovido manualmente por quem administra o projeto, ver Passo 6)
- **Criação de ficha guiada**: atributos (16 pts), perícias (6 pts, livres),
  raça (24 raças, traço fixo + 2 opcionais), antecedente (opcional, 35 opções),
  traços adicionais (6 pts, com traço maligno obrigatório), história/aparência/inventário
- **Minhas Fichas**: cada jogador só vê e edita as próprias fichas
- **Painel do Mestre**: cria pastas de campanha e vê as fichas que estão
  dentro delas, agrupadas por jogador (ver seção "Mais de um Mestre no
  mesmo site" abaixo)
- **Novidades (Patch Notes)**: histórico de mudanças do sistema (`patch-notes.html`
  + `patch-notes.json`), com um indicador no menu quando há novidade não vista.
  Pra registrar uma atualização nova, basta adicionar um objeto no topo do array
  de `patch-notes.json` (mesmo esquema de `id`, `date`, `title`, `tags`, `changes`
  dos itens que já existem lá)
- Tudo salvo na nuvem via **Firebase** (gratuito), então funciona em qualquer
  dispositivo, sem perder nada ao fechar o navegador

## Passo 1 — Projeto Firebase compartilhado

O Heart Soul está configurado para **neverheroes-2be0d**, o projeto Firebase
do Shinigamis & Hollows. A configuração já está em `js/firebase-config.js`
e o alvo está em `.firebaserc`; não é necessário criar outro projeto.

O Firebase Authentication é compartilhado. Quem já tem conta pode entrar
com o mesmo e-mail e senha ou Google. O primeiro login cria um perfil próprio
em `hsUsers/{uid}`, inicialmente jogador. O cargo de Mestre é independente
dos demais RPGs. Fichas, pastas, mesas e NPCs usam `hsSheets`, `hsFolders`,
`hsTables` e `hsNpcTemplates`; a subcoleção de membros é `hsMembers`.
Excluir o perfil Heart Soul não exclui a conta Firebase compartilhada.

## Passo 2 — Conferir Autenticação

No projeto compartilhado, confirme que E-mail/senha e Google estão ativos.
Em Authentication > Settings > Authorized domains, confira se o domínio
do Heart Soul está autorizado, especialmente para login Google.

## Passo 3 — Publicar as regras e índices do Firestore

**Antes de publicar, faça backup das regras e índices ativos do projeto.**
O arquivo `firestore.rules` contém as regras do Shinigamis & Hollows da
Leva 41, preservadas, mais as do Heart Soul com nomes independentes.
Compare com as regras publicadas: se houver alterações posteriores/outros
sistemas, mantenha-as e incorpore apenas `firestore-heartsoul-bloco.txt`
dentro do bloco `match /databases/{database}/documents`. Não substitua
regras atuais por uma versão mais antiga sem conferir.

Publique o resultado no projeto **neverheroes-2be0d**. Acrescente os
índices de `firestore.indexes.json` aos índices já existentes, sem apagar
os dos demais RPGs. Aguarde a criação dos índices antes de usar as mesas.
O código, por si só, não aplica as regras nem cria índices no Firebase.

## Passo 4 — Dados anteriores

A troca de projeto não transfere os dados de `fichas-heartsoul`. Os dados
antigos continuam no projeto original; este ZIP não executa migração,
não recria usuários antigos nem copia fichas. Se necessário, faça uma migração
autorizada com backup e mapeamento dos UIDs antes da troca em produção.
Teste login, criação de ficha, campanhas, mesas e chat com contas de teste.

## Passo 5 — Publicar no GitHub Pages

1. Crie um repositório novo no GitHub (pode ser público ou privado — se for
   privado, o GitHub Pages exige plano pago; público funciona no plano
   gratuito).
2. Suba todos os arquivos desta pasta para o repositório (mantendo a
   estrutura de pastas `css/`, `js/`, e os arquivos `.html` na raiz).
3. No repositório, vá em **Settings > Pages**.
4. Em "Source", escolha a branch `main` (ou `master`) e a pasta `/ (root)`.
   Salve.
5. Em alguns minutos, o GitHub vai te dar um link tipo
   `https://seu-usuario.github.io/nome-do-repo/`. Esse é o link que você
   compartilha com seus players.

## Passo 6 — Criar sua conta de mestre

Não existe mais tela de "criar conta de Mestre" com senha secreta — isso
foi removido de propósito: como o site inteiro roda no navegador, qualquer
senha ali estaria visível pra quem soubesse abrir o código-fonte, e
antigamente as regras do Firestore não impediam ninguém de simplesmente
criar o próprio perfil já como Mestre. Agora toda conta nova nasce como
jogador, e virar Mestre é uma ação manual, feita por você (dono do
projeto) direto no painel do Firebase:

1. Abra o site publicado e entre como jogador com sua conta compartilhada
   (ou crie uma conta normal se ainda não tiver).
2. No [console do Firebase](https://console.firebase.google.com/), abra
   seu projeto → **Firestore Database** → coleção `hsUsers`.
3. Encontre o documento com o seu e-mail e mude o campo `role` de
   `"player"` para `"master"`.
4. Pronto — na próxima vez que entrar no site (ou recarregar a página),
   use "Sou Mestre" → "Entrar" com o mesmo e-mail e senha.

O mesmo passo 2-3 vale pra promover qualquer outra pessoa a Mestre depois
(por exemplo, se mais de uma pessoa do grupo vai narrar campanhas
diferentes — ver "Mais de um Mestre no mesmo site" abaixo).

## Como os jogadores entram

Cada jogador acessa o mesmo link e entra com a conta Firebase que já possui,
ou cria uma nova em "Sou Jogador" → "Criar conta". A partir daí, cada um só vê e edita as
próprias fichas — você, como mestre, vê todas.

## Mais de um Mestre no mesmo site (dono de pasta e dono de mesa)

Se o seu site tem mais de uma conta de Mestre (mais de uma campanha rodando
no mesmo lugar), cada Mestre só enxerga e só mexe no que é dele:

- **Pastas/campanhas**: cada Mestre cria as próprias pastas. Só o Mestre
  que criou uma pasta pode renomeá-la ou excluí-la; a pasta de outro Mestre
  nem aparece pra ele gerenciar (aparece só na lista que o jogador vê ao
  escolher em qual campanha a ficha dele entra, já que essa lista precisa
  mostrar as pastas de todo mundo).
- **Fichas**: o Painel do Mestre só mostra as fichas que estão dentro de
  uma pasta sua, mais as fichas que você mesmo criou como jogador. A ficha
  de um jogador que está na campanha de outro Mestre (ou que ainda não
  escolheu nenhuma pasta) não aparece pra você, e você não consegue abrir,
  editar ou excluir essa ficha mesmo tendo o link direto — isso é aplicado
  no próprio Firestore (`firestore.rules`), não só escondido na tela.
- **Mesas**: se você (Mestre) entrar numa mesa criada por outro Mestre —
  seja só espiando, seja porque também joga naquela campanha como jogador —
  você é tratado como jogador comum ali: não vê os controles exclusivos de
  Mestre (gerar/apagar mapa, névoa, desenhos, iniciativa, adicionar NPC,
  excluir a mesa, acompanhar todos os sussurros, ver quem está na mesa
  etc.), só mexe no próprio token, e as rolagens ocultas de outra pessoa
  continuam ocultas pra você. Isso também é reforçado no Firestore, então
  vale mesmo tentando pelo console do navegador.
- **Importante:** se você já tinha publicado uma versão anterior deste
  projeto (antes desse isolamento existir), é preciso **republicar o
  `firestore.rules`** (Passo 3) de novo — sem isso as regras antigas
  continuam valendo e um Mestre ainda consegue mexer no que é de outro.
  Fichas que já estavam numa pasta continuam funcionando normalmente depois
  de republicar; só é preciso reabrir e salvar cada ficha uma vez (ou usar
  o seletor de pasta no Painel do Mestre) se ela tiver sido colocada numa
  pasta antes desta atualização, pra preencher o novo campo interno que
  identifica o Mestre dono da pasta.

## Mesa de Tabletop (tabuleiro)

- Qualquer jogador logado pode clicar em **"🗺️ Mesa"** no menu, escolher uma
  mesa e clicar em **"Entrar na mesa com esta ficha"**: isso cria um token no
  tabuleiro com o mesmo nome e a mesma imagem de aparência cadastrados na
  ficha. O jogador arrasta o próprio token livremente. A partir de agora, se
  o jogador editar a aparência ou o nome da ficha depois, o token na(s)
  mesa(s) em que ele estiver é **atualizado automaticamente** ao salvar a
  ficha — não precisa mais voltar na Mesa para clicar em "Atualizar
  aparência" (o botão continua lá, útil só pra trocar de ficha ou entrar na
  mesa pela primeira vez).
- O Mestre cria mesas na própria tela da Mesa, pode gerar **mapas
  proceduralmente** em **8 tipos de bioma** (masmorra, caverna, ruínas,
  floresta, pântano, geleira, necrópole, cidade em ruínas) e **6 tamanhos**
  (minúsculo, pequeno, médio, grande, épico e colossal), pode adicionar
  tokens avulsos (monstros/NPCs, com upload de imagem) e pode mover/remover
  qualquer token.
- **Dados da mesa**: qualquer rolagem feita no painel "🎲 Dados" da Mesa
  agora aparece, em tempo real, para todos os jogadores presentes (antes só
  aparecia para quem rolou). Tem uma caixinha **"Ocultar esta rolagem dos
  outros jogadores"** — quando marcada, só quem rolou e o Mestre veem o
  resultado; os outros jogadores nem recebem a rolagem (a regra é aplicada
  no próprio Firestore, não só escondida na tela). O Mestre também tem essa
  opção, para rolagens secretas de NPCs.
- Tudo é sincronizado em tempo real via Firestore (coleções `hsTables`,
  `hsTables/{id}/tokens` e `hsTables/{id}/rolls`) — se dois jogadores estiverem
  na mesma mesa, cada um vê o outro se mover e rolar dados ao vivo.
- **Importante:** se você já tinha publicado uma versão anterior deste
  projeto, é preciso **republicar o `firestore.rules`** (Passo 3) de novo —
  a rolagem de dados compartilhada usa uma coleção nova (`rolls`) que só
  funciona com as regras atualizadas deste pacote. Sem isso, a Mesa continua
  funcionando normalmente, mas os dados dão erro de permissão.

## Seletor de cenas (estilo Owlbear Rodeo)

- No painel **🎬 Cenas** (só o Mestre vê), dá pra ter **várias cenas
  (mapas) preparadas de antemão** dentro da mesma mesa — ex.: "Taverna",
  "Masmorra — Nível 1", "Emboscada na estrada" — e trocar qual está sendo
  exibida com um clique em **"○ Usar"**. A troca aparece **na hora** para
  todos os jogadores presentes, exatamente como o seletor de cenas do
  Owlbear Rodeo.
- Cada cena guarda **seu próprio mapa** (gerado ou enviado), **seus
  próprios desenhos** (✏️) e **sua própria névoa de guerra** (🌫) — mudar de
  cena não apaga nem mistura o que foi preparado em outra.
- **"+ Nova cena"** cria uma cena em branco (dá pra nomear antes) e já a
  deixa ativa, pra você gerar ou enviar o mapa dela no painel de mapa logo
  abaixo. As setas **↑ ↓** reordenam a lista, e o **🗑** exclui uma cena
  (não é possível excluir a última restante).
- **NPCs por cena:** um monstro/NPC avulso criado enquanto uma cena está
  ativa só aparece nessa cena — assim, os goblins da masmorra não aparecem
  do nada na cena da taverna. Na lista "Fichas na mesa", um NPC que está em
  outra cena aparece esmaecido com "(outra cena)" e um botão **"📥 trazer"**
  pra Mestre trazê-lo pra cena atual, se quiser. As **fichas dos
  jogadores continuam as mesmas em qualquer cena** — o grupo "atravessa"
  de uma cena para a outra junto, sem precisar recriar tokens.
- **Iniciativa por cena:** "+ Adicionar tokens presentes" agora só traz pra
  lista quem está de fato na cena atual (NPCs de outra cena ficam de fora),
  pra não misturar o combate de uma cena com monstros que não estão nela.
- Mesas criadas antes deste recurso são **migradas automaticamente**: na
  primeira vez que o Mestre abrir uma mesa antiga, o mapa que já existia
  vira a "Cena 1" e os desenhos/névoa de antes são preservados nela.
- **Importante:** isto usa uma coleção nova no Firestore (`scenes`, dentro
  de cada mesa) e um novo campo (`sceneId`) em `drawings` e `fog` — se você
  já tinha publicado uma versão anterior, **republique o `firestore.rules`**
  (Passo 3) de novo, senão o painel de cenas dá erro de permissão.

## Dano e cura automáticos nas rolagens da mesa

- No painel **🎲 Dados** da Mesa, abaixo do campo de comando, dá pra escolher
  um **alvo** (qualquer token presente na cena atual — ficha de jogador ou
  NPC do Mestre). Ao escolher um alvo, aparecem mais dois campos: a **parte
  do corpo** (Cabeça, Tronco, Braço Esquerdo, Braço Direito, Perna Esquerda,
  Perna Direita) e a **ação** (⚔️ Causar dano ou ❤️ Curar).
- Com alvo, parte e ação marcados, ao clicar em "Rolar" o **total da própria
  rolagem** já é debitado (dano) ou somado (cura) automaticamente no HP
  daquela parte do token-alvo — sem nenhum passo manual a mais. O resultado
  (ex.: "Cabeça: 14 → 6 HP") aparece tanto no histórico de rolagens quanto
  atualizado na hora para todos os presentes na mesa.
- Deixando o alvo em "— sem alvo —" a rolagem funciona exatamente como
  antes (livre, sem mexer em HP de ninguém).
- Cada token na mesa guarda seu próprio HP por parte (separado da ficha, pra
  funcionar também com NPCs avulsos que não têm ficha nenhuma). Quando um
  jogador entra na mesa com uma ficha, o HP do token começa igual ao da
  ficha (Cabeça, Tronco, Braços e Pernas); um NPC avulso criado pelo Mestre
  começa com 10/10 em cada parte, ajustável manualmente.
- Na lista **"Fichas na mesa"**, o botão **"❤ HP"** ao lado de cada token
  (visível pra você no seu próprio token, e pro Mestre em qualquer um)
  expande um mini-editor com o HP atual/máximo de cada uma das 6 partes,
  para corrigir um valor a qualquer momento (não só via rolagem).
- **Importante:** isto usa um novo campo (`hp`) dentro de cada token — se
  você já tinha publicado uma versão anterior deste projeto, é preciso
  **republicar o `firestore.rules`** (Passo 3) de novo, senão aplicar
  dano/cura no token de outra pessoa (por exemplo, um jogador atacando um
  NPC do Mestre) dá erro de permissão. Mover, girar e as outras ações do
  próprio token continuam funcionando normalmente mesmo sem republicar.

## Chat da mesa

- Com uma mesa aberta, aparece um **botão flutuante 💬** no canto inferior
  direito da tela (funciona em desktop e mobile). Clicar abre um popup de
  conversa com 2 abas:
  - **📣 Geral** — todos os presentes na mesa veem e enviam.
  - **🤫 Sussurro** — pensado para 2 personagens conversarem "dentro do RP"
    sem os outros jogadores saberem, mas o **Mestre desta mesa sempre
    consegue ler**. Na aba de Sussurro, o Mestre tem um seletor com
    **"👁️ Ver todos os sussurros"** (modo padrão, acompanha todas as
    conversas da mesa sem precisar escolher uma dupla) e também pode
    **escolher um jogador da lista para sussurrar diretamente com ele**
    (ex.: dar uma dica privada, falar "como um NPC à parte", etc.) — vira
    uma conversa normal entre os dois, que os dois leem, e o Mestre continua
    enxergando as outras também. Dentro do modo "ver todos", também dá pra
    clicar no **nome de qualquer pessoa** numa mensagem observada para
    entrar direto na conversa com ela, sem precisar usar o seletor. Se o
    site tiver mais de um Mestre (mais de uma campanha), só o Mestre
    **dono desta mesa** vê os sussurros dela — o de outra campanha não tem
    acesso.
- O botão de **–** minimiza o popup sem perder a conversa (fecha só
  visualmente; reabrir mostra tudo de novo); o **✕** fecha de vez. Um
  contador vermelho aparece no botão flutuante quando chegam mensagens
  novas com o chat fechado/minimizado, e cada aba (Geral/Sussurro) agora
  também mostra uma **bolinha própria** quando ela especificamente tem
  mensagem nova, mesmo com o popup aberto na outra aba.
- Mensagens de sussurro têm um visual levemente diferente (borda
  tracejada, itálico) para não se confundir com o chat geral à primeira
  vista, e mensagens do Mestre — em qualquer canal — ganham uma etiqueta
  **"Mestre"** ao lado do nome.
- No mobile o popup ocupa quase a tela toda, com abas, campo de texto e
  botão de enviar maiores para o toque.
- **Importante sobre permissões:** o cliente só *sugere* o canal e o
  destinatário do sussurro — quem garante que ele não vaza para quem não
  deveria ver é a regra do Firestore (`firestore.rules`), aplicada mensagem
  por mensagem, no mesmo estilo já usado nas rolagens de dados ocultas.
  Este projeto não tem um servidor Node/Socket.IO próprio — quem faz esse
  papel de "validação no servidor" aqui é o próprio Firestore.
- **Limitação conhecida:** a lista de destinatários de Sussurro é montada a
  partir de quem já "entrou na mesa com uma ficha" (tem um token no
  tabuleiro) — um jogador que só entrou na mesa mas ainda não escolheu uma
  ficha não aparece como destinatário até fazer isso.
- **Importante:** isto usa uma coleção nova no Firestore (`chatMessages`,
  dentro de cada mesa) — se você já tinha publicado uma versão anterior,
  **republique o `firestore.rules`** (Passo 3) de novo, senão o chat dá erro
  de permissão. Se você já tinha publicado a versão *com* o canal Privado
  antigo, republicar de novo também é o que corrige um bug de escopo do
  Sussurro (antes, qualquer conta de Mestre no site — não só o Mestre da
  mesa — conseguia ler o sussurro de qualquer mesa).

## Ferramentas de mapa

Uma barra de ferramentas aparece acima do tabuleiro (✋ Mover é a padrão —
arrastar move o mapa, roda do mouse/pinça dá zoom, exatamente como antes):

- **📏 Régua** — clique e arraste sobre o mapa para medir a distância entre
  dois pontos, em número de casas da grade. Os dois pontos agora **encaixam
  no centro da célula mais próxima** (a mesma regra de "🧲 Encaixar na
  grade" usada para soltar tokens), com as duas células destacadas na tela
  para ficar claro de onde a que ponto a medida está sendo feita — segure
  **Alt/Option** para medir livre, sem encaixar (útil pra medir algo que não
  está alinhado à grade). É só uma medida na tela de quem está usando (não
  fica salva nem aparece pra outros jogadores).
- **📍 Marcar** — qualquer jogador pode clicar num ponto do mapa pra chamar
  atenção de todos; aparece um círculo pulsante ali por ~1,5s pra todo mundo
  presente na mesa, e some sozinho.
- **✏️ Desenhar** (só Mestre) — desenha traços livres por cima do mapa
  (5 cores disponíveis), úteis pra marcar rotas, áreas de efeito, etc. Fica
  salvo e visível a todos até o Mestre clicar em "🧹 Limpar desenhos".
- **🌫 Névoa** (só Mestre) — arraste para cobrir uma área do mapa com névoa
  de guerra; jogadores veem essa área totalmente escondida, o Mestre a vê
  semitransparente (pra saber o que está escondendo sem perder a visão geral
  do mapa). Clique numa área já coberta pra revelá-la, ou use "☀️ Revelar
  tudo" pra remover toda a névoa de uma vez.
- **Girar/redimensionar/camada do token** — na lista "Fichas na mesa", cada token tem
  botões ⟲ ⟳ (girar 15°), − + (de 0,5× a 3× o tamanho de uma célula), e agora também
  ⬆︎ **Trazer para frente** / ⬇︎ **Enviar para trás**, pra resolver quando um token
  grande acaba cobrindo outro menor no mapa.
- **Mapa próprio** — no painel do Mestre, além de gerar mapas
  proceduralmente, dá pra enviar uma imagem sua (comprada, desenhada, print
  de outro programa etc.). Escolha o arquivo, informe em quantas colunas a
  grade deve dividir a imagem e clique em "Enviar mapa" — a grade é
  desenhada por cima automaticamente, do mesmo jeito que nos mapas
  procedurais, pra encaixar os tokens certinho.

**Importante:** estas ferramentas usam três coleções novas no Firestore
(`drawings`, `fog`, `pings`, dentro de cada mesa) — se você já tinha
publicado uma versão anterior, **republique o `firestore.rules`** (Passo 3)
de novo, senão elas dão erro de permissão.

## Estrutura de arquivos

```
index.html            → tela de login/cadastro (jogador e mestre)
minhas-fichas.html     → lista de fichas do jogador logado
ficha-editor.html      → criação/edição de ficha (o "assistente" com as etapas)
ficha-view.html         → visualização de uma ficha específica
master.html             → painel do mestre (todas as fichas, por jogador)
mesa.html                → mesa de tabletop: mesas, tokens (fichas) e mapas do mestre
livro-de-regras.html    → compêndio de regras do sistema, com busca e navegação por capítulos
css/style.css            → visual do site
js/data.js                → dados do sistema (raças, traços, antecedentes) — gerado do livro de regras
js/firebase-config.js     → configuração Firebase compartilhada, já preenchida
js/firebase-init.js       → inicialização do Firebase e funções auxiliares
js/editor.js               → lógica da criação de ficha
js/view.js                  → lógica da visualização de ficha
js/master.js                → lógica do painel do mestre
js/mesa-board.js               → mesa de tabletop: estado, cores, lobby, cenas, presença, zoom/pan
js/mesa-tools.js               → mesa: régua, desenhar, névoa, marcar, áreas de efeito
js/mesa-tokens.js              → mesa: tokens, HP, iniciativa, mapa do mestre
js/mesa-dice.js                → mesa: rolagens de dados
js/mesa-chat.js                → mesa: chat (geral/sussurro)
js/mesa-init.js                → mesa: inicialização (carregar sempre por último)
                                 (os 6 acima eram um só js/mesa.js; divididos por tamanho —
                                 ver ordem de carregamento em mesa.html)
js/mapgen.js                  → gerador procedural de mapas de batalha (masmorra/caverna)
firestore.rules              → regras de segurança do banco de dados
```

## Dúvidas comuns

**"Erro: Firebase: Error (auth/configuration-not-found)"** — normalmente
significa que o método E-mail/senha não foi ativado (Passo 2) ou que as
chaves em `firebase-config.js` estão erradas.

**Um jogador não consegue ver a ficha dele** — confira se as regras do
Firestore (Passo 3) foram publicadas corretamente.

**Quero mudar o limite de pontos (16 de atributo, 6 de perícia, 6 de traço)**
— esses números estão no topo do arquivo `js/editor.js`, nas constantes
`ATTR_POOL_MAX`, `SKILL_POOL_MAX` e `TRAIT_POOL_MAX`.

### Verificação desta integração

- Configuração Firebase idêntica à do Shinigamis & Hollows (Leva 41).
- Sintaxe JavaScript dos arquivos locais e scripts das páginas verificada.
- Criação e reaproveitamento de perfil Heart Soul simulados localmente.
- Regras existentes da Leva 41 preservadas e caminhos das coleções conferidos.
- Não houve acesso ao Firebase de produção: regras e índices não foram publicados,
  e o login real, as operações de mesa e a compilação das regras pelo Firestore
  ainda precisam ser validados no projeto.

