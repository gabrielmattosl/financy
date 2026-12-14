# Resultado F4 — Transações e Dashboard

Branch: `feat/transacoes-dashboard`

---

## Bloco 1 — CRUD de transações

### O que foi feito
- Criado `backend/src/lib/dates.ts` com funções puras `parseCivilDate`, `formatCivilDate`, `monthRange` e `isValidCivilDate` (faixa `2000-01-01` a `2100-12-31`, 12:00:00Z, datas futuras permitidas).
- Extraída a validação compartilhada de texto (`normalizeText`, `buildTextSchema`, `buildDescriptionTextSchema`) para `backend/src/lib/text-validation.ts`, reutilizada por `category.schemas.ts` e `transaction.schemas.ts`.
- Exportados `CATEGORY_SELECT`, `CategoryRecord`, `EMPTY_CATEGORY_STATS` e `toCategoryOutput` de `category.service.ts` (dependência unidirecional `transaction → category`, sem duplicar mapa de ícones/cores).
- Criado o módulo `backend/src/modules/transaction/` (`transaction.schemas.ts`, `transaction.types.ts`, `transaction.service.ts`, `transaction.resolver.ts`) com as mutations protegidas `createTransaction`, `updateTransaction` e `deleteTransaction`, isolamento por `userId`, cálculo de estatísticas da categoria via `getCategoryStats` uma vez por requisição e log `access.not_found`.
- Registrado `TransactionResolver` e `TransactionService` em `backend/src/graphql/schema.ts` e `backend/src/app.ts`, e reemitido `backend/schema.graphql`.
- Atualizada a seção 6.2 do `docs/FSD.md` com as 3 mensagens novas definidas no `docs/fases/F4-brief.md` (registrado como `[spec]` em `docs/ERROS.md`).
- Criado `backend/tests/helpers/graphql-test.ts` com helpers reutilizáveis (`getSingleGraphQLError`, `postGraphQL`, `registerUser`, `createCategoryViaGraphQL`).

### Ciclo TDD
1. **Vermelho (`fbc5439`)**: `test(transaction): testes unitários e de integração do CRUD de transações`
   - Testes que já passavam no commit vermelho: **nenhum (0 de 3 suítes novas)** — todas as 3 suítes falharam ao resolver os módulos ainda inexistentes (`src/lib/dates`, `src/modules/transaction/transaction.schemas` e `src/modules/transaction/transaction.resolver`).
   - Saída literal do commit vermelho:
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'vitest' run tests/unit/dates.test.ts tests/unit/transaction-validation.test.ts tests/integration/transaction.test.ts
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 3 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/transaction.test.ts [ tests/integration/transaction.test.ts ]
Error: Cannot find module '../../src/modules/transaction/transaction.resolver' imported from /home/gabezin/projetos/financy/backend/tests/integration/transaction.test.ts
 ❯ tests/integration/transaction.test.ts:7:1

 FAIL  tests/unit/dates.test.ts [ tests/unit/dates.test.ts ]
Error: Cannot find module '../../src/lib/dates' imported from /home/gabezin/projetos/financy/backend/tests/unit/dates.test.ts
 ❯ tests/unit/dates.test.ts:2:1

 FAIL  tests/unit/transaction-validation.test.ts [ tests/unit/transaction-validation.test.ts ]
Error: Cannot find module '../../src/modules/transaction/transaction.schemas' imported from /home/gabezin/projetos/financy/backend/tests/unit/transaction-validation.test.ts
 ❯ tests/unit/transaction-validation.test.ts:2:1

 Test Files  3 failed (3)
      Tests  no tests
   Start at  18:18:18
   Duration  545ms (worker 96%, environment 4%)
```
2. **Verde (`d00d5a2`)**: `feat(transaction): CRUD de transações, datas civis e atualização do schema`
   - Ajuste em teste do commit vermelho (registrado em `docs/ERROS.md`): em `backend/tests/unit/transaction-validation.test.ts`, o caso `"Pix 100%"` foi alterado para `"Pix 100% ok"` porque `%` no fim da string violava primeiro a regra de borda (passo 3 do FSD 6.1) antes de chegar à regra de caractere não permitido (passo 4).
3. **Refatorar (`30b1675`)**: `refactor(transaction): extrai persistência de transação e centraliza NOT_FOUND_MESSAGE`
   - Extraída função pura `toTransactionPersistenceData` em `transaction.service.ts` para eliminar duplicação entre `createTransaction` e `updateTransaction`, e exportados `TRANSACTION_SELECT`, `TransactionRecord` e `toTransactionOutput`.
   - Centralizada a constante `NOT_FOUND_MESSAGE` em `backend/src/lib/errors.ts`, reutilizada por `category.service.ts` e `transaction.service.ts`. Nenhum teste foi alterado.

### Validações (saídas literais)

#### `npm run schema:emit`
```text
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
```

#### `npm run lint`
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
```

#### `npm run typecheck`
```text
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
```

#### `CI=true npm test`
```text
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend

 ✓ tests/unit/category-validation.test.ts (45 tests) 22ms
 ✓ tests/unit/password.test.ts (4 tests) 527ms
 ✓ tests/unit/transaction-validation.test.ts (41 tests) 22ms
 ✓ tests/integration/app.test.ts (7 tests) 88ms
 ✓ tests/unit/format-error.test.ts (10 tests) 15ms
 ✓ tests/integration/graphql.test.ts (8 tests) 226ms
 ✓ tests/unit/auth-validation.test.ts (20 tests) 25ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 17ms
 ✓ tests/unit/dates.test.ts (28 tests) 15ms
 ✓ tests/unit/env.test.ts (11 tests) 17ms
 ✓ tests/unit/context.test.ts (19 tests) 14ms
 ✓ tests/unit/logger.test.ts (2 tests) 9ms
 ✓ tests/unit/jwt.test.ts (7 tests) 12ms
 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 6ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1425ms
 ✓ tests/integration/profile.test.ts (10 tests) 1530ms
 ✓ tests/integration/category.test.ts (24 tests) 1631ms
 ✓ tests/integration/category-overview.test.ts (12 tests) 1648ms
 ✓ tests/integration/auth.test.ts (14 tests) 1841ms
 ✓ tests/integration/transaction.test.ts (21 tests) 2915ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4030ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1203ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 972ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 667ms
     ✓ permite o mesmo titleKey para usuários diferentes 600ms
     ✓ recusa categoria de usuário inexistente com P2003 586ms

 Test Files  22 passed (22)
      Tests  309 passed (309)
   Start at  18:20:43
   Duration  4.23s (tests 67%, import 30%, transform 3%)
```

#### `npm run build`
```text
npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

#### `npx prettier --check src tests`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src tests
Checking formatting...
src/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tsAll matched files use Prettier code style!
```

---

## Ajustes do Bloco 1

1. **Remoção de `.int(...)` redundante em `transaction.schemas.ts`** (`9fc9506` → `c19bf72`):
   - Removida a mensagem `"Informe um valor inteiro em centavos."` (fora do FSD 6.2) e `.int(...)` do Zod, já que o escalar `Int` do GraphQL recusa decimais antes do resolver (coberto em `tests/integration/transaction.test.ts`). Registrado em `docs/ERROS.md`.
   - No commit vermelho (`9fc9506`): 1 teste falhou (o caso ajustado em `transaction-validation.test.ts`); os 40 demais já passavam por serem testes pré-existentes do Bloco 1.
2. **Tratamento de `P2025` no `updateTransaction`** (`22f945c` → `99e8623`):
   - Se `prisma.transaction.update` lançar `PrismaClientKnownRequestError` com código `P2025` (exclusão concorrente entre `findFirst` e `update`), o service registra `access.not_found` e lança `NOT_FOUND`; outros erros seguem inalterados.
   - No commit vermelho (`22f945c`): 1 teste falhou (`converte P2025 no update em NOT_FOUND...`); 1 teste já passava (`relança outros erros do update sem converter em NOT_FOUND`), pois nenhum erro era interceptado antes da correção (teste de não-regressão).

---

## Bloco 2 — Lista, filtros e paginação

### O que foi feito
- Adicionados `TRANSACTION_PAGE_SIZE = 10`, `transactionPageArgSchema` e `transactionFilterSchema` em `backend/src/modules/transaction/transaction.schemas.ts` (validação de `page >= 1`, `search` até 100 chars com vazio/espaços virando ausente, `uncategorized: true` incompatível com `categoryId`, `month` e `year` juntos dentro de 1–12 e 2000–2100).
- Adicionados os tipos GraphQL `TransactionFilter` e `TransactionPage` em `backend/src/modules/transaction/transaction.types.ts`.
- Implementado `TransactionService.listTransactions` em `backend/src/modules/transaction/transaction.service.ts` com ordenação fixa (`date desc`, `createdAt desc`), `Promise.all` executando `findMany` e `count` com o mesmo `where`, hidratação em lote de `Transaction.category` com uma única chamada a `getCategoryStats` para os ids únicos da página, e `totalPages = total === 0 ? 0 : Math.ceil(total / 10)`.
- Adicionada a query protegida `transactions(filter: TransactionFilter, page: Int = 1): TransactionPage!` em `backend/src/modules/transaction/transaction.resolver.ts` (com `requireAuth` antes da validação) e reemitido `backend/schema.graphql`.

### Ciclo TDD
1. **Vermelho (`22b3ce9`)**: `test(transaction): testes unitários e de integração da listagem, filtros e paginação`
   - Testes que já passavam no commit vermelho: **nenhum (0 de 32 testes novos)** — os 17 testes unitários de `transaction-filter-validation.test.ts` e os 15 testes de integração de `transaction-list.test.ts` falharam.
2. **Verde (`ca8fed0`)**: `feat(transaction): query transactions com filtros combináveis e paginação`
   - Nenhum teste do commit vermelho precisou ser alterado.
3. **Refatorar (`2e273ea`)**: `refactor(transaction): unifica hidratação em lote de transações e cálculo de totalPages`
   - Extraídas funções puras `extractUniqueCategoryIds` e `calculateTotalPages` e método reutilizável `hydrateTransactions` em `transaction.service.ts`, unificando o caminho de hidratação entre o CRUD e a listagem (e preparando reuso para o Bloco 3). Nenhum teste foi alterado.

### Validações (saídas literais)

#### `npm run schema:emit`
```text
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
```

#### `npm run lint`
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
```

#### `npm run typecheck`
```text
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
```

#### `CI=true npm test`
```text
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend

 ✓ tests/unit/password.test.ts (4 tests) 521ms
 ✓ tests/unit/context.test.ts (19 tests) 11ms
 ✓ tests/integration/app.test.ts (7 tests) 89ms
 ✓ tests/integration/graphql.test.ts (8 tests) 208ms
 ✓ tests/unit/auth-validation.test.ts (20 tests) 22ms
 ✓ tests/unit/transaction-validation.test.ts (41 tests) 26ms
 ✓ tests/unit/category-validation.test.ts (45 tests) 26ms
 ✓ tests/unit/env.test.ts (11 tests) 16ms
 ✓ tests/unit/jwt.test.ts (7 tests) 11ms
 ✓ tests/unit/format-error.test.ts (10 tests) 14ms
 ✓ tests/unit/dates.test.ts (28 tests) 19ms
 ✓ tests/unit/transaction-filter-validation.test.ts (17 tests) 13ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 19ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 7ms
 ✓ tests/unit/logger.test.ts (2 tests) 7ms
 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1775ms
 ✓ tests/unit/transaction-service.test.ts (2 tests) 9ms
 ✓ tests/integration/profile.test.ts (10 tests) 1903ms
 ✓ tests/integration/category-overview.test.ts (12 tests) 1938ms
 ✓ tests/integration/category.test.ts (24 tests) 1988ms
 ✓ tests/integration/auth.test.ts (14 tests) 2205ms
 ✓ tests/integration/transaction-list.test.ts (15 tests) 2774ms
 ✓ tests/integration/transaction.test.ts (21 tests) 3287ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4469ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1210ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 1338ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 675ms
     ✓ permite o mesmo titleKey para usuários diferentes 630ms
     ✓ recusa categoria de usuário inexistente com P2003 610ms

 Test Files  25 passed (25)
      Tests  343 passed (343)
   Start at  18:48:18
   Duration  4.69s (tests 69%, import 28%, transform 3%)
```

#### `npm run build`
```text
npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

#### `npx prettier --check src tests`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src tests
Checking formatting...
src/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tsAll matched files use Prettier code style!
```


---

## Bloco 3 — Dashboard

### O que foi feito
- Criado o módulo `backend/src/modules/dashboard/` (`dashboard.schemas.ts`, `dashboard.types.ts`, `dashboard.service.ts`, `dashboard.resolver.ts`) com a query protegida `dashboard(month: Int!, year: Int!): DashboardSummary!`.
- Reutilizadas as mensagens existentes do FSD 6.2 (`"Informe um mês válido."` e `"Informe um ano válido."`), sem criar mensagens fora da especificação.
- Exportados `compareCategoryTitles` de `category.service.ts` (reaproveitando o `Intl.Collator('pt-BR', { sensitivity: 'base' })` da F3.2) e `TRANSACTION_LIST_ORDER_BY` de `transaction.service.ts` (mesma ordenação `date desc`, `createdAt desc`).
- Implementado `DashboardService.getSummary` com número fixo de consultas ao banco (`groupBy` por `type` para saldo total e totais do mês com `monthRange`, `findMany` com `take: 5` para `recent`, `category.findMany` + `categoryService.getCategoryStats` único para hidratar `recent` e montar as até 5 categorias mais usadas com `transactionCount > 0` e desempate alfabético pt-BR).
- Registrados `DashboardResolver` e `DashboardService` em `backend/src/graphql/schema.ts` e `backend/src/app.ts`, e reemitido `backend/schema.graphql`.

### Ciclo TDD
1. **Vermelho (`107a8cb`)**: `test(dashboard): testes unitários e de integração da query dashboard`
   - Testes que já passavam no commit vermelho: **nenhum (0 de 2 suítes novas)** — ambas as suítes falharam ao importar os módulos ainda inexistentes (`src/modules/dashboard/dashboard.schemas` e `src/modules/dashboard/dashboard.resolver`).
   - Saída literal do commit vermelho:
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'vitest' run tests/unit/dashboard-validation.test.ts tests/integration/dashboard.test.ts
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend

 ❯ tests/unit/dashboard-validation.test.ts (0 test)
 ❯ tests/integration/dashboard.test.ts (0 test)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 2 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/dashboard.test.ts [ tests/integration/dashboard.test.ts ]
Error: Cannot find module '../../src/modules/dashboard/dashboard.resolver' imported from /home/gabezin/projetos/financy/backend/tests/integration/dashboard.test.ts
 ❯ tests/integration/dashboard.test.ts:9:1
      7| import { signAccessToken } from '../../src/lib/jwt';
      8| import { logger } from '../../src/lib/logger';
      9| import { DashboardResolver } from '../../src/modules/dashboard/dashboa…
       | ^
     10| import {
     11|   type CategoryResponse,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/unit/dashboard-validation.test.ts [ tests/unit/dashboard-validation.test.ts ]
Error: Cannot find module '../../src/modules/dashboard/dashboard.schemas' imported from /home/gabezin/projetos/financy/backend/tests/unit/dashboard-validation.test.ts
 ❯ tests/unit/dashboard-validation.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import { dashboardArgsSchema } from '../../src/modules/dashboard/dashb…
       | ^
      3|
      4| describe('Validação de argumentos do dashboard (dashboardArgsSchema)',…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  no tests
   Start at  19:20:08
   Duration  462ms (worker 98%, environment 2%)
```
2. **Verde (`9dcc9b0`)**: `feat(dashboard): query dashboard com saldo, totais do mês, recentes e categorias`
   - Nenhum teste do commit vermelho precisou ser alterado.
3. **Refatorar (`bf468fc`)**: `refactor(dashboard): extrai validação de período compartilhada e funções puras do resumo`
   - Exportados `MIN_MONTH` e `MAX_MONTH` de `backend/src/lib/dates.ts` e criado `backend/src/lib/period-validation.ts` (`monthSchema`, `yearSchema`, `INVALID_MONTH_MESSAGE`, `INVALID_YEAR_MESSAGE`), reutilizado em `transaction.schemas.ts` e `dashboard.schemas.ts`.
   - Em `dashboard.service.ts`, reescrita `sumTotalsByType` sem mutação (`reduce` com retornos antecipados) e extraída função pura `buildTopCategories`. Nenhum teste foi alterado.

### Validações (saídas literais)

#### `npm run schema:emit`
```text
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
```

#### `npm run lint`
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
```

#### `npm run typecheck`
```text
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
```

#### `CI=true npm test`
```text
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend

 ✓ tests/unit/password.test.ts (4 tests) 523ms
 ✓ tests/integration/graphql.test.ts (8 tests) 249ms
 ✓ tests/unit/transaction-validation.test.ts (41 tests) 20ms
 ✓ tests/integration/app.test.ts (7 tests) 91ms
 ✓ tests/unit/category-validation.test.ts (45 tests) 72ms
 ✓ tests/unit/auth-validation.test.ts (20 tests) 20ms
 ✓ tests/unit/env.test.ts (11 tests) 16ms
 ✓ tests/unit/dates.test.ts (28 tests) 18ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1867ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 18ms
 ✓ tests/unit/jwt.test.ts (7 tests) 15ms
 ✓ tests/integration/profile.test.ts (10 tests) 2015ms
 ✓ tests/unit/context.test.ts (19 tests) 14ms
 ✓ tests/integration/category.test.ts (24 tests) 2150ms
 ✓ tests/integration/category-overview.test.ts (12 tests) 2165ms
 ✓ tests/unit/dashboard-validation.test.ts (12 tests) 11ms
 ✓ tests/unit/format-error.test.ts (10 tests) 13ms
 ✓ tests/unit/transaction-filter-validation.test.ts (17 tests) 20ms
 ✓ tests/integration/auth.test.ts (14 tests) 2334ms
 ✓ tests/unit/logger.test.ts (2 tests) 8ms
 ✓ tests/unit/smoke.test.ts (1 test) 4ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 6ms
 ✓ tests/unit/transaction-service.test.ts (2 tests) 6ms
 ✓ tests/integration/dashboard.test.ts (14 tests) 2926ms
 ✓ tests/integration/transaction-list.test.ts (15 tests) 2997ms
 ✓ tests/integration/transaction.test.ts (21 tests) 3518ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4856ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1256ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 1446ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 889ms
     ✓ permite o mesmo titleKey para usuários diferentes 641ms
     ✓ recusa categoria de usuário inexistente com P2003 618ms

 Test Files  27 passed (27)
      Tests  369 passed (369)
   Start at  19:22:04
   Duration  5.09s (tests 71%, import 27%, transform 5%)
```

#### `npm run build`
```text
npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

#### `npx prettier --check src tests`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src tests
Checking formatting...
src/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/period-validation.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/dashboard/dashboard.resolver.tssrc/modules/dashboard/dashboard.schemas.tssrc/modules/dashboard/dashboard.service.tssrc/modules/dashboard/dashboard.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/dashboard.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dashboard-validation.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tsAll matched files use Prettier code style!
```
