# Resultado F2 — Autenticação

## Tarefa 1 — `feat/auth-cadastro-login`
- Branch: `feat/auth-cadastro-login` (criada a partir da `main` em `caf2079`)
- Arquivos criados ou alterados:
  - `backend/package.json`
  - `backend/package-lock.json`
  - `backend/schema.graphql`
  - `backend/src/app.ts`
  - `backend/src/server.ts`
  - `backend/src/graphql/schema.ts`
  - `backend/src/graphql/emit-schema.ts`
  - `backend/src/lib/password.ts`
  - `backend/src/lib/jwt.ts`
  - `backend/src/lib/validation.ts`
  - `backend/src/modules/auth/auth.types.ts`
  - `backend/src/modules/auth/auth.schemas.ts`
  - `backend/src/modules/auth/auth.service.ts`
  - `backend/src/modules/auth/auth.resolver.ts`
  - `backend/tests/unit/password.test.ts`
  - `backend/tests/unit/jwt.test.ts`
  - `backend/tests/unit/auth-validation.test.ts`
  - `backend/tests/integration/auth.test.ts`
  - `docs/ERROS.md`
  - `docs/STATUS.md`
  - `docs/fases/F2-resultado.md`
- O que foi feito:
  - **Início da sessão**: atualizado `docs/STATUS.md` marcando F1.5 como concluída (PR #8) e registrando o PR #9 (brief da F2).
  - **Vermelho (`test`)**: criados 4 arquivos de teste cobrindo `password.ts` (bcryptjs custo 10, salt único, verificação e hash falso fixo), `jwt.ts` (assinatura HS256 com `sub`, recusa de segredo errado, token expirado, algoritmos `HS384`/`HS512`/`none` e token sem `sub`), `auth-validation.test.ts` (limites da FSD 6.1 e mensagens da 6.2, incluindo senha multibyte > 72 bytes e preservação exata da senha sem trim) e `auth.test.ts` (integração GraphQL com `createTestDatabase()`, helper tipado checando `extensions.code` e `extensions.fields`, ausência de `passwordHash`, `EMAIL_TAKEN` inclusive em caixa diferente e em corrida `P2002`, `INVALID_CREDENTIALS` com a mesma mensagem para e-mail inexistente e senha errada, e log `auth.login_failed` sem senha nem e-mail completo). Confirmada falha das 4 novas suítes antes da implementação.
  - **Verde (`feat`)**:
    - Instalados `bcryptjs@^3.0.3`, `jsonwebtoken@^9.0.3` e `@types/jsonwebtoken@^9.0.10`.
    - Criado `backend/src/lib/password.ts` com bcryptjs custo 10 e `DUMMY_PASSWORD_HASH` fixo pré-calculado em custo 10.
    - Criado `backend/src/lib/jwt.ts` com `signAccessToken` e `verifyAccessToken` recebendo segredo e validade por parâmetro e aceitando apenas `HS256`.
    - Criado `backend/src/lib/validation.ts` com `zodErrorToAppError` e `parseOrThrowValidation` produzindo `AppError` com `code: 'VALIDATION'` e `extensions.fields`.
    - Criado módulo `backend/src/modules/auth/` (`auth.types.ts`, `auth.schemas.ts`, `auth.service.ts`, `auth.resolver.ts`) seguindo a separação de camadas da FSD 3.2, sem importar `src/env.ts`.
    - Atualizados `backend/src/graphql/schema.ts` (container de injeção para `AuthResolver`, mantendo `PingResolver` temporário), `backend/src/graphql/emit-schema.ts`, `backend/src/app.ts` e `backend/src/server.ts` (único ponto que lê `env` e injeta `prisma` e `jwt`).
    - Regerado e versionado `backend/schema.graphql` via `env -i PATH="$PATH" HOME="$HOME" npm run schema:emit`.
  - **Refatorar (`refactor`)**: sem alterar nenhum arquivo de teste e mantendo os 97 testes verdes:
    - `backend/src/modules/auth/auth.service.ts`: eliminada mutação (`let createdUser`) extraindo `createUserRecord`; extraídos `PUBLIC_USER_SELECT`, `buildAuthPayload`, `failLogin` e constante `MASK_TOKEN`.
    - `backend/src/modules/auth/auth.schemas.ts`: extraídos `exceedsPasswordLimit` e `buildPasswordSchema` para eliminar duplicação das regras de limite de senha entre cadastro e login.
    - `backend/src/lib/validation.ts`: extraídos `DEFAULT_ISSUE_FIELD` e `mapIssueToFieldError`.
    - `backend/src/graphql/schema.ts`: substituído `if` por `Map` de fábricas em `buildResolverContainer`.
  - **Rodada de correção (container sem `AuthService`)**:
    - **Vermelho (`test`)**: adicionados 3 testes em `backend/tests/integration/auth.test.ts` montando `createAppWithGraphQL` sem `prisma` e sem `jwt` — confirmando que `{ ping }` continua funcionando e exigindo que `register` e `login` falhem com a mensagem explícita `"AuthService não configurado: informe prisma e jwt"` em `error.unhandled` (em vez de `TypeError`). Confirmada falha de 2 testes com `TypeError: Cannot read properties of undefined (reading 'register'|'login')`.
    - **Verde (`fix`)**: em `backend/src/graphql/schema.ts`, `buildResolverContainer` passou a ser sempre retornado para `buildSchema`, com a fábrica de `AuthResolver` lançando `new Error('AuthService não configurado: informe prisma e jwt')` quando `authService` não é informado — preservando `schema:emit`, `{ ping }` e a API pública de `server.ts`.
    - Registrada ocorrência `[código]` em `docs/ERROS.md` e corrigida a branch do brief da F2 para `docs/f2-brief` em `docs/STATUS.md`.

### Versões escolhidas na Tarefa 1 (conferidas via `npm info dist-tags` e `peerDependencies`)
| Pacote | Versão em `package.json` | Motivo |
|---|---|---|
| `bcryptjs` | `^3.0.3` | `latest` estável (sem `peerDependencies`); já inclui tipagens próprias (`index.d.ts` e `umd/index.d.ts`). Apesar de declarar `"type": "module"`, expõe `exports["."].require` apontando para `./umd/index.js`; testado e confirmado funcionando com `require` em CommonJS (`node` e build em `dist/lib/password.js`) e com `tsx` |
| `jsonwebtoken` | `^9.0.3` | `latest` estável (sem `peerDependencies`), para assinatura e verificação JWT HS256 |
| `@types/jsonwebtoken` | `^9.0.10` | `latest` estável (sem `peerDependencies`, `devDependency`), tipagem TypeScript para `jsonwebtoken` |

### Saída da falha vermelha (TDD — antes da implementação)
```text
$ npm --prefix backend test
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/context.test.ts (10 tests) 13ms
 ✓ tests/unit/logger.test.ts (2 tests) 11ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 29ms
 ✓ tests/unit/env.test.ts (11 tests) 20ms
 ✓ tests/unit/smoke.test.ts (1 test) 6ms
 ✓ tests/unit/format-error.test.ts (10 tests) 17ms
 ✓ tests/integration/app.test.ts (7 tests) 74ms
 ✓ tests/integration/graphql.test.ts (8 tests) 163ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4408ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 4 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/auth.test.ts [ tests/integration/auth.test.ts ]
Error: Cannot find module '../../src/lib/jwt' imported from <repo>/backend/tests/integration/auth.test.ts
 ❯ tests/integration/auth.test.ts:8:1

 FAIL  tests/unit/auth-validation.test.ts [ tests/unit/auth-validation.test.ts ]
Error: Cannot find module '../../src/lib/validation' imported from <repo>/backend/tests/unit/auth-validation.test.ts
 ❯ tests/unit/auth-validation.test.ts:3:1

 FAIL  tests/unit/jwt.test.ts [ tests/unit/jwt.test.ts ]
Error: Cannot find module '../../src/lib/jwt' imported from <repo>/backend/tests/unit/jwt.test.ts
 ❯ tests/unit/jwt.test.ts:3:1

 FAIL  tests/unit/password.test.ts [ tests/unit/password.test.ts ]
Error: Cannot find module '../../src/lib/password' imported from <repo>/backend/tests/unit/password.test.ts
 ❯ tests/unit/password.test.ts:2:1

 Test Files  4 failed | 9 passed (13)
      Tests  61 passed (61)
   Duration  4.87s
```

### Saída da falha vermelha — correção do container sem `AuthService` (TDD)
```text
$ cd backend && npx vitest run tests/integration/auth.test.ts

 FAIL  tests/integration/auth.test.ts > Autenticação GraphQL (register e login) > quando createAppWithGraphQL é montado sem prisma e sem jwt > falha explicitamente em register com mensagem clara de AuthService não configurado (e não TypeError)
- "message": "AuthService não configurado: informe prisma e jwt",
+ "message": "Cannot read properties of undefined (reading 'register')",

 FAIL  tests/integration/auth.test.ts > Autenticação GraphQL (register e login) > quando createAppWithGraphQL é montado sem prisma e sem jwt > falha explicitamente em login com mensagem clara de AuthService não configurado (e não TypeError)
- "message": "AuthService não configurado: informe prisma e jwt",
+ "message": "Cannot read properties of undefined (reading 'login')",

 Test Files  1 failed (1)
      Tests  2 failed | 12 passed (14)
   Duration  2.71s
```

### Confirmação de `bcryptjs` em CommonJS (build) e `tsx`
```text
$ node -e "const b = require('./backend/node_modules/bcryptjs'); const h = b.hashSync('12345678', 4); console.log('cjs ok:', b.compareSync('12345678', h));"
cjs ok: true

$ cd backend && npx tsx -e "import bcrypt from 'bcryptjs'; (async () => { const h = await bcrypt.hash('12345678', 4); console.log('tsx ok:', await bcrypt.compare('12345678', h)); })();"
tsx ok: true

$ node -e "const p = require('./backend/dist/lib/password.js'); (async () => { const h = await p.hashPassword('TesteBuild123'); console.log('dist cjs ok:', await p.verifyPassword('TesteBuild123', h)); })();"
dist cjs ok: true
```

### Saída de `schema:emit` sem `.env` e conferência de diff
```text
$ cd backend && env -i PATH="$PATH" HOME="$HOME" npm run schema:emit && git diff --exit-code schema.graphql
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

✔ Generated Prisma Client (v6.19.3) to ./node_modules/@prisma/client in 50ms

added 375 packages in 7s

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

### Saída de `npm run lint && npm run typecheck && npm test && npm run build && npx prettier --check .` (em `backend/`)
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

 ✓ tests/unit/context.test.ts (10 tests) 14ms
 ✓ tests/unit/logger.test.ts (2 tests) 24ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 35ms
 ✓ tests/unit/jwt.test.ts (7 tests) 47ms
 ✓ tests/unit/env.test.ts (11 tests) 35ms
 ✓ tests/unit/format-error.test.ts (10 tests) 16ms
 ✓ tests/unit/smoke.test.ts (1 test) 4ms
 ✓ tests/unit/auth-validation.test.ts (14 tests) 16ms
 ✓ tests/integration/app.test.ts (7 tests) 73ms
 ✓ tests/unit/password.test.ts (4 tests) 582ms
 ✓ tests/integration/graphql.test.ts (8 tests) 167ms
 ✓ tests/integration/auth.test.ts (14 tests) 1814ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4907ms

 Test Files  13 passed (13)
      Tests  100 passed (100)
   Start at  19:44:16
   Duration  5.50s (tests 55%, import 31%, transform 12%, worker 1%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```

### Dúvidas, itens fora do brief e riscos
- A query temporária `ping: String!` foi mantida conforme o brief da F2.1 e será removida na Tarefa 2 (`feat/auth-contexto`) quando `me: User!` entrar no esquema.
- A verificação do JWT no `context.ts`, o guarda `requireAuth`, `me` e `updateProfile` ficaram deliberadamente fora desta tarefa (pertencem às Tarefas 2 e 3 da F2).
- `npm audit` reportou 7 vulnerabilidades altas em dependências transitivas de desenvolvimento (já conhecidas desde F1.4/F1.5); `npm audit --omit=dev` (usado no CI como aviso) deve continuar sendo acompanhado no PR.


---

## Tarefa 2 — `feat/auth-contexto`
- Branch: `feat/auth-contexto` (criada a partir da `main` em `df46a12`)
- Arquivos criados, alterados ou removidos:
  - `backend/src/lib/auth-guard.ts` (criado)
  - `backend/src/context.ts` (alterado)
  - `backend/src/app.ts` (alterado)
  - `backend/src/graphql/schema.ts` (alterado)
  - `backend/src/graphql/ping.resolver.ts` (removido)
  - `backend/src/modules/auth/auth.service.ts` (alterado)
  - `backend/src/modules/auth/auth.resolver.ts` (alterado)
  - `backend/schema.graphql` (regerado)
  - `backend/tests/unit/auth-guard.test.ts` (criado)
  - `backend/tests/unit/context.test.ts` (alterado)
  - `backend/tests/integration/auth-context.test.ts` (criado)
  - `backend/tests/integration/auth.test.ts` (alterado)
  - `backend/tests/integration/graphql.test.ts` (alterado)
  - `docs/STATUS.md` (alterado)
  - `docs/fases/F2-resultado.md` (alterado)
- O que foi feito:
  - **Início da sessão**: atualizado `docs/STATUS.md` marcando F2.1 como concluída (PRs #10 e #11).
  - **Vermelho (`test`)**: criados `auth-guard.test.ts` e `auth-context.test.ts`, e atualizados `context.test.ts`, `auth.test.ts` e `graphql.test.ts` cobrindo `requireAuth`, verificação JWT no `context.ts` via `AuthService.findPublicUserById`, `me: User!` com token válido (sem `passwordHash`), todos os cenários inválidos em `it.each` (ausente, `"Bearer "` sem token, lixo aleatório, outro segredo, expirado, algoritmo `none`, `HS512` com o mesmo segredo e usuário apagado), log `auth.unauthenticated` sem token/e-mail/motivo, `me` retornando `UNAUTHENTICATED` quando `createAppWithGraphQL` sobe sem `prisma`/`jwt`, e ausência da query temporária `ping`. Confirmada falha de 5 suítes / 13 testes antes da implementação.
  - **Verde (`feat`)**:
    - Criado `backend/src/lib/auth-guard.ts` com `requireAuth` e `throwUnauthenticated` lançando `AppError(ERROR_CODES.UNAUTHENTICATED, 'Sua sessão expirou. Entre novamente.')` e registrando `logger.warn('auth.unauthenticated')` sem metadados.
    - Acrescentados `findPublicUserById(userId)` e `getMe(userId)` em `backend/src/modules/auth/auth.service.ts` usando `PUBLIC_USER_SELECT` (sem `passwordHash`).
    - Atualizado `backend/src/context.ts` para verificar o JWT HS256 e confirmar existência do usuário via `authService.findPublicUserById` (sem acessar o Prisma diretamente e sem importar `env`).
    - Adicionada a query `me: User!` em `backend/src/modules/auth/auth.resolver.ts` chamando `requireAuth(context)` e `getMe(userId)`; mantida a falha explícita de `AuthService não configurado: informe prisma e jwt` em `register` e `login` quando `prisma`/`jwt` não são configurados.
    - Atualizado `backend/src/app.ts` para repassar `jwtSecret` e `authService` ao `createContext`.
    - Removido `backend/src/graphql/ping.resolver.ts`, retirado `PingResolver` de `backend/src/graphql/schema.ts`, e regerado `backend/schema.graphql` (`ping` removido, `me: User!` presente).
  - **Refatorar (`refactor`)**: sem alterar nenhum arquivo de teste e mantendo os 122 testes verdes:
    - `backend/src/context.ts`: extraído tipo `AuthContextUserLookup` e função pura auxiliar `resolveAuthenticatedUserId` para eliminar repetições de retorno `{ token, userId: undefined }` e separar a extração do cabeçalho da resolução de sessão.
    - `backend/src/lib/auth-guard.ts`: extraída constante nomeada `AUTH_UNAUTHENTICATED_EVENT`.
    - `backend/src/modules/auth/auth.service.ts`: extraída constante nomeada `AUTH_LOGIN_FAILED_EVENT`.

### Saída da falha vermelha (TDD — antes da implementação)
```text
$ npm --prefix backend test
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run

 RUN  v5.1.2 <repo>/backend

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/auth-guard.test.ts [ tests/unit/auth-guard.test.ts ]
Error: Cannot find module '../../src/lib/auth-guard' imported from <repo>/backend/tests/unit/auth-guard.test.ts
 ❯ tests/unit/auth-guard.test.ts:2:1

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 13 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > retorna o usuário autenticado em me sem passwordHash quando o token HS256 é válido
AssertionError: expected 400 to be 200 // Object.is equality

 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é ausente
 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é Bearer sem token
 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é lixo aleatório
 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é assinado com outro segredo
 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é expirado
 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é algoritmo none
 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é HS512 assinado com o mesmo segredo
 FAIL  tests/integration/auth-context.test.ts > Contexto JWT, guarda requireAuth e query me > recusa me com exatamente o mesmo UNAUTHENTICATED e loga sem token quando o token é usuário apagado depois do cadastro
AssertionError: expected 'VALIDATION' to be 'UNAUTHENTICATED' // Object.is equality

 FAIL  tests/integration/auth.test.ts > Autenticação GraphQL (register e login) > quando createAppWithGraphQL é montado sem prisma e sem jwt > recusa me com UNAUTHENTICATED quando não há prisma nem jwt configurados
AssertionError: expected 'VALIDATION' to be 'UNAUTHENTICATED' // Object.is equality

 FAIL  tests/integration/graphql.test.ts > Apollo Server base em POST /graphql > não expõe mais a query temporária ping
Error: esperava ao menos um erro GraphQL na resposta

 FAIL  tests/unit/context.test.ts > contexto GraphQL (extração de Bearer e verificação JWT) > createContext > define userId quando o token HS256 é válido e o usuário existe
AssertionError: expected "vi.fn()" to be called with arguments: [ 'user-42' ]
Number of calls: 0

 FAIL  tests/unit/context.test.ts > contexto GraphQL (extração de Bearer e verificação JWT) > createContext > mantém userId indefinido quando o usuário do token não existe mais
AssertionError: expected "vi.fn()" to be called with arguments: [ 'user-removido' ]
Number of calls: 0

 Test Files  5 failed | 10 passed (15)
      Tests  13 failed | 105 passed (118)
   Duration  4.05s
```

### Saída de `schema:emit` sem `.env` e conferência de diff
```text
$ cd backend && env -i PATH="$PATH" HOME="$HOME" npm run schema:emit && git diff --exit-code schema.graphql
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

✔ Generated Prisma Client (v6.19.3) to ./node_modules/@prisma/client in 35ms

added 375 packages in 6s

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

### Saída de `npm run lint && npm run typecheck && npm test && npm run build && npx prettier --check .` (em `backend/`)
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

 ✓ tests/unit/jwt.test.ts (7 tests) 34ms
 ✓ tests/unit/env.test.ts (11 tests) 22ms
 ✓ tests/unit/context.test.ts (19 tests) 31ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 19ms
 ✓ tests/unit/auth-validation.test.ts (14 tests) 17ms
 ✓ tests/unit/format-error.test.ts (10 tests) 37ms
 ✓ tests/unit/logger.test.ts (2 tests) 11ms
 ✓ tests/unit/smoke.test.ts (1 test) 4ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 9ms
 ✓ tests/integration/app.test.ts (7 tests) 68ms
 ✓ tests/unit/password.test.ts (4 tests) 511ms
 ✓ tests/integration/graphql.test.ts (8 tests) 151ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1155ms
 ✓ tests/integration/auth.test.ts (14 tests) 1659ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4240ms

 Test Files  15 passed (15)
      Tests  122 passed (122)
   Start at  18:50:00
   Duration  4.79s (tests 53%, import 35%, transform 12%, worker 1%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```

### Dúvidas, itens fora do brief e riscos
- `updateProfile` ficou fora desta tarefa (pertence à Tarefa 3 da F2, `feat/perfil-nome`).
- Nenhuma nova dependência foi adicionada nesta tarefa.
- A consulta `me` faz duas buscas por `id` no banco na mesma requisição (`createContext` confirma existência do usuário e `AuthService.getMe` retorna os dados públicos). Em SQLite local com índice primário isso é trivial e mantém o `GraphQLContext` enxuto (só `userId`, conforme FSD 3.2/7.1); se necessário no futuro, pode ser otimizado sem alterar o contrato.

### Rodada de ajustes — ruído de log nos testes e ciclo de imports
- **Testes (`test`)**: silenciado `logger.warn` no teste de `me` sem `prisma`/`jwt` em `backend/tests/integration/auth.test.ts` e simplificada a restauração de spies com `afterEach(() => vi.restoreAllMocks())` em `auth.test.ts`, `auth-context.test.ts` e `auth-guard.test.ts`, mantendo todas as verificações de conteúdo do log. Saída do `npm test` sem nenhuma linha de log JSON.
- **Refatoração (`refactor`)**: substituído `Pick<AuthService, 'findPublicUserById'>` em `backend/src/context.ts` pela interface estrutural `UserLookup`, removendo o import de `auth.service.ts` sem alterar testes nem comportamento. Ciclo `context.ts -> auth.service.ts -> auth-guard.ts -> context.ts` eliminado (grafo acíclico: `context.ts -> jwt.ts`; `auth-guard.ts -> context.ts, errors.ts, logger.ts`; `auth.service.ts -> auth-guard.ts, ...`; `auth.resolver.ts -> context.ts, auth-guard.ts, auth.service.ts, ...`).
- **Documentação (`docs`)**: adicionado item de ciclo de imports ao checklist de estilo em `AGENTS.md`, registrada ocorrência `[código]` da F2.2 em `docs/ERROS.md` e atualizados `docs/STATUS.md` e `docs/fases/F2-resultado.md`.

#### Saída de `schema:emit` e conferência de diff (após ajustes)
```text
$ cd backend && env -i PATH="$PATH" HOME="$HOME" npm run schema:emit && git diff --exit-code schema.graphql
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
(exit code 0)
```

#### Saída de `npm ci` (em `backend/`, após ajustes)
```text
npm warn deprecated lodash.get@4.4.2: This package is deprecated. Use the optional chaining (?.) operator instead.
npm notice run financy-backend@0.0.0 postinstall
npm notice run prisma generate
Prisma schema loaded from prisma/schema.prisma

✔ Generated Prisma Client (v6.19.3) to ./node_modules/@prisma/client in 44ms

added 375 packages in 5s
```

#### Saída de `npm run lint && npm run typecheck && npm test && npm run build && npx prettier --check .` (em `backend/`, após ajustes)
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

 ✓ tests/unit/jwt.test.ts (7 tests) 15ms
 ✓ tests/unit/context.test.ts (19 tests) 16ms
 ✓ tests/unit/env.test.ts (11 tests) 19ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 21ms
 ✓ tests/unit/format-error.test.ts (10 tests) 21ms
 ✓ tests/unit/auth-validation.test.ts (14 tests) 27ms
 ✓ tests/unit/logger.test.ts (2 tests) 8ms
 ✓ tests/unit/smoke.test.ts (1 test) 4ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 7ms
 ✓ tests/integration/app.test.ts (7 tests) 59ms
 ✓ tests/integration/graphql.test.ts (8 tests) 134ms
 ✓ tests/unit/password.test.ts (4 tests) 477ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1027ms
 ✓ tests/integration/auth.test.ts (14 tests) 1435ms
 ✓ tests/integration/prisma.test.ts (5 tests) 3705ms

 Test Files  15 passed (15)
      Tests  122 passed (122)
   Start at  19:24:41
   Duration  4.03s (tests 58%, import 32%, transform 12%, worker 1%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```


---

## Tarefa 3 — `feat/perfil-nome`
- Branch: `feat/perfil-nome` (criada a partir da `main` em `7600baf`)
- Arquivos criados ou alterados:
  - `backend/src/modules/auth/auth.schemas.ts` (alterado)
  - `backend/src/modules/auth/auth.service.ts` (alterado)
  - `backend/src/modules/auth/auth.resolver.ts` (alterado)
  - `backend/schema.graphql` (regerado)
  - `backend/tests/unit/auth-validation.test.ts` (alterado)
  - `backend/tests/integration/profile.test.ts` (criado)
  - `docs/STATUS.md` (alterado)
  - `docs/fases/F2-resultado.md` (alterado)
- O que foi feito:
  - **Início da sessão**: conferido `git log main` e atualizado `docs/STATUS.md` marcando F2.2 como concluída (PR #13).
  - **Vermelho (`test`)**: adicionados 6 testes unitários em `auth-validation.test.ts` cobrindo `updateProfileInputSchema` (trim, limites exatos de 2 e 80 caracteres e mensagens de `VALIDATION` com `field: 'name'` para vazio, curto e longo) e criada a suíte de integração `profile.test.ts` (9 testes) cobrindo atualização do nome com trim e sem `passwordHash`, avanço de `updatedAt`, preservação de `email` e `passwordHash`, isolamento entre dois usuários (`userId` vindo apenas do contexto), recusa com `UNAUTHENTICATED` e log `auth.unauthenticated` sem token (ausente, inválido, expirado, usuário apagado) e recusa com `VALIDATION` sem alterar o banco. Confirmada falha de 2 suítes / 15 testes antes da implementação.
  - **Verde (`feat`)**:
    - Adicionado `updateProfileInputSchema` em `backend/src/modules/auth/auth.schemas.ts` reutilizando `nameSchema` (FSD 6.1/6.2).
    - Adicionado método `updateProfile(userId, name)` em `backend/src/modules/auth/auth.service.ts` atualizando somente `name` filtrado por `userId`, retornando `PUBLIC_USER_SELECT` (sem `passwordHash`) e tratando `P2025` com `throwUnauthenticated()`.
    - Adicionada a mutation `updateProfile(name: String!): User!` em `backend/src/modules/auth/auth.resolver.ts` protegida por `requireAuth(context)` e validada com `parseOrThrowValidation(updateProfileInputSchema, { name })`.
    - Regerado e versionado `backend/schema.graphql` via `env -i PATH="$PATH" HOME="$HOME" npm run schema:emit`.
  - **Refatorar (`refactor`)**: sem alterar nenhum arquivo de teste e mantendo os 137 testes verdes:
    - `backend/src/modules/auth/auth.service.ts`: unificada a checagem de erros conhecidos do Prisma na função pura `isPrismaKnownError(error, code)` com mapa `PRISMA_ERROR_CODES` (`UNIQUE_VIOLATION: 'P2002'`, `RECORD_NOT_FOUND: 'P2025'`), eliminando duplicação entre `isPrismaUniqueViolation` e `isPrismaRecordNotFound`.
    - `backend/src/modules/auth/auth.schemas.ts`: removido o tipo não utilizado `UpdateProfileInputData`.

### Saída da falha vermelha (TDD — commit `8cc422a`, antes da implementação)
```text
$ CI=true npm --prefix backend test
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/jwt.test.ts (7 tests) 15ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 19ms
 ✓ tests/unit/env.test.ts (11 tests) 19ms
 ❯ tests/unit/auth-validation.test.ts (20 tests | 6 failed) 24ms
   ❯ validação Zod de autenticação (FSD 6.1 e 6.2) (20)
     ✓ normaliza nome e e-mail sem alterar nem recortar a senha no cadastro 6ms
     ✓ recusa cadastro com nome vazio retornando VALIDATION e fields 1ms
     ✓ recusa cadastro com nome com menos de 2 caracteres retornando VALIDATION e fields 1ms
     ✓ recusa cadastro com nome com mais de 80 caracteres retornando VALIDATION e fields 0ms
     ✓ recusa cadastro com e-mail vazio retornando VALIDATION e fields 0ms
     ✓ recusa cadastro com e-mail inválido retornando VALIDATION e fields 0ms
     ✓ recusa cadastro com e-mail acima de 254 caracteres retornando VALIDATION e fields 0ms
     ✓ recusa cadastro com senha vazia retornando VALIDATION e fields 0ms
     ✓ recusa cadastro com senha com menos de 8 caracteres retornando VALIDATION e fields 0ms
     ✓ recusa cadastro com senha com mais de 72 caracteres ASCII retornando VALIDATION e fields 1ms
     ✓ recusa cadastro com senha com menos de 72 caracteres mas mais de 72 bytes UTF-8 (acentuados) retornando VALIDATION e fields 0ms
     ✓ recusa cadastro com senha com emojis ultrapassando 72 bytes UTF-8 retornando VALIDATION e fields 0ms
     ✓ aceita senha exatamente no limite de 72 bytes UTF-8 0ms
     ✓ normaliza e-mail e valida campos obrigatórios no login 1ms
     × normaliza nome removendo espaços nas pontas em updateProfileInputSchema 5ms
     × aceita nome em updateProfile com exatamente 2 caracteres 1ms
     × aceita nome em updateProfile com exatamente 80 caracteres 0ms
     × recusa updateProfile com nome vazio retornando VALIDATION e fields 1ms
     × recusa updateProfile com nome com menos de 2 caracteres retornando VALIDATION e fields 0ms
     × recusa updateProfile com nome com mais de 80 caracteres retornando VALIDATION e fields 1ms
 ✓ tests/unit/context.test.ts (19 tests) 16ms
 ✓ tests/unit/logger.test.ts (2 tests) 10ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 9ms
 ✓ tests/unit/format-error.test.ts (10 tests) 12ms
 ✓ tests/unit/password.test.ts (4 tests) 548ms
 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/integration/app.test.ts (7 tests) 63ms
 ✓ tests/integration/graphql.test.ts (8 tests) 140ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1120ms
 ❯ tests/integration/profile.test.ts (9 tests | 9 failed) 1211ms
   ❯ Perfil GraphQL (mutation updateProfile) (9)
     × atualiza somente o nome do usuário autenticado, altera updatedAt e preserva email e passwordHash 27ms
     × não altera o nome nem os dados de outro usuário (userId vem apenas do contexto) 7ms
     × recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é ausente 5ms
     × recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é inválido 3ms
     × recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é expirado 6ms
     × recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é usuário apagado 4ms
     × recusa updateProfile com nome vazio retornando VALIDATION e fields sem alterar o banco 6ms
     × recusa updateProfile com nome curto (1 caractere) retornando VALIDATION e fields sem alterar o banco 4ms
     × recusa updateProfile com nome longo (81 caracteres) retornando VALIDATION e fields sem alterar o banco 5ms
 ✓ tests/integration/auth.test.ts (14 tests) 1494ms
 ✓ tests/integration/prisma.test.ts (5 tests) 3761ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1022ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 799ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 653ms
     ✓ permite o mesmo titleKey para usuários diferentes 643ms
     ✓ recusa categoria de usuário inexistente com P2003 642ms

⎯⎯⎯⎯⎯⎯ Failed Tests 15 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > atualiza somente o nome do usuário autenticado, altera updatedAt e preserva email e passwordHash
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/profile.test.ts:174:29
    172|       });
    173|
    174|     expect(response.status).toBe(200);
       |                             ^
    175|     const body = response.body as GraphQLResponseBody<{ updateProfile:…
    176|     expect(body.errors).toBeUndefined();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/9]⎯

 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > não altera o nome nem os dados de outro usuário (userId vem apenas do contexto)
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/profile.test.ts:208:29
    206|       });
    207|
    208|     expect(response.status).toBe(200);
       |                             ^
    209|     const body = response.body as GraphQLResponseBody<{ updateProfile:…
    210|     expect(body.errors).toBeUndefined();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/9]⎯

 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é ausente
 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é inválido
 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é expirado
 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > recusa updateProfile com UNAUTHENTICATED e loga sem token quando o token é usuário apagado
AssertionError: expected 'VALIDATION' to be 'UNAUTHENTICATED' // Object.is equality

Expected: "UNAUTHENTICATED"
Received: "VALIDATION"

 ❯ tests/integration/profile.test.ts:256:26
    254|
    255|       const error = getSingleGraphQLError(response.body as GraphQLResp…
    256|       expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
       |                          ^
    257|       expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
    258|       expect(error.raw.extensions).toEqual({ code: ERROR_CODES.UNAUTHE…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/9]⎯

 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > recusa updateProfile com nome vazio retornando VALIDATION e fields sem alterar o banco
AssertionError: expected undefined to deeply equal [ { field: 'name', …(1) } ]

- Expected:
[
  {
    "field": "name",
    "message": "Campo obrigatório.",
  },
]

+ Received:
undefined

 ❯ tests/integration/profile.test.ts:288:28
    286|       const error = getSingleGraphQLError(response.body as GraphQLResp…
    287|       expect(error.code).toBe(ERROR_CODES.VALIDATION);
    288|       expect(error.fields).toEqual([{ field: 'name', message: expected…
       |                            ^
    289|
    290|       const afterRecord = await testDb.prisma.user.findUniqueOrThrow({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/9]⎯

 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > recusa updateProfile com nome curto (1 caractere) retornando VALIDATION e fields sem alterar o banco
AssertionError: expected undefined to deeply equal [ { field: 'name', …(1) } ]

- Expected:
[
  {
    "field": "name",
    "message": "Informe seu nome completo.",
  },
]

+ Received:
undefined

 ❯ tests/integration/profile.test.ts:288:28
    286|       const error = getSingleGraphQLError(response.body as GraphQLResp…
    287|       expect(error.code).toBe(ERROR_CODES.VALIDATION);
    288|       expect(error.fields).toEqual([{ field: 'name', message: expected…
       |                            ^
    289|
    290|       const afterRecord = await testDb.prisma.user.findUniqueOrThrow({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/9]⎯

 FAIL  tests/integration/profile.test.ts > Perfil GraphQL (mutation updateProfile) > recusa updateProfile com nome longo (81 caracteres) retornando VALIDATION e fields sem alterar o banco
AssertionError: expected undefined to deeply equal [ { field: 'name', …(1) } ]

- Expected:
[
  {
    "field": "name",
    "message": "O nome deve ter no máximo 80 caracteres.",
  },
]

+ Received:
undefined

 ❯ tests/integration/profile.test.ts:288:28
    286|       const error = getSingleGraphQLError(response.body as GraphQLResp…
    287|       expect(error.code).toBe(ERROR_CODES.VALIDATION);
    288|       expect(error.fields).toEqual([{ field: 'name', message: expected…
       |                            ^
    289|
    290|       const afterRecord = await testDb.prisma.user.findUniqueOrThrow({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/9]⎯

 FAIL  tests/unit/auth-validation.test.ts > validação Zod de autenticação (FSD 6.1 e 6.2) > normaliza nome removendo espaços nas pontas em updateProfileInputSchema
TypeError: Cannot read properties of undefined (reading 'safeParse')
 ❯ parseOrThrowValidation src/lib/validation.ts:18:25
     16|
     17| export function parseOrThrowValidation<T>(schema: z.ZodType<T>, input:…
     18|   const result = schema.safeParse(input);
       |                         ^
     19|   if (!result.success) {
     20|     throw zodErrorToAppError(result.error);
 ❯ tests/unit/auth-validation.test.ts:148:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯

 FAIL  tests/unit/auth-validation.test.ts > validação Zod de autenticação (FSD 6.1 e 6.2) > aceita nome em updateProfile com exatamente 2 caracteres
 FAIL  tests/unit/auth-validation.test.ts > validação Zod de autenticação (FSD 6.1 e 6.2) > aceita nome em updateProfile com exatamente 80 caracteres
TypeError: Cannot read properties of undefined (reading 'safeParse')
 ❯ parseOrThrowValidation src/lib/validation.ts:18:25
     16|
     17| export function parseOrThrowValidation<T>(schema: z.ZodType<T>, input:…
     18|   const result = schema.safeParse(input);
       |                         ^
     19|   if (!result.success) {
     20|     throw zodErrorToAppError(result.error);
 ❯ tests/unit/auth-validation.test.ts:159:20

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯

 FAIL  tests/unit/auth-validation.test.ts > validação Zod de autenticação (FSD 6.1 e 6.2) > recusa updateProfile com nome vazio retornando VALIDATION e fields
 FAIL  tests/unit/auth-validation.test.ts > validação Zod de autenticação (FSD 6.1 e 6.2) > recusa updateProfile com nome com menos de 2 caracteres retornando VALIDATION e fields
 FAIL  tests/unit/auth-validation.test.ts > validação Zod de autenticação (FSD 6.1 e 6.2) > recusa updateProfile com nome com mais de 80 caracteres retornando VALIDATION e fields
TypeError: Cannot read properties of undefined (reading 'safeParse')
 ❯ parseOrThrowValidation src/lib/validation.ts:18:25
     16|
     17| export function parseOrThrowValidation<T>(schema: z.ZodType<T>, input:…
     18|   const result = schema.safeParse(input);
       |                         ^
     19|   if (!result.success) {
     20|     throw zodErrorToAppError(result.error);
 ❯ action tests/unit/auth-validation.test.ts:173:41
 ❯ captureAppError tests/unit/auth-validation.test.ts:12:5
 ❯ tests/unit/auth-validation.test.ts:173:19

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯


 Test Files  2 failed | 14 passed (16)
      Tests  15 failed | 122 passed (137)
   Start at  19:45:07
   Duration  4.06s (tests 59%, import 33%, transform 8%, worker 1%)
```

### Rodada pós-revisão
- **Testes (`test`)**: adicionada verificação de que `updateProfile` sem token e com nome inválido devolve `UNAUTHENTICATED` (autenticação antes da validação) e asserção de que `updatedAt` permanece inalterado nos casos de `VALIDATION` em `backend/tests/integration/profile.test.ts`.
- **Documentação (`docs`)**: adicionada a linha `"Nome longo"` na seção 6.2 de `docs/FSD.md`, substituída a saída vermelha acima pela saída literal do commit `8cc422a`, registrada ocorrência `[processo]` em `docs/ERROS.md` e adicionada a regra de saída literal em `AGENTS.md`.

### Saída de `lint`, `typecheck`, `test`, `build` e `prettier --check` (em `backend/`, pós-revisão)
```text
$ cd backend && CI=true npm run lint && CI=true npm run typecheck && CI=true npm test && CI=true npm run build && CI=true npx prettier --check .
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

 ✓ tests/unit/context.test.ts (19 tests) 16ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 15ms
 ✓ tests/unit/env.test.ts (11 tests) 16ms
 ✓ tests/unit/auth-validation.test.ts (20 tests) 18ms
 ✓ tests/unit/logger.test.ts (2 tests) 8ms
 ✓ tests/unit/jwt.test.ts (7 tests) 20ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 9ms
 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/unit/format-error.test.ts (10 tests) 11ms
 ✓ tests/unit/password.test.ts (4 tests) 533ms
 ✓ tests/integration/app.test.ts (7 tests) 61ms
 ✓ tests/integration/graphql.test.ts (8 tests) 141ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1093ms
 ✓ tests/integration/profile.test.ts (10 tests) 1219ms
 ✓ tests/integration/auth.test.ts (14 tests) 1511ms
 ✓ tests/integration/prisma.test.ts (5 tests) 3785ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1019ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 791ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 671ms
     ✓ permite o mesmo titleKey para usuários diferentes 651ms
     ✓ recusa categoria de usuário inexistente com P2003 651ms

 Test Files  16 passed (16)
      Tests  138 passed (138)
   Start at  20:23:46
   Duration  4.06s (tests 60%, import 33%, transform 5%, worker 1%)

npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check .
Checking formatting...
All matched files use Prettier code style!
```

### Dúvidas, itens fora do brief e riscos
- Nenhuma nova dependência foi adicionada nesta tarefa.
- Alteração de e-mail, alteração de senha e exclusão de conta ficaram fora desta tarefa (FSD seção 13).
- Com o merge desta tarefa, todas as 3 tarefas da F2 ficam concluídas e o projeto estará pronto para iniciar a F3 (Categorias).
