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
