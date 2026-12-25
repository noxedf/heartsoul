# HeartSoul · Leva 56

## Como usar

1. No painel do mestre ou na mesa, abra a biblioteca de NPCs e escolha **Bestiário e criação**. Um NPC antigo pode ser convertido e salvo como novo modelo.
2. Escolha a anatomia e a especialização antes de gerar. Revise a aba avançada. Use nomes idênticos para ligar partes, recursos, habilidades e fases.
3. Adicione cópias à cena. Abra **Ficha e combate** na lista de tokens para aplicar dano regional. Ao bloquear com o corpo, selecione a região usada. Marque o alcance de contra-ataque apenas se o agressor puder ser atingido.
4. Use **Encontros** para escolher fichas e adversários. Os NPCs simples precisam de conversão para participar da análise. Confira o cenário e os alertas. O índice é uma estimativa. As referências estão no capítulo Dificuldade de encontros.
5. Confirme o pagamento após a resolução. Uma cópia já paga continua marcada ao ser restaurada. Para um novo encontro independente, crie outra cópia do modelo original. Entregue itens e descobertas antes de remover o token.

## O que exige decisão do mestre

- No modo manual, avance a rodada e ajuste os efeitos na ficha. No semiautomático, avançar a rodada processa duração, recarga, manutenção e condições programadas. O automático também processa a virada de rodada pela iniciativa. Evite avançar duas vezes.
- O mestre confirma mudanças de fase e interpreta efeitos narrativos, biologia, condições especiais de vitória, extração em regiões destruídas e reflexão de dano. Configure equipamento recebido antes do uso. Os espólios transferem os dados básicos e a descrição do item.
- Os dados públicos do token incluem imagem, apelido, descrição e estado aparente quando habilitado. As anotações pessoais seguem as permissões da ficha e podem ser lidas pelo mestre autorizado.
- A distribuição requer acesso às fichas. Se outra janela alterar uma cópia, atualize o painel antes de repetir a operação.

## Instalação e verificação

Publique o conteúdo do ZIP na raiz do site preservando a estrutura. Não é necessário criar uma coleção ou substituir as regras do Firestore para esta versão. Modelos e instâncias usam hsNpcTemplates. As instâncias usam o identificador do token e guardam a mesa e a revisão. Use a remoção pela mesa para excluir também os dados da cópia.

O teste local usa Firebase simulado. Antes da primeira sessão, confira em uma mesa de teste com contas de mestre e jogador a visibilidade do token, a recompensa e o inventário. A publicação e os acessos ao banco real não fizeram parte da validação local.

Os testes específicos estão em tests/criaturas56.test.cjs e tests/criaturas56.browser.cjs. O primeiro usa Node.js. O segundo usa Playwright e @sparticuz/chromium.
