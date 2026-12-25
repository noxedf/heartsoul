# HeartSoul · Leva 57

## Uso

- No editor, abra Trajetória de classe para registrar cada marco e seus efeitos. Atualize Classe atual e salve a ficha. O mestre decide a evolução.
- Em Transformações, crie formas e estágios separadamente. Salve as alterações do editor antes de abrir outra tela. A ficha salva permite criar, ativar e encerrar as formas diretamente.
- Na mesa, use Transformações em Seus recursos ou no token vinculado. O mestre pode encerrar ou ativar uma forma excepcionalmente, sem custo, ou ajustar a duração e a recarga.
- Dê o mesmo nome de linha aos estágios que se substituem. O último retrato ativo tem prioridade. A forma anterior permanece encerrada depois de uma troca de estágio.
- Em automação semiautomática, confirme as pendências da rodada. No modo manual, processe a rodada da própria forma. Em modo automático, a iniciativa da mesa controla os ciclos. O botão de rodada fora da mesa destina-se a sessões sem iniciativa compartilhada.
- O painel local de combate lê os bônus, habilidades e reservas ao abrir. Aplique primeiro os gastos da sessão local e reabra depois de trocar de forma. Edições concorrentes podem exigir recarregamento.
- As habilidades de forma oferecem nome, efeito, CC e custos de ativação. Efeitos textuais, gatilhos, ações, testes de controle, consequências e evoluções são decididos na mesa. Os seis pontos corporais aceitam bônus de HP. Regiões adicionais usam o painel da forma e podem transferir lesões ao corpo. Uma anatomia completamente independente exige arbitragem do mestre.

## Instalação e validação

O ZIP contém o site inteiro. Publique os arquivos preservando a estrutura do diretório. As regras e os índices do Firestore foram preservados. Os novos campos forms57, scores57 e path57 ficam na ficha. Regiões adicionais e reservas temporárias ficam no HP regional. Evite salvar com versões antigas do site após a atualização.

O mestre precisa ter acesso à ficha vinculada à campanha para automatizar a virada de rodada. Confira o vínculo antes da sessão. A validação local usa Firebase simulado. Os testes específicos estão em tests/formas57.test.cjs e tests/formas57.browser.cjs. O primeiro usa Node.js e o segundo também requer Playwright e @sparticuz/chromium.
