# STATUS — Financy

Atualizado pelo agente ao fim de cada sessão.

## Resumo
- Fase atual: F1 (backend base)
- Última tarefa concluída: F1.2, validação do ambiente (`feat/env-validacao`, pronta para PR)
- Próxima tarefa: `feat/backend-servidor` (ver `docs/fases/F1-brief.md`, tarefa 3, após merge do PR da F1.2)

## Tarefas
| Tarefa | Branch | PR | Estado | Observações |
|---|---|---|---|---|
| F0 Estrutura inicial | `chore/estrutura-inicial` | #1 | concluída | CI verde; `main` protegida com checks obrigatórios |
| F1.1 Ferramentas do backend | `chore/backend-tooling` | — | pronta para PR | `npm ci`, `lint`, `typecheck`, `test` e `build` verdes |
| F1.2 Validação do ambiente | `feat/env-validacao` | — | pronta para PR | `zod` e `dotenv`; `env.ts` e 11 testes unitários em `env.test.ts`; `npm ci`, `lint`, `typecheck`, `test` e `build` verdes |
| F1.3 Servidor base | `feat/backend-servidor` | — | a fazer | |
| F1.4 Prisma e migração | `feat/prisma-schema` | — | a fazer | |
| F1.5 Apollo base | `feat/apollo-base` | — | a fazer | |
