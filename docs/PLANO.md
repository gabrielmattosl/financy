# PLANO — Financy

Roteiro de fases. Cada fase se divide em branches pequenas (uma tarefa, um PR). Detalhes e critérios de aceite: seção 11 do `docs/FSD.md`. Ordem de corte se o prazo apertar: seção 11.4.

| Fase | Entrega | Branches sugeridas |
|---|---|---|
| F0 | Estrutura inicial: repo, `.gitignore`, `.nvmrc`, `AGENTS.md`, docs, CI base, README esqueleto | `chore/estrutura-inicial`, `chore/ci-base` |
| F1 | Backend base: env (Zod/dotenv), Prisma + migração, Express + Apollo, helmet/cors, `/health`, logger, format-error | `chore/backend-tooling`, `feat/env-validacao`, `feat/backend-servidor`, `feat/prisma-schema`, `feat/apollo-base` |
| F2 | Autenticação | `feat/auth-cadastro-login`, `feat/auth-contexto`, `feat/perfil-nome` |
| F3 | Categorias | `feat/categorias-crud`, `feat/categorias-overview` |
| F4 | Transações e Dashboard | `feat/transacoes-crud`, `feat/transacoes-filtros-paginacao`, `feat/dashboard` |
| F5 | Front base | `feat/front-base`, `feat/front-tema-tokens`, `feat/front-apollo-codegen`, `feat/front-rotas-layout` |
| F6 | Entrar e Cadastro | `feat/front-sessao`, `feat/front-login`, `feat/front-cadastro` |
| F7 | Categorias (UI) | `feat/front-categorias`, `feat/front-modal-categoria` |
| F8 | Transações (UI) | `feat/front-transacoes`, `feat/front-modal-transacao` |
| F9 | Dashboard e Perfil | `feat/front-dashboard`, `feat/front-perfil` |
| F10 | Revisão final | `docs/readme`, `chore/revisao-seguranca`, `fix/conferencia-figma` |

Nota F5: na primeira tarefa `feat/front-base`, criar no frontend os scripts `lint`, `typecheck`, `test` e `build`, com pelo menos um teste smoke, e remover `--if-present` do `.github/workflows/ci.yml` na mesma tarefa, para o CI falhar se faltar algum script.

Extras (branch `extras`, só depois do envio do desafio): Docker e docker-compose (um Dockerfile por projeto e um compose na raiz). Proibido na `main` pela seção 13 do FSD.
