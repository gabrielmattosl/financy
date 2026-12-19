# DECISÕES TÉCNICAS DO PROJETO — Financy

Versão para aprovação · 05/12/2026 · Modelo do capítulo 7 do eBook VCG (decisões, não mini-FSD: sem código, sem modelo de dados, sem estrutura de pastas, sem contrato de API). A versão anterior, que misturava essas coisas, está no histórico do git; o detalhe vai para o FSD.

## 1. Documentos recebidos
- `PRD.md`: recebido e aprovado em 05/12/2026.
- `DESIGN.md`: recebido (criado a partir do Style Guide do Figma; tamanhos de fonte e espaçamentos estimados).
- Outras fontes: enunciado do desafio (o enunciado vence qualquer "boa prática") e decisões em `EXPLORACAO-IDEIA.md`.
- Notas do Vault geradas por modelo local (pre-estudo) foram usadas só como pista e conferidas contra transcrições; ver `VALIDAR-NOTAS-LOCAIS.md`.

## 2. Identificação do sistema
- **Nome:** Financy. **Objetivo:** controle de finanças pessoais (transações e categorias por usuário).
- **Público:** pessoas físicas; o corretor do desafio executa o projeto localmente.
- **Contexto:** desafio avaliativo (prazo de envio 20/12/2026); só os requisitos obrigatórios são corrigidos.
- **Resumo funcional:** conta e sessão, CRUD de categorias e transações, dashboard, perfil (ver PRD).

## 3. Decisões técnicas confirmadas

### Stack (backend)
- Node.js com **TypeScript**; servidor **Express 5** com **Apollo Server 5**; esquema GraphQL escrito em código com **TypeGraphQL** (ainda em pré-lançamento 2.0). `graphql` fixado na v16 (exigido pelo Apollo Server 5 e pelo TypeGraphQL); tipos explícitos nos decoradores e Vitest com SWC.
- **Prisma** com **SQLite**; migrações do Prisma versionadas.
- Validação de entrada e de variáveis de ambiente com **Zod**.
- Senha com hash **bcryptjs**; sessão com **JWT**.
- Testes com **Vitest**.

### Stack (frontend)
- **React 19** com **Vite** (sem framework) e **TypeScript**; roteamento com React Router.
- **GraphQL** com **Apollo Client**; tipos gerados do esquema por **graphql-codegen**.
- **Tailwind CSS v4** e **shadcn/ui**; ícones **lucide-react**; fonte Inter.
- **React Hook Form** com **Zod** nos formulários; **Zustand** apenas para a sessão.
- React Query não é usado (o Apollo já faz cache).

### Autenticação e sessão
- Cadastro e login devolvem o token no corpo da resposta; o front envia `Authorization: Bearer`.
- Token único, validade padrão 7 dias, configurável por variável; **sem refresh token**.
- Armazenamento no navegador: `localStorage` com "Lembrar-me" marcado, `sessionStorage` desmarcado.
- Sessão expirada ou inválida: o front limpa a sessão e volta à entrada com aviso.
- Cookie `httpOnly` e refresh token ficam para a branch de extras.

### Isolamento de dados (regra central)
- Toda leitura e escrita filtra pelo usuário da sessão; o identificador do dono nunca vem do cliente.
- Recurso de outro usuário responde "não encontrado".
- Teste automatizado de acesso cruzado é obrigatório.

### Banco e dados
- Valores monetários guardados em **centavos (inteiro)**; tipo (entrada/saída) define o sinal.
- Datas das transações tratadas de modo a não mudar de dia por fuso; filtro de mês por intervalo [início, fim).
- Título de categoria único por usuário; conflito vira erro de campo.
- Excluir categoria **não apaga** transações: elas ficam sem categoria (relação opcional). Detalhes no FSD.
- Exclusões são **definitivas** (sem soft delete).
- Banco sem CHECK (18/12, aceito pelo usuário): valor > 0 e tipo INCOME/EXPENSE são validados pelo GraphQL e pelo Zod no servidor, com testes; o Prisma não gera CHECK no SQLite e um SQL manual ficaria fora do `migrate diff`. Migrations conferidas em 18/12: uma migration (`init`), sem diferença entre migrations, schema e banco de desenvolvimento.

### Segurança (valem desde a primeira fase)
- Nenhum SQL montado por concatenação ou interpolação; só consultas do Prisma. Qualquer SQL bruto exige parâmetros.
- `JWT_SECRET` só no `.env`, fora do git; o app não sobe sem ele. O tamanho mínimo depende do ambiente (`NODE_ENV` é um enum com padrão `production`): em `production`, 32 ou mais caracteres e diferente do valor de exemplo; em `development` e `test`, qualquer valor não vazio (em `development` com aviso se for curto). O `.env.example` traz só um valor de exemplo, nunca um segredo real.
- Senhas nunca aparecem em respostas, logs nem testes; token nunca fica no banco.
- Mensagem única para credenciais inválidas.
- Erros inesperados (5xx) mascarados na resposta; detalhes só no log do servidor.
- Limites de tamanho nas entradas e limite de profundidade/complexidade das consultas GraphQL.
- Cabeçalhos de segurança no servidor; CORS habilitado, com origem configurável por variável (padrão permissivo para o corretor testar).
- Campos de ordenação e filtro só aceitam valores de lista fixa; tamanho de página fixo (10).
- Front sem `dangerouslySetInnerHTML` e sem `eval`; nada de segredo no front.
- Dependências com versão travada (lockfile) e auditoria no CI apenas como aviso (não bloqueia).

### Variáveis de ambiente
- Backend: `JWT_SECRET`, `DATABASE_URL` (obrigatórias, exigidas pelo enunciado); extras opcionais com valor padrão (por exemplo porta, origem do CORS, validade do token), todas listadas no `.env.example`.
- Frontend: `VITE_BACKEND_URL`.
- Carregadas com **dotenv** (arquivo `.env` fora do git); no frontend, pelo próprio Vite. O `.env` e o `.env.example` fazem parte da tecnologia, não do sistema. O curso proíbe `.env` (contexto PHP/hospedagem), mas o enunciado exige `.env.example`, e o enunciado vence.
- Validação das variáveis na inicialização com Zod: falha clara e saída imediata.

### Interface
- Mobile-first com Tailwind; desktop fiel ao Figma (ver `DESIGN.md`).
- Todo botão de ação desativado durante a ação (regra do PRD 7.6).

## 4. Decisões adotadas por padrão
O curso usa PHP/MySQL como padrão; **não se aplica** aqui, pois o enunciado fixa a stack. Adotados por padrão do curso, por serem mínimos e compatíveis com o PRD:
- Autenticação por e-mail e senha.
- Log de erros (em saída do servidor, ver seção 13).
- Auditoria básica: data de criação e de alteração nos registros principais.
- Execução local como ambiente principal; testado localmente antes de entregar.

## 5. Stack e ambientes
- **Linguagem:** TypeScript (back e front). **Banco:** SQLite (arquivo local). **Interface:** React, Tailwind, shadcn/ui.
- **Ambiente local:** Node.js em versão LTS fixada no projeto (arquivo de versão e campo `engines`); gerenciador de pacotes único definido no FSD (npm, para o corretor reproduzir sem instalar nada extra).
- **Testes/homologação:** não há ambiente separado; testes automáticos locais e no GitHub Actions.
- **Produção:** não há. Deploy não faz parte do desafio; o corretor executa localmente seguindo o README. Docker fica como extra.

## 6. Arquitetura obrigatória
O curso exige separação inspirada em MVC. Aqui, em alto nível:
- **Controle:** resolvers GraphQL só recebem a chamada, validam entrada e delegam.
- **Regras e dados:** serviços aplicam as regras de negócio e são os únicos a falar com o Prisma.
- **Visão:** no front, páginas e componentes só exibem e chamam o Apollo; regras de formatação (moeda, data) ficam em utilitários.
- A estrutura de pastas é definida no FSD.

## 7. Recursos estruturais definidos
| Recurso | Decisão |
| --- | --- |
| Autenticação | Sim: e-mail e senha, token Bearer |
| RBAC (papéis) | Não: só o perfil "usuário"; permissão é "dono do dado" |
| Auditoria | Básica: datas de criação e alteração; sem "quem alterou" (o dono é sempre o próprio usuário) |
| Soft delete | Não: exclusão definitiva |
| Log de erros | Sim, na saída do servidor (sem banco) |
| Log de segurança | Mínimo: falhas de login e acessos negados na saída do servidor, sem dados sensíveis |
| Configurações globais | Não |
| Uploads e anexos | Não |
| Exportações | Não |
| APIs | Apenas a API GraphQL do próprio sistema |
| Integrações externas | Não |

## 8. Perfis e permissões em nível alto
- **Visitante:** cadastro e entrada.
- **Usuário:** tudo o que for dele (transações, categorias, perfil). Matriz detalhada no FSD.

## 9. Entidades prováveis em nível alto
Usuário, Categoria (pertence a um usuário), Transação (pertence a um usuário; pode ter uma categoria). Sessão é só o token, sem tabela.

## 10. Módulos, telas e fluxos esperados em nível alto
- **Módulos de back:** conta/sessão, categorias, transações, resumo do dashboard.
- **Telas:** Entrada (`/`), Cadastro, Dashboard (`/`), Transações, Categorias, Perfil, modais de transação e categoria, confirmação de exclusão.
- **O FSD deve detalhar:** esquema GraphQL, modelo de dados, rotas e proteção, estados de carregamento/vazio/erro, textos de mensagens, sugestões de categorias, cálculos do dashboard e fases de implementação.

## 11. Alertas para relatórios, consultas, exportações e desempenho
- Sem relatórios nem exportações.
- Consultas importantes: lista de transações (filtros por texto, tipo, categoria, mês/ano; paginação por deslocamento de 10; total de resultados com o mesmo filtro), dashboard (somas e 5 recentes), contagens por categoria.
- O FSD deve avaliar índices para: transações por usuário e data; transações por usuário e categoria; categorias por usuário e título.
- Busca por descrição usa "contém" simples: no SQLite ignora maiúsculas só em ASCII (acentos contam como diferentes) e não usa índice; limitação aceita nesta escala.
- Selecionar só os campos necessários; as duas consultas da lista (itens e total) rodam juntas.

## 12. Alertas para uploads, anexos e arquivos
Não fazem parte da primeira versão (avatar é opcional no enunciado e vai para extras).

## 13. Alertas para logs, auditoria e segurança
- O FSD deve definir quais erros são logados, o formato (uma linha estruturada), o que nunca entra no log (senha, token, corpo de login) e a mensagem segura mostrada ao usuário.
- Não há contingência em arquivo porque o log não usa banco.
- Eventos de segurança logados: falha de login, token inválido ou expirado, acesso a recurso inexistente ou alheio.
- Sem bloqueio por tentativas de login na primeira versão. Bloquear a conta após N erros exige redefinição de senha (que é extra) e deixaria a pessoa trancada sem saída; além disso, qualquer um poderia trancar a conta de outra pessoa de propósito. Quando houver redefinição de senha (branch de extras), entra um atraso temporário por e-mail/IP em vez de bloqueio permanente.

## 14. Itens que não devem ser inventados
Refresh token e cookie `httpOnly`; redefinição de senha e envio de e-mail; avatar e upload; exportação CSV e gráficos; papéis de administrador; soft delete e lixeira; configurações globais; internacionalização e modo escuro; Docker e deploy; seletor de itens por página; rolagem infinita; tela dedicada para celular; testes ponta a ponta no navegador.

## 15. Pendências não bloqueantes
1. ~~Arquivos vivos no repo público~~ **Decidido (05/12): `AGENTS.md`, `PLANO.md`, `STATUS.md` e `ERROS.md` são commitados no repo público.** Cuidado: nunca conter segredos nem caminhos locais.
2. Versão exata do Node e das bibliotecas: fixar no FSD/estrutura inicial.
3. Lista final de categorias sugeridas, limites de tamanho dos textos e textos das mensagens: FSD.
4. Validade padrão do token (7 dias) pode ser ajustada.

## 16. Pronto para o FSD
Sim. O próximo passo é gerar `docs/FSD.md` com base em `PRD.md`, `DECISOES_TECNICAS.md` e `DESIGN.md`.

---

# Anexo — Padrão de entrega para a IA codificadora (pergunta 14 do curso)
Registrado aqui por ser decisão de processo; vira regras do `AGENTS.md` na estrutura inicial.

**Fluxo de branches (GitHub Flow + CI)**
1. Nenhum commit direto na `main`; ela está sempre funcionando.
2. Cada tarefa pequena abre uma branch a partir da `main` com prefixo semântico: `feat/…`, `fix/…`, `test/…`, `docs/…`, `chore/…`, `refactor/…`.
3. Commits em **Conventional Commits** (`tipo(escopo): resumo`, em português), um por unidade coesa; sem `--no-verify` nem force push.
4. Ao terminar, abre-se um PR para a `main`; o CI (GitHub Actions) roda instalação, lint, typecheck, testes e build do back e do front, além de auditoria de dependências (só aviso, não bloqueia).
5. Com a proteção de branch ligada, o merge só é liberado com o CI verde. O merge é **squash**, com título semântico. O CI roda de novo na `main` depois do merge.
6. Antes do merge, revisão do diff contra o FSD e o enunciado (Claude, em sessão separada) e aprovação do usuário.
7. A branch `extras` nunca entra na `main` antes do envio do desafio.

**Divisão do trabalho:** as fases F1 a F10 do FSD são o roteiro; cada fase se divide em branches pequenas. Uma sessão do agente de código por branch.

**Arquivos vivos:** o agente lê no início `AGENTS.md`, FSD, DESIGN, PLANO, STATUS e ERROS, e ao terminar atualiza STATUS (com branch e PR) e registra erros em ERROS. Erros de especificação ganham o rótulo `[spec]`, de design `[design]`.

**Regras para o agente de código:**
- Trabalhar só na branch da tarefa e só no que está no brief; o resto vira nota, não código.
- Rodar testes e typecheck antes de declarar pronto e colar a saída no resultado.
- Nunca ler nem editar `.env`; nunca commitar segredos.
- Em conflito entre FSD e enunciado, parar e registrar; vale o enunciado.
- Não alterar PRD, Decisões Técnicas, FSD nem DESIGN.
- **Não invocar outros agentes ou CLIs de IA** (claude, hermes, codex, gemini). Se achar que precisa de revisão, registrar no resultado e parar.
- Caminhos sempre relativos no `AGENTS.md`.
