# Brief F0 — Estrutura inicial

Branch: `chore/estrutura-inicial` (a partir da `main`). Referência: FSD seções 2, 3 e 11.

## Fazer
1. Garantir `.gitignore` (ignora `.env`, `node_modules`, `*.db`, `dist`, `coverage`) e `.nvmrc` com a versão LTS do Node em uso.
2. Criar `backend/` e `frontend/` apenas com `package.json` mínimo (nome, `private`, `engines`, **sem scripts ainda**, para o CI pular as etapas) e `package-lock.json`, mais `.env.example` conforme FSD 2.3.
3. Conferir que `docs/` contém FSD, DESIGN, PRD, DECISOES_TECNICAS, PLANO, STATUS, ERROS e `fases/`.
4. Criar `README.md` esqueleto (o que é, como rodar, variáveis, estrutura, limitações conhecidas). Texto final fica para a F10.
5. Adicionar `.github/workflows/ci.yml` (roda só as etapas cujos scripts existem).

## Aceite
- Nenhum `.env` nem segredo versionado (`git ls-files | grep -i env` só mostra `.env.example`).
- `AGENTS.md` sem caminhos absolutos.
- CI roda e passa em PR de teste.

## Não fazer
Nenhum código de aplicação; nenhuma dependência além das necessárias para os scripts.
