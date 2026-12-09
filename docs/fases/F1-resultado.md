# Resultado F1 — Backend base

## Tarefa 1 — `chore/backend-tooling`
- Branch: `chore/backend-tooling` (criada a partir da `main` em `437bf36`)
- Arquivos criados ou alterados:
  - `backend/package.json`
  - `backend/package-lock.json`
  - `backend/tsconfig.json`
  - `backend/eslint.config.mjs`
  - `backend/.prettierrc`
  - `backend/.prettierignore`
  - `backend/vitest.config.ts`
  - `backend/src/server.ts`
  - `backend/tests/tsconfig.json`
  - `backend/tests/unit/smoke.test.ts`
  - `docs/fases/F1-resultado.md`
  - `docs/STATUS.md`
- O que foi feito:
  - Configurado `backend/tsconfig.json` em CommonJS (`module: "commonjs"`), `strict: true`, `experimentalDecorators: true`, `emitDecoratorMetadata: true`, `rootDir: "src"`, `outDir: "dist"`.
  - Configurado ESLint em flat config (`backend/eslint.config.mjs`) com `@eslint/js`, `typescript-eslint` e `eslint-config-prettier`, além de `.prettierrc` e `.prettierignore`.
  - Configurado `backend/vitest.config.ts` com `unplugin-swc` e ambiente `node`.
  - Adicionados os scripts `dev`, `build`, `start`, `test`, `lint` e `typecheck` em `backend/package.json` (scripts de banco ficam para a Tarefa 4).
  - Criados `backend/src/server.ts` (arquivo mínimo para o build) e `backend/tests/unit/smoke.test.ts` (teste mínimo validando Vitest e `NODE_ENV=test`).
  - Lockfile `backend/package-lock.json` gerado e validado com `npm ci`.

### Versões escolhidas na Tarefa 1 (conferidas via `npm info dist-tags` e `peerDependencies`)
| Pacote | Versão em `package.json` | Motivo |
|---|---|---|
| `typescript` | `~5.9.3` | Última versão estável da linha 5.x; compatível com `typescript-eslint@8.75.0` (peer `>=4.8.4 <6.1.0`), evitando a 7.x (`latest`) que quebra o peer |
| `tsx` | `^4.23.15` | `latest` estável para `npm run dev` |
| `vitest` | `^5.1.2` | `latest` estável (peer obrigatório `vite` resolvido pelo npm) |
| `unplugin-swc` | `^2.0.0` | `latest` estável; garante suporte a decoradores e `emitDecoratorMetadata` no Vitest |
| `@swc/core` | `^1.16.30` | `latest` estável; satisfaz peer `^1.2.108` do `unplugin-swc` |
| `eslint` | `^10.16.0` | `latest` estável com suporte nativo a flat config (`eslint/config`) |
| `@eslint/js` | `^10.0.1` | `latest` estável; peer `eslint ^10.0.0` |
| `typescript-eslint` | `^8.75.0` | `latest` estável; suporta `eslint ^10.0.0` e `typescript >=4.8.4 <6.1.0` |
| `eslint-config-prettier` | `^10.1.9` | `latest` estável; evita conflitos entre ESLint e Prettier |
| `prettier` | `^3.10.2` | `latest` estável |
| `cross-env` | `^10.1.0` | `latest` estável; portabilidade de `NODE_ENV` em scripts |
| `@types/node` | `^26.6.11` | `latest` estável alinhado ao Node 26 (`.nvmrc`) |

### Saída de `npm ci && npm run lint && npm run typecheck && npm test && npm run build`
```text
added 149 packages in 2s

43 packages are looking for funding
  run `npm fund` for details

npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/smoke.test.ts (1 test) 4ms
   ✓ backend tooling (1)
     ✓ executa testes no Vitest em ambiente test 2ms

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  17:15:15
   Duration  176ms (transform 65%, import 18%, worker 9%, tests 7%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

### Dúvidas, itens fora do brief e riscos
- O Vite/Vitest 5 emite um aviso informativo por `vitest.config.ts` usar sintaxe ESM em um projeto CommonJS (`configLoader: 'native'` previsto para uma versão futura). Mantido como `vitest.config.ts` conforme o brief; não afeta testes nem build.
- No npm 12, `allowScripts` bloqueia por padrão os scripts `postinstall` de `@swc/core` e `esbuild`, mas os binários nativos funcionam via `optionalDependencies` sem erro em `npm ci` e `npm test`.
- Dependências de runtime (`express`, `@apollo/server`, `prisma`, `zod`, etc.) não foram adicionadas nesta tarefa e entram conforme cada tarefa subsequente da F1.

---

## Tarefa 2 — `feat/env-validacao`
- Branch: `feat/env-validacao` (criada a partir da `main` em `a786a4b`)
- Arquivos criados ou alterados:
  - `backend/package.json`
  - `backend/package-lock.json`
  - `backend/src/env.ts`
  - `backend/tests/unit/env.test.ts`
  - `docs/fases/F1-resultado.md`
  - `docs/STATUS.md`
- O que foi feito:
  - Criado `backend/src/env.ts` conforme FSD 2.3 e 10.1 (itens 2 e 3), com validação via Zod (`safeParse`) para `JWT_SECRET`, `DATABASE_URL`, `PORT` (padrão `4000`, inteiro entre `1` e `65535`), `CORS_ORIGIN` (opcional; vazio = qualquer origem `[]`; lista separada por vírgula), `JWT_EXPIRES_IN` (padrão `"7d"`) e `NODE_ENV` (`development | test | production`, padrão `production`).
  - Aplicada regra `superRefine` com mapa `{ development: 1, test: 1, production: 32 }` para tamanho mínimo de `JWT_SECRET` e recusa do valor de exemplo (`dev-segredo-de-exemplo-troque-em-producao`) em `production`.
  - Em `development`, segredo abaixo de 32 caracteres emite `console.warn` sem imprimir o valor; em `test`, é silencioso.
  - Exportadas a função pura `parseEnv(source)` (sem ler `.env`, `process.env` nem chamar `process.exit`), `loadEnv()` (carrega `dotenv` fora de `test`, valida `process.env`, imprime apenas nomes das variáveis e motivos sem valores e encerra com `process.exit(1)` em erro) e a constante `env`.
  - Criados 11 testes unitários em `backend/tests/unit/env.test.ts` cobrindo todos os 10 casos obrigatórios mais padrões de `JWT_EXPIRES_IN` e parsing de `CORS_ORIGIN`, sem ler `.env` nem depender de `process.env`.
  - Conferido `backend/.env.example`: todas as chaves e valores já estavam alinhados ao FSD 2.3, sem necessidade de alteração.

### Versões escolhidas na Tarefa 2 (conferidas via `npm info dist-tags` e `peerDependencies`)
| Pacote | Versão em `package.json` | Motivo |
|---|---|---|
| `zod` | `^4.6.7` | `latest` estável (sem `peerDependencies`), para validação das variáveis de ambiente e futuros schemas do backend |
| `dotenv` | `^18.0.10` | `latest` estável (sem `peerDependencies`), para carregamento do `.env` em `loadEnv()` |

### Saída de `npm ci && npm run lint && npm run typecheck && npm test && npm run build`
```text
added 151 packages in 2s

45 packages are looking for funding
  run `npm fund` for details
npm warn install-scripts 2 packages had install scripts blocked because they are not covered by allowScripts:
npm warn install-scripts   @swc/core@1.16.30 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/unit/env.test.ts (11 tests) 15ms

 Test Files  2 passed (2)
      Tests  12 passed (12)
   Start at  21:01:01
   Duration  283ms (transform 53%, import 34%, tests 8%, worker 5%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

### Dúvidas, itens fora do brief e riscos
- Em `NODE_ENV=test`, `env` usa inicialização lazy via `Proxy` e `loadEnv()` não chama `dotenv.config()`, garantindo que importar `parseEnv` em testes unitários nunca leia `.env` nem encerre o Vitest com `process.exit(1)`. Fora de `test` (`development`, `production` ou omitido), `env` executa `loadEnv()` imediatamente no import (fail-fast conforme FSD 2.3).
- `CORS_ORIGIN` foi normalizado como `string[]` (`[]` = qualquer origem; lista separada por vírgula com trim), pronto para consumo direto pelo middleware `cors` na Tarefa 3 (`feat/backend-servidor`).


---

## Tarefa 3 — `feat/backend-servidor`
- Branch: `feat/backend-servidor` (criada a partir da `main` em `b8bf75f`)
- Arquivos criados ou alterados:
  - `backend/package.json`
  - `backend/package-lock.json`
  - `backend/src/lib/logger.ts`
  - `backend/src/app.ts`
  - `backend/src/server.ts`
  - `backend/tests/unit/smoke.test.ts`
  - `backend/tests/unit/logger.test.ts`
  - `backend/tests/integration/app.test.ts`
  - `AGENTS.md`
  - `docs/PLANO.md`
  - `docs/STATUS.md`
  - `docs/ERROS.md`
  - `docs/fases/F1-resultado.md`
- O que foi feito:
  - Criado `backend/src/lib/logger.ts` conforme FSD 10.2, emitindo uma linha JSON por evento na saída padrão (`{ level, time, event, ... }`) sem dependência externa e protegendo os campos fixos contra sobrescrita por metadados.
  - Criado `backend/src/app.ts` com fábrica `createApp({ nodeEnv, corsOrigin })` usando Express 5, `helmet` (CSP desligado fora de `production` e ativo em `production`), `cors` conforme FSD 10.1 #9 (`origin` vindo de `CORS_ORIGIN` ou `*` quando vazio, métodos `GET`, `POST`, `OPTIONS`, cabeçalhos no padrão do pacote, `credentials: false`), `express.json({ limit: '100kb' })` e rota `GET /health` respondendo `200` com `{ status: 'ok' }`.
  - Atualizado `backend/src/server.ts` com `import 'reflect-metadata'` e `import { env } from './env'` primeiro, subindo o servidor na porta `env.PORT`, logando `server.started` e tratando `unhandledRejection`, `uncaughtException` e erros do servidor logando `error.unhandled` e encerrando com código 1.
  - Atualizado `backend/tests/unit/smoke.test.ts` para não importar `server.ts` (que agora inicia o servidor HTTP).
  - Criados 2 testes unitários em `backend/tests/unit/logger.test.ts` e 7 testes de integração com `supertest` em `backend/tests/integration/app.test.ts` cobrindo `GET /health`, cabeçalhos do `helmet` (com e sem CSP), cabeçalhos e preflight de `cors` (origem aberta e lista restrita, sem credenciais) e limite de corpo JSON de 100 kb (`413`).
  - Validado manualmente que `npm run dev` sobe na porta configurada, loga `server.started` em JSON e responde `200 {"status":"ok"}` em `GET /health`.
  - Aplicados os 4 ajustes de processo/documentação solicitados: atualização de F1.1 (PR #3) e F1.2 (PR #4) em `docs/STATUS.md`, inclusão do passo de conferência do `git log main` em `AGENTS.md`, registro do rótulo `[processo]` e ocorrências (STATUS desatualizado e `checks (frontend)` com `--if-present`) em `docs/ERROS.md`, e inclusão da exigência de scripts do frontend e remoção de `--if-present` no CI na F5 em `docs/PLANO.md`.

### Versões escolhidas na Tarefa 3 (conferidas via `npm info dist-tags` e `peerDependencies`)
| Pacote | Versão em `package.json` | Motivo |
|---|---|---|
| `express` | `^5.3.0` | `latest` estável da linha Express 5 (sem `peerDependencies`), conforme FSD 2.1 |
| `helmet` | `^8.3.0` | `latest` estável (sem `peerDependencies`; já inclui tipos TS), conforme FSD 10.1 #9 |
| `cors` | `^2.8.6` | `latest` estável (sem `peerDependencies`), conforme FSD 10.1 #9 |
| `reflect-metadata` | `^0.2.2` | `latest` estável (sem `peerDependencies`), exigido no topo de `server.ts` para TypeGraphQL (FSD 3.2) |
| `supertest` | `^7.3.2` | `latest` estável (devDependency), para testes HTTP do Express |
| `@types/express` | `^5.0.6` | `latest` estável alinhado ao Express 5 |
| `@types/cors` | `^2.8.19` | `latest` estável alinhado ao `cors@2.8.6` |
| `@types/supertest` | `^7.2.1` | `latest` estável alinhado ao `supertest@7.x` |

### Saída de `npm ci && npm run lint && npm run typecheck && npm test && npm run build`
```text
added 252 packages in 2s

82 packages are looking for funding
  run `npm fund` for details
npm warn install-scripts 2 packages had install scripts blocked because they are not covered by allowScripts:
npm warn install-scripts   @swc/core@1.16.30 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend


 Test Files  4 passed (4)
      Tests  21 passed (21)
   Start at  22:54:50
   Duration  351ms (transform 46%, import 37%, tests 14%, worker 3%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

### Dúvidas, itens fora do brief e riscos
- A rota `/graphql` e o Apollo Server 5 entram na Tarefa 5 (`feat/apollo-base`), usando a instância de `createApp()` criada nesta tarefa.

---

## Refactor — `refactor/codigo-limpo-e-ciclo-tdd`
- Branch: `refactor/codigo-limpo-e-ciclo-tdd` (criada a partir da `main` em `de8233a`)
- Arquivos alterados:
  - `backend/src/env.ts`
  - `backend/src/app.ts`
  - `backend/src/lib/logger.ts`
  - `backend/src/server.ts`
  - `AGENTS.md`
  - `docs/fases/TEMPLATE-brief.md`
  - `docs/fases/TEMPLATE-resultado.md`
  - `docs/fases/F1-resultado.md`
  - `docs/STATUS.md`
- Antes e depois (resumo):
  - `backend/src/env.ts`: `portSchema` deixou de usar `.transform` com `ctx.addIssue` repetido e condicionais manuais, passando para validação declarativa do Zod (`z.string().trim().regex(...).transform(Number).pipe(z.number().min().max()).default(DEFAULT_PORT)`). Extraídas constantes nomeadas (`MIN_PRODUCTION_JWT_SECRET_LENGTH`, `DEFAULT_PORT`, `MIN_PORT`, `MAX_PORT`, `DEFAULT_JWT_EXPIRES_IN`, `DIGITS_ONLY_PATTERN`, mensagens) e funções pequenas com retorno antecipado (`parseCorsOrigins`, `warnIfWeakDevSecret`, `logEnvIssues`, `createLazyEnvProxy`), sem alterar a API pública nem o comportamento síncrono.
  - `backend/src/app.ts`: substituídos valores soltos de configuração (`'100kb'`, `['GET', 'POST', 'OPTIONS']`, `'*'`) por constantes nomeadas (`JSON_BODY_LIMIT`, `ALLOWED_CORS_METHODS`, `OPEN_CORS_ORIGIN`) e extraídas funções puras pequenas (`buildHelmetOptions`, `resolveCorsOrigin`) com retorno antecipado; mantidos literais óbvios em `app.get('/health', ...)` e `res.status(200).json({ status: 'ok' })`.
  - `backend/src/lib/logger.ts`: separada a montagem pura da entrada de log (`buildLogEntry`) da escrita em `process.stdout` (`writeLog`), mantendo métodos diretos `info`, `warn` e `error` em `logger`.
  - `backend/src/server.ts`: mantida a ordem de imports (`reflect-metadata`, `env`, `app`, `logger`), extraídos tipo `UnhandledErrorSource` e funções pequenas (`toError`, `registerProcessErrorHandlers`, `startServer`), usando `process.exit(1)` direto.
  - Rodada de ajustes pós-revisão: removidas constantes redundantes (`HTTP_STATUS_OK`, `HEALTH_PATH`, `HEALTH_PAYLOAD` em `app.ts`; `FATAL_EXIT_CODE` duplicada em `env.ts` e `server.ts`, voltando para `process.exit(1)` direto), removido `.int(...)` redundante em `portSchema` (`DIGITS_ONLY_PATTERN` já garante inteiro), trocada a fábrica `createLogWriter` por métodos diretos em `logger` e restaurado o detalhamento das linhas F1.2 e F1.3 em `docs/STATUS.md`.
  - Nenhum arquivo em `backend/tests/` foi alterado; os 21 testes existentes permaneceram verdes.

### Saída de `npm ci && npm run lint && npm run typecheck && npm test && npm run build` (em `backend/`)
```text
added 252 packages in 2s

82 packages are looking for funding
  run `npm fund` for details
npm warn install-scripts 2 packages had install scripts blocked because they are not covered by allowScripts:
npm warn install-scripts   @swc/core@1.16.30 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/unit/logger.test.ts (2 tests) 9ms
 ✓ tests/unit/env.test.ts (11 tests) 15ms
 ✓ tests/integration/app.test.ts (7 tests) 66ms

 Test Files  4 passed (4)
      Tests  21 passed (21)
   Start at  12:58:50
   Duration  426ms (transform 41%, import 40%, tests 15%, worker 3%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

### Saída de `npx prettier --check .` (em `backend/`)
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```


---

## Tarefa 4 — `feat/prisma-schema`
- Branch: `feat/prisma-schema` (criada a partir da `main` em `4c9aa91`)
- Arquivos criados ou alterados:
  - `backend/package.json`
  - `backend/package-lock.json`
  - `backend/prisma/schema.prisma`
  - `backend/prisma/migrations/migration_lock.toml`
  - `backend/prisma/migrations/20261209175216_init/migration.sql`
  - `backend/src/lib/prisma.ts`
  - `backend/tests/helpers/test-db.ts`
  - `backend/tests/integration/prisma.test.ts`
  - `docs/ERROS.md`
  - `docs/STATUS.md`
  - `docs/fases/F1-resultado.md`
- O que foi feito:
  - **Vermelho (`test`)**: criado `backend/tests/integration/prisma.test.ts` testando criação e leitura de usuário em SQLite temporário isolado, unicidade `(userId, titleKey)` em `Category` e `onDelete: SetNull` em `Transaction` ao excluir uma categoria; confirmado erro na execução inicial.
  - **Verde (`feat`)**:
    - Instalados `@prisma/client` e `prisma` fixados em `6.19.3` (`--save-exact`).
    - Criado `backend/prisma/schema.prisma` exatamente conforme FSD 4.1 (`User`, `Category`, `Transaction`, índices e constraints).
    - Gerada a migração inicial `20261209175216_init` com Prisma Migrate sem criar `.db` dentro do repositório.
    - Criado `backend/src/lib/prisma.ts` exportando `createPrismaClient(databaseUrl?)` e a instância padrão `prisma`.
    - Adicionados os scripts `db:migrate`, `db:deploy`, `db:generate` e `postinstall` (`prisma generate`) em `backend/package.json`.
    - Criado `backend/tests/helpers/test-db.ts` criando um banco SQLite temporário em `os.tmpdir()` e aplicando as migrações via `prisma migrate deploy`, sem ler `.env` nem usar `dev.db`.
    - Confirmado que `.gitignore` já ignora `*.db` e `*.db-journal`.
  - **Refatorar (`refactor`)**: extraídas constantes nomeadas (`TEMP_DIR_PREFIX`, `TEST_DB_FILENAME`, `PRISMA_DEPLOY_ARGS`) e funções auxiliares (`createTempDbLocation`, `applyMigrations`, `removeTempDir`) em `backend/tests/helpers/test-db.ts`, garantindo remoção do diretório temporário tanto em falha de migração quanto no `finally` de `cleanup()`, sem alterar testes nem comportamento.
  - **Rodada de ajustes pós-revisão**:
    - Em `backend/tests/integration/prisma.test.ts`: dividido o teste combinado em casos individuais (`recusa categoria com o mesmo titleKey para o mesmo usuário` validando `Prisma.PrismaClientKnownRequestError`, `code === 'P2002'` e `meta.target === ['userId', 'titleKey']`; `deixa categoryId nulo na transação ao excluir a categoria`), adicionados `permite o mesmo titleKey para usuários diferentes` e `recusa categoria de usuário inexistente com P2003`, e extraídas funções auxiliares (`createUser`, `createCategory`, `captureKnownRequestError`).
    - Substituído `captureRejectedError` + condicionais `if (error instanceof Prisma.PrismaClientKnownRequestError)` pelo helper tipado `captureKnownRequestError`, eliminando ramificações dentro dos testes e verificando temporariamente (e revertendo) que o teste (a) falha com `esperava um erro do Prisma, mas a operação foi concluída` quando a ação não viola a unicidade.
    - Em `docs/ERROS.md`: registrada entrada `[ambiente]` na F1.4 documentando o risco aceito das 4 vulnerabilidades altas no CLI `prisma` `6.19.3` (`deepmerge-ts` e `effect`).

### Versões escolhidas na Tarefa 4 (conferidas via `npm info dist-tags` e `peerDependencies`)
| Pacote | Versão em `package.json` | Motivo |
|---|---|---|
| `@prisma/client` | `6.19.3` | Última versão estável da linha `6.19.x` (fixada); peers `prisma: *` e `typescript >=5.1.0` |
| `prisma` | `6.19.3` | Mesma versão exata de `@prisma/client` (`devDependencies`); peer `typescript >=5.1.0` |

Nota sobre a escolha do Prisma `6.19.3`: na verificação de `npm info prisma dist-tags`, a tag `latest` aponta para pré-lançamento (`8.0.0-rc.42`) e `prev` aponta para a série 7 (`7.10.1`), que exige adaptador de driver e `prisma.config.ts` não previstos no FSD. Por isso foi adotada e fixada a linha estável `6.19.x` (`6.19.3`).

### Verificação temporária de falha do helper `captureKnownRequestError` (revertida sem commitar)
```text
 FAIL  tests/integration/prisma.test.ts > prisma schema e migração inicial > recusa categoria com o mesmo titleKey para o mesmo usuário
Error: esperava um erro do Prisma, mas a operação foi concluída
 ❯ captureKnownRequestError tests/integration/prisma.test.ts:56:9
     54|   }
     55|
     56|   throw new Error('esperava um erro do Prisma, mas a operação foi conc…
       |         ^
     57| }
     58|
 ❯ tests/integration/prisma.test.ts:95:19

 Test Files  1 failed (1)
      Tests  1 failed | 4 passed (5)
```

### Saída de `npm ci` (em `backend/`)
```text
npm notice run financy-backend@0.0.0 postinstall
npm notice run prisma generate
Prisma schema loaded from prisma/schema.prisma

✔ Generated Prisma Client (v6.19.3) to ./node_modules/@prisma/client in 39ms

added 287 packages, and audited 288 packages in 6s

87 packages are looking for funding
  run `npm fund` for details

4 high severity vulnerabilities
```

### Saída de `npm run lint && npm run typecheck && npm test && npm run build` (em `backend/`)
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/unit/logger.test.ts (2 tests) 11ms
 ✓ tests/unit/env.test.ts (11 tests) 18ms
 ✓ tests/integration/app.test.ts (7 tests) 67ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4646ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 968ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 931ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 912ms
     ✓ permite o mesmo titleKey para usuários diferentes 906ms
     ✓ recusa categoria de usuário inexistente com P2003 927ms

 Test Files  5 passed (5)
      Tests  26 passed (26)
   Start at  17:55:27
   Duration  4.94s (tests 88%, transform 6%, import 6%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

### Saída de `npx prettier --check .` (em `backend/`)
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```

### Saída de `npm run db:deploy` em banco SQLite novo
```text
npm notice run financy-backend@0.0.0 db:deploy
npm notice run prisma migrate deploy
Prisma schema loaded from prisma/schema.prisma
Datasource "db": SQLite database "financy-deploy-test.db" at "file:/tmp/financy-deploy-test.db"

SQLite database financy-deploy-test.db created at file:/tmp/financy-deploy-test.db

1 migration found in prisma/migrations

Applying migration `20261209175216_init`

The following migration(s) have been applied:

migrations/
  └─ 20261209175216_init/
    └─ migration.sql

All migrations have been successfully applied.
```

### Dúvidas, itens fora do brief e riscos
- Adicionado `"postinstall": "prisma generate"` em `backend/package.json` porque no npm 12 os scripts `postinstall` de dependências (`@prisma/client` e `@prisma/engines`) são bloqueados por padrão via `allowScripts`; com o `postinstall` no pacote do backend, `npm ci` no CI e no ambiente do corretor gera o Prisma Client automaticamente antes de `typecheck`, `test` e `build`.
- `npm audit` reportou 4 vulnerabilidades de severidade alta em dependências transitivas do CLI `prisma` (`devDependency`); `npm audit --omit=dev` (produção, usado no CI como aviso) permanece limpo.


---

## Tarefa 5 — `feat/apollo-base`
- Branch: `feat/apollo-base` (criada a partir da `main` em `46b8ab2`)
- Arquivos criados ou alterados:
  - `backend/package.json`
  - `backend/package-lock.json`
  - `backend/.prettierignore`
  - `backend/schema.graphql`
  - `backend/src/app.ts`
  - `backend/src/server.ts`
  - `backend/src/context.ts`
  - `backend/src/lib/errors.ts`
  - `backend/src/graphql/ping.resolver.ts`
  - `backend/src/graphql/schema.ts`
  - `backend/src/graphql/emit-schema.ts`
  - `backend/src/graphql/format-error.ts`
  - `backend/src/graphql/validation-rules.ts`
  - `backend/tests/unit/context.test.ts`
  - `backend/tests/unit/format-error.test.ts`
  - `backend/tests/unit/validation-rules.test.ts`
  - `backend/tests/integration/graphql.test.ts`
  - `docs/ERROS.md`
  - `docs/PLANO.md`
  - `docs/STATUS.md`
  - `docs/fases/F1-resultado.md`
- O que foi feito:
  - **Vermelho (`test`)**: criados 4 arquivos de teste cobrindo extração de Bearer em `context.ts`, formatação de erros em `format-error.ts` com helper tipado (verificando `extensions.code` exato `VALIDATION`, `INTERNAL` e códigos conhecidos, além de garantir que erros inesperados não vazam mensagem original, stack nem nome de tabela), regra de profundidade máxima 8 (`validation-rules.ts`: profundidade 8 passa, profundidade 9 é recusada, inclusive com fragmentos nomeados e inline) e integração HTTP em `POST /graphql` (`{ ping }`, erros `VALIDATION` e `INTERNAL`, profundidade 8 vs. 9, introspecção e Sandbox ligados fora de `production` e desligados em `production`); confirmada falha das 4 novas suítes antes da implementação.
  - **Verde (`feat`)**:
    - Instalados `@apollo/server@^5.5.4`, `@as-integrations/express5@^1.1.2`, `class-validator@^0.15.1`, `graphql-scalars@^1.26.0`, `graphql@16.15.0` (exato) e `type-graphql@2.0.0-rc.3` (exato).
    - Criado `backend/src/lib/errors.ts` com `ERROR_CODES`, `AppError`, `INTERNAL_ERROR_MESSAGE` e `INVALID_QUERY_MESSAGE` conforme FSD 5.6 e 6.2.
    - Criado `backend/src/context.ts` extraindo `Authorization: Bearer <token>` sem verificar ainda (verificação entra na F2).
    - Criado `backend/src/graphql/format-error.ts` preservando erros conhecidos (`AppError`), mapeando erros do próprio GraphQL/Apollo (`BAD_REQUEST`, `BAD_USER_INPUT`, `GRAPHQL_VALIDATION_FAILED`, `GRAPHQL_PARSE_FAILED`, `OPERATION_RESOLUTION_FAILURE`) para `VALIDATION` (`"Consulta inválida."`) e convertendo qualquer erro inesperado para `INTERNAL` com mensagem genérica, logando `error.unhandled`.
    - Criado `backend/src/graphql/validation-rules.ts` com `createMaxDepthRule(8)` sobre o AST (incluindo fragmentos nomeados e inline).
    - Criados `backend/src/graphql/ping.resolver.ts` (com comentário `TEMPORÁRIO F2`), `backend/src/graphql/schema.ts` e `backend/src/graphql/emit-schema.ts` (sem importar `src/env.ts`).
    - Adicionado script `schema:emit` em `backend/package.json` usando `cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts`, gerado `backend/schema.graphql` e adicionado `schema.graphql` em `backend/.prettierignore` por ser arquivo gerado pelo TypeGraphQL.
    - Montado Apollo Server 5 em `/graphql` em `backend/src/app.ts` (`createAppWithGraphQL`) com `@as-integrations/express5`, `introspection` e Apollo Sandbox ativos apenas fora de `production`, `csrfPrevention: true`, `allowBatchedHttpRequests: false`, `includeStacktraceInErrorResponses: false`, e atualizado `backend/src/server.ts`.
  - **Refatorar (`refactor`)**: sem alterar nenhum arquivo de teste e mantendo os 57 testes verdes, foram extraídas funções puras pequenas e constantes nomeadas:
    - `backend/src/graphql/validation-rules.ts`: extraídas `collectFragments` e `measureSelectionDepth`, eliminando mutação (`let maxDepth`) com `Math.max(currentDepth, ...depths)` e guard clauses por tipo de nó.
    - `backend/src/graphql/format-error.ts`: extraídas `formatAppError`, `isGraphQLValidationError` e `toError` para deixar `formatGraphQLError` curto e declarativo.
    - `backend/src/app.ts`: extraídas `buildLandingPagePlugin` e `createApolloServer` para separar a configuração do Apollo da montagem do middleware no Express.
    - `backend/src/context.ts`: extraídas constantes nomeadas `BEARER_TOKEN_PARTS` e `WHITESPACE_SEPARATOR`.
  - **Rodada de correção (introspecção completa na regra de profundidade)**:
    - **Vermelho (`test`)**: adicionados testes em `backend/tests/unit/validation-rules.test.ts` e `backend/tests/integration/graphql.test.ts` cobrindo introspecção completa (`IntrospectionQuery`, profundidade 11) aceita fora de `production` (`data.__schema`), recusada em `production` com `extensions.code === 'VALIDATION'`, campos reais com profundidade 8/9 mesmo na presença de `__schema`, e manutenção do comportamento atual de `__typename` (conta como um campo normal). Confirmada falha de 2 testes antes da correção.
    - **Verde (`fix`)**: em `backend/src/graphql/validation-rules.ts`, adicionada `INTROSPECTION_ROOT_FIELDS = new Set(['__schema', '__type'])` para ignorar a subárvore de `__schema` e `__type` na contagem de profundidade sem alterar `MAX_QUERY_DEPTH = 8` nem o comportamento para campos reais ou `__typename`. Não houve necessidade de commit `refactor` extra pois a alteração já seguiu o checklist de estilo.
    - Registrada ocorrência `[código]` em `docs/ERROS.md`.

### Versões escolhidas na Tarefa 5 (conferidas via `npm info dist-tags` e `peerDependencies`)
| Pacote | Versão em `package.json` | Motivo |
|---|---|---|
| `@apollo/server` | `^5.5.4` | `latest` estável da v5; peer `graphql: ^16.11.0` |
| `@as-integrations/express5` | `^1.1.2` | `latest` estável; peers `express: ^5.0.0` e `@apollo/server: ^4.0.0 \|\| ^5.0.0` |
| `graphql` | `16.15.0` | Fixada (`--save-exact`) em `latest-16` estável; `latest` já é `17.1.0`, que quebra Apollo Server 5 e TypeGraphQL |
| `type-graphql` | `2.0.0-rc.3` | Fixada (`--save-exact`) na tag `latest` da linha `2.0.0-rc` (única v2 disponível); peers `graphql: ^16.12.0`, `class-validator: >=0.14.3`, `graphql-scalars: ^1.25.0` |
| `class-validator` | `^0.15.1` | `latest` estável; satisfaz peer `>=0.14.3` do `type-graphql` |
| `graphql-scalars` | `^1.26.0` | Última estável da linha `^1.25.0`; satisfaz peer `^1.25.0` do `type-graphql` (evitando `2.0.1` que conflita com o peer) |

### Saída de `npm run schema:emit` sem variáveis de ambiente e conferência de diff
```text
$ env -i PATH="$PATH" npm --prefix backend run schema:emit && git diff --exit-code backend/schema.graphql
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
(exit code 0)
```

### Saída de `npm ci` (em `backend/`)
```text
npm warn deprecated lodash.get@4.4.2: This package is deprecated. Use the optional chaining (?.) operator instead.
npm notice run financy-backend@0.0.0 postinstall
npm notice run prisma generate
Prisma schema loaded from prisma/schema.prisma

✔ Generated Prisma Client (v6.19.3) to ./node_modules/@prisma/client in 51ms

added 360 packages in 8s

99 packages are looking for funding
  run `npm fund` for details
npm warn install-scripts 6 packages had install scripts blocked because they are not covered by allowScripts:
npm warn install-scripts   @apollo/protobufjs@1.2.8 (postinstall: node scripts/postinstall)
npm warn install-scripts   @prisma/client@6.19.3 (postinstall: node scripts/postinstall.js)
npm warn install-scripts   @prisma/engines@6.19.3 (postinstall: node scripts/postinstall.js)
npm warn install-scripts   @swc/core@1.16.30 (postinstall: node postinstall.js)
npm warn install-scripts   esbuild@0.28.2 (postinstall: node install.js)
npm warn install-scripts   prisma@6.19.3 (preinstall: node scripts/preinstall-entry.js)
```

### Saída de `npm run lint && npm run typecheck && npm test && npm run build` (em `backend/`)
```text
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/smoke.test.ts (1 test) 9ms
 ✓ tests/unit/logger.test.ts (2 tests) 11ms
 ✓ tests/unit/context.test.ts (10 tests) 9ms
 ✓ tests/unit/env.test.ts (11 tests) 24ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 21ms
 ✓ tests/unit/format-error.test.ts (10 tests) 16ms
 ✓ tests/integration/app.test.ts (7 tests) 73ms
 ✓ tests/integration/graphql.test.ts (8 tests) 182ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4996ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1079ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 1051ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 954ms
     ✓ permite o mesmo titleKey para usuários diferentes 954ms
     ✓ recusa categoria de usuário inexistente com P2003 955ms

 Test Files  9 passed (9)
      Tests  61 passed (61)
   Start at  18:53:36
   Duration  5.44s (tests 65%, import 23%, transform 11%, worker 1%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

### Saída de `npx prettier --check .` (em `backend/`)
```text
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```

### Dúvidas, itens fora do brief e riscos
- A query `ping: String!` em `backend/src/graphql/ping.resolver.ts` está marcada com `TEMPORÁRIO F2` e deve ser removida na F2 quando os resolvers reais de autenticação forem adicionados.
- `backend/schema.graphql` foi adicionado a `backend/.prettierignore` por ser gerado automaticamente pelo TypeGraphQL sem quebra de linha final; formatá-lo pelo Prettier causaria divergência no check `npm run schema:emit && git diff --exit-code schema.graphql` do CI.
- `__typename` continua contando como um campo normal na profundidade (comportamento mantido e coberto em `validation-rules.test.ts`), enquanto apenas as subárvores de `__schema` e `__type` são ignoradas na contagem para viabilizar o Apollo Sandbox em desenvolvimento (em `production`, a introspecção continua desabilitada pelo Apollo).
