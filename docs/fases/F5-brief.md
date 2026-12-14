# Brief F5 — Front base (padrão pizza.shop)

Referência: `docs/FSD.md` seções 2.1 a 2.4, 3.3, 7.2, 8.0, 8.1, 10.1 (item 10), 10.3, F5 da seção 11, 11.3 e 11.4; `docs/DESIGN.md` inteiro. Branch única `feat/front-base` (PLANO.md). Ciclo TDD onde houver lógica (`test` → `feat`/`fix` → `refactor`); configuração e estilo sem lógica entram em commits `chore`/`feat` sem teste. Ao fim de cada bloco: verificações verdes, commit, `docs/fases/F5-resultado.md` atualizado. O PR só é aberto pelo usuário depois do Bloco 2.

**Revisão de 14/12 (decisão do usuário):** o front segue o padrão do projeto pizza.shop do curso (Rocketseat, D01 nível 08): shadcn/ui gerado pela CLI para todo componente de interface que ele oferecer, layouts com `Outlet`, uma pasta por página com os componentes dela, alias `@/`, `sonner` para toasts e React Hook Form + Zod nos formulários. Objetivo: código enxuto, componentizado e fácil de crescer. O Bloco 1 já feito continua valendo; o Bloco 1b adapta a base a esse padrão.

## Regras comuns
- Regras do AGENTS.md valem integralmente. Escopo desta fase: estrutura, ferramentas e esqueleto. **Telas reais ficam para F6–F9**: as páginas aqui são placeholders (título e nada mais).
- **shadcn primeiro:** antes de escrever um componente de interface à mão, usar o equivalente do shadcn (`npx shadcn@latest add <nome>`). Os arquivos de `src/components/ui/` são gerados pela CLI e só recebem ajustes de variante exigidos pelo DESIGN (ex.: variante `destructive-outline`); não reescrever. Componente próprio só quando o shadcn não tiver (ex.: `CategoryTag`) e, então, composto a partir dos do shadcn.
- **Componentização (padrão pizza.shop):** componente usado só por uma página fica na pasta da página (ex.: `pages/app/transactions/transaction-table-row.tsx`); usado por 2+ páginas vai para `src/components/`. Página só compõe componentes; formatação fica em `lib/format.ts`.
- `graphql-codegen` está **cortado** (FSD 11.4): tipos à mão em `src/graphql/types.ts`, só os usados na fase.
- Testes do front (FSD 11.3, modo leve, no estilo do curso com Vitest + Testing Library): `lib/format.ts`, redirecionamento de rotas e componentes com lógica (nesta fase, o `NavLink`). Sem MSW, snapshot ou teste de estilo.
- Dependências permitidas (versões estáveis; conferir `npm info <pacote> peerDependencies`, FSD 2.2): as do Bloco 1, mais as que a CLI do shadcn instalar (`radix-ui`, `class-variance-authority`, `tw-animate-css`, `shadcn`), `sonner`, `@fontsource-variable/inter`, `eslint-plugin-simple-import-sort` e `prettier-plugin-tailwindcss`. React Hook Form e `@hookform/resolvers` entram na F6. Nenhum outro pacote sem registrar o motivo no resultado.
- **Não adotar** do pizza.shop: `react-helmet-async` (o React 19 aceita `<title>` direto no componente), `@rocketseat/eslint-config` (exige ESLint 8; o projeto usa ESLint 9 em config plana, como o backend), React Query e axios (o FSD exige Apollo Client), tema escuro (FSD 13).
- Nunca ler `.env`; `frontend/.env.example` não muda.
- Nomes: arquivos em kebab-case (AGENTS.md), componentes exportados em PascalCase. Única exceção: `Logo.svg`.

## Bloco 1 — Projeto, ferramentas, tokens e formatação (CONCLUÍDO)
Feito nos commits `0184afb` a `408b489`: Vite + React + TS, scripts, CI sem `--if-present`, tokens no `@theme`, `env.ts`, `format.ts` (29 testes; o `Intl` usa espaço não separável `\u00a0` depois de `R$`, e os testes comparam com ele), `constants.ts` e `cn`.

## Bloco 1b — Adaptação ao padrão pizza.shop
Fazer:
- Alias `@/` → `src/` no `tsconfig`, no `vite.config.ts` e no Vitest; imports internos passam a usar `@/`.
- `npx shadcn@latest init` (cor base neutra, variáveis CSS, sem tema escuro) com `components.json` apontando para `src/index.css`, `@/components/ui` e `@/lib/utils` (o `cn` já existente).
- **Tema do shadcn = DESIGN:** mapear as variáveis do shadcn para os tokens do DESIGN em `src/index.css`: `--primary` = brand-base (hover brand-dark), `--primary-foreground` = white, `--destructive` = danger, `--background` = gray-100, `--card`/`--popover` = white, `--foreground` = gray-800, `--muted` = gray-100, `--muted-foreground` = gray-500, `--border` = gray-200, `--input` = gray-300, `--ring` = brand-base. Raio: botões, inputs e cards com **8px** (DESIGN) — ajustar `--radius` e a escala derivada para que `rounded-md` e `rounded-lg` deem 8px. Remover o bloco de tema escuro (`.dark` e `@custom-variant dark`) que a CLI gerar. Manter os tokens próprios do Bloco 1 (cinzas, famílias de cor das categorias, `success`).
- Componentes base pela CLI: `button`, `input`, `label`, `card`, `sonner`, `skeleton`, `dropdown-menu`, `avatar`, `separator`. Para o botão com carregamento (DESIGN: spinner `loader-circle` + `disabled`), usar o componente do shadcn se a CLI oferecer (ex.: `spinner`); senão, prop `isLoading` no `Button`. Registrar a escolha no resultado.
- Fonte Inter por `@fontsource-variable/inter` importada no CSS, no lugar do link do Google Fonts no `index.html`.
- ESLint: acrescentar `eslint-plugin-simple-import-sort` (regras `imports` e `exports` como erro) e proibir `innerHTML`/`outerHTML` (`no-restricted-properties` ou `no-restricted-syntax`), além de `react/no-danger` e `no-eval`; provar com um arquivo temporário que o lint falha e apagá-lo antes do commit. Prettier: acrescentar `prettier-plugin-tailwindcss` **só no frontend**, mantendo as demais opções iguais às do backend.
- `docs/FSD.md` 3.3 e `docs/DESIGN.md` (ordenado por este brief, com linhas `[spec]`/`[design]` no ERROS.md): trocar a árvore do FSD 3.3 pela estrutura abaixo; no DESIGN, trocar "Google Fonts" por "`@fontsource-variable/inter`" e acrescentar uma tabela curta "variável do shadcn → token".

Estrutura alvo (novo FSD 3.3):
```
frontend/src/
├─ main.tsx, app.tsx, routes.tsx, index.css
├─ assets/          Logo.svg
├─ lib/             apollo.ts, env.ts, format.ts, constants.ts, utils.ts (cn)
├─ graphql/         types.ts (tipos à mão) e um arquivo por operação (F6+)
├─ store/           auth.ts (Zustand)
├─ components/      ui/ (shadcn), header.tsx, nav-link.tsx, account-menu.tsx e componentes usados por 2+ páginas
└─ pages/
   ├─ _layouts/     app.tsx (cabeçalho + Outlet, privado), auth.tsx (card central + Outlet, só visitante)
   ├─ auth/         sign-in.tsx, sign-up.tsx
   ├─ app/          dashboard/, transactions/, categories/, profile/ (cada pasta com a página e os componentes e modais só dela)
   └─ error.tsx     error boundary da rota ("Algo deu errado. Recarregue a página.")
```

Aceite:
- `npm ci`, `lint`, `typecheck`, `test`, `build` verdes; `prettier --check` limpo nos dois projetos; os 29 testes de `format.ts` continuam verdes sem alteração.
- Um `<Button>` padrão renderiza em `brand-base`, raio 8px, foco em anel `brand-base` (conferência manual no `npm run dev`, descrita no resultado).
- Nenhum arquivo de `components/ui/` reescrito à mão além de variantes do DESIGN (listar no resultado o que mudou em cada um).

## Bloco 2 — Apollo, sessão mínima, rotas, layouts e cabeçalho
Fazer:
- `src/store/auth.ts` (Zustand), **mínimo**: `token`, `user` (`id`, `name`, `email`), `isCheckingAuth` (começa `false`), `setSession` e `clearSession`. Persistência, "Lembrar-me", `me` e expiração ficam para a F6.
- `src/lib/apollo.ts`: Apollo Client com `HttpLink` para `env.VITE_BACKEND_URL` e link de autenticação que injeta `Authorization: Bearer <token>` lendo o store a cada requisição (sem cabeçalho quando não há token). Link de erro `UNAUTHENTICATED` fica para a F6.
- `src/routes.tsx` com `createBrowserRouter` e os dois layouts (padrão pizza.shop), regras do FSD 7.2: `/` mostra `SignIn` (no layout auth) sem sessão e `Dashboard` (no layout app) com sessão; `/cadastro` só para visitantes (com sessão → `/`); `/transacoes`, `/categorias`, `/perfil` privadas (visitante → `/`); qualquer outra rota → `/`. Com `isCheckingAuth: true`, nenhuma rota redireciona e aparece um `Skeleton`. Error boundary da rota com `pages/error.tsx`.
- Páginas placeholder: `pages/auth/sign-in.tsx` (`SignIn`), `pages/auth/sign-up.tsx` (`SignUp`), `pages/app/dashboard/dashboard.tsx` (`Dashboard`), `pages/app/transactions/transactions.tsx` (`Transactions`), `pages/app/categories/categories.tsx` (`Categories`), `pages/app/profile/profile.tsx` (`Profile`). Cada uma com `<title>` nativo do React 19 (`"<Página> | Financy"`).
- `pages/_layouts/auth.tsx`: logo acima de um `Card` central (~448px) sobre `gray-100` (DESIGN), com `Outlet`.
- `pages/_layouts/app.tsx`: `Header` + conteúdo com largura máxima e espaçamentos do DESIGN + `Outlet`.
- `components/header.tsx` (FSD 8.1): logo (link para `/`), `NavLink` para "Dashboard", "Transações", "Categorias" e `AccountMenu` (`Avatar` do shadcn com `getInitials(user.name)`, levando a `/perfil`). Em tela pequena os links vão para um menu compacto com `DropdownMenu` (mobile-first).
- `components/nav-link.tsx`: envolve o `Link` do React Router e marca o ativo (`brand-base`, peso 600) pela rota atual, como no pizza.shop.
- `<Toaster />` do `sonner` montado uma vez em `app.tsx`.
- `src/graphql/types.ts`: só `User` e os enums `CategoryIcon`, `CategoryColor`, `TransactionType`.

Aceite (ciclo TDD, Testing Library + `createMemoryRouter`):
- Rotas: visitante em `/transacoes`, `/categorias`, `/perfil` e `/qualquer` vai para `/` e vê o login; com sessão, `/` mostra o Dashboard e `/cadastro` volta para `/`; com `isCheckingAuth: true`, `/transacoes` não redireciona e mostra o skeleton. Cada redirecionamento tem caso de controle (com sessão, a mesma rota abre a página).
- `NavLink`: ativo na rota dele e não ativo em outra (como na aula "teste unitário NavLink").
- `npm run dev` sobe e mostra o login em `/` dentro do layout auth (conferência manual descrita no resultado).
- Lint barra `dangerouslySetInnerHTML`, `eval`, `innerHTML` e `outerHTML`.

## Fim da F5
`docs/STATUS.md` (F4 concluída com PR #20; F5 pronta para PR), `docs/fases/F5-resultado.md` com os blocos 1, 1b e 2 e saída literal das verificações dos dois projetos, `docs/ERROS.md` com o que aparecer (coluna Prevenção) e dívidas novas na seção "Dívidas técnicas" do `docs/PLANO.md`. Não avançar para a F6.
