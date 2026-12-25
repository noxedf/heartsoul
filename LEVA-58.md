# Leva 58 · Energia e vínculos

Esta versão inclui o site completo e preserva a revisão de criação híbrida de habilidades. Publique o conteúdo do ZIP mantendo a estrutura. As regras e os índices do Firestore permanecem iguais.

## Primeira sessão

1. No editor, escolha a energia inicial e abra Energia e vínculos. Registre afinidades, estudos ou domínios e salve a ficha. Use os campos de componentes nas habilidades e técnicas.
2. Na visualização da ficha, configure os registros com o custo anterior ao desconto de proficiência. O modo semiautomático vem selecionado. Duração zero deixa o prazo aberto. O primeiro turno conta na duração.
3. Para chamar uma criatura, crie uma ficha no registro de invocação, familiar ou companheiro. O jogador solicita a entrada. Na mesa, o mestre abre Vínculos no token do invocador, confere a solicitação e clica em Invocar. Os jogadores não precisam de permissão de mestre.
4. O mestre pode abrir Ficha e combate diretamente na criatura. Os valores ao vivo prevalecem sobre a ficha anterior. Para remover, use Retirar no vínculo, antes de excluir o invocador, a cena ou a mesa. O controle automático exige que a ficha do invocador esteja na cena e acessível ao mestre.
5. Para grupos, use iniciativa coletiva e o mesmo nome de grupo na ficha do invocador. Configure custos individuais ou indique uma única manifestação responsável pela concentração compartilhada. Reveja a CCS se retirar o responsável.
6. Para compartilhar energia, habilite a transferência, selecione a energia e cadastre na criatura uma reserva de mesmo nome. Use valores positivos para enviar e negativos para receber. Para fusão, configure a transformação conjunta na ficha e abra Transformações pelo vínculo.
7. Em Reservado, o mestre guarda cláusulas e propriedades ocultas separadas da ficha. Revelar trecho envia apenas o título e o texto digitados. Aplicar efeito visível também publica os modificadores em um registro da ficha. Não escreva segredos nos campos comuns. O titular da ficha tem acesso e permissão de edição dos campos comuns.
8. Em contratos, configure os modificadores normais e os de violação. Ao registrar a violação, a penalidade substitui os benefícios. Eventos narrativos, descobertas, purificações, consequências de morte e decisões sobre controle requerem confirmação ou ajuste do mestre.

## Operação

O modo manual processa uma rodada por comando. O semiautomático acumula confirmações a cada virada. O automático processa duração, manutenção e encerramento pela iniciativa. Na ficha fora da mesa, use o avanço próprio sem repetir a iniciativa. Cada painel de vínculos tem um botão Atualizar. Aplique gastos do combate local antes de mudar vínculos e reabra o combate depois.

As fichas grandes, especialmente com imagens, podem chegar ao limite do Firestore. Prefira retratos compactos. As informações dos vínculos ficam em codex58 na ficha. As instâncias e os registros privados do mestre usam hsNpcTemplates. Não é necessário instalar uma nova coleção.

## Validação

Os testes em tests/vinculos58.test.cjs e tests/vinculos58.browser.cjs cobrem as regras e o ciclo de invocação. O teste de navegador usa Playwright, Chromium e Firebase simulado. Antes da primeira sessão online, confira as permissões do mestre da campanha, o acesso do jogador e o ciclo de criação e retirada de uma criatura de teste.
