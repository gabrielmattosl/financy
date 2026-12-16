# Resultado F7 — Categorias (UI)

Branch: `feat/front-categorias`

## Bloco 1 — Regra de texto do front e página Categorias

### O que foi feito
- **Regra de texto no front (`frontend/src/lib/text-validation.ts`):** reproduzida a lógica do servidor (`backend/src/lib/text-validation.ts`, sem importar do backend) na ordem 1 a 6 da seção 6.1 do FSD com as mensagens da seção 6.2: normalização NFC/trim/espaços colapsados (`normalizeText`), vazio, borda, caracteres permitidos, sequência de sinais e tamanho (título obrigatório 1–40; descrição opcional até 120, vazia vira `null`). Exportado `categoryFormSchema` com título, descrição, ícone (lista de 16 em `CATEGORY_ICONS`) e cor (lista de 7 em `CATEGORY_COLORS`).
- **Formatação de contagem (`frontend/src/lib/format.ts`):** adicionada função pura `formatItemCount(count)` (`"1 item"` para 1; `"N itens"` para os demais valores).
- **Ajuste da revisão da F6 (`frontend/src/lib/constants.ts` e usos):** grupo `ERROR_MESSAGES` renomeado para `MESSAGES`, atualizando `apollo.ts`, `session.ts`, `sign-in.tsx` e `sign-up.tsx`.
- **GraphQL (`frontend/src/graphql/types.ts`, `frontend/src/graphql/categories.ts`):** tipos escritos à mão `Category`, `CategoriesOverview` e `CategoriesQueryData`, e operação `CATEGORIES_QUERY` consultando `categories`, `totalCategories`, `totalTransactions` e `mostUsed`.
- **Componentes compartilhados (`frontend/src/components/`):**
  - `category-icon.tsx` (`CategoryIcon`): círculo com fundo `light` e ícone `base` pelos mapas de `constants.ts`.
  - `category-tag.tsx` (`CategoryTag`): pílula arredondada com fundo `light` e texto `dark`.
- **Página `/categorias` (`frontend/src/pages/app/categories/`):**
  - `categories.tsx`: cabeçalho com título "Categorias", subtítulo "Organize suas transações por categorias" e botão **+ Nova categoria** (sem ação neste bloco), consulta `CATEGORIES_QUERY`, toast de `MESSAGES.internal` em erro de rede (ignorando `UNAUTHENTICATED` tratado pelo link global) e composição dos estados carregando, lista e vazio.
  - `category-summary-cards.tsx`: três cartões com `Card` do shadcn (`Total de categorias` com `tag`, `Total de transações` com `arrow-up-down`, `Categoria mais utilizada` com `piggy-bank` exibindo o título ou `"—"` se `mostUsed` for nulo).
  - `category-card.tsx`: grade responsiva (1 coluna no celular, 2 no `md`, 3 no `lg`), ícone circular, título, descrição opcional, `CategoryTag`, contagem de itens via `formatItemCount` e ações excluir (`trash`, `text-danger`) e editar (`square-pen`) com `aria-label`. Sem valor em reais.
  - `categories-skeleton.tsx`: skeleton para os 3 cartões de resumo e para a grade de cartões (6 itens).
  - `categories-empty-state.tsx`: estado vazio com ícone `tag`, texto `"Nenhuma categoria ainda."` e botão **+ Nova categoria**.
- **Seção "Registrar" do brief:** gravados os 3 registros em `docs/ERROS.md` (`[código]` F7, `[design]` F7, `[spec]` F7), atualizado `docs/DESIGN.md` (placeholder `"Ex.: Alimentação, Saúde, Transporte"` e padrão ícone maleta + cor azul no modal de categoria) e acrescentada a nota `"Sugestões cortadas por prazo (11.4)"` na seção 8.9 do `docs/FSD.md` sem apagar a tabela.

### Pacotes instalados
Nenhum pacote novo foi instalado no Bloco 1.

### Ciclo TDD (Bloco 1)
- **Vermelho (`84ffc4d`):** criados 27 testes em `frontend/src/lib/text-validation.test.ts` (toda a tabela do brief + casos extras e casos de controle válidos) e 4 testes de `formatItemCount` em `frontend/src/lib/format.test.ts`. Resultado: 2 suites falharam (`text-validation.test.ts` sem módulo e 4 testes de `formatItemCount` falhando com `TypeError: formatItemCount is not a function`), 86 testes já passavam:
  - `src/lib/format.test.ts` (29 de 33 testes): testes pré-existentes da F5 para `formatCurrency`, `formatSignedCurrency`, `formatTransactionAmount`, `formatCivilDate` e `getInitials` (não tocados).
  - `src/pages/auth/auth.schemas.test.ts` (21 testes): testes pré-existentes da F6 para schemas de autenticação (não tocados).
  - `src/store/auth.test.ts` (13 testes): testes pré-existentes da F6 para o store de sessão (não tocados).
  - `src/routes.test.tsx` (13 testes): testes pré-existentes das F5/F6 para rotas e 404 (não tocados).
  - `src/lib/session.test.ts` (6 testes): testes pré-existentes da F6 para `verifySession` (não tocados).
  - `src/components/nav-link.test.tsx` (2 testes): testes pré-existentes da F5 para `NavLink` (não tocados).
  - `src/lib/apollo.test.ts` (2 testes): testes pré-existentes da F6 para link de erro `UNAUTHENTICATED` (não tocados).
- **Verde (`90c16ec`):** implementação de `text-validation.ts`, `formatItemCount`, renomeação `ERROR_MESSAGES` → `MESSAGES`, query `CATEGORIES_QUERY`, componentes compartilhados e página `/categorias`. Todos os 117 testes passaram sem alterar nenhum teste do commit vermelho.
- **Refatorar (`5ac00ce`):** sem alterar comportamento nem testes:
  - `frontend/src/pages/app/categories/category-summary-cards.tsx`: extraído `SummaryStatCard` para eliminar a repetição de marcação entre os 3 cartões de resumo.
  - `frontend/src/pages/app/categories/categories-empty-state.tsx` e `categories.tsx`: extraído `CategoriesEmptyState` para manter a página apenas compondo componentes.

### Conferência no navegador com o backend (Bloco 1)
Conferência feita na revisão em 15/12:

| Verificação | Resultado |
|---|---|
| Cartões x API (conta com 3 categorias e 4 transações) | 3 / 4 / "Alimentação"; itens 3, 0 e 1 |
| Conta nova | 0 / 0 / "—" e "Nenhuma categoria ainda." |
| Isolamento 1 (dois navegadores) | nada de A em B em /, /categorias, /perfil e no cabeçalho |
| Isolamento 2 (troca sem recarregar) | no Bloco 2: botão "Sair da conta" antecipado da F9 |
| Isolamento 3 (id alheio pela API) | update/delete → NOT_FOUND; categoria de A intacta |
| Isolamento 4 (URL) | nenhuma rota com id |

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


 ❯ src/pages/auth/auth.schemas.test.ts [queued]

 Test Files 0 passed (8)
      Tests 0 passed (0)
   Start at 18:14:57
   Duration 604ms
 ✓ src/lib/format.test.ts (33 tests) 10ms

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/text-validation.test.ts [queued]
 ❯ src/pages/auth/auth.schemas.test.ts 0/21
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 0/13

 Test Files 1 passed (8)
      Tests 33 passed (67)
   Start at 18:14:57
   Duration 805ms
 ✓ src/pages/auth/auth.schemas.test.ts (21 tests) 11ms
 ✓ src/store/auth.test.ts (13 tests) 12ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts 0/6
 ❯ src/lib/text-validation.test.ts 0/27
 ❯ src/routes.test.tsx [queued]

 Test Files 3 passed (8)
      Tests 67 passed (102)
   Start at 18:14:57
   Duration 905ms
 ✓ src/lib/text-validation.test.ts (27 tests) 12ms
 ✓ src/lib/session.test.ts (6 tests) 15ms
 ✓ src/components/nav-link.test.tsx (2 tests) 79ms


 ❯ src/lib/apollo.test.ts 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 6 passed (8)
      Tests 102 passed (104)
   Start at 18:14:57
   Duration 1.11s
 ✓ src/lib/apollo.test.ts (2 tests) 5ms


 ❯ src/routes.test.tsx 0/13

 Test Files 7 passed (8)
      Tests 104 passed (117)
   Start at 18:14:57
   Duration 1.41s


 ❯ src/routes.test.tsx 1/13

 Test Files 7 passed (8)
      Tests 105 passed (117)
   Start at 18:14:57
   Duration 1.51s
 ✓ src/routes.test.tsx (13 tests) 200ms

 Test Files  8 passed (8)
      Tests  117 passed (117)
   Start at  18:14:57
   Duration  1.63s (environment 66%, import 24%, tests 5%, transform 5%, setup 1%)
```

#### `npm --prefix frontend run build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
transforming (1420) node_modules/lucide-react/dist/esm/icons/disc-2.mjs
✓ 3106 modules transformed.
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
dist/assets/index-C2LFCqGw.css                              49.34 kB │ gzip:   9.50 kB
dist/assets/index-BRbIRXr3.js                              847.57 kB │ gzip: 262.00 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 394ms
```

#### `cd frontend && npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```

#### `cd backend && npx prettier --check .`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```
