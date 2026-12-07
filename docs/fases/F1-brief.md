# Brief F1 — Backend base

Referência: `docs/FSD.md` seções 2, 3, 4.1–4.3, 5.6–5.7, 10 e 11. Faça **uma tarefa por sessão**, na ordem, cada uma na sua branch a partir da `main` atualizada, com PR e CI verde antes da próxima. O usuário diz qual tarefa fazer.

## Regras comuns
- Backend em CommonJS (FSD 2.2). TypeScript estrito. Decoradores do TypeGraphQL sempre com tipo explícito.
- Antes de instalar dependências, conferir `npm info <pacote> peerDependencies` e `npm info <pacote> dist-tags`. Escolher versão **estável** (nunca rc, beta ou canary), exceto `type-graphql`, que só existe em `2.0.0-rc` (fixar a versão exata). Fixar `graphql@16`. Registrar em `docs/fases/F1-resultado.md` cada versão escolhida e o motivo.
- Dependências previstas: `express@5`, `@apollo/server@5`, `@as-integrations/express5`, `graphql@16`, `type-graphql`, `class-validator`, `graphql-scalars`, `reflect-metadata`, `@prisma/client` e `prisma`, `zod`, `dotenv`, `helmet`, `cors`, `bcryptjs`, `jsonwebtoken`; dev: `typescript`, `tsx`, `vitest`, `unplugin-swc`, `@swc/core`, `supertest`, `eslint` (+ typescript-eslint), `prettier`, `cross-env`, `@types/*`.
- Rodar `lint`, `typecheck`, `test`, `build` antes de commitar; colar a saída no resultado.

## Tarefa 1 — `chore/backend-tooling`
Fazer: `tsconfig` (strict, `experimentalDecorators`, `emitDecoratorMetadata` ligado, `outDir dist`, `rootDir src`); ESLint (flat config) e Prettier; `vitest.config.ts` com `unplugin-swc`; scripts do `package.json` conforme FSD 2.4 que já fizerem sentido (`dev`, `build`, `start`, `test`, `lint`, `typecheck`; os de banco entram na tarefa 4); um teste mínimo que prove que o Vitest roda; `src/` com um arquivo trivial para o `build` ter o que compilar.
Aceite: `npm ci && npm run lint && npm run typecheck && npm test && npm run build` passam; CI verde.
Não fazer: nenhuma lógica de aplicação.

## Tarefa 2 — `feat/env-validacao`
Fazer: `src/env.ts` conforme FSD 2.3 (dotenv + Zod `safeParse` + saída com código 1; `NODE_ENV` enum com padrão `production`; tamanho do `JWT_SECRET` por ambiente; recusa do valor de exemplo em `production`; erro sem expor valores); testes em `tests/unit/env.test.ts`.
Aceite: casos de teste — variável faltando; `JWT_SECRET` curto aceito em `development` e `test`, recusado em `production`; valor de exemplo recusado em `production`; `NODE_ENV` omitido vale `production`; `JWT_SECRET` vazio sempre recusado.
Atenção: o teste não pode ler o `.env` real; passar o objeto de ambiente à função de validação.

## Tarefa 3 — `feat/backend-servidor`
Fazer: `src/lib/logger.ts` (uma linha JSON por evento, FSD 10.2); `src/app.ts` (Express 5, `helmet` com CSP desligado fora de `production`, `cors` conforme FSD 10.1 #9, `express.json` com limite de 100 kb, `GET /health`); `src/server.ts` (`import 'reflect-metadata'` e o módulo `env` primeiro; sobe na porta de `PORT`; trata `unhandledRejection` e `uncaughtException` logando e encerrando); testes com `supertest` para `/health` e para os cabeçalhos de CORS e do helmet.
Aceite: `npm run dev` sobe e `/health` responde `200`; testes passam.

## Tarefa 4 — `feat/prisma-schema`
Fazer: `prisma/schema.prisma` exatamente como FSD 4.1; migração inicial; `src/lib/prisma.ts`; scripts `db:migrate`, `db:deploy`, `db:generate`; helper de teste que cria um SQLite temporário e aplica as migrações; um teste de integração que cria e lê um usuário no banco temporário.
Aceite: `npm run db:deploy` aplica do zero em um banco novo; o `.db` não é versionado; teste de integração passa.

## Tarefa 5 — `feat/apollo-base`
Fazer: Apollo Server 5 montado em `/graphql` com `@as-integrations/express5`; `src/graphql/format-error.ts` (códigos do FSD 5.6; `BAD_USER_INPUT` e `GRAPHQL_VALIDATION_FAILED` viram `VALIDATION`; todo o resto vira `INTERNAL` com mensagem genérica); regra de limite de profundidade 8 (implementação própria simples, sobre o AST); introspecção e Sandbox só fora de `production`; `src/context.ts` lendo `Authorization: Bearer` (por enquanto só extrai o token, sem verificar; a verificação entra na F2); script `schema:emit` gravando `schema.graphql`; uma query temporária `ping: String!` (marcada com comentário `TEMPORÁRIO F2`, a remover na F2) apenas para o esquema existir.
Aceite: `POST /graphql` com `{ ping }` responde; erro inesperado devolve `INTERNAL` sem detalhes; consulta profunda demais é recusada; `schema.graphql` versionado e o CI confere que está atualizado.

## Fim da F1
Atualizar `docs/STATUS.md`. A F2 só começa com as 5 tarefas mescladas.
