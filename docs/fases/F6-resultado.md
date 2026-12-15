# Resultado F6 — Entrar e Cadastro

Branch: `feat/front-auth`

## Bloco 1 — Sessão, Apollo, 404 e ajustes da F5

### O que foi feito
- **Store de sessão (`frontend/src/store/auth.ts`):** chave `SESSION_STORAGE_KEY = 'financy.session'`; `setSession(token, user, remember)` persiste `{ token, user }` em `localStorage` (`true`) ou `sessionStorage` (`false`) e limpa o outro storage; `clearSession()` limpa os dois storages e zera o estado; `readStoredSession()` lê `localStorage` antes de `sessionStorage`, valida com Zod e descarta/remove dados corrompidos; `updateUser` sincroniza o usuário no storage ativo.
- **Query `me` (`frontend/src/graphql/me.ts`, `frontend/src/graphql/types.ts`):** operação `ME_QUERY` com `gql` e tipo `MeQueryData` escrito à mão.
- **Verificação da sessão (`frontend/src/lib/session.ts`, `frontend/src/app.tsx`):** `verifySession` com `SESSION_CHECK_TIMEOUT_MS = 10_000` e `AbortController`. Se houver token salvo, chama `me`: sucesso atualiza `user` e libera (`isCheckingAuth = false`); `UNAUTHENTICATED` limpa a sessão; erro de rede ou timeout de 10 s exibe toast com a mensagem de `INTERNAL` (FSD 6.2), mantém a sessão salva e libera o app. Sem token salvo, nada é chamado.
- **Link de erro do Apollo (`frontend/src/lib/apollo.ts`, `frontend/src/lib/graphql-errors.ts`):** `ErrorLink` com `createUnauthenticatedHandler` e flag de execução única (`isLoggingOut` + checagem de token); ao receber `UNAUTHENTICATED`, limpa a sessão, exibe toast `"Sua sessão expirou. Entre novamente."` com `id: 'session-expired'`, navega para `/` via `setAuthNavigator` (registrado em `app.tsx` para evitar ciclo de imports) e chama `client.clearStore()` (não `resetStore`).
- **Sair (`frontend/src/lib/use-sign-out.ts`):** hook `useSignOut()` limpa ambos os storages, chama `client.clearStore()` e navega para `/`.
- **Página 404 (`frontend/src/pages/404.tsx`, `frontend/src/routes.tsx`):** exibe `"Página não encontrada"` com botão para `/` (`"Voltar ao Dashboard"` com sessão; `"Ir para o login"` sem sessão), substituindo o redirecionamento de rotas inexistentes.
- **Ajustes da revisão da F5:**
  - Token `--container-content: 1120px` no `@theme` (`frontend/src/index.css`) e `max-w-content` em `header.tsx`, `pages/_layouts/app.tsx` e `auth-checking-skeleton.tsx`.
  - Removidos os apelidos `CategoryIconKey`/`CategoryColorKey` e os `as const` redundantes em `frontend/src/lib/constants.ts`.
  - Adicionado `*.tsbuildinfo` em `.gitignore`.
- **Documentação e seção "Registrar":** atualizados `docs/FSD.md` (seção 7.2), `docs/ERROS.md` (todos os itens de "Registrar" + `[spec]` F6 + justificativa da mudança nos testes de `/qualquer`), `docs/PLANO.md` (Dívidas técnicas) e `docs/STATUS.md` (F5 concluída no PR #24; F6 Bloco 1 concluído).

### Pacotes instalados
Nenhum pacote novo foi instalado no Bloco 1.

### Ciclo TDD (Bloco 1)
- **Vermelho (`59f76e1`):** adicionados `auth.test.ts` (13 testes), `session.test.ts` (6 testes), `apollo.test.ts` (2 testes) e atualizados os 2 testes de `/qualquer` em `routes.test.tsx`. Resultado: 4 suites falharam, 17 testes falharam, 42 testes já passavam:
  - `src/lib/format.test.ts` (29 testes): testes pré-existentes da F5 para formatação de moeda/data/iniciais (não tocados).
  - `src/components/nav-link.test.tsx` (2 testes): testes pré-existentes da F5 para `NavLink` (não tocados).
  - `src/routes.test.tsx` (11 de 13 testes): testes pré-existentes da F5 para `/`, `/cadastro`, `/transacoes`, `/categorias`, `/perfil` e `isCheckingAuth` (não mudaram de comportamento; os 2 testes de `/qualquer` falharam conforme esperado).
  - **Justificativa da alteração nos testes de `/qualquer` em `routes.test.tsx`:** a especificação da seção 7.2 do FSD foi atualizada conforme decisão de 14/12 no `F6-brief.md` para renderizar a página 404 em rotas inexistentes no lugar do redirecionamento para `/` (registrado também em `docs/ERROS.md`).
- **Verde (`a12c250`):** implementação mínima fazendo todos os 65 testes passarem sem alterar os testes do commit vermelho.
- **Refatorar (`fc06de6`):** sem alterar comportamento nem testes:
  - `frontend/src/store/auth.ts`: extraídos helpers `writeSession`, `clearAllStorages` e `findActiveStorage` para eliminar duplicação de serialização e acesso aos storages.
  - `frontend/src/lib/session.ts`: extraído `runWithAbortTimeout` para isolar a lógica de `AbortController` + `setTimeout` de `verifySession`.
  - `frontend/src/lib/graphql-errors.ts`: extraída constante `UNAUTHENTICATED_CODE`.
- **Formatação (`3c1f2cb`):** ajuste de quebra de linha do import em `frontend/src/store/auth.test.ts` pelo Prettier (sem alterar nenhuma asserção).

### Saídas literais das verificações (Bloco 1)

#### `npm --prefix frontend run lint`
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
```

#### `npm --prefix frontend run typecheck`
```text
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
```

#### `npm --prefix frontend test`
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/lib/apollo.test.ts [queued]

 Test Files 0 passed (6)
      Tests 0 passed (0)
   Start at 09:44:21
   Duration 603ms
 ✓ src/lib/format.test.ts (29 tests) 6ms

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 0/13

 Test Files 1 passed (6)
      Tests 29 passed (42)
   Start at 09:44:21
   Duration 702ms
 ✓ src/store/auth.test.ts (13 tests) 13ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts 0/6
 ❯ src/routes.test.tsx [queued]

 Test Files 2 passed (6)
      Tests 42 passed (50)
   Start at 09:44:21
   Duration 802ms
 ✓ src/lib/session.test.ts (6 tests) 13ms
 ✓ src/components/nav-link.test.tsx (2 tests) 82ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 4 passed (6)
      Tests 50 passed (50)
   Start at 09:44:21
   Duration 902ms
 ✓ src/lib/apollo.test.ts (2 tests) 5ms

 ❯ src/routes.test.tsx 1/13

 Test Files 5 passed (6)
      Tests 53 passed (65)
   Start at 09:44:21
   Duration 1.10s
 ✓ src/routes.test.tsx (13 tests) 150ms

 Test Files  6 passed (6)
      Tests  65 passed (65)
   Start at  09:44:21
   Duration  1.23s (environment 66%, import 26%, tests 6%, transform 4%, worker 1%)
```

#### `npm --prefix frontend run build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3084 modules transformed.
dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-CIRZJKzj.css                              40.74 kB │ gzip:   8.20 kB
dist/assets/index-_mhDkpnp.js                              764.91 kB │ gzip: 234.87 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 404ms
```

#### `cd frontend && npx prettier --check "src/**/*.{ts,tsx,css}"`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.{ts,tsx,css}
Checking formatting...
src/app.tsxsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/graphql/me.tssrc/graphql/types.tssrc/index.csssrc/lib/apollo.test.tssrc/lib/apollo.tssrc/lib/constants.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/graphql-errors.tssrc/lib/session.test.tssrc/lib/session.tssrc/lib/use-sign-out.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/404.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.test.tssrc/store/auth.tsAll matched files use Prettier code style!
```

#### `cd backend && npx prettier --check "src/**/*.ts" "tests/**/*.ts"`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.ts tests/**/*.ts
Checking formatting...
src/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/period-validation.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/dashboard/dashboard.resolver.tssrc/modules/dashboard/dashboard.schemas.tssrc/modules/dashboard/dashboard.service.tssrc/modules/dashboard/dashboard.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/dashboard.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dashboard-validation.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tsAll matched files use Prettier code style!
```
