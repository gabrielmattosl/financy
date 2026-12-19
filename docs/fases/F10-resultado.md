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
