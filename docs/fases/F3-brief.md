# Brief F3 — Categorias

Referência: `docs/FSD.md` seções 3.2, 4.1, 4.2, 5.1 a 5.4, 5.6, 6.1 a 6.4, 7.1, 7.3, 10.1, 10.2 e F3 da seção 11. Faça **uma tarefa por sessão**, na ordem, cada uma na sua branch a partir da `main` atualizada, com PR e CI verde antes da próxima. O usuário diz qual tarefa fazer.

## Regras comuns
- **Ciclo TDD obrigatório** (AGENTS.md): commit `test` (vermelho, saída da falha colada **literalmente** no resultado), `feat`/`fix` (verde) e `refactor`, nessa ordem. Siga o checklist de estilo do AGENTS.md.
- Módulo `src/modules/category/` com `category.schemas.ts`, `category.service.ts`, `category.types.ts` e `category.resolver.ts` (FSD 3.2). Registrar o resolver em `src/graphql/schema.ts` pelo mesmo padrão de fábrica do `AuthResolver` (sem instanciar resolver sem service).
- Camadas: o *resolver* chama `requireAuth` **antes** de validar a entrada, valida com Zod e delega; o *service* é o único a usar o Prisma e todo método recebe `userId` por parâmetro. O dono nunca vem do cliente.
- **Isolamento:** toda leitura, atualização e exclusão filtra por `userId`. Categoria inexistente ou de outra pessoa devolve o mesmo `NOT_FOUND` ("Registro não encontrado.") e gera a linha de log `access.not_found` (sem id do usuário, e-mail ou token).
- Enums GraphQL `CategoryIcon` (16) e `CategoryColor` (7) como na seção 5.1; o banco guarda o nome lucide em minúsculo (`briefcase-business`) e a cor em MAIÚSCULAS. Um mapa único faz a conversão nos dois sentidos.
- Nada que o teste execute lê o módulo `env`. Testes de banco usam `createTestDatabase()`. Como as mutations de transação só chegam na F4, os testes criam transações direto pelo `testDb.prisma`.
- Nenhuma dependência nova prevista. Rodar `schema:emit` (sem `.env`), `lint`, `typecheck`, `test`, `build` e `prettier --check` e colar a saída literal no resultado.

## Tarefa 1 — `feat/categorias-crud`
Fazer:
- Mutations `createCategory(input: CategoryInput!): Category!`, `updateCategory(id: ID!, input: CategoryInput!): Category!` e `deleteCategory(id: ID!): Boolean!`, todas protegidas.
- Tipos `Category` (com `transactionCount: Int!` e `balanceCents: Float!`) e `CategoryInput` conforme 5.2 e 5.3.
- Validação do título e da descrição (decisão do usuário em 12/12, ver a seção "Regra de texto" abaixo). Ícone e cor só das listas. Descrição ausente, `""` ou vazia depois da normalização vira `null`.
- A atualização substitui todos os campos (5.3) e não altera as transações da categoria.
- `titleKey` = título normalizado, em minúsculo e **sem acentos** (`toLowerCase()`, depois `normalize('NFD')` e remoção das marcas `\p{M}`): "Água", "ÁGUA" e "Agua" têm a mesma chave `agua`. O `title` é gravado com acento, como a pessoa digitou (após a normalização). Título repetido pela mesma pessoa (sem diferenciar maiúsculas nem acentos) devolve `CATEGORY_DUPLICATE`, ao criar e ao editar, a partir do `P2002` do Prisma (sem consulta prévia). Editar a própria categoria mudando só caixa ou acento do título é permitido.
- `transactionCount` e `balanceCents` (6.4: entradas menos saídas, pode ser negativo) calculados no service com agregação do Prisma (`groupBy`/`_sum`/`_count`), sem SQL bruto e sem buscar todas as transações. Uma função do service calcula para uma lista de ids e é reaproveitada na Tarefa 2.
- Excluir apaga a categoria; as transações dela ficam com `categoryId` nulo (o `onDelete: SetNull` do schema faz isso) e não são apagadas.
- Atualizar o FSD (decisões novas, rótulo `[spec]` em `docs/ERROS.md`): 4.1 (comentário do `titleKey`), 4.2 e 6.1 ("único sem diferenciar maiúsculas nem acentos"), 6.1 (a regra de texto abaixo), 6.2 (as mensagens abaixo) e 8.9 (contador de caracteres, abaixo).
- Regerar e versionar `schema.graphql`.

### Regra de texto (título e descrição)
Uma função única no módulo (ex.: `buildTextSchema`), aplicada na ordem, cada passo com a sua mensagem:
1. **Normalizar** (em silêncio): `normalize('NFC')`, remover os espaços das pontas e trocar espaços repetidos por um só. NFC é obrigatório: "Café" digitado e "Café" colado de PDF/Mac têm bytes diferentes e virariam categorias "iguais" lado a lado.
2. Vazio → "Campo obrigatório." (só no título; na descrição vira `null`).
3. **Borda:** começa com letra ou número; termina com letra ou número (a descrição também pode terminar com `)`). Letra = `\p{L}` com flag `u`, nunca `[a-zA-Z]` (recusaria acentos).
4. **Caracteres permitidos:** título = letras, números, espaço, ponto e hífen; descrição = esses mais vírgula, parênteses e barra.
5. **Sequência de sinais:** recusar sinal repetido (`..`, `--`, `,,`, `//`, `((`, `))`), espaço antes de `.`, `,` ou `)`, espaço depois de `(`, e `.`/`,` seguidos de outro sinal.
6. **Tamanho** (depois da normalização): título 1 a 40; descrição até 120.

Mensagens (acrescentar ao FSD 6.2):
| Situação | Mensagem |
|---|---|
| Título: borda | "O título deve começar e terminar com letra ou número." |
| Título: caractere | "Use apenas letras, números, espaços, pontos e hífens." |
| Título: longo | "O título deve ter no máximo 40 caracteres." |
| Descrição: borda | "A descrição deve começar com letra ou número e terminar com letra, número ou parêntese." |
| Descrição: caractere | "Use apenas letras, números, espaços e os sinais . , - ( ) /" |
| Descrição: longa | "A descrição deve ter no máximo 120 caracteres." |
| Sequência de sinais (ambos) | "Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula." |

Casos de teste obrigatórios (`it.each`), conferidos num protótipo em 12/12:
| Campo | Entrada | Esperado |
|---|---|---|
| título | `"   ."`, `".   "`, `"Comida ."` | borda |
| título | `"Comida..boa"`, `"Comida--boa"`, `"Comida .boa"` | sequência |
| título | `"Água/Luz"`, `"Gastos, casa"` | caractere |
| título | `"   a"` → `"a"`; `"Comida "` → `"Comida"`; `"Comida  boa"` → `"Comida boa"` | aceito, normalizado |
| título | `"Comida-boa"`, `"Comida - boa"`, `"Sr. Silva"`, `"99 Táxi"`, `"José"` | aceito |
| título | `"Cafe"` + U+0301 (acento solto) | gravado igual a `"Café"` (NFC) e duplicata de "Café" |
| descrição | `"Água, luz e gás"`, `"Gastos (casa)"`, `"Água/Luz"` | aceito |
| descrição | `"etc."`, `"Mercado ,"`, `"(casa) x"` | borda |
| descrição | `"Gastos ( casa)"`, `"Gastos (casa )"`, `"a,,b"`, `"Sr.,x"` | sequência |
| chave | `"  ÁGUA  "`, `"Agua"`, `"Água"` | mesma `titleKey` `agua` |

### Contador de caracteres (só documentar no FSD 8.9; a tela é da F7)
Título e descrição do modal de categoria: limite rígido (`maxLength` 40/120); contador "N/40" junto ao campo, atualizado a cada tecla; ao atingir o limite, borda e contador em vermelho e a mensagem de "longo" da tabela acima; texto colado maior é cortado no limite e mostra a mesma mensagem. O front repete a regra de texto do servidor (FSD 6.1).

Aceite:
- Cria e devolve a categoria com `transactionCount` 0 e `balanceCents` 0, título sem espaços nas pontas e descrição `null` quando vazia.
- Título duplicado (inclusive com caixa ou acento diferente) devolve `CATEGORY_DUPLICATE` ao criar e ao editar. Outra pessoa pode usar o mesmo título.
- Todos os casos da tabela "Casos de teste" passam, com `VALIDATION` e `fields` com a mensagem certa; também título vazio, título com 41 e descrição com 121 caracteres. Ícone ou cor fora da lista devolvem `VALIDATION`.
- "Água" e "Agua" da mesma pessoa: a segunda devolve `CATEGORY_DUPLICATE`; o banco guarda `title` "Água" com acento.
- `transactionCount` e `balanceCents` corretos com entradas e saídas misturadas, inclusive saldo negativo. Transações de outra categoria ou de outra pessoa não entram na conta.
- **Acesso cruzado:** a pessoa B não edita nem exclui a categoria da pessoa A (`NOT_FOUND`, igual a um id inexistente), e a categoria de A continua intacta no banco.
- Excluir uma categoria com transações devolve `true`, a categoria some e as transações continuam existindo com `categoryId` nulo e o mesmo valor.
- Sem sessão, as três mutations devolvem `UNAUTHENTICATED`, inclusive com entrada inválida.
- Nenhum nome de tabela, campo ou código do Prisma aparece na resposta.
- CI verde, inclusive a conferência do `schema.graphql`.

Não fazer: query `categories`/overview; transações; telas.

## Tarefa 2 — `feat/categorias-overview`
Fazer:
- Query protegida `categories: CategoriesOverview!` (5.2):
  - `categories`: todas as categorias da pessoa, com `transactionCount` e `balanceCents`, ordenadas por título em ordem alfabética pt-BR sem diferenciar maiúsculas nem acentos (`Intl.Collator('pt-BR', { sensitivity: 'base' })`, no service);
  - `totalCategories`: quantidade de categorias da pessoa;
  - `totalTransactions`: todas as transações da pessoa, inclusive as sem categoria;
  - `mostUsed`: categoria com maior `transactionCount`; empate decidido pela mesma ordem alfabética; `null` se nenhuma categoria tem transação (transações sem categoria não contam, 6.4).
- Reaproveitar a função de contagem e saldo da Tarefa 1; no máximo um número fixo de consultas, independente da quantidade de categorias.
- Regerar e versionar `schema.graphql`.

Aceite:
- Pessoa sem categorias recebe lista vazia, totais 0 e `mostUsed` `null`, sem erro.
- Ordem alfabética correta com acentos e caixa misturados ("água", "Banco", "Ônibus", "zebra").
- `totalTransactions` inclui as sem categoria; `mostUsed` as ignora; empate de contagem resolvido pelo título.
- Isolamento: os dados de B nunca aparecem para A (categorias, contagens, saldo, totais e `mostUsed`).
- Sem sessão devolve `UNAUTHENTICATED`.
- CI verde.

Não fazer: transações (F4); `dashboard`; telas.

## Fim da F3
Atualizar `docs/STATUS.md` (com o número do PR já mesclado nas linhas anteriores). A F4 só começa com as 2 tarefas mescladas.
