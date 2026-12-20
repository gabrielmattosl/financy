# PLANO — Financy

Roteiro de fases. Prazo final de envio: **20/12/2026** (portal fecha em 21/12). A partir da F3.2, uma branch por fase. Detalhes e critérios de aceite: seção 11 do `docs/FSD.md`. Ordem de corte: seção 11.4.

| Fase | Entrega | Branches sugeridas |
|---|---|---|
| F0 | Estrutura inicial: repo, `.gitignore`, `.nvmrc`, `AGENTS.md`, docs, CI base, README esqueleto | `chore/estrutura-inicial`, `chore/ci-base` |
| F1 | Backend base: env (Zod/dotenv), Prisma + migração, Express + Apollo, helmet/cors, `/health`, logger, format-error | `chore/backend-tooling`, `feat/env-validacao`, `feat/backend-servidor`, `feat/prisma-schema`, `feat/apollo-base` |
| F2 | Autenticação | `feat/auth-cadastro-login`, `feat/auth-contexto`, `feat/perfil-nome` |
| F3 | Categorias | `feat/categorias-crud` (F3.1), `feat/categorias-overview` (F3.2) |
| F4 | Transações e Dashboard | `feat/transacoes-dashboard` |
| F5 | Front base | `feat/front-base` |
| F6 | Entrar e Cadastro | `feat/front-auth` |
| F7 | Categorias (UI) | `feat/front-categorias` |
| F8 | Transações (UI) | `feat/front-transacoes` |
| F9 | Dashboard e Perfil | `feat/front-dashboard-perfil` |
| F10 | Revisão final | `chore/revisao-final` |

Nota (ordem de corte FSD 11.4): aplicada em 14/12 nos itens 1 a 3 — cortados sugestões no modal de categoria, `seed` e `graphql-codegen` (tipos do front escritos à mão).

Nota F5: na primeira tarefa `feat/front-base`, criar no frontend os scripts `lint`, `typecheck`, `test` e `build`, com pelo menos um teste smoke, e remover `--if-present` do `.github/workflows/ci.yml` na mesma tarefa, para o CI falhar se faltar algum script.

Extras (branch `extras`, só depois do envio do desafio): Docker e docker-compose (um Dockerfile por projeto e um compose na raiz). Proibido na `main` pela seção 13 do FSD.

## Dívidas técnicas
- `backend/vitest.config.ts` usa sintaxe ESM em projeto CommonJS, gerando aviso do Vite sobre `configLoader: 'native'` (migrar para `.mts`/`.mjs` se o Vitest exigir no futuro).
- Busca `contains` no SQLite ignora maiúsculas/minúsculas apenas em letras ASCII (limitação aceita no FSD 4.4; documentada no `README.md`).
- CLI `prisma@6.19.3` possui 4 avisos de vulnerabilidade apenas em devDependencies (`npm audit --omit=dev` limpo; revisão depende de Prisma 7, fora do FSD).
- Chunk principal do `vite build` no frontend passa de 500 kB (medição de 18/12: 935 kB / 283 kB gzip); opções para depois do envio: separar bibliotecas em chunks próprios (cache) e `lazy` nas rotas.
- `frontend/.prettierrc` sem `tailwindStylesheet`: o `prettier-plugin-tailwindcss` não reconhece os tokens do `@theme` (`max-w-auth`, `text-brand-base`…) e os ordena como classes desconhecidas; só ordem de classes, sem efeito na tela; configurar depois do envio (reformata ~15 arquivos).
- Tabela de Transações com rolagem lateral em `768 px` (destino `extras`, depois do envio).
- Criar categoria de dentro do modal de transação (destino `extras`, depois do envio).
- Sugestões de título/cor de categoria, cortadas na FSD 11.4 (destino `extras`, depois do envio).
- Aviso de saldo negativo (destino `extras`, depois do envio).

Aceitos sem ação: barra de rolagem no cadastro com 3 erros em `800 px` de altura (normal); contador que não atualiza com preenchimento automático (efeito da ferramenta, teclado real atualiza).
