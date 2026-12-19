# Financy

## 1. Financy

Aplicação web fullstack de finanças pessoais para registrar transações (receitas e despesas), organizá-las em categorias e acompanhar saldo total e totais do mês por conta. O repositório reúne dois projetos independentes: `backend/` (API GraphQL com SQLite) e `frontend/` (SPA React com Vite).

**Stack (versões principais do `package.json` e `.nvmrc`)**

- **Backend:** Node.js `>=26` (`.nvmrc`: `26`), TypeScript `~5.9.3`, Express `5.3.0`, Apollo Server `5.5.4`, TypeGraphQL `2.0.0-rc.3`, `graphql` `16.15.0`, Prisma `6.19.3` + SQLite, Zod `4.6.7`, `bcryptjs` `3.0.3`, `jsonwebtoken` `9.0.3`, `helmet` `8.3.0`, `cors` `2.8.6`, Vitest `5.1.2`.
- **Frontend:** React `19.3.1`, Vite `8.4.3`, TypeScript `~5.9.3`, React Router `8.5.4`, Apollo Client `4.3.11`, Tailwind CSS `4.3.5`, shadcn/ui (`radix-ui` `1.8.4`), `lucide-react` `1.91.0`, React Hook Form `7.93.0` + Zod `4.6.7`, Zustand `5.1.0`, Sonner `2.0.8`, Vitest `5.1.2`.

**Documentação de referência**

- [`docs/DESIGN.md`](docs/DESIGN.md) — Style Guide, tokens visuais, tipografia e componentes.
- [`docs/FSD.md`](docs/FSD.md) — especificação funcional, regras de negócio, segurança e contrato da API.

> `docs/fases/`, `docs/ERROS.md`, `docs/PLANO.md` e `docs/STATUS.md` são o histórico do desenvolvimento; nomes de arquivos e constantes citados neles podem ter mudado depois. O código atual é a referência.

## 1b. Requisitos → código

Mapa dos 22 itens obrigatórios do checklist (`BE1`–`BE10`, `FE1`–`FE12`) e dos requisitos técnicos (`T1`–`T4`), conforme `docs/FSD.md` seção 12.1.

| ID | Requisito | Operação GraphQL | Resolver / Service (ou config) | Teste que prova | Tela (rota e componente) |
| --- | --- | --- | --- | --- | --- |
| BE1 | Criar conta e fazer login (API) | `register`, `login` | `backend/src/modules/auth/auth.resolver.ts`, `auth.service.ts` | `backend/tests/integration/auth.test.ts` — `Autenticação GraphQL (register e login)` (`cadastra usuário com hash bcrypt, e-mail em minúsculo, token HS256 válido e sem passwordHash`; `realiza login válido (ignorando caixa do e-mail) retornando token verificável e sem passwordHash`) | `/` (`sign-in.tsx`), `/cadastro` (`sign-up.tsx`) |
| BE2 | Ver/gerenciar só as próprias transações e categorias (API) | `me`, `updateProfile`, `categories`, `transactions`, `dashboard` e mutações | `backend/src/context.ts`, `backend/src/lib/auth-guard.ts`, `backend/src/modules/*/*.service.ts` | `backend/tests/integration/category.test.ts`, `category-overview.test.ts`, `transaction.test.ts`, `transaction-list.test.ts`, `dashboard.test.ts`, `profile.test.ts` — `isolamento entre usuários` e testes de acesso cruzado (`NOT_FOUND`) | `/`, `/transacoes`, `/categorias`, `/perfil` (`pages/_layouts/app.tsx`) |
| BE3 | Criar transação (API) | `createTransaction` | `backend/src/modules/transaction/transaction.resolver.ts`, `transaction.service.ts` | `backend/tests/integration/transaction.test.ts` — `createTransaction` (`cria transação com data civil preservada (2026-01-01 e 2026-12-31) e category completa`) | `/` e `/transacoes` (`components/transaction-dialog.tsx`) |
| BE4 | Deletar transação (API) | `deleteTransaction` | `backend/src/modules/transaction/transaction.resolver.ts`, `transaction.service.ts` | `backend/tests/integration/transaction.test.ts` — `deleteTransaction` (`exclui transação retornando true e atualiza estatísticas da categoria`) | `/transacoes` (`pages/app/transactions/delete-transaction-dialog.tsx`) |
| BE5 | Editar transação (API) | `updateTransaction` | `backend/src/modules/transaction/transaction.resolver.ts`, `transaction.service.ts` | `backend/tests/integration/transaction.test.ts` — `updateTransaction` (`substitui todos os campos e atualiza estatísticas da categoria`) | `/transacoes` (`components/transaction-dialog.tsx`) |
| BE6 | Listar transações (API) | `transactions`, `dashboard` | `backend/src/modules/transaction/transaction.resolver.ts`, `transaction.service.ts`, `backend/src/modules/dashboard/dashboard.resolver.ts`, `dashboard.service.ts` | `backend/tests/integration/transaction-list.test.ts` — `Lista, filtros e paginação de transações (query transactions)` (`pagina 23 transações corretamente (página 1=10, página 3=3, página 4=0 com total 23 e totalPages 3)`; `filtra por busca, tipo, categoria, uncategorized e mês/ano (sozinhos e combinados)`) | `/transacoes` (`transactions.tsx`, `transactions-table.tsx`), `/` (`dashboard-recent-transactions.tsx`) |
| BE7 | Criar categoria (API) | `createCategory` | `backend/src/modules/category/category.resolver.ts`, `category.service.ts` | `backend/tests/integration/category.test.ts` — `createCategory` (`cria categoria normalizada com transactionCount 0, balanceCents 0 e salva ícone lucide e cor em maiúsculas`) | `/categorias` (`pages/app/categories/category-dialog.tsx`) |
| BE8 | Deletar categoria (API) | `deleteCategory` | `backend/src/modules/category/category.resolver.ts`, `category.service.ts` | `backend/tests/integration/category.test.ts` — `deleteCategory` (`exclui categoria e mantém transações existentes com categoryId null e mesmo valor`) | `/categorias` (`pages/app/categories/delete-category-dialog.tsx`) |
| BE9 | Editar categoria (API) | `updateCategory` | `backend/src/modules/category/category.resolver.ts`, `category.service.ts` | `backend/tests/integration/category.test.ts` — `updateCategory` (`atualiza todos os campos, calcula transactionCount e balanceCents (inclusive negativo) e isola de outras categorias/usuários`) | `/categorias` (`pages/app/categories/category-dialog.tsx`) |
| BE10 | Listar categorias (API) | `categories`, `dashboard` | `backend/src/modules/category/category.resolver.ts`, `category.service.ts`, `backend/src/modules/dashboard/dashboard.resolver.ts`, `dashboard.service.ts` | `backend/tests/integration/category-overview.test.ts` — `Categorias GraphQL (Overview: query categories)` (`calcula transactionCount, balanceCents (inclusive negativo), totalTransactions (com sem categoria) e mostUsed`) | `/categorias` (`categories.tsx`, `category-card.tsx`), `/` (`dashboard-categories-summary.tsx`) |
| FE1 | Criar conta e fazer login (front) | `register`, `login`, `me` | `frontend/src/store/auth.ts`, `frontend/src/lib/session.ts`, `frontend/src/lib/auth-validation.ts` | `frontend/src/store/auth.test.ts` (`useAuthStore — persistência da sessão`), `frontend/src/lib/auth-validation.test.ts` (`signUpSchema — validação de cadastro (FSD 6.1 e 6.2)`, `signInSchema — validação de login (FSD 6.1 e 6.2)`), `frontend/src/routes.test.tsx` (`Rotas — visitante (sem sessão)`) | `/` (`pages/auth/sign-in.tsx`), `/cadastro` (`pages/auth/sign-up.tsx`) |
| FE2 | Ver/gerenciar só as próprias transações e categorias (front) | `Authorization: Bearer`, `updateProfile` | `frontend/src/lib/apollo.ts`, `frontend/src/lib/session-sync.ts`, `frontend/src/lib/use-sign-out.ts`, `frontend/src/lib/transaction-filters.ts` | `frontend/src/lib/session-sync.test.ts` (`registerSessionSync`), `frontend/src/lib/transaction-filters.test.ts` (`grava com o usuário A e lê com o usuário B devolvendo o padrão`), `frontend/src/pages/app/profile/profile.test.tsx` (`Profile — Sair da conta`) | `/`, `/transacoes`, `/categorias`, `/perfil` (`pages/_layouts/app.tsx`, `profile.tsx`) |
| FE3 | Criar transação (front) | `createTransaction` | `frontend/src/graphql/create-transaction.ts`, `frontend/src/lib/transaction-validation.ts`, `frontend/src/lib/amount-input.ts` | `frontend/src/components/transaction-dialog.test.tsx` (`TransactionDialog`), `frontend/src/lib/transaction-validation.test.ts` (`transactionFormSchema`), `frontend/src/lib/amount-input.test.ts` (`parseAmountInput`) | `/` e `/transacoes` (`components/transaction-dialog.tsx`) |
| FE4 | Deletar transação (front) | `deleteTransaction` | `frontend/src/graphql/delete-transaction.ts`, `frontend/src/pages/app/transactions/delete-transaction-dialog.tsx` | `frontend/src/pages/app/transactions/delete-transaction-dialog.test.tsx` (`DeleteTransactionDialog`) | `/transacoes` (`delete-transaction-dialog.tsx`, `transactions-table.tsx`) |
| FE5 | Editar transação (front) | `updateTransaction` | `frontend/src/graphql/update-transaction.ts`, `frontend/src/lib/transaction-validation.ts` | `frontend/src/components/transaction-dialog.test.tsx` (`TransactionDialog`), `frontend/src/lib/transaction-validation.test.ts` (`transactionFormSchema`) | `/transacoes` (`components/transaction-dialog.tsx`, `transactions-table.tsx`) |
| FE6 | Listar transações (front) | `transactions`, `dashboard` | `frontend/src/graphql/transactions.ts`, `frontend/src/lib/transaction-filters.ts`, `frontend/src/lib/pagination.ts`, `frontend/src/lib/format.ts` | `frontend/src/lib/transaction-filters.test.ts` (`buildTransactionFilterVariable`), `frontend/src/lib/pagination.test.ts` (`getPaginationItems`), `frontend/src/lib/format.test.ts` (`formatTransactionAmount`) | `/transacoes` (`transactions.tsx`, `transaction-filters-bar.tsx`, `transactions-table.tsx`, `transactions-pagination.tsx`), `/` (`dashboard.tsx`, `dashboard-recent-transactions.tsx`) |
| FE7 | Criar categoria (front) | `createCategory` | `frontend/src/graphql/create-category.ts`, `frontend/src/lib/category-validation.ts` | `frontend/src/pages/app/categories/category-dialog.test.tsx` (`CategoryDialog`), `frontend/src/lib/category-validation.test.ts` (`categoryFormSchema — título`, `categoryFormSchema — ícone e cor`) | `/categorias` (`category-dialog.tsx`, `category-appearance-pickers.tsx`) |
| FE8 | Deletar categoria (front) | `deleteCategory` | `frontend/src/graphql/delete-category.ts`, `frontend/src/pages/app/categories/delete-category-message.ts` | `frontend/src/pages/app/categories/delete-category-dialog.test.tsx` (`DeleteCategoryDialog`), `frontend/src/pages/app/categories/delete-category-message.test.ts` (`formatDeleteCategoryMessage`) | `/categorias` (`delete-category-dialog.tsx`, `category-card.tsx`) |
| FE9 | Editar categoria (front) | `updateCategory` | `frontend/src/graphql/update-category.ts`, `frontend/src/lib/category-validation.ts` | `frontend/src/pages/app/categories/category-dialog.test.tsx` (`CategoryDialog`), `frontend/src/lib/category-validation.test.ts` (`categoryFormSchema — título`, `categoryFormSchema — descrição`) | `/categorias` (`category-dialog.tsx`, `category-card.tsx`) |
| FE10 | Listar categorias (front) | `categories`, `dashboard` | `frontend/src/graphql/categories.ts`, `frontend/src/graphql/dashboard.ts` | `frontend/src/pages/app/dashboard/dashboard-helpers.test.ts` (`getDashboardCategoriesEmptyMessage`), `frontend/src/components/query-error-state.test.tsx` (`QueryErrorState`) | `/categorias` (`categories.tsx`, `category-summary-cards.tsx`, `category-card.tsx`), `/` (`dashboard-categories-summary.tsx`) |
| FE11 | React + GraphQL + Vite, sem framework | — | `frontend/package.json`, `frontend/vite.config.ts`, `frontend/src/lib/apollo.ts` | `frontend/src/lib/apollo.test.ts` (`createUnauthenticatedHandler — link de erro do Apollo`) e `vite build` | `frontend/src/main.tsx`, `app.tsx`, `routes.tsx` |
| FE12 | Seguir o Figma o mais fielmente possível | — | `frontend/src/index.css`, `frontend/src/lib/utils.ts`, `frontend/src/lib/constants.ts`, `docs/DESIGN.md` | `frontend/src/lib/utils.test.ts` (`cn`), `frontend/src/lib/format.test.ts` + conferência tela a tela em `docs/fases/F10-resultado.md` | 6 páginas e 2 modais em `frontend/src/pages/` e `frontend/src/components/` |
| T1 | TypeScript, GraphQL, Prisma, SQLite | `backend/schema.graphql` | `backend/tsconfig.json`, `backend/prisma/schema.prisma`, `backend/src/graphql/schema.ts` | `backend/tests/integration/prisma.test.ts` (`prisma schema e migração inicial`), `backend/tests/integration/graphql.test.ts` (`Apollo Server base em POST /graphql`) | — |
| T2 | CORS habilitado | `GET`, `POST`, `OPTIONS` | `backend/src/app.ts`, `backend/src/env.ts` | `backend/tests/integration/app.test.ts` — `cors` (`permite qualquer origem sem credenciais quando CORS_ORIGIN está vazio`; `responde preflight OPTIONS com GET, POST e OPTIONS e espelha cabeçalhos pedidos`; `restringe origens quando CORS_ORIGIN é configurado`) | — |
| T3 | `.env.example` (`JWT_SECRET`, `DATABASE_URL`; `VITE_BACKEND_URL`) | — | `backend/.env.example`, `backend/src/env.ts`, `frontend/.env.example`, `frontend/src/lib/env.ts` | `backend/tests/unit/env.test.ts` (`parseEnv`) | — |
| T4 | Repositório público com `backend/` e `frontend/`; extras só em outra branch | — | `backend/`, `frontend/`, `.github/workflows/ci.yml`, `.gitignore` | CI na `main` + prova do zero em `docs/fases/F10-resultado.md` | — |

## 2. Pré-requisitos

- **Node.js `>=26`** (fixado em `.nvmrc`: `26`; testado em `v26.13.1`).
- **npm** (testado em `12.2.3`; `package-lock.json` versionado em ambos os projetos).

## 3. Como rodar

São 7 comandos no total (em dois terminais).

**Backend (Terminal 1):**

```bash
cd backend
cp .env.example .env
npm ci
npm run db:deploy
npm run dev
```

**Frontend (Terminal 2):**

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

**Endereços locais:**

- Backend GraphQL (e Apollo Sandbox em desenvolvimento): `http://localhost:4000/graphql`
- Health check do backend: `http://localhost:4000/health`
- Frontend: `http://localhost:5173`

> Os arquivos `.env` não são versionados. Sempre crie-os a partir de `.env.example` antes de subir os servidores.

## 4. Variáveis de ambiente

### Backend (`backend/.env.example`)

| Variável | Obrigatória? | Padrão | Para que serve |
| --- | --- | --- | --- |
| `JWT_SECRET` | Sim | — (exemplo no `.env.example`) | Segredo HS256 para assinar e validar tokens JWT. Em `production`, exige 32+ caracteres e recusa o valor de exemplo. |
| `DATABASE_URL` | Sim | — (`"file:./dev.db"` no exemplo) | Caminho do banco SQLite usado pelo Prisma Client e pelas migrações. |
| `PORT` | Não | `4000` | Porta HTTP onde o Express/Apollo escuta (inteiro entre 1 e 65535). |
| `CORS_ORIGIN` | Não | `""` (vazio = qualquer origem) | Origem ou lista separada por vírgula permitida pelo CORS (sem credenciais). |
| `JWT_EXPIRES_IN` | Não | `7d` | Tempo de expiração dos tokens JWT emitidos em `register` e `login`. |
| `NODE_ENV` | Não | `production` | Ambiente de execução (`development`, `test` ou `production`). O exemplo usa `development`. |

### Frontend (`frontend/.env.example`)

| Variável | Obrigatória? | Padrão | Para que serve |
| --- | --- | --- | --- |
| `VITE_BACKEND_URL` | Sim | — (`http://localhost:4000/graphql` no exemplo) | URL completa do endpoint GraphQL consumido pelo Apollo Client. |

## 5. API (GraphQL)

- **Endpoint único:** `POST /graphql`.
- **Apollo Sandbox e introspecção:** disponíveis apenas fora de `production` (abra `http://localhost:4000/graphql` no navegador com o backend rodando).
- **Autenticação:** todas as operações exigem o cabeçalho `Authorization: Bearer <token>` (recebido em `register` ou `login`), exceto as próprias `register` e `login`.
- **Esquema completo:** [`backend/schema.graphql`](backend/schema.graphql) (gerado por `npm run schema:emit` no backend e versionado).

### Exemplos copiáveis

**`register` (pública)**

```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    token
    user {
      id
      name
      email
      createdAt
    }
  }
}
```

```json
{
  "input": {
    "name": "Ana Silva",
    "email": "ana@exemplo.com",
    "password": "senha-segura-123"
  }
}
```

**`login` (pública)**

```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    token
    user {
      id
      name
      email
      createdAt
    }
  }
}
```

```json
{
  "input": {
    "email": "ana@exemplo.com",
    "password": "senha-segura-123"
  }
}
```

**`createCategory` (exige `Authorization: Bearer <token>`)**

```graphql
mutation CreateCategory($input: CategoryInput!) {
  createCategory(input: $input) {
    id
    title
    description
    icon
    color
    transactionCount
    balanceCents
  }
}
```

```json
{
  "input": {
    "title": "Alimentação",
    "description": "Mercado e restaurantes",
    "icon": "UTENSILS",
    "color": "ORANGE"
  }
}
```

**`createTransaction` (exige `Authorization: Bearer <token>`)**

```graphql
mutation CreateTransaction($input: TransactionInput!) {
  createTransaction(input: $input) {
    id
    description
    amountCents
    type
    date
    category {
      id
      title
      icon
      color
    }
  }
}
```

```json
{
  "input": {
    "description": "Almoço no restaurante",
    "amountCents": 4590,
    "type": "EXPENSE",
    "date": "2026-12-19",
    "categoryId": "<id-da-categoria>"
  }
}
```

**`transactions` com filtro (exige `Authorization: Bearer <token>`)**

```graphql
query Transactions($filter: TransactionFilter, $page: Int) {
  transactions(filter: $filter, page: $page) {
    items {
      id
      description
      amountCents
      type
      date
      category {
        id
        title
        icon
        color
      }
    }
    total
    page
    pageSize
    totalPages
  }
}
```

```json
{
  "filter": {
    "search": "Almoço",
    "type": "EXPENSE",
    "month": 12,
    "year": 2026
  },
  "page": 1
}
```

### Códigos de erro (`extensions.code`)

| Código | Quando ocorre | Detalhes |
| --- | --- | --- |
| `UNAUTHENTICATED` | Token ausente, inválido ou expirado | Usuário sem sessão |
| `VALIDATION` | Entrada inválida ou erro de validação/sintaxe do GraphQL | Inclui `extensions.fields` (`{ field, message }`) quando aplicável |
| `EMAIL_TAKEN` | Cadastro com e-mail já utilizado | Erro de campo no e-mail |
| `INVALID_CREDENTIALS` | E-mail inexistente ou senha incorreta | Mesma mensagem genérica nos dois casos |
| `NOT_FOUND` | Recurso inexistente ou pertencente a outro usuário | Não revela existência de dados alheios |
| `CATEGORY_DUPLICATE` | Título de categoria já usado pela mesma pessoa | Comparação ignora maiúsculas e acentos (`titleKey`) |
| `INTERNAL` | Erro inesperado no servidor | Mensagem genérica; detalhes ficam apenas no log |

## 6. Testes

Rode os testes de cada projeto separadamente:

```bash
npm --prefix backend test
npm --prefix frontend test
```

- **Backend (27 arquivos, 369 testes):** validação de ambiente (`env`), hash de senha e JWT, contexto e guarda de autenticação, `format-error`, limite de profundidade GraphQL, `helmet`/`cors`/limite de 100 kb, `logger`, cadastro/login/perfil, categorias (CRUD e overview com `mostUsed`), transações (CRUD, filtros combinados, paginação fixa de 10, datas civis, limites), dashboard e **isolamento entre dois usuários em todas as operações**. Cada arquivo de teste usa um banco SQLite temporário próprio, nunca o banco de desenvolvimento nem `.env`.
- **Frontend (24 arquivos, 252 testes):** formatação de moeda/data/iniciais/rodapé (`format.ts`), máscara de valor (`amount-input.ts`), utilitários de data e paginação, schemas Zod de autenticação/categoria/transação, store de sessão e escolha de storage (`localStorage`/`sessionStorage`), sincronização entre abas, link de erro `UNAUTHENTICATED` do Apollo, filtros vinculados ao `userId`, helper `cn`, rotas (visitante, autenticado, verificação e 404), estado de erro `QueryErrorState`, perfil e bloqueio de fechamento/reset dos 4 modais.

## 7. Estrutura de pastas

### Backend (`backend/`)

```text
backend/
├─ prisma/                 schema.prisma e migrações versionadas (SQLite)
├─ src/
│  ├─ env.ts               validação das variáveis de ambiente (primeiro import)
│  ├─ app.ts               Express: helmet, cors, limite 100 kb, /graphql e /health
│  ├─ server.ts            inicialização do servidor HTTP
│  ├─ context.ts           leitura do Bearer JWT e injeção de userId no contexto
│  ├─ graphql/             schema (TypeGraphQL), format-error, validation-rules, emit-schema
│  ├─ lib/                 prisma, jwt, password, auth-guard, errors, logger, dates e validações
│  └─ modules/
│     ├─ auth/             register, login, me e updateProfile
│     ├─ category/         CRUD de categorias e overview
│     ├─ transaction/      CRUD de transações e listagem com filtros/paginação
│     └─ dashboard/        resumo do mês, recentes e top 5 categorias
└─ tests/
   ├─ helpers/             utilitários para banco SQLite temporário e chamadas GraphQL
   ├─ unit/                testes unitários de módulos, helpers e schemas Zod
   └─ integration/         testes de ponta a ponta da API GraphQL e HTTP
```

### Frontend (`frontend/src/`)

```text
frontend/src/
├─ assets/                 logo oficial (Logo.svg)
├─ components/             componentes compartilhados (cabeçalho, tags, modais, QueryErrorState)
│  └─ ui/                  primitivos shadcn/ui (Radix)
├─ graphql/                operações GraphQL e tipos escritos à mão (types.ts)
├─ lib/                    Apollo, env, formatação, máscaras, filtros, sessão e schemas Zod
├─ pages/
│  ├─ _layouts/            app (privado com cabeçalho) e auth (público centralizado)
│  ├─ auth/                sign-in e sign-up
│  ├─ app/
│  │  ├─ dashboard/        visão geral, cartões, recentes e resumo por categoria
│  │  ├─ transactions/     filtros, tabela, paginação e exclusão
│  │  ├─ categories/       cartões de resumo, grade, modal e exclusão
│  │  └─ profile/          edição de nome e saída da conta
│  ├─ 404.tsx              página não encontrada
│  └─ error.tsx            error boundary de rota
└─ store/                  estado de sessão com Zustand (auth.ts)
```

## 8. Mapa Figma → Tailwind

Tokens definidos em [`docs/DESIGN.md`](docs/DESIGN.md) e declarados em `frontend/src/index.css` (`@theme` e `:root`).

| Token do Figma | Variável `@theme` / `:root` | Classe Tailwind |
| --- | --- | --- |
| `brand-dark` (`#124B2B`) | `--color-brand-dark` | `bg-brand-dark`, `text-brand-dark` |
| `brand-base` (`#1F6F43`) | `--color-brand-base`, `--primary`, `--ring` | `bg-brand-base`, `text-brand-base`, `bg-primary` |
| `gray-800` (`#111827`) | `--color-gray-800`, `--foreground` | `text-gray-800`, `text-foreground` |
| `gray-700` (`#374151`) | `--color-gray-700`, `--secondary-foreground` | `text-gray-700` |
| `gray-600` (`#4B5563`) | `--color-gray-600` | `text-gray-600` |
| `gray-500` (`#6B7280`) | `--color-gray-500`, `--muted-foreground` | `text-gray-500`, `text-muted-foreground` |
| `gray-400` (`#9CA3AF`) | `--color-gray-400` | `text-gray-400` |
| `gray-300` (`#D1D5DB`) | `--color-gray-300`, `--input` | `border-gray-300`, `border-input` |
| `gray-200` (`#E5E7EB`) | `--color-gray-200`, `--border` | `border-gray-200`, `bg-gray-200` |
| `gray-100` (`#F8F9FA`) | `--color-gray-100`, `--background`, `--muted` | `bg-gray-100`, `bg-background` |
| `black` (`#000000`) / `white` (`#FFFFFF`) | `--color-black` / `--color-white`, `--card` | `bg-white`, `text-white`, `bg-card` |
| `danger` (`#EF4444`) | `--color-danger`, `--destructive` | `text-danger`, `bg-danger`, `border-danger` |
| `success` (`#19AD70`) | `--color-success` | `text-success`, `bg-success` |
| `blue` (`dark`/`base`/`light`) | `--color-blue-dark`, `--color-blue-base`, `--color-blue-light` | `text-blue-dark`, `text-blue-base`, `bg-blue-light` |
| `purple` (`dark`/`base`/`light`) | `--color-purple-dark`, `--color-purple-base`, `--color-purple-light` | `text-purple-dark`, `text-purple-base`, `bg-purple-light` |
| `pink` (`dark`/`base`/`light`) | `--color-pink-dark`, `--color-pink-base`, `--color-pink-light` | `text-pink-dark`, `text-pink-base`, `bg-pink-light` |
| `red` (`dark`/`base`/`light`) | `--color-red-dark`, `--color-red-base`, `--color-red-light` | `text-red-dark`, `text-red-base`, `bg-red-light` |
| `orange` (`dark`/`base`/`light`) | `--color-orange-dark`, `--color-orange-base`, `--color-orange-light` | `text-orange-dark`, `text-orange-base`, `bg-orange-light` |
| `yellow` (`dark`/`base`/`light`) | `--color-yellow-dark`, `--color-yellow-base`, `--color-yellow-light` | `text-yellow-dark`, `text-yellow-base`, `bg-yellow-light` |
| `green` (`dark`/`base`/`light`) | `--color-green-dark`, `--color-green-base`, `--color-green-light` | `text-green-dark`, `text-green-base`, `bg-green-light` |
| Fonte `Inter` | `--font-sans` (`@fontsource-variable/inter`) | `font-sans` |
| Raio base `8px` / pílula `9999px` | `--radius: 0.5rem`, `--radius-full: 9999px` | `rounded-md`, `rounded-lg`, `rounded-full` |
| Largura útil desktop `1280px` | `--container-content: 1280px` | `max-w-content` |
| Largura card de autenticação/modal `448px` | `--container-auth: 448px` | `max-w-auth` |
| Sombra suave de modal/dropdown | `--shadow-overlay: 0 8px 24px rgba(0, 0, 0, 0.08)` | `shadow-overlay` |

## 9. Glossário e convenção de nomes

**Convenção:** código, banco de dados e API GraphQL usam **inglês em `camelCase`** (ex.: `amountCents`, `userId`, `transactions`); textos de interface e rotas de navegador usam **pt-BR** (ex.: `/transacoes`, `/categorias`, `/perfil`).

### Rotas do frontend

| Rota | Página | Componente |
| --- | --- | --- |
| `/` (sem sessão) | Entrar | `frontend/src/pages/auth/sign-in.tsx` |
| `/` (com sessão) | Dashboard | `frontend/src/pages/app/dashboard/dashboard.tsx` |
| `/cadastro` | Cadastro | `frontend/src/pages/auth/sign-up.tsx` |
| `/transacoes` | Transações | `frontend/src/pages/app/transactions/transactions.tsx` |
| `/categorias` | Categorias | `frontend/src/pages/app/categories/categories.tsx` |
| `/perfil` | Perfil | `frontend/src/pages/app/profile/profile.tsx` |
| `*` (qualquer outra) | Não encontrada (404) | `frontend/src/pages/404.tsx` |

### Glossário

- **Transação:** registro financeiro individual (`INCOME` = entrada/receita ou `EXPENSE` = saída/despesa), sempre com valor positivo em centavos e data civil `YYYY-MM-DD`.
- **Categoria:** agrupamento de transações pertencente a um usuário, com título único, descrição opcional, ícone (16 opções) e cor (7 famílias).
- **"Sem categoria":** estado de uma transação cujo `categoryId` ficou nulo após a exclusão da categoria original; aparece com tag cinza e continua entrando no saldo.
- **Saldo:** soma de entradas menos saídas (pode ser negativo). No Dashboard mostra o saldo total de todas as datas; no resumo por categoria mostra o saldo das transações daquela categoria.
- **Centavos:** valores monetários são armazenados como inteiros (`amountCents`) para evitar erros de ponto flutuante; totais agregados usam `Float` exato na resposta GraphQL.
- **`titleKey`:** versão normalizada do título da categoria (NFC, minúscula e sem acentos) usada na constraint única `(userId, titleKey)`.
- **Isolamento por `userId`:** regra central de segurança — o identificador do usuário vem apenas do JWT no contexto do servidor e todo service filtra leitura, atualização e exclusão por ele.
- **Resolver:** camada fina do GraphQL que declara operações, aplica o guarda de autenticação, valida a entrada com Zod e delega ao service.
- **Service:** camada de regra de negócio e único ponto de acesso ao Prisma Client.
- **Skeleton:** bloco cinza pulsante exibido enquanto os dados carregam, evitando tela em branco.
- **Toast:** notificação temporária de feedback (sucesso, erro ou aviso informativo) exibida via Sonner.

## 10. Limitações conhecidas e decisões

- **Busca no SQLite:** o filtro por descrição usa `contains` simples (sem `mode`), que no SQLite ignora maiúsculas/minúsculas apenas em letras ASCII (ex.: buscar `"almoco"` não encontra `"Almoço"`). Limitação aceita e coberta por teste.
- **Banco sem `CHECK`:** valor `> 0` e tipo `INCOME`/`EXPENSE` são validados no servidor pelo GraphQL e pelo Zod (com testes automatizados); o Prisma não gera cláusulas `CHECK` no SQLite e SQL manual ficaria fora do `migrate diff`.
- **Tipos do front escritos à mão:** `frontend/src/graphql/types.ts` espelha manualmente `backend/schema.graphql` porque o `graphql-codegen` foi cortado por prazo (`docs/FSD.md`, seção 11.4).
- **Sem Storybook:** a documentação visual oficial de tokens, tipografia e componentes é o [`docs/DESIGN.md`](docs/DESIGN.md).
- **Itens fora do escopo:** recursos não incluídos na entrega principal (Docker, refresh token, cookie `httpOnly`, envio de e-mail, upload, gráficos, exportação CSV, modo escuro, etc. — ver `docs/FSD.md`, seção 13) não estão na `main` e ficam reservados para a branch `extras` após o envio.

## 11. Decisões além do Figma

Adições aprovadas para completude de estados de tela, textos e comportamento. Nenhuma é funcionalidade fora do enunciado.

| Adição | Tipo | Motivo |
| --- | --- | --- |
| Skeletons de carregamento | estado de tela | Evitar tela em branco enquanto consultas ou verificação de sessão carregam |
| Estados vazios | estado de tela | Orientar o usuário quando ainda não há dados ou quando os filtros não retornam resultados |
| Estado de erro `"Não foi possível carregar os dados."` com **Tentar novamente** | estado de tela | Permitir recuperação direta quando a consulta principal falha sem dados em tela |
| Toasts de sucesso/erro | estado de tela | Dar feedback imediato após salvar, excluir, atualizar perfil ou ocorrer erro inesperado |
| Aviso de credenciais no formulário | estado de tela | Exibir erro `INVALID_CREDENTIALS` de forma visível no topo do login |
| Página 404 | estado de tela | Tratar rotas inexistentes com link seguro para voltar ao Dashboard ou ao login |
| Aviso `"Sua sessão expirou. Entre novamente."` | texto decidido | Informar o motivo do redirecionamento ao receber `UNAUTHENTICATED` |
| Spinner + botão desativado ao enviar | estado de tela | Evitar duplo envio e sinalizar ação assíncrona em andamento |
| `"Recuperar senha"` com toast `"Em breve."` | comportamento | Manter o link do Figma sem implementar envio de e-mail (fora do escopo) |
| `"Lembrar-me"` funcional | comportamento | Persistir sessão em `localStorage` quando marcado e em `sessionStorage` quando desmarcado |
| Filtros guardados na aba (vinculados à conta) | comportamento | Preservar filtros/página ao navegar em `sessionStorage` sem vazar entre usuários |
| Adaptação para telas menores (sem design dedicado) | estado de tela | Garantir uso sem overflow horizontal em larguras abaixo de 1024 px |
| Período em 2 selects + `"Limpar filtros"` | comportamento | Permitir filtrar por mês/ano ou todos os períodos e resetar filtros em um clique |
| Data de hoje já preenchida no modal de transação | comportamento | Agilizar o cadastro mantendo o dia civil local do navegador |
| Contadores `"N/40"`, `"N/120"`, `"N/100"` | texto decidido | Mostrar o limite de caracteres em tempo real junto aos campos de título e descrição |
