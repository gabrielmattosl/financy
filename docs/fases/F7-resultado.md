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

---

## Bloco 2 — Modal de categoria, exclusão e botão "Sair da conta"

### O que foi feito
- **Componentes shadcn (`frontend/src/components/ui/`):** adicionados `dialog.tsx`, `alert-dialog.tsx` e `textarea.tsx` pela CLI do shadcn (`npx shadcn add dialog alert-dialog textarea --yes`), movidos de `frontend/@/components/ui/` para `frontend/src/components/ui/` com imports corrigidos para `@/lib/utils`, overlay em `bg-black/50` e textos em pt-BR. Nenhum pacote novo permaneceu instalado (`cn` removido imediatamente).
- **Operações GraphQL e tipos (`frontend/src/graphql/`):**
  - `create-category.ts` (`CREATE_CATEGORY_MUTATION`), `update-category.ts` (`UPDATE_CATEGORY_MUTATION`) e `delete-category.ts` (`DELETE_CATEGORY_MUTATION`).
  - `categories.ts`: exportado `CATEGORY_REFETCH_QUERIES` (`[CATEGORIES_QUERY, 'Transactions', 'Dashboard']`) usado por todas as mutações.
  - `types.ts`: adicionados `CategoryInput` e tipos de dados/variáveis das 3 mutações.
- **Constantes e códigos de erro (`frontend/src/lib/`):**
  - `constants.ts`: adicionadas mensagens `categoryDuplicate`, `notFound`, `categorySaved` e `categoryDeleted` em `MESSAGES`, além de `CATEGORY_ICON_LABELS` (16) e `CATEGORY_COLOR_LABELS` (7) para `aria-label`.
  - `graphql-errors.ts`: adicionados `categoryDuplicate` e `notFound` em `GRAPHQL_ERROR_CODES`.
  - `text-validation.ts`: especificados tipos de entrada nas sobrecargas de `buildTextSchema` e `buildDescriptionTextSchema` (`z.ZodType<Output, Input>`) para compatibilidade estrita com `zodResolver` e `useWatch`.
- **Modal de categoria (`frontend/src/pages/app/categories/category-dialog.tsx` e `category-appearance-pickers.tsx`):**
  - `Dialog` sem sugestões (cortadas na FSD 11.4), título `"Nova categoria"` / `"Editar categoria"`, subtítulo `"Organize suas transações com categorias"`, botão fechar `X` desativado enquanto salva e bloqueio de fechamento (`Esc`, clique fora) durante o envio.
  - Campos Título (placeholder `"Ex.: Alimentação, Saúde, Transporte"`, `maxLength` 40, contador `"N/40"`) e Descrição (opcional, `Textarea`, `maxLength` 120, contador `"N/120"`); ao atingir o limite (ou colar texto maior), borda e contador ficam em `danger` com a mensagem de "longo" da seção 6.2.
  - Seletores de Ícone (16 opções, padrão `BRIEFCASE_BUSINESS`, `aria-label` e `aria-pressed`) e Cor (7 opções, padrão `BLUE`, `aria-label` e `aria-pressed`), selecionado com borda `brand-base`.
  - Botão **Salvar** largura total com `disabled` + `Spinner` enquanto salva; React Hook Form + `zodResolver(categoryFormSchema)`; tratamento de `CATEGORY_DUPLICATE` no campo título, `VALIDATION` (`extensions.fields`) nos campos, `NOT_FOUND` e `INTERNAL` em toast; sucesso com toast `"Categoria salva."`, fechamento e atualização dos dados.
- **Exclusão (`frontend/src/pages/app/categories/delete-category-dialog.tsx` e `delete-category-message.ts`):**
  - Função pura `formatDeleteCategoryMessage(title, transactionCount)` tratando `N = 0`, `N = 1` (singular: `"A categoria "..." será removida. A 1 transação dela ficará sem categoria e não será apagada, então o saldo não muda. Para recategorizá-la, edite-a."`) e `N > 1` (plural do FSD 8.6).
  - `AlertDialog` com botões **Cancelar** e **Excluir categoria** (fundo `danger`, `Spinner`), ambos desativados enquanto exclui; botão da lixeira na linha do card desativado enquanto a confirmação está aberta ou excluindo; toast `"Categoria excluída."`.
- **Integração em `/categorias` (`frontend/src/pages/app/categories/categories.tsx`):** ligados botões **+ Nova categoria** (cabeçalho e estado vazio), editar e excluir dos cartões aos modais.
- **Botão "Sair da conta" antecipado da F9 (`frontend/src/pages/app/profile/profile.tsx`):** adicionado botão **Sair da conta** na variante `destructive-outline` do DESIGN chamando `useSignOut` (com `disabled` + `Spinner` enquanto executa). O restante do Perfil permanece na F9.

### Pacotes instalados
Nenhum pacote novo foi instalado no Bloco 2 (`frontend/package.json` e `frontend/package-lock.json` inalterados).

### Ciclo TDD (Bloco 2)
- **Vermelho (`2c6be67`):** criados `frontend/src/pages/app/categories/delete-category-message.test.ts` (3 casos em `it.each` para `N = 0, 1, 5`) e `frontend/src/pages/app/profile/profile.test.tsx` (1 teste clicando em "Sair da conta", verificando limpeza de sessão/storages e ida ao login). Resultado: 2 suítes falharam (`delete-category-message.test.ts` sem módulo e `profile.test.tsx` sem botão "Sair da conta"); os 117 testes que já passavam eram todos pré-existentes das F5, F6 e F7 Bloco 1 (não tocados): `format.test.ts` (33), `text-validation.test.ts` (27), `auth.schemas.test.ts` (21), `auth.test.ts` (13), `routes.test.tsx` (13), `session.test.ts` (6), `nav-link.test.tsx` (2) e `apollo.test.ts` (2).
- **Verde (`01980aa`):** implementação completa do Bloco 2 e do botão "Sair da conta". **Alteração em teste do commit vermelho (justificativa):** em `profile.test.tsx`, `useAuthStore.getState().setSession` havia sido chamado com objeto no commit vermelho, mas sua assinatura real é posicional (`setSession(token, user, remember)`); a chamada foi ajustada para `setSession(MOCK_TOKEN, MOCK_USER, true)` e o ocorrido registrado em `docs/ERROS.md`. Todos os 121 testes passaram.
- **Refatorar (`4dc6439`):** sem alterar comportamento nem testes:
  - `frontend/src/pages/app/categories/category-appearance-pickers.tsx` e `category-dialog.tsx`: extraído `CategoryAppearancePickers` para separar os seletores de ícone e cor do controle do formulário.
  - `frontend/src/graphql/categories.ts`, `category-dialog.tsx` e `delete-category-dialog.tsx`: centralizada a constante `CATEGORY_REFETCH_QUERIES`.
  - `category-dialog.tsx` e `delete-category-dialog.tsx`: substituída sombra arbitrária pelo token `shadow-overlay` do `@theme`.

#### Saída literal do Vitest no commit vermelho (`2c6be67`)
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 ❯ src/components/nav-link.test.tsx [queued]

 Test Files 0 passed (10)
      Tests 0 passed (0)
   Start at 10:28:48
   Duration 702ms
 ❯ src/pages/app/categories/delete-category-message.test.ts (0 test)

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/format.test.ts 1/33
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/text-validation.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/auth/auth.schemas.test.ts [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts [queued]

 Test Files 1 failed | 0 passed (10)
      Tests 1 passed (33)
   Start at 10:28:48
   Duration 803ms
 ✓ src/lib/format.test.ts (33 tests) 10ms
 ✓ src/pages/auth/auth.schemas.test.ts (21 tests) 12ms
 ✓ src/store/auth.test.ts (13 tests) 15ms


 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/text-validation.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 1 failed | 3 passed (10)
      Tests 67 passed (69)
   Start at 10:28:48
   Duration 903ms
 ✓ src/components/nav-link.test.tsx (2 tests) 86ms
 ✓ src/lib/text-validation.test.ts (27 tests) 12ms
 ✓ src/lib/session.test.ts (6 tests) 14ms



 ❯ src/lib/apollo.test.ts 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 1 failed | 6 passed (10)
      Tests 102 passed (104)
   Start at 10:28:48
   Duration 1.20s
 ✓ src/lib/apollo.test.ts (2 tests) 4ms



 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx 0/13

 Test Files 1 failed | 7 passed (10)
      Tests 104 passed (117)
   Start at 10:28:48
   Duration 1.40s



 ❯ src/pages/app/profile/profile.test.tsx 1/1
 ❯ src/routes.test.tsx 0/13

 Test Files 1 failed | 7 passed (10)
      Tests 1 failed | 104 passed (118)
   Start at 10:28:48
   Duration 1.51s
 ❯ src/pages/app/profile/profile.test.tsx (1 test | 1 failed) 83ms
   ❯ Profile — Sair da conta (1)
     × limpa a sessão e leva ao login ao clicar em "Sair da conta" 82ms
 ✓ src/routes.test.tsx (13 tests) 189ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/pages/app/categories/delete-category-message.test.ts [ src/pages/app/categories/delete-category-message.test.ts ]
Error: Failed to resolve import "./delete-category-message" from "src/pages/app/categories/delete-category-message.test.ts". Does the file exist?
  Plugin: vite:import-analysis
  File: /home/gabezin/projetos/financy/frontend/src/pages/app/categories/delete-category-message.test.ts:3:44
  1  |  import { describe, expect, it } from "vitest";
  2  |  import { formatDeleteCategoryMessage } from "./delete-category-message";
     |                                               ^
  3  |  describe("formatDeleteCategoryMessage", () => {
  4  |  	it.each([
 ❯ TransformPluginContext._formatLog node_modules/vite/dist/node/chunks/node.js:8835:39
 ❯ TransformPluginContext.error node_modules/vite/dist/node/chunks/node.js:8832:14
 ❯ resolveId node_modules/vite/dist/node/chunks/node.js:27797:18
 ❯ node_modules/vite/dist/node/chunks/node.js:27896:23
 ❯ TransformPluginContext.transform node_modules/vite/dist/node/chunks/node.js:27869:4
 ❯ EnvironmentPluginContainer.transform node_modules/vite/dist/node/chunks/node.js:8601:14
 ❯ loadAndTransform node_modules/vite/dist/node/chunks/node.js:19099:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/pages/app/profile/profile.test.tsx > Profile — Sair da conta > limpa a sessão e leva ao login ao clicar em "Sair da conta"
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name `/sair da conta/i`

Here are the accessible roles:

  banner:

  Name "":
  <header
    class="sticky top-0 z-10 border-b border-gray-200 bg-white"
  />

  --------------------------------------------------
  link:

  Name "Financy":
  <a
    aria-label="Financy"
    class="focus-visible:ring-brand-base rounded-md focus-visible:ring-2 focus-visible:outline-none"
    data-discover="true"
    href="/"
  />

  Name "Dashboard":
  <a
    class="focus-visible:ring-brand-base data-[current=true]:text-brand-base rounded-md px-1 py-1 text-sm font-medium text-gray-600 transition-colors hover:text-gray-800 focus-visible:ring-2 focus-visible:outline-none data-[current=true]:font-semibold"
    data-current="false"
    data-discover="true"
    href="/"
  />

  Name "Transações":
  <a
    class="focus-visible:ring-brand-base data-[current=true]:text-brand-base rounded-md px-1 py-1 text-sm font-medium text-gray-600 transition-colors hover:text-gray-800 focus-visible:ring-2 focus-visible:outline-none data-[current=true]:font-semibold"
    data-current="false"
    data-discover="true"
    href="/transacoes"
  />

  Name "Categorias":
  <a
    class="focus-visible:ring-brand-base data-[current=true]:text-brand-base rounded-md px-1 py-1 text-sm font-medium text-gray-600 transition-colors hover:text-gray-800 focus-visible:ring-2 focus-visible:outline-none data-[current=true]:font-semibold"
    data-current="false"
    data-discover="true"
    href="/categorias"
  />

  Name "Perfil":
  <a
    aria-label="Perfil"
    class="focus-visible:ring-brand-base rounded-full focus-visible:ring-2 focus-visible:outline-none"
    data-discover="true"
    href="/perfil"
  />

  --------------------------------------------------
  img:

  Name "Financy":
  <img
    alt="Financy"
    class="h-8 w-auto"
    src="/src/assets/Logo.svg"
  />

  --------------------------------------------------
  navigation:

  Name "Principal":
  <nav
    aria-label="Principal"
    class="hidden items-center gap-6 md:flex"
  />

  --------------------------------------------------
  button:

  Name "Menu de navegação":
  <button
    aria-expanded="false"
    aria-haspopup="menu"
    aria-label="Menu de navegação"
    class="group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 border-input bg-white text-gray-700 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5"
    data-size="sm"
    data-slot="dropdown-menu-trigger"
    data-state="closed"
    data-variant="outline"
    id="radix-_r_0_"
    type="button"
  />

  --------------------------------------------------
  main:

  Name "":
  <main
    class="max-w-content mx-auto px-6 py-6"
  />

  --------------------------------------------------
  heading:

  Name "Perfil":
  <h1
    class="text-2xl font-bold text-gray-800"
  />

  --------------------------------------------------

Ignored nodes: comments, script, style
<body>
  <div>
    <div
      class="min-h-screen bg-gray-100"
    >
      <header
        class="sticky top-0 z-10 border-b border-gray-200 bg-white"
      >
        <div
          class="max-w-content mx-auto flex h-16 items-center justify-between px-6"
        >
          <a
            aria-label="Financy"
            class="focus-visible:ring-brand-base rounded-md focus-visible:ring-2 focus-visible:outline-none"
            data-discover="true"
            href="/"
          >
            <img
              alt="Financy"
              class="h-8 w-auto"
              src="/src/assets/Logo.svg"
            />
          </a>
          <nav
            aria-label="Principal"
            class="hidden items-center gap-6 md:flex"
          >
            <a
              class="focus-visible:ring-brand-base data-[current=true]:text-brand-base rounded-md px-1 py-1 text-sm font-medium text-gray-600 transition-colors hover:text-gray-800 focus-visible:ring-2 focus-visible:outline-none data-[current=true]:font-semibold"
              data-current="false"
              data-discover="true"
              href="/"
            >
              Dashboard
            </a>
            <a
              class="focus-visible:ring-brand-base data-[current=true]:text-brand-base rounded-md px-1 py-1 text-sm font-medium text-gray-600 transition-colors hover:text-gray-800 focus-visible:ring-2 focus-visible:outline-none data-[current=true]:font-semibold"
              data-current="false"
              data-discover="true"
              href="/transacoes"
            >
              Transações
            </a>
            <a
              class="focus-visible:ring-brand-base data-[current=true]:text-brand-base rounded-md px-1 py-1 text-sm font-medium text-gray-600 transition-colors hover:text-gray-800 focus-visible:ring-2 focus-visible:outline-none data-[current=true]:font-semibold"
              data-current="false"
              data-discover="true"
              href="/categorias"
            >
              Categorias
            </a>
          </nav>
          <div
            class="flex items-center gap-3"
          >
            <div
              class="md:hidden"
            >
              <button
                aria-expanded="false"
                aria-haspopup="menu"
                aria-label="Menu de navegação"
                class="group/button inline-flex shrink-0 items-center justify-center border bg-clip-padding font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 border-input bg-white text-gray-700 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5"
                data-size="sm"
                data-slot="dropdown-menu-trigger"
                data-state="closed"
                data-variant="outline"
                id="radix-_r_0_"
                type="button"
              >
                Menu
                <svg
                  aria-hidden="true"
                  class="lucide lucide-chevron-down size-4"
                  fill="none"
                  height="24"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                  width="24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="m6 9 6 6 6-6"
                  />
                </svg>
              </button>
            </div>
            <a
              aria-label="Perfil"
              class="focus-visible:ring-brand-base rounded-full focus-visible:ring-2 focus-visible:outline-none"
              data-discover="true"
              href="/perfil"
            >
              <span
                class="group/avatar after:border-border relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten"
                data-size="default"
                data-slot="avatar"
              >
                <span
                  class="flex size-full items-center justify-center rounded-full text-sm group-data-[size=sm]/avatar:text-xs bg-gray-200 font-medium text-gray-800"
                  data-slot="avatar-fallback"
                />
              </span>
            </a>
          </div>
        </div>
      </header>
      <main
        class="max-w-content mx-auto px-6 py-6"
      >
        <h1
          class="text-2xl font-bold text-gray-800"
        >
          Perfil
        </h1>
      </main>
    </div>
  </div>
</body>
 ❯ Object.getElementError node_modules/@testing-library/dom/dist/config.js:37:19
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:76:38
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:52:17
 ❯ node_modules/@testing-library/dom/dist/query-helpers.js:95:19
 ❯ src/pages/app/profile/profile.test.tsx:53:34
     51|     );
     52|
     53|     const signOutButton = screen.getByRole('button', { name: /sair da …
       |                                  ^
     54|     fireEvent.click(signOutButton);
     55|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed | 8 passed (10)
      Tests  1 failed | 117 passed (118)
   Start at  10:28:48
   Duration  1.68s (environment 66%, import 25%, tests 4%, transform 4%, setup 1%)
```

### Conferência no navegador com o backend (Bloco 2 e Isolamento entre contas)
**Não verificado.** Os servidores de desenvolvimento subiram normalmente (`backend` na porta `4000` e `frontend` na porta `5173`), mas a conexão com o Google Chrome via MCP `chrome_devtools` falhou por ausência de depuração remota ativa (`Could not find DevToolsActivePort for chrome at /home/gabezin/.config/google-chrome/DevToolsActivePort (ENOENT)`). Os aceites de navegador do Bloco 2 e dos 4 itens de isolamento (incluindo o item 2 com "Sair da conta") permanecem marcados como **não verificado** no `docs/STATUS.md`, e a F7 **não** está marcada como pronta para PR.

| Verificação | Resultado |
|---|---|
| Criar categoria (padrão maleta + azul, toast, grade e resumo) | Não verificado |
| Editar categoria (campos preenchidos, atualização) | Não verificado |
| Título duplicado com outra caixa/acento ("Agua" x "Água") no campo | Não verificado |
| Contador vermelho aos 40 caracteres e mensagem de longo | Não verificado |
| Excluir categoria com transações (N certo, lixeira desativada, `transactions(filter: { uncategorized: true })`) | Não verificado |
| Botões desativados com spinner durante ações | Não verificado |
| Isolamento 1 (dois navegadores separados) | Não verificado |
| Isolamento 2 (mesmo navegador, troca sem recarregar via "Sair da conta") | Não verificado |
| Isolamento 3 (API com id alheio → `NOT_FOUND`) | Não verificado |
| Isolamento 4 (URL sem id de registro) | Não verificado |

### Saídas literais das verificações finais (Bloco 2)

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


 ❯ src/components/nav-link.test.tsx [queued]

 Test Files 0 passed (10)
      Tests 0 passed (0)
   Start at 10:33:52
   Duration 702ms
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 4ms
 ✓ src/lib/format.test.ts (33 tests) 12ms

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/text-validation.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/auth/auth.schemas.test.ts 0/21
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts [queued]

 Test Files 2 passed (10)
      Tests 36 passed (57)
   Start at 10:33:52
   Duration 903ms
 ✓ src/pages/auth/auth.schemas.test.ts (21 tests) 11ms
 ✓ src/store/auth.test.ts (13 tests) 12ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/text-validation.test.ts 0/27
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 4 passed (10)
      Tests 70 passed (99)
   Start at 10:33:52
   Duration 1.00s
 ✓ src/lib/text-validation.test.ts (27 tests) 11ms
 ✓ src/lib/session.test.ts (6 tests) 15ms
 ✓ src/components/nav-link.test.tsx (2 tests) 86ms


 ❯ src/lib/apollo.test.ts 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 7 passed (10)
      Tests 105 passed (107)
   Start at 10:33:52
   Duration 1.20s
 ✓ src/lib/apollo.test.ts (2 tests) 6ms


 ❯ src/pages/app/profile/profile.test.tsx 0/1
 ❯ src/routes.test.tsx [queued]

 Test Files 8 passed (10)
      Tests 107 passed (108)
   Start at 10:33:52
   Duration 1.50s


 ❯ src/pages/app/profile/profile.test.tsx 1/1
 ❯ src/routes.test.tsx 0/13

 Test Files 8 passed (10)
      Tests 108 passed (121)
   Start at 10:33:52
   Duration 1.60s
 ✓ src/pages/app/profile/profile.test.tsx (1 test) 105ms
 ✓ src/routes.test.tsx (13 tests) 194ms

 Test Files  10 passed (10)
      Tests  121 passed (121)
   Start at  10:33:52
   Duration  1.72s (environment 67%, import 25%, tests 5%, transform 2%, setup 1%, worker 1%)
```

#### `npm --prefix frontend run build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...

transforming (708) node_modules/optimism/lib/entry.js
transforming (2538) node_modules/lucide-react/dist/esm/icons/square-chevrons-rig
transforming (2539) node_modules/lucide-react/dist/esm/icons/square-chevrons-up.
✓ 3118 modules transformed.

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
dist/assets/index-MwkeJ_zB.css                              55.39 kB │ gzip:  10.37 kB
dist/assets/index-B5KUijfl.js                              870.89 kB │ gzip: 267.94 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 477ms
```

#### `cd frontend && npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```

#### `npm --prefix backend run lint`
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
```

#### `npm --prefix backend run typecheck`
```text
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
```

#### `npm --prefix backend test`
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
   Start at 10:34:08
   Duration 102ms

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
   Start at 10:34:08
   Duration 303ms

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
   Start at 10:34:08
   Duration 503ms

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
   Start at 10:34:08
   Duration 603ms
 ✓ tests/unit/password.test.ts (4 tests) 500ms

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
   Start at 10:34:08
   Duration 803ms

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
   Start at 10:34:08
   Duration 904ms

 ❯ tests/integration/app.test.ts [queued]
 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/graphql.test.ts 1/8
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21

 Test Files 1 passed (27)
      Tests 5 passed (136)
   Start at 10:34:08
   Duration 1.00s
 ✓ tests/integration/graphql.test.ts (8 tests) 221ms

 ❯ tests/integration/app.test.ts [queued]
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
      Tests 12 passed (136)
   Start at 10:34:08
   Duration 1.20s

 ❯ tests/integration/app.test.ts [queued]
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

 Test Files 2 passed (27)
      Tests 12 passed (181)
   Start at 10:34:08
   Duration 1.50s
 ✓ tests/unit/category-validation.test.ts (45 tests) 22ms
 ✓ tests/integration/app.test.ts (7 tests) 69ms

 ❯ tests/integration/app.test.ts 7/7
 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/env.test.ts [queued]

 Test Files 4 passed (27)
      Tests 64 passed (188)
   Start at 10:34:08
   Duration 1.70s

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/env.test.ts 0/11
 ❯ tests/unit/transaction-validation.test.ts [queued]

 Test Files 4 passed (27)
      Tests 64 passed (199)
   Start at 10:34:08
   Duration 1.81s
 ✓ tests/unit/env.test.ts (11 tests) 19ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/env.test.ts 11/11
 ❯ tests/unit/transaction-validation.test.ts [queued]

 Test Files 5 passed (27)
      Tests 75 passed (199)
   Start at 10:34:08
   Duration 1.91s
 ✓ tests/unit/transaction-validation.test.ts (41 tests) 23ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/context.test.ts [queued]
 ❯ tests/unit/transaction-validation.test.ts 41/41

 Test Files 6 passed (27)
      Tests 116 passed (240)
   Start at 10:34:08
   Duration 2.11s
 ✓ tests/unit/dates.test.ts (28 tests) 13ms
 ✓ tests/unit/context.test.ts (19 tests) 15ms

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 0/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 0/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/context.test.ts 19/19
 ❯ tests/unit/format-error.test.ts [queued]

 Test Files 8 passed (27)
      Tests 163 passed (287)
   Start at 10:34:08
   Duration 2.41s

 ❯ tests/integration/auth-context.test.ts 0/9
 ❯ tests/integration/auth.test.ts 1/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 1/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 0/15
 ❯ tests/integration/transaction.test.ts 0/21
 ❯ tests/unit/auth-validation.test.ts [queued]
 ❯ tests/unit/format-error.test.ts [queued]

 Test Files 8 passed (27)
      Tests 165 passed (287)
   Start at 10:34:08
   Duration 2.51s
 ✓ tests/integration/auth-context.test.ts (9 tests) 1733ms
 ✓ tests/unit/format-error.test.ts (10 tests) 12ms

 ❯ tests/integration/auth-context.test.ts 9/9
 ❯ tests/integration/auth.test.ts 4/14
 ❯ tests/integration/category-overview.test.ts 0/12
 ❯ tests/integration/category.test.ts 0/24
 ❯ tests/integration/dashboard.test.ts 2/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 0/10
 ❯ tests/integration/transaction-list.test.ts 1/15
 ❯ tests/integration/transaction.test.ts 1/21
 ❯ tests/unit/auth-validation.test.ts [queued]
 ❯ tests/unit/format-error.test.ts 10/10

 Test Files 10 passed (27)
      Tests 190 passed (297)
   Start at 10:34:08
   Duration 2.61s
 ✓ tests/unit/auth-validation.test.ts (20 tests) 21ms
 ✓ tests/integration/profile.test.ts (10 tests) 1880ms

 ❯ tests/integration/auth.test.ts 8/14
 ❯ tests/integration/category-overview.test.ts 3/12
 ❯ tests/integration/category.test.ts 7/24
 ❯ tests/integration/dashboard.test.ts 2/14
 ❯ tests/integration/prisma.test.ts 0/5
 ❯ tests/integration/profile.test.ts 10/10
 ❯ tests/integration/transaction-list.test.ts 2/15
 ❯ tests/integration/transaction.test.ts 2/21
 ❯ tests/unit/auth-validation.test.ts 20/20
 ❯ tests/unit/dashboard-validation.test.ts [queued]
 ❯ tests/unit/format-error.test.ts 10/10

 Test Files 12 passed (27)
      Tests 236 passed (317)
   Start at 10:34:08
   Duration 2.71s
 ✓ tests/integration/category.test.ts (24 tests) 1969ms
 ✓ tests/integration/category-overview.test.ts (12 tests) 1986ms
 ✓ tests/unit/dashboard-validation.test.ts (12 tests) 11ms

 ❯ tests/integration/auth.test.ts 8/14
 ❯ tests/integration/category-overview.test.ts 12/12
 ❯ tests/integration/category.test.ts 24/24
 ❯ tests/integration/dashboard.test.ts 3/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 3/15
 ❯ tests/integration/transaction.test.ts 2/21
 ❯ tests/unit/dashboard-validation.test.ts 12/12
 ❯ tests/unit/jwt.test.ts [queued]
 ❯ tests/unit/logger.test.ts [queued]
 ❯ tests/unit/validation-rules.test.ts [queued]

 Test Files 15 passed (27)
      Tests 277 passed (329)
   Start at 10:34:08
   Duration 2.91s
 ✓ tests/unit/logger.test.ts (2 tests) 8ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 15ms
 ✓ tests/unit/jwt.test.ts (7 tests) 15ms


 ❯ tests/integration/auth.test.ts 9/14
 ❯ tests/integration/dashboard.test.ts 4/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 4/15
 ❯ tests/integration/transaction.test.ts 3/21
 ❯ tests/unit/auth-guard.test.ts [queued]
 ❯ tests/unit/transaction-filter-validation.test.ts [queued]
 ❯ tests/unit/transaction-service.test.ts [queued]

 Test Files 18 passed (27)
      Tests 297 passed (345)
   Start at 10:34:08
   Duration 3.01s
 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/integration/auth.test.ts (14 tests) 2210ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 7ms
 ✓ tests/unit/transaction-filter-validation.test.ts (17 tests) 10ms


 ❯ tests/integration/dashboard.test.ts 5/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 5/15
 ❯ tests/integration/transaction.test.ts 5/21
 ❯ tests/unit/transaction-service.test.ts [queued]

 Test Files 22 passed (27)
      Tests 328 passed (367)
   Start at 10:34:08
   Duration 3.11s


 ❯ tests/integration/dashboard.test.ts 6/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 6/15
 ❯ tests/integration/transaction.test.ts 6/21
 ❯ tests/unit/transaction-service.test.ts [queued]

 Test Files 22 passed (27)
      Tests 331 passed (367)
   Start at 10:34:08
   Duration 3.21s
 ✓ tests/unit/transaction-service.test.ts (2 tests) 6ms


 ❯ tests/integration/dashboard.test.ts 7/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 7/15
 ❯ tests/integration/transaction.test.ts 8/21

 Test Files 23 passed (27)
      Tests 337 passed (369)
   Start at 10:34:08
   Duration 3.31s


 ❯ tests/integration/dashboard.test.ts 9/14
 ❯ tests/integration/prisma.test.ts 1/5
 ❯ tests/integration/transaction-list.test.ts 9/15
 ❯ tests/integration/transaction.test.ts 10/21

 Test Files 23 passed (27)
      Tests 343 passed (369)
   Start at 10:34:08
   Duration 3.51s


 ❯ tests/integration/dashboard.test.ts 12/14
 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction-list.test.ts 11/15
 ❯ tests/integration/transaction.test.ts 11/21

 Test Files 23 passed (27)
      Tests 350 passed (369)
   Start at 10:34:08
   Duration 3.61s
 ✓ tests/integration/dashboard.test.ts (14 tests) 2691ms
 ✓ tests/integration/transaction-list.test.ts (15 tests) 2753ms


 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction.test.ts 14/21

 Test Files 25 passed (27)
      Tests 359 passed (369)
   Start at 10:34:08
   Duration 3.81s


 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction.test.ts 15/21

 Test Files 25 passed (27)
      Tests 360 passed (369)
   Start at 10:34:08
   Duration 3.91s


 ❯ tests/integration/prisma.test.ts 2/5
 ❯ tests/integration/transaction.test.ts 17/21

 Test Files 25 passed (27)
      Tests 362 passed (369)
   Start at 10:34:08
   Duration 4.11s


 ❯ tests/integration/prisma.test.ts 3/5
 ❯ tests/integration/transaction.test.ts 18/21

 Test Files 25 passed (27)
      Tests 364 passed (369)
   Start at 10:34:08
   Duration 4.21s
 ✓ tests/integration/transaction.test.ts (21 tests) 3315ms


 ❯ tests/integration/prisma.test.ts 4/5

 Test Files 26 passed (27)
      Tests 368 passed (369)
   Start at 10:34:08
   Duration 4.71s
 ✓ tests/integration/prisma.test.ts (5 tests) 4569ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1318ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 1371ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 713ms
     ✓ permite o mesmo titleKey para usuários diferentes 589ms
     ✓ recusa categoria de usuário inexistente com P2003 578ms

 Test Files  27 passed (27)
      Tests  369 passed (369)
   Start at  10:34:08
   Duration  4.78s (tests 71%, import 26%, transform 2%)
```

#### `npm --prefix backend run build`
```text
npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

#### `cd backend && npx prettier --check .`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```


---

## Revisão do Bloco 2 — Correções e conferência no navegador

### O que foi corrigido
1. **Isolamento no cache de voltar/avançar (bfcache) (`frontend/src/lib/session-sync.ts`, `frontend/src/main.tsx`):** criada `registerSessionSync()`, chamada uma vez ao iniciar o app em `main.tsx`, que recarrega a página no evento `pageshow` quando `event.persisted === true`.
2. **Sincronização de sessão entre abas (`frontend/src/lib/session-sync.ts`):** na mesma função `registerSessionSync()`, recarrega a página no evento `storage` quando `event.key === SESSION_STORAGE_KEY`.
3. **Limpeza de toasts ao sair (`frontend/src/lib/use-sign-out.ts`):** adicionada chamada `toast.dismiss()` em `useSignOut` para que nenhum aviso da conta anterior permaneça na tela após a troca de conta.
4. **Atualização do cache do Apollo sem avisos no console (`frontend/src/graphql/categories.ts`, `category-dialog.tsx`, `delete-category-dialog.tsx`, `docs/FSD.md` 8.0):** `CATEGORY_REFETCH_QUERIES` restrito a `[CATEGORIES_QUERY]` e adicionada `evictCategoryRelatedQueries(cache)` no `update` das 3 mutações (`cache.evict({ fieldName: 'transactions' })`, `cache.evict({ fieldName: 'dashboard' })` e `cache.gc()`). Regra atualizada na seção 8.0 do `docs/FSD.md`.
5. **Frase de exclusão com 1 transação no FSD (`docs/FSD.md` 8.6):** acrescentada a frase de `N = 1` de `delete-category-message.ts` à seção 8.6 do FSD e conferida com `grep` no código e no FSD.
6. **Regras novas no `AGENTS.md`:** adicionadas as regras aprovadas pelo usuário no "Checklist de estilo" (toda mensagem nova entra no FSD no mesmo commit e é conferida com `grep`) e no passo 1 de "Fim de toda sessão" (conferência no navegador usando o servidor MCP `navegador-teste` com `isolatedContext` diferentes por conta).

### Ciclo TDD (revisão do Bloco 2)
- **Vermelho (`7f36784`):** criados 4 testes em `frontend/src/lib/session-sync.test.ts` (`pageshow` com `persisted: true/false` e `storage` com `SESSION_STORAGE_KEY` e outra chave, com stub de `window.location.reload`) e ampliado `frontend/src/pages/app/profile/profile.test.tsx` para exigir `toast.dismiss()` ao clicar em "Sair da conta". Resultado: 2 suítes falharam (`session-sync.test.ts` sem módulo e `profile.test.tsx` com `toast.dismiss` chamado 0 vezes); os 120 testes que já passavam eram todos pré-existentes (não tocados): `format.test.ts` (33), `text-validation.test.ts` (27), `auth.schemas.test.ts` (21), `auth.test.ts` (13), `routes.test.tsx` (13), `session.test.ts` (6), `delete-category-message.test.ts` (3), `nav-link.test.tsx` (2) e `apollo.test.ts` (2).
- **Verde (`ca497c4`):** implementação de `session-sync.ts`, chamada em `main.tsx`, `toast.dismiss()` em `use-sign-out.ts` e `evictCategoryRelatedQueries` em `categories.ts`, `category-dialog.tsx` e `delete-category-dialog.tsx`. Todos os 125 testes passaram sem alterar nenhum teste do commit vermelho.
- **Refatorar:** não houve necessidade de refatoração adicional após revisão do checklist de estilo (código mínimo, puro e sem duplicação).

#### Saída literal do Vitest no commit vermelho (`7f36784`)
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend


 Test Files 0 passed (11)
      Tests 0 passed (0)
   Start at 18:03:47
   Duration 905ms

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/format.test.ts [queued]
 ❯ src/lib/session-sync.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/text-validation.test.ts [queued]
 ❯ src/pages/app/categories/delete-category-message.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/auth/auth.schemas.test.ts [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts [queued]

 Test Files 0 passed (11)
      Tests 0 passed (0)
   Start at 18:03:47
   Duration 1.11s
 ❯ src/lib/session-sync.test.ts (0 test)
 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 5ms
 ✓ src/lib/format.test.ts (33 tests) 8ms


 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/text-validation.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/pages/auth/auth.schemas.test.ts 0/21
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts [queued]

 Test Files 1 failed | 2 passed (11)
      Tests 36 passed (57)
   Start at 18:03:47
   Duration 1.21s
 ✓ src/store/auth.test.ts (13 tests) 19ms
 ✓ src/pages/auth/auth.schemas.test.ts (21 tests) 26ms


 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/lib/text-validation.test.ts [queued]
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 1 failed | 4 passed (11)
      Tests 70 passed (72)
   Start at 18:03:47
   Duration 1.31s
 ✓ src/lib/text-validation.test.ts (27 tests) 13ms
 ✓ src/lib/session.test.ts (6 tests) 10ms
 ✓ src/components/nav-link.test.tsx (2 tests) 95ms



 ❯ src/lib/apollo.test.ts 0/2
 ❯ src/pages/app/profile/profile.test.tsx [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 1 failed | 7 passed (11)
      Tests 105 passed (107)
   Start at 18:03:47
   Duration 1.61s
 ✓ src/lib/apollo.test.ts (2 tests) 5ms



 ❯ src/pages/app/profile/profile.test.tsx 0/1
 ❯ src/routes.test.tsx [queued]

 Test Files 1 failed | 8 passed (11)
      Tests 107 passed (108)
   Start at 18:03:47
   Duration 1.91s



 ❯ src/pages/app/profile/profile.test.tsx 1/1
 ❯ src/routes.test.tsx 0/13

 Test Files 1 failed | 8 passed (11)
      Tests 1 failed | 107 passed (121)
   Start at 18:03:47
   Duration 2.01s
 ❯ src/pages/app/profile/profile.test.tsx (1 test | 1 failed) 117ms
   ❯ Profile — Sair da conta (1)
     × limpa a sessão, dispensa toasts e leva ao login ao clicar em "Sair da conta" 116ms

 ❯ src/routes.test.tsx 2/13

 Test Files 2 failed | 8 passed (11)
      Tests 1 failed | 109 passed (121)
   Start at 18:03:47
   Duration 2.11s
 ✓ src/routes.test.tsx (13 tests) 214ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/lib/session-sync.test.ts [ src/lib/session-sync.test.ts ]
Error: Failed to resolve import "@/lib/session-sync" from "src/lib/session-sync.test.ts". Does the file exist?
  Plugin: vite:import-analysis
  File: /home/gabezin/projetos/financy/frontend/src/lib/session-sync.test.ts:3:36
  1  |  import { afterEach, describe, expect, it, vi } from "vitest";
  2  |  import { registerSessionSync } from "@/lib/session-sync";
     |                                       ^
  3  |  import { SESSION_STORAGE_KEY } from "@/store/auth";
  4  |  function stubLocationReload() {
 ❯ TransformPluginContext._formatLog node_modules/vite/dist/node/chunks/node.js:8835:39
 ❯ TransformPluginContext.error node_modules/vite/dist/node/chunks/node.js:8832:14
 ❯ resolveId node_modules/vite/dist/node/chunks/node.js:27797:18
 ❯ node_modules/vite/dist/node/chunks/node.js:27896:23
 ❯ TransformPluginContext.transform node_modules/vite/dist/node/chunks/node.js:27869:4
 ❯ EnvironmentPluginContainer.transform node_modules/vite/dist/node/chunks/node.js:8601:14
 ❯ loadAndTransform node_modules/vite/dist/node/chunks/node.js:19099:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/pages/app/profile/profile.test.tsx > Profile — Sair da conta > limpa a sessão, dispensa toasts e leva ao login ao clicar em "Sair da conta"
AssertionError: expected "Mock" to be called 1 times, but got 0 times
 ❯ src/pages/app/profile/profile.test.tsx:61:24
     59|
     60|     expect(screen.getByRole('heading', { name: 'Fazer login' })).toBeT…
     61|     expect(dismissSpy).toHaveBeenCalledTimes(1);
       |                        ^
     62|     expect(useAuthStore.getState().token).toBeNull();
     63|     expect(useAuthStore.getState().user).toBeNull();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed | 9 passed (11)
      Tests  1 failed | 120 passed (121)
   Start at  18:03:47
   Duration  2.19s (environment 70%, import 20%, transform 5%, tests 4%, setup 1%)
```

### Conferência no navegador com `navegador-teste` (Bloco 2 e Isolamento entre contas)
Executada com `npm --prefix backend run dev` (porta `4000`) e `npm --prefix frontend run dev` (porta `5173`) via servidor MCP `navegador-teste`, usando contextos isolados (`conta-a`, `conta-b` e `conta-multi`).

| Verificação | Resultado |
|---|---|
| Criar categoria (padrão maleta + azul, toast, grade, resumo e console limpo) | Passou — criada "Água" ("Conta de água"), padrão Maleta + Azul, total 1, sem aviso "Unknown query named Transactions/Dashboard" |
| Editar categoria (campos preenchidos, atualização e toast) | Passou — modal aberto preenchido, alterada descrição/ícone/cor, toast "Categoria salva." e grade atualizada |
| Título duplicado ("Agua" contra "Água") | Passou — erro "Você já tem uma categoria com esse título." exibido no campo título (`invalid="true"`) |
| Contador vermelho aos 40 caracteres | Passou — contador `40/40` com `text-danger` (`rgb(239, 68, 68)`) e alerta "O título deve ter no máximo 40 caracteres." |
| Fechar por X / Esc / clique fora | Passou — todos os 3 fecham o modal e descartam/limpam o formulário ao reabrir (`0/40`) |
| Exclusão com N transações | Passou — "Água" com 2 transações mostrou frase com N = 2, excluiu com toast, e `transactions(filter: { uncategorized: true })` retornou `total: 2` com `category: null` |
| Botões desativados durante as ações | Passou — `Salvar` e `X` desativados com spinner ao salvar; lixeira desativada com modal aberto; `Cancelar` e `Excluir categoria` desativados com spinner ao excluir |
| Isolamento 1 (dois `isolatedContext`: `conta-a` e `conta-b`) | Passou — `AA` vs `BB` em `/`, `/categorias` e `/perfil`; categorias/totais de A não aparecem em B mesmo após recarregar |
| Isolamento 2 (troca na mesma aba + voltar 3x + duas abas com "Lembrar-me") | Passou — A recarregou (F5) e saiu, B entrou na mesma aba (`sessionStorage` só de B), voltou 3x sem exibir nada de A nem toasts; em `conta-multi` com 2 abas e "Lembrar-me", sair numa levou a outra automaticamente ao login |
| Isolamento 3 (API com id alheio) | Passou — `updateCategory` e `deleteCategory` com token de B sobre id de "Energia" (A) retornaram `NOT_FOUND`; categoria de A intacta |
| Isolamento 4 (URL sem id de registro) | Passou — rotas `/`, `/cadastro`, `/categorias`, `/perfil` e `/transacoes` não carregam id na URL |

### Saídas literais das verificações finais (revisão do Bloco 2)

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

#### `CI=true npm --prefix frontend test`
```text
npm notice run financy-frontend@0.0.0 test
npm notice run vitest run

 RUN  v5.1.2 /home/gabezin/projetos/financy/frontend

 ✓ src/pages/app/categories/delete-category-message.test.ts (3 tests) 4ms
 ✓ src/lib/format.test.ts (33 tests) 9ms
 ✓ src/pages/auth/auth.schemas.test.ts (21 tests) 12ms
 ✓ src/lib/session-sync.test.ts (4 tests) 8ms
 ✓ src/store/auth.test.ts (13 tests) 12ms
 ✓ src/lib/session.test.ts (6 tests) 15ms
 ✓ src/lib/text-validation.test.ts (27 tests) 12ms
 ✓ src/components/nav-link.test.tsx (2 tests) 86ms
 ✓ src/lib/apollo.test.ts (2 tests) 5ms
 ✓ src/pages/app/profile/profile.test.tsx (1 test) 105ms
 ✓ src/routes.test.tsx (13 tests) 187ms

 Test Files  11 passed (11)
      Tests  125 passed (125)
   Start at  18:11:56
   Duration  1.71s (environment 69%, import 24%, tests 4%, transform 2%, setup 1%)
```

#### `npm --prefix frontend run build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
transforming (272) node_modules/react-router/dist/production/lib/router/navigati
transforming (610) node_modules/graphql/jsutils/Path.mjs
transforming (1653) node_modules/lucide-react/dist/esm/icons/leaf.mjs
transforming (1654) node_modules/lucide-react/dist/esm/icons/circle-letter-k.mjs
✓ 3119 modules transformed.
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
dist/assets/index-MwkeJ_zB.css                              55.39 kB │ gzip:  10.37 kB
dist/assets/index-iM1TlyKW.js                              871.30 kB │ gzip: 268.09 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 738ms
```

#### `cd frontend && npx prettier --check .`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```

#### `npm --prefix backend run lint`
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
```

#### `npm --prefix backend run typecheck`
```text
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
```

#### `CI=true npm --prefix backend test`
```text
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 /home/gabezin/projetos/financy/backend

 ✓ tests/unit/password.test.ts (4 tests) 540ms
 ✓ tests/integration/graphql.test.ts (8 tests) 206ms
 ✓ tests/unit/category-validation.test.ts (45 tests) 21ms
 ✓ tests/integration/app.test.ts (7 tests) 78ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 23ms
 ✓ tests/unit/transaction-validation.test.ts (41 tests) 24ms
 ✓ tests/unit/auth-validation.test.ts (20 tests) 17ms
 ✓ tests/unit/env.test.ts (11 tests) 15ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1693ms
 ✓ tests/unit/dates.test.ts (28 tests) 20ms
 ✓ tests/integration/profile.test.ts (10 tests) 1853ms
 ✓ tests/unit/format-error.test.ts (10 tests) 12ms
 ✓ tests/integration/category.test.ts (24 tests) 1954ms
 ✓ tests/unit/context.test.ts (19 tests) 20ms
 ✓ tests/unit/jwt.test.ts (7 tests) 14ms
 ✓ tests/integration/category-overview.test.ts (12 tests) 1993ms
 ✓ tests/unit/dashboard-validation.test.ts (12 tests) 15ms
 ✓ tests/unit/logger.test.ts (2 tests) 8ms
 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/unit/transaction-filter-validation.test.ts (17 tests) 11ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 7ms
 ✓ tests/integration/auth.test.ts (14 tests) 2198ms
 ✓ tests/unit/transaction-service.test.ts (2 tests) 6ms
 ✓ tests/integration/dashboard.test.ts (14 tests) 2697ms
 ✓ tests/integration/transaction-list.test.ts (15 tests) 2786ms
 ✓ tests/integration/transaction.test.ts (21 tests) 3288ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4481ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1178ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 1366ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 757ms
     ✓ permite o mesmo titleKey para usuários diferentes 594ms
     ✓ recusa categoria de usuário inexistente com P2003 584ms

 Test Files  27 passed (27)
      Tests  369 passed (369)
   Start at  18:11:58
   Duration  4.69s (tests 72%, import 26%, transform 2%)
```

#### `npm --prefix backend run build`
```text
npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

#### `cd backend && npx prettier --check .`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```
