# Brief F4 — Transações e Dashboard

Referência: `docs/FSD.md` seções 3.2, 4.1, 4.2, 4.4, 5.1 a 5.6, 6.1 a 6.4, 7.1, 7.3, 10.1, 10.2 e F4 da seção 11. Branch única `feat/transacoes-dashboard` (PLANO.md), construída em **3 blocos na ordem abaixo**. Cada bloco tem o seu ciclo TDD completo (`test` → `feat`/`fix` → `refactor`) e pode ser uma sessão separada na mesma branch. Ao fim de cada bloco: suíte verde, commit, `docs/fases/F4-resultado.md` atualizado. O PR só é aberto pelo usuário depois do Bloco 3.

## Regras comuns
- Regras do AGENTS.md valem integralmente, inclusive as de 14/12: reutilizar helpers de `src/lib` e `tests/helpers` (os que você criar e forem usados em 2+ arquivos vão para lá); testes de erro com caso de controle; listar e justificar testes que já passam no commit vermelho; coluna Prevenção no ERROS.md.
- Módulos novos `src/modules/transaction/` e `src/modules/dashboard/` (`*.schemas.ts`, `*.service.ts`, `*.types.ts`, `*.resolver.ts`), registrados em `src/graphql/schema.ts` pelo padrão de fábrica existente. `src/lib/dates.ts` para datas (FSD 3.2).
- **Dependência entre módulos em um sentido só:** `transaction` e `dashboard` podem importar de `category` (tipos, enums e o cálculo de estatísticas); `category` **nunca** importa de `transaction` nem de `dashboard`. Para montar `Category` a partir do banco, exportar do módulo `category` a conversão já existente (`toCategoryOutput`/ícone/cor) e o `getCategoryStats`, sem duplicar o mapa de ícones.
- Resolver: `requireAuth` **antes** de validar; Zod; delega ao service. Service recebe `userId` e filtra por ele em toda leitura, alteração e exclusão. Recurso inexistente ou de outra pessoa → o mesmo `NOT_FOUND` + log `access.not_found` (sem dados pessoais).
- `Transaction.category` é `Category` completo (com `transactionCount` e `balanceCents`): calcular as estatísticas **uma vez por requisição** para o conjunto de categorias presentes (um `getCategoryStats` com a lista de ids), nunca uma consulta por item.
- `buildSchema` no máximo uma vez por arquivo de teste (ERROS.md, bug da `type-graphql@2.0.0-rc.3`). Transações de teste podem ser criadas pela mutation ou pelo `testDb.prisma`.
- Sem dependência nova. Rodar `schema:emit` (sem `.env`), `lint`, `typecheck`, `test`, `build` e `prettier --check` e colar a saída literal no resultado.

## Bloco 1 — CRUD de transações
Fazer:
- `src/lib/dates.ts`: funções puras `parseCivilDate('YYYY-MM-DD') → Date` (às `12:00:00Z`), `formatCivilDate(Date) → 'YYYY-MM-DD'` e `monthRange(month, year) → { gte, lt }` (`[dia 1 00:00Z, dia 1 do mês seguinte 00:00Z)`). Data inválida (formato errado, `2026-02-30`, `2026-13-01`) ou fora de `2000-01-01`–`2100-12-31` é recusada. Datas futuras são permitidas.
- Tipos `TransactionType` (enum `INCOME`/`EXPENSE`), `Transaction` e `TransactionInput` (FSD 5.2/5.3); `date` sai como texto `YYYY-MM-DD`.
- Mutations protegidas `createTransaction`, `updateTransaction(id, input)` (substitui todos os campos) e `deleteTransaction(id): Boolean!`.
- Validação (FSD 6.1): descrição pela **mesma regra de texto da descrição de categoria** (normalização NFC/trim/espaços, borda, caracteres `. , - ( ) /`, sequência de sinais), de 1 a 100 caracteres e obrigatória; `amountCents` inteiro de 1 a 2.000.000.000; tipo do enum; data válida; `categoryId` obrigatório. Reaproveitar a função de texto do módulo `category` (mover para `src/lib/` se for usada pelos dois módulos), não copiar.
- `categoryId` inexistente ou de outra pessoa → `NOT_FOUND`, sem criar nem alterar nada.
- Mensagens novas (acrescentar ao FSD 6.2, linha `[spec]` no ERROS.md): "Informe um valor maior que zero." (já existe) para valor ≤ 0; "O valor deve ser no máximo R$ 20.000.000,00." para valor acima do teto; "Informe uma data válida." para data inválida ou fora da faixa; "A descrição deve ter no máximo 100 caracteres.".

Aceite:
- Cria e devolve a transação com `date` igual ao texto enviado (inclusive `2026-01-01` e `2026-12-31`, sem mudar de dia por fuso) e `category` completa.
- Valores 0, negativo, 2.000.000.001 e decimal → `VALIDATION` com a mensagem certa; 1 e 2.000.000.000 aceitos. Datas `2026-02-30`, `2026-2-1`, `1999-12-31`, `2101-01-01` → `VALIDATION`; `2100-12-31` aceita.
- Descrição: os casos de borda/sequência da tabela da F3 também valem aqui (ao menos `"   ."`, `"Almoço ."`, `"a,,b"` recusados; `"Almoço no restaurante"`, `"Uber - centro"`, `"Mercado (mês)"` aceitos).
- **Acesso cruzado:** B não lê, edita nem exclui transação de A (`NOT_FOUND`, igual a id inexistente; transação de A intacta no banco); B não cria nem edita transação apontando para categoria de A (`NOT_FOUND`).
- Editar transação "sem categoria" (categoria excluída antes) exige `categoryId` válido e passa a ter categoria.
- Excluir devolve `true` e a transação some; as estatísticas da categoria mudam de acordo.
- Sem sessão, as três mutations → `UNAUTHENTICATED`, inclusive com entrada inválida.

## Bloco 2 — Lista, filtros e paginação
Fazer: query protegida `transactions(filter: TransactionFilter, page: Int = 1): TransactionPage!` (FSD 5.3 e 5.5).
- `pageSize` fixo 10 (constante, sem argumento); `page` ≥ 1, senão `VALIDATION`; página além da última → `items` vazio com `total` correto; `totalPages = ceil(total/10)`, 0 quando `total = 0`.
- Ordenação fixa: `date` desc, depois `createdAt` desc.
- Filtros combináveis: `search` (contém, na descrição, sem a opção `mode`; vazio ou só espaços = ausente; até 100 caracteres, senão `VALIDATION`), `type`, `categoryId`, `uncategorized: true` (só sem categoria), `month`+`year` (juntos; `month` 1–12, `year` 2000–2100).
- `VALIDATION` quando: só `month` ou só `year`; `uncategorized: true` junto com `categoryId`.
- `categoryId` inexistente ou de outra pessoa → lista vazia (`total` 0), sem erro e sem revelar nada.
- Itens e contagem com **o mesmo `where`**, executados juntos (`Promise.all` ou `$transaction`).

Aceite:
- 23 transações → página 1 com 10, página 3 com 3, página 4 vazia com `total` 23 e `totalPages` 3.
- Ordem correta com duas transações no mesmo dia (a criada depois vem antes).
- Cada filtro sozinho e combinados (busca + tipo + mês; categoria + mês; `uncategorized` + tipo), com o `total` batendo com os itens.
- Filtro de mês: transação de `2026-11-30` não aparece em dezembro; `2026-12-31` aparece em dezembro e não em janeiro de 2027.
- Busca "almoco" não encontra "Almoço" (limitação documentada no FSD 4.4): teste que **registra** esse comportamento.
- Isolamento: nenhuma transação de B aparece para A em nenhum filtro; `categoryId` de B → lista vazia.
- Sem sessão → `UNAUTHENTICATED`.

## Bloco 3 — Dashboard
Fazer: query protegida `dashboard(month: Int!, year: Int!): DashboardSummary!` (FSD 5.2 e 6.4), validação igual à do filtro (`month` 1–12, `year` 2000–2100).
- `balanceCents`: Σ entradas − Σ saídas de **todas** as datas, inclusive sem categoria.
- `monthIncomeCents` e `monthExpenseCents`: só o mês/ano informado (usar `monthRange`), inclusive sem categoria.
- `recent`: as 5 mais recentes (mesma ordenação da lista), com `category` completa ou `null`.
- `categories`: até 5 categorias **com pelo menos 1 transação**, por `transactionCount` desc e empate pelo título com o mesmo `Intl.Collator('pt-BR', { sensitivity: 'base' })` da F3.2 (reaproveitar, não copiar); sem categoria não conta.
- Somas com `aggregate`/`groupBy` do Prisma (sem buscar todas as transações); número fixo de consultas.

Aceite:
- Pessoa sem transações: totais 0, `recent` e `categories` vazios.
- Saldo com entradas e saídas em meses diferentes, inclusive transação sem categoria; totais do mês só do mês pedido; saldo negativo correto.
- `recent` com 7 transações devolve as 5 mais recentes na ordem certa.
- `categories` com 6 categorias usadas devolve 5; empate resolvido pelo título; categoria sem transação não aparece.
- Isolamento: nada de B entra nos números de A.
- Sem sessão → `UNAUTHENTICATED`; `month: 13` ou `year: 1999` → `VALIDATION`.

## Fim da F4
`docs/STATUS.md` (F3.2 concluída com PR #18; F4 pronta para PR), `docs/fases/F4-resultado.md` com os 3 blocos, `docs/ERROS.md` com o que aparecer (coluna Prevenção) e dívidas novas numa seção "Dívidas técnicas" no fim do `docs/PLANO.md` (criar se não existir). Não avançar para a F5.
