# Brief F2 — Autenticação

Referência: `docs/FSD.md` seções 3.2, 5.2 a 5.4, 5.6, 6.1 a 6.3, 7.1, 10.1 e 10.3, e F2 da seção 11. Faça **uma tarefa por sessão**, na ordem, cada uma na sua branch a partir da `main` atualizada, com PR e CI verde antes da próxima. O usuário diz qual tarefa fazer.

## Regras comuns
- **Ciclo TDD obrigatório** (AGENTS.md): commit `test` (vermelho, cole a saída da falha no resultado), `feat`/`fix` (verde) e `refactor`, nessa ordem. Siga o checklist de estilo do AGENTS.md.
- Camadas (FSD 3.2): o *resolver* só valida a entrada com o schema Zod do módulo e chama o *service*; o *service* é o único a usar o Prisma e recebe o que precisa por parâmetro; tipos GraphQL ficam em `*.types.ts`. Todo decorador do TypeGraphQL declara o tipo explícito.
- **Nada que o teste execute pode ler o módulo `env`** (em `NODE_ENV=test` ele encerraria o processo sem `JWT_SECRET`). `jwt.ts` e `password.ts` são funções puras que recebem segredo e validade por parâmetro; só a montagem do app (`server.ts`/`app.ts`) lê `env`. Os testes passam um segredo de teste fixo.
- Testes de banco usam o helper `createTestDatabase()` (SQLite temporário). Nunca o `.env` nem o `dev.db`.
- Antes de instalar, conferir `npm info <pacote> dist-tags` e `peerDependencies`; só versão estável. Dependências previstas: `bcryptjs` (conferir que o `require` em CommonJS funciona), `jsonwebtoken` e `@types/jsonwebtoken`. Registrar versão e motivo em `docs/fases/F2-resultado.md`.
- Senha só como hash; nunca em resposta, log, teste ou mensagem de erro. Token nunca no banco nem no log. Logs de falha sem e-mail completo (mascarar).
- Rodar `lint`, `typecheck`, `test`, `build` e `prettier --check` antes de commitar e colar a saída no resultado.

## Tarefa 1 — `feat/auth-cadastro-login`
Fazer:
- `src/lib/password.ts`: hash e comparação com bcryptjs, custo 10; um hash falso fixo para o login de e-mail inexistente.
- `src/lib/jwt.ts`: assinar JWT HS256 com `sub` = id do usuário e validade recebida por parâmetro; verificar aceitando **só HS256**.
- Utilitário que converte um erro do Zod em `AppError` com código `VALIDATION` e `extensions.fields` (`{ field, message }`), usando as mensagens da seção 6.2.
- `src/modules/auth/`: `auth.schemas.ts` (Zod, limites da 6.1), `auth.service.ts` (`register` e `login`), `auth.types.ts` (`User`, `AuthPayload`, `RegisterInput`, `LoginInput`) e `auth.resolver.ts` (mutations `register` e `login`).
- Regras: e-mail gravado em minúsculo e sem espaços nas pontas; e-mail repetido vira `EMAIL_TAKEN` (inclusive quando a corrida é resolvida pelo `P2002` do Prisma); login com e-mail inexistente compara a senha com o hash falso (tempo semelhante) e devolve `INVALID_CREDENTIALS`, igual à senha errada (mesma mensagem); `register` já devolve `{ token, user }`; `passwordHash` nunca aparece em resposta.
- Log `auth.login_failed` (sem e-mail completo, senha ou token).
- Manter a query temporária `ping` (o esquema precisa de ao menos uma query até a Tarefa 2). Regerar `schema.graphql` com `npm run schema:emit` e versionar.
Aceite: cadastro cria usuário com hash (não a senha em texto) e e-mail em minúsculo; e-mail duplicado devolve `EMAIL_TAKEN` (também com caixa diferente); login válido devolve token verificável com `sub` correto; e-mail inexistente e senha errada devolvem `INVALID_CREDENTIALS` com a mesma mensagem; entradas inválidas devolvem `VALIDATION` com `fields` (nome curto, e-mail inválido, senha com menos de 8, senha com mais de 72 caracteres e com mais de 72 bytes); o JWT recusa algoritmo diferente de HS256 e token expirado; a resposta nunca contém `passwordHash`. CI verde, inclusive a conferência do `schema.graphql`.
Atenção: os testes dos resolvers/GraphQL usam `createAppWithGraphQL` com banco temporário e segredo de teste, sem ler `env`.
Não fazer: contexto com verificação de token, guarda, `me`, `updateProfile`, nada de categorias ou transações.

## Tarefa 2 — `feat/auth-contexto`
Fazer:
- `src/context.ts` passa a verificar o JWT: token ausente, inválido ou expirado resulta em `userId` indefinido, sem detalhe na resposta. Se a pessoa do token não existir mais no banco, tratar como não autenticada.
- Guarda único `requireAuth` (em `src/lib/` ou no módulo `auth`) que lança `UNAUTHENTICATED` com a mensagem da seção 6.2, mais a linha de log `auth.unauthenticated` (sem token).
- Query `me: User!` protegida pelo guarda.
- **Remover** a query temporária `ping` e seu resolver (marcados `TEMPORÁRIO F2`); regerar e versionar `schema.graphql`; ajustar os testes que usavam `ping`.
Aceite: `me` com token válido devolve o usuário; sem token, com token inválido, com token expirado e com token de usuário inexistente devolvem `UNAUTHENTICATED`; um token assinado com outro algoritmo (por exemplo `none`) é recusado; `ping` não existe mais no `schema.graphql`; nenhum detalhe do motivo da falha vai para a resposta. CI verde.
Atenção: o `userId` vem só do contexto, nunca da entrada do cliente.
Não fazer: `updateProfile`; categorias; transações.

## Tarefa 3 — `feat/perfil-nome`
Fazer: mutation `updateProfile(name: String!): User!` protegida pelo guarda; só o nome é alterado (e-mail e senha nunca); nome validado como na seção 6.1 (sem espaços nas pontas, 2 a 80 caracteres, mensagem "Informe seu nome completo.").
Aceite: nome atualizado e devolvido; sem sessão devolve `UNAUTHENTICATED`; nome inválido devolve `VALIDATION` com `fields`; uma pessoa não altera o nome de outra (o `userId` vem do contexto); `updatedAt` muda; e-mail e `passwordHash` permanecem iguais. CI verde.
Não fazer: alterar e-mail, senha ou excluir conta (fora do escopo, FSD seção 13).

## Fim da F2
Atualizar `docs/STATUS.md`. A F3 só começa com as 3 tarefas mescladas.
