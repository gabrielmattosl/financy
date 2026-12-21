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


## Bloco 2 — Ajustes visuais (lista da revisão)

### Resumo do que foi feito
- **Item 14 em ciclo TDD** (sinal ASCII + espaço e cor `gray-800` nas listas):
  - `test` (`2763534`): atualizadas as expectativas de `frontend/src/lib/format.test.ts` de `−` (U+2212) sem espaço para `-` / `+` ASCII com espaço (`- R$ 89,50`, `+ R$ 340,25`, `- R$ 1.234,56`). No vermelho, **15 testes falharam** e **28 já passaram** (justificativa: os 5 casos positivos/zero de `formatCurrency`, os 2 casos zero de `formatSignedCurrency` e os 21 casos das funções não afetadas `formatCivilDate`, `getInitials`, `formatItemCount` e `formatResultsRange` não levam sinal prefixado).
  - `fix` (`dcc56c2`): atualizado `format.ts` (`MINUS_SIGN = '-'` e espaço após o sinal); valores das listas em `dashboard-recent-transactions.tsx`, `dashboard-categories-summary.tsx` e `transactions-table.tsx` passados para `text-gray-800` (cor mantida só no ícone de tipo); removidos os exports não usados `BalanceTone`/`getBalanceTone` e o `describe` correspondente em `dashboard-helpers.ts`/`dashboard-helpers.test.ts` (redução de 241 → 239 testes); atualizados `docs/FSD.md` (1.2, 8.0, 8.4, 8.5) e `docs/DESIGN.md` (Tipografia e Componentes).
  - `refactor` (`8d4f09d`): extraídos `SIGN_SEPARATOR` e a função pura `prefixCurrencySign` em `format.ts` para eliminar repetição da template string entre `formatCurrency`, `formatSignedCurrency` e `formatTransactionAmount`, sem alterar testes nem comportamento.
- **Demais ajustes visuais** em commits `fix(front)` por assunto (Prettier rodado só nos `.ts`/`.tsx`/`.css` alterados; `docs/*.md` atualizados nos mesmos commits sem Prettier):
  - `53776ea`: itens 1 e 2 (tipografia base `16px`/`14px`, `--container-content: 1280px`, `lg:px-12 lg:py-12`, `profile` `lg:py-0`, `text-sm` nos botões compactos `h-10`, `pl-11` no campo Valor).
  - `ba55611`: itens 3 e 12 (`CategoryIcon`/`UncategorizedIcon` e skeletons em `rounded-lg` 8 px; remoção de `supports-backdrop-filter:backdrop-blur-xs` em `DialogOverlay` e `AlertDialogOverlay`).
  - `9693cb3`: itens 9, 10 e 1 de Auth (alinhamento ao topo com logo a 48 px, subtítulos `text-base`, `eye-closed` em `gray-700` quando oculta e `eye` quando visível).
  - `5c34407`: itens 8 e 1 do Dashboard (coluna central alinhada para a tag nas recentes, remoção das divisórias na lista de Categorias, descrição `16px`, data e `"N itens"` `14px`, skeleton espelhado).
  - `9a577de`: itens 6, 7, 13 e 1 de Transações (subtítulo alterado de `"Gerencie todas as transações financeiras"` para `"Gerencie todas as suas transações financeiras"` em `16px`, `<th>` com `font-normal` em cinza, Data/Categoria/Tipo centralizados em cabeçalho e células, descrição `16px`, placeholder `"Ex. Almoço no restaurante"`).
  - `a2a43cb`: itens 4, 5, 11, 15 e 1 de Categorias (grade `lg:grid-cols-4`, `<div className="min-w-0">` na tag do card, cartões de resumo horizontais com ícone à esquerda, valor em cima e rótulo embaixo, "Categoria mais utilizada" com ícone/cor da própria categoria ou `tag` cinza/`—`, `CATEGORY_ICONS`/`CATEGORY_COLORS` na ordem do Figma, padrão `GREEN` e placeholder `"Ex. Alimentação"`, Descrição em `<Input>` de 1 linha com dica `"Opcional"` abaixo, remoção de `textarea.tsx`).
- **Item 16 (mantidos como estão; vão para o README no Bloco 3)**: período em 2 selects + botão "Limpar filtros"; data de hoje já preenchida no modal de transação; contadores `N/40`, `N/120`, `N/100`.

### Tabela de conferência — Bloco 2 (`navegador-teste`)

| Item | Arquivo(s) | Conferido no navegador (antes/depois) |
|---|---|---|
| 1. Fonte (`16px` / `14px`) | `input.tsx`, `select.tsx`, `button.tsx`, `category-tag.tsx`, `uncategorized-tag.tsx`, `transaction-type-toggle.tsx`, `transaction-dialog.tsx`, `sign-in.tsx`, `sign-up.tsx`, `dashboard-recent-transactions.tsx`, `dashboard-categories-summary.tsx`, `transactions.tsx`, `transactions-table.tsx`, `categories.tsx`, `DESIGN.md` | Antes: `14px`/`12px`. Depois (1280 px): subtítulos, inputs, selects, botões 48 px, Despesa/Receita e descrições das listas em `16px`; tags, datas e `"N itens"` em `14px`. |
| 2. Largura das páginas internas | `index.css`, `header.tsx`, `pages/_layouts/app.tsx`, `auth-checking-skeleton.tsx`, `profile.tsx`, `DESIGN.md` | Antes: largura útil `1072px` e `24px` no topo. Depois (1280 px): padding `48px` no cabeçalho e `<main>`, largura útil `1184px` e `48px` entre cabeçalho e conteúdo. |
| 3. Ícone de categoria | `category-icon.tsx`, `uncategorized-tag.tsx`, `categories-skeleton.tsx`, `dashboard-skeleton.tsx`, `transactions-skeleton.tsx`, `FSD.md`, `DESIGN.md` | Antes: círculo (`rounded-full`). Depois (1280 px): quadrado arredondado `border-radius: 8px` em Categorias, Dashboard e Transações. |
| 4. Grade de Categorias | `categories.tsx`, `categories-skeleton.tsx`, `category-card.tsx`, `FSD.md`, `DESIGN.md` | Antes: 3 colunas no desktop. Depois: 4 colunas em `1280x800` e `1024x800` sem overflow; 2 colunas em `768x900`. |
| 5. Cartões de resumo de Categorias | `category-summary-cards.tsx`, `categories-skeleton.tsx`, `FSD.md`, `DESIGN.md` | Antes: rótulo em cima, ícone fixo `piggy-bank`. Depois (1280 px): `flex-row`, valor em cima (`y=218`) e rótulo embaixo (`y=254`); sem transações: `lucide-tag` em `rgb(107, 114, 128)` e `"—"`; com Alimentação mais usada: `lucide-utensils` em `rgb(234, 88, 12)`. |
| 6. Subtítulo de Transações | `transactions.tsx`, `FSD.md` | Antes: `"Gerencie todas as transações financeiras"`. Depois (1280 px): `"Gerencie todas as suas transações financeiras"` em `16px`. |
| 7. Cabeçalho da tabela de Transações | `transactions-table.tsx` | Antes: negrito e alinhado à esquerda. Depois (1280 px): todos `<th>` com `font-weight: 400` e `rgb(107, 114, 128)`; Data, Categoria e Tipo com `text-align: center` em cabeçalho e células. |
| 8. Dashboard (tag central e sem divisória) | `dashboard-recent-transactions.tsx`, `dashboard-categories-summary.tsx`, `dashboard-skeleton.tsx` | Antes: tag junto do valor; linhas com divisória. Depois (1280 px): tag centralizada em `x=540` nas 3 linhas recentes; linhas da lista de Categorias com `border-top/bottom: 0px`. |
| 9. Mostrar senha | `password-field.tsx` | Antes: `eye` em cinza claro. Depois (1280 px): oculta mostra `lucide-eye-closed` em `rgb(55, 65, 81)`; ao clicar vira `lucide-eye` com `type="text"`. |
| 10. Entrar e Cadastro ao topo | `pages/_layouts/auth.tsx`, `auth-checking-skeleton.tsx`, `DESIGN.md` | Antes: centralizados verticalmente. Depois (`1280x800` e `768x900`): `logoTop: 48` em Entrar e Cadastro. |
| 11. Modal de categoria | `category-dialog.tsx`, `constants.ts`, `textarea.tsx` (removido), `FSD.md`, `DESIGN.md` | Antes: `textarea` com `"(opcional)"` no rótulo e outra ordem. Depois (1280 px): `<input>` `48px`/`16px`, rótulo `"Descrição"`, dica `"Opcional"` abaixo, ordem exata dos 16 ícones (`briefcase-business` … `receipt-text`) e 7 cores (`Verde` … `Amarelo`). |
| 12. Fundo dos modais | `dialog.tsx`, `alert-dialog.tsx`, `DESIGN.md` | Antes: escuro com desfoque. Depois (1280 px): `backdrop-filter: none` e overlay `oklab(0 0 0 / 0.5)` em `Dialog` (Nova categoria, Nova transação) e `AlertDialog` (exclusão). |
| 13. Placeholder do modal de transação | `transaction-dialog.tsx`, `FSD.md` | Antes: `"Ex.: Almoço no restaurante"`. Depois (1280 px): `"Ex. Almoço no restaurante"`. |
| 14. Valores com sinal | `format.ts`, `format.test.ts`, `dashboard-recent-transactions.tsx`, `dashboard-categories-summary.tsx`, `dashboard-helpers.ts`, `dashboard-helpers.test.ts`, `transactions-table.tsx`, `FSD.md`, `DESIGN.md` | Antes: `−R$` (U+2212) sem espaço, em verde/vermelho. Depois (1280 px): `"+ R$ 340,25"`, `"- R$ 89,50"`, `"- R$ 114,50"` em `rgb(17, 24, 39)` (`gray-800`); cor apenas no ícone de tipo (`rgb(25, 173, 112)` / `rgb(239, 68, 68)`). |
| 15. Cor padrão e placeholder da categoria | `category-dialog.tsx`, `DESIGN.md`, `FSD.md` | Antes: azul e `"Ex.: Alimentação, Saúde, Transporte"`. Depois (1280 px): `Verde` selecionada por padrão e placeholder `"Ex. Alimentação"`. |
| Responsivo `768x900` | Todas as telas ajustadas | Sem overflow horizontal em `/` (Dashboard `scrollW: 753`), `/transacoes` (`753`), `/categorias` (`768`, 2 colunas), `/` (Entrar `768`) e `/cadastro` (`768`). Rótulos dos cartões de resumo em 1 linha (`lines: 1`). Zero erros de console nas páginas internas. |

### Saída literal das verificações — Bloco 2

#### TDD Vermelho (`npm --prefix frontend run test -- src/lib/format.test.ts`, commit `2763534`)
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run src/lib/format.test.ts

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/lib/format.test.ts [queued]

 Test Files 0 passed (1)
      Tests 0 passed (0)
   Start at 11:17:31
   Duration 703ms
 ❯ src/lib/format.test.ts (43 tests | 15 failed) 22ms
   ❯ formatCurrency (8)
     ✓ formata 0 centavos como "R$ 0,00" 4ms
     ✓ formata 0 centavos como "R$ 0,00" 1ms
     ✓ formata 1 centavos como "R$ 0,01" 0ms
     ✓ formata 123456 centavos como "R$ 1.234,56" 0ms
     ✓ formata 2000000000 centavos como "R$ 20.000.000,00" 0ms
     × formata -500 centavos como "- R$ 5,00" 6ms
     × formata -123456 centavos como "- R$ 1.234,56" 1ms
     × formata -3000000000 centavos como "- R$ 30.000.000,00" 1ms
   ❯ formatSignedCurrency (7)
     × formata saldo 100 centavos com sinal como "+ R$ 1,00" 1ms
     × formata saldo 123456 centavos com sinal como "+ R$ 1.234,56" 1ms
     × formata saldo 2000000000 centavos com sinal como "+ R$ 20.000.000,00" 0ms
     × formata saldo -100 centavos com sinal como "- R$ 1,00" 0ms
     × formata saldo -3000000000 centavos com sinal como "- R$ 30.000.000,00" 0ms
     ✓ formata saldo 0 centavos com sinal como "R$ 0,00" 0ms
     ✓ formata saldo 0 centavos com sinal como "R$ 0,00" 0ms
   ❯ formatTransactionAmount (7)
     × formata 1 centavos do tipo INCOME como "+ R$ 0,01" 0ms
     × formata 34025 centavos do tipo INCOME como "+ R$ 340,25" 0ms
     × formata 123456 centavos do tipo INCOME como "+ R$ 1.234,56" 0ms
     × formata 2000000000 centavos do tipo INCOME como "+ R$ 20.000.000,00" 0ms
     × formata 500 centavos do tipo EXPENSE como "- R$ 5,00" 0ms
     × formata 8950 centavos do tipo EXPENSE como "- R$ 89,50" 0ms
     × formata 123456 centavos do tipo EXPENSE como "- R$ 1.234,56" 0ms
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
   ✓ formatItemCount (4)
     ✓ formata 0 como "0 itens" 0ms
     ✓ formata 1 como "1 item" 0ms
     ✓ formata 2 como "2 itens" 0ms
     ✓ formata 15 como "15 itens" 0ms
   ✓ formatResultsRange (7)
     ✓ formata página 1 (tamanho 10, total 1) como "1 a 1 | 1 resultado" 0ms
     ✓ formata página 1 (tamanho 10, total 10) como "1 a 10 | 10 resultados" 0ms
     ✓ formata página 1 (tamanho 10, total 27) como "1 a 10 | 27 resultados" 0ms
     ✓ formata página 2 (tamanho 10, total 27) como "11 a 20 | 27 resultados" 0ms
     ✓ formata página 3 (tamanho 10, total 27) como "21 a 27 | 27 resultados" 0ms
     ✓ formata página 1 (tamanho 10, total 0) como "" 0ms
     ✓ formata página 4 (tamanho 10, total 27) como "" 0ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 15 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/format.test.ts > formatCurrency > formata -500 centavos como "- R$ 5,00"
AssertionError: expected '−R$ 5,00' to be '- R$ 5,00' // Object.is equality

Expected: "- R$ 5,00"
Received: "−R$ 5,00"

 ❯ src/lib/format.test.ts:27:35
     25|     [-3000000000, `- R$${NBSP}30.000.000,00`],
     26|   ])('formata %i centavos como "%s"', (cents, expected) => {
     27|     expect(formatCurrency(cents)).toBe(expected);
       |                                   ^
     28|   });
     29| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/15]⎯

 FAIL  src/lib/format.test.ts > formatCurrency > formata -123456 centavos como "- R$ 1.234,56"
AssertionError: expected '−R$ 1.234,56' to be '- R$ 1.234,56' // Object.is equality

Expected: "- R$ 1.234,56"
Received: "−R$ 1.234,56"

 ❯ src/lib/format.test.ts:27:35
     25|     [-3000000000, `- R$${NBSP}30.000.000,00`],
     26|   ])('formata %i centavos como "%s"', (cents, expected) => {
     27|     expect(formatCurrency(cents)).toBe(expected);
       |                                   ^
     28|   });
     29| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/15]⎯

 FAIL  src/lib/format.test.ts > formatCurrency > formata -3000000000 centavos como "- R$ 30.000.000,00"
AssertionError: expected '−R$ 30.000.000,00' to be '- R$ 30.000.000,00' // Object.is equality

Expected: "- R$ 30.000.000,00"
Received: "−R$ 30.000.000,00"

 ❯ src/lib/format.test.ts:27:35
     25|     [-3000000000, `- R$${NBSP}30.000.000,00`],
     26|   ])('formata %i centavos como "%s"', (cents, expected) => {
     27|     expect(formatCurrency(cents)).toBe(expected);
       |                                   ^
     28|   });
     29| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/15]⎯

 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo 100 centavos com sinal como "+ R$ 1,00"
AssertionError: expected '+R$ 1,00' to be '+ R$ 1,00' // Object.is equality

Expected: "+ R$ 1,00"
Received: "+R$ 1,00"

 ❯ src/lib/format.test.ts:41:41
     39|     [-0, `R$${NBSP}0,00`],
     40|   ])('formata saldo %i centavos com sinal como "%s"', (cents, expected…
     41|     expect(formatSignedCurrency(cents)).toBe(expected);
       |                                         ^
     42|   });
     43| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/15]⎯

 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo 123456 centavos com sinal como "+ R$ 1.234,56"
AssertionError: expected '+R$ 1.234,56' to be '+ R$ 1.234,56' // Object.is equality

Expected: "+ R$ 1.234,56"
Received: "+R$ 1.234,56"

 ❯ src/lib/format.test.ts:41:41
     39|     [-0, `R$${NBSP}0,00`],
     40|   ])('formata saldo %i centavos com sinal como "%s"', (cents, expected…
     41|     expect(formatSignedCurrency(cents)).toBe(expected);
       |                                         ^
     42|   });
     43| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/15]⎯

 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo 2000000000 centavos com sinal como "+ R$ 20.000.000,00"
AssertionError: expected '+R$ 20.000.000,00' to be '+ R$ 20.000.000,00' // Object.is equality

Expected: "+ R$ 20.000.000,00"
Received: "+R$ 20.000.000,00"

 ❯ src/lib/format.test.ts:41:41
     39|     [-0, `R$${NBSP}0,00`],
     40|   ])('formata saldo %i centavos com sinal como "%s"', (cents, expected…
     41|     expect(formatSignedCurrency(cents)).toBe(expected);
       |                                         ^
     42|   });
     43| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/15]⎯

 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo -100 centavos com sinal como "- R$ 1,00"
AssertionError: expected '−R$ 1,00' to be '- R$ 1,00' // Object.is equality

Expected: "- R$ 1,00"
Received: "−R$ 1,00"

 ❯ src/lib/format.test.ts:41:41
     39|     [-0, `R$${NBSP}0,00`],
     40|   ])('formata saldo %i centavos com sinal como "%s"', (cents, expected…
     41|     expect(formatSignedCurrency(cents)).toBe(expected);
       |                                         ^
     42|   });
     43| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/15]⎯

 FAIL  src/lib/format.test.ts > formatSignedCurrency > formata saldo -3000000000 centavos com sinal como "- R$ 30.000.000,00"
AssertionError: expected '−R$ 30.000.000,00' to be '- R$ 30.000.000,00' // Object.is equality

Expected: "- R$ 30.000.000,00"
Received: "−R$ 30.000.000,00"

 ❯ src/lib/format.test.ts:41:41
     39|     [-0, `R$${NBSP}0,00`],
     40|   ])('formata saldo %i centavos com sinal como "%s"', (cents, expected…
     41|     expect(formatSignedCurrency(cents)).toBe(expected);
       |                                         ^
     42|   });
     43| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/15]⎯

 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 1 centavos do tipo INCOME como "+ R$ 0,01"
AssertionError: expected '+R$ 0,01' to be '+ R$ 0,01' // Object.is equality

Expected: "+ R$ 0,01"
Received: "+R$ 0,01"

 ❯ src/lib/format.test.ts:55:50
     53|     [123456, 'EXPENSE', `- R$${NBSP}1.234,56`],
     54|   ])('formata %i centavos do tipo %s como "%s"', (cents, type, expecte…
     55|     expect(formatTransactionAmount(cents, type)).toBe(expected);
       |                                                  ^
     56|   });
     57| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/15]⎯

 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 34025 centavos do tipo INCOME como "+ R$ 340,25"
AssertionError: expected '+R$ 340,25' to be '+ R$ 340,25' // Object.is equality

Expected: "+ R$ 340,25"
Received: "+R$ 340,25"

 ❯ src/lib/format.test.ts:55:50
     53|     [123456, 'EXPENSE', `- R$${NBSP}1.234,56`],
     54|   ])('formata %i centavos do tipo %s como "%s"', (cents, type, expecte…
     55|     expect(formatTransactionAmount(cents, type)).toBe(expected);
       |                                                  ^
     56|   });
     57| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/15]⎯

 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 123456 centavos do tipo INCOME como "+ R$ 1.234,56"
AssertionError: expected '+R$ 1.234,56' to be '+ R$ 1.234,56' // Object.is equality

Expected: "+ R$ 1.234,56"
Received: "+R$ 1.234,56"

 ❯ src/lib/format.test.ts:55:50
     53|     [123456, 'EXPENSE', `- R$${NBSP}1.234,56`],
     54|   ])('formata %i centavos do tipo %s como "%s"', (cents, type, expecte…
     55|     expect(formatTransactionAmount(cents, type)).toBe(expected);
       |                                                  ^
     56|   });
     57| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/15]⎯

 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 2000000000 centavos do tipo INCOME como "+ R$ 20.000.000,00"
AssertionError: expected '+R$ 20.000.000,00' to be '+ R$ 20.000.000,00' // Object.is equality

Expected: "+ R$ 20.000.000,00"
Received: "+R$ 20.000.000,00"

 ❯ src/lib/format.test.ts:55:50
     53|     [123456, 'EXPENSE', `- R$${NBSP}1.234,56`],
     54|   ])('formata %i centavos do tipo %s como "%s"', (cents, type, expecte…
     55|     expect(formatTransactionAmount(cents, type)).toBe(expected);
       |                                                  ^
     56|   });
     57| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/15]⎯

 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 500 centavos do tipo EXPENSE como "- R$ 5,00"
AssertionError: expected '−R$ 5,00' to be '- R$ 5,00' // Object.is equality

Expected: "- R$ 5,00"
Received: "−R$ 5,00"

 ❯ src/lib/format.test.ts:55:50
     53|     [123456, 'EXPENSE', `- R$${NBSP}1.234,56`],
     54|   ])('formata %i centavos do tipo %s como "%s"', (cents, type, expecte…
     55|     expect(formatTransactionAmount(cents, type)).toBe(expected);
       |                                                  ^
     56|   });
     57| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/15]⎯

 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 8950 centavos do tipo EXPENSE como "- R$ 89,50"
AssertionError: expected '−R$ 89,50' to be '- R$ 89,50' // Object.is equality

Expected: "- R$ 89,50"
Received: "−R$ 89,50"

 ❯ src/lib/format.test.ts:55:50
     53|     [123456, 'EXPENSE', `- R$${NBSP}1.234,56`],
     54|   ])('formata %i centavos do tipo %s como "%s"', (cents, type, expecte…
     55|     expect(formatTransactionAmount(cents, type)).toBe(expected);
       |                                                  ^
     56|   });
     57| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/15]⎯

 FAIL  src/lib/format.test.ts > formatTransactionAmount > formata 123456 centavos do tipo EXPENSE como "- R$ 1.234,56"
AssertionError: expected '−R$ 1.234,56' to be '- R$ 1.234,56' // Object.is equality

Expected: "- R$ 1.234,56"
Received: "−R$ 1.234,56"

 ❯ src/lib/format.test.ts:55:50
     53|     [123456, 'EXPENSE', `- R$${NBSP}1.234,56`],
     54|   ])('formata %i centavos do tipo %s como "%s"', (cents, type, expecte…
     55|     expect(formatTransactionAmount(cents, type)).toBe(expected);
       |                                                  ^
     56|   });
     57| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/15]⎯


 Test Files  1 failed (1)
      Tests  15 failed | 28 passed (43)
   Start at  11:17:31
   Duration  879ms (environment 88%, transform 5%, import 3%, tests 3%, setup 1%, worker 1%)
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


 Test Files 0 passed (19)
      Tests 0 passed (0)
   Start at 12:05:00
   Duration 907ms

 ❯ src/store/auth.test.ts [queued]

 Test Files 0 passed (19)
      Tests 0 passed (0)
   Start at 12:05:00
   Duration 1.32s

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/lib/auth-validation.test.ts [queued]
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/format.test.ts 1/43
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts [queued]
 ❯ src/lib/transaction-validation.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts [queued]

 Test Files 0 passed (19)
      Tests 1 passed (43)
   Start at 12:05:00
   Duration 1.42s
 ✓ src/lib/format.test.ts (43 tests) 17ms
 ✓ src/lib/auth-validation.test.ts (21 tests) 20ms
 ✓ src/lib/transaction-filters.test.ts (21 tests) 24ms
 ✓ src/store/auth.test.ts (13 tests) 25ms

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 1/20
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 4 passed (19)
      Tests 99 passed (118)
   Start at 12:05:00
   Duration 1.52s
 ✓ src/lib/transaction-validation.test.ts (20 tests) 27ms

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 0/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 5 passed (19)
      Tests 118 passed (145)
   Start at 12:05:00
   Duration 1.62s
 ✓ src/lib/category-validation.test.ts (27 tests) 26ms
 ✓ src/lib/session.test.ts (6 tests) 19ms

 ❯ src/components/nav-link.test.tsx 1/2
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 7 passed (19)
      Tests 152 passed (153)
   Start at 12:05:00
   Duration 1.82s
 ✓ src/components/nav-link.test.tsx (2 tests) 167ms

 ❯ src/components/query-error-state.test.tsx 0/3
 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 8 passed (19)
      Tests 153 passed (156)
   Start at 12:05:00
   Duration 2.02s

 ❯ src/components/query-error-state.test.tsx 1/3
 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 8 passed (19)
      Tests 154 passed (156)
   Start at 12:05:00
   Duration 2.22s
 ✓ src/components/query-error-state.test.tsx (3 tests) 187ms

 ❯ src/lib/dates.test.ts [queued]
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 9 passed (19)
      Tests 156 passed (156)
   Start at 12:05:00
   Duration 2.62s
 ✓ src/lib/pagination.test.ts (11 tests) 11ms
 ✓ src/lib/dates.test.ts (15 tests) 11ms
 ✓ src/lib/amount-input.test.ts (19 tests) 10ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session-sync.test.ts 0/4
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 12 passed (19)
      Tests 201 passed (205)
   Start at 12:05:00
   Duration 2.82s
 ✓ src/lib/session-sync.test.ts (4 tests) 10ms
 ✓ src/pages/app/profile/profile-helpers.test.ts (6 tests) 6ms
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 5ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 15 passed (19)
      Tests 214 passed (221)
   Start at 12:05:00
   Duration 2.92s

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/pages/app/dashboard/dashboard-helpers.test.ts 0/3
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 15 passed (19)
      Tests 214 passed (237)
   Start at 12:05:00
   Duration 3.12s
 ✓ src/pages/app/dashboard/dashboard-helpers.test.ts (3 tests) 4ms

 ❯ src/lib/apollo.test.ts 0/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx 0/13

 Test Files 16 passed (19)
      Tests 217 passed (239)
   Start at 12:05:00
   Duration 3.22s
 ✓ src/lib/apollo.test.ts (2 tests) 7ms

 ❯ src/pages/app/profile/profile.test.tsx 3/7
 ❯ src/routes.test.tsx 6/13

 Test Files 17 passed (19)
      Tests 228 passed (239)
   Start at 12:05:00
   Duration 3.32s
 ✓ src/pages/app/profile/profile.test.tsx (7 tests) 409ms

 ❯ src/routes.test.tsx 10/13

 Test Files 18 passed (19)
      Tests 236 passed (239)
   Start at 12:05:00
   Duration 3.42s
 ✓ src/routes.test.tsx (13 tests) 484ms

 Test Files  19 passed (19)
      Tests  239 passed (239)
   Start at  12:05:00
   Duration  3.49s (environment 71%, import 21%, tests 5%, transform 2%, setup 1%)

Environment  jsdom was created 19 times · 20.24s total, 71% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```

#### Frontend — `build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3150 modules transformed.
dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-fDQ-MLgN.css                              60.85 kB │ gzip:  11.30 kB
dist/assets/index-B6SaNY17.js                              939.08 kB │ gzip: 284.03 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 831ms
```

### Ajuste do Bloco 2

| Item | Commit | Conferido no navegador |
|---|---|---|
| 1. Largura dos modais (448 px) em TDD (`utils.test.ts` → `utils.ts` + `data-[size=default]:sm:max-w-auth` nos modais de exclusão) | `ed05032` (`test`), `4d9454a` (`fix`) | Sim (`1280x800`): `CategoryDialog` `448 px`, `DeleteCategoryDialog` `448 px`, `TransactionDialog` `448 px`, `DeleteTransactionDialog` `448 px` (com `shadow-overlay`); cartão de Entrar `448 px`, cabeçalho `1280`/`1184 px` e `<main>` `1280`/`1184 px` inalterados |
| 2. Ícones dos cartões de resumo de Categorias (`size-6`, `gray-700`, `purple-base`), skeleton e `docs/DESIGN.md` | `6ef2e9a` (`fix`) | Sim (`1280x800`): vazio (`lucide-tag` `24x24` `rgb(55, 65, 81)`, `lucide-arrow-up-down` `24x24` `rgb(147, 51, 234)`, sem categoria `lucide-tag` `24x24` `rgb(55, 65, 81)`); populado com Alimentação/Talheres/Laranja (`lucide-utensils` `24x24` `rgb(234, 88, 12)`) |
| 3. Testes de caracterização dos 4 modais + prova de mutação | `0cbe300` (`test`) | Não se aplica (somente testes; prova de mutação vermelha registrada abaixo) |
| 4. Formatação Prettier do projeto nos arquivos do Bloco 2 | `7655ac7` (`style`) | Não se aplica (`prettier --check .` verde nos 20 arquivos corrigidos: 2 em `4d9454a` e 18 em `7655ac7`) |
| 5. `docs/PRD.md` linha 71 (saldo de categorias em cinza escuro) | `1e5fa7f` (`docs`) | Não se aplica (documentação) |

Notas do ajuste:
- **Item 1 (TDD):** no commit vermelho (`ed05032`), 4 testes falharam e 1 caso de controle (`cn('text-sm', 'text-gray-500')`) já passou porque tamanho de fonte e cor não conflitam no `tailwind-merge`. No commit verde (`4d9454a`), `AlertDialogContent` usa `data-[size=default]:sm:max-w-sm`; além do `extendTailwindMerge`, foi necessário usar `data-[size=default]:sm:max-w-auth` nos dois modais de exclusão para vencer a especificidade. Na etapa Refatorar, `utils.ts` foi conferido contra o checklist de estilo (14 linhas, puro e mínimo), sem necessidade de alteração adicional.
- **Item 3 (prova de mutação):** para provar que os 4 testes mordem, foram removidas temporariamente as proteções de fechamento (`preventCloseWhileSaving` + `!isSaving` no `handleOpenChange` nos modais de formulário, que possuem proteção dupla; `!isDeleting` no `handleOpenChange` nos modais de exclusão). Todos os 4 arquivos falharam (`4 failed | 4 passed`). As alterações temporárias nos 4 arquivos de produção foram desfeitas com `git checkout -- ...` e o `git status` confirmou que nenhum arquivo de produção foi modificado.

#### TDD Vermelho — Item 1 (`npm --prefix frontend run test -- src/lib/utils.test.ts`, commit `ed05032`)
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run src/lib/utils.test.ts

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/lib/utils.test.ts [queued]

 Test Files 0 passed (1)
      Tests 0 passed (0)
   Start at 16:30:21
   Duration 703ms
 ❯ src/lib/utils.test.ts (5 tests | 4 failed) 17ms
   ❯ cn (5)
     × resolve conflito entre "sm:max-w-sm" e "sm:max-w-auth" mantendo "sm:max-w-auth" 13ms
     × resolve conflito entre "max-w-sm" e "max-w-content" mantendo "max-w-content" 1ms
     × resolve conflito entre "shadow-lg" e "shadow-overlay" mantendo "shadow-overlay" 1ms
     × resolve conflito entre "data-[size=default]:sm:max-w-sm" e "data-[size=default]:sm:max-w-auth" mantendo "data-[size=default]:sm:max-w-auth" 1ms
     ✓ mantém classes que não conflitam (controle) 0ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/utils.test.ts > cn > resolve conflito entre "sm:max-w-sm" e "sm:max-w-auth" mantendo "sm:max-w-auth"
AssertionError: expected 'sm:max-w-sm sm:max-w-auth' to be 'sm:max-w-auth' // Object.is equality

Expected: "sm:max-w-auth"
Received: "sm:max-w-sm sm:max-w-auth"

 ❯ src/lib/utils.test.ts:16:42
     14|     ],
     15|   ])('resolve conflito entre "%s" e "%s" mantendo "%s"', (baseClass, o…
     16|     expect(cn(baseClass, overrideClass)).toBe(expected);
       |                                          ^
     17|   });
     18|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  src/lib/utils.test.ts > cn > resolve conflito entre "max-w-sm" e "max-w-content" mantendo "max-w-content"
AssertionError: expected 'max-w-sm max-w-content' to be 'max-w-content' // Object.is equality

Expected: "max-w-content"
Received: "max-w-sm max-w-content"

 ❯ src/lib/utils.test.ts:16:42
     14|     ],
     15|   ])('resolve conflito entre "%s" e "%s" mantendo "%s"', (baseClass, o…
     16|     expect(cn(baseClass, overrideClass)).toBe(expected);
       |                                          ^
     17|   });
     18|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  src/lib/utils.test.ts > cn > resolve conflito entre "shadow-lg" e "shadow-overlay" mantendo "shadow-overlay"
AssertionError: expected 'shadow-lg shadow-overlay' to be 'shadow-overlay' // Object.is equality

Expected: "shadow-overlay"
Received: "shadow-lg shadow-overlay"

 ❯ src/lib/utils.test.ts:16:42
     14|     ],
     15|   ])('resolve conflito entre "%s" e "%s" mantendo "%s"', (baseClass, o…
     16|     expect(cn(baseClass, overrideClass)).toBe(expected);
       |                                          ^
     17|   });
     18|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  src/lib/utils.test.ts > cn > resolve conflito entre "data-[size=default]:sm:max-w-sm" e "data-[size=default]:sm:max-w-auth" mantendo "data-[size=default]:sm:max-w-auth"
AssertionError: expected 'data-[size=default]:sm:max-w-sm data-…' to be 'data-[size=default]:sm:max-w-auth' // Object.is equality

Expected: "data-[size=default]:sm:max-w-auth"
Received: "data-[size=default]:sm:max-w-sm data-[size=default]:sm:max-w-auth"

 ❯ src/lib/utils.test.ts:16:42
     14|     ],
     15|   ])('resolve conflito entre "%s" e "%s" mantendo "%s"', (baseClass, o…
     16|     expect(cn(baseClass, overrideClass)).toBe(expected);
       |                                          ^
     17|   });
     18|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  1 failed (1)
      Tests  4 failed | 1 passed (5)
   Start at  16:30:21
   Duration  835ms (environment 90%, transform 5%, tests 2%, import 1%, setup 1%, worker 1%)
```

#### Vermelho provocado — Item 3 (proteções de fechamento removidas temporariamente)
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run src/pages/app/categories/category-dialog.test.tsx src/pages/app/categories/delete-category-dialog.test.tsx src/components/transaction-dialog.test.tsx src/pages/app/transactions/delete-transaction-dialog.test.tsx

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/components/transaction-dialog.test.tsx [queued]

 Test Files 0 passed (4)
      Tests 0 passed (0)
   Start at 16:32:02
   Duration 601ms

 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]

 Test Files 0 passed (4)
      Tests 0 passed (0)
   Start at 16:32:02
   Duration 901ms

 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2

 Test Files 0 passed (4)
      Tests 0 passed (2)
   Start at 16:32:02
   Duration 1.42s

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 0/2
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2

 Test Files 0 passed (4)
      Tests 0 passed (8)
   Start at 16:32:02
   Duration 1.52s
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx (2 tests | 1 failed) 195ms
   ❯ DeleteCategoryDialog (2)
     × não fecha com Esc nem com clique fora enquanto exclui 168ms
     ✓ fecha com Esc sem excluir 25ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 1/2

 Test Files 1 failed | 0 passed (4)
      Tests 2 failed | 1 passed (8)
   Start at 16:32:02
   Duration 1.62s
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx (2 tests | 1 failed) 190ms
   ❯ DeleteTransactionDialog (2)
     × não fecha com Esc nem com clique fora enquanto exclui 164ms
     ✓ fecha com Esc sem excluir 25ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/category-dialog.test.tsx 1/2

 Test Files 2 failed | 0 passed (4)
      Tests 3 failed | 2 passed (8)
   Start at 16:32:02
   Duration 1.82s
 ❯ src/pages/app/categories/category-dialog.test.tsx (2 tests | 1 failed) 317ms
   ❯ CategoryDialog (2)
     × não fecha com Esc nem com clique fora enquanto salva 234ms
     ✓ fecha com Esc sem salvar e reabre com os campos limpos 82ms
 ❯ src/components/transaction-dialog.test.tsx (2 tests | 1 failed) 336ms
   ❯ TransactionDialog (2)
     × não fecha com Esc nem com clique fora enquanto salva 236ms
     ✓ fecha com Esc sem salvar e reabre com os campos limpos 98ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/components/transaction-dialog.test.tsx > TransactionDialog > não fecha com Esc nem com clique fora enquanto salva
AssertionError: expected "vi.fn()" to not be called at all, but actually been called 1 times

Received:

  1st vi.fn() call:

    Array []


Number of calls: 1

 ❯ src/components/transaction-dialog.test.tsx:97:25
     95|     fireEvent.click(overlay);
     96|
     97|     expect(onClose).not.toHaveBeenCalled();
       |                         ^
     98|     expect(screen.getByRole('dialog')).toBeTruthy();
     99|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  src/pages/app/categories/category-dialog.test.tsx > CategoryDialog > não fecha com Esc nem com clique fora enquanto salva
AssertionError: expected "vi.fn()" to not be called at all, but actually been called 1 times

Received:

  1st vi.fn() call:

    Array []


Number of calls: 1

 ❯ src/pages/app/categories/category-dialog.test.tsx:66:25
     64|     fireEvent.click(overlay);
     65|
     66|     expect(onClose).not.toHaveBeenCalled();
       |                         ^
     67|     expect(screen.getByRole('dialog')).toBeTruthy();
     68|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯

 FAIL  src/pages/app/categories/delete-category-dialog.test.tsx > DeleteCategoryDialog > não fecha com Esc nem com clique fora enquanto exclui
AssertionError: expected "vi.fn()" to not be called at all, but actually been called 1 times

Received:

  1st vi.fn() call:

    Array []


Number of calls: 1

 ❯ src/pages/app/categories/delete-category-dialog.test.tsx:71:25
     69|     fireEvent.click(overlay);
     70|
     71|     expect(onClose).not.toHaveBeenCalled();
       |                         ^
     72|     expect(screen.getByRole('alertdialog')).toBeTruthy();
     73|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/4]⎯

 FAIL  src/pages/app/transactions/delete-transaction-dialog.test.tsx > DeleteTransactionDialog > não fecha com Esc nem com clique fora enquanto exclui
AssertionError: expected "vi.fn()" to not be called at all, but actually been called 1 times

Received:

  1st vi.fn() call:

    Array []


Number of calls: 1

 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx:87:25
     85|     fireEvent.click(overlay);
     86|
     87|     expect(onClose).not.toHaveBeenCalled();
       |                         ^
     88|     expect(onDeleted).not.toHaveBeenCalled();
     89|     expect(screen.getByRole('alertdialog')).toBeTruthy();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  4 failed (4)
      Tests  4 failed | 4 passed (8)
   Start at  16:32:02
   Duration  1.90s (import 44%, environment 32%, tests 16%, transform 7%)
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


 Test Files 0 passed (24)
      Tests 0 passed (0)
   Start at 16:55:46
   Duration 908ms

 ❯ src/lib/session.test.ts [queued]

 Test Files 0 passed (24)
      Tests 0 passed (0)
   Start at 16:55:46
   Duration 1.11s

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts 0/21
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 0 passed (24)
      Tests 0 passed (21)
   Start at 16:55:46
   Duration 1.33s
 ✓ src/lib/transaction-filters.test.ts (21 tests) 27ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 1 passed (24)
      Tests 21 passed (23)
   Start at 16:55:46
   Duration 1.53s
 ✓ src/lib/category-validation.test.ts (27 tests) 21ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/session.test.ts 1/6
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 2 passed (24)
      Tests 49 passed (56)
   Start at 16:55:46
   Duration 1.63s
 ✓ src/lib/session.test.ts (6 tests) 26ms
 ✓ src/components/nav-link.test.tsx (2 tests) 161ms

 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 0/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 4 passed (24)
      Tests 56 passed (59)
   Start at 16:55:46
   Duration 1.83s

 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 1/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 4 passed (24)
      Tests 57 passed (59)
   Start at 16:55:46
   Duration 2.03s
 ✓ src/components/query-error-state.test.tsx (3 tests) 201ms

 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 3/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (24)
      Tests 59 passed (61)
   Start at 16:55:46
   Duration 2.33s


 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 3/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (24)
      Tests 59 passed (65)
   Start at 16:55:46
   Duration 2.53s



 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 3/3
 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/transaction-validation.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (24)
      Tests 59 passed (67)
   Start at 16:55:46
   Duration 2.63s
 ✓ src/pages/app/categories/delete-category-dialog.test.tsx (2 tests) 287ms
 ✓ src/pages/app/transactions/delete-transaction-dialog.test.tsx (2 tests) 288ms


 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/format.test.ts [queued]
 ❯ src/lib/transaction-validation.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 2/2
 ❯ src/routes.test.tsx [queued]

 Test Files 7 passed (24)
      Tests 63 passed (67)
   Start at 16:55:46
   Duration 2.73s
 ✓ src/lib/transaction-validation.test.ts (20 tests) 25ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/format.test.ts [queued]
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts [queued]

 Test Files 8 passed (24)
      Tests 83 passed (87)
   Start at 16:55:46
   Duration 2.83s
 ✓ src/lib/format.test.ts (43 tests) 16ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/auth-validation.test.ts [queued]
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts [queued]

 Test Files 9 passed (24)
      Tests 126 passed (130)
   Start at 16:55:46
   Duration 2.93s

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/auth-validation.test.ts [queued]
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx 1/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 0/13

 Test Files 9 passed (24)
      Tests 127 passed (143)
   Start at 16:55:46
   Duration 3.03s
 ✓ src/store/auth.test.ts (13 tests) 22ms
 ✓ src/pages/app/categories/category-dialog.test.tsx (2 tests) 580ms
   ✓ CategoryDialog (2)
     ✓ não fecha com Esc nem com clique fora enquanto salva 395ms
 ✓ src/lib/auth-validation.test.ts (21 tests) 21ms

 ❯ src/components/transaction-dialog.test.tsx 1/2
 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 12 passed (24)
      Tests 163 passed (164)
   Start at 16:55:46
   Duration 3.13s
 ✓ src/components/transaction-dialog.test.tsx (2 tests) 558ms
   ✓ TransactionDialog (2)
     ✓ não fecha com Esc nem com clique fora enquanto salva 367ms

 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/dates.test.ts [queued]
 ❯ src/lib/format.test.ts 43/43
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 13 passed (24)
      Tests 164 passed (164)
   Start at 16:55:46
   Duration 3.23s
 ✓ src/lib/dates.test.ts (15 tests) 15ms

 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/format.test.ts 43/43
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 14 passed (24)
      Tests 179 passed (186)
   Start at 16:55:46
   Duration 3.54s

 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/pagination.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx 0/13
 ❯ src/store/auth.test.ts 13/13

 Test Files 14 passed (24)
      Tests 179 passed (199)
   Start at 16:55:46
   Duration 3.74s
 ✓ src/lib/pagination.test.ts (11 tests) 11ms
 ✓ src/lib/amount-input.test.ts (19 tests) 9ms

 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx 1/13

 Test Files 16 passed (24)
      Tests 210 passed (229)
   Start at 16:55:46
   Duration 3.84s
 ✓ src/lib/utils.test.ts (5 tests) 16ms

 ❯ src/lib/session-sync.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx 2/7
 ❯ src/routes.test.tsx 4/13

 Test Files 17 passed (24)
      Tests 220 passed (234)
   Start at 16:55:46
   Duration 3.94s
 ✓ src/lib/session-sync.test.ts (4 tests) 10ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/pages/app/categories/delete-category-message.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx 2/7
 ❯ src/routes.test.tsx 6/13

 Test Files 18 passed (24)
      Tests 226 passed (238)
   Start at 16:55:46
   Duration 4.04s
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 4ms
 ✓ src/pages/app/profile/profile-helpers.test.ts (6 tests) 5ms
 ✓ src/pages/app/profile/profile.test.tsx (7 tests) 577ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/pages/app/dashboard/dashboard-helpers.test.ts [queued]
 ❯ src/routes.test.tsx 7/13

 Test Files 21 passed (24)
      Tests 241 passed (247)
   Start at 16:55:46
   Duration 4.14s
 ✓ src/routes.test.tsx (13 tests) 657ms
 ✓ src/pages/app/dashboard/dashboard-helpers.test.ts (3 tests) 5ms

 ❯ src/lib/apollo.test.ts 0/2

 Test Files 23 passed (24)
      Tests 250 passed (252)
   Start at 16:55:46
   Duration 4.44s
 ✓ src/lib/apollo.test.ts (2 tests) 6ms

 Test Files  24 passed (24)
      Tests  252 passed (252)
   Start at  16:55:46
   Duration  4.54s (environment 55%, import 27%, tests 9%, transform 8%, setup 1%)

Environment  jsdom was created 24 times · 21.90s total, 55% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```

#### Frontend — `build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
transforming (1055) node_modules/lucide-react/dist/esm/icons/check-line.mjs
transforming (2522) node_modules/lucide-react/dist/esm/icons/equal-not.mjs
transforming (3149) src/assets/Logo.svg
✓ 3150 modules transformed.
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
dist/assets/index-DRFpmb3r.css                              61.50 kB │ gzip:  11.38 kB
dist/assets/index-CIlrCtMq.js                              940.21 kB │ gzip: 284.27 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 758ms
```

#### Frontend — `prettier --check .`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.env.example.prettierignore.prettierrccomponents.jsoneslint.config.mjsindex.htmlpackage-lock.jsonpackage.jsonsrc/app.tsxsrc/assets/Logo.svgsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/category-icon.tsxsrc/components/category-tag.tsxsrc/components/form-field.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/or-divider.tsxsrc/components/password-field.tsxsrc/components/query-error-state.test.tsxsrc/components/query-error-state.tsxsrc/components/transaction-dialog.test.tsxsrc/components/transaction-dialog.tsxsrc/components/transaction-type-badge.tsxsrc/components/transaction-type-toggle.tsxsrc/components/ui/alert-dialog.tsxsrc/components/ui/alert.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/checkbox.tsxsrc/components/ui/dialog.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/select.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/components/uncategorized-tag.tsxsrc/graphql/categories.tssrc/graphql/create-category.tssrc/graphql/create-transaction.tssrc/graphql/dashboard.tssrc/graphql/delete-category.tssrc/graphql/delete-transaction.tssrc/graphql/login.tssrc/graphql/me.tssrc/graphql/register.tssrc/graphql/transactions.tssrc/graphql/types.tssrc/graphql/update-category.tssrc/graphql/update-profile.tssrc/graphql/update-transaction.tssrc/index.csssrc/lib/amount-input.test.tssrc/lib/amount-input.tssrc/lib/apollo.test.tssrc/lib/apollo.tssrc/lib/auth-validation.test.tssrc/lib/auth-validation.tssrc/lib/category-validation.test.tssrc/lib/category-validation.tssrc/lib/constants.tssrc/lib/dates.test.tssrc/lib/dates.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/graphql-errors.tssrc/lib/pagination.test.tssrc/lib/pagination.tssrc/lib/session-sync.test.tssrc/lib/session-sync.tssrc/lib/session.test.tssrc/lib/session.tssrc/lib/text-validation.tssrc/lib/transaction-filters.test.tssrc/lib/transaction-filters.tssrc/lib/transaction-validation.test.tssrc/lib/transaction-validation.tssrc/lib/use-sign-out.tssrc/lib/utils.test.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/404.tsxsrc/pages/app/categories/categories-empty-state.tsxsrc/pages/app/categories/categories-skeleton.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/categories/category-appearance-pickers.tsxsrc/pages/app/categories/category-card.tsxsrc/pages/app/categories/category-dialog.test.tsxsrc/pages/app/categories/category-dialog.tsxsrc/pages/app/categories/category-summary-cards.tsxsrc/pages/app/categories/delete-category-dialog.test.tsxsrc/pages/app/categories/delete-category-dialog.tsxsrc/pages/app/categories/delete-category-message.test.tssrc/pages/app/categories/delete-category-message.tssrc/pages/app/dashboard/dashboard-categories-summary.tsxsrc/pages/app/dashboard/dashboard-helpers.test.tssrc/pages/app/dashboard/dashboard-helpers.tssrc/pages/app/dashboard/dashboard-recent-transactions.tsxsrc/pages/app/dashboard/dashboard-section-header.tsxsrc/pages/app/dashboard/dashboard-skeleton.tsxsrc/pages/app/dashboard/dashboard-summary-cards.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile-header.tsxsrc/pages/app/profile/profile-helpers.test.tssrc/pages/app/profile/profile-helpers.tssrc/pages/app/profile/profile.test.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/delete-transaction-dialog.test.tsxsrc/pages/app/transactions/delete-transaction-dialog.tsxsrc/pages/app/transactions/transaction-filters-bar.tsxsrc/pages/app/transactions/transactions-empty-state.tsxsrc/pages/app/transactions/transactions-pagination.tsxsrc/pages/app/transactions/transactions-skeleton.tsxsrc/pages/app/transactions/transactions-table.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.test.tssrc/store/auth.tssrc/test-setup.tstsconfig.app.jsontsconfig.app.tsbuildinfotsconfig.jsontsconfig.node.jsontsconfig.node.tsbuildinfovite.config.tsvitest.config.tsAll matched files use Prettier code style!
```


## Bloco 3 — README, checklist e fechamento

### Resumo do que foi feito
- **Ajuste pequeno (`refactor(front)`, commit `3a43535`)**: removido `iconClassName="text-gray-700"` redundante do cartão "Total de categorias" em `frontend/src/pages/app/categories/category-summary-cards.tsx` (igual ao padrão de `SummaryStatCard`); formatado apenas esse arquivo com `npx prettier --write` de dentro de `frontend/` e validado com `npx prettier --check .`, `typecheck` e `test`.
- **`README.md` e `docs/fases/README.md` (commit `88708cc`)**:
  - `README.md` substituído com as 11 seções (+ `1b`) na ordem exigida pelo brief, versões reais de `.nvmrc`, `backend/package.json` e `frontend/package.json`, tabela `Requisitos → código` conferida contra os arquivos e testes reais (26 linhas, 81 caminhos de arquivo verificados e 0 nomes de teste ausentes), exemplos GraphQL copiáveis conforme `backend/schema.graphql`, mapa Figma → Tailwind conforme `docs/DESIGN.md`/`frontend/src/index.css`, glossário e tabela das 15 decisões além do Figma.
  - `docs/fases/README.md` criado com a nota de que os documentos de histórico não substituem o código atual.
- **Registros obrigatórios**:
  - `docs/DECISOES_TECNICAS.md`: registrado "Banco sem CHECK (18/12, aceito pelo usuário)..." e conferência das migrations.
  - `docs/ERROS.md`: registrada linha `[processo]` F10 (Bloco 2) sobre abas abertas do editor gravando versão sem proteção em `category-dialog.tsx` e `transaction-dialog.tsx` após vermelho provocado e `git checkout` (com prevenção).
  - `docs/PLANO.md`: atualizada dívida da busca ASCII para "documentada no `README.md`" e adicionada dívida de `frontend/.prettierrc` sem `tailwindStylesheet`.
  - `docs/STATUS.md`: F9 mantida como concluída (`PR #33`); F10 marcada como `pronta para PR` após conferência no navegador e prova do zero.
- **Nota fora do escopo**: durante a prova do zero, o `navegador-teste` registrou `GET http://localhost:5173/favicon.ico [404]` (não há favicon definido no `index.html`; nenhum erro de aplicação).

### Checklist do desafio (FSD 12.1 — 22 itens + T1–T4)

| ID | Requisito | Onde está | Evidência |
| --- | --- | --- | --- |
| BE1 | Criar conta e fazer login (API) | `backend/src/modules/auth/auth.resolver.ts`, `auth.service.ts` | `backend/tests/integration/auth.test.ts` (14 testes verdes) |
| BE2 | Ver/gerenciar só as próprias transações e categorias (API) | `backend/src/context.ts`, `backend/src/lib/auth-guard.ts`, `backend/src/modules/*/*.service.ts` | `category.test.ts`, `category-overview.test.ts`, `transaction.test.ts`, `transaction-list.test.ts`, `dashboard.test.ts`, `profile.test.ts` (acesso cruzado `NOT_FOUND`) |
| BE3 | Criar transação (API) | `backend/src/modules/transaction/transaction.resolver.ts`, `transaction.service.ts` | `backend/tests/integration/transaction.test.ts` (`createTransaction`) |
| BE4 | Deletar transação (API) | `backend/src/modules/transaction/transaction.resolver.ts`, `transaction.service.ts` | `backend/tests/integration/transaction.test.ts` (`deleteTransaction`) |
| BE5 | Editar transação (API) | `backend/src/modules/transaction/transaction.resolver.ts`, `transaction.service.ts` | `backend/tests/integration/transaction.test.ts` (`updateTransaction`) |
| BE6 | Listar transações (API) | `backend/src/modules/transaction/transaction.resolver.ts`, `transaction.service.ts`, `dashboard.service.ts` | `backend/tests/integration/transaction-list.test.ts` (15 testes verdes) e `dashboard.test.ts` (14 testes verdes) |
| BE7 | Criar categoria (API) | `backend/src/modules/category/category.resolver.ts`, `category.service.ts` | `backend/tests/integration/category.test.ts` (`createCategory`) |
| BE8 | Deletar categoria (API) | `backend/src/modules/category/category.resolver.ts`, `category.service.ts` | `backend/tests/integration/category.test.ts` (`deleteCategory`) |
| BE9 | Editar categoria (API) | `backend/src/modules/category/category.resolver.ts`, `category.service.ts` | `backend/tests/integration/category.test.ts` (`updateCategory`) |
| BE10 | Listar categorias (API) | `backend/src/modules/category/category.resolver.ts`, `category.service.ts`, `dashboard.service.ts` | `backend/tests/integration/category-overview.test.ts` (12 testes verdes) |
| FE1 | Criar conta e fazer login (front) | `frontend/src/pages/auth/sign-in.tsx`, `sign-up.tsx`, `store/auth.ts`, `lib/auth-validation.ts` | `auth.test.ts` (13), `auth-validation.test.ts` (21), `routes.test.tsx` (13) + prova do zero no `navegador-teste` |
| FE2 | Ver/gerenciar só as próprias transações e categorias (front) | `frontend/src/lib/apollo.ts`, `session-sync.ts`, `use-sign-out.ts`, `transaction-filters.ts` | `session-sync.test.ts` (4), `transaction-filters.test.ts` (21), `profile.test.tsx` (7) + conferências com duas contas (F7–F9) |
| FE3 | Criar transação (front) | `frontend/src/components/transaction-dialog.tsx`, `graphql/create-transaction.ts`, `lib/transaction-validation.ts` | `transaction-dialog.test.tsx` (2), `transaction-validation.test.ts` (20), `amount-input.test.ts` (19) |
| FE4 | Deletar transação (front) | `frontend/src/pages/app/transactions/delete-transaction-dialog.tsx`, `graphql/delete-transaction.ts` | `delete-transaction-dialog.test.tsx` (2) |
| FE5 | Editar transação (front) | `frontend/src/components/transaction-dialog.tsx`, `graphql/update-transaction.ts` | `transaction-dialog.test.tsx` (2), `transaction-validation.test.ts` (20) |
| FE6 | Listar transações (front) | `frontend/src/pages/app/transactions/transactions.tsx`, `transactions-table.tsx`, `transaction-filters-bar.tsx`, `transactions-pagination.tsx`, `dashboard-recent-transactions.tsx` | `transaction-filters.test.ts` (21), `pagination.test.ts` (11), `format.test.ts` (43) |
| FE7 | Criar categoria (front) | `frontend/src/pages/app/categories/category-dialog.tsx`, `category-appearance-pickers.tsx`, `graphql/create-category.ts` | `category-dialog.test.tsx` (2), `category-validation.test.ts` (27) |
| FE8 | Deletar categoria (front) | `frontend/src/pages/app/categories/delete-category-dialog.tsx`, `delete-category-message.ts`, `graphql/delete-category.ts` | `delete-category-dialog.test.tsx` (2), `delete-category-message.test.ts` (3) |
| FE9 | Editar categoria (front) | `frontend/src/pages/app/categories/category-dialog.tsx`, `graphql/update-category.ts` | `category-dialog.test.tsx` (2), `category-validation.test.ts` (27) |
| FE10 | Listar categorias (front) | `frontend/src/pages/app/categories/categories.tsx`, `category-summary-cards.tsx`, `category-card.tsx`, `dashboard-categories-summary.tsx` | `dashboard-helpers.test.ts` (3), `query-error-state.test.tsx` (3) + conferência Bloco 2 |
| FE11 | React + GraphQL + Vite, sem framework | `frontend/package.json`, `vite.config.ts`, `src/lib/apollo.ts` | `apollo.test.ts` (2) + `npm --prefix frontend run build` verde |
| FE12 | Seguir o Figma o mais fielmente possível | `frontend/src/index.css`, `lib/utils.ts`, `lib/constants.ts`, `docs/DESIGN.md` | Conferência tela a tela em 1280 px no Bloco 2 (15 itens + 2 ajustes) e `utils.test.ts` (5) |
| T1 | TypeScript, GraphQL, Prisma, SQLite | `backend/tsconfig.json`, `prisma/schema.prisma`, `src/graphql/schema.ts`, `schema.graphql` | `prisma.test.ts` (5), `graphql.test.ts` (8) e `schema:emit` + `git diff --exit-code` |
| T2 | CORS habilitado | `backend/src/app.ts`, `src/env.ts` | `backend/tests/integration/app.test.ts` (`cors`, 7 testes no arquivo) |
| T3 | `.env.example` (`JWT_SECRET`, `DATABASE_URL`; `VITE_BACKEND_URL`) | `backend/.env.example`, `frontend/.env.example` | `backend/tests/unit/env.test.ts` (11) + prova do zero copiando apenas `.env.example` |
| T4 | Repositório público com `backend/` e `frontend/`; extras só em outra branch | `backend/`, `frontend/`, `.github/workflows/ci.yml`, `.gitignore` | `git branch -a` sem `extras`; nenhum `.env` versionado; prova do zero concluída |

### Critérios gerais (FSD 12.2)

- [x] Todos os itens do mapa acima atendidos e demonstráveis (tabela acima e `README.md` seção 1b).
- [x] `npm ci && npm run db:deploy && npm run dev` (back) e `npm ci && npm run dev` (front) funcionam seguindo só o README (prova do zero em `/tmp/financy-clone` abaixo).
- [x] Dois usuários não veem nem alteram dados um do outro (testes de acesso cruzado em todas as operações no backend e isolamento de sessão/filtros no frontend).
- [x] Todo botão de ação desativa durante a ação; formulários mostram erros no campo (tabela de botões no Bloco 1 + testes de formulários e modais).
- [x] Páginas internas redirecionam visitantes; sessão expirada volta à entrada com aviso (`routes.test.tsx` e `apollo.test.ts`).
- [x] Excluir categoria preserva as transações como "Sem categoria"; o saldo não muda (`category.test.ts` e `prisma.test.ts`).
- [x] Valores e datas formatados em pt-BR sem mudança de dia por fuso (`format.test.ts`, `dates.test.ts` e `transaction.test.ts`).
- [x] Telas conferidas contra o Figma no desktop; em tela pequena nada quebra (conferências Bloco 1 e Bloco 2 em 768, 900, 1023, 1024 e 1280 px).
- [x] CI verde na `main`; nenhum segredo versionado; lockfiles versionados (`backend/package-lock.json`, `frontend/package-lock.json`; `git ls-files "*.env"` vazio; PR de `chore/revisao-final` ainda a ser aberto pelo usuário).
- [x] Nada implementado fora deste FSD (FSD 13 respeitado; adições documentadas na seção 11 do `README.md`).

### Prova do zero (`/tmp/financy-clone`)

Portas `4000` e `5173` conferidas livres antes (`ss -tlnp` sem listeners) e depois de encerrar os servidores do clone. A pasta `/tmp/financy-clone` **não foi apagada** (mantida para a revisão).

**Comandos e saídas:**

1. `git clone /home/gabezin/projetos/financy /tmp/financy-clone`
```text
Clonando em '/tmp/financy-clone'...
concluído.
```

2. `git -C /tmp/financy-clone checkout chore/revisao-final`
```text
Já em 'chore/revisao-final'
Seu branch está atualizado com 'origin/chore/revisao-final'.
```

3. `cp /tmp/financy-clone/backend/.env.example /tmp/financy-clone/backend/.env` (exit code 0, sem saída)
4. `cp /tmp/financy-clone/frontend/.env.example /tmp/financy-clone/frontend/.env` (exit code 0, sem saída)

5. `npm --prefix /tmp/financy-clone/backend ci`
```text
npm warn deprecated lodash.get@4.4.2: This package is deprecated. Use the optional chaining (?.) operator instead.
npm notice run financy-backend@0.0.0 postinstall
npm notice run prisma generate
Environment variables loaded from .env
Prisma schema loaded from prisma/schema.prisma

✔ Generated Prisma Client (v6.19.3) to ./node_modules/@prisma/client in 45ms

added 375 packages in 4s

99 packages are looking for funding
  run `npm fund` for details
```

6. `npm --prefix /tmp/financy-clone/frontend ci`
```text
npm warn deprecated eslint@9.39.5: This version is no longer supported. Please see https://eslint.org/version-support for other options.

added 626 packages in 5s

222 packages are looking for funding
  run `npm fund` for details
```

7. `npm --prefix /tmp/financy-clone/backend run db:deploy`
```text
npm notice run financy-backend@0.0.0 db:deploy
npm notice run prisma migrate deploy
Environment variables loaded from .env
Prisma schema loaded from prisma/schema.prisma
Datasource "db": SQLite database "dev.db" at "file:./dev.db"

SQLite database dev.db created at file:./dev.db

1 migration found in prisma/migrations

Applying migration `20261209175216_init`

The following migration(s) have been applied:

migrations/
  └─ 20261209175216_init/
    └─ migration.sql
      
All migrations have been successfully applied.
```

8. `npm --prefix /tmp/financy-clone/backend run dev`
```text
npm notice run financy-backend@0.0.0 dev
npm notice run cross-env NODE_ENV=development tsx watch src/server.ts
{"level":"info","time":"2026-12-19T21:25:49.937Z","event":"server.started","port":4000,"env":"development"}
```

9. `npm --prefix /tmp/financy-clone/frontend run dev`
```text
npm notice run financy-frontend@0.0.0 dev
npm notice run vite

  VITE v8.4.3  ready in 257 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

10. `curl -sS -i http://localhost:4000/health`
```text
HTTP/1.1 200 OK
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Origin-Agent-Cluster: ?1
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-DNS-Prefetch-Control: off
X-Download-Options: noopen
X-Frame-Options: SAMEORIGIN
X-Permitted-Cross-Domain-Policies: none
X-XSS-Protection: 0
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 15
ETag: W/"f-VaSQ4oDUiZblZNAEkkN+sX+q3Sg"
Date: Sat, 19 Dec 2026 21:26:17 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"status":"ok"}
```

11. `navegador-teste` em `http://localhost:5173` (`isolatedContext: "prova-do-zero"`):
```text
## Latest page snapshot
uid=29_0 RootWebArea "Fazer login | Financy" url="http://localhost:5173/"
  uid=29_1 region "Notifications alt+T" live="polite" relevant="additions text"
  uid=29_2 image "Financy" url="http://localhost:5173/src/assets/Logo.svg"
  uid=29_3 heading "Fazer login" level="1"
  uid=29_4 "Entre na sua conta para continuar"
  uid=29_5 form
    uid=29_6 "E-mail"
    uid=29_7 textbox "E-mail"
    uid=29_8 "Senha"
    uid=29_9 textbox "Senha"
    uid=29_10 button "Mostrar senha"
    uid=29_11 checkbox "Lembrar-me"
    uid=29_12 "Lembrar-me"
    uid=29_13 button "Recuperar senha"
    uid=29_14 button "Entrar"
  uid=29_15 "ou"
  uid=29_16 "Ainda não tem uma conta?"
  uid=29_17 link "Criar conta" url="http://localhost:5173/cadastro"
```
Console: apenas `[debug]`/`[info]`/`[log]` do Vite/React/Apollo DevTools e 1 `[error]` referente a `GET http://localhost:5173/favicon.ico [404]`. Servidores encerrados ao final (`ss -tlnp` sem listeners nas portas 4000 e 5173).

### Saída literal das verificações — Bloco 3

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

#### Backend — `schema:emit` + `git diff --exit-code backend/schema.graphql`
```text
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
```
(`git diff --exit-code backend/schema.graphql` saiu com código 0, sem saída.)

#### Backend — `test`
```text
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend


 ❯ tests/integration/transaction.test.ts [queued]

 Test Files 0 passed (27)
      Tests 0 passed (0)
   Start at 17:26:50
   Duration 203ms

 ❯ tests/integration/auth-context.test.ts [queued]
 ❯ tests/integration/category-overview.test.ts [queued]
 ❯ tests/integration/category.test.ts [queued]
 ❯ tests/integration/dashboard.test.ts [queued]
 ❯ tests/integration/graphql.test.ts [queued]
 ❯ tests/integration/prisma.test.ts [queued]
 ❯ tests/integration/profile.test.ts [queued]
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]
 ❯ tests/unit/password.test.ts [queued]

 Test Files 0 passed (27)
      Tests 0 passed (0)
   Start at 17:26:50
   Duration 309ms

 ❯ tests/integration/auth-context.test.ts [queued]
 ❯ tests/integration/auth.test.ts [queued]
 ❯ tests/integration/category-overview.test.ts [queued]
 ❯ tests/integration/category.test.ts [queued]
 ❯ tests/integration/dashboard.test.ts [queued]
 ❯ tests/integration/graphql.test.ts [queued]
 ❯ tests/integration/prisma.test.ts [queued]
 ❯ tests/integration/profile.test.ts [queued]
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]
 ❯ tests/unit/password.test.ts 0/4

 Test Files 0 passed (27)
      Tests 0 passed (4)
   Start at 17:26:50
   Duration 548ms

 ❯ tests/integration/auth-context.test.ts [queued]
 ❯ tests/integration/auth.test.ts [queued]
 ❯ tests/integration/category-overview.test.ts [queued]
 ❯ tests/integration/category.test.ts [queued]
 ❯ tests/integration/dashboard.test.ts [queued]
 ❯ tests/integration/graphql.test.ts [queued]
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts [queued]
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]
 ❯ tests/unit/password.test.ts 1/4

 Test Files 0 passed (27)
      Tests 1 passed (9)
   Start at 17:26:50
   Duration 749ms

 ❯ tests/integration/auth-context.test.ts [queued]
 ❯ tests/integration/auth.test.ts [queued]
 ❯ tests/integration/category-overview.test.ts [queued]
 ❯ tests/integration/category.test.ts [queued]
 ❯ tests/integration/dashboard.test.ts [queued]
 ❯ tests/integration/graphql.test.ts [queued]
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts [queued]
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]
 ❯ tests/unit/password.test.ts 2/4

 Test Files 0 passed (27)
      Tests 2 passed (9)
   Start at 17:26:50
   Duration 953ms

 ❯ tests/integration/auth-context.test.ts [queued]
 ❯ tests/integration/auth.test.ts [queued]
 ❯ tests/integration/category-overview.test.ts [queued]
 ❯ tests/integration/category.test.ts [queued]
 ❯ tests/integration/dashboard.test.ts [queued]
 ❯ tests/integration/graphql.test.ts [queued]
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts [queued]
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]
 ❯ tests/unit/password.test.ts 3/4

 Test Files 0 passed (27)
      Tests 3 passed (9)
   Start at 17:26:50
   Duration 1.15s
 ✓ tests/unit/password.test.ts (4 tests) 720ms

 ❯ tests/integration/app.test.ts [queued]
 ❯ tests/integration/auth-context.test.ts [queued]
 ❯ tests/integration/auth.test.ts [queued]
 ❯ tests/integration/category-overview.test.ts [queued]
 ❯ tests/integration/category.test.ts [queued]
 ❯ tests/integration/dashboard.test.ts [queued]
 ❯ tests/integration/graphql.test.ts [queued]
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts [queued]
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]

 Test Files 1 passed (27)
      Tests 4 passed (9)
   Start at 17:26:50
   Duration 1.46s

 ❯ tests/integration/app.test.ts [queued]
 ❯ tests/integration/auth-context.test.ts [queued]
 ❯ tests/integration/auth.test.ts [queued]
 ❯ tests/integration/category-overview.test.ts [queued]
 ❯ tests/integration/category.test.ts [queued]
 ❯ tests/integration/dashboard.test.ts [queued]
 ❯ tests/integration/graphql.test.ts [queued]
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts [queued]
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]

 Test Files 1 passed (27)
      Tests 4 passed (9)
   Start at 17:26:50
   Duration 1.96s

 ❯ tests/integration/app.test.ts [queued]
 ❯ tests/integration/auth-context.test.ts [queued]
 ❯ tests/integration/auth.test.ts [queued]
 ❯ tests/integration/category-overview.test.ts [queued]
 ❯ tests/integration/category.test.ts [queued]
 ❯ tests/integration/dashboard.test.ts [queued]
 ❯ tests/integration/graphql.test.ts 0/8
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts [queued]
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]

 Test Files 1 passed (27)
      Tests 4 passed (17)
   Start at 17:26:50
   Duration 2.06s

 ❯ tests/integration/app.test.ts [queued]
 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/graphql.test.ts 0/8
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts [queued]
 ❯ tests/integration/transaction.test.ts [queued]

 Test Files 1 passed (27)
      Tests 4 passed (100)
   Start at 17:26:50
   Duration 2.26s

 ❯ tests/integration/app.test.ts [queued]
 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/graphql.test.ts 4/8
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21

 Test Files 1 passed (27)
      Tests 8 passed (136)
   Start at 17:26:50
   Duration 2.46s
 ✓ tests/integration/graphql.test.ts (8 tests) 347ms

 ❯ tests/integration/app.test.ts 0/7
 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/graphql.test.ts 8/8
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21

 Test Files 2 passed (27)
      Tests 12 passed (143)
   Start at 17:26:50
   Duration 2.77s

 ❯ tests/integration/app.test.ts 4/7
 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/category-validation.test.ts [queued]

 Test Files 2 passed (27)
      Tests 16 passed (143)
   Start at 17:26:50
   Duration 2.97s
 ✓ tests/integration/app.test.ts (7 tests) 152ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/category-validation.test.ts [queued]
 ❯ tests/unit/env.test.ts [queued]

 Test Files 3 passed (27)
      Tests 19 passed (143)
   Start at 17:26:50
   Duration 3.28s

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/category-validation.test.ts [queued]
 ❯ tests/unit/env.test.ts 0/11

 Test Files 3 passed (27)
      Tests 19 passed (154)
   Start at 17:26:50
   Duration 3.48s
 ✓ tests/unit/env.test.ts (11 tests) 21ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/category-validation.test.ts 0/45
 ❯ tests/unit/env.test.ts 11/11

 Test Files 4 passed (27)
      Tests 30 passed (199)
   Start at 17:26:50
   Duration 3.68s
 ✓ tests/unit/category-validation.test.ts (45 tests) 36ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/category-validation.test.ts 45/45
 ❯ tests/unit/format-error.test.ts [queued]

 Test Files 5 passed (27)
      Tests 75 passed (199)
   Start at 17:26:50
   Duration 3.78s

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/format-error.test.ts [queued]
 ❯ tests/unit/transaction-validation.test.ts [queued]

 Test Files 5 passed (27)
      Tests 75 passed (199)
   Start at 17:26:50
   Duration 3.98s

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/format-error.test.ts 0/10
 ❯ tests/unit/transaction-validation.test.ts [queued]

 Test Files 5 passed (27)
      Tests 75 passed (209)
   Start at 17:26:50
   Duration 4.18s
 ✓ tests/unit/format-error.test.ts (10 tests) 26ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/format-error.test.ts 10/10
 ❯ tests/unit/transaction-validation.test.ts 1/41

 Test Files 6 passed (27)
      Tests 86 passed (250)
   Start at 17:26:50
   Duration 4.28s
 ✓ tests/unit/transaction-validation.test.ts (41 tests) 34ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/auth-validation.test.ts [queued]
 ❯ tests/unit/transaction-validation.test.ts 41/41

 Test Files 7 passed (27)
      Tests 126 passed (250)
   Start at 17:26:50
   Duration 4.48s

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/auth-validation.test.ts [queued]
 ❯ tests/unit/validation-rules.test.ts 0/7

 Test Files 7 passed (27)
      Tests 126 passed (257)
   Start at 17:26:50
   Duration 4.79s
 ✓ tests/unit/validation-rules.test.ts (7 tests) 20ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 1/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/auth-validation.test.ts 0/20
 ❯ tests/unit/validation-rules.test.ts 7/7

 Test Files 8 passed (27)
      Tests 135 passed (277)
   Start at 17:26:50
   Duration 4.89s
 ✓ tests/unit/auth-validation.test.ts (20 tests) 32ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 2/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/auth-validation.test.ts 20/20
 ❯ tests/unit/validation-rules.test.ts 7/7

 Test Files 9 passed (27)
      Tests 156 passed (277)
   Start at 17:26:50
   Duration 5.09s

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 3/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 2/24
 ❯ tests/integration/dashboard.test.ts 1/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 1/21
 ❯ tests/unit/dashboard-validation.test.ts [queued]
 ❯ tests/unit/jwt.test.ts [queued]

 Test Files 9 passed (27)
      Tests 161 passed (277)
   Start at 17:26:50
   Duration 5.19s
 ✓ tests/integration/auth-context.test.ts (9 tests) 3095ms
 ✓ tests/unit/jwt.test.ts (7 tests) 23ms
 ✓ tests/integration/profile.test.ts (10 tests) 3176ms

 ❯ tests/integration/auth-context.test.ts 9/9
 ❯ tests/integration/auth.test.ts 8/14
 ❯ tests/integration/category-overview.test.ts 2/12
 ❯ tests/integration/category.test.ts 11/24
 ❯ tests/integration/dashboard.test.ts 2/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/profile.test.ts 10/10
 ❯ tests/integration/transaction-list.test.ts 1/15
 ❯ tests/integration/transaction.test.ts 2/21
 ❯ tests/unit/dashboard-validation.test.ts 0/12
 ❯ tests/unit/jwt.test.ts 7/7

 Test Files 12 passed (27)
      Tests 206 passed (296)
   Start at 17:26:50
   Duration 5.29s
 ✓ tests/unit/dashboard-validation.test.ts (12 tests) 35ms

 ❯ tests/integration/auth-context.test.ts 9/9
 ❯ tests/integration/auth.test.ts 8/14
 ❯ tests/integration/category-overview.test.ts 5/12
 ❯ tests/integration/category.test.ts 14/24
 ❯ tests/integration/dashboard.test.ts 3/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/profile.test.ts 10/10
 ❯ tests/integration/transaction-list.test.ts 1/15
 ❯ tests/integration/transaction.test.ts 2/21
 ❯ tests/unit/dashboard-validation.test.ts 12/12
 ❯ tests/unit/jwt.test.ts 7/7

 Test Files 13 passed (27)
      Tests 225 passed (296)
   Start at 17:26:50
   Duration 5.39s
 ✓ tests/integration/category.test.ts (24 tests) 3334ms

 ❯ tests/integration/auth.test.ts 9/14
 ❯ tests/integration/category-overview.test.ts 7/12
 ❯ tests/integration/category.test.ts 24/24
 ❯ tests/integration/dashboard.test.ts 3/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 2/15
 ❯ tests/integration/transaction.test.ts 3/21
 ❯ tests/unit/context.test.ts [queued]
 ❯ tests/unit/dashboard-validation.test.ts 12/12
 ❯ tests/unit/dates.test.ts [queued]
 ❯ tests/unit/transaction-filter-validation.test.ts [queued]

 Test Files 14 passed (27)
      Tests 240 passed (296)
   Start at 17:26:50
   Duration 5.59s
 ✓ tests/integration/category-overview.test.ts (12 tests) 3441ms
 ✓ tests/unit/dates.test.ts (28 tests) 24ms
 ✓ tests/unit/logger.test.ts (2 tests) 12ms
 ✓ tests/unit/context.test.ts (19 tests) 17ms

 ❯ tests/integration/auth.test.ts 9/14
 ❯ tests/integration/category-overview.test.ts 12/12
 ❯ tests/integration/dashboard.test.ts 4/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 3/15
 ❯ tests/integration/transaction.test.ts 4/21
 ❯ tests/unit/transaction-filter-validation.test.ts [queued]
 ❯ tests/unit/transaction-service.test.ts [queued]

 Test Files 18 passed (27)
      Tests 297 passed (345)
   Start at 17:26:50
   Duration 5.69s
 ✓ tests/integration/auth.test.ts (14 tests) 3585ms
   ✓ Autenticação GraphQL (register e login) (14)
     ✓ devolve INVALID_CREDENTIALS com a mesma mensagem para e-mail inexistente e senha errada, e loga sem senha nem e-mail completo 309ms
 ✓ tests/unit/transaction-filter-validation.test.ts (17 tests) 20ms

 ❯ tests/integration/dashboard.test.ts 5/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 3/15
 ❯ tests/integration/transaction.test.ts 5/21
 ❯ tests/unit/auth-guard.test.ts [queued]
 ❯ tests/unit/smoke.test.ts [queued]
 ❯ tests/unit/transaction-service.test.ts [queued]

 Test Files 20 passed (27)
      Tests 321 passed (362)
   Start at 17:26:50
   Duration 5.79s
 ✓ tests/unit/smoke.test.ts (1 test) 4ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 7ms

 ❯ tests/integration/dashboard.test.ts 6/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 5/15
 ❯ tests/integration/transaction.test.ts 6/21
 ❯ tests/unit/transaction-service.test.ts [queued]

 Test Files 22 passed (27)
      Tests 330 passed (367)
   Start at 17:26:50
   Duration 5.89s

 ❯ tests/integration/dashboard.test.ts 6/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 5/15
 ❯ tests/integration/transaction.test.ts 7/21
 ❯ tests/unit/transaction-service.test.ts 0/2

 Test Files 22 passed (27)
      Tests 331 passed (369)
   Start at 17:26:50
   Duration 6.09s
 ✓ tests/unit/transaction-service.test.ts (2 tests) 14ms

 ❯ tests/integration/dashboard.test.ts 7/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 6/15
 ❯ tests/integration/transaction.test.ts 9/21

 Test Files 23 passed (27)
      Tests 337 passed (369)
   Start at 17:26:50
   Duration 6.19s

 ❯ tests/integration/dashboard.test.ts 8/14
 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction-list.test.ts 7/15
 ❯ tests/integration/transaction.test.ts 10/21

 Test Files 23 passed (27)
      Tests 341 passed (369)
   Start at 17:26:50
   Duration 6.30s

 ❯ tests/integration/dashboard.test.ts 10/14
 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction-list.test.ts 8/15
 ❯ tests/integration/transaction.test.ts 10/21

 Test Files 23 passed (27)
      Tests 344 passed (369)
   Start at 17:26:50
   Duration 6.40s

 ❯ tests/integration/dashboard.test.ts 11/14
 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction-list.test.ts 9/15
 ❯ tests/integration/transaction.test.ts 11/21

 Test Files 23 passed (27)
      Tests 347 passed (369)
   Start at 17:26:50
   Duration 6.50s
 ✓ tests/integration/dashboard.test.ts (14 tests) 4367ms

 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction-list.test.ts 10/15
 ❯ tests/integration/transaction.test.ts 12/21

 Test Files 24 passed (27)
      Tests 352 passed (369)
   Start at 17:26:50
   Duration 6.60s

 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction-list.test.ts 13/15
 ❯ tests/integration/transaction.test.ts 13/21

 Test Files 24 passed (27)
      Tests 356 passed (369)
   Start at 17:26:50
   Duration 6.80s
 ✓ tests/integration/transaction-list.test.ts (15 tests) 4530ms

 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction.test.ts 15/21

 Test Files 25 passed (27)
      Tests 360 passed (369)
   Start at 17:26:50
   Duration 6.90s

 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction.test.ts 16/21

 Test Files 25 passed (27)
      Tests 361 passed (369)
   Start at 17:26:50
   Duration 7.10s

 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction.test.ts 17/21

 Test Files 25 passed (27)
      Tests 362 passed (369)
   Start at 17:26:50
   Duration 7.30s

 ❯ tests/integration/prisma.test.ts 3/5
 ❯ tests/integration/transaction.test.ts 18/21

 Test Files 25 passed (27)
      Tests 364 passed (369)
   Start at 17:26:50
   Duration 7.40s
 ✓ tests/integration/transaction.test.ts (21 tests) 5189ms
   ✓ CRUD de transações (createTransaction, updateTransaction, deleteTransaction) (21)
     ✓ createTransaction (14)
       ✓ cria transação com data civil preservada (2026-01-01 e 2026-12-31) e category completa 303ms

 ❯ tests/integration/prisma.test.ts 3/5

 Test Files 26 passed (27)
      Tests 367 passed (369)
   Start at 17:26:50
   Duration 8.00s
 ✓ tests/integration/prisma.test.ts (5 tests) 7364ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1942ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 2247ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 1392ms
     ✓ permite o mesmo titleKey para usuários diferentes 1007ms
     ✓ recusa categoria de usuário inexistente com P2003 774ms

 Test Files  27 passed (27)
      Tests  369 passed (369)
   Start at  17:26:50
   Duration  8.10s (tests 63%, import 26%, transform 10%)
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


 Test Files 0 passed (24)
      Tests 0 passed (0)
   Start at 17:24:04
   Duration 906ms

 ❯ src/routes.test.tsx [queued]

 Test Files 0 passed (24)
      Tests 0 passed (0)
   Start at 17:24:04
   Duration 1.11s

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/transaction-validation.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 0/13

 Test Files 0 passed (24)
      Tests 0 passed (13)
   Start at 17:24:04
   Duration 1.51s
 ✓ src/store/auth.test.ts (13 tests) 25ms
 ✓ src/lib/transaction-validation.test.ts (20 tests) 24ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 2 passed (24)
      Tests 33 passed (35)
   Start at 17:24:04
   Duration 1.61s
 ✓ src/lib/session.test.ts (6 tests) 22ms

 ❯ src/components/nav-link.test.tsx 1/2
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 3 passed (24)
      Tests 40 passed (41)
   Start at 17:24:04
   Duration 1.81s
 ✓ src/components/nav-link.test.tsx (2 tests) 206ms

 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 0/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 4 passed (24)
      Tests 41 passed (44)
   Start at 17:24:04
   Duration 2.11s

 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 1/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/session.test.ts 6/6
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 4 passed (24)
      Tests 42 passed (44)
   Start at 17:24:04
   Duration 2.32s
 ✓ src/components/query-error-state.test.tsx (3 tests) 192ms



 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 3/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (24)
      Tests 44 passed (46)
   Start at 17:24:04
   Duration 2.72s



 ❯ src/components/query-error-state.test.tsx 3/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (24)
      Tests 44 passed (48)
   Start at 17:24:04
   Duration 2.82s



 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (24)
      Tests 44 passed (50)
   Start at 17:24:04
   Duration 3.02s
 ✓ src/pages/app/categories/delete-category-dialog.test.tsx (2 tests) 306ms
 ✓ src/pages/app/transactions/delete-transaction-dialog.test.tsx (2 tests) 297ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/auth-validation.test.ts [queued]
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts 0/21
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 2/2
 ❯ src/routes.test.tsx [queued]

 Test Files 7 passed (24)
      Tests 48 passed (73)
   Start at 17:24:04
   Duration 3.12s
 ✓ src/lib/transaction-filters.test.ts (21 tests) 37ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/auth-validation.test.ts [queued]
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/dates.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 2/2
 ❯ src/routes.test.tsx [queued]

 Test Files 8 passed (24)
      Tests 69 passed (73)
   Start at 17:24:04
   Duration 3.22s
 ✓ src/lib/category-validation.test.ts (27 tests) 22ms
 ✓ src/lib/auth-validation.test.ts (21 tests) 18ms
 ✓ src/lib/dates.test.ts (15 tests) 20ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/dates.test.ts 15/15
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx 1/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 2/2
 ❯ src/routes.test.tsx [queued]

 Test Files 11 passed (24)
      Tests 133 passed (136)
   Start at 17:24:04
   Duration 3.52s
 ✓ src/pages/app/categories/category-dialog.test.tsx (2 tests) 559ms
   ✓ CategoryDialog (2)
     ✓ não fecha com Esc nem com clique fora enquanto salva 375ms
 ✓ src/components/transaction-dialog.test.tsx (2 tests) 612ms
   ✓ TransactionDialog (2)
     ✓ não fecha com Esc nem com clique fora enquanto salva 425ms

 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/dates.test.ts 15/15
 ❯ src/lib/format.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 13 passed (24)
      Tests 136 passed (136)
   Start at 17:24:04
   Duration 3.62s
 ✓ src/lib/format.test.ts (43 tests) 15ms

 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/dates.test.ts 15/15
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx [queued]

 Test Files 14 passed (24)
      Tests 179 passed (186)
   Start at 17:24:04
   Duration 3.72s

 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/dates.test.ts 15/15
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx 0/13

 Test Files 14 passed (24)
      Tests 179 passed (199)
   Start at 17:24:04
   Duration 3.92s

 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/dates.test.ts 15/15
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx 1/13

 Test Files 14 passed (24)
      Tests 180 passed (199)
   Start at 17:24:04
   Duration 4.12s


 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/auth-validation.test.ts 21/21
 ❯ src/lib/dates.test.ts 15/15
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 2/7
 ❯ src/routes.test.tsx 3/13

 Test Files 14 passed (24)
      Tests 184 passed (199)
   Start at 17:24:04
   Duration 4.22s


 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/dates.test.ts 15/15
 ❯ src/lib/utils.test.ts 1/5
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 3/7
 ❯ src/routes.test.tsx 6/13

 Test Files 14 passed (24)
      Tests 189 passed (204)
   Start at 17:24:04
   Duration 4.32s
 ✓ src/lib/utils.test.ts (5 tests) 21ms
 ✓ src/lib/amount-input.test.ts (19 tests) 9ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/pagination.test.ts [queued]
 ❯ src/lib/session-sync.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx 5/7
 ❯ src/routes.test.tsx 6/13

 Test Files 16 passed (24)
      Tests 214 passed (223)
   Start at 17:24:04
   Duration 4.42s
 ✓ src/pages/app/profile/profile.test.tsx (7 tests) 671ms
 ✓ src/lib/pagination.test.ts (11 tests) 11ms
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 8ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session-sync.test.ts 0/4
 ❯ src/routes.test.tsx 9/13

 Test Files 19 passed (24)
      Tests 233 passed (241)
   Start at 17:24:04
   Duration 4.52s
 ✓ src/lib/session-sync.test.ts (4 tests) 8ms
 ✓ src/routes.test.tsx (13 tests) 797ms
 ✓ src/pages/app/profile/profile-helpers.test.ts (6 tests) 4ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/pages/app/dashboard/dashboard-helpers.test.ts [queued]

 Test Files 22 passed (24)
      Tests 247 passed (247)
   Start at 17:24:04
   Duration 4.62s

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/pages/app/dashboard/dashboard-helpers.test.ts 0/3

 Test Files 22 passed (24)
      Tests 247 passed (250)
   Start at 17:24:04
   Duration 4.72s
 ✓ src/pages/app/dashboard/dashboard-helpers.test.ts (3 tests) 4ms
 ✓ src/lib/apollo.test.ts (2 tests) 6ms

 Test Files  24 passed (24)
      Tests  252 passed (252)
   Start at  17:24:04
   Duration  4.84s (environment 53%, import 29%, tests 9%, transform 8%, setup 1%)

Environment  jsdom was created 24 times · 23.66s total, 53% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```

#### Frontend — `build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
transforming (27) node_modules/zod/v4/classic/external.js
transforming (76) node_modules/@apollo/client/react/context/ApolloContext.js
transforming (299) node_modules/zod/v4/locales/pl.js
transforming (723) node_modules/@radix-ui/react-form/dist/index.mjs
transforming (953) src/index.css
transforming (2083) node_modules/lucide-react/dist/esm/icons/minimize-2.mjs
✓ 3150 modules transformed.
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
dist/assets/index-DRFpmb3r.css                              61.50 kB │ gzip:  11.38 kB
dist/assets/index-Dq1kw5UR.js                              940.18 kB │ gzip: 284.27 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 1.25s
```

#### Frontend — `npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.env.example.prettierignore.prettierrccomponents.jsoneslint.config.mjsindex.htmlpackage-lock.jsonpackage.jsonsrc/app.tsxsrc/assets/Logo.svgsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/category-icon.tsxsrc/components/category-tag.tsxsrc/components/form-field.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/or-divider.tsxsrc/components/password-field.tsxsrc/components/query-error-state.test.tsxsrc/components/query-error-state.tsxsrc/components/transaction-dialog.test.tsxsrc/components/transaction-dialog.tsxsrc/components/transaction-type-badge.tsxsrc/components/transaction-type-toggle.tsxsrc/components/ui/alert-dialog.tsxsrc/components/ui/alert.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/checkbox.tsxsrc/components/ui/dialog.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/select.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/components/uncategorized-tag.tsxsrc/graphql/categories.tssrc/graphql/create-category.tssrc/graphql/create-transaction.tssrc/graphql/dashboard.tssrc/graphql/delete-category.tssrc/graphql/delete-transaction.tssrc/graphql/login.tssrc/graphql/me.tssrc/graphql/register.tssrc/graphql/transactions.tssrc/graphql/types.tssrc/graphql/update-category.tssrc/graphql/update-profile.tssrc/graphql/update-transaction.tssrc/index.csssrc/lib/amount-input.test.tssrc/lib/amount-input.tssrc/lib/apollo.test.tssrc/lib/apollo.tssrc/lib/auth-validation.test.tssrc/lib/auth-validation.tssrc/lib/category-validation.test.tssrc/lib/category-validation.tssrc/lib/constants.tssrc/lib/dates.test.tssrc/lib/dates.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/graphql-errors.tssrc/lib/pagination.test.tssrc/lib/pagination.tssrc/lib/session-sync.test.tssrc/lib/session-sync.tssrc/lib/session.test.tssrc/lib/session.tssrc/lib/text-validation.tssrc/lib/transaction-filters.test.tssrc/lib/transaction-filters.tssrc/lib/transaction-validation.test.tssrc/lib/transaction-validation.tssrc/lib/use-sign-out.tssrc/lib/utils.test.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/404.tsxsrc/pages/app/categories/categories-empty-state.tsxsrc/pages/app/categories/categories-skeleton.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/categories/category-appearance-pickers.tsxsrc/pages/app/categories/category-card.tsxsrc/pages/app/categories/category-dialog.test.tsxsrc/pages/app/categories/category-dialog.tsxsrc/pages/app/categories/category-summary-cards.tsxsrc/pages/app/categories/delete-category-dialog.test.tsxsrc/pages/app/categories/delete-category-dialog.tsxsrc/pages/app/categories/delete-category-message.test.tssrc/pages/app/categories/delete-category-message.tssrc/pages/app/dashboard/dashboard-categories-summary.tsxsrc/pages/app/dashboard/dashboard-helpers.test.tssrc/pages/app/dashboard/dashboard-helpers.tssrc/pages/app/dashboard/dashboard-recent-transactions.tsxsrc/pages/app/dashboard/dashboard-section-header.tsxsrc/pages/app/dashboard/dashboard-skeleton.tsxsrc/pages/app/dashboard/dashboard-summary-cards.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile-header.tsxsrc/pages/app/profile/profile-helpers.test.tssrc/pages/app/profile/profile-helpers.tssrc/pages/app/profile/profile.test.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/delete-transaction-dialog.test.tsxsrc/pages/app/transactions/delete-transaction-dialog.tsxsrc/pages/app/transactions/transaction-filters-bar.tsxsrc/pages/app/transactions/transactions-empty-state.tsxsrc/pages/app/transactions/transactions-pagination.tsxsrc/pages/app/transactions/transactions-skeleton.tsxsrc/pages/app/transactions/transactions-table.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.test.tssrc/store/auth.tssrc/test-setup.tstsconfig.app.jsontsconfig.app.tsbuildinfotsconfig.jsontsconfig.node.jsontsconfig.node.tsbuildinfovite.config.tsvitest.config.tsAll matched files use Prettier code style!
```

## Ajuste do Bloco 3

### Favicon (`fix(front)`, commit `f94be2d`)
- Criado `frontend/public/favicon.svg` contendo apenas os 4 primeiros `<path>` de `frontend/src/assets/Logo.svg` (símbolo verde do Financy, sem o texto `"financy"`), com `width="32" height="32" viewBox="0 0 33 32"`.
- Acrescentado `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` em `frontend/index.html`.
- Conferido visualmente em `http://localhost:5173/favicon.svg` que o ícone exibe apenas o símbolo verde duplo do Financy.

### Console do navegador (antes / depois)
- **Antes (prova do zero do Bloco 3):** `GET http://localhost:5173/favicon.ico [404]` (1 `[error]` no console) e ícone genérico na aba.
- **Depois (pós-commit `f94be2d` no `navegador-teste`, `isolatedContext=tour-final`):**
  - Rede: `reqid=131 GET http://localhost:5173/favicon.svg [200]`; nenhuma requisição para `/favicon.ico`.
  - DOM: `{"href":"/favicon.svg","type":"image/svg+xml"}`.
  - Console na carga inicial (`list_console_messages`):
```text
## Console messages
Showing 1-3 of 3 (Page 1 of 1).
msgid=1 [debug] [vite] connecting... (1 args)
msgid=2 [debug] [vite] connected. (1 args)
msgid=3 [info] %cDownload the React DevTools for a better development experience: https://react.dev/link/react-devtools font-weight:bold (2 args)
```
  - Console ao final do tour completo (`types: ["error"]`, `includePreservedMessages: true`):
```text
## Console messages
<no console messages found>
```
  - Console completo preservado ao final do tour (`includePreservedMessages: true`):
```text
## Console messages
Showing 1-11 of 11 (Page 1 of 1).
msgid=8 [debug] [vite] connecting... (1 args)
msgid=9 [debug] [vite] connected. (1 args)
msgid=10 [info] %cDownload the React DevTools for a better development experience: https://react.dev/link/react-devtools font-weight:bold (2 args)
msgid=11 [debug] [vite] connecting... (1 args)
msgid=12 [debug] [vite] connected. (1 args)
msgid=13 [info] %cDownload the React DevTools for a better development experience: https://react.dev/link/react-devtools font-weight:bold (2 args)
msgid=14 [debug] [vite] connecting... (1 args)
msgid=15 [debug] [vite] connected. (1 args)
msgid=16 [info] %cDownload the React DevTools for a better development experience: https://react.dev/link/react-devtools font-weight:bold (2 args)
msgid=17 [log] Download the Apollo DevTools for a better development experience: %s https://chrome.google.com/webstore/detail/apollo-client-developer-t/jdkknkkbebbapilgoeccciglkfbmbnfm (2 args)
msgid=18 [issue] No label associated with a form field (count: 2)
```

### Saída literal das verificações — Ajuste do Bloco 3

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


 Test Files 0 passed (24)
      Tests 0 passed (0)
   Start at 17:46:46
   Duration 907ms

 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]

 Test Files 0 passed (24)
      Tests 0 passed (0)
   Start at 17:46:46
   Duration 1.11s

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/transaction-filters.test.ts 0/21
 ❯ src/lib/transaction-validation.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts [queued]

 Test Files 0 passed (24)
      Tests 0 passed (21)
   Start at 17:46:46
   Duration 1.31s
 ✓ src/lib/transaction-filters.test.ts (21 tests) 26ms
 ✓ src/store/auth.test.ts (13 tests) 18ms
 ✓ src/lib/transaction-validation.test.ts (20 tests) 21ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 3 passed (24)
      Tests 54 passed (56)
   Start at 17:46:46
   Duration 1.41s

 ❯ src/components/nav-link.test.tsx 1/2
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 3 passed (24)
      Tests 55 passed (56)
   Start at 17:46:46
   Duration 1.61s
 ✓ src/components/nav-link.test.tsx (2 tests) 209ms

 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 0/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 4 passed (24)
      Tests 56 passed (59)
   Start at 17:46:46
   Duration 1.81s

 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 0/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/transaction-filters.test.ts 21/21
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 13/13

 Test Files 4 passed (24)
      Tests 56 passed (59)
   Start at 17:46:46
   Duration 1.91s
 ✓ src/components/query-error-state.test.tsx (3 tests) 215ms


 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 3/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/transaction-validation.test.ts 20/20
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (24)
      Tests 59 passed (61)
   Start at 17:46:46
   Duration 2.31s



 ❯ src/components/nav-link.test.tsx 2/2
 ❯ src/components/query-error-state.test.tsx 3/3
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (24)
      Tests 59 passed (65)
   Start at 17:46:46
   Duration 2.52s
 ✓ src/lib/utils.test.ts (5 tests) 15ms


 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 6 passed (24)
      Tests 64 passed (72)
   Start at 17:46:46
   Duration 2.62s
 ✓ src/pages/app/transactions/delete-transaction-dialog.test.tsx (2 tests) 299ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 1/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx 2/2
 ❯ src/routes.test.tsx [queued]

 Test Files 7 passed (24)
      Tests 67 passed (72)
   Start at 17:46:46
   Duration 2.72s
 ✓ src/pages/app/categories/delete-category-dialog.test.tsx (2 tests) 311ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/format.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 8 passed (24)
      Tests 68 passed (72)
   Start at 17:46:46
   Duration 2.92s
 ✓ src/lib/session.test.ts (6 tests) 23ms
 ✓ src/lib/format.test.ts (43 tests) 21ms

 ❯ src/components/transaction-dialog.test.tsx 0/2
 ❯ src/lib/category-validation.test.ts 0/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/categories/category-dialog.test.tsx 0/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx 0/13

 Test Files 10 passed (24)
      Tests 117 passed (168)
   Start at 17:46:46
   Duration 3.02s
 ✓ src/pages/app/categories/category-dialog.test.tsx (2 tests) 523ms
   ✓ CategoryDialog (2)
     ✓ não fecha com Esc nem com clique fora enquanto salva 349ms
 ✓ src/lib/category-validation.test.ts (27 tests) 25ms

 ❯ src/components/transaction-dialog.test.tsx 1/2
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx 0/13

 Test Files 12 passed (24)
      Tests 147 passed (168)
   Start at 17:46:46
   Duration 3.12s
 ✓ src/components/transaction-dialog.test.tsx (2 tests) 605ms
   ✓ TransactionDialog (2)
     ✓ não fecha com Esc nem com clique fora enquanto salva 371ms

 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/pagination.test.ts [queued]
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 0/7
 ❯ src/routes.test.tsx 0/13

 Test Files 13 passed (24)
      Tests 148 passed (168)
   Start at 17:46:46
   Duration 3.22s
 ✓ src/lib/pagination.test.ts (11 tests) 11ms

 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 1/7
 ❯ src/routes.test.tsx 3/13

 Test Files 14 passed (24)
      Tests 163 passed (179)
   Start at 17:46:46
   Duration 3.42s

 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 3/7
 ❯ src/routes.test.tsx 6/13

 Test Files 14 passed (24)
      Tests 168 passed (179)
   Start at 17:46:46
   Duration 3.52s

 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/pages/app/profile/profile.test.tsx 4/7
 ❯ src/routes.test.tsx 6/13

 Test Files 14 passed (24)
      Tests 169 passed (179)
   Start at 17:46:46
   Duration 3.62s
 ✓ src/pages/app/profile/profile.test.tsx (7 tests) 749ms
   ✓ Profile — Sair da conta (1)
     ✓ limpa a sessão, dispensa toasts e leva ao login ao clicar em "Sair da conta" 310ms

 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/format.test.ts 43/43
 ❯ src/lib/session.test.ts 6/6
 ❯ src/pages/app/categories/category-dialog.test.tsx 2/2
 ❯ src/routes.test.tsx 10/13

 Test Files 15 passed (24)
      Tests 176 passed (179)
   Start at 17:46:46
   Duration 3.82s
 ✓ src/routes.test.tsx (13 tests) 888ms
 ✓ src/lib/dates.test.ts (15 tests) 11ms

 ❯ src/lib/auth-validation.test.ts [queued]
 ❯ src/lib/category-validation.test.ts 27/27
 ❯ src/lib/session-sync.test.ts [queued]

 Test Files 17 passed (24)
      Tests 194 passed (194)
   Start at 17:46:46
   Duration 3.92s
 ✓ src/lib/auth-validation.test.ts (21 tests) 15ms


 ❯ src/lib/session-sync.test.ts 1/4

 Test Files 18 passed (24)
      Tests 216 passed (219)
   Start at 17:46:46
   Duration 4.02s
 ✓ src/lib/session-sync.test.ts (4 tests) 6ms
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 3ms
 ✓ src/pages/app/profile/profile-helpers.test.ts (6 tests) 5ms
 ✓ src/lib/amount-input.test.ts (19 tests) 7ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/pages/app/dashboard/dashboard-helpers.test.ts 0/3

 Test Files 22 passed (24)
      Tests 247 passed (250)
   Start at 17:46:46
   Duration 4.22s
 ✓ src/pages/app/dashboard/dashboard-helpers.test.ts (3 tests) 4ms

 ❯ src/lib/apollo.test.ts 0/2

 Test Files 23 passed (24)
      Tests 250 passed (252)
   Start at 17:46:46
   Duration 4.42s
 ✓ src/lib/apollo.test.ts (2 tests) 6ms

 Test Files  24 passed (24)
      Tests  252 passed (252)
   Start at  17:46:46
   Duration  4.51s (environment 58%, import 28%, tests 10%, transform 3%)

Environment  jsdom was created 24 times · 22.56s total, 58% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```

#### Frontend — `build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
transforming (67) node_modules/react-router/dist/production/lib/server-runtime/s
transforming (576) node_modules/rxjs/dist/esm5/internal/operators/distinct.js
transforming (783) node_modules/lucide-react/dist/esm/icons/rows-3.mjs
transforming (1434) node_modules/lucide-react/dist/esm/icons/folder-input.mjs
transforming (1435) node_modules/lucide-react/dist/esm/icons/folder-closed.mjs
transforming (1436) node_modules/lucide-react/dist/esm/icons/funnel.mjs
transforming (1437) node_modules/lucide-react/dist/esm/icons/chevrons-down-up-of
transforming (1438) node_modules/lucide-react/dist/esm/icons/droplet.mjs
transforming (1439) node_modules/lucide-react/dist/esm/icons/folder-code.mjs
✓ 3150 modules transformed.
rendering chunks (1)...
computing gzip size...
dist/index.html                                              0.46 kB │ gzip:   0.29 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-DRFpmb3r.css                              61.50 kB │ gzip:  11.38 kB
dist/assets/index-Dq1kw5UR.js                              940.18 kB │ gzip: 284.27 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 936ms
```
(`ls -la frontend/dist/` confirmou `favicon.svg` copiado com 2171 bytes.)

#### Frontend — `npx prettier --check .` (de dentro de `frontend/`)
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.env.example.prettierignore.prettierrccomponents.jsoneslint.config.mjsindex.htmlpackage-lock.jsonpackage.jsonpublic/favicon.svgsrc/app.tsxsrc/assets/Logo.svgsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/category-icon.tsxsrc/components/category-tag.tsxsrc/components/form-field.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/or-divider.tsxsrc/components/password-field.tsxsrc/components/query-error-state.test.tsxsrc/components/query-error-state.tsxsrc/components/transaction-dialog.test.tsxsrc/components/transaction-dialog.tsxsrc/components/transaction-type-badge.tsxsrc/components/transaction-type-toggle.tsxsrc/components/ui/alert-dialog.tsxsrc/components/ui/alert.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/checkbox.tsxsrc/components/ui/dialog.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/select.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/components/uncategorized-tag.tsxsrc/graphql/categories.tssrc/graphql/create-category.tssrc/graphql/create-transaction.tssrc/graphql/dashboard.tssrc/graphql/delete-category.tssrc/graphql/delete-transaction.tssrc/graphql/login.tssrc/graphql/me.tssrc/graphql/register.tssrc/graphql/transactions.tssrc/graphql/types.tssrc/graphql/update-category.tssrc/graphql/update-profile.tssrc/graphql/update-transaction.tssrc/index.csssrc/lib/amount-input.test.tssrc/lib/amount-input.tssrc/lib/apollo.test.tssrc/lib/apollo.tssrc/lib/auth-validation.test.tssrc/lib/auth-validation.tssrc/lib/category-validation.test.tssrc/lib/category-validation.tssrc/lib/constants.tssrc/lib/dates.test.tssrc/lib/dates.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/graphql-errors.tssrc/lib/pagination.test.tssrc/lib/pagination.tssrc/lib/session-sync.test.tssrc/lib/session-sync.tssrc/lib/session.test.tssrc/lib/session.tssrc/lib/text-validation.tssrc/lib/transaction-filters.test.tssrc/lib/transaction-filters.tssrc/lib/transaction-validation.test.tssrc/lib/transaction-validation.tssrc/lib/use-sign-out.tssrc/lib/utils.test.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/404.tsxsrc/pages/app/categories/categories-empty-state.tsxsrc/pages/app/categories/categories-skeleton.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/categories/category-appearance-pickers.tsxsrc/pages/app/categories/category-card.tsxsrc/pages/app/categories/category-dialog.test.tsxsrc/pages/app/categories/category-dialog.tsxsrc/pages/app/categories/category-summary-cards.tsxsrc/pages/app/categories/delete-category-dialog.test.tsxsrc/pages/app/categories/delete-category-dialog.tsxsrc/pages/app/categories/delete-category-message.test.tssrc/pages/app/categories/delete-category-message.tssrc/pages/app/dashboard/dashboard-categories-summary.tsxsrc/pages/app/dashboard/dashboard-helpers.test.tssrc/pages/app/dashboard/dashboard-helpers.tssrc/pages/app/dashboard/dashboard-recent-transactions.tsxsrc/pages/app/dashboard/dashboard-section-header.tsxsrc/pages/app/dashboard/dashboard-skeleton.tsxsrc/pages/app/dashboard/dashboard-summary-cards.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile-header.tsxsrc/pages/app/profile/profile-helpers.test.tssrc/pages/app/profile/profile-helpers.tssrc/pages/app/profile/profile.test.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/delete-transaction-dialog.test.tsxsrc/pages/app/transactions/delete-transaction-dialog.tsxsrc/pages/app/transactions/transaction-filters-bar.tsxsrc/pages/app/transactions/transactions-empty-state.tsxsrc/pages/app/transactions/transactions-pagination.tsxsrc/pages/app/transactions/transactions-skeleton.tsxsrc/pages/app/transactions/transactions-table.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.test.tssrc/store/auth.tssrc/test-setup.tstsconfig.app.jsontsconfig.app.tsbuildinfotsconfig.jsontsconfig.node.jsontsconfig.node.tsbuildinfovite.config.tsvitest.config.tsAll matched files use Prettier code style!
```

## Tour final

Executado no `navegador-teste` (`isolatedContext=tour-final`, conta nova `tour@financy.dev`, senha `TourFinancy123`, dados criados pela própria interface), com prints salvos fora do repositório em `/tmp/financy-tour/`. Nenhuma correção foi feita durante o tour.

| Passo | Print | O que se vê | Status |
|---|---|---|---|
| Entrar — vazio | `01-login-vazio.png` | Logo no topo (48 px), card `Fazer login` com campos vazios, olho fechado, `Lembrar-me`, `Recuperar senha`, botão `Entrar` e `Criar conta` | OK |
| Entrar — erro de campo | `02-login-erro-campo.png` | E-mail `invalido` e senha vazia com borda vermelha e mensagens `"Informe um e-mail válido."` e `"Campo obrigatório."` | OK |
| Entrar — credenciais erradas | `03-login-erro-credenciais.png` | Alerta vermelho `"E-mail ou senha inválidos."` acima do formulário | OK |
| Entrar — mostrar/ocultar senha | `04-login-senha-visivel.png` | Senha `Errada123` em texto aberto com ícone de olho aberto; ao clicar de novo, voltou a ocultar (`type="password"`) | OK |
| Entrar — Recuperar senha | `05-login-recuperar-senha.png` | Toast `"Em breve."` no canto inferior direito | OK |
| Entrar — Lembrar-me marcado | `06-login-lembrar-me.png` | Checkbox `Lembrar-me` marcado em verde | OK |
| Cadastro — vazio | `07-cadastro-vazio.png` | Card `Criar conta` com campos vazios, dica `"A senha deve ter no mínimo 8 caracteres"`, `Cadastrar` e `Fazer login` | OK |
| Cadastro — erros de campo | `08-cadastro-erros-campo.png` | Os 3 campos com borda vermelha e `"Campo obrigatório."`; barra de rolagem vertical aparece em 800 px de altura | OK (detalhe menor) |
| Dashboard vazio | `09-dashboard-vazio.png` | Cabeçalho com `MT`, cartões em `R$ 0,00`, `"Nenhuma transação ainda."` + `Nova transação`, `"Nenhuma categoria ainda."` + `Criar categoria` | OK |
| Categorias vazio | `10-categorias-vazio.png` | Resumo `0`, `0`, `—` (ícone tag cinza) e `"Nenhuma categoria ainda."` + `Nova categoria` | OK |
| Modal Nova categoria — vazio | `11-categoria-modal-vazio.png` | Padrão maleta + cor Verde, contadores `0/40` e `0/120`, campo Descrição de 1 linha com `"Opcional"` abaixo | OK |
| Modal Nova categoria — erros | `12-categoria-modal-erros.png` | Título vazio com borda vermelha e `"Campo obrigatório."` | OK |
| Modal Nova categoria — preenchido/limite | `13-categoria-modal-preenchido-limite.png` | Contadores `38/40` e `115/120`, ícone `Talheres` e cor `Laranja` selecionados | OK |
| Categoria — título duplicado | `14-categoria-titulo-duplicado.png` | Título `alimentacao` com borda vermelha e `"Você já tem uma categoria com esse título."` | OK |
| Categorias — 5 na grade | `15-categorias-5-grade.png` | Grade 4 colunas no desktop (4 na primeira linha, 1 na segunda), resumo `5` categorias e toast `"Categoria salva."` | OK |
| Modal Editar categoria | `16-categoria-modal-editar.png` | Modal `Editar categoria` pré-preenchido com `Lazer`, `Cinema, viagens e passeios` (`26/120`), ícone `Ingresso` e cor `Roxo` | OK |
| Modal Nova transação — erros | `17-transacao-modal-erros.png` | 3 alertas: `"Campo obrigatório."`, `"Informe um valor maior que zero."` e `"Escolha uma categoria."` | OK |
| Modal Nova transação — Despesa/máscara | `18-transacao-modal-despesa-mascara.png` | `Despesa` ativa, `Almoço no restaurante` (`21/100`), `18/12/2026`, `R$ 125,50`, `Alimentação` | OK |
| Modal Nova transação — Receita | `19-transacao-modal-receita.png` | `Receita` ativa, `Salário mensal` (`14/100`), `05/12/2026`, `R$ 5.000,00`, `Salário` | OK |
| Transações — lista e paginação | `20-transacoes-lista-paginacao.png` | 11 resultados de Dez/2026, tabela alinhada, valores em `gray-800` com sinal ASCII + espaço, `1 a 10 \| 11 resultados` e paginação `1` `2` | OK |
| Dropdown Tipo aberto | `21-transacoes-dropdown-tipo.png` | Opções `Todos`, `Entrada`, `Saída` | OK |
| Dropdown Categoria aberto | `22-transacoes-dropdown-categoria.png` | Opções `Todas`, `Sem categoria` e as 5 categorias | OK |
| Dropdown Mês aberto | `23-transacoes-dropdown-mes.png` | Opção `Todos os períodos` + `Janeiro` a `Dezembro` | OK |
| Dropdown Ano aberto | `24-transacoes-dropdown-ano.png` | Anos `2027` a `2016` | OK |
| Transações — busca | `25-transacoes-busca.png` | Busca `Supermercado` filtra para `Supermercado semanal` (`1 a 1 \| 1 resultado`) | OK |
| Transações — filtros sem resultado | `26-transacoes-filtros-sem-resultado.png` | Busca `zzzzinexistente` exibe `"Nada encontrado para esses filtros."` + `Limpar filtros` | OK |
| Transações — Limpar filtros | `27-transacoes-limpar-filtros.png` | Retorna as 12 transações (`1 a 10 \| 12 resultados`), botão `Limpar filtros` desativado; select Mês corta `"Todos os períodos"` como `"Todos os p"` sem reticências | Problema |
| Transações — página 2 | `28-transacoes-pagina-2.png` | Exibe `Salário mensal` e `Freelance projeto` (`11 a 12 \| 12 resultados`); select Mês mantém corte `"Todos os p"` | Problema (mesmo corte de `27`) |
| Modal Editar transação | `29-transacao-modal-editar.png` | Modal pré-preenchido com `Almoço no restaurante`, `18/12/2026`, `R$ 125,50`, `Alimentação` | OK (ver nota abaixo) |
| Modal Excluir transação | `30-transacao-modal-excluir.png` | Modal `"Excluir transação?"`, `"Esta ação não pode ser desfeita."`, `Cancelar` e `Excluir` | OK |
| Dashboard com dados | `31-dashboard-com-dados.png` | `R$ 4.732,85`, `R$ 5.000,00`, `R$ 1.467,15`; 5 transações recentes e 5 categorias com totais corretos | OK |
| Categorias — cartões de resumo | `32-categorias-cartoes-resumo.png` | `5` categorias, `11` transações e `Alimentação` com ícone `Talheres` laranja | OK |
| Modal Excluir categoria com transações | `33-categoria-modal-excluir-com-transacoes.png` | Aviso sobre as 2 transações de `"Lazer"` que ficarão sem categoria sem alterar o saldo | OK |
| Transações — "Sem categoria" | `34-transacoes-sem-categoria.png` | `Show ao vivo` e `Ingresso cinema` exibem tag cinza `Sem categoria`; select Mês corta `"Todos os p"` | Problema (mesmo corte de `27`) |
| Menu da conta / avatar | `35-menu-conta-avatar.png` | Avatar `MT` no cabeçalho é `<Link to="/perfil">` direto (sem dropdown), conforme FSD 8.3; select Mês corta `"Todos os p"` | OK (sem dropdown por spec) / Problema de `27` |
| Perfil — sem mudança | `36-perfil-sem-mudanca.png` | Avatar `MT`, `Maria Tour`, `tour@financy.dev`, e-mail desabilitado, `Salvar alterações` desativado e `Sair da conta` | OK |
| Perfil — editar nome + toast | `37-perfil-editar-nome-toast.png` | Nome atualizado para `Maria Clara Tour`, toast `"Perfil atualizado."` e botão desativado novamente | OK |
| Sair → login | `38-sair-login.png` | Sessão encerrada e retorno à tela de login (`/`) | OK |
| `/transacoes` sem sessão → login | `39-transacoes-sem-sessao-login.png` | Redirecionamento automático de `/transacoes` para login (`/`) | OK |
| `/qualquer` → 404 | `40-rota-inexistente-404.png` | Card `"Página não encontrada"` com botão `Ir para o login` | OK |
| `768x900` — Entrar | `41-768x900-entrar.png` | Layout limpo, sem overflow (`scrollWidth: 768`) | OK |
| `768x900` — Dashboard | `42-768x900-dashboard.png` | 2 primeiros cartões lado a lado e `DESPESAS DO MÊS` em largura total abaixo; rótulos em 1 linha, sem overflow (`scrollWidth: 753`) | OK |
| `768x900` — Transações | `43-768x900-transacoes.png` | Sem overflow de página (`scrollWidth: 753`), mas a tabela exige rolagem horizontal interna e corta `VALOR` na borda e oculta a coluna `AÇÕES` | Problema |
| `768x900` — Categorias | `44-768x900-categorias.png` | Resumo 2 + 1 (largura total) e grade 2x2 de categorias, sem overflow (`scrollWidth: 768`) | OK |
| `768x900` — Modal aberto | `45-768x900-modal-aberto.png` | Modal `Nova categoria` centralizado e íntegro em `768x900` | OK |

Notas do tour (nenhuma correção realizada):
- **Corte no select de mês (`27`, `28`, `34`, `35`):** quando `"Todos os períodos"` está selecionado, o gatilho de largura fixa corta o texto como `"Todos os p"` sem reticências.
- **Tabela em `768x900` (`43`):** embora a página não gere scroll horizontal (`scrollWidth: 753 <= 768`), o cabeçalho `VALOR` fica cortado na borda direita e a coluna `AÇÕES` fica escondida fora da dobra horizontal do container `overflow-x-auto`.
- **Menu da conta (`35`):** conforme `docs/FSD.md` 8.3 e `frontend/src/components/account-menu.tsx`, o avatar `MT` leva diretamente para `/perfil` (não existe dropdown no desktop).
- **Flash ao fechar `Editar transação` (`29`):** em um snapshot capturado imediatamente após clicar `Salvar`, o título e os campos do modal resetaram para `"Nova transação"` / vazios enquanto a animação de fechamento ainda acontecia.
- **Observação de automação no passo `13`:** ao preencher `Descrição` com 115 caracteres via CDP `fill`, o contador permaneceu momentaneamente estagnado até um evento real de teclado (`press_key`), quando atualizou imediatamente para `116/120` (com `Backspace`, `115/120`). Não se confirmou como bug de aplicação.
- **Console:** zero erros (`types: ["error"]` vazio) e 1 issue de acessibilidade não-erro: `[issue] No label associated with a form field (count: 2)`.
- **Servidores:** ambos encerrados ao final do tour (`task-47` e `task-48` cancelados).


## Ajuste final

Executado na branch `chore/revisao-final` a partir de `715e525`.

### Commits do ajuste final
- `728b268` — `fix(front): centralizar menu do cabeçalho e ajustar espaçamento entre links`
- `5e16c72` — `fix(front): redistribuir colunas dos filtros de transações para exibir período completo`
- `2dfa55c` — `test(front): cobrir manutenção de título e campos ao fechar modal de edição` (vermelho)
- `48ca7da` — `fix(front): manter título e campos da edição ao fechar modais` (verde)
- `8d812ca` — `refactor(front): aplicar guard clause no reset dos modais de edição` (refatorar)
- `1a618b7` — `fix(front): associar rótulos de ícone e cor aos grupos no modal de categoria`

### Antes / depois medido

| Item | Antes | Depois (medido no `navegador-teste`) |
|---|---|---|
| 1. Menu do cabeçalho (`header.tsx`) | ~50 px à direita do centro (`justify-between` com logo 134 px e avatar 32 px) e 32 px entre textos dos links (`gap-6` + `px-1`) | Em `1280×800` (`clientWidth: 1265`, barra vertical de 15 px): centro do cabeçalho `632,5 px`, centro do `<nav>` **`632,49 px`** (0,01 px do centro do cabeçalho; `-7,51 px` de `640` apenas pela scrollbar vertical). Espaço entre textos: `Dashboard → Transações = 24 px`, `Transações → Categorias = 24 px` (`boxGapPx = 16 px`). Em `768×900`: centro `376,49 px` (cabeçalho `376,5 px`), sem sobreposição nem overflow (`scrollWidth: 753`). Em `640×800`: `<nav>` oculto, botão `Menu` visível e alinhado à direita (`24 px` da borda). |
| 2. Select de mês (`transaction-filters-bar.tsx`) | `"Todos os períodos"` cortado como `"Todos os p"` sem reticências em `1280 px` (prints 27, 28, 34) | Em `1280×800`, com os filtros no valor mais longo (`Entrada`, `Sem categoria`, `Todos os períodos`, `Todos`): todos `fits: true` — `Tipo` `58,09 / 81 px`; `Categoria` `109,25 / 129 px`; `Mês` `140,16 / 193 px`; `Ano` `46,52 / 73 px`; `Buscar` (`"Buscar por descrição"`) `161,73 / 175,25 px`; `Limpar filtros` `100,89 / 143 px`. |
| 3. Modais ao fechar edição (`transaction-dialog.tsx`, `category-dialog.tsx`, `transactions.tsx`, `categories.tsx`) | Ao fechar/salvar edição, aparecia `"Nova transação"` / `"Nova categoria"` vazio por um instante (print 29) | `MutationObserver` no `navegador-teste`: `Editar transação` permaneceu `{ state: "closed", title: "Editar transação", descValue: "Almoço no restaurante central" }` até desmontar; `Editar categoria` permaneceu `{ state: "closed", title: "Editar categoria", titleValue: "Alimentação" }` até desmontar. |
| 4. Campos sem rótulo apontados pelo Chrome | `msgid=14 [issue] No label associated with a form field (count: 2)` ao abrir modal de categoria | Os 2 elementos eram `<Label>` sem `htmlFor` em `frontend/src/pages/app/categories/category-appearance-pickers.tsx` (`Ícone` e `Cor`). Trocados por `<span id="...">` associado via `role="group"` e `aria-labelledby`. Após recarregar `/categorias` e abrir o modal: 0 issues de label e 0 erros no console (`orphanLabels: []`). Nota: no modal de transação existe um `<select aria-hidden="true" tabindex="-1">` interno do Radix que gera apenas avisos de autofill (`autocomplete` / `id or name`), não o issue de rótulo; não alterado. |

### Ciclo TDD — Item 3 (fechamento dos modais de edição)

- **Vermelho** (`2dfa55c`): adicionados 4 testes (2 em `transaction-dialog.test.tsx` e 2 em `category-dialog.test.tsx`, cobrindo o modal isolado e a página inteira `Transactions` / `Categories`, com simulação de `animationName: 'fadeOut'` para manter o `DialogContent` montado enquanto `data-state="closed"`). Os 252 testes já existentes permaneceram verdes porque nenhum deles verificava o estado intermediário `data-state="closed"` durante a animação de saída; os 4 novos testes falharam pelos motivos esperados:
```text
 ❯ src/pages/app/categories/category-dialog.test.tsx (4 tests | 2 failed) 887ms
   ❯ CategoryDialog (4)
     ✓ não fecha com Esc nem com clique fora enquanto salva 372ms
     ✓ fecha com Esc sem salvar e reabre com os campos limpos 175ms
     × mantém título "Editar categoria" e campos preenchidos enquanto fecha 89ms
     × mantém título "Editar categoria" na página Categorias ao fechar e abre limpo ao criar 248ms

 ❯ src/components/transaction-dialog.test.tsx (4 tests | 2 failed) 1098ms
   ❯ TransactionDialog (4)
     ✓ não fecha com Esc nem com clique fora enquanto salva 372ms
     ✓ fecha com Esc sem salvar e reabre com os campos limpos 231ms
     × mantém título "Editar transação" e campos preenchidos enquanto fecha 109ms
     × mantém título "Editar transação" na página Transações ao fechar e abre limpo ao criar 382ms

 FAIL  src/components/transaction-dialog.test.tsx > TransactionDialog > mantém título "Editar transação" e campos preenchidos enquanto fecha
AssertionError: expected '' to be 'Almoço' // Object.is equality

 FAIL  src/components/transaction-dialog.test.tsx > TransactionDialog > mantém título "Editar transação" na página Transações ao fechar e abre limpo ao criar
TestingLibraryElementError: Unable to find an accessible element with the role "heading" and name "Editar transação"

 FAIL  src/pages/app/categories/category-dialog.test.tsx > CategoryDialog > mantém título "Editar categoria" e campos preenchidos enquanto fecha
AssertionError: expected '' to be 'Alimentação' // Object.is equality

 FAIL  src/pages/app/categories/category-dialog.test.tsx > CategoryDialog > mantém título "Editar categoria" na página Categorias ao fechar e abre limpo ao criar
TestingLibraryElementError: Unable to find an accessible element with the role "heading" and name "Editar categoria"

 Test Files  2 failed | 22 passed (24)
      Tests  4 failed | 252 passed (256)
   Start at  19:56:54
   Duration  4.49s (environment 57%, import 27%, tests 11%, transform 4%, setup 1%)
```
- **Verde** (`48ca7da`): `useEffect` dos dois modais passou a chamar `reset(getDefaultValues(...))` somente quando `open` é `true`; `handleCloseDialog` em `transactions.tsx` e `categories.tsx` deixou de zerar `editingTransaction`/`editingCategory`. Nenhum teste do commit vermelho foi alterado.
- **Refatorar** (`8d812ca`): substituído o `if (open) { reset(...); }` por guard clause `if (!open) { return; }` em `transaction-dialog.tsx` e `category-dialog.tsx`, conforme checklist de estilo do `AGENTS.md`, sem alterar comportamento nem testes.

### Tabela de aceite no navegador (`navegador-teste`, `isolatedContext=ajuste-final`)

| Verificação | Resultado | Evidência medida |
|---|---|---|
| Centro do menu em `1280×800` | OK | `headerWidth: 1265`, `navCenterX: 632.49` (centro exato do cabeçalho `632.5`) |
| Espaço entre links do menu | OK | `Dashboard -> Transações: 24 px`, `Transações -> Categorias: 24 px` |
| Cabeçalho em `768×900` | OK | `navCenterX: 376.49`, `headerCenterX: 376.5`, sem sobreposição nem overflow (`scrollWidth: 753`) |
| Botão `Menu` em `640×800` | OK | `<nav>` oculto, botão `Menu` visível à direita com avatar (`24 px` da borda) |
| 4 selects + busca + botão em `1280×800` | OK | `Entrada` (`58.09/81`), `Sem categoria` (`109.25/129`), `Todos os períodos` (`140.16/193`), `Todos` (`46.52/73`), `Buscar por descrição` (`161.73/175.25`), `Limpar filtros` (`100.89/143`) |
| Fechar `Editar transação` sem flash | OK | `MutationObserver`: `open` → `closed` manteve `"Editar transação"` e `"Almoço no restaurante central"` → desmontado |
| Fechar `Editar categoria` sem flash | OK | `MutationObserver`: `open` → `closed` manteve `"Editar categoria"` e `"Alimentação"` → desmontado |
| Modal de categoria sem issue de label | OK | `list_console_messages(types: ["issue"])` vazio e `types: ["error"]` vazio; `orphanLabels: []`; grupos `category-icon-label` (16 botões) e `category-color-label` (7 botões) |

### Verificações finais do frontend (saídas literais)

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


 Test Files 0 passed (24)
      Tests 0 passed (0)
   Start at 20:06:41
   Duration 905ms

 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]

 Test Files 0 passed (24)
      Tests 0 passed (0)
   Start at 20:06:41
   Duration 1.21s

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/components/query-error-state.test.tsx [queued]
 ❯ src/components/transaction-dialog.test.tsx [queued]
 ❯ src/lib/category-validation.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/transaction-filters.test.ts 0/21
 ❯ src/pages/app/categories/category-dialog.test.tsx [queued]
 ❯ src/pages/app/categories/delete-category-dialog.test.tsx [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/app/transactions/delete-transaction-dialog.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 0 passed (24)
      Tests 0 passed (21)
   Start at 20:06:41
   Duration 1.31s
 ✓ src/lib/transaction-filters.test.ts (21 tests) 28ms
 ✓ src/lib/category-validation.test.ts (27 tests) 16ms
 ✓ src/lib/session.test.ts (6 tests) 23ms
 ✓ src/components/nav-link.test.tsx (2 tests) 120ms
 ✓ src/components/query-error-state.test.tsx (3 tests) 164ms
 ✓ src/lib/format.test.ts (43 tests) 21ms
 ✓ src/pages/app/transactions/delete-transaction-dialog.test.tsx (2 tests) 245ms
 ✓ src/pages/app/categories/delete-category-dialog.test.tsx (2 tests) 239ms
 ✓ src/store/auth.test.ts (13 tests) 20ms
 ✓ src/lib/transaction-validation.test.ts (20 tests) 21ms
 ✓ src/lib/auth-validation.test.ts (21 tests) 18ms
 ✓ src/lib/utils.test.ts (5 tests) 17ms
 ✓ src/pages/app/categories/category-dialog.test.tsx (4 tests) 836ms
   ✓ CategoryDialog (4)
     ✓ não fecha com Esc nem com clique fora enquanto salva 350ms
 ✓ src/pages/app/profile/profile.test.tsx (7 tests) 676ms
 ✓ src/routes.test.tsx (13 tests) 776ms
 ✓ src/components/transaction-dialog.test.tsx (4 tests) 1057ms
   ✓ TransactionDialog (4)
     ✓ não fecha com Esc nem com clique fora enquanto salva 346ms
     ✓ mantém título "Editar transação" na página Transações ao fechar e abre limpo ao criar 437ms
 ✓ src/lib/amount-input.test.ts (19 tests) 7ms
 ✓ src/lib/pagination.test.ts (11 tests) 7ms
 ✓ src/lib/dates.test.ts (15 tests) 6ms
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 4ms
 ✓ src/lib/session-sync.test.ts (4 tests) 7ms
 ✓ src/pages/app/profile/profile-helpers.test.ts (6 tests) 4ms
 ✓ src/pages/app/dashboard/dashboard-helpers.test.ts (3 tests) 3ms
 ✓ src/lib/apollo.test.ts (2 tests) 5ms

 Test Files  24 passed (24)
      Tests  256 passed (256)
   Start at  20:06:41
   Duration  4.49s (environment 59%, import 27%, tests 11%, transform 3%)

Environment  jsdom was created 24 times · 23.68s total, 59% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments
```

#### `npm --prefix frontend run build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3150 modules transformed.
rendering chunks (1)...
computing gzip size...
dist/index.html                                              0.46 kB │ gzip:   0.29 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-B_GuMCmf.css                              61.91 kB │ gzip:  11.45 kB
dist/assets/index-CBm2dfo-.js                              940.53 kB │ gzip: 284.35 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 914ms
```

#### `env -C frontend npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
.env.env.example.prettierignore.prettierrccomponents.jsoneslint.config.mjsindex.htmlpackage-lock.jsonpackage.jsonpublic/favicon.svgsrc/app.tsxsrc/assets/Logo.svgsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/category-icon.tsxsrc/components/category-tag.tsxsrc/components/form-field.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/or-divider.tsxsrc/components/password-field.tsxsrc/components/query-error-state.test.tsxsrc/components/query-error-state.tsxsrc/components/transaction-dialog.test.tsxsrc/components/transaction-dialog.tsxsrc/components/transaction-type-badge.tsxsrc/components/transaction-type-toggle.tsxsrc/components/ui/alert-dialog.tsxsrc/components/ui/alert.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/checkbox.tsxsrc/components/ui/dialog.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/select.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/components/uncategorized-tag.tsxsrc/graphql/categories.tssrc/graphql/create-category.tssrc/graphql/create-transaction.tssrc/graphql/dashboard.tssrc/graphql/delete-category.tssrc/graphql/delete-transaction.tssrc/graphql/login.tssrc/graphql/me.tssrc/graphql/register.tssrc/graphql/transactions.tssrc/graphql/types.tssrc/graphql/update-category.tssrc/graphql/update-profile.tssrc/graphql/update-transaction.tssrc/index.csssrc/lib/amount-input.test.tssrc/lib/amount-input.tssrc/lib/apollo.test.tssrc/lib/apollo.tssrc/lib/auth-validation.test.tssrc/lib/auth-validation.tssrc/lib/category-validation.test.tssrc/lib/category-validation.tssrc/lib/constants.tssrc/lib/dates.test.tssrc/lib/dates.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/graphql-errors.tssrc/lib/pagination.test.tssrc/lib/pagination.tssrc/lib/session-sync.test.tssrc/lib/session-sync.tssrc/lib/session.test.tssrc/lib/session.tssrc/lib/text-validation.tssrc/lib/transaction-filters.test.tssrc/lib/transaction-filters.tssrc/lib/transaction-validation.test.tssrc/lib/transaction-validation.tssrc/lib/use-sign-out.tssrc/lib/utils.test.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/404.tsxsrc/pages/app/categories/categories-empty-state.tsxsrc/pages/app/categories/categories-skeleton.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/categories/category-appearance-pickers.tsxsrc/pages/app/categories/category-card.tsxsrc/pages/app/categories/category-dialog.test.tsxsrc/pages/app/categories/category-dialog.tsxsrc/pages/app/categories/category-summary-cards.tsxsrc/pages/app/categories/delete-category-dialog.test.tsxsrc/pages/app/categories/delete-category-dialog.tsxsrc/pages/app/categories/delete-category-message.test.tssrc/pages/app/categories/delete-category-message.tssrc/pages/app/dashboard/dashboard-categories-summary.tsxsrc/pages/app/dashboard/dashboard-helpers.test.tssrc/pages/app/dashboard/dashboard-helpers.tssrc/pages/app/dashboard/dashboard-recent-transactions.tsxsrc/pages/app/dashboard/dashboard-section-header.tsxsrc/pages/app/dashboard/dashboard-skeleton.tsxsrc/pages/app/dashboard/dashboard-summary-cards.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile-header.tsxsrc/pages/app/profile/profile-helpers.test.tssrc/pages/app/profile/profile-helpers.tssrc/pages/app/profile/profile.test.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/delete-transaction-dialog.test.tsxsrc/pages/app/transactions/delete-transaction-dialog.tsxsrc/pages/app/transactions/transaction-filters-bar.tsxsrc/pages/app/transactions/transactions-empty-state.tsxsrc/pages/app/transactions/transactions-pagination.tsxsrc/pages/app/transactions/transactions-skeleton.tsxsrc/pages/app/transactions/transactions-table.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.test.tssrc/store/auth.tssrc/test-setup.tstsconfig.app.jsontsconfig.app.tsbuildinfotsconfig.jsontsconfig.node.jsontsconfig.node.tsbuildinfovite.config.tsvitest.config.tsAll matched files use Prettier code style!
```
