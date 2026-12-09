# ERROS — Financy

Memória de erros. Ler antes de começar uma tarefa para não repetir. Rótulos: `[spec]` falha ou ambiguidade no FSD, `[design]` falta algo no DESIGN, `[ambiente]`, `[código]`, `[processo]`.

| Data | Rótulo | Tarefa | Erro | Causa | Solução |
|---|---|---|---|---|---|
| 2026-12-07 | `[processo]` | F1.3 | `docs/STATUS.md` ficou desatualizado depois do merge das tarefas F1.1 e F1.2 | O `STATUS.md` era atualizado ao fim da sessão, antes de o PR existir e ser mesclado | Adicionado passo em `AGENTS.md` ("Início de toda sessão") para conferir `git log main` e atualizar em `docs/STATUS.md` as tarefas já mescladas com estado "concluída" e número do PR |
| 2026-12-09 | `[processo]` | F1.3 | O job `checks (frontend)` passa sem rodar nada | O frontend ainda não tem scripts configurados e o CI usa `--if-present` | Exigir na F5 (`feat/front-base`, em `docs/PLANO.md`) criar no frontend os scripts `lint`, `typecheck`, `test` e `build`, com pelo menos um teste smoke, e remover `--if-present` do `.github/workflows/ci.yml` na mesma tarefa |
| 2026-12-09 | `[processo]` | F1.3 | Texto longo foi colocado dentro de uma célula da tabela do PLANO.md e quebrou a leitura da tabela | Uma instrução foi inserida na coluna errada em vez de uma nota abaixo da tabela, e ninguém conferiu a renderização | Notas vão em linha própria abaixo da tabela; conferir a tabela após editar Markdown |
