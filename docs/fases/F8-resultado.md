# Resultado F8 — Transações (UI)

Branch: `feat/front-transacoes` (a partir da `main`, commit `61e649e`).

## Bloco 1 — Lista, filtros, paginação e exclusão

### Commits do ciclo TDD
1. `27baa1b` — `test(transacoes): testes de paginação, faixa de resultados e filtros persistidos` (vermelho)
2. `3d509ef` — `feat(transacoes): lista, filtros persistidos, paginação e exclusão` (verde; inclui atualizações de `docs/FSD.md` com as novas mensagens e regras da seção Registrar)
3. `7447f3a` — `refactor(transacoes): extrair helpers puros de filtros e eliminar constantes duplicadas` (refatorar)

### O que foi refatorado (`7447f3a`)
- Exportada a constante `PAGINATION_ELLIPSIS` em `frontend/src/lib/pagination.ts` e reutilizada em `transactions-pagination.tsx` (eliminado literal `'…'` duplicado).
- Exportada a constante `MAX_SEARCH_LENGTH` e extraídas as funções puras `getCurrentPeriod()` e `resolveValidCategoryFilter()` em `frontend/src/lib/transaction-filters.ts`, removendo duplicação de leitura de mês/ano atuais em `transaction-filters-bar.tsx` e simplificando `effectiveFilters` em `transactions.tsx`.
- Nenhum teste foi alterado na etapa verde nem na etapa refatorar.

### Saída literal do commit vermelho (`27baa1b`)
Testes que já passaram no vermelho: 33 testes pré-existentes em `src/lib/format.test.ts` (funções `formatCurrency`, `formatSignedCurrency`, `formatTransactionAmount`, `formatCivilDate`, `getInitials` e `formatItemCount` de fases anteriores). Todos os 7 testes novos de `formatResultsRange` falharam e todas as 3 outras suítes tocadas falharam por módulos ausentes.

```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'vitest' run src/lib/format.test.ts src/lib/pagination.test.ts src/lib/transaction-filters.test.ts src/store/auth.test.ts

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend

 ❯ src/lib/pagination.test.ts (0 test)
 ❯ src/store/auth.test.ts (0 test)
 ❯ src/lib/transaction-filters.test.ts (0 test)
 ❯ src/lib/format.test.ts (40 tests | 7 failed) 11ms
   ❯ formatResultsRange (7)
     × formata página 1 (tamanho 10, total 1) como "1 a 1 | 1 resultado" 2ms
     × formata página 1 (tamanho 10, total 10) como "1 a 10 | 10 resultados" 0ms
     × formata página 1 (tamanho 10, total 27) como "1 a 10 | 27 resultados" 0ms
     × formata página 2 (tamanho 10, total 27) como "11 a 20 | 27 resultados" 0ms
     × formata página 3 (tamanho 10, total 27) como "21 a 27 | 27 resultados" 0ms
     × formata página 1 (tamanho 10, total 0) como "" 0ms
     × formata página 4 (tamanho 10, total 27) como "" 0ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 3 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/pagination.test.ts [ src/lib/pagination.test.ts ]
Error: Failed to resolve import "./pagination" from "src/lib/pagination.test.ts". Does the file exist?

 FAIL  src/lib/transaction-filters.test.ts [ src/lib/transaction-filters.test.ts ]
Error: Failed to resolve import "./transaction-filters" from "src/lib/transaction-filters.test.ts". Does the file exist?

 FAIL  src/store/auth.test.ts [ src/store/auth.test.ts ]
Error: Failed to resolve import "@/lib/transaction-filters" from "src/store/auth.test.ts". Does the file exist?

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 7 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/format.test.ts > formatResultsRange > formata página 1 (tamanho 10, total 1) como "1 a 1 | 1 resultado"
 FAIL  src/lib/format.test.ts > formatResultsRange > formata página 1 (tamanho 10, total 10) como "1 a 10 | 10 resultados"
 FAIL  src/lib/format.test.ts > formatResultsRange > formata página 1 (tamanho 10, total 27) como "1 a 10 | 27 resultados"
 FAIL  src/lib/format.test.ts > formatResultsRange > formata página 2 (tamanho 10, total 27) como "11 a 20 | 27 resultados"
 FAIL  src/lib/format.test.ts > formatResultsRange > formata página 3 (tamanho 10, total 27) como "21 a 27 | 27 resultados"
 FAIL  src/lib/format.test.ts > formatResultsRange > formata página 1 (tamanho 10, total 0) como ""
 FAIL  src/lib/format.test.ts > formatResultsRange > formata página 4 (tamanho 10, total 27) como ""
TypeError: formatResultsRange is not a function
 ❯ src/lib/format.test.ts:102:12

 Test Files  4 failed (4)
      Tests  7 failed | 33 passed (40)
   Start at  19:08:09
   Duration  545ms (environment 95%, import 2%, setup 1%, import 1%, worker 1%, tests 1%)
```

### Conferência no navegador (`navegador-teste`, backend e front em `npm run dev`)

| Cenário | Resultado | Observação |
|---|---|---|
| Filtros combinados (busca `"aluguel"` + Tipo `Saída` + Categoria `Moradia` + Período `Novembro/2026`) | OK | Retornou apenas `Aluguel Novembro` (`15/11/26`, `−R$ 2.200,00`, `1 a 1 \| 1 resultado`) |
| Filtro `"Sem categoria"` lista transações órfãs | OK | Após excluir categoria temporária, listou `Compra órfã 1` e `Compra órfã 2` (`1 a 2 \| 2 resultados`) |
| Mudar filtro volta à página 1 | OK | Na página 2 (`11 a 20 \| 26 resultados`), trocar categoria para `Sem categoria` voltou à página 1 |
| Rodapé e paginação com 25+ transações (26 transações) | OK | Exibiu `1 a 10 \| 26 resultados`, página 2 `11 a 20 \| 26 resultados`, botões `‹`/`›` desativados nos extremos |
| Excluir única transação da última página volta à anterior | OK | Em dez/2026 (21 itens), página 3 (`21 a 21 \| 21 resultados`) excluiu `Última página 3`, exibiu toast `"Transação excluída."` e voltou à página 2 (`11 a 20 \| 20 resultados`) |
| Estado vazio com filtros ativos | OK | Combinação sem resultado exibiu `"Nada encontrado para esses filtros."` + botão `Limpar filtros`, sem rodapé nem paginação |
| F5 mantém os filtros | OK | Reload em `/transacoes` preservou busca `"aluguel"`, Tipo `Saída`, Categoria `Moradia` e `Novembro/2026` |
| Isolamento 1: dois `isolatedContext` (`conta-a` e `conta-b`) ao mesmo tempo | OK | Conta A (`AA`, 21 itens em dez/2026) e Conta B (`BB`, `Cinema Conta B`, `1 a 1 \| 1 resultado`) sem nenhum dado cruzado |
| Isolamento 2: mesma aba — A filtra, sai por `"Sair da conta"`, B entra e volta 3x | OK | `financy.transactionFilters` virou `null` no logout; B abriu `/transacoes` no padrão (`Todos`/`Todas`/`Dezembro/2026`); voltar 3x manteve apenas `BB` |
| Isolamento 3: API com token de B (`deleteTransaction` e `transactions(filter)`) | OK | `deleteTransaction` com id de A retornou `NOT_FOUND` (transação de A intacta); `transactions(filter: { categoryId: <cat de A> })` retornou `items: [], total: 0` |
| Isolamento 4: URL limpa em `/transacoes` | OK | URL permaneceu `http://localhost:5173/transacoes` sem parâmetros nem ids ao filtrar, paginar e excluir |

### Verificações finais (saídas literais)

#### Backend (`backend/`)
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

 Test Files  27 passed (27)
      Tests  369 passed (369)
   Start at  19:20:08
   Duration  5.85s (tests 70%, import 28%, transform 2%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.ts tests/**/*.ts
Checking formatting...
All matched files use Prettier code style!
```

#### Frontend (`frontend/`)
```text
npm notice run financy-frontend@0.0.0 lint
npm notice run eslint .
npm notice run financy-frontend@0.0.0 typecheck
npm notice run tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend

 Test Files  13 passed (13)
      Tests  161 passed (161)
   Start at  19:20:20
   Duration  2.15s (environment 69%, import 22%, tests 5%, transform 3%, setup 1%, worker 1%)

npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3132 modules transformed.
dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-LiCAqBA0.css                              60.55 kB │ gzip:  11.17 kB
dist/assets/index-BzvNvj1_.js                              916.09 kB │ gzip: 279.28 kB
✓ built in 990ms

npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.{ts,tsx}
Checking formatting...
All matched files use Prettier code style!
```
