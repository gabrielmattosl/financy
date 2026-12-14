# Brief F5 — Front base

Referência: `docs/FSD.md` seções 2.1 a 2.4, 3.3, 7.2, 8.0, 8.1, 10.1 (item 10), 10.3, F5 da seção 11, 11.3 e 11.4; `docs/DESIGN.md` inteiro. Branch única `feat/front-base` (PLANO.md), em **2 blocos na ordem abaixo**, cada um com o seu ciclo TDD onde houver lógica (`test` → `feat`/`fix` → `refactor`). Configuração e estilo sem lógica entram em commits `chore`/`feat` sem teste. Ao fim de cada bloco: verificações verdes, commit, `docs/fases/F5-resultado.md` atualizado. O PR só é aberto pelo usuário depois do Bloco 2.

## Regras comuns
- Regras do AGENTS.md valem integralmente. Escopo do front nesta fase: estrutura, ferramentas e esqueleto. **Telas reais ficam para F6–F9**: as páginas aqui são placeholders (título da página e nada mais).
- `graphql-codegen` está **cortado** (FSD 11.4): tipos do front escritos à mão em `src/graphql/types.ts`, só os usados na fase, espelhando `backend/schema.graphql`.
- Testes do front (FSD 11.3, modo leve): só `lib/format.ts` e o redirecionamento de rotas. Sem teste de estilo, de componente visual ou de snapshot.
- Dependências permitidas (versões estáveis mais recentes; conferir `npm info <pacote> peerDependencies` antes de travar o lockfile, FSD 2.2): `react`, `react-dom`, `react-router`, `@apollo/client` + `graphql@16` + `rxjs`, `zustand`, `zod`, `tailwindcss` + `@tailwindcss/vite`, `lucide-react`, `clsx` + `tailwind-merge` (utilitário `cn` do shadcn), e em desenvolvimento: `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `eslint` (com `eslint-plugin-react` para `react/no-danger`, e os plugins de hooks), `prettier`. Componentes shadcn/ui (e `@radix-ui/*`) só quando uma tela precisar, a partir da F6. Nenhum outro pacote sem registrar o motivo no resultado.
- Nunca ler `.env`; `frontend/.env.example` já existe e não muda.
- Nomes: arquivos em kebab-case (AGENTS.md), componentes exportados em PascalCase com os nomes do FSD 3.3 (ex.: `login-page.tsx` exporta `LoginPage`; `header.tsx` exporta `Header`). Única exceção: `Logo.svg` (FSD 3.3).

## Bloco 1 — Projeto, ferramentas, tokens e formatação
Fazer:
- Projeto Vite + React + TypeScript estrito em `frontend/` (ESM), mantendo o `package.json` e o `.env.example` existentes (nome, `private`, `engines`). Scripts (FSD 2.4): `dev`, `build`, `preview`, `test`, `lint`, `typecheck`. O script `codegen` **não** existe (cortado).
- ESLint com `react/no-danger` ligado e Prettier com a mesma configuração do backend. `npx prettier --check .` limpo.
- **CI:** remover `--if-present` de `lint`, `typecheck`, `test` e `build` em `.github/workflows/ci.yml` (nota F5 do PLANO.md), para o CI falhar se faltar script em qualquer projeto. Não mexer no resto do workflow.
- Tailwind v4 com `@tailwindcss/vite`; **todos** os tokens do DESIGN.md como variáveis em `@theme` em `src/index.css` (cores, famílias das 7 cores de categoria com `dark`/`base`/`light`, `danger`, `success`, raio, fonte). Inter pelo Google Fonts no `index.html` (pesos 400, 500, 600, 700). Fundo da página `gray-100`, `tabular-nums` disponível como utilitário.
- `src/lib/env.ts`: valida `VITE_BACKEND_URL` com Zod (URL obrigatória); se faltar ou for inválida, lança erro com mensagem clara sem mostrar o valor.
- `src/lib/format.ts` (ciclo TDD), funções puras, regras do FSD 8.0:
  - `formatCurrency(cents)`: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` sobre o valor absoluto de `cents / 100`; negativo recebe `−` (U+2212) na frente; zero e positivo sem sinal. Ex.: `123456` → `R$ 1.234,56`; `-500` → `−R$ 5,00`.
  - `formatSignedCurrency(cents)`: igual, mas positivo recebe `+` (saldo por categoria do Dashboard): `+R$ 1,00`, `−R$ 1,00`, `R$ 0,00`.
  - `formatTransactionAmount(cents, type)`: `INCOME` → `+R$ …`, `EXPENSE` → `−R$ …` (valor sempre positivo na transação).
  - `formatCivilDate('YYYY-MM-DD')` → `dd/mm/aa` **reordenando o texto**, sem `new Date` (`2026-12-14` → `14/12/26`; `2026-01-01` → `01/01/26`).
  - `getInitials(name)`: regra do FSD 8.1, em maiúsculas, ignorando espaços extras (`"Ana"` → `AN`; `"ana maria silva"` → `AS`; `"  Ágata  Souza "` → `ÁS`).
- `src/lib/constants.ts`: mapa dos 16 ícones de categoria (enum `CategoryIcon` do schema → componente `lucide-react`) e das 7 cores (enum `CategoryColor` → classes de `dark`/`base`/`light`), um mapa único para todo o front.
- `src/assets/Logo.svg` já está no repo (copiado pelo usuário junto com este brief).

Aceite:
- `npm ci`, `lint`, `typecheck`, `test` e `build` verdes no `frontend/`; `prettier --check` limpo nos dois projetos.
- Testes de `format.ts` cobrem todos os exemplos acima, mais `0`, `1`, `2000000000` e um saldo negativo grande (soma acima do limite do `Int`, ex.: `-3000000000`).
- **Cuidado (não escrito no FSD):** o `Intl` separa `R$` do número com espaço não separável (`\u00a0`). Os testes comparam com a string exata que o `Intl` produz; não trocar por espaço comum no código.
- Nenhuma cor, tamanho ou raio fora do DESIGN.md (regra 1 do DESIGN; faltando algo, linha `[design]` no ERROS.md).

## Bloco 2 — Apollo, sessão mínima, rotas e layout
Fazer:
- `src/store/auth.ts` (Zustand), **mínimo**: `token`, `user` (`id`, `name`, `email`), `isCheckingAuth` (começa `false` nesta fase), `setSession` e `clearSession`. Persistência em storage, "Lembrar-me", chamada a `me` e expiração ficam para a F6.
- `src/lib/apollo.ts`: Apollo Client com `HttpLink` para `env.VITE_BACKEND_URL` e link de autenticação que injeta `Authorization: Bearer <token>` lendo o store a cada requisição (sem cabeçalho quando não há token). Link de erro de `UNAUTHENTICATED` fica para a F6.
- `src/routes.tsx` com React Router, regras do FSD 7.2: `/` mostra `LoginPage` sem sessão e `DashboardPage` com sessão; `/cadastro` só para visitantes (com sessão → `/`); `/transacoes`, `/categorias` e `/perfil` privadas (visitante → `/`); qualquer outra rota → `/`. Enquanto `isCheckingAuth` for `true`, nenhuma rota redireciona e aparece um skeleton de carregamento.
- Páginas placeholder em `src/pages/` exportando os nomes do FSD 3.3 (`LoginPage`, `SignupPage`, `DashboardPage`, `TransactionsPage`, `CategoriesPage`, `ProfilePage`), arquivos em kebab-case.
- `src/components/layout/header.tsx` (FSD 8.1 e DESIGN): logo (link para `/`), links "Dashboard", "Transações", "Categorias" com o ativo em `brand-base` e peso 600, avatar com `getInitials(user.name)` levando a `/perfil`; em tela pequena os links vão para um menu compacto (mobile-first). `PageShell` (`page-shell.tsx`) com largura máxima e espaçamentos do DESIGN. Só as páginas internas usam o cabeçalho.
- Error boundary na raiz com "Algo deu errado. Recarregue a página." (FSD 10.3), sem detalhes técnicos.
- `src/graphql/types.ts`: tipos à mão só do que esta fase usa (`User`, enums `CategoryIcon`, `CategoryColor`, `TransactionType`).

Aceite:
- Teste de rotas (Testing Library + `MemoryRouter`, ciclo TDD): visitante em `/transacoes`, `/categorias`, `/perfil` e `/qualquer` vai para `/` e vê o login; com sessão, `/` mostra o Dashboard e `/cadastro` volta para `/`; com `isCheckingAuth: true`, `/transacoes` não redireciona e mostra o carregamento. Cada teste de redirecionamento tem caso de controle (com sessão, a mesma rota abre a página).
- `npm run dev` sobe e mostra o login em `/` (conferência manual no resultado: a tela abre com o fundo e a fonte do DESIGN).
- Sem `dangerouslySetInnerHTML`, `eval` ou `innerHTML` (lint).

## Fim da F5
`docs/STATUS.md` (F4 concluída com PR #20; F5 pronta para PR), `docs/fases/F5-resultado.md` com os 2 blocos e saída literal das verificações dos dois projetos, `docs/ERROS.md` com o que aparecer (coluna Prevenção) e dívidas novas na seção "Dívidas técnicas" do `docs/PLANO.md`. Não avançar para a F6.
