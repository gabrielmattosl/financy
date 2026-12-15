# Resultado F5 — Front base

Branch: `feat/front-base` (criada a partir da `main` em `70f3902`).

## Bloco 1 — Projeto, ferramentas, tokens e formatação

### Escopo entregue
- Projeto Vite + React 19 + TypeScript estrito em `frontend/` (ESM), preservando `name`, `version`, `private`, `engines` e `frontend/.env.example`, com scripts `dev`, `build`, `preview`, `test`, `lint` e `typecheck` (sem `codegen`, conforme FSD 11.4).
- ESLint flat config (`frontend/eslint.config.mjs`) com `react/no-danger`, `no-eval`, `eslint-plugin-react-hooks`, `typescript-eslint` e `eslint-config-prettier`; Prettier alinhado ao backend (`frontend/.prettierrc` e `frontend/.prettierignore`).
- CI (`.github/workflows/ci.yml`): removido `--if-present` de `lint`, `typecheck`, `test` e `build`.
- Tailwind CSS v4 (`@tailwindcss/vite`) com todos os tokens de `docs/DESIGN.md` em `@theme` (`frontend/src/index.css`), fonte Inter (400, 500, 600, 700) em `frontend/index.html`, fundo `gray-100` e utilitário `tabular-nums` disponível.
- `frontend/src/lib/env.ts`: validação de `VITE_BACKEND_URL` com Zod (`z.url()`), lançando erro claro sem expor o valor.
- `frontend/src/lib/utils.ts`: utilitário `cn` (`clsx` + `tailwind-merge`).
- `frontend/src/lib/constants.ts`: mapa único dos 16 ícones (`CategoryIcon` → componente `lucide-react`) e das 7 cores (`CategoryColor` → classes Tailwind `dark`, `base`, `light` e `swatch`).
- `frontend/src/lib/format.ts` e `frontend/src/lib/format.test.ts` (ciclo TDD completo): `formatCurrency`, `formatSignedCurrency`, `formatTransactionAmount`, `formatCivilDate` (sem `new Date`) e `getInitials`.

### Pacotes instalados e justificativas de versão/suporte
**Dependencies:**
- `@apollo/client`: `^4.3.11` (instalado `4.3.11`)
- `@tailwindcss/vite`: `^4.3.5` (instalado `4.3.5`)
- `clsx`: `^2.1.1` (instalado `2.1.1`)
- `graphql`: `^16.15.0` (instalado `16.15.0`, fixado na v16)
- `lucide-react`: `^1.91.0` (instalado `1.91.0`)
- `react`: `^19.3.1` (instalado `19.3.1`)
- `react-dom`: `^19.3.1` (instalado `19.3.1`)
- `react-router`: `^8.5.4` (instalado `8.5.4`)
- `rxjs`: `^7.8.2` (instalado `7.8.2`)
- `tailwind-merge`: `^3.7.3` (instalado `3.7.3`)
- `tailwindcss`: `^4.3.5` (instalado `4.3.5`)
- `zod`: `^4.6.7` (instalado `4.6.7`)
- `zustand`: `^5.1.0` (instalado `5.1.0`)

**DevDependencies:**
- `@eslint/js`: `^9.39.5` (suporte à flat config do ESLint v9)
- `@testing-library/dom`: `^10.4.2` (peer obrigatório de `@testing-library/react@16.3.3`)
- `@testing-library/react`: `^16.3.3`
- `@types/react`: `^19.3.4` (tipagem TypeScript do React 19; peer de `react-router` e `@testing-library/react`)
- `@types/react-dom`: `^19.3.0` (tipagem TypeScript do React DOM 19; peer de `react-router` e `@testing-library/react`)
- `@vitejs/plugin-react`: `^6.3.1`
- `eslint`: `^9.39.5` (fixado na v9 porque `eslint-plugin-react@7.37.5` declara `peerDependencies: { "eslint": "^3 || ^4 || ^5 || ^6 || ^7 || ^8 || ^9.7" }`)
- `eslint-config-prettier`: `^10.2.0` (desativa regras de formatação conflitantes com Prettier, mesmo padrão do backend)
- `eslint-plugin-react`: `^7.37.5`
- `eslint-plugin-react-hooks`: `^7.1.1`
- `globals`: `^17.15.0` (globais de navegador para a flat config do ESLint)
- `jsdom`: `^31.3.0`
- `prettier`: `^3.10.3`
- `typescript`: `~5.9.3` (mesma versão do backend; `typescript-eslint@8.76.0` declara `peerDependencies: { "typescript": ">=4.8.4 <6.1.0" }`)
- `typescript-eslint`: `^8.76.0` (integração TypeScript no ESLint, mesmo padrão do backend)
- `vite`: `^8.4.3`
- `vitest`: `^5.1.2`

### Ciclo TDD em `src/lib/format.ts`
- **Vermelho (`3efa1ed`):** 29 testes falhando, **0 testes passando** (todos os stubs lançavam `Error('Não implementado')`).
- **Verde (`49fbce8`):** 29 testes passando, sem nenhuma alteração em `src/lib/format.test.ts`.
- **Refatorar (`fabb0b3`):** extraído `BRL_FORMATTER` reutilizável em escopo de módulo, helper puro `formatAbsoluteCurrency`, mapa `TRANSACTION_SIGN_BY_TYPE` e constantes nomeadas (`LOCALE_PT_BR`, `CENTS_PER_UNIT`, `MINUS_SIGN`, `PLUS_SIGN`, `SHORT_YEAR_LENGTH`, `SINGLE_WORD_INITIALS_LENGTH`), mantendo os 29 testes verdes sem alterar o arquivo de testes.

### Saída literal — TDD vermelho (`cd frontend && npm test`)
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/lib/format.test.ts [queued]

 Test Files 0 passed (1)
      Tests 0 passed (0)
   Start at 19:44:29
   Duration 400ms
 ❯ src/lib/format.test.ts (29 tests | 29 failed) 10ms
   ❯ formatCurrency (7)
     × formata 0 centavos como "R$ 0,00" 3ms
     × formata 0 centavos como "R$ 0,00" 0ms
     × formata 1 centavos como "R$ 0,01" 0ms
     × formata 123456 centavos como "R$ 1.234,56" 0ms
     × formata 2000000000 centavos como "R$ 20.000.000,00" 0ms
     × formata -500 centavos como "−R$ 5,00" 0ms
     × formata -3000000000 centavos como "−R$ 30.000.000,00" 0ms
   ❯ formatSignedCurrency (7)
     × formata saldo 100 centavos com sinal como "+R$ 1,00" 0ms
     × formata saldo 123456 centavos com sinal como "+R$ 1.234,56" 0ms
     × formata saldo 2000000000 centavos com sinal como "+R$ 20.000.000,00" 0ms
     × formata saldo -100 centavos com sinal como "−R$ 1,00" 0ms
     × formata saldo -3000000000 centavos com sinal como "−R$ 30.000.000,00" 0ms
     × formata saldo 0 centavos com sinal como "R$ 0,00" 0ms
     × formata saldo 0 centavos com sinal como "R$ 0,00" 0ms
   ❯ formatTransactionAmount (5)
     × formata 1 centavos do tipo INCOME como "+R$ 0,01" 0ms
     × formata 123456 centavos do tipo INCOME como "+R$ 1.234,56" 0ms
     × formata 2000000000 centavos do tipo INCOME como "+R$ 20.000.000,00" 0ms
     × formata 500 centavos do tipo EXPENSE como "−R$ 5,00" 0ms
     × formata 123456 centavos do tipo EXPENSE como "−R$ 1.234,56" 0ms
   ❯ formatCivilDate (4)
     × reordena a data civil "2026-12-14" para "14/12/26" sem conversão de fuso 0ms
     × reordena a data civil "2026-01-01" para "01/01/26" sem conversão de fuso 0ms
     × reordena a data civil "2000-02-29" para "29/02/00" sem conversão de fuso 0ms
     × reordena a data civil "2100-12-31" para "31/12/00" sem conversão de fuso 0ms
   ❯ getInitials (6)
     × extrai as iniciais de "Ana" como "AN" 0ms
     × extrai as iniciais de "ana maria silva" como "AS" 0ms
     × extrai as iniciais de "  Ágata  Souza " como "ÁS" 0ms
     × extrai as iniciais de "João Silva" como "JS" 0ms
     × extrai as iniciais de "A" como "A" 0ms
     × extrai as iniciais de "   " como "" 0ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 29 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/format.test.ts > formatCurrency > formata 0 centavos como "R$ 0,00"
 FAIL  src/lib/format.test.ts > formatCurrency > formata 0 centavos como "R$ 0,00"
 FAIL  src/lib/format.test.ts > formatCurrency > formata 1 centavos como "R$ 0,01"
 FAIL  src/lib/format.test.ts > formatCurrency > formata 123456 centavos como "R$ 1.234,56"
 FAIL  src/lib/format.test.ts > formatCurrency > formata 2000000000 centavos como "R$ 20.000.000,00"
 FAIL  src/lib/format.test.ts > formatCurrency > formata -500 centavos como "−R$ 5,00"
 FAIL  src/lib/format.test.ts > formatCurrency > formata -3000000000 centavos como "−R$ 30.000.000,00"
Error: Não implementado
 ❯ formatCurrency src/lib/format.ts:4:9
      2|
      3| export function formatCurrency(_cents: number): string {
      4|   throw new Error('Não implementado');
       |         ^
      5| }
      6|
 ❯ src/lib/format.test.ts:25:12

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo 100 centavos com sinal como "+R$ 1,00"
 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo 123456 centavos com sinal como "+R$ 1.234,56"
 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo 2000000000 centavos com sinal como "+R$ 20.000.000,00"
 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo -100 centavos com sinal como "−R$ 1,00"
 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo -3000000000 centavos com sinal como "−R$ 30.000.000,00"
 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo 0 centavos com sinal como "R$ 0,00"
 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo 0 centavos com sinal como "R$ 0,00"
Error: Não implementado
 ❯ formatSignedCurrency src/lib/format.ts:8:9
      6|
      7| export function formatSignedCurrency(_cents: number): string {
      8|   throw new Error('Não implementado');
       |         ^
      9| }
     10|
 ❯ src/lib/format.test.ts:39:12

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 1 centavos do tipo INCOME como "+R$ 0,01"
 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 123456 centavos do tipo INCOME como "+R$ 1.234,56"
 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 2000000000 centavos do tipo INCOME como "+R$ 20.000.000,00"
 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 500 centavos do tipo EXPENSE como "−R$ 5,00"
 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 123456 centavos do tipo EXPENSE como "−R$ 1.234,56"
Error: Não implementado
 ❯ formatTransactionAmount src/lib/format.ts:12:9
     10|
     11| export function formatTransactionAmount(_cents: number, _type: Transac…
     12|   throw new Error('Não implementado');
       |         ^
     13| }
     14|
 ❯ src/lib/format.test.ts:51:12

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  src/lib/format.test.ts > formatCivilDate > reordena a data civil "2026-12-14" para "14/12/26" sem conversão de fuso
 FAIL  src/lib/format.test.ts > formatCivilDate > reordena a data civil "2026-01-01" para "01/01/26" sem conversão de fuso
 FAIL  src/lib/format.test.ts > formatCivilDate > reordena a data civil "2000-02-29" para "29/02/00" sem conversão de fuso
 FAIL  src/lib/format.test.ts > formatCivilDate > reordena a data civil "2100-12-31" para "31/12/00" sem conversão de fuso
Error: Não implementado
 ❯ formatCivilDate src/lib/format.ts:16:9
     14|
     15| export function formatCivilDate(_date: string): string {
     16|   throw new Error('Não implementado');
       |         ^
     17| }
     18|
 ❯ src/lib/format.test.ts:62:12

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  src/lib/format.test.ts > getInitials > extrai as iniciais de "Ana" como "AN"
 FAIL  src/lib/format.test.ts > getInitials > extrai as iniciais de "ana maria silva" como "AS"
 FAIL  src/lib/format.test.ts > getInitials > extrai as iniciais de "  Ágata  Souza " como "ÁS"
 FAIL  src/lib/format.test.ts > getInitials > extrai as iniciais de "João Silva" como "JS"
 FAIL  src/lib/format.test.ts > getInitials > extrai as iniciais de "A" como "A"
 FAIL  src/lib/format.test.ts > getInitials > extrai as iniciais de "   " como ""
Error: Não implementado
 ❯ getInitials src/lib/format.ts:20:9
     18|
     19| export function getInitials(_name: string): string {
     20|   throw new Error('Não implementado');
       |         ^
     21| }
     22|
 ❯ src/lib/format.test.ts:75:12

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  1 failed (1)
      Tests  29 failed (29)
   Start at  19:44:29
   Duration  521ms (environment 89%, transform 6%, import 2%, tests 2%, worker 1%)
```

### Saídas literais das verificações — Bloco 1

#### `cd frontend && npm ci --offline`
```text
npm warn deprecated eslint@9.39.5: This version is no longer supported. Please see https://eslint.org/version-support for other options.

added 372 packages, and audited 379 packages in 5s

151 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

#### `cd frontend && npm run lint && npm run typecheck && npm test && npm run build`
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc --noEmit
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/lib/format.test.ts [queued]

 Test Files 0 passed (1)
      Tests 0 passed (0)
   Start at 19:45:32
   Duration 401ms
 ✓ src/lib/format.test.ts (29 tests) 6ms
   ✓ formatCurrency (7)
     ✓ formata 0 centavos como "R$ 0,00" 2ms
     ✓ formata 0 centavos como "R$ 0,00" 0ms
     ✓ formata 1 centavos como "R$ 0,01" 0ms
     ✓ formata 123456 centavos como "R$ 1.234,56" 0ms
     ✓ formata 2000000000 centavos como "R$ 20.000.000,00" 0ms
     ✓ formata -500 centavos como "−R$ 5,00" 0ms
     ✓ formata -3000000000 centavos como "−R$ 30.000.000,00" 0ms
   ✓ formatSignedCurrency (7)
     ✓ formata saldo 100 centavos com sinal como "+R$ 1,00" 0ms
     ✓ formata saldo 123456 centavos com sinal como "+R$ 1.234,56" 0ms
     ✓ formata saldo 2000000000 centavos com sinal como "+R$ 20.000.000,00" 0ms
     ✓ formata saldo -100 centavos com sinal como "−R$ 1,00" 0ms
     ✓ formata saldo -3000000000 centavos com sinal como "−R$ 30.000.000,00" 0ms
     ✓ formata saldo 0 centavos com sinal como "R$ 0,00" 0ms
     ✓ formata saldo 0 centavos com sinal como "R$ 0,00" 0ms
   ✓ formatTransactionAmount (5)
     ✓ formata 1 centavos do tipo INCOME como "+R$ 0,01" 0ms
     ✓ formata 123456 centavos do tipo INCOME como "+R$ 1.234,56" 0ms
     ✓ formata 2000000000 centavos do tipo INCOME como "+R$ 20.000.000,00" 0ms
     ✓ formata 500 centavos do tipo EXPENSE como "−R$ 5,00" 0ms
     ✓ formata 123456 centavos do tipo EXPENSE como "−R$ 1.234,56" 0ms
   ✓ formatCivilDate (4)
     ✓ reordena a data civil "2026-12-14" para "14/12/26" sem conversão de fuso 0ms
     ✓ reordena a data civil "2026-01-01" para "01/01/26" sem conversão de fuso 0ms
     ✓ reordena a data civil "2000-02-29" para "29/02/00" sem conversão de fuso 0ms
     ✓ reordena a data civil "2100-12-31" para "31/12/00" sem conversão de fuso 0ms
   ✓ getInitials (6)
     ✓ extrai as iniciais de "Ana" como "AN" 0ms
     ✓ extrai as iniciais de "ana maria silva" como "AS" 0ms
     ✓ extrai as iniciais de "  Ágata  Souza " como "ÁS" 0ms
     ✓ extrai as iniciais de "João Silva" como "JS" 0ms
     ✓ extrai as iniciais de "A" como "A" 0ms
     ✓ extrai as iniciais de "   " como "" 0ms

 Test Files  1 passed (1)
      Tests  29 passed (29)
   Start at  19:45:32
   Duration  545ms (environment 87%, transform 7%, import 4%, tests 1%, worker 1%)

npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...

✓ 16 modules transformed.

rendering chunks (1)...
computing gzip size...

dist/index.html                   0.67 kB │ gzip:  0.37 kB
dist/assets/index-DPf1_lKu.css    7.00 kB │ gzip:  2.16 kB
dist/assets/index-Dlb3ygvp.js   219.18 kB │ gzip: 68.56 kB

✓ built in 92ms
```

#### `cd frontend && npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.example.prettierignore.prettierrceslint.config.mjsindex.htmlpackage-lock.jsonpackage.jsonsrc/App.tsxsrc/assets/Logo.svgsrc/index.csssrc/lib/constants.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/utils.tssrc/main.tsxtsconfig.jsonvite.config.tsvitest.config.tsAll matched files use Prettier code style!
```

#### `cd backend && npx prettier --check .`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.example.prettierignore.prettierrceslint.config.mjspackage-lock.jsonpackage.jsonprisma/migrations/20261209175216_init/migration.sqlprisma/migrations/migration_lock.tomlprisma/schema.prismasrc/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/period-validation.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/dashboard/dashboard.resolver.tssrc/modules/dashboard/dashboard.schemas.tssrc/modules/dashboard/dashboard.service.tssrc/modules/dashboard/dashboard.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/dashboard.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dashboard-validation.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tstsconfig.jsonvitest.config.tsAll matched files use Prettier code style!
```

---

## Ajuste pré-Bloco 2 — Separação de `tsconfig` (app vs node)

- Commit `0e83c55`: `frontend/tsconfig.json` passou a declarar apenas `files: []` e `references` para `tsconfig.app.json` (`include: ["src"]`, `types: ["vite/client"]`, alias `@/*`) e `tsconfig.node.json` (`include: ["vite.config.ts", "vitest.config.ts"]`, `types: ["node"]`).
- Script `typecheck` atualizado para `tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`.

### Saída literal — prova de falha do `typecheck` com `process.env` em `src/` (arquivo temporário removido antes do commit)
```text
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
src/_node-types-check.ts:1:35 - error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig.

1 export const forbiddenNodeUsage = process.env.NODE_ENV;
                                    ~~~~~~~


Found 1 error in src/_node-types-check.ts:1
```

---

## Bloco 2 — Apollo, sessão mínima, rotas, layouts e cabeçalho

### Escopo entregue
- `frontend/src/graphql/types.ts`: tipos manuais `User`, `TransactionType`, `CategoryIcon` e `CategoryColor` (FSD 5.1, 5.2 e 11.4).
- `frontend/src/store/auth.ts`: store Zustand mínimo (`token`, `user`, `isCheckingAuth` iniciando `false`, `setSession` e `clearSession`).
- `frontend/src/lib/apollo.ts`: Apollo Client (`@apollo/client@4.3.11`) com `HttpLink` para `env.VITE_BACKEND_URL` e `SetContextLink` injetando `Authorization: Bearer <token>` a partir do store (sem cabeçalho quando não há token).
- `frontend/src/routes.tsx`: `createBrowserRouter` com as regras do FSD 7.2 (`/` mostra `SignIn` sem sessão e `Dashboard` com sessão; `/cadastro` só visitante; `/transacoes`, `/categorias`, `/perfil` privadas; `*` redireciona para `/`; `isCheckingAuth: true` não redireciona e exibe `Skeleton`; error boundary com `ErrorPage`).
- `frontend/src/pages/error.tsx`: exibe `"Algo deu errado. Recarregue a página."`.
- `frontend/src/pages/_layouts/auth.tsx` e `frontend/src/pages/_layouts/app.tsx`: layouts com `Outlet` (`AuthLayout` com `Logo.svg` acima de `Card` de 448px sobre `gray-100`; `AppLayout` com `Header` e contêiner de largura máxima 1120px).
- `frontend/src/components/header.tsx`, `frontend/src/components/nav-link.tsx`, `frontend/src/components/account-menu.tsx` e `frontend/src/components/auth-checking-skeleton.tsx`: logo com link para `/`, links `Dashboard`, `Transações` e `Categorias` com estado ativo (`brand-base`, peso 600), menu compacto mobile com `DropdownMenu` (ícone `ChevronDown` do DESIGN) e avatar com `getInitials(user.name)` levando a `/perfil`.
- Páginas placeholder com `<title>` nativo do React 19: `SignIn`, `SignUp`, `Dashboard`, `Transactions`, `Categories`, `Profile`.
- `frontend/src/app.tsx`: monta `ApolloProvider`, `<Toaster />` do `sonner` uma única vez e `RouterProvider`.

### Pacotes instalados no Bloco 2
Nenhum pacote novo instalado no Bloco 2 (todas as dependências já estavam instaladas nos Blocos 1 e 1b).

### Ciclo TDD — Bloco 2
- **Vermelho (`66e0156`):** `15 failed | 29 passed (44)`. Todos os 15 novos testes falharam (`src/components/nav-link.test.tsx`: 2/2 falhando; `src/routes.test.tsx`: 13/13 falhando).
  - **Testes que já passavam no commit vermelho:** os 29 testes de `src/lib/format.test.ts` (implementados e concluídos no Bloco 1; fora do escopo do Bloco 2).
- **Verde (`91c60fa`):** `44 passed (44)` sem nenhuma alteração nos arquivos de teste.
- **Refatorar (`163b644`):** extraído o componente compartilhado `AuthCheckingSkeleton` (eliminando duplicação do skeleton de verificação de sessão em `AuthLayout`, `AppLayout`, `HomeRoute` e `FallbackRoute`), centralizadas as constantes `ROUTES` em `src/lib/constants.ts` e unificados os tipos de enums (`CategoryIcon`, `CategoryColor` e `TransactionType`) em `src/graphql/types.ts` sem alterar os testes.

### Conferência manual (`npm run dev`)
- `cd frontend && VITE_BACKEND_URL=http://localhost:4000/graphql npm run dev` iniciou o Vite v8.4.3 em `http://localhost:5173/` em `172 ms` sem erros; sem sessão ativa no store inicial, `/` renderiza `SignIn` ("Fazer login") dentro do `AuthLayout` (logo + card central sobre `gray-100`).

### Saídas literais das verificações — Bloco 2 (fim da F5)

#### `cd frontend && npm run lint && npm run typecheck && npm test && npm run build && npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/routes.test.tsx [queued]

 Test Files 0 passed (3)
      Tests 0 passed (0)
   Start at 22:10:59
   Duration 503ms
 ✓ src/lib/format.test.ts (29 tests) 8ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 1 passed (3)
      Tests 29 passed (31)
   Start at 22:10:59
   Duration 604ms
 ✓ src/components/nav-link.test.tsx (2 tests) 75ms

 ❯ src/routes.test.tsx 0/13

 Test Files 2 passed (3)
      Tests 31 passed (44)
   Start at 22:10:59
   Duration 907ms

 ❯ src/routes.test.tsx 1/13

 Test Files 2 passed (3)
      Tests 32 passed (44)
   Start at 22:10:59
   Duration 1.01s
 ✓ src/routes.test.tsx (13 tests) 156ms

 Test Files  3 passed (3)
      Tests  44 passed (44)
   Start at  22:10:59
   Duration  1.07s (environment 62%, import 23%, tests 12%, transform 3%)

npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...

transforming (1672) node_modules/lucide-react/dist/esm/icons/fast-forward.mjs
transforming (1673) node_modules/lucide-react/dist/esm/icons/git-pull-request-cr
✓ 3079 modules transformed.

rendering chunks (1)...
computing gzip size...

dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-DsrWi49q.css                              40.62 kB │ gzip:   8.18 kB
dist/assets/index-CFgUCHvq.js                              718.12 kB │ gzip: 223.02 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 363ms
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.example.prettierignore.prettierrccomponents.jsoneslint.config.mjsindex.htmlpackage-lock.jsonpackage.jsonsrc/app.tsxsrc/assets/Logo.svgsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/graphql/types.tssrc/index.csssrc/lib/apollo.tssrc/lib/constants.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.tstsconfig.app.jsontsconfig.jsontsconfig.node.jsonvite.config.tsvitest.config.tsAll matched files use Prettier code style!
```

#### `cd backend && npx prettier --check .`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.example.prettierignore.prettierrceslint.config.mjspackage-lock.jsonpackage.jsonprisma/migrations/20261209175216_init/migration.sqlprisma/migrations/migration_lock.tomlprisma/schema.prismasrc/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/period-validation.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/dashboard/dashboard.resolver.tssrc/modules/dashboard/dashboard.schemas.tssrc/modules/dashboard/dashboard.service.tssrc/modules/dashboard/dashboard.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/dashboard.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dashboard-validation.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tstsconfig.jsonvitest.config.tsAll matched files use Prettier code style!
```

---

## Bloco 1b — Adaptação ao padrão pizza.shop

### Escopo entregue
- Alias `@/` → `src/` configurado em `frontend/tsconfig.json`, `frontend/vite.config.ts` e `frontend/vitest.config.ts`; `src/App.tsx` renomeado para `src/app.tsx` (kebab-case) e imports internos atualizados para `@/` (`src/lib/format.test.ts` preservado sem alteração).
- Inicialização do shadcn/ui via `npx -y shadcn@latest init --template vite --base radix --preset nova --yes --css-variables` (`frontend/components.json` apontando para `src/index.css`, `@/components/ui` e `@/lib/utils`).
- Tema do shadcn em `frontend/src/index.css` mapeado integralmente aos tokens de `docs/DESIGN.md`, com `--radius: 0.5rem` (8px em `rounded-md`, `rounded-lg` e `rounded-xl`), remoção de `@custom-variant dark` e `.dark`, e preservação de todos os tokens do Bloco 1.
- Componentes adicionados pela CLI do shadcn em `frontend/src/components/ui/`: `button`, `input`, `label`, `card`, `sonner`, `skeleton`, `dropdown-menu`, `avatar`, `separator` e `spinner`.
  - **Escolha para carregamento em botão:** a CLI do shadcn oferece `spinner.tsx` (usa `Loader2Icon` de `lucide-react`, alias de `loader-circle`); adotado `Spinner` + `disabled` em vez de criar prop `isLoading` manual no `Button`.
- Fonte Inter migrada de Google Fonts para `@fontsource-variable/inter` importado em `frontend/src/index.css` (`index.html` sem links externos).
- ESLint (`frontend/eslint.config.mjs`): adicionados `eslint-plugin-simple-import-sort` (`imports` e `exports` como erro) e `no-restricted-syntax` proibindo `innerHTML` e `outerHTML`, somados a `react/no-danger` e `no-eval`.
- Prettier (`frontend/.prettierrc`): adicionado `prettier-plugin-tailwindcss` somente no frontend, mantendo `semi`, `singleQuote`, `trailingComma` e `printWidth` idênticos ao backend.
- Documentação atualizada conforme ordenado pelo brief: `docs/FSD.md` 3.3, `docs/DESIGN.md` e `docs/ERROS.md` (`[spec]` e `[design]`).

### Novos pacotes instalados com versão (Bloco 1b)
**Dependencies:**
- `@fontsource-variable/inter`: `^5.3.2`
- `class-variance-authority`: `^0.7.1` (instalado pela CLI do shadcn)
- `radix-ui`: `^1.8.4` (instalado pela CLI do shadcn)
- `shadcn`: `^4.24.1` (instalado pela CLI do shadcn)
- `sonner`: `^2.0.8`
- `tw-animate-css`: `^1.4.0` (instalado pela CLI do shadcn)

**DevDependencies:**
- `@types/node`: `^26.6.12` (fora da lista do brief; necessário para os tipos de `node:url` em `vite.config.ts` e `vitest.config.ts`)
- `eslint-plugin-simple-import-sort`: `^14.0.0`
- `prettier-plugin-tailwindcss`: `^0.8.1`

**Nota sobre limpeza pós-CLI:** o preset `nova` e o template `sonner` do `shadcn@4.24.1` instalaram `@fontsource-variable/geist`, `next-themes` e `cn`; os três foram removidos (`npm uninstall`) e `src/lib/utils.ts` restaurado com `clsx` + `tailwind-merge`.

### Alterações feitas nos arquivos gerados em `frontend/src/components/ui/`
- `avatar.tsx`, `card.tsx`, `dropdown-menu.tsx`, `input.tsx`, `label.tsx`, `separator.tsx`, `skeleton.tsx`: apenas troca de `import { cn } from "cn"` para `import { cn } from '@/lib/utils'`, ordenação de imports/exports (`simple-import-sort`) e formatação Prettier.
- `button.tsx`: troca de `import { cn } from "cn"` para `import { cn } from '@/lib/utils'`; ajustes de variantes do DESIGN: `default` com `hover:bg-brand-dark`, `outline`/`secondary` com borda `border-input` e fundo branco, `destructive` sólido (`bg-destructive text-white`), adição da variante `destructive-outline` (`border-destructive bg-white text-destructive hover:bg-red-light` para "Sair da conta"), anel de foco `focus-visible:ring-2 focus-visible:ring-ring`, remoção de classes `dark:*`, ordenação de imports e formatação Prettier.
- `sonner.tsx`: remoção de `"use client"` e `useTheme` (`next-themes`), fixando `theme="light"` (FSD 13 proíbe modo escuro), ordenação de imports e formatação Prettier.
- `spinner.tsx`: troca de `import { cn } from "cn"` para `import { cn } from '@/lib/utils'`, `aria-label="Carregando"` (pt-BR), ordenação de imports e formatação Prettier.

### Conferência do `<Button>` padrão
- `<Button type="button">Entrar</Button>` montado em `src/app.tsx`; no CSS compilado do build (`dist/assets/index-*.css`), confirmado:
  - `--color-brand-base: #1f6f43` → `--primary: var(--color-brand-base)` → `.bg-primary { background-color: var(--primary) }`
  - `--radius: .5rem` (8px) → `.rounded-lg, .rounded-md, .rounded-xl { border-radius: var(--radius) }`
  - `--ring: var(--color-brand-base)` → foco `focus-visible:ring-2 focus-visible:ring-ring`
  - Fonte `Inter Variable` empacotada localmente (`inter-latin-wght-normal-*.woff2`).

### Saída literal — prova de falha do lint (arquivo temporário removido antes do commit)
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .

/home/gabezin/projetos/financy/frontend/src/_lint-security-check.tsx
  3:3   error    Não use innerHTML (risco de XSS; FSD 10.1)                                                                                                                                                                                                                                                                                                                                                                                                                                                          no-restricted-syntax
  4:3   error    Não use outerHTML (risco de XSS; FSD 10.1)                                                                                                                                                                                                                                                                                                                                                                                                                                                          no-restricted-syntax
  5:3   warning  Compilation Skipped: The 'eval' function is not supported

Eval is an anti-pattern in JavaScript, and the code executed cannot be evaluated by React Compiler.

/home/gabezin/projetos/financy/frontend/src/_lint-security-check.tsx:5:3
  3 |   el.innerHTML = '<span>xss</span>';
  4 |   el.outerHTML = '<span>xss</span>';
> 5 |   eval('1 + 1');
    |   ^^^^ The 'eval' function is not supported
  6 |
  7 |   return <div dangerouslySetInnerHTML={{ __html: '<b>xss</b>' }} />;
  8 | }

  react-hooks/unsupported-syntax
  5:3   error    eval can be harmful                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 no-eval
  7:15  error    Dangerous property 'dangerouslySetInnerHTML' found                                                                                                                                                                                                                                                                                                                                                                                                                                                  react/no-danger

✖ 5 problems (4 errors, 1 warning)
```

### Saídas literais das verificações — Bloco 1b

#### `cd frontend && npm ci --offline && npm run lint && npm run typecheck && npm test && npm run build`
```text
npm warn deprecated eslint@9.39.5: This version is no longer supported. Please see https://eslint.org/version-support for other options.

added 621 packages, and audited 628 packages in 6s

221 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc --noEmit
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/lib/format.test.ts [queued]

 Test Files 0 passed (1)
      Tests 0 passed (0)
   Start at 20:18:13
   Duration 502ms
 ✓ src/lib/format.test.ts (29 tests) 7ms
   ✓ formatCurrency (7)
     ✓ formata 0 centavos como "R$ 0,00" 2ms
     ✓ formata 0 centavos como "R$ 0,00" 0ms
     ✓ formata 1 centavos como "R$ 0,01" 0ms
     ✓ formata 123456 centavos como "R$ 1.234,56" 0ms
     ✓ formata 2000000000 centavos como "R$ 20.000.000,00" 0ms
     ✓ formata -500 centavos como "−R$ 5,00" 0ms
     ✓ formata -3000000000 centavos como "−R$ 30.000.000,00" 0ms
   ✓ formatSignedCurrency (7)
     ✓ formata saldo 100 centavos com sinal como "+R$ 1,00" 0ms
     ✓ formata saldo 123456 centavos com sinal como "+R$ 1.234,56" 0ms
     ✓ formata saldo 2000000000 centavos com sinal como "+R$ 20.000.000,00" 0ms
     ✓ formata saldo -100 centavos com sinal como "−R$ 1,00" 0ms
     ✓ formata saldo -3000000000 centavos com sinal como "−R$ 30.000.000,00" 0ms
     ✓ formata saldo 0 centavos com sinal como "R$ 0,00" 0ms
     ✓ formata saldo 0 centavos com sinal como "R$ 0,00" 0ms
   ✓ formatTransactionAmount (5)
     ✓ formata 1 centavos do tipo INCOME como "+R$ 0,01" 0ms
     ✓ formata 123456 centavos do tipo INCOME como "+R$ 1.234,56" 0ms
     ✓ formata 2000000000 centavos do tipo INCOME como "+R$ 20.000.000,00" 0ms
     ✓ formata 500 centavos do tipo EXPENSE como "−R$ 5,00" 0ms
     ✓ formata 123456 centavos do tipo EXPENSE como "−R$ 1.234,56" 0ms
   ✓ formatCivilDate (4)
     ✓ reordena a data civil "2026-12-14" para "14/12/26" sem conversão de fuso 0ms
     ✓ reordena a data civil "2026-01-01" para "01/01/26" sem conversão de fuso 0ms
     ✓ reordena a data civil "2000-02-29" para "29/02/00" sem conversão de fuso 0ms
     ✓ reordena a data civil "2100-12-31" para "31/12/00" sem conversão de fuso 0ms
   ✓ getInitials (6)
     ✓ extrai as iniciais de "Ana" como "AN" 0ms
     ✓ extrai as iniciais de "ana maria silva" como "AS" 0ms
     ✓ extrai as iniciais de "  Ágata  Souza " como "ÁS" 0ms
     ✓ extrai as iniciais de "João Silva" como "JS" 0ms
     ✓ extrai as iniciais de "A" como "A" 0ms
     ✓ extrai as iniciais de "   " como "" 0ms

 Test Files  1 passed (1)
      Tests  29 passed (29)
   Start at  20:18:13
   Duration  574ms (environment 87%, transform 6%, import 4%, tests 1%, worker 1%)

npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...

transforming (126) src/index.css
✓ 126 modules transformed.

rendering chunks (1)...

dist/index.html                                              0.39 kB │ gzip:  0.26 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-fD1V80H1.css                              38.73 kB │ gzip:  7.86 kB
dist/assets/index-Bj_1yDqX.js                              256.26 kB │ gzip: 80.11 kB

✓ built in 236ms
```

#### `cd frontend && npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.example.prettierignore.prettierrccomponents.jsoneslint.config.mjsindex.htmlpackage-lock.jsonpackage.jsonsrc/app.tsxsrc/assets/Logo.svgsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/index.csssrc/lib/constants.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/utils.tssrc/main.tsxtsconfig.jsonvite.config.tsvitest.config.tsAll matched files use Prettier code style!
```

#### `cd backend && npx prettier --check .`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.example.prettierignore.prettierrceslint.config.mjspackage-lock.jsonpackage.jsonprisma/migrations/20261209175216_init/migration.sqlprisma/migrations/migration_lock.tomlprisma/schema.prismasrc/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/period-validation.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/dashboard/dashboard.resolver.tssrc/modules/dashboard/dashboard.schemas.tssrc/modules/dashboard/dashboard.service.tssrc/modules/dashboard/dashboard.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/dashboard.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dashboard-validation.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tstsconfig.jsonvitest.config.tsAll matched files use Prettier code style!
```

---

## Ajuste pré-Bloco 2 — Separação de `tsconfig` (app vs node)

- Commit `0e83c55`: `frontend/tsconfig.json` passou a declarar apenas `files: []` e `references` para `tsconfig.app.json` (`include: ["src"]`, `types: ["vite/client"]`, alias `@/*`) e `tsconfig.node.json` (`include: ["vite.config.ts", "vitest.config.ts"]`, `types: ["node"]`).
- Script `typecheck` atualizado para `tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`.

### Saída literal — prova de falha do `typecheck` com `process.env` em `src/` (arquivo temporário removido antes do commit)
```text
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
src/_node-types-check.ts:1:35 - error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig.

1 export const forbiddenNodeUsage = process.env.NODE_ENV;
                                    ~~~~~~~


Found 1 error in src/_node-types-check.ts:1
```

---

## Bloco 2 — Apollo, sessão mínima, rotas, layouts e cabeçalho

### Escopo entregue
- `frontend/src/graphql/types.ts`: tipos manuais `User`, `TransactionType`, `CategoryIcon` e `CategoryColor` (FSD 5.1, 5.2 e 11.4).
- `frontend/src/store/auth.ts`: store Zustand mínimo (`token`, `user`, `isCheckingAuth` iniciando `false`, `setSession` e `clearSession`).
- `frontend/src/lib/apollo.ts`: Apollo Client (`@apollo/client@4.3.11`) com `HttpLink` para `env.VITE_BACKEND_URL` e `SetContextLink` injetando `Authorization: Bearer <token>` a partir do store (sem cabeçalho quando não há token).
- `frontend/src/routes.tsx`: `createBrowserRouter` com as regras do FSD 7.2 (`/` mostra `SignIn` sem sessão e `Dashboard` com sessão; `/cadastro` só visitante; `/transacoes`, `/categorias`, `/perfil` privadas; `*` redireciona para `/`; `isCheckingAuth: true` não redireciona e exibe `Skeleton`; error boundary com `ErrorPage`).
- `frontend/src/pages/error.tsx`: exibe `"Algo deu errado. Recarregue a página."`.
- `frontend/src/pages/_layouts/auth.tsx` e `frontend/src/pages/_layouts/app.tsx`: layouts com `Outlet` (`AuthLayout` com `Logo.svg` acima de `Card` de 448px sobre `gray-100`; `AppLayout` com `Header` e contêiner de largura máxima 1120px).
- `frontend/src/components/header.tsx`, `frontend/src/components/nav-link.tsx`, `frontend/src/components/account-menu.tsx` e `frontend/src/components/auth-checking-skeleton.tsx`: logo com link para `/`, links `Dashboard`, `Transações` e `Categorias` com estado ativo (`brand-base`, peso 600), menu compacto mobile com `DropdownMenu` (ícone `ChevronDown` do DESIGN) e avatar com `getInitials(user.name)` levando a `/perfil`.
- Páginas placeholder com `<title>` nativo do React 19: `SignIn`, `SignUp`, `Dashboard`, `Transactions`, `Categories`, `Profile`.
- `frontend/src/app.tsx`: monta `ApolloProvider`, `<Toaster />` do `sonner` uma única vez e `RouterProvider`.

### Pacotes instalados no Bloco 2
Nenhum pacote novo instalado no Bloco 2 (todas as dependências já estavam instaladas nos Blocos 1 e 1b).

### Ciclo TDD — Bloco 2
- **Vermelho (`66e0156`):** `15 failed | 29 passed (44)`. Todos os 15 novos testes falharam (`src/components/nav-link.test.tsx`: 2/2 falhando; `src/routes.test.tsx`: 13/13 falhando).
  - **Testes que já passavam no commit vermelho:** os 29 testes de `src/lib/format.test.ts` (implementados e concluídos no Bloco 1; fora do escopo do Bloco 2).
- **Verde (`91c60fa`):** `44 passed (44)` sem nenhuma alteração nos arquivos de teste.
- **Refatorar (`163b644`):** extraído o componente compartilhado `AuthCheckingSkeleton` (eliminando duplicação do skeleton de verificação de sessão em `AuthLayout`, `AppLayout`, `HomeRoute` e `FallbackRoute`), centralizadas as constantes `ROUTES` em `src/lib/constants.ts` e unificados os tipos de enums (`CategoryIcon`, `CategoryColor` e `TransactionType`) em `src/graphql/types.ts` sem alterar os testes.

### Conferência manual (`npm run dev`)
- `cd frontend && VITE_BACKEND_URL=http://localhost:4000/graphql npm run dev` iniciou o Vite v8.4.3 em `http://localhost:5173/` em `172 ms` sem erros; sem sessão ativa no store inicial, `/` renderiza `SignIn` ("Fazer login") dentro do `AuthLayout` (logo + card central sobre `gray-100`).

### Saídas literais das verificações — Bloco 2 (fim da F5)

#### `cd frontend && npm run lint && npm run typecheck && npm test && npm run build && npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/routes.test.tsx [queued]

 Test Files 0 passed (3)
      Tests 0 passed (0)
   Start at 22:10:59
   Duration 503ms
 ✓ src/lib/format.test.ts (29 tests) 8ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 1 passed (3)
      Tests 29 passed (31)
   Start at 22:10:59
   Duration 604ms
 ✓ src/components/nav-link.test.tsx (2 tests) 75ms

 ❯ src/routes.test.tsx 0/13

 Test Files 2 passed (3)
      Tests 31 passed (44)
   Start at 22:10:59
   Duration 907ms

 ❯ src/routes.test.tsx 1/13

 Test Files 2 passed (3)
      Tests 32 passed (44)
   Start at 22:10:59
   Duration 1.01s
 ✓ src/routes.test.tsx (13 tests) 156ms

 Test Files  3 passed (3)
      Tests  44 passed (44)
   Start at  22:10:59
   Duration  1.07s (environment 62%, import 23%, tests 12%, transform 3%)

npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...

transforming (1672) node_modules/lucide-react/dist/esm/icons/fast-forward.mjs
transforming (1673) node_modules/lucide-react/dist/esm/icons/git-pull-request-cr
✓ 3079 modules transformed.

rendering chunks (1)...
computing gzip size...

dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-DsrWi49q.css                              40.62 kB │ gzip:   8.18 kB
dist/assets/index-CFgUCHvq.js                              718.12 kB │ gzip: 223.02 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 363ms
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.example.prettierignore.prettierrccomponents.jsoneslint.config.mjsindex.htmlpackage-lock.jsonpackage.jsonsrc/app.tsxsrc/assets/Logo.svgsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/graphql/types.tssrc/index.csssrc/lib/apollo.tssrc/lib/constants.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.tstsconfig.app.jsontsconfig.jsontsconfig.node.jsonvite.config.tsvitest.config.tsAll matched files use Prettier code style!
```

#### `cd backend && npx prettier --check .`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.example.prettierignore.prettierrceslint.config.mjspackage-lock.jsonpackage.jsonprisma/migrations/20261209175216_init/migration.sqlprisma/migrations/migration_lock.tomlprisma/schema.prismasrc/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/period-validation.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/dashboard/dashboard.resolver.tssrc/modules/dashboard/dashboard.schemas.tssrc/modules/dashboard/dashboard.service.tssrc/modules/dashboard/dashboard.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/dashboard.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dashboard-validation.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tstsconfig.jsonvitest.config.tsAll matched files use Prettier code style!
```
