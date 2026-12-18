# Resultado F9 — Dashboard e Perfil

Branch: `feat/front-dashboard-perfil`

---

## Bloco 1 — Dashboard (`/` com sessão)

### Commits do Bloco 1
- `711e9a0` — `refactor(front): mover modal de transação para components`
- `c857fb5` — `refactor(front): atualizar refetch e invalidação de cache após mutações`
- `7aff97f` — `test(front): adicionar testes de currentMonthYear e helpers do dashboard`
- `b26bf71` — `feat(front): implementar tela de dashboard`
- `41a82cc` — `refactor(front): extrair cabeçalho de seção do dashboard`

### O que foi refatorado
1. Movidos `transaction-dialog.tsx` e `transaction-type-toggle.tsx` de `frontend/src/pages/app/transactions/` para `frontend/src/components/` via `git mv`, ajustando o import em `transactions.tsx`.
2. Substituídas as listas fixas `CATEGORY_REFETCH_QUERIES` e `TRANSACTION_REFETCH_QUERIES` por `refetchQueries: 'active'` e `cache.evict(..., { broadcast: false })` + `cache.gc()` nas mutações de categorias e transações, atualizando `docs/FSD.md` 8.0 no mesmo commit.
3. No passo `refactor` do Dashboard, extraído `DashboardSectionHeader` (`frontend/src/pages/app/dashboard/dashboard-section-header.tsx`) para eliminar duplicação do cabeçalho com link nas seções "Transações recentes" e "Categorias", além de nomear os handlers de abertura/fechamento do modal em `dashboard.tsx`.

### TDD Vermelho (commit `7aff97f`)
- `src/pages/app/dashboard/dashboard-helpers.test.ts`: falhou ao importar `./dashboard-helpers` (arquivo ainda inexistente).
- `src/lib/dates.test.ts`: os 3 novos testes de `currentMonthYear` falharam com `TypeError: currentMonthYear is not a function`. Os 12 testes que já passavam no arquivo são os testes pré-existentes de `todayCivilDate` (3) e `isValidCivilDate` (9), implementados na F8.

Saída literal do commit vermelho (`npm test -- src/lib/dates.test.ts src/pages/app/dashboard/dashboard-helpers.test.ts`):
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run src/lib/dates.test.ts src/pages/app/dashboard/dashboard-helpers.test.ts

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/pages/app/dashboard/dashboard-helpers.test.ts [queued]

 Test Files 0 passed (2)
      Tests 0 passed (0)
   Start at 14:24:06
   Duration 602ms
 ❯ src/pages/app/dashboard/dashboard-helpers.test.ts (0 test)
 ❯ src/lib/dates.test.ts (15 tests | 3 failed) 10ms
   ✓ todayCivilDate (3)
     ✓ retorna a data local no formato YYYY-MM-DD (Wed Dec 16 2026 23:30:00 GMT-0400 (Horário Padrão do Amazonas) → 2026-12-16) 2ms
     ✓ retorna a data local no formato YYYY-MM-DD (Thu Jan 01 2026 00:05:00 GMT-0400 (Horário Padrão do Amazonas) → 2026-01-01) 0ms
     ✓ retorna a data local no formato YYYY-MM-DD (Sat May 09 2026 12:00:00 GMT-0400 (Horário Padrão do Amazonas) → 2026-05-09) 0ms
   ❯ currentMonthYear (3)
     × retorna mês (1-12) e ano locais (Thu Dec 31 2026 23:50:00 GMT-0400 (Horário Padrão do Amazonas) → { month: 12, year: 2026 }) 2ms
     × retorna mês (1-12) e ano locais (Fri Jan 01 2027 00:05:00 GMT-0400 (Horário Padrão do Amazonas) → { month: 1, year: 2027 }) 0ms
     × retorna mês (1-12) e ano locais (Mon Jun 15 2026 12:00:00 GMT-0400 (Horário Padrão do Amazonas) → { month: 6, year: 2026 }) 0ms
   ✓ isValidCivilDate (9)
     ✓ valida "2026-12-16" como true 0ms
     ✓ valida "2000-01-01" como true 1ms
     ✓ valida "2100-12-31" como true 0ms
     ✓ valida "2000-02-29" como true 0ms
     ✓ valida "2026-02-29" como false 0ms
     ✓ valida "1999-12-31" como false 0ms
     ✓ valida "2101-01-01" como false 0ms
     ✓ valida "16/12/2026" como false 0ms
     ✓ valida "" como false 0ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/pages/app/dashboard/dashboard-helpers.test.ts [ src/pages/app/dashboard/dashboard-helpers.test.ts ]
Error: Failed to resolve import "./dashboard-helpers" from "src/pages/app/dashboard/dashboard-helpers.test.ts". Does the file exist?
  Plugin: vite:import-analysis
  File: /home/gabezin/projetos/financy/frontend/src/pages/app/dashboard/dashboard-helpers.test.ts:7:7
  1  |  import { describe, expect, it } from "vitest";
  2  |  import { getBalanceTone, getDashboardCategoriesEmptyMessage } from "./dashboard-helpers";
     |                                                                      ^
  3  |  describe("getBalanceTone", () => {
  4  |  	it.each([
 ❯ TransformPluginContext._formatLog node_modules/vite/dist/node/chunks/node.js:8835:39
 ❯ TransformPluginContext.error node_modules/vite/dist/node/chunks/node.js:8832:14
 ❯ resolveId node_modules/vite/dist/node/chunks/node.js:27797:18
 ❯ node_modules/vite/dist/node/chunks/node.js:27896:23
 ❯ TransformPluginContext.transform node_modules/vite/dist/node/chunks/node.js:27869:4
 ❯ EnvironmentPluginContainer.transform node_modules/vite/dist/node/chunks/node.js:8601:14
 ❯ loadAndTransform node_modules/vite/dist/node/chunks/node.js:19099:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/dates.test.ts > currentMonthYear > retorna mês (1-12) e ano locais (Thu Dec 31 2026 23:50:00 GMT-0400 (Horário Padrão do Amazonas) → { month: 12, year: 2026 })
 FAIL  src/lib/dates.test.ts > currentMonthYear > retorna mês (1-12) e ano locais (Fri Jan 01 2027 00:05:00 GMT-0400 (Horário Padrão do Amazonas) → { month: 1, year: 2027 })
 FAIL  src/lib/dates.test.ts > currentMonthYear > retorna mês (1-12) e ano locais (Mon Jun 15 2026 12:00:00 GMT-0400 (Horário Padrão do Amazonas) → { month: 6, year: 2026 })
TypeError: currentMonthYear is not a function
 ❯ src/lib/dates.test.ts:21:12
     19|     [new Date(2026, 5, 15, 12, 0), { month: 6, year: 2026 }],
     20|   ])('retorna mês (1-12) e ano locais (%s → %o)', (now, expected) => {
     21|     expect(currentMonthYear(now)).toEqual(expected);
       |            ^
     22|   });
     23| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  3 failed | 12 passed (15)
   Start at  14:24:06
   Duration  678ms (environment 92%, transform 4%, setup 1%, tests 1%, import 1%, worker 1%)
```

### Conferência no navegador (`navegador-teste`, back e front com `npm run dev`)
| Critério de aceite (Bloco 1) | Resultado | Evidência |
|---|---|---|
| Os três estados vazios | OK | Conta nova: "Nenhuma transação ainda." + botão "+ Nova transação" e "Nenhuma categoria ainda." + link "Criar categoria"; conta com 2 categorias sem transações: "Nenhuma transação ainda." e "Nenhuma categoria com transações ainda." (sem link) |
| Cartões batem com a API (`dashboard`) e com `/transacoes` | OK | Resposta GraphQL `Dashboard` (`balanceCents: 500000`, `monthIncomeCents: 500000`, `monthExpenseCents: 0`) e após 3 transações (`R$ 4.580,00`, `R$ 5.000,00`, `R$ 120,00`) bateram com os cartões e com a lista em `/transacoes` |
| Transação de outro mês entra no saldo e não nos cartões do mês | OK | Despesa "Mercado novembro" (`15/11/26`, `−R$ 300,00`) reduziu Saldo total (`R$ 4.880,00` → `R$ 4.580,00`) e manteve Despesas do mês em `R$ 120,00` |
| Transação sem categoria aparece nas recentes com "Sem categoria" e não no resumo de categorias | OK | Após excluir "Alimentação", "Almoço" e "Mercado novembro" exibiram "Sem categoria" nas recentes; resumo de categorias manteve apenas "Salário" e Saldo total permaneceu `R$ 4.500,00` |
| "+ Nova transação" no Dashboard atualiza sem recarregar | OK | Criar "Salário dezembro", "Almoço" e "Mercado novembro" pelo modal do Dashboard atualizou cartões, recentes e categorias imediatamente |
| Uma requisição de `Dashboard` por mutação e cache atualizado nas outras telas | OK | Aba Rede registrou exatamente 1 `CreateTransaction`, 1 `Dashboard` e 1 `Categories` (zero avisos do Apollo no console); ao abrir `/transacoes` e `/categorias`, dados já vieram atualizados |
| Editar e excluir em `/transacoes` atualiza o Dashboard ao voltar | OK | Editar "Almoço" para `R$ 200,00` e depois excluí-lo atualizou o Dashboard ao voltar (`R$ 4.500,00` / `R$ 200,00` → `R$ 4.700,00` / `R$ 0,00`) |
| Isolamento entre contas e URL limpa (Bloco 1) | OK | Dois `isolatedContext` (`conta-a` e `conta-b`) abertos simultaneamente em `/`: Conta B (`BC`) exibiu tudo zerado e vazios próprios, sem dados da Conta A (`AS`), e URL permaneceu `http://localhost:5173/` sem parâmetros |

### Verificações finais do frontend (`lint`, `typecheck`, `test`, `build`)
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 Test Files 0 passed (17)
      Tests 0 passed (0)
   Start at 14:49:26
   Duration 906ms
 ✓ src/lib/pagination.test.ts (11 tests) 11ms
 ✓ src/lib/format.test.ts (40 tests) 17ms
 ✓ src/pages/auth/auth.schemas.test.ts (21 tests) 19ms
 ✓ src/lib/transaction-filters.test.ts (21 tests) 23ms
 ✓ src/store/auth.test.ts (13 tests) 25ms
 ✓ src/lib/text-validation.test.ts (27 tests) 24ms
 ✓ src/lib/session.test.ts (6 tests) 29ms
 ✓ src/lib/transaction-validation.test.ts (20 tests) 25ms
 ✓ src/components/nav-link.test.tsx (2 tests) 167ms
 ✓ src/lib/dates.test.ts (15 tests) 8ms
 ✓ src/lib/amount-input.test.ts (19 tests) 8ms
 ✓ src/lib/session-sync.test.ts (4 tests) 8ms
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 4ms
 ✓ src/pages/app/dashboard/dashboard-helpers.test.ts (8 tests) 5ms
 ✓ src/pages/app/profile/profile.test.tsx (1 test) 147ms
 ✓ src/lib/apollo.test.ts (2 tests) 8ms
 ✓ src/routes.test.tsx (13 tests) 435ms

 Test Files  17 passed (17)
      Tests  226 passed (226)
   Start at  14:49:26
   Duration  2.78s (environment 68%, import 24%, tests 5%, transform 2%, setup 1%)

Environment  jsdom was created 17 times · 13.75s total, 68% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3146 modules transformed.
dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-Dc1nd2Ir.css                              61.29 kB │ gzip:  11.31 kB
dist/assets/index-uYEnvK6c.js                              934.74 kB │ gzip: 282.79 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 684ms
```


---

## Bloco 2 — Perfil (`/perfil`)

### Commits do Bloco 2
- `df9eb98` — `refactor(front): separar regras de formulário por domínio`
- `8d27981` — `test(front): adicionar testes do perfil e de hasNameChanged`
- `aa3f621` — `feat(front): implementar tela de perfil`
- `cd37ce8` — `refactor(front): extrair cabeçalho do perfil e tratamento de erro`

### O que foi refatorado
1. **Regras de formulário por domínio (`df9eb98`):** `git mv` de `pages/auth/auth.schemas.ts` → `src/lib/auth-validation.ts` (exportando também `nameSchema` e `NAME_MAX_LENGTH`) e `pages/auth/auth.schemas.test.ts` → `src/lib/auth-validation.test.ts`; extração de `categoryFormSchema`, `categoryTitleSchema`, `categoryDescriptionSchema` e constantes de categoria de `src/lib/text-validation.ts` para `src/lib/category-validation.ts`, com `git mv` de `src/lib/text-validation.test.ts` → `src/lib/category-validation.test.ts`; `src/lib/text-validation.ts` ficou apenas com os montadores compartilhados. Padrão registrado em `docs/FSD.md` 3.3 e `docs/ERROS.md` (`[design]`).
   - Contagem de testes **antes** do `refactor`: `Test Files 17 passed (17)` | `Tests 226 passed (226)` (`auth.schemas.test.ts`: 21; `text-validation.test.ts`: 27).
   - Contagem de testes **depois** do `refactor`: `Test Files 17 passed (17)` | `Tests 226 passed (226)` (`auth-validation.test.ts`: 21; `category-validation.test.ts`: 27).
2. **Etapa `refactor` do Perfil (`cd37ce8`):** extraído `ProfileHeader` (`frontend/src/pages/app/profile/profile-header.tsx`) para avatar, nome e e-mail do cartão, e extraída a função auxiliar `handleUpdateProfileError` em `profile.tsx`, mantendo os testes inalterados e verdes.

### Ajuste em teste durante o verde (`aa3f621`)
- Em `src/pages/app/profile/profile.test.tsx`, `let resolveRequest: (() => void) | null = null` atribuída dentro do callback do `Observable` gerou `TS2349` no `typecheck` (control-flow narrowing do TypeScript). Substituída por `const resolvers: Array<() => void> = []` sem alterar nenhuma asserção nem o comportamento do teste; registrado em `docs/ERROS.md`.

### TDD Vermelho (commit `8d27981`)
- `src/pages/app/profile/profile-helpers.test.ts`: falhou ao importar `./profile-helpers` (arquivo ainda inexistente).
- `src/pages/app/profile/profile.test.tsx`: os 6 novos testes do formulário e atualização de perfil falharam; o único teste que já passava no arquivo (`limpa a sessão, dispensa toasts e leva ao login ao clicar em "Sair da conta"`) é pré-existente, implementado na F6/F7.

Saída literal do commit vermelho (`DEBUG_PRINT_LIMIT=1 npm test -- src/pages/app/profile/profile-helpers.test.ts src/pages/app/profile/profile.test.tsx`):
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run src/pages/app/profile/profile-helpers.test.ts src/pages/app/profile/profile.test.tsx

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/pages/app/profile/profile-helpers.test.ts [queued]

 Test Files 0 passed (2)
      Tests 0 passed (0)
   Start at 15:04:53
   Duration 500ms
 ❯ src/pages/app/profile/profile-helpers.test.ts (0 test)

 ❯ src/pages/app/profile/profile.test.tsx [queued]

 Test Files 1 failed | 0 passed (2)
      Tests 0 passed (0)
   Start at 15:04:53
   Duration 904ms

 ❯ src/pages/app/profile/profile.test.tsx 0/7

 Test Files 1 failed | 0 passed (2)
      Tests 0 passed (7)
   Start at 15:04:53
   Duration 1.31s

 ❯ src/pages/app/profile/profile.test.tsx 1/7

 Test Files 1 failed | 0 passed (2)
      Tests 1 passed (7)
   Start at 15:04:53
   Duration 1.61s
 ❯ src/pages/app/profile/profile.test.tsx (7 tests | 6 failed) 227ms
   ✓ Profile — Sair da conta (1)
     ✓ limpa a sessão, dispensa toasts e leva ao login ao clicar em "Sair da conta" 144ms
   ❯ Profile — Formulário e atualização de nome (6)
     × exibe dados da conta, e-mail desabilitado com dica e botão salvar desativado sem alteração 21ms
     × mostra erro no campo para nome inválido sem enviar mutation e aceita nome válido (controle) 16ms
     × evita duplo envio, atualiza store/cabeçalho, mostra toast e desativa o botão após salvar 15ms
     × exibe erro VALIDATION do servidor no campo e reativa o botão 11ms
     × exibe toast INTERNAL em erro inesperado e reativa o botão 9ms
     × reseta o campo Nome completo quando o usuário da sessão muda 9ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/pages/app/profile/profile-helpers.test.ts [ src/pages/app/profile/profile-helpers.test.ts ]
Error: Failed to resolve import "./profile-helpers" from "src/pages/app/profile/profile-helpers.test.ts". Does the file exist?
  Plugin: vite:import-analysis
  File: /home/gabezin/projetos/financy/frontend/src/pages/app/profile/profile-helpers.test.ts:3:31
  1  |  import { describe, expect, it } from "vitest";
  2  |  import { hasNameChanged } from "./profile-helpers";
     |                                  ^
  3  |  describe("hasNameChanged", () => {
  4  |  	it.each([
 ❯ TransformPluginContext._formatLog node_modules/vite/dist/node/chunks/node.js:8835:39
 ❯ TransformPluginContext.error node_modules/vite/dist/node/chunks/node.js:8832:14
 ❯ resolveId node_modules/vite/dist/node/chunks/node.js:27797:18
 ❯ node_modules/vite/dist/node/chunks/node.js:27896:23
 ❯ TransformPluginContext.transform node_modules/vite/dist/node/chunks/node.js:27869:4
 ❯ EnvironmentPluginContainer.transform node_modules/vite/dist/node/chunks/node.js:8601:14
 ❯ loadAndTransform node_modules/vite/dist/node/chunks/node.js:19099:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/7]⎯


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 6 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/pages/app/profile/profile.test.tsx > Profile — Formulário e atualização de nome > exibe dados da conta, e-mail desabilitado com dica e botão salvar desativado sem alteração
TestingLibraryElementError: Unable to find an element with the text: Maria Silva. This could be because the text is broken up by multiple elements. In this case, you can provide a function for your text matcher to make your matcher more flexible.

Ignored nodes: comments, script, style
..
 ❯ Object.getElementError node_modules/@testing-library/dom/dist/config.js:37:19
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:76:38
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:52:17
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:95:19
 ❯ src/pages/app/profile/profile.test.tsx:85:19
     83|     renderProfile();
     84|
     85|     expect(screen.getByText('Maria Silva')).toBeTruthy();
       |                   ^
     86|     expect(screen.getByText('maria@exemplo.com')).toBeTruthy();
     87|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/7]⎯

 FAIL  src/pages/app/profile/profile.test.tsx > Profile — Formulário e atualização de nome > mostra erro no campo para nome inválido sem enviar mutation e aceita nome válido (controle)
TestingLibraryElementError: Unable to find a label with the text of: Nome completo

Ignored nodes: comments, script, style
..
 ❯ Object.getElementError node_modules/@testing-library/dom/dist/config.js:37:19
 ❯ getAllByLabelText node_modules/@testing-library/dom/dist/queries/label-text.js:111:38
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:52:17
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:95:19
 ❯ src/pages/app/profile/profile.test.tsx:129:30
    127|     renderProfile(link);
    128|
    129|     const nameInput = screen.getByLabelText('Nome completo');
       |                              ^
    130|     const saveButton = screen.getByRole('button', { name: 'Salvar alte…
    131|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/7]⎯

 FAIL  src/pages/app/profile/profile.test.tsx > Profile — Formulário e atualização de nome > evita duplo envio, atualiza store/cabeçalho, mostra toast e desativa o botão após salvar
TestingLibraryElementError: Unable to find a label with the text of: Nome completo

Ignored nodes: comments, script, style
..
 ❯ Object.getElementError node_modules/@testing-library/dom/dist/config.js:37:19
 ❯ getAllByLabelText node_modules/@testing-library/dom/dist/queries/label-text.js:111:38
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:52:17
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:95:19
 ❯ src/pages/app/profile/profile.test.tsx:175:30
    173|     renderProfile(link);
    174|
    175|     const nameInput = screen.getByLabelText('Nome completo');
       |                              ^
    176|     const saveButton = screen.getByRole('button', {
    177|       name: 'Salvar alterações',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/7]⎯

 FAIL  src/pages/app/profile/profile.test.tsx > Profile — Formulário e atualização de nome > exibe erro VALIDATION do servidor no campo e reativa o botão
TestingLibraryElementError: Unable to find a label with the text of: Nome completo

Ignored nodes: comments, script, style
..
 ❯ Object.getElementError node_modules/@testing-library/dom/dist/config.js:37:19
 ❯ getAllByLabelText node_modules/@testing-library/dom/dist/queries/label-text.js:111:38
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:52:17
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:95:19
 ❯ src/pages/app/profile/profile.test.tsx:222:30
    220|     renderProfile(link);
    221|
    222|     const nameInput = screen.getByLabelText('Nome completo');
       |                              ^
    223|     const saveButton = screen.getByRole('button', {
    224|       name: 'Salvar alterações',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/7]⎯

 FAIL  src/pages/app/profile/profile.test.tsx > Profile — Formulário e atualização de nome > exibe toast INTERNAL em erro inesperado e reativa o botão
TestingLibraryElementError: Unable to find a label with the text of: Nome completo

Ignored nodes: comments, script, style
..
 ❯ Object.getElementError node_modules/@testing-library/dom/dist/config.js:37:19
 ❯ getAllByLabelText node_modules/@testing-library/dom/dist/queries/label-text.js:111:38
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:52:17
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:95:19
 ❯ src/pages/app/profile/profile.test.tsx:247:30
    245|     renderProfile(link);
    246|
    247|     const nameInput = screen.getByLabelText('Nome completo');
       |                              ^
    248|     const saveButton = screen.getByRole('button', {
    249|       name: 'Salvar alterações',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/7]⎯

 FAIL  src/pages/app/profile/profile.test.tsx > Profile — Formulário e atualização de nome > reseta o campo Nome completo quando o usuário da sessão muda
TestingLibraryElementError: Unable to find a label with the text of: Nome completo

Ignored nodes: comments, script, style
..
 ❯ Object.getElementError node_modules/@testing-library/dom/dist/config.js:37:19
 ❯ getAllByLabelText node_modules/@testing-library/dom/dist/queries/label-text.js:111:38
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:52:17
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:95:19
 ❯ src/pages/app/profile/profile.test.tsx:264:30
    262|     renderProfile();
    263|
    264|     const nameInput = screen.getByLabelText('Nome completo') as HTMLIn…
       |                              ^
    265|     expect(nameInput.value).toBe('Maria Silva');
    266|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/7]⎯


 Test Files  2 failed (2)
      Tests  6 failed | 1 passed (7)
   Start at  15:04:53
   Duration  1.62s (environment 48%, import 34%, tests 11%, transform 6%, setup 1%)
```

### Conferência no navegador — Bloco 2 (`navegador-teste`, back e front com `npm run dev`)
| Critério de aceite (Bloco 2) | Resultado | Evidência |
|---|---|---|
| Avatar, nome e e-mail certos | OK | Conta A (`perfil-a`) exibiu `AS`, `Ana Souza` e `ana.f9b2.1@exemplo.com`; Conta B (`perfil-b`) exibiu `BC`, `Bruno Costa` e `bruno.f9b2.1@exemplo.com` |
| E-mail desabilitado com a dica | OK | Campo `E-mail` renderizado com `disabled` e texto `"O e-mail não pode ser alterado"` abaixo |
| Botão desativado sem mudança | OK | `Salvar alterações` iniciou `disabled` e permaneceu `disabled` com `"  Ana Souza  "` (apenas espaços nas pontas) |
| Duplo clique e Enter repetido enviam uma única `updateProfile` | OK | Duplo clique em `"Ana Paula"` gerou 1 `POST /graphql` (`reqid=270`); dois `requestSubmit()` consecutivos em `"Ana Beatriz"` geraram 1 `POST /graphql` (`reqid=272`) |
| Nome inválido mostra o erro no campo | OK | Preencher `"A"` e enviar exibiu `alert` `"Informe seu nome completo."` abaixo do campo `Nome completo` |
| Salvar mostra toast, muda iniciais na hora e mantém após F5 (com e sem "Lembrar-me") | OK | Toast `"Perfil atualizado."` exibido; iniciais mudaram imediatamente (`AS` → `AP` → `AB` → `AC`) no cabeçalho e no card; F5 sem "Lembrar-me" manteve `"Ana Beatriz"` (`AB`) e F5 com "Lembrar-me" manteve `"Ana Clara"` (`AC`) |
| "Sair da conta" leva ao login | OK | Clicar em `Sair da conta` limpou a sessão e levou a `http://localhost:5173/` (`Fazer login`) |

### Conferência de isolamento entre contas (`navegador-teste`)
| Item de isolamento (F9-brief) | Resultado | Evidência |
|---|---|---|
| 1. Dois `isolatedContext` (A e B) simultâneos em `/` e `/perfil` | OK | `perfil-a` (`AS`/`Ana Souza`) e `perfil-b` (`BC`/`Bruno Costa`) abertos ao mesmo tempo em `/` e `/perfil` sem nenhum dado cruzado |
| 2. Mesma aba + voltar 3x + 2 abas da mesma conta | OK | A abriu `/` e `/perfil` em 2 abas do mesmo `isolatedContext`; sair na aba 1 levou a aba 2 automaticamente ao login; entrar como B mostrou apenas dados de B (`BC`, campo `Nome completo` = `"Bruno Costa"`) em ambas as abas; voltar 3x na aba 1 não exibiu nenhum dado de A |
| 3. API com token de B (`updateProfile` e `dashboard`) | OK | Com receita de R$ 500,00 em A, `updateProfile("Bruno Silva")` com token de B alterou só B (`me` de A permaneceu `"Ana Clara"`); `dashboard(12, 2026)` de B retornou `balanceCents: 0` contra `50000` de A |
| 4. URLs `/` e `/perfil` sem parâmetros nem id | OK | Todas as navegações permaneceram em `http://localhost:5173/` e `http://localhost:5173/perfil`, sem query string nem identificador |

---

## Verificações finais da F9 (saída literal)

### Frontend (`lint`, `typecheck`, `test`, `build`)
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend

 ✓ src/lib/format.test.ts (40 tests) 17ms
 ✓ src/lib/transaction-filters.test.ts (21 tests) 23ms
 ✓ src/lib/auth-validation.test.ts (21 tests) 21ms
 ✓ src/store/auth.test.ts (13 tests) 22ms
 ✓ src/lib/session-sync.test.ts (4 tests) 16ms
 ✓ src/lib/transaction-validation.test.ts (20 tests) 21ms
 ✓ src/lib/category-validation.test.ts (27 tests) 18ms
 ✓ src/lib/session.test.ts (6 tests) 27ms
 ✓ src/components/nav-link.test.tsx (2 tests) 175ms
 ✓ src/lib/amount-input.test.ts (19 tests) 12ms
 ✓ src/lib/dates.test.ts (15 tests) 10ms
 ✓ src/lib/pagination.test.ts (11 tests) 9ms
 ✓ src/pages/app/profile/profile-helpers.test.ts (6 tests) 5ms
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 4ms
 ✓ src/pages/app/dashboard/dashboard-helpers.test.ts (8 tests) 5ms
 ✓ src/lib/apollo.test.ts (2 tests) 7ms
 ✓ src/pages/app/profile/profile.test.tsx (7 tests) 501ms
 ✓ src/routes.test.tsx (13 tests) 536ms

 Test Files  18 passed (18)
      Tests  238 passed (238)
   Start at  15:12:00
   Duration  3.00s (environment 69%, import 21%, tests 6%, transform 2%, setup 1%)

Environment  jsdom was created 18 times · 15.49s total, 69% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
transforming...
✓ 3150 modules transformed.
rendering chunks...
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
dist/assets/index-DP8uca41.css                              61.77 kB │ gzip:  11.34 kB
dist/assets/index-DhjFftCm.js                              937.10 kB │ gzip: 283.35 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 590ms
```

### Backend (`lint`, `typecheck`, `test`, `build`)
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend

 ✓ tests/unit/password.test.ts (4 tests) 642ms
 ✓ tests/integration/graphql.test.ts (8 tests) 248ms
 ✓ tests/unit/transaction-validation.test.ts (41 tests) 29ms
 ✓ tests/integration/app.test.ts (7 tests) 95ms
 ✓ tests/unit/auth-validation.test.ts (20 tests) 25ms
 ✓ tests/unit/context.test.ts (19 tests) 22ms
 ✓ tests/unit/category-validation.test.ts (45 tests) 29ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 25ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 2199ms
 ✓ tests/unit/jwt.test.ts (7 tests) 19ms
 ✓ tests/unit/env.test.ts (11 tests) 25ms
 ✓ tests/integration/profile.test.ts (10 tests) 2356ms
 ✓ tests/unit/dates.test.ts (28 tests) 17ms
 ✓ tests/integration/category.test.ts (24 tests) 2490ms
 ✓ tests/integration/category-overview.test.ts (12 tests) 2561ms
 ✓ tests/unit/transaction-filter-validation.test.ts (17 tests) 16ms
 ✓ tests/unit/logger.test.ts (2 tests) 10ms
 ✓ tests/unit/dashboard-validation.test.ts (12 tests) 15ms
 ✓ tests/unit/format-error.test.ts (10 tests) 16ms
 ✓ tests/unit/smoke.test.ts (1 test) 4ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 11ms
 ✓ tests/integration/auth.test.ts (14 tests) 2929ms
 ✓ tests/unit/transaction-service.test.ts (2 tests) 9ms
 ✓ tests/integration/dashboard.test.ts (14 tests) 3501ms
 ✓ tests/integration/transaction-list.test.ts (15 tests) 3604ms
 ✓ tests/integration/transaction.test.ts (21 tests) 4236ms
 ✓ tests/integration/prisma.test.ts (5 tests) 5775ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1477ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 1883ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 1040ms
     ✓ permite o mesmo titleKey para usuários diferentes 796ms
     ✓ recusa categoria de usuário inexistente com P2003 752ms

 Test Files  27 passed (27)
      Tests  369 passed (369)
   Start at  15:12:10
   Duration  6.04s (tests 71%, import 26%, transform 2%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```
