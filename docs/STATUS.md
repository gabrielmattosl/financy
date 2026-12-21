# STATUS — Financy

Atualizado pelo agente ao fim de cada sessão.

## Resumo
- Fase atual: F10 (Revisão final) — Blocos 1, 2, 3 e ajuste final concluídos em `chore/revisao-final` (pronta para PR)
- Última tarefa concluída: F10 Ajuste final — menu do cabeçalho centralizado (`728b268`), filtros de transações redistribuídos (`5e16c72`), fechamento dos modais de edição corrigido em TDD (`2dfa55c`, `48ca7da`, `8d812ca`) e rótulos de Ícone/Cor associados aos grupos (`1a618b7`); conferência e medidas no `navegador-teste` registradas em `docs/fases/F10-resultado.md`
- Próxima tarefa: Abrir PR de `chore/revisao-final` para `main` (feito pelo usuário)

## Tarefas
| Tarefa | Branch | PR | Estado | Observações |
|---|---|---|---|---|
| F0 Estrutura inicial | `chore/estrutura-inicial` | #1 | concluída | CI verde; `main` protegida com checks obrigatórios |
| F1.1 Ferramentas do backend | `chore/backend-tooling` | #3 | concluída | `npm ci`, `lint`, `typecheck`, `test` e `build` verdes |
| F1.2 Validação do ambiente | `feat/env-validacao` | #4 | concluída | `zod` e `dotenv`; `env.ts` e 11 testes unitários em `env.test.ts`; `npm ci`, `lint`, `typecheck`, `test` e `build` verdes |
| F1.3 Servidor base | `feat/backend-servidor` | #5 | concluída | `express@5`, `helmet`, `cors`, `reflect-metadata`, `supertest`; `logger.ts`, `app.ts`, `server.ts` e 9 novos testes (logger, `/health`, helmet, CORS, limite 100kb); `npm ci`, `lint`, `typecheck`, `test` e `build` verdes |
| F1 Refactor e ciclo TDD | `refactor/codigo-limpo-e-ciclo-tdd` | #6 | concluída | Refactor de `env`, `app`, `logger`, `server`; TDD e estilo em `AGENTS.md` |
| F1.4 Prisma e migração | `feat/prisma-schema` | #7 | concluída | Prisma `6.19.3`, schema FSD 4.1, migração `init`, `prisma.ts`, helper SQLite temporário e testes verdes |
| F1.5 Apollo base | `feat/apollo-base` | #8 | concluída | Apollo Server 5 em `/graphql`, `format-error`, profundidade máx. 8, `context`, `schema:emit` e `schema.graphql` versionado |
| F2 Brief (autenticação) | `docs/f2-brief` | #9 | concluída | Brief das 3 tarefas da F2 em `docs/fases/F2-brief.md` |
| F2.1 Cadastro e login | `feat/auth-cadastro-login` | #10, #11 | concluída | Cadastro, login, bcryptjs custo 10, JWT HS256, validação Zod, `schema.graphql` e 100 testes verdes |
| F2.2 Contexto JWT, guarda e `me` | `feat/auth-contexto` | #13 | concluída | Verificação JWT no contexto, `requireAuth`, query `me`, remoção de `ping`, sem ciclo de imports, logs silenciados e 122 testes verdes |
| F2.3 Perfil (`updateProfile`) | `feat/perfil-nome` | #14 | concluída | Mutation `updateProfile(name: String!): User!` protegida com `requireAuth`, validação Zod, isolamento por `userId`, `schema.graphql` atualizado e 138 testes verdes |
| F3.1 Categorias CRUD | `feat/categorias-crud` | #16 | concluída | Mutations `createCategory`, `updateCategory`, `deleteCategory`, validação de texto NFC/acento, agregação `groupBy`, isolamento por `userId`, FSD atualizado, `schema.graphql` atualizado e 207 testes verdes |
| Processo e documentação (VCG) | `docs/processo-vcg` | #17 | concluída | Coluna Prevenção e registros em `ERROS.md`, regras em `AGENTS.md`, prazo 20/12 e cortes FSD 11.4 em `PLANO.md`, `FSD.md` e `DECISOES_TECNICAS.md` |
| F3.2 Categorias Overview | `feat/categorias-overview` | #18 | concluída | Query protegida `categories: CategoriesOverview!`, ordenação pt-BR sem caixa/acentos, `totalCategories`, `totalTransactions`, `mostUsed` com desempate alfabético, número fixo de consultas, `schema.graphql` atualizado e 219 testes verdes |
| F4 Brief (transações e dashboard) | `docs/f4-brief` | #19 | concluída | Brief dos 3 blocos da F4 em `docs/fases/F4-brief.md` |
| F4 Transações e Dashboard | `feat/transacoes-dashboard` | #20 | concluída | Blocos 1, 2 e 3 concluídos (CRUD, query `transactions` e query `dashboard`), `schema.graphql` atualizado e 369 testes verdes |
| F5 Brief (front base) | `docs/f5-brief` | #21, #22 | concluída | Brief da F5 em `docs/fases/F5-brief.md` (revisado no padrão pizza.shop no PR #22) e `frontend/src/assets/Logo.svg` |
| F5 Front base | `feat/front-base` | #24 | concluída | Blocos 1, 1b e 2 concluídos (`tsconfig` app/node, Apollo, Zustand mínimo, rotas, layouts, cabeçalho, `NavLink`, `AccountMenu`, `ErrorPage` e 44 testes verdes) |
| F6 Brief (entrar e cadastro) | `docs/f6-brief` | #25 | concluída | Brief dos 2 blocos da F6 em `docs/fases/F6-brief.md` |
| F6 Entrar e Cadastro | `feat/front-auth` | #26 | concluída | Blocos 1 e 2 concluídos (store persistido, verificação `me` com timeout 10 s, link de erro `UNAUTHENTICATED`, `useSignOut`, 404, ajustes da F5, telas `SignIn` e `SignUp` com RHF/Zod/Apollo, 86 testes verdes); conferência manual feita na revisão em 15/12 |
| F7 Brief (categorias UI) | `docs/f7-brief` | #27, #28 | concluída | Brief dos 2 blocos da F7 em `docs/fases/F7-brief.md` |
| F7 Categorias (UI) | `feat/front-categorias` | #29 | concluída | Blocos 1 e 2 conferidos no `navegador-teste`, isolamento bfcache/abas (`session-sync.ts`), FSD 8.0/8.6 e `AGENTS.md` atualizados |
| F8 Brief (transações UI) | `docs/f8-brief` | #30 | concluída | Brief dos 2 blocos da F8 em `docs/fases/F8-brief.md` |
| F8 Transações (UI) | `feat/front-transacoes` | #31 | concluída | Blocos 1 e 2 concluídos e conferidos no `navegador-teste` (lista, filtros persistidos vinculados ao `userId`, paginação, exclusão, modal criar/editar e isolamento; 215 testes no front e 369 no back verdes) |
| F9 Brief (dashboard e perfil) | `docs/f9-brief` | #32 | concluída | Brief dos 2 blocos da F9 em `docs/fases/F9-brief.md` |
| F9 Dashboard e Perfil | `feat/front-dashboard-perfil` | #33 | concluída | Blocos 1 (Dashboard) e 2 (Perfil) concluídos e conferidos no `navegador-teste` com isolamento entre contas; 238 testes no front e 369 no back verdes |
| F10 Brief (revisão final) | `docs/f10-brief` | #34 | concluída | Brief dos 3 blocos da F10 em `docs/fases/F10-brief.md` |
| F10 Revisão final | `chore/revisao-final` | — | pronta para PR | Blocos 1, 2 e 3 + favicon (`f94be2d`), tour final e ajuste final (`728b268`..`1a618b7`) conferidos no `navegador-teste` (console sem erros e 0 issues de label); 256 testes no front e 369 no back verdes |
