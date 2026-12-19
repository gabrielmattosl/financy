# Resultado F10 — Revisão final

Branch: `chore/revisao-final`

## Bloco 1 — Dívidas, documentação × código e esquema

### Resumo do que foi feito
- **Estado de erro comum (`QueryErrorState`) em ciclo TDD**:
  - `test` (`217a8a3`): criados 3 testes em `frontend/src/components/query-error-state.test.tsx` (renderização da mensagem `"Não foi possível carregar os dados."`, chamada única a `refetch` com botão `disabled` + `Spinner` durante a execução e reativação em caso de falha). Nenhum teste passava no vermelho (falha na resolução do módulo ainda inexistente).
  - `feat` (`e6b1434`): criado `frontend/src/components/query-error-state.tsx` com ícone `CircleAlert` cinza, texto centralizado e botão **Tentar novamente** (`disabled` + `Spinner` enquanto refaz); adicionada `MESSAGES.loadDataError` em `frontend/src/lib/constants.ts`; integrado em Dashboard (`dashboard.tsx`), Transações (`transactions.tsx`) e Categorias (`categories.tsx`) quando a consulta principal falha sem dados em tela (mantendo o toast de `INTERNAL`); atualizadas as seções 6.2 e 8.0 do `docs/FSD.md` no mesmo commit e conferidas com `grep`.
  - `refactor` (`4353449`): simplificada a derivação de `queryError`/`hasLoadError` nas três telas (`dashboard.tsx`, `transactions.tsx` e `categories.tsx`), evitando cálculo duplicado e impedindo exibição do `QueryErrorState` durante redirecionamento por `UNAUTHENTICATED`, sem alterar testes nem comportamento.
- **Rótulos dos cartões de resumo em 768–1023 px** (`f91548d`): ajustado o grid dos cartões de resumo (e skeletons) de `md:grid-cols-3` para `md:grid-cols-2 lg:grid-cols-3` em `dashboard-summary-cards.tsx`, `dashboard-skeleton.tsx`, `category-summary-cards.tsx` e `categories-skeleton.tsx`, mantendo os rótulos em 1 linha em 768, 900 e 1023 px e preservando 3 colunas idênticas a partir de 1024 px.
- **Documentação × código** (`8138714`): removidas as referências aos scripts cortados `codegen` e `seed` em `docs/FSD.md` (seções 2.1, 2.4, 5 intro, 5.7 e 11.2 F5) e `AGENTS.md` ("Comandos"), documentando os tipos manuais em `src/graphql/types.ts` (FSD 11.4); `grep` confirmou que `codegen` e `seed` só permanecem no registro de corte (FSD 11.4). Atualizados `docs/PLANO.md` (branch `chore/revisao-final` e remoção das duas dívidas resolvidas) e `docs/ERROS.md` (`[spec]` F10 e `[design]` do ícone `circle-alert`).
- **Descrições no esquema GraphQL + `schema:emit`** (`b9dd700`): adicionada propriedade `description` em pt-BR (o que faz e se exige sessão) em todas as 4 queries e 9 mutations nos 4 resolvers (`auth.resolver.ts`, `category.resolver.ts`, `transaction.resolver.ts`, `dashboard.resolver.ts`), gerado e versionado `backend/schema.graphql`, validado com `npm run schema:emit` + `git diff --exit-code backend/schema.graphql` (exit code 0).
- **Comentários de origem no Figma e em `types.ts`** (`674ec20`): adicionada linha de origem no topo de todos os 14 componentes em `frontend/src/components/` (exceto `ui/`) e o comentário exigido no topo de `frontend/src/graphql/types.ts`.
- **Auditoria de botões de ação** (`402f0af`): identificados 3 componentes em `/transacoes` cujos botões disparam consulta (`TRANSACTIONS_QUERY`) sem desativar durante `loading` (`Limpar filtros` em `transaction-filters-bar.tsx` e `transactions-empty-state.tsx`, e botões de paginação em `transactions-pagination.tsx`). Todos corrigidos passando `isLoading={loading}` (com `<Spinner />` no `Limpar filtros` do estado vazio).

### Tabela de botões de ação (todos os `<Button>` fora de `components/ui/`)

| Arquivo | Botão | Desativa durante a ação? |
|---|---|---|
| `frontend/src/components/header.tsx` | Menu de navegação (mobile) | não se aplica (abre dropdown) |
| `frontend/src/components/transaction-dialog.tsx` | Fechar modal (X) | sim (`disabled={isSaving}`) |
| `frontend/src/components/transaction-dialog.tsx` | Salvar | sim (`disabled={isSaving}` + `Spinner`) |
| `frontend/src/components/query-error-state.tsx` | Tentar novamente | sim (`disabled={isRetrying}` + `Spinner`) |
| `frontend/src/pages/app/categories/categories-empty-state.tsx` | Nova categoria | não se aplica (abre modal) |
| `frontend/src/pages/app/categories/categories.tsx` | Nova categoria | não se aplica (abre modal) |
| `frontend/src/pages/app/categories/category-card.tsx` | Excluir categoria (lixeira) | sim (`disabled={isDeleting}` enquanto confirmação aberta) |
| `frontend/src/pages/app/categories/category-card.tsx` | Editar categoria (lápis) | não se aplica (abre modal) |
| `frontend/src/pages/app/categories/category-dialog.tsx` | Fechar modal (X) | sim (`disabled={isSaving}`) |
| `frontend/src/pages/app/categories/category-dialog.tsx` | Salvar | sim (`disabled={isSaving}` + `Spinner`) |
| `frontend/src/pages/app/dashboard/dashboard-recent-transactions.tsx` | Nova transação (rodapé) | não se aplica (abre modal) |
| `frontend/src/pages/app/dashboard/dashboard-recent-transactions.tsx` | Nova transação (estado vazio) | não se aplica (abre modal) |
| `frontend/src/pages/app/profile/profile.tsx` | Salvar alterações | sim (`disabled={isSaveDisabled}` + `Spinner`) |
| `frontend/src/pages/app/profile/profile.tsx` | Sair da conta | sim (`disabled={isSigningOut \|\| isSubmitting}` + `Spinner`) |
| `frontend/src/pages/app/transactions/transaction-filters-bar.tsx` | Limpar filtros | sim (`disabled={!hasActiveFilters \|\| isLoading}`, corrigido neste bloco) |
| `frontend/src/pages/app/transactions/transactions-empty-state.tsx` | Limpar filtros | sim (`disabled={isLoading}` + `Spinner`, corrigido neste bloco) |
| `frontend/src/pages/app/transactions/transactions-empty-state.tsx` | Nova transação | não se aplica (abre modal) |
| `frontend/src/pages/app/transactions/transactions-pagination.tsx` | Página anterior | sim (`disabled={page <= 1 \|\| isLoading}`, corrigido neste bloco) |
| `frontend/src/pages/app/transactions/transactions-pagination.tsx` | Número da página | sim (`disabled={isLoading}`, corrigido neste bloco) |
| `frontend/src/pages/app/transactions/transactions-pagination.tsx` | Próxima página | sim (`disabled={page >= totalPages \|\| isLoading}`, corrigido neste bloco) |
| `frontend/src/pages/app/transactions/transactions-table.tsx` | Excluir transação (lixeira) | sim (`disabled={isDeleting}` enquanto confirmação aberta) |
| `frontend/src/pages/app/transactions/transactions-table.tsx` | Editar transação (lápis) | não se aplica (abre modal) |
| `frontend/src/pages/app/transactions/transactions.tsx` | Nova transação | não se aplica (abre modal) |
| `frontend/src/pages/auth/sign-in.tsx` | Entrar | sim (`disabled={isSubmitting}` + `Spinner`) |
| `frontend/src/pages/auth/sign-in.tsx` | Criar conta (`asChild` Link) | não se aplica (navegação) |
| `frontend/src/pages/auth/sign-up.tsx` | Cadastrar | sim (`disabled={isSubmitting}` + `Spinner`) |
| `frontend/src/pages/auth/sign-up.tsx` | Fazer login (`asChild` Link) | não se aplica (navegação) |
| `frontend/src/pages/404.tsx` | Voltar ao Dashboard / Ir para o login (`asChild` Link) | não se aplica (navegação) |

Nota: os botões de confirmação de exclusão (`AlertDialogCancel` e `AlertDialogAction`) em `delete-category-dialog.tsx` e `delete-transaction-dialog.tsx` também desativam durante a ação (`disabled={isDeleting}` + `Spinner`).

### Tabela de revisão de segurança (FSD 10.1 — 12 regras)

| # | Regra (FSD 10.1) | Onde está no código | Evidência |
|---|---|---|---|
| 1 | Sem SQL por concatenação ou interpolação | `backend/src/modules/*/*.service.ts` (somente Prisma Client) | `grep -rnE "\$queryRaw\|\$executeRaw" backend/src` retornou 0 ocorrências |
| 2 | Segredos (`JWT_SECRET` só em `.env`, ≥32 chars e sem exemplo em `production`) | `backend/src/env.ts`, `.gitignore`, `backend/.env.example`, `frontend/.env.example` | `git ls-files "*.env" ".env*" "**/.env"` vazio; `backend/tests/unit/env.test.ts` |
| 3 | Senha com hash bcryptjs; senha/token nunca em resposta, banco ou log | `backend/src/lib/password.ts`, `backend/src/lib/jwt.ts`, `backend/src/modules/auth/auth.service.ts` | `backend/tests/unit/password.test.ts`, `backend/tests/unit/jwt.test.ts`, `backend/tests/integration/auth.test.ts` |
| 4 | Isolamento por `userId` do contexto em todo service | `backend/src/context.ts`, `backend/src/lib/auth-guard.ts`, `backend/src/modules/*/*.service.ts` | `backend/tests/integration/category.test.ts`, `category-overview.test.ts`, `transaction.test.ts`, `transaction-list.test.ts`, `dashboard.test.ts`, `profile.test.ts` |
| 5 | Credenciais: mesma mensagem e hash falso para e-mail inexistente | `backend/src/modules/auth/auth.service.ts` (`DUMMY_PASSWORD_HASH`) | `backend/tests/integration/auth.test.ts` |
| 6 | Erros inesperados mascarados (`INTERNAL`); erros Prisma traduzidos | `backend/src/graphql/format-error.ts`, `backend/src/lib/errors.ts` | `backend/tests/unit/format-error.test.ts`, `backend/tests/integration/graphql.test.ts` |
| 7 | Entrada validada com Zod; listas fixas; limite de corpo 100 kb | `backend/src/modules/*/*.schemas.ts`, `backend/src/app.ts` (`limit: '100kb'`) | `backend/tests/unit/*-validation.test.ts`, `backend/tests/integration/app.test.ts` |
| 8 | GraphQL: profundidade máx. 8, introspecção só fora de `production`, CSRF padrão Apollo | `backend/src/graphql/validation-rules.ts`, `backend/src/app.ts` | `backend/tests/unit/validation-rules.test.ts`, `backend/tests/integration/graphql.test.ts` |
| 9 | HTTP: `helmet` (CSP off fora de `production`), `cors` via `CORS_ORIGIN` sem credenciais | `backend/src/app.ts` | `backend/tests/integration/app.test.ts` |
| 10 | Front: sem `dangerouslySetInnerHTML`, `eval`, `innerHTML`; links externos seguros | `frontend/eslint.config.js` (`react/no-danger`, `no-restricted-syntax`), `frontend/src/` | `grep` de XSS e `target=` em `frontend/src` retornaram 0 ocorrências; `npm run lint` verde |
| 11 | Dependências travadas em lockfiles; `npm audit --omit=dev` como aviso no CI | `backend/package-lock.json`, `frontend/package-lock.json`, `.github/workflows/ci.yml` | Lockfiles versionados e job de audit configurado no CI |
| 12 | Logs sem dados pessoais (sem e-mail completo, senha ou token) | `backend/src/lib/logger.ts`, `auth.service.ts` (`maskEmail`), `auth-guard.ts`, `format-error.ts` | `grep -rn "logger\." backend/src` (apenas `emailMasked`, `resource`, `port`, `env`, erros); `backend/tests/unit/logger.test.ts` |

### Conferência no navegador (`navegador-teste`) — Bloco 1

| Verificação | Resultado | Evidência |
|---|---|---|
| Backend parado → Categorias (`/categorias`) | OK | Exibiu `role="alert"` com `"Não foi possível carregar os dados."`, botão **Tentar novamente** e toast `"Não foi possível completar a ação. Tente novamente."` |
| Backend parado → Transações (`/transacoes`) | OK | Exibiu `role="alert"` com `"Não foi possível carregar os dados."`, botão **Tentar novamente** e toast `"Não foi possível completar a ação. Tente novamente."` |
| Backend parado → Dashboard (`/`) | OK | Exibiu `role="alert"` com `"Não foi possível carregar os dados."`, botão **Tentar novamente** e toast `"Não foi possível completar a ação. Tente novamente."` |
| Backend de volta → clicar em **Tentar novamente** | OK | No Dashboard (`/`), clique em **Tentar novamente** recarregou os cartões de resumo, transações recentes e categorias |
| Rótulos dos cartões em 768, 900 e 1023 px (Dashboard e Categorias) | OK | Medição DOM via `getClientRects().length`: todos os 3 rótulos de Dashboard e Categorias com `lines: 1` (`height: 16`) em 768, 900 e 1023 px; em 1024 px mantido `gridColumns: 3` e `lines: 1` |
| Apollo Sandbox em `http://localhost:4000/graphql` | OK | Painel Documentation exibiu as descrições das operações (ex.: `transactions`: `"Lista as transações da pessoa logada, 10 por página, com filtros opcionais. Exige sessão."`) |

### Saída literal das verificações — Bloco 1

#### TDD Vermelho (`npm --prefix frontend run test -- src/components/query-error-state.test.tsx`, commit `217a8a3`)
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run src/components/query-error-state.test.tsx

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 Test Files 0 passed (1)
      Tests 0 passed (0)
   Start at 00:04:47
   Duration 907ms

 ❯ src/components/query-error-state.test.tsx [queued]

 Test Files 0 passed (1)
      Tests 0 passed (0)
   Start at 00:04:47
   Duration 1.21s
 ❯ src/components/query-error-state.test.tsx (0 test)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/components/query-error-state.test.tsx [ src/components/query-error-state.test.tsx ]
Error: Failed to resolve import "@/components/query-error-state" from "src/components/query-error-state.test.tsx". Does the file exist?
  Plugin: vite:import-analysis
  File: /home/gabezin/projetos/financy/frontend/src/components/query-error-state.test.tsx:4:32
  1  |  import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
  2  |  import { afterEach, describe, expect, it, vi } from "vitest";
  3  |  import { QueryErrorState } from "@/components/query-error-state";
     |                                   ^
  4  |  var _jsxFileName = "/home/gabezin/projetos/financy/frontend/src/components/query-error-state.test.tsx";
  5  |  import { jsxDEV as _jsxDEV } from "react/jsx-dev-runtime";
 ❯ TransformPluginContext._formatLog node_modules/vite/dist/node/chunks/node.js:8835:39
 ❯ TransformPluginContext.error node_modules/vite/dist/node/chunks/node.js:8832:14
 ❯ resolveId node_modules/vite/dist/node/chunks/node.js:27797:18
 ❯ node_modules/vite/dist/node/chunks/node.js:27896:23
 ❯ TransformPluginContext.transform node_modules/vite/dist/node/chunks/node.js:27869:4
 ❯ EnvironmentPluginContainer.transform node_modules/vite/dist/node/chunks/node.js:8601:14
 ❯ loadAndTransform node_modules/vite/dist/node/chunks/node.js:19099:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  00:04:47
   Duration  1.31s (environment 98%, setup 1%)
```

#### Backend — `schema:emit` + `git diff --exit-code backend/schema.graphql`
```text
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
```
(`git diff --exit-code backend/schema.graphql` saiu com código 0, sem saída.)

#### Backend — `lint`
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
```

#### Backend — `typecheck`
```text
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
```

#### Backend — `build`
```text
npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

#### Backend — `test`
```text
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend

 Test Files  27 passed (27)
      Tests  369 passed (369)
   Start at  00:22:09
   Duration  12.06s (tests 71%, import 26%, transform 3%)
```

#### Frontend — `lint`
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
```

#### Frontend — `typecheck`
```text
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
```

#### Frontend — `test`
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend

 ✓ src/lib/format.test.ts (40 tests) 21ms
 ✓ src/lib/transaction-filters.test.ts (21 tests) 34ms
 ✓ src/lib/transaction-validation.test.ts (20 tests) 24ms
 ✓ src/store/auth.test.ts (13 tests) 42ms
 ✓ src/lib/auth-validation.test.ts (21 tests) 40ms
 ✓ src/lib/category-validation.test.ts (27 tests) 23ms
 ✓ src/lib/session.test.ts (6 tests) 38ms
 ✓ src/components/nav-link.test.tsx (2 tests) 198ms
 ✓ src/components/query-error-state.test.tsx (3 tests) 234ms
 ✓ src/lib/pagination.test.ts (11 tests) 11ms
 ✓ src/lib/dates.test.ts (15 tests) 10ms
 ✓ src/lib/amount-input.test.ts (19 tests) 12ms
 ✓ src/lib/session-sync.test.ts (4 tests) 13ms
 ✓ src/pages/app/profile/profile-helpers.test.ts (6 tests) 7ms
 ✓ src/pages/app/dashboard/dashboard-helpers.test.ts (8 tests) 5ms
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 4ms
 ✓ src/lib/apollo.test.ts (2 tests) 7ms
 ✓ src/pages/app/profile/profile.test.tsx (7 tests) 481ms
 ✓ src/routes.test.tsx (13 tests) 577ms

 Test Files  19 passed (19)
      Tests  241 passed (241)
   Start at  00:22:35
   Duration  4.51s (environment 68%, import 22%, tests 5%, transform 4%, setup 1%)

Environment  jsdom was created 19 times · 24.24s total, 68% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```

#### Frontend — `build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3151 modules transformed.
dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-YGXwKQeu.css                              61.70 kB │ gzip:  11.34 kB
dist/assets/index-BQ_sCX_f.js                              938.73 kB │ gzip: 283.82 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 705ms
```
