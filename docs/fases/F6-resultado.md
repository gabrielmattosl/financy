# Resultado F6 — Entrar e Cadastro

Branch: `feat/front-auth`

## Bloco 1 — Sessão, Apollo, 404 e ajustes da F5

### O que foi feito
- **Store de sessão (`frontend/src/store/auth.ts`):** chave `SESSION_STORAGE_KEY = 'financy.session'`; `setSession(token, user, remember)` persiste `{ token, user }` em `localStorage` (`true`) ou `sessionStorage` (`false`) e limpa o outro storage; `clearSession()` limpa os dois storages e zera o estado; `readStoredSession()` lê `localStorage` antes de `sessionStorage`, valida com Zod e descarta/remove dados corrompidos; `updateUser` sincroniza o usuário no storage ativo.
- **Query `me` (`frontend/src/graphql/me.ts`, `frontend/src/graphql/types.ts`):** operação `ME_QUERY` com `gql` e tipo `MeQueryData` escrito à mão.
- **Verificação da sessão (`frontend/src/lib/session.ts`, `frontend/src/app.tsx`):** `verifySession` com `SESSION_CHECK_TIMEOUT_MS = 10_000` e `AbortController`. Se houver token salvo, chama `me`: sucesso atualiza `user` e libera (`isCheckingAuth = false`); `UNAUTHENTICATED` limpa a sessão; erro de rede ou timeout de 10 s exibe toast com a mensagem de `INTERNAL` (FSD 6.2), mantém a sessão salva e libera o app. Sem token salvo, nada é chamado.
- **Link de erro do Apollo (`frontend/src/lib/apollo.ts`, `frontend/src/lib/graphql-errors.ts`):** `ErrorLink` com `createUnauthenticatedHandler` e flag de execução única (`isLoggingOut` + checagem de token); ao receber `UNAUTHENTICATED`, limpa a sessão, exibe toast `"Sua sessão expirou. Entre novamente."` com `id: 'session-expired'`, navega para `/` via `setAuthNavigator` (registrado em `app.tsx` para evitar ciclo de imports) e chama `client.clearStore()` (não `resetStore`).
- **Sair (`frontend/src/lib/use-sign-out.ts`):** hook `useSignOut()` limpa ambos os storages, chama `client.clearStore()` e navega para `/`.
- **Página 404 (`frontend/src/pages/404.tsx`, `frontend/src/routes.tsx`):** exibe `"Página não encontrada"` com botão para `/` (`"Voltar ao Dashboard"` com sessão; `"Ir para o login"` sem sessão), substituindo o redirecionamento de rotas inexistentes.
- **Ajustes da revisão da F5:**
  - Token `--container-content: 1120px` no `@theme` (`frontend/src/index.css`) e `max-w-content` em `header.tsx`, `pages/_layouts/app.tsx` e `auth-checking-skeleton.tsx`.
  - Removidos os apelidos `CategoryIconKey`/`CategoryColorKey` e os `as const` redundantes em `frontend/src/lib/constants.ts`.
  - Adicionado `*.tsbuildinfo` em `.gitignore`.
- **Documentação e seção "Registrar":** atualizados `docs/FSD.md` (seção 7.2), `docs/ERROS.md` (todos os itens de "Registrar" + `[spec]` F6 + justificativa da mudança nos testes de `/qualquer`), `docs/PLANO.md` (Dívidas técnicas) e `docs/STATUS.md` (F5 concluída no PR #24; F6 Bloco 1 concluído).

### Pacotes instalados
Nenhum pacote novo foi instalado no Bloco 1.

### Ciclo TDD (Bloco 1)
- **Vermelho (`59f76e1`):** adicionados `auth.test.ts` (13 testes), `session.test.ts` (6 testes), `apollo.test.ts` (2 testes) e atualizados os 2 testes de `/qualquer` em `routes.test.tsx`. Resultado: 4 suites falharam, 17 testes falharam, 42 testes já passavam:
  - `src/lib/format.test.ts` (29 testes): testes pré-existentes da F5 para formatação de moeda/data/iniciais (não tocados).
  - `src/components/nav-link.test.tsx` (2 testes): testes pré-existentes da F5 para `NavLink` (não tocados).
  - `src/routes.test.tsx` (11 de 13 testes): testes pré-existentes da F5 para `/`, `/cadastro`, `/transacoes`, `/categorias`, `/perfil` e `isCheckingAuth` (não mudaram de comportamento; os 2 testes de `/qualquer` falharam conforme esperado).
  - **Justificativa da alteração nos testes de `/qualquer` em `routes.test.tsx`:** a especificação da seção 7.2 do FSD foi atualizada conforme decisão de 14/12 no `F6-brief.md` para renderizar a página 404 em rotas inexistentes no lugar do redirecionamento para `/` (registrado também em `docs/ERROS.md`).
- **Verde (`a12c250`):** implementação mínima fazendo todos os 65 testes passarem sem alterar os testes do commit vermelho.
- **Refatorar (`fc06de6`):** sem alterar comportamento nem testes:
  - `frontend/src/store/auth.ts`: extraídos helpers `writeSession`, `clearAllStorages` e `findActiveStorage` para eliminar duplicação de serialização e acesso aos storages.
  - `frontend/src/lib/session.ts`: extraído `runWithAbortTimeout` para isolar a lógica de `AbortController` + `setTimeout` de `verifySession`.
  - `frontend/src/lib/graphql-errors.ts`: extraída constante `UNAUTHENTICATED_CODE`.
- **Formatação (`3c1f2cb`):** ajuste de quebra de linha do import em `frontend/src/store/auth.test.ts` pelo Prettier (sem alterar nenhuma asserção).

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


 ❯ src/lib/apollo.test.ts [queued]

 Test Files 0 passed (6)
      Tests 0 passed (0)
   Start at 09:44:21
   Duration 603ms
 ✓ src/lib/format.test.ts (29 tests) 6ms

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 0/13

 Test Files 1 passed (6)
      Tests 29 passed (42)
   Start at 09:44:21
   Duration 702ms
 ✓ src/store/auth.test.ts (13 tests) 13ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts 0/6
 ❯ src/routes.test.tsx [queued]

 Test Files 2 passed (6)
      Tests 42 passed (50)
   Start at 09:44:21
   Duration 802ms
 ✓ src/lib/session.test.ts (6 tests) 13ms
 ✓ src/components/nav-link.test.tsx (2 tests) 82ms

 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/routes.test.tsx [queued]

 Test Files 4 passed (6)
      Tests 50 passed (50)
   Start at 09:44:21
   Duration 902ms
 ✓ src/lib/apollo.test.ts (2 tests) 5ms

 ❯ src/routes.test.tsx 1/13

 Test Files 5 passed (6)
      Tests 53 passed (65)
   Start at 09:44:21
   Duration 1.10s
 ✓ src/routes.test.tsx (13 tests) 150ms

 Test Files  6 passed (6)
      Tests  65 passed (65)
   Start at  09:44:21
   Duration  1.23s (environment 66%, import 26%, tests 6%, transform 4%, worker 1%)
```

#### `npm --prefix frontend run build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3084 modules transformed.
dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-CIRZJKzj.css                              40.74 kB │ gzip:   8.20 kB
dist/assets/index-_mhDkpnp.js                              764.91 kB │ gzip: 234.87 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 404ms
```

#### `cd frontend && npx prettier --check "src/**/*.{ts,tsx,css}"`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.{ts,tsx,css}
Checking formatting...
src/app.tsxsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/graphql/me.tssrc/graphql/types.tssrc/index.csssrc/lib/apollo.test.tssrc/lib/apollo.tssrc/lib/constants.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/graphql-errors.tssrc/lib/session.test.tssrc/lib/session.tssrc/lib/use-sign-out.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/404.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.test.tssrc/store/auth.tsAll matched files use Prettier code style!
```

#### `cd backend && npx prettier --check "src/**/*.ts" "tests/**/*.ts"`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.ts tests/**/*.ts
Checking formatting...
src/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/period-validation.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/dashboard/dashboard.resolver.tssrc/modules/dashboard/dashboard.schemas.tssrc/modules/dashboard/dashboard.service.tssrc/modules/dashboard/dashboard.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/dashboard.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dashboard-validation.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tsAll matched files use Prettier code style!
```

---

## Bloco 2 — Telas Entrar e Cadastro (e ajuste `--container-auth`)

### O que foi feito
- **Ajuste prévio (`5cd540e`):** criado o token `--container-auth: 448px` no `@theme` (`frontend/src/index.css`) e substituídos os 4 usos de `max-w-[448px]` por `max-w-auth` em `pages/_layouts/auth.tsx`, `components/auth-checking-skeleton.tsx`, `pages/error.tsx` e `pages/404.tsx`.
- **Medidas do Figma e `docs/DESIGN.md`:** card de autenticação com `p-8` (32 px), `Input` e `Button` padrão do shadcn ajustados para `h-12` (48 px, sem reescrever os componentes), placeholder `gray-400` e `docs/DESIGN.md` atualizado (`~44px` → `48px, medido no Figma`) com registro `[design]` em `docs/ERROS.md`.
- **Operações GraphQL (`frontend/src/graphql/login.ts`, `register.ts`, `types.ts`):** `LOGIN_MUTATION` e `REGISTER_MUTATION` com `gql` e tipos de entrada/resposta escritos à mão em `types.ts`.
- **Schemas Zod (`frontend/src/pages/auth/auth.schemas.ts`):** `signUpSchema` e `signInSchema` replicando FSD 6.1 e mensagens exatas do FSD 6.2 (nome com trim 2–80; e-mail até 254 em minúsculo; senha 8–72 caracteres e ≤ 72 bytes UTF-8 via `TextEncoder`, nunca recortada nem alterada).
- **Componentes compartilhados (`frontend/src/components/`):** `FormField` (label 14/500, ícone à esquerda `gray-400`, borda e mensagem `danger` em erro, dica opcional), `PasswordField` (ícone `lock`, alternância mostrar/ocultar com `eye`/`eye-closed` e `aria-label`) e `OrDivider` (divisor `"ou"`).
- **Tela Entrar (`frontend/src/pages/auth/sign-in.tsx`):** React Hook Form + `zodResolver`, `Checkbox` `"Lembrar-me"`, link `"Recuperar senha"` (toast `"Em breve."`), botão **Entrar** com `disabled` + `Spinner` durante envio, `INVALID_CREDENTIALS` como `Alert` no topo do formulário, `VALIDATION` mapeado para o campo via `extensions.fields`, erro geral/rede em toast e botão secundário **Criar conta** (`/cadastro`).
- **Tela Cadastro (`frontend/src/pages/auth/sign-up.tsx`):** React Hook Form + `zodResolver`, Nome completo, E-mail, Senha com dica, botão **Cadastrar** com `disabled` + `Spinner`, `EMAIL_TAKEN` exibido no campo e-mail, `VALIDATION` por campo, erro geral/rede em toast, sucesso salva sessão com `remember = false` (`sessionStorage`) e vai ao Dashboard, e botão secundário **Fazer login** (`/`).
- **Ajustes em `components/ui/`:**
  - `button.tsx`: altura da variante `size.default` alterada de `h-8` para `h-12` (48 px).
  - `input.tsx`: altura alterada de `h-8` para `h-12` (48 px), padding horizontal `px-3` e placeholder `gray-400`.
  - `checkbox.tsx` e `alert.tsx`: adicionados pela CLI do shadcn (`npx shadcn@latest add checkbox alert --yes`); ajustado apenas o import `cn` para `@/lib/utils` e ordenação de imports/exports (a CLI não resolveu `@/*` em `tsconfig.app.json`).

### Pacotes instalados (Bloco 2)
- `react-hook-form@^7.93.0`: gerenciamento de formulários de login e cadastro (permitido pelo brief; `peerDependencies` compatível com React 19).
- `@hookform/resolvers@^7.0.20`: integração `zodResolver` entre React Hook Form e Zod 4 (permitido pelo brief; `peerDependencies` compatível com `zod@^4.0.0` e `react-hook-form@^7.55.0`).
- Componentes shadcn adicionados via CLI (`checkbox`, `alert`): sem pacotes extras (o pacote indevido `cn` instalado pela CLI por conta do `tsconfig` foi desinstalado).

### Ciclo TDD (Bloco 2)
- **Vermelho (`83e8a9a`):** adicionado `frontend/src/pages/auth/auth.schemas.test.ts` (21 testes com `it.each` e casos de controle para nome, e-mail e senha em caracteres e bytes UTF-8). Resultado: 1 suite falhou (`auth.schemas.test.ts`, módulo inexistente) e 65 testes já passavam:
  - `src/lib/format.test.ts` (29 testes): testes pré-existentes da F5.
  - `src/components/nav-link.test.tsx` (2 testes): testes pré-existentes da F5.
  - `src/store/auth.test.ts` (13 testes): testes pré-existentes do Bloco 1 da F6.
  - `src/lib/session.test.ts` (6 testes): testes pré-existentes do Bloco 1 da F6.
  - `src/lib/apollo.test.ts` (2 testes): testes pré-existentes do Bloco 1 da F6.
  - `src/routes.test.tsx` (13 testes): testes pré-existentes da F5 e do Bloco 1 da F6.
- **Verde (`b09ca70`):** implementação das telas, componentes, schemas, GraphQL e setup de teste (`src/test-setup.ts` com stub de `ResizeObserver` para o `Checkbox` do Radix em `jsdom` + `ApolloProvider` em `routes.test.tsx`). Todos os 86 testes passaram sem alterar `auth.schemas.test.ts`.
- **Refatorar (`98c1b2f`):** extraído `applyValidationFieldErrors` em `frontend/src/lib/graphql-errors.ts` para eliminar a duplicação do mapeamento de `extensions.fields` entre `sign-in.tsx` e `sign-up.tsx` (removendo também casts `as` no loop), sem alterar comportamento nem testes. Prettier rodado antes de cada commit.

### Conferência manual com o backend rodando
- **Servidores testados:** `DATABASE_URL="file:/tmp/financy-manual-f6.db" npm --prefix backend run db:deploy` aplicou a migração `20261209175216_init` sem erro; backend (`:4000`) e frontend (`:5173`, com `VITE_BACKEND_URL=http://localhost:4000/graphql`) subiram limpos.
- **Bloqueio na automação do navegador:** ao tentar conectar no Chrome para executar a conferência interativa, o Chrome local não estava com depuração remota ativa (`Could not find DevToolsActivePort for chrome at /home/gabezin/.config/google-chrome/DevToolsActivePort`). Os servidores temporários e o banco `/tmp/financy-manual-f6.db` foram encerrados/removidos.
- **Passos pendentes para conferência manual local pelo usuário (com backend e frontend rodando):**
  1. Abrir `/` → clicar em **Criar conta** (`/cadastro`) → preencher nome, e-mail e senha → clicar em **Cadastrar** → conferir redirecionamento para o Dashboard em `/` e sessão gravada somente em `sessionStorage`.
  2. Recarregar a página (F5) → conferir que a sessão permanece ativa via `me` e o Dashboard continua visível.
  3. Limpar sessão / sair e entrar em `/` com **Lembrar-me** marcado → conferir gravação somente em `localStorage` → fechar e reabrir a aba em `/` e conferir que a sessão permanece.
  4. Tentar entrar com senha errada → conferir `Alert` no topo do formulário: `"E-mail ou senha inválidos."`.
  5. Tentar cadastrar o mesmo e-mail em `/cadastro` → conferir erro no campo E-mail: `"Este e-mail já está cadastrado."`.
  6. Desligar o backend e tentar enviar o formulário → conferir toast `"Não foi possível completar a ação. Tente novamente."` e que o botão volta a ficar ativo.

### Saídas literais das verificações (Fim da F6)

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


 ❯ src/routes.test.tsx [queued]

 Test Files 0 passed (7)
      Tests 0 passed (0)
   Start at 14:06:02
   Duration 703ms
 ✓ src/lib/format.test.ts (29 tests) 16ms

 ❯ src/components/nav-link.test.tsx [queued]
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts [queued]
 ❯ src/pages/auth/auth.schemas.test.ts [queued]
 ❯ src/routes.test.tsx [queued]
 ❯ src/store/auth.test.ts 0/13

 Test Files 1 passed (7)
      Tests 29 passed (42)
   Start at 14:06:02
   Duration 802ms
 ✓ src/store/auth.test.ts (13 tests) 10ms
 ✓ src/pages/auth/auth.schemas.test.ts (21 tests) 11ms

 ❯ src/components/nav-link.test.tsx 0/2
 ❯ src/lib/apollo.test.ts [queued]
 ❯ src/lib/session.test.ts 0/6
 ❯ src/routes.test.tsx [queued]

 Test Files 3 passed (7)
      Tests 63 passed (71)
   Start at 14:06:02
   Duration 903ms
 ✓ src/lib/session.test.ts (6 tests) 12ms
 ✓ src/components/nav-link.test.tsx (2 tests) 77ms

 ❯ src/lib/apollo.test.ts 0/2
 ❯ src/routes.test.tsx [queued]

 Test Files 5 passed (7)
      Tests 71 passed (73)
   Start at 14:06:02
   Duration 1.10s
 ✓ src/lib/apollo.test.ts (2 tests) 4ms

 ❯ src/routes.test.tsx 0/13

 Test Files 6 passed (7)
      Tests 73 passed (86)
   Start at 14:06:02
   Duration 1.41s

 ❯ src/routes.test.tsx 1/13

 Test Files 6 passed (7)
      Tests 74 passed (86)
   Start at 14:06:02
   Duration 1.51s
 ✓ src/routes.test.tsx (13 tests) 191ms

 Test Files  7 passed (7)
      Tests  86 passed (86)
   Start at  14:06:02
   Duration  1.62s (environment 66%, import 25%, tests 5%, transform 2%, setup 1%)
```

#### `npm --prefix frontend run build`
```text
npm notice run financy-frontend@0.0.0 build
npm notice run vite build
vite v8.4.3 building client environment for production...
✓ 3099 modules transformed.
dist/index.html                                              0.39 kB │ gzip:   0.26 kB
dist/assets/Logo-DqlRxsVm.svg                                6.19 kB │ gzip:   2.33 kB
dist/assets/inter-vietnamese-wght-normal-DhWuCktV.woff2     10.30 kB
dist/assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2      11.33 kB
dist/assets/inter-cyrillic-wght-normal-2agz58b6.woff2       18.78 kB
dist/assets/inter-greek-wght-normal-Cya7PFu9.woff2          18.90 kB
dist/assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2   25.98 kB
dist/assets/inter-latin-wght-normal-B-_oQOMI.woff2          48.36 kB
dist/assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2      85.16 kB
dist/assets/index-Cl1xiABq.css                              46.52 kB │ gzip:   9.07 kB
dist/assets/index-D8HKflA3.js                              829.03 kB │ gzip: 256.14 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 450ms
```

#### `cd frontend && npx prettier --check "src/**/*.{ts,tsx,css}" vitest.config.ts`
```text
npm notice run financy-frontend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.{ts,tsx,css} vitest.config.ts
Checking formatting...
src/app.tsxsrc/components/account-menu.tsxsrc/components/auth-checking-skeleton.tsxsrc/components/form-field.tsxsrc/components/header.tsxsrc/components/nav-link.test.tsxsrc/components/nav-link.tsxsrc/components/or-divider.tsxsrc/components/password-field.tsxsrc/components/ui/alert.tsxsrc/components/ui/avatar.tsxsrc/components/ui/button.tsxsrc/components/ui/card.tsxsrc/components/ui/checkbox.tsxsrc/components/ui/dropdown-menu.tsxsrc/components/ui/input.tsxsrc/components/ui/label.tsxsrc/components/ui/separator.tsxsrc/components/ui/skeleton.tsxsrc/components/ui/sonner.tsxsrc/components/ui/spinner.tsxsrc/graphql/login.tssrc/graphql/me.tssrc/graphql/register.tssrc/graphql/types.tssrc/index.csssrc/lib/apollo.test.tssrc/lib/apollo.tssrc/lib/constants.tssrc/lib/env.tssrc/lib/format.test.tssrc/lib/format.tssrc/lib/graphql-errors.tssrc/lib/session.test.tssrc/lib/session.tssrc/lib/use-sign-out.tssrc/lib/utils.tssrc/main.tsxsrc/pages/_layouts/app.tsxsrc/pages/_layouts/auth.tsxsrc/pages/404.tsxsrc/pages/app/categories/categories.tsxsrc/pages/app/dashboard/dashboard.tsxsrc/pages/app/profile/profile.tsxsrc/pages/app/transactions/transactions.tsxsrc/pages/auth/auth.schemas.test.tssrc/pages/auth/auth.schemas.tssrc/pages/auth/sign-in.tsxsrc/pages/auth/sign-up.tsxsrc/pages/error.tsxsrc/routes.test.tsxsrc/routes.tsxsrc/store/auth.test.tssrc/store/auth.tssrc/test-setup.tsvitest.config.tsAll matched files use Prettier code style!
```

#### `cd backend && npx prettier --check "src/**/*.ts" "tests/**/*.ts"`
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src/**/*.ts tests/**/*.ts
Checking formatting...
src/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/dates.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/period-validation.tssrc/lib/prisma.tssrc/lib/text-validation.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/modules/dashboard/dashboard.resolver.tssrc/modules/dashboard/dashboard.schemas.tssrc/modules/dashboard/dashboard.service.tssrc/modules/dashboard/dashboard.types.tssrc/modules/transaction/transaction.resolver.tssrc/modules/transaction/transaction.schemas.tssrc/modules/transaction/transaction.service.tssrc/modules/transaction/transaction.types.tssrc/server.tstests/helpers/graphql-test.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/dashboard.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/integration/transaction-list.test.tstests/integration/transaction.test.tstests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/dashboard-validation.test.tstests/unit/dates.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/transaction-filter-validation.test.tstests/unit/transaction-service.test.tstests/unit/transaction-validation.test.tstests/unit/validation-rules.test.tsAll matched files use Prettier code style!
```
