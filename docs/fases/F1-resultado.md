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
