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
| Revisão — Isolamento 2 abas no mesmo `isolatedContext` (`revisao-f8-b1`) | OK | A entrou com `"Lembrar-me"`, buscou `"aluguel apto 302"` na aba 2, saiu na aba 1; aba 2 foi ao login mantendo o `sessionStorage` de A (`userId` de A), B entrou na aba 2 e `/transacoes` abriu com busca vazia e filtros no padrão (`Todos`/`Todas`/`Dezembro/2026`), sobrescrevendo o `sessionStorage` com o `userId` de B |
| Revisão — F5 mantém os filtros (mesma conta) | OK | Conta B buscou `"mercado central"` em `/transacoes`, recarregou (F5) e a busca permaneceu `"mercado central"` com `userId` de B no `sessionStorage` |
| Revisão — Isolamento 2 (mesma aba) | OK | Conta B filtrou `"mercado central"` e saiu por `"Sair da conta"` (`financy.transactionFilters` virou `null`); Conta A entrou na mesma aba e `/transacoes` abriu com busca vazia e filtros no padrão |

### Correção da revisão — Bloco 1 (filtros vinculados ao `userId`)
- `832939d` — `test(transacoes): vincular filtros persistidos ao userId` (vermelho)
- `0db4662` — `fix(transacoes): vincular filtros persistidos ao userId` (verde)

#### Saída literal do commit vermelho (`832939d`)
Testes que já passaram no vermelho: 11 testes pré-existentes em `src/lib/transaction-filters.test.ts` (`clearTransactionFilters` — 1 teste que só valida remoção da chave; `hasActiveTransactionFilters` — 7 testes; `buildTransactionFilterVariable` — 3 testes), cujas funções não foram alteradas. Todos os 10 testes de `readTransactionFilters`/`writeTransactionFilters` falharam.

```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'vitest' run src/lib/transaction-filters.test.ts

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend

 ❯ src/lib/transaction-filters.test.ts (21 tests | 10 failed) 23ms
   ❯ transaction-filters — leitura e gravação no sessionStorage (11)
     × devolve o padrão (mês e ano atuais, página 1, resto Todos) quando não há nada guardado 5ms
     × grava com o usuário A e lê com o usuário A preservando os filtros de A 2ms
     × grava com o usuário A e lê com o usuário B devolvendo o padrão 1ms
     × devolve o padrão quando o formato guardado é o antigo sem userId 6ms
     × devolve o padrão quando o valor guardado é inválido (página negativa) 1ms
     × devolve o padrão quando o valor guardado é inválido (texto inválido) 0ms
     × devolve o padrão quando o valor guardado é inválido (mês fora da faixa) 0ms
     × devolve o padrão quando o valor guardado é inválido (período incompleto (só mês)) 0ms
     × devolve o padrão quando o valor guardado é inválido (tipo inválido) 0ms
     × devolve o padrão quando o valor guardado é inválido (userId vazio) 1ms
     ✓ clearTransactionFilters apaga a chave do sessionStorage 1ms
   ✓ hasActiveTransactionFilters (7)
     ✓ considera o período padrão (mês atual) como filtro ativo 0ms
     ✓ retorna false quando todos os filtros estão limpos (inclusive período) 0ms
     ✓ retorna true quando há filtro ativo (busca preenchida) 0ms
     ✓ retorna true quando há filtro ativo (tipo filtrado) 0ms
     ✓ retorna true quando há filtro ativo (categoria filtrada) 0ms
     ✓ retorna true quando há filtro ativo (sem categoria) 0ms
     ✓ retorna true quando há filtro ativo (período específico) 0ms
   ✓ buildTransactionFilterVariable (3)
     ✓ envia uncategorized: true sem categoryId quando categoria é UNCATEGORIZED 1ms
     ✓ envia categoryId sem uncategorized quando categoria específica é selecionada 0ms
     ✓ retorna undefined quando nenhum filtro está ativo 0ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 10 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > devolve o padrão (mês e ano atuais, página 1, resto Todos) quando não há nada guardado
TypeError: now.getMonth is not a function
 ❯ getCurrentPeriod src/lib/transaction-filters.ts:70:16
     68| export function getCurrentPeriod(now = new Date()): { month: number; y…
     69|   return {
     70|     month: now.getMonth() + 1,
       |                ^
     71|     year: now.getFullYear(),
     72|   };
 ❯ getDefaultTransactionFilters src/lib/transaction-filters.ts:76:27
 ❯ readTransactionFilters src/lib/transaction-filters.ts:118:12
 ❯ src/lib/transaction-filters.test.ts:29:12

 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > grava com o usuário A e lê com o usuário A preservando os filtros de A
TypeError: now.getMonth is not a function
 ❯ getCurrentPeriod src/lib/transaction-filters.ts:70:16
 ❯ getDefaultTransactionFilters src/lib/transaction-filters.ts:76:27
 ❯ readTransactionFilters src/lib/transaction-filters.ts:131:10
 ❯ src/lib/transaction-filters.test.ts:51:12

 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > grava com o usuário A e lê com o usuário B devolvendo o padrão
TypeError: now.getMonth is not a function
 ❯ getCurrentPeriod src/lib/transaction-filters.ts:70:16
 ❯ getDefaultTransactionFilters src/lib/transaction-filters.ts:76:27
 ❯ readTransactionFilters src/lib/transaction-filters.ts:131:10
 ❯ src/lib/transaction-filters.test.ts:66:12

 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > devolve o padrão quando o formato guardado é o antigo sem userId
AssertionError: expected { search: 'aluguel apto 302', …(5) } to deeply equal { search: '', type: 'ALL', …(4) }

- Expected
+ Received

  {
-   "category": "ALL",
-   "month": 12,
-   "page": 1,
-   "search": "",
-   "type": "ALL",
+   "category": "cat-moradia",
+   "month": 11,
+   "page": 2,
+   "search": "aluguel apto 302",
+   "type": "EXPENSE",
    "year": 2026,
  }

 ❯ src/lib/transaction-filters.test.ts:85:58

 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > devolve o padrão quando o valor guardado é inválido (página negativa)
 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > devolve o padrão quando o valor guardado é inválido (texto inválido)
 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > devolve o padrão quando o valor guardado é inválido (mês fora da faixa)
 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > devolve o padrão quando o valor guardado é inválido (período incompleto (só mês))
 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > devolve o padrão quando o valor guardado é inválido (tipo inválido)
 FAIL  src/lib/transaction-filters.test.ts > transaction-filters — leitura e gravação no sessionStorage > devolve o padrão quando o valor guardado é inválido (userId vazio)
TypeError: now.getMonth is not a function
 ❯ getCurrentPeriod src/lib/transaction-filters.ts:70:16
 ❯ getDefaultTransactionFilters src/lib/transaction-filters.ts:76:27
 ❯ readTransactionFilters src/lib/transaction-filters.ts:131:10
 ❯ src/lib/transaction-filters.test.ts:128:12

 Test Files  1 failed (1)
      Tests  10 failed | 11 passed (21)
   Start at  19:42:05
   Duration  816ms (environment 80%, import 11%, transform 5%, tests 3%, worker 1%, setup 1%)
```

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
   Start at  20:13:09
   Duration  5.49s (tests 72%, import 26%, transform 2%)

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

 Test Files  16 passed (16)
      Tests  215 passed (215)
   Start at  20:13:21
   Duration  2.28s (environment 69%, import 23%, tests 4%, transform 2%, setup 1%, worker 1%)

npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3139 modules transformed.
dist/index.html                                              0.39 kB │ gzip:   0.27 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-DnNJIk6O.css                              60.83 kB │ gzip:  11.21 kB
dist/assets/index-BFzEYxQG.js                              924.76 kB │ gzip: 281.17 kB
✓ built in 883ms
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.{ts,tsx}
Checking formatting...
All matched files use Prettier code style!
```

## Bloco 2 — Modal de transação (criar e editar)

### Commits do ciclo TDD
1. `7b212c2` — `test(transacoes): testes de máscara de valor, data civil e schema do modal` (vermelho)
2. `178bcd3` — `feat(transacoes): modal de criar e editar transação` (verde)
3. `add5451` — `refactor(transacoes): extrair TransactionTypeToggle e tornar callbacks obrigatórios` (refatorar)

### O que foi refatorado (`add5451`)
- Extraído o componente `TransactionTypeToggle` (`frontend/src/pages/app/transactions/transaction-type-toggle.tsx`) com lista tipada `TYPE_OPTIONS`, eliminando JSX duplicado dos botões Despesa/Receita em `transaction-dialog.tsx`.
- Tornadas obrigatórias as props `onEdit` em `transactions-table.tsx` e `onCreateClick` em `transactions-empty-state.tsx`, removendo condicionais que só existiam antes do Bloco 2.
- Substituído o literal `10` pela constante nomeada `DECIMAL_BASE` em `frontend/src/lib/amount-input.ts`.
- Nenhum teste foi alterado na etapa verde nem na etapa refatorar.

### Saída literal do commit vermelho (`7b212c2`)
Testes que já passaram no vermelho: nenhum (0 passed; todas as 3 suítes novas falharam por módulos ausentes).

```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'vitest' run src/lib/amount-input.test.ts src/lib/dates.test.ts src/lib/transaction-validation.test.ts

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend

 ❯ src/lib/transaction-validation.test.ts (0 test)
 ❯ src/lib/dates.test.ts (0 test)
 ❯ src/lib/amount-input.test.ts (0 test)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 3 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/amount-input.test.ts [ src/lib/amount-input.test.ts ]
Error: Failed to resolve import "./amount-input" from "src/lib/amount-input.test.ts". Does the file exist?

 FAIL  src/lib/dates.test.ts [ src/lib/dates.test.ts ]
Error: Failed to resolve import "./dates" from "src/lib/dates.test.ts". Does the file exist?

 FAIL  src/lib/transaction-validation.test.ts [ src/lib/transaction-validation.test.ts ]
Error: Failed to resolve import "./transaction-validation" from "src/lib/transaction-validation.test.ts". Does the file exist?

 Test Files  3 failed (3)
      Tests  no tests
   Start at  20:00:20
   Duration  659ms (environment 98%, import 1%, worker 1%, transform 1%)
```

### Conferência no navegador (`navegador-teste`, backend e front em `npm run dev`)

| Cenário | Resultado | Observação |
|---|---|---|
| Criar Despesa e Receita | OK | `Almoço no restaurante` (`Saída`, `−R$ 45,90`) e `Salário dezembro` (`Entrada`, `+R$ 5.000,00`) salvas com toast `"Transação salva."`; em `/categorias`, `TOTAL DE TRANSAÇÕES` subiu para `2` e `Alimentação`/`Salário` para `1 item` cada |
| Editar transação | OK | Modal abriu como `"Editar transação"` preenchido (`Almoço no restaurante`, `16/12/26`, `45,90`, `Alimentação`); alterado para `Almoço executivo` e `52,50`, salvo com toast `"Transação salva."` |
| Editar transação sem categoria | OK | `Compra órfã` abriu com Categoria `"Selecione"`; clicar em Salvar mostrou `"Escolha uma categoria."` (`invalid="true"`, `role="alert"`); ao selecionar `Alimentação`, salvou e atualizou a linha |
| Máscara do valor (digitar, colar, apagar, teto) | OK | `1`→`0,01`, `2`→`0,12`, `3`→`1,23`; colar `"R$ 50,00"`→`50,00`; colar `"abc"`→`0,00`; apagar→`0,00`; `"20.000.000,00"` + `1` manteve `20.000.000,00` |
| Data padrão hoje | OK | Campo Data abriu preenchido com `2026-12-16` (data local do navegador, `min=2000-01-01`, `max=2100-12-31`) |
| Sem categorias | OK | Select desabilitado e link `"Crie uma categoria primeiro."` fechou o modal e navegou para `/categorias` |
| Botões desativados durante a ação | OK | Durante `CreateTransaction`, botões `Salvar` (com spinner) e `Fechar modal` ficaram `disabled` até a conclusão |
| Fechar por X, Esc e clique fora limpa | OK | Em todos os 3 modos, o modal fechou e ao reabrir voltou limpo (`0/100`, `0,00`, Despesa) |
| Isolamento 3 com `updateTransaction` (API com token de B) | OK | `updateTransaction` com id da transação de A (`Compra órfã`) usando token de B retornou `NOT_FOUND` (`"Registro não encontrado."`); transação de A permaneceu intacta (`Compra órfã`, `1990`, `EXPENSE`, `Alimentação`) |

### Pacotes instalados no Bloco 2
- Nenhum.
