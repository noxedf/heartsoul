# HeartSoul v81

## Publicação

1. Antes de publicar o site, acrescente este bloco dentro de `match /databases/{database}/documents` nas regras atuais do Firestore. Preserve as regras dos demais sistemas. O arquivo firestore.rules incluído já contém o bloco.

```
match /hsPrivate/{uid}/{group}/{entry} {
  allow read, write: if request.auth != null && request.auth.uid == uid
    && group in ['preferences', 'sessions', 'copies'];
}
```

2. Publique os arquivos do site no mesmo endereço. A alteração não requer novos índices compostos.
3. No navegador antigo, entre na conta e abra **Minhas fichas → Importar dados da versão antiga**. Repita em cada navegador com dados antigos. A importação preserva os originais e ignora chaves já existentes na conta. Em dispositivo compartilhado, recuse a segunda pergunta se as preferências e o histórico dos livros pertencerem a outra pessoa.

## Uso

- **Editar ficha → 4B Proficiências** reúne XP energético, graus, CC, CCS, desconto, ofícios, conhecimentos e registros livres. Gerenciar ofícios abre a Jornada. Aplique as mudanças e salve a ficha. O bônus do ofício vale para a qualidade do produto.
- **Proficiências** na visualização mostra esses dados. A fonte de energia usa as regras da ficha, inclusive o modo especial de campanha.
- A conta guarda preferências, favoritos, capas, histórico, sessões de combate, notas e iniciativa do mestre, rascunhos e lixeira. Aguarde a confirmação de gravação. Aplicar um combate à ficha e salvar a ficha continuam sendo ações explícitas.
- Entre na conta e use uma conexão ativa para persistir dados. O login do Firebase e o cache de arquivos públicos continuam no navegador. A sincronização lê os dados ao abrir a página. Evite editar a mesma sessão ou rascunho simultaneamente em dois dispositivos.
- Os testes em DOM simulado não substituem a validação no projeto Firebase publicado. Para testar após a publicação, abra uma ficha em uma conta de teste, salve um ofício e um conhecimento, reabra em outro dispositivo e confira também os rascunhos e as preferências.
