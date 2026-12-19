# AGENTS.md — Financy

Regras fixas para qualquer agente de código neste repositório. Caminhos sempre relativos à raiz do projeto. Sem segredos e sem caminhos locais neste arquivo.

## Início de toda sessão (nesta ordem)
1. Ler `docs/FSD.md` e `docs/DESIGN.md` (especificação e visual).
2. Ler `docs/PLANO.md`, `docs/STATUS.md` e `docs/ERROS.md`.
3. Conferir `git log main` e atualizar em `docs/STATUS.md` as tarefas já mescladas (estado "concluída" e número do PR).
4. Conferir que o brief da tarefa já está na `main` (`git ls-files docs/fases/<fase>-brief.md`); se não estiver, parar e avisar o usuário. Estando na `main`, ler o brief.
5. Declarar em uma frase qual tarefa vai fazer e em qual branch. Aguardar confirmação do usuário antes de criar qualquer coisa (branch, arquivo ou commit).

## Fim de toda sessão
1. Rodar `lint`, `typecheck`, `test` e `build` dos projetos tocados e colar a saída em `docs/fases/<tarefa>-resultado.md`. Saídas de comando nos resultados são coladas literalmente, nunca resumidas. Aceite que não puder ser executado (ex.: conferência manual) fica marcado como "não verificado" no STATUS e no resultado, e a tarefa não é marcada como pronta. Conferência no navegador: usar o servidor MCP `navegador-teste` (Chromium isolado), não o navegador embutido; duas contas = duas páginas com `isolatedContext` diferentes.
2. Atualizar `docs/STATUS.md` (branch, estado, próximo passo).
3. Registrar erros e soluções em `docs/ERROS.md` (rótulos `[spec]` se o FSD estiver errado ou ambíguo, `[design]` se o DESIGN faltar algo), sempre preenchendo a coluna "Prevenção"; erro de processo também vira regra neste arquivo. Todo prompt de ajuste no formato Esperado/Obtido gera linha no `docs/ERROS.md`, mesmo que o prompt não peça, e toda seção "Registrar" do prompt é gravada inteira (`ERROS.md` para erro corrigido ou aceito; "Dívidas técnicas" do `PLANO.md` para o que fica para depois).
4. Rodar a etapa Refatorar do ciclo TDD e conferir o checklist de estilo.
5. Commitar e parar. Quem abre o PR é o usuário.

## Ciclo TDD e estilo de código
1. Vermelho: escrever o teste primeiro e vê-lo falhar. Commit `test(...)`. O resultado lista os testes que já passam no commit vermelho e justifica cada um; todo teste de erro inclui um caso de controle (a mesma entrada válida dá sucesso).
2. Verde: o mínimo de código para passar. Commit `feat(...)` ou `fix(...)`. Se a etapa verde alterar um teste do commit vermelho, justificar no resultado e em `docs/ERROS.md`.
3. Refatorar: com os testes verdes, deixar o código limpo sem mudar o comportamento e sem alterar os testes. Commit `refactor(...)`.

Uma tarefa sem os 3 commits no histórico não é considerada pronta. O resultado da tarefa registra o que foi refatorado.

Checklist de estilo (conferir antes de commitar):
- Retorno antecipado (guard clauses); nunca `else` depois de `return`.
- Funções pequenas, com um único propósito e nome que diz a intenção; puras sempre que possível.
- Sem números ou textos mágicos: constantes nomeadas ou `as const`.
- Mapa (`Record`) no lugar de cadeias de if/else ou switch.
- `const` por padrão, sem mutação; sem `any`; deixar o TypeScript inferir o óbvio.
- Validação declarativa (Zod) em vez de condicionais manuais.
- `async/await` só para operações que esperam (banco, rede, arquivo); nunca para substituir condicionais.
- Arquivos em kebab-case, export nomeado, uma responsabilidade por arquivo.
- Em testes: nome que descreve o comportamento; `it.each` para casos que só mudam os dados.
- Comentário explica o porquê, nunca o quê; sem código morto nem console.log esquecido.
- Sem dependência circular entre módulos, mesmo só de tipos.
- Simples primeiro: não criar camada ou abstração sem necessidade.
- Toda mensagem nova mostrada ao usuário (erro, aviso, confirmação) entra no FSD no mesmo commit; antes de commitar, conferir com grep que ela aparece no código e no FSD.

## Git
- Nunca commitar na `main`. Cada tarefa tem sua branch a partir da `main`: `feat/…`, `fix/…`, `test/…`, `docs/…`, `chore/…`, `refactor/…`.
- Commits em Conventional Commits, em português, um por unidade coesa: `feat(auth): cadastro e login com JWT`.
- Proibido: `--no-verify`, `git push --force`, reescrever histórico publicado, alterar a proteção da `main`.
- A branch `extras` nunca entra na `main` antes do envio do desafio.

## Escopo
- Fazer só o que está no brief. O que for além vira nota em `docs/fases/<tarefa>-resultado.md`, não código.
- Não alterar `docs/FSD.md`, `docs/DESIGN.md`, `docs/PRD.md` nem `docs/DECISOES_TECNICAS.md`, exceto quando o brief da tarefa ou o usuário mandar, citando a seção, com registro em `docs/ERROS.md`. Se achar falha neles, registrar em `docs/ERROS.md` e parar naquele ponto.
- Em conflito entre o FSD e o enunciado do desafio, vale o enunciado: parar e registrar.
- Não implementar nada da seção 13 do FSD ("Recursos não incluídos").
- Não adicionar dependência sem necessidade; conferir `npm info <pacote> peerDependencies` antes.

## Segurança (obrigatório; detalhes na seção 10 do FSD)
- Nunca ler, editar nem commitar arquivos `.env`. Só o `.env.example` é versionado.
- Nenhum SQL por concatenação ou interpolação; somente o Prisma Client (SQL bruto só com parâmetros).
- Todo service recebe `userId` do contexto e filtra por ele; o dono nunca vem do cliente.
- Todo dado guardado no navegador além da sessão (filtros, preferências) leva o `userId` do dono e é ignorado se outra pessoa estiver logada; testar com 2 abas da mesma conta (sair numa, outra pessoa entrar na outra).
- Senha só com hash; nunca em resposta, log ou teste. Token nunca no banco nem no log.
- Proibido `dangerouslySetInnerHTML`, `eval` e `innerHTML` no front.
- Todo botão de ação fica desativado com indicador de carregamento enquanto a ação roda.

## Checagem por tipo de arquivo
Ao criar ou alterar um arquivo, conferir a lista do tipo dele antes de commitar. Se algum item não puder ser cumprido, registrar em `docs/ERROS.md` e avisar no resultado.

**Resolver (`backend/src/modules/*/*.resolver.ts`)**
- [ ] Só valida a entrada com o schema Zod do módulo e chama o service; nenhuma regra de negócio, nenhum Prisma.
- [ ] Tipos explícitos em todo decorador (`@Field(() => String)`, `@Arg('id', () => ID)`).
- [ ] Operação protegida chama o guarda de autenticação; só `register` e `login` são públicas.
- [ ] Passa o `userId` do contexto ao service; nunca usa um dono vindo da entrada.

**Service (`backend/src/modules/*/*.service.ts`)**
- [ ] É o único lugar que usa o Prisma Client; sem SQL concatenado.
- [ ] Todo método recebe `userId` e filtra por ele em leitura, atualização e exclusão.
- [ ] Recurso inexistente ou de outra pessoa lança `NOT_FOUND`; título duplicado vira `CATEGORY_DUPLICATE`.
- [ ] Soma vazia vira `0` (`?? 0`); dinheiro sempre em centavos inteiros; datas só como texto `YYYY-MM-DD` na saída.
- [ ] Não loga senha, token nem e-mail completo.

**Contexto, middlewares e erros (`context.ts`, `app.ts`, `format-error.ts`)**
- [ ] Token ausente, inválido ou expirado resulta em usuário não autenticado, sem detalhe na resposta.
- [ ] Erro inesperado vira `INTERNAL` com mensagem genérica; os detalhes só vão para o log.
- [ ] `helmet`, `cors` e limite de corpo mantidos; nada de credenciais no CORS.

**Prisma e migrações (`backend/prisma/`)**
- [ ] Mudança de esquema gera uma nova migração; nunca editar migração já aplicada.
- [ ] Índices e constraints conforme a seção 4 do FSD.

**Teste (`backend/tests/`, `frontend/src/**/*.test.*`)**
- [ ] Banco SQLite próprio e temporário; `NODE_ENV=test` e segredo de teste fixo; nunca o banco de desenvolvimento nem o `.env`.
- [ ] Backend: caso de acesso cruzado entre dois usuários em toda operação de categoria e transação.

**Componente, página e modal do front**
- [ ] Cores, fontes, raios e ícones só do `docs/DESIGN.md`; tokens do Tailwind, sem valor solto.
- [ ] Botão de ação com `disabled` e indicador de carregamento durante a ação.
- [ ] Texto de usuário renderizado como texto; sem `dangerouslySetInnerHTML`, `eval` ou `innerHTML`.
- [ ] Estados de carregando, vazio e erro tratados; mensagens da seção 6.2 do FSD.
- [ ] Moeda e data só pelas funções de `lib/format.ts`; nunca `new Date` sobre texto `YYYY-MM-DD`.
- [ ] Mutação refaz as consultas `categories`, `transactions` e `dashboard`.

**Markdown (`docs/*.md`)**
- [ ] Ao editar tabelas, manter o mesmo número de colunas em todas as linhas e células curtas; textos longos vão em nota abaixo da tabela. Reler o trecho editado antes de commitar.

## Outros agentes
Não invocar nenhum outro agente ou CLI de IA (claude, hermes, codex, gemini, agy). Se achar que precisa de revisão ou ajuda, escrever no resultado da tarefa e parar.

## Comandos
Backend (`backend/`): `npm ci`, `npm run dev`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run db:migrate`, `npm run db:deploy`, `npm run schema:emit`.
Frontend (`frontend/`): `npm ci`, `npm run dev`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run codegen`.
Um comando por chamada, com a pasta definida no campo de diretório da ferramenta; nunca cd pasta && comando nem comandos encadeados com && (as permissões comparam o início do comando).
