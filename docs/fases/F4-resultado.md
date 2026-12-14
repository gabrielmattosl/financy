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
