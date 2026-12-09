# ERROS — Financy

Memória de erros. Ler antes de começar uma tarefa para não repetir. Rótulos: `[spec]` falha ou ambiguidade no FSD, `[design]` falta algo no DESIGN, `[ambiente]`, `[código]`, `[processo]`.

| Data | Rótulo | Tarefa | Erro | Causa | Solução |
|---|---|---|---|---|---|
| 2026-12-07 | `[processo]` | F1.3 | `docs/STATUS.md` ficou desatualizado depois do merge das tarefas F1.1 e F1.2 | O `STATUS.md` era atualizado ao fim da sessão, antes de o PR existir e ser mesclado | Adicionado passo em `AGENTS.md` ("Início de toda sessão") para conferir `git log main` e atualizar em `docs/STATUS.md` as tarefas já mescladas com estado "concluída" e número do PR |
| 2026-12-09 | `[processo]` | F1.3 | O job `checks (frontend)` passa sem rodar nada | O frontend ainda não tem scripts configurados e o CI usa `--if-present` | Exigir na F5 (`feat/front-base`, em `docs/PLANO.md`) criar no frontend os scripts `lint`, `typecheck`, `test` e `build`, com pelo menos um teste smoke, e remover `--if-present` do `.github/workflows/ci.yml` na mesma tarefa |
| 2026-12-09 | `[processo]` | F1.3 | Texto longo foi colocado dentro de uma célula da tabela do PLANO.md e quebrou a leitura da tabela | Uma instrução foi inserida na coluna errada em vez de uma nota abaixo da tabela, e ninguém conferiu a renderização | Notas vão em linha própria abaixo da tabela; conferir a tabela após editar Markdown |
| 2026-12-09 | `[ambiente]` | F1.4 | `npm audit` aponta 4 vulnerabilidades altas no CLI `prisma` 6.19.3 (2 avisos: `deepmerge-ts` GHSA-ggr8-5vv4-36mx e `effect` GHSA-7589-6fvf-x4pw) | Dependências transitivas do CLI, usado só em desenvolvimento e no CI | Risco aceito: `npm audit --omit=dev` fica limpo e o CI só avisa; a correção exige Prisma 7 (fora do FSD). Rever se o prazo permitir |
| 2026-12-09 | `[código]` | F1.5 | Regra de profundidade 8 bloqueava a introspecção completa (Sandbox) em desenvolvimento | A regra contava a subárvore de `__schema` como campos reais e nenhum teste cobria introspecção completa | Introspecção fica fora da contagem; teste de introspecção completa em desenvolvimento e em production |
