# Resultado F3 — Categorias

## Tarefa 1 — `feat/categorias-crud`
- Branch: `feat/categorias-crud` (criada a partir da `main` em `abfb2b2`)
- Commits da tarefa:
  - `c7402e5` `test(category): testes unitários e de integração do CRUD de categorias`
  - `192646a` `feat(category): implementar CRUD de categorias e esquema GraphQL`
  - `3a1c910` `refactor(category): extrair helpers puros de normalização, persistência e agregação`
  - `a77efe8` `style(category): formatar teste de integração com Prettier`
  - `36811e5` `docs(f3): atualizar FSD, ERROS, STATUS e resultado da F3.1`
  - `34c50f3` `test(category): exigir sucesso com enum válido nos testes de ícone e cor inválidos`
  - Commit de documentação da revisão (`docs(f3): registrar correção dos testes de enum em ERROS e F3-resultado`)
- Arquivos criados ou alterados:
  - `backend/schema.graphql`
  - `backend/src/app.ts`
  - `backend/src/graphql/schema.ts`
  - `backend/src/modules/category/category.resolver.ts`
  - `backend/src/modules/category/category.schemas.ts`
  - `backend/src/modules/category/category.service.ts`
  - `backend/src/modules/category/category.types.ts`
  - `backend/tests/integration/category.test.ts`
  - `backend/tests/unit/category-validation.test.ts`
  - `docs/ERROS.md`
  - `docs/FSD.md`
  - `docs/STATUS.md`
  - `docs/fases/F3-resultado.md`
- O que foi feito:
  - **Início da sessão**: conferido `git log main` (`abfb2b2 feat/perfil nome (#14)`) e lido `docs/fases/F3-brief.md` (presente em `origin/docs/f3-brief`). Atualizado `docs/STATUS.md` marcando F2.3 como concluída (PR #14).
  - **Vermelho (`test`)**: criados `backend/tests/unit/category-validation.test.ts` (45 casos cobrindo toda a tabela obrigatória de `it.each` para título, descrição, normalização NFC, `titleKey` sem acentos, limites 40/120 e ícone/cor inválidos) e `backend/tests/integration/category.test.ts` (24 casos cobrindo `createCategory`, `updateCategory`, `deleteCategory`, `CATEGORY_DUPLICATE` inclusive com caixa/acento/NFC, agregação de `transactionCount` e `balanceCents` com saldo negativo e isolamento de outras categorias/usuários, acesso cruzado retornando `NOT_FOUND` e logando `access.not_found` sem dados sensíveis, exclusão preservando transações com `categoryId: null`, `UNAUTHENTICATED` antes de validar entrada e container sem `CategoryService`). Confirmada falha antes da implementação.
  - **Verde (`feat`)**:
    - Criado módulo `backend/src/modules/category/`:
      - `category.schemas.ts`: enums `CategoryIcon` (16) e `CategoryColor` (7), `normalizeText`, `buildTitleKey`, função única `buildTextSchema` com as 6 etapas na ordem do brief e `categoryInputSchema`.
      - `category.types.ts`: registro dos enums GraphQL `CategoryIcon` e `CategoryColor`, `@ObjectType() Category` (`transactionCount: Int!`, `balanceCents: Float!`) e `@InputType() CategoryInput`, com tipos explícitos em todos os decoradores.
      - `category.service.ts`: mapa único bidirecional `CATEGORY_ICON_TO_DB` / `DB_TO_CATEGORY_ICON`, `getCategoryStats(userId, categoryIds)` via `prisma.transaction.groupBy` reaproveitável na Tarefa 2, `createCategory` (tratando `P2002` sem consulta prévia), `updateCategory` (filtrando por `{ id, userId }`, substituindo todos os campos, tratando `P2002` e `P2025` e retornando `transactionCount`/`balanceCents`) e `deleteCategory` (via `deleteMany({ where: { id, userId } })`, logando `access.not_found` e lançando `NOT_FOUND` quando não encontrado).
      - `category.resolver.ts`: `createCategory`, `updateCategory` e `deleteCategory` chamando `requireAuth(context)` antes de validar com Zod e delegando ao `CategoryService`, seguindo o mesmo padrão de fábrica do `AuthResolver`.
    - Atualizados `backend/src/graphql/schema.ts` (exportando `buildResolverContainer` e registrando `CategoryResolver`) e `backend/src/app.ts` (instanciando `CategoryService` quando `prisma` é informado).
    - Regerado e versionado `backend/schema.graphql` via `schema:emit` sem `.env`.
    - Ajustado o teste de container sem `CategoryService` em `category.test.ts` para usar `buildResolverContainer({})` em vez de chamar `buildSchema` duas vezes no mesmo processo (bug na `type-graphql@2.0.0-rc.3` documentado em `docs/ERROS.md`).
  - **Refatorar (`refactor`)**: sem alterar nenhum arquivo de teste e mantendo os 207 testes verdes:
    - `backend/src/modules/category/category.schemas.ts`: extraído helper puro `normalizeNullableText` para simplificar `buildTextSchema`.
    - `backend/src/modules/category/category.service.ts`: extraídos `toCategoryPersistenceData` (removendo duplicação entre `createCategory` e `updateCategory`), `rethrowCategoryPersistenceError` (unificando tradução de `P2002` e `P2025`) e função pura `accumulateCategoryStats` (separando acumulação da consulta Prisma `groupBy`).
  - **Formatação (`style`)**: aplicado Prettier em `backend/tests/integration/category.test.ts` (quebra de linha).
  - **Documentação (`docs`)**: atualizadas as seções 4.1, 4.2, 6.1, 6.2 e 8.9 de `docs/FSD.md` conforme o brief, registradas ocorrências `[spec]` e `[código]` em `docs/ERROS.md`, atualizado `docs/STATUS.md` e registrado este resultado.
  - **Revisão (`test` + `docs`)**: corrigidos os dois testes de ícone e cor inválidos em `backend/tests/integration/category.test.ts` para enviar também a mesma entrada com ícone/cor válidos esperando sucesso (`200`, sem erros), garantindo falha caso a mutation não exista no schema; registrado em `docs/ERROS.md` (`[código]`) e reexecutadas as verificações finais abaixo.

### Saída literal da falha vermelha (TDD — antes da implementação)
```text
$ CI=true npm --prefix backend test -- tests/unit/category-validation.test.ts tests/integration/category.test.ts
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run tests/unit/category-validation.test.ts tests/integration/category.test.ts
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ❯ tests/unit/category-validation.test.ts (0 test)
 ❯ tests/integration/category.test.ts (24 tests | 22 failed) 1122ms
   ❯ Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) (24)
     ❯ createCategory (12)
       × cria categoria normalizada com transactionCount 0, balanceCents 0 e salva ícone lucide e cor em maiúsculas 21ms
       × recusa título duplicado da mesma pessoa ignorando caixa e acento (incluindo NFC) e permite em outra pessoa 5ms
       × devolve VALIDATION com fields ao falhar título vazio 5ms
       × devolve VALIDATION com fields ao falhar título borda 5ms
       × devolve VALIDATION com fields ao falhar título caractere 4ms
       × devolve VALIDATION com fields ao falhar título sequência 4ms
       × devolve VALIDATION com fields ao falhar título longo 4ms
       × devolve VALIDATION com fields ao falhar descrição borda 4ms
       × devolve VALIDATION com fields ao falhar descrição sequência 4ms
       × devolve VALIDATION com fields ao falhar descrição longa 3ms
       ✓ devolve VALIDATION para ícone inválido fora do enum GraphQL 3ms
       ✓ devolve VALIDATION para cor inválida fora do enum GraphQL 3ms
     ❯ updateCategory (3)
       × atualiza todos os campos, calcula transactionCount e balanceCents (inclusive negativo) e isola de outras categorias/usuários 8ms
       × recusa editar categoria para título já existente de outra categoria da mesma pessoa 5ms
       × acesso cruzado: pessoa B recebe NOT_FOUND ao editar categoria de A, gera log access.not_found e preserva categoria de A 5ms
     ❯ deleteCategory (2)
       × exclui categoria e mantém transações existentes com categoryId null e mesmo valor 4ms
       × acesso cruzado: pessoa B recebe NOT_FOUND ao excluir categoria de A, gera log access.not_found e preserva categoria de A 3ms
     ❯ autenticação obrigatória (6)
       × devolve UNAUTHENTICATED sem sessão em createCategory com entrada inválida antes de validar entrada 3ms
       × devolve UNAUTHENTICATED sem sessão em updateCategory com entrada inválida antes de validar entrada 2ms
       × devolve UNAUTHENTICATED sem sessão em deleteCategory antes de validar entrada 2ms
       × recusa createCategory com token inválido 5ms
       × recusa createCategory com token expirado 4ms
       × recusa createCategory com token usuário apagado 4ms
     ❯ quando createGraphQLSchema é montado sem CategoryService (1)
       × falha explicitamente com mensagem clara de CategoryService não configurado (e não TypeError) 8ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/category-validation.test.ts [ tests/unit/category-validation.test.ts ]
Error: Cannot find module '../../src/modules/category/category.schemas' imported from <repo>/backend/tests/unit/category-validation.test.ts
 ❯ tests/unit/category-validation.test.ts:2:1
      1| import { describe, expect, it } from 'vitest';
      2| import {
       | ^
      3|   buildTitleKey,
      4|   categoryInputSchema,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/19]⎯


⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 22 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > cria categoria normalizada com transactionCount 0, balanceCents 0 e salva ícone lucide e cor em maiúsculas
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category.test.ts:200:31
    198|         });
    199|
    200|       expect(response.status).toBe(200);
       |                               ^
    201|       const body = response.body as GraphQLResponseBody<{ createCatego…
    202|       expect(body.errors).toBeUndefined();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > recusa título duplicado da mesma pessoa ignorando caixa e acento (incluindo NFC) e permite em outra pessoa
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category.test.ts:239:28
    237|         });
    238|
    239|       expect(first.status).toBe(200);
       |                            ^
    240|       const firstBody = first.body as GraphQLResponseBody<{ createCate…
    241|       expect(firstBody.errors).toBeUndefined();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > devolve VALIDATION com fields ao falhar título vazio
AssertionError: expected undefined to deeply equal [ { field: 'title', …(1) } ]

- Expected:
[
  {
    "field": "title",
    "message": "Campo obrigatório.",
  },
]

+ Received:
undefined

 ❯ tests/integration/category.test.ts:390:30
    388|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    389|         expect(error.code).toBe(ERROR_CODES.VALIDATION);
    390|         expect(error.fields).toEqual([{ field: expectedField, message:…
       |                              ^
    391|       },
    392|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > devolve VALIDATION com fields ao falhar título borda
AssertionError: expected undefined to deeply equal [ { field: 'title', …(1) } ]

- Expected:
[
  {
    "field": "title",
    "message": "O título deve começar e terminar com letra ou número.",
  },
]

+ Received:
undefined

 ❯ tests/integration/category.test.ts:390:30
    388|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    389|         expect(error.code).toBe(ERROR_CODES.VALIDATION);
    390|         expect(error.fields).toEqual([{ field: expectedField, message:…
       |                              ^
    391|       },
    392|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > devolve VALIDATION com fields ao falhar título caractere
AssertionError: expected undefined to deeply equal [ { field: 'title', …(1) } ]

- Expected:
[
  {
    "field": "title",
    "message": "Use apenas letras, números, espaços, pontos e hífens.",
  },
]

+ Received:
undefined

 ❯ tests/integration/category.test.ts:390:30
    388|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    389|         expect(error.code).toBe(ERROR_CODES.VALIDATION);
    390|         expect(error.fields).toEqual([{ field: expectedField, message:…
       |                              ^
    391|       },
    392|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > devolve VALIDATION com fields ao falhar título sequência
AssertionError: expected undefined to deeply equal [ { field: 'title', …(1) } ]

- Expected:
[
  {
    "field": "title",
    "message": "Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.",
  },
]

+ Received:
undefined

 ❯ tests/integration/category.test.ts:390:30
    388|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    389|         expect(error.code).toBe(ERROR_CODES.VALIDATION);
    390|         expect(error.fields).toEqual([{ field: expectedField, message:…
       |                              ^
    391|       },
    392|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > devolve VALIDATION com fields ao falhar título longo
AssertionError: expected undefined to deeply equal [ { field: 'title', …(1) } ]

- Expected:
[
  {
    "field": "title",
    "message": "O título deve ter no máximo 40 caracteres.",
  },
]

+ Received:
undefined

 ❯ tests/integration/category.test.ts:390:30
    388|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    389|         expect(error.code).toBe(ERROR_CODES.VALIDATION);
    390|         expect(error.fields).toEqual([{ field: expectedField, message:…
       |                              ^
    391|       },
    392|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > devolve VALIDATION com fields ao falhar descrição borda
AssertionError: expected undefined to deeply equal [ { field: 'description', …(1) } ]

- Expected:
[
  {
    "field": "description",
    "message": "A descrição deve começar com letra ou número e terminar com letra, número ou parêntese.",
  },
]

+ Received:
undefined

 ❯ tests/integration/category.test.ts:390:30
    388|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    389|         expect(error.code).toBe(ERROR_CODES.VALIDATION);
    390|         expect(error.fields).toEqual([{ field: expectedField, message:…
       |                              ^
    391|       },
    392|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > devolve VALIDATION com fields ao falhar descrição sequência
AssertionError: expected undefined to deeply equal [ { field: 'description', …(1) } ]

- Expected:
[
  {
    "field": "description",
    "message": "Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula.",
  },
]

+ Received:
undefined

 ❯ tests/integration/category.test.ts:390:30
    388|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    389|         expect(error.code).toBe(ERROR_CODES.VALIDATION);
    390|         expect(error.fields).toEqual([{ field: expectedField, message:…
       |                              ^
    391|       },
    392|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > createCategory > devolve VALIDATION com fields ao falhar descrição longa
AssertionError: expected undefined to deeply equal [ { field: 'description', …(1) } ]

- Expected:
[
  {
    "field": "description",
    "message": "A descrição deve ter no máximo 120 caracteres.",
  },
]

+ Received:
undefined

 ❯ tests/integration/category.test.ts:390:30
    388|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    389|         expect(error.code).toBe(ERROR_CODES.VALIDATION);
    390|         expect(error.fields).toEqual([{ field: expectedField, message:…
       |                              ^
    391|       },
    392|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > updateCategory > atualiza todos os campos, calcula transactionCount e balanceCents (inclusive negativo) e isola de outras categorias/usuários
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category.test.ts:512:31
    510|         });
    511|
    512|       expect(response.status).toBe(200);
       |                               ^
    513|       const body = response.body as GraphQLResponseBody<{ updateCatego…
    514|       expect(body.errors).toBeUndefined();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > updateCategory > recusa editar categoria para título já existente de outra categoria da mesma pessoa
AssertionError: expected 'VALIDATION' to be 'CATEGORY_DUPLICATE' // Object.is equality

Expected: "CATEGORY_DUPLICATE"
Received: "VALIDATION"

 ❯ tests/integration/category.test.ts:568:26
    566|
    567|       const error = getSingleGraphQLError(response.body as GraphQLResp…
    568|       expect(error.code).toBe(ERROR_CODES.CATEGORY_DUPLICATE);
       |                          ^
    569|       expect(error.message).toBe(CATEGORY_DUPLICATE_MESSAGE);
    570|     });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > updateCategory > acesso cruzado: pessoa B recebe NOT_FOUND ao editar categoria de A, gera log access.not_found e preserva categoria de A
AssertionError: expected 'VALIDATION' to be 'NOT_FOUND' // Object.is equality

Expected: "NOT_FOUND"
Received: "VALIDATION"

 ❯ tests/integration/category.test.ts:602:31
    600|
    601|       const crossError = getSingleGraphQLError(crossResponse.body as G…
    602|       expect(crossError.code).toBe(ERROR_CODES.NOT_FOUND);
       |                               ^
    603|       expect(crossError.message).toBe(NOT_FOUND_MESSAGE);
    604|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > deleteCategory > exclui categoria e mantém transações existentes com categoryId null e mesmo valor
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category.test.ts:671:31
    669|         });
    670|
    671|       expect(response.status).toBe(200);
       |                               ^
    672|       const body = response.body as GraphQLResponseBody<{ deleteCatego…
    673|       expect(body.errors).toBeUndefined();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > deleteCategory > acesso cruzado: pessoa B recebe NOT_FOUND ao excluir categoria de A, gera log access.not_found e preserva categoria de A
AssertionError: expected 'VALIDATION' to be 'NOT_FOUND' // Object.is equality

Expected: "NOT_FOUND"
Received: "VALIDATION"

 ❯ tests/integration/category.test.ts:709:26
    707|
    708|       const error = getSingleGraphQLError(response.body as GraphQLResp…
    709|       expect(error.code).toBe(ERROR_CODES.NOT_FOUND);
       |                          ^
    710|       expect(error.message).toBe(NOT_FOUND_MESSAGE);
    711|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > autenticação obrigatória > devolve UNAUTHENTICATED sem sessão em createCategory com entrada inválida antes de validar entrada
 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > autenticação obrigatória > devolve UNAUTHENTICATED sem sessão em updateCategory com entrada inválida antes de validar entrada
 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > autenticação obrigatória > devolve UNAUTHENTICATED sem sessão em deleteCategory antes de validar entrada
AssertionError: expected 'VALIDATION' to be 'UNAUTHENTICATED' // Object.is equality

Expected: "UNAUTHENTICATED"
Received: "VALIDATION"

 ❯ tests/integration/category.test.ts:745:28
    743|
    744|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    745|         expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
       |                            ^
    746|         expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
    747|         expect(warnSpy).toHaveBeenCalledWith('auth.unauthenticated');

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > autenticação obrigatória > recusa createCategory com token inválido
 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > autenticação obrigatória > recusa createCategory com token expirado
 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > autenticação obrigatória > recusa createCategory com token usuário apagado
AssertionError: expected 'VALIDATION' to be 'UNAUTHENTICATED' // Object.is equality

Expected: "UNAUTHENTICATED"
Received: "VALIDATION"

 ❯ tests/integration/category.test.ts:777:26
    775|
    776|       const error = getSingleGraphQLError(response.body as GraphQLResp…
    777|       expect(error.code).toBe(ERROR_CODES.UNAUTHENTICATED);
       |                          ^
    778|       expect(error.message).toBe(UNAUTHENTICATED_MESSAGE);
    779|     });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[18/19]⎯

 FAIL  tests/integration/category.test.ts > Categorias GraphQL (CRUD: createCategory, updateCategory, deleteCategory) > quando createGraphQLSchema é montado sem CategoryService > falha explicitamente com mensagem clara de CategoryService não configurado (e não TypeError)
AssertionError: expected 'VALIDATION' to be 'INTERNAL' // Object.is equality

Expected: "INTERNAL"
Received: "VALIDATION"

 ❯ tests/integration/category.test.ts:808:28
    806|
    807|         const error = getSingleGraphQLError(response.body as GraphQLRe…
    808|         expect(error.code).toBe(ERROR_CODES.INTERNAL);
       |                            ^
    809|         expect(errorSpy).toHaveBeenCalledWith(
    810|           'error.unhandled',

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[19/19]⎯


 Test Files  2 failed (2)
      Tests  22 failed | 2 passed (24)
   Start at  15:09:52
   Duration  1.65s (tests 72%, import 23%, transform 4%)
```

### Saídas literais das verificações finais (`schema:emit`, `lint`, `typecheck`, `test`, `build`, `prettier --check`)

```text
$ env -i PATH="$PATH" HOME="$HOME" npm --prefix backend run schema:emit && git diff --exit-code backend/schema.graphql
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
```

```text
$ npm --prefix backend run lint
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
```

```text
$ npm --prefix backend run typecheck
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
```

```text
$ CI=true npm --prefix backend test
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/env.test.ts (11 tests) 25ms
 ✓ tests/unit/auth-validation.test.ts (20 tests) 24ms
 ✓ tests/unit/password.test.ts (4 tests) 597ms
 ✓ tests/unit/category-validation.test.ts (45 tests) 29ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 25ms
 ✓ tests/unit/jwt.test.ts (7 tests) 18ms
 ✓ tests/unit/logger.test.ts (2 tests) 12ms
 ✓ tests/unit/context.test.ts (19 tests) 20ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 12ms
 ✓ tests/unit/smoke.test.ts (1 test) 5ms
 ✓ tests/unit/format-error.test.ts (10 tests) 16ms
 ✓ tests/integration/app.test.ts (7 tests) 82ms
 ✓ tests/integration/graphql.test.ts (8 tests) 215ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1499ms
 ✓ tests/integration/profile.test.ts (10 tests) 1578ms
 ✓ tests/integration/category.test.ts (24 tests) 1682ms
 ✓ tests/integration/auth.test.ts (14 tests) 1973ms
 ✓ tests/integration/prisma.test.ts (5 tests) 4846ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1431ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 1045ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 837ms
     ✓ permite o mesmo titleKey para usuários diferentes 764ms
     ✓ recusa categoria de usuário inexistente com P2003 767ms

 Test Files  18 passed (18)
      Tests  207 passed (207)
   Start at  16:31:52
   Duration  5.23s (tests 56%, import 36%, transform 8%, worker 1%)
```

```text
$ npm --prefix backend run build
npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

```text
$ cd backend && npx prettier --check src tests
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src tests
Checking formatting...
src/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/prisma.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/server.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/validation-rules.test.tsAll matched files use Prettier code style!
```


## Tarefa 2 — `feat/categorias-overview`
- Branch: `feat/categorias-overview` (criada a partir da `main` em `a401b04`)
- Commits da tarefa:
  - `4918d99` `test(category): testes de integração da query categories (overview)`
  - `b59aec5` `feat(category): implementar query categories e tipo CategoriesOverview`
  - `f386de7` `refactor(category): extrair helpers puros de ordenação e seleção de mostUsed`
  - Commit de documentação (`docs(f3): atualizar STATUS e registrar resultado da F3.2`)
- Arquivos criados ou alterados:
  - `backend/schema.graphql`
  - `backend/src/modules/category/category.resolver.ts`
  - `backend/src/modules/category/category.service.ts`
  - `backend/src/modules/category/category.types.ts`
  - `backend/tests/integration/category-overview.test.ts`
  - `docs/STATUS.md`
  - `docs/fases/F3-resultado.md`
- O que foi feito:
  - **Início da sessão**: conferido `git log main` (`a401b04 docs/processo vcg (#17)`), confirmada presença de `docs/fases/F3-brief.md` na `main` (`git ls-tree --name-only main -- docs/fases/F3-brief.md`) e marcado PR `#17` (`docs/processo-vcg`) como concluído em `docs/STATUS.md`.
  - **Vermelho (`test`)**: criado `backend/tests/integration/category-overview.test.ts` com 12 testes cobrindo pessoa sem categorias (com e sem transações órfãs), ordenação alfabética pt-BR ignorando maiúsculas e acentos (`"água"`, `"Banco"`, `"Ônibus"`, `"zebra"`), cálculo de `transactionCount`, `balanceCents` (inclusive negativo), `totalCategories`, `totalTransactions` (incluindo transações sem categoria), `mostUsed` (desempate pela ordem alfabética pt-BR e `null` quando nenhuma categoria tem transação), número fixo de consultas ao banco independente da quantidade de categorias (`findMany`, `count`, `groupBy` chamados 1 vez cada com 5 categorias), isolamento completo entre usuários A e B, e 4 casos de autenticação obrigatória (`UNAUTHENTICATED` sem header, token inválido, token expirado e usuário apagado) — cada teste de erro contendo um caso de controle válido (mesma query com token válido de `userA` esperando sucesso `200`).
    - **Testes verdes no commit vermelho**: nenhum (`12 failed | 0 passed`). Todos os 12 testes falharam antes da implementação porque a query `categories` não existia no schema GraphQL.
  - **Verde (`feat`)**:
    - Adicionado `@ObjectType() CategoriesOverview` em `backend/src/modules/category/category.types.ts` com tipos explícitos em todos os decoradores.
    - Adicionado `listCategoriesOverview(userId)` em `backend/src/modules/category/category.service.ts`, reaproveitando `getCategoryStats(userId, categoryIds)` da Tarefa 1, ordenando com `Intl.Collator('pt-BR', { sensitivity: 'base' })`, contando todas as transações do usuário (`prisma.transaction.count`) e calculando `mostUsed` com no máximo 3 consultas fixas (independente da quantidade de categorias).
    - Adicionada query protegida `categories: CategoriesOverview!` em `backend/src/modules/category/category.resolver.ts` chamando `requireAuth(context)` antes de delegar ao service.
    - Regerado e versionado `backend/schema.graphql` via `schema:emit` sem `.env`.
    - Nenhum teste do commit vermelho precisou ser alterado na etapa verde.
  - **Refatorar (`refactor`)**: sem alterar nenhum arquivo de teste e mantendo os 219 testes verdes:
    - `backend/src/modules/category/category.service.ts`: extraídas as funções puras `sortCategoriesByTitle` (ordenação imutável com `TITLE_COLLATOR`) e `findMostUsedCategory` (seleção declarativa com `reduce`, eliminando variável mutável `let` e loop imperativo em `listCategoriesOverview`).
  - **Documentação (`docs`)**: atualizado `docs/STATUS.md` (PR `#17` concluído e F3.2 pronta para PR) e registrado este resultado.

### Saída literal da falha vermelha (TDD — antes da implementação)
```text
$ CI=true npm --prefix backend test -- tests/integration/category-overview.test.ts
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run tests/integration/category-overview.test.ts
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ❯ tests/integration/category-overview.test.ts (12 tests | 12 failed) 902ms
   ❯ Categorias GraphQL (Overview: query categories) (12)
     ❯ pessoa sem categorias (2)
       × devolve lista vazia, totais 0 e mostUsed null quando a pessoa não tem categorias nem transações 14ms
       × conta transações sem categoria em totalTransactions e mantém mostUsed null quando não há categorias 7ms
     ❯ ordenação alfabética pt-BR (1)
       × ordena categorias por título ignorando maiúsculas e acentos ("água", "Banco", "Ônibus", "zebra") 18ms
     ❯ contagens, saldos, totais e mostUsed (4)
       × calcula transactionCount, balanceCents (inclusive negativo), totalTransactions (com sem categoria) e mostUsed 11ms
       × resolve empate de transactionCount em mostUsed pela ordem alfabética pt-BR 10ms
       × ignora transações sem categoria no cálculo de mostUsed quando nenhuma categoria tem transação 7ms
       × executa número fixo de consultas ao banco independente da quantidade de categorias 12ms
     ❯ isolamento entre usuários (1)
       × nunca mistura categorias, contagens, saldos, totais nem mostUsed entre pessoas A e B 11ms
     ❯ autenticação obrigatória (4)
       × devolve UNAUTHENTICATED sem cabeçalho Authorization (com caso de controle válido) 3ms
       × devolve UNAUTHENTICATED com token inválido (com caso de controle válido) 3ms
       × devolve UNAUTHENTICATED com token expirado (com caso de controle válido) 3ms
       × devolve UNAUTHENTICATED com token de usuário apagado (com caso de controle válido) 3ms

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 12 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > pessoa sem categorias > devolve lista vazia, totais 0 e mostUsed null quando a pessoa não tem categorias nem transações
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:215:31
    213|         .send({ query: CATEGORIES_OVERVIEW_QUERY });
    214|
    215|       expect(response.status).toBe(200);
       |                               ^
    216|       const body = response.body as GraphQLResponseBody<{
    217|         categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/9]⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > pessoa sem categorias > conta transações sem categoria em totalTransactions e mantém mostUsed null quando não há categorias
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:255:31
    253|         .send({ query: CATEGORIES_OVERVIEW_QUERY });
    254|
    255|       expect(response.status).toBe(200);
       |                               ^
    256|       const body = response.body as GraphQLResponseBody<{
    257|         categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/9]⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > ordenação alfabética pt-BR > ordena categorias por título ignorando maiúsculas e acentos ("água", "Banco", "Ônibus", "zebra")
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:297:31
    295|         .send({ query: CATEGORIES_OVERVIEW_QUERY });
    296|
    297|       expect(response.status).toBe(200);
       |                               ^
    298|       const body = response.body as GraphQLResponseBody<{
    299|         categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/9]⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > contagens, saldos, totais e mostUsed > calcula transactionCount, balanceCents (inclusive negativo), totalTransactions (com sem categoria) e mostUsed
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:393:31
    391|         .send({ query: CATEGORIES_OVERVIEW_QUERY });
    392|
    393|       expect(response.status).toBe(200);
       |                               ^
    394|       const body = response.body as GraphQLResponseBody<{
    395|         categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/9]⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > contagens, saldos, totais e mostUsed > resolve empate de transactionCount em mostUsed pela ordem alfabética pt-BR
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:512:31
    510|         .send({ query: CATEGORIES_OVERVIEW_QUERY });
    511|
    512|       expect(response.status).toBe(200);
       |                               ^
    513|       const body = response.body as GraphQLResponseBody<{
    514|         categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/9]⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > contagens, saldos, totais e mostUsed > ignora transações sem categoria no cálculo de mostUsed quando nenhuma categoria tem transação
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:568:31
    566|         .send({ query: CATEGORIES_OVERVIEW_QUERY });
    567|
    568|       expect(response.status).toBe(200);
       |                               ^
    569|       const body = response.body as GraphQLResponseBody<{
    570|         categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/9]⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > contagens, saldos, totais e mostUsed > executa número fixo de consultas ao banco independente da quantidade de categorias
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:597:31
    595|         .send({ query: CATEGORIES_OVERVIEW_QUERY });
    596|
    597|       expect(response.status).toBe(200);
       |                               ^
    598|       const body = response.body as GraphQLResponseBody<{
    599|         categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/9]⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > isolamento entre usuários > nunca mistura categorias, contagens, saldos, totais nem mostUsed entre pessoas A e B
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:693:32
    691|         .send({ query: CATEGORIES_OVERVIEW_QUERY });
    692|
    693|       expect(responseA.status).toBe(200);
       |                                ^
    694|       const bodyA = responseA.body as GraphQLResponseBody<{
    695|         categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/9]⎯

 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > autenticação obrigatória > devolve UNAUTHENTICATED sem cabeçalho Authorization (com caso de controle válido)
 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > autenticação obrigatória > devolve UNAUTHENTICATED com token inválido (com caso de controle válido)
 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > autenticação obrigatória > devolve UNAUTHENTICATED com token expirado (com caso de controle válido)
 FAIL  tests/integration/category-overview.test.ts > Categorias GraphQL (Overview: query categories) > autenticação obrigatória > devolve UNAUTHENTICATED com token de usuário apagado (com caso de controle válido)
AssertionError: expected 400 to be 200 // Object.is equality

- Expected
+ Received

- 200
+ 400

 ❯ tests/integration/category-overview.test.ts:781:40
    779|           .send({ query: CATEGORIES_OVERVIEW_QUERY });
    780|
    781|         expect(controlResponse.status).toBe(200);
       |                                        ^
    782|         const controlBody = controlResponse.body as GraphQLResponseBod…
    783|           categories: CategoriesOverviewResponse;

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/9]⎯


 Test Files  1 failed (1)
      Tests  12 failed (12)
   Start at  17:05:28
   Duration  1.37s (tests 70%, import 25%, transform 4%)
```

### Saídas literais das verificações finais (`schema:emit`, `lint`, `typecheck`, `test`, `build`, `prettier --check`)

```text
$ env -i PATH="$PATH" HOME="$HOME" npm --prefix backend run schema:emit && git diff --exit-code backend/schema.graphql
npm notice run financy-backend@0.0.0 schema:emit
npm notice run cross-env NODE_ENV=test tsx src/graphql/emit-schema.ts
```

```text
$ npm --prefix backend run lint
npm notice run financy-backend@0.0.0 lint
npm notice run eslint .
```

```text
$ npm --prefix backend run typecheck
npm notice run financy-backend@0.0.0 typecheck
npm notice run tsc --noEmit && tsc -p tests/tsconfig.json --noEmit
```

```text
$ CI=true npm --prefix backend test
npm notice run financy-backend@0.0.0 test
npm notice run cross-env NODE_ENV=test vitest run
(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.

 RUN  v5.1.2 <repo>/backend

 ✓ tests/unit/context.test.ts (19 tests) 13ms
 ✓ tests/unit/category-validation.test.ts (45 tests) 22ms
 ✓ tests/unit/env.test.ts (11 tests) 16ms
 ✓ tests/unit/password.test.ts (4 tests) 502ms
 ✓ tests/unit/jwt.test.ts (7 tests) 13ms
 ✓ tests/unit/auth-validation.test.ts (20 tests) 19ms
 ✓ tests/integration/app.test.ts (7 tests) 70ms
 ✓ tests/unit/format-error.test.ts (10 tests) 14ms
 ✓ tests/unit/validation-rules.test.ts (7 tests) 16ms
 ✓ tests/unit/logger.test.ts (2 tests) 9ms
 ✓ tests/integration/graphql.test.ts (8 tests) 181ms
 ✓ tests/unit/auth-guard.test.ts (4 tests) 8ms
 ✓ tests/unit/smoke.test.ts (1 test) 3ms
 ✓ tests/integration/auth-context.test.ts (9 tests) 1153ms
 ✓ tests/integration/profile.test.ts (10 tests) 1242ms
 ✓ tests/integration/category.test.ts (24 tests) 1317ms
 ✓ tests/integration/category-overview.test.ts (12 tests) 1345ms
 ✓ tests/integration/auth.test.ts (14 tests) 1535ms
 ✓ tests/integration/prisma.test.ts (5 tests) 3538ms
   ✓ prisma schema e migração inicial (5)
     ✓ cria e lê um usuário em um banco SQLite temporário isolado 1012ms
     ✓ recusa categoria com o mesmo titleKey para o mesmo usuário 818ms
     ✓ deixa categoryId nulo na transação ao excluir a categoria 584ms
     ✓ permite o mesmo titleKey para usuários diferentes 563ms
     ✓ recusa categoria de usuário inexistente com P2003 562ms

 Test Files  19 passed (19)
      Tests  219 passed (219)
   Start at  17:07:56
   Duration  3.74s (tests 65%, import 33%, transform 2%, worker 1%)
```

```text
$ npm --prefix backend run build
npm notice run financy-backend@0.0.0 build
npm notice run tsc -p tsconfig.json
```

```text
$ cd backend && npx prettier --check src tests
npm notice run financy-backend@0.0.0 npx
npm notice run 'prettier' --check src tests
Checking formatting...
src/app.tssrc/context.tssrc/env.tssrc/graphql/emit-schema.tssrc/graphql/format-error.tssrc/graphql/schema.tssrc/graphql/validation-rules.tssrc/lib/auth-guard.tssrc/lib/errors.tssrc/lib/jwt.tssrc/lib/logger.tssrc/lib/password.tssrc/lib/prisma.tssrc/lib/validation.tssrc/modules/auth/auth.resolver.tssrc/modules/auth/auth.schemas.tssrc/modules/auth/auth.service.tssrc/modules/auth/auth.types.tssrc/modules/category/category.resolver.tssrc/modules/category/category.schemas.tssrc/modules/category/category.service.tssrc/modules/category/category.types.tssrc/server.tstests/helpers/test-db.tstests/integration/app.test.tstests/integration/auth-context.test.tstests/integration/auth.test.tstests/integration/category-overview.test.tstests/integration/category.test.tstests/integration/graphql.test.tstests/integration/prisma.test.tstests/integration/profile.test.tstests/tsconfig.jsontests/unit/auth-guard.test.tstests/unit/auth-validation.test.tstests/unit/category-validation.test.tstests/unit/context.test.tstests/unit/env.test.tstests/unit/format-error.test.tstests/unit/jwt.test.tstests/unit/logger.test.tstests/unit/password.test.tstests/unit/smoke.test.tstests/unit/validation-rules.test.tsAll matched files use Prettier code style!
```
