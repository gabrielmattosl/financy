# STATUS — Financy

Atualizado pelo agente ao fim de cada sessão.

## Resumo
- Fase atual: F3 (categorias)
- Última tarefa concluída: Processo e documentação (`docs/processo-vcg`, PR #17) e F3.1 Categorias CRUD (`feat/categorias-crud`, PR #16)
- Próxima tarefa: abrir PR da F3.2 Categorias Overview (`feat/categorias-overview`); após merge, iniciar F4 Transações e Dashboard (`feat/transacoes-dashboard`)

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
| F3.2 Categorias Overview | `feat/categorias-overview` | — | pronta para PR | Query protegida `categories: CategoriesOverview!`, ordenação pt-BR sem caixa/acentos, `totalCategories`, `totalTransactions`, `mostUsed` com desempate alfabético, número fixo de consultas, `schema.graphql` atualizado e 219 testes verdes |
