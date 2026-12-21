# DOCUMENTO DE ESPECIFICAÇÃO FUNCIONAL (FSD) — Financy

Documento autossuficiente: o agente de código implementa o sistema lendo `docs/FSD.md`, `docs/DESIGN.md` e `AGENTS.md`. Os demais arquivos de `docs/` (PRD, decisões técnicas, PLANO, STATUS, ERROS, fases) são histórico e controle: não são necessários para entender o FSD e só são lidos quando o `AGENTS.md` mandar. Nada aqui depende de conversas anteriores. Onde o FSD e o enunciado do desafio divergirem, **vale o enunciado**. Etiquetas de origem: **[E]** exigido pelo enunciado, **[F]** vem do layout do Figma, **[N]** decisão do projeto, **[S]** sugestão adotada, não obrigatória.

---

## 1. Visão e escopo

### 1.1 O sistema
**Financy**: aplicação web de finanças pessoais. Cada pessoa cria uma conta, registra transações (entradas e saídas), organiza-as em categorias e acompanha saldo e totais do mês. Só desktop é o alvo de fidelidade visual; em telas pequenas nada pode quebrar. Idioma da interface: português do Brasil. É um desafio avaliativo: o corretor baixa o repositório público e executa localmente. **Entrega até 20/12/2026.** Só as regras obrigatórias são corrigidas.

### 1.2 Dentro do escopo
**Conta e acesso**
- Criar conta (nome, e-mail, senha) e entrar já logado no Dashboard. [E][N]
- Entrar (e-mail e senha) com "Lembrar-me". [E][F][N]
- Sair da conta (a partir do Perfil). [F]
- Perfil: nome editável, e-mail bloqueado ("O e-mail não pode ser alterado"). [F]
- "Recuperar senha": link visível, apenas mostra o aviso "Em breve". [F][N]
- Página `/` mostra Entrar (sem sessão) ou Dashboard (com sessão). [E]

**Categorias** [E]: criar, editar, listar, excluir; título (único por pessoa), descrição opcional, ícone (16) e cor (7) [F]; sugestões prontas no modal de criação [N] (cortadas por prazo, ver 11.4); excluir categoria com transações é permitido, as transações ficam sem categoria [N].

**Transações** [E]: criar, editar, listar, excluir; tipo, descrição, data, valor, categoria; filtros de busca, tipo, categoria (inclui "Sem categoria") e período [F][N]; paginação de 10 por página [F]; confirmação antes de excluir [N].

**Dashboard** [F]: saldo total, receitas e despesas do mês, 5 transações recentes, resumo por categoria com saldo (entradas − saídas) com sinal [N].

### 1.3 Fora do escopo (não implementar)
Ver seção 13.

### 1.4 Regra de qualidade transversal [N]
Toda ação assíncrona desativa o botão que a disparou assim que é clicado e só o reativa quando termina (sucesso ou erro), com indicador de carregamento. Vale para entrar, cadastrar, salvar, excluir, confirmar, sair e aplicar filtros. Um botão que apenas abre uma janela de confirmação (como a lixeira) fica desativado enquanto a janela está aberta e é reativado ao cancelar ou ao concluir.

---

## 2. Stack e ambiente

### 2.1 Tecnologias
| Camada | Escolha |
|---|---|
| Linguagem | TypeScript (back e front) [E] |
| Backend | Node.js LTS, Express 5, Apollo Server 5, TypeGraphQL (esquema por código), `graphql` fixado na v16 [E: GraphQL] |
| Dados | Prisma ORM + SQLite [E] |
| Validação | Zod (entrada, variáveis de ambiente, formulários) |
| Segurança | bcryptjs (custo 10), jsonwebtoken (HS256), helmet, cors |
| Testes | Vitest (back e front); no back com `unplugin-swc` (decoradores) |
| Frontend | React 19 + Vite, sem framework [E]; React Router; Apollo Client [E: GraphQL] |
| UI | Tailwind CSS v4 (`@tailwindcss/vite`, tokens em `@theme`), shadcn/ui (Radix), lucide-react, fonte Inter |
| Formulários | React Hook Form + Zod; estado de sessão com Zustand |
| Tipos do front | Tipos escritos à mão em `src/graphql/types.ts` (FSD 11.4), espelhando `backend/schema.graphql` (gerado por `schema:emit` e versionado) |
| Qualidade | ESLint, Prettier, TypeScript estrito |
| CI | GitHub Actions |

React Query não é usado (o Apollo Client já faz cache).

### 2.2 Versões e gerenciador
Fixar a versão LTS do Node em `.nvmrc` e em `engines` de cada `package.json`. Gerenciador único: **npm**, com `package-lock.json` versionado. Versões das bibliotecas travadas pelo lockfile. **Fixar na F0/F1/F5:** `graphql@16` (o Apollo Server 5 e o TypeGraphQL exigem a v16; a v17 quebra a instalação), `class-validator` e `graphql-scalars` (peers do TypeGraphQL, que ainda é pré-lançamento 2.0.0-rc), uma versão **estável** do Prisma (não usar pré-lançamento), `rxjs` (peer do Apollo Client), Tailwind v4. Antes de travar o lockfile, conferir `npm info <pacote> peerDependencies` e rodar `npm ci` limpo.

**Módulos:** o backend usa **CommonJS** (sem `"type": "module"`; `module: commonjs` no `tsconfig`), para não exigir extensão `.js` nos imports e reduzir atrito com decoradores e Prisma. O frontend usa ESM (padrão do Vite).

### 2.3 Variáveis de ambiente [E]
Carregadas com **dotenv**; `.env` fora do git; `.env.example` versionado, com todas as chaves e sem valores secretos.

`backend/.env.example`
```
# Obrigatórias
JWT_SECRET=dev-segredo-de-exemplo-troque-em-producao   # em production: mínimo 32 caracteres e diferente deste exemplo; gere com: openssl rand -base64 48
DATABASE_URL="file:./dev.db"
# Opcionais (têm padrão)
PORT=4000
CORS_ORIGIN=           # vazio = qualquer origem; ou lista separada por vírgula
JWT_EXPIRES_IN=7d
NODE_ENV=development   # development | test | production (se omitido, vale production)
```
`frontend/.env.example`
```
VITE_BACKEND_URL=http://localhost:4000/graphql
```
O backend valida tudo na inicialização com Zod (`safeParse`); se algo faltar ou for inválido, imprime o erro sem expor valores e encerra com código 1. O módulo `env` é o primeiro a ser importado.

`NODE_ENV` é um enum Zod `development | test | production` com **padrão `production`** (falha fechada). O tamanho mínimo do `JWT_SECRET` depende dele:
| `NODE_ENV` | `JWT_SECRET` | Se estiver abaixo de 32 caracteres |
|---|---|---|
| `development` | obrigatório (não vazio) | apenas avisa no log |
| `test` | obrigatório (não vazio) | silencioso; os testes definem o próprio segredo e nunca leem o `.env` |
| `production` | 32 ou mais caracteres e diferente do valor de exemplo do `.env.example` | o app não sobe (`exit 1`) |

Implementação: `NODE_ENV` com `z.enum([...]).default('production')` e um `superRefine` consultando um mapa `{ development: 1, test: 1, production: 32 }`.

### 2.4 Scripts (cada projeto)
Backend: `dev` (`cross-env NODE_ENV=development`), `build`, `start`, `test` (`cross-env NODE_ENV=test`), `lint`, `typecheck`, `db:migrate` (desenvolvimento), `db:deploy` (aplica migrações existentes), `db:generate`, `schema:emit` (grava `backend/schema.graphql`). Frontend: `dev`, `build`, `preview`, `test`, `lint`, `typecheck` (tipos do front escritos à mão em `src/graphql/types.ts`, FSD 11.4). `cross-env` é dependência de desenvolvimento do backend (funciona também no Windows).

### 2.5 Ambientes
Desenvolvimento local (back na porta 4000, front na 5173). Não há ambiente de homologação nem produção; deploy não faz parte do desafio. O README ensina a executar do zero em menos de 10 comandos.

---

## 3. Arquitetura e estrutura de pastas

### 3.1 Repositório (público)
```
financy/
├─ backend/        projeto Node independente (package.json próprio)
├─ frontend/       projeto React independente (package.json próprio)
├─ docs/           FSD.md, DESIGN.md, PRD.md, DECISOES_TECNICAS.md, PLANO.md, STATUS.md, ERROS.md, fases/
├─ .github/workflows/ci.yml
├─ AGENTS.md
├─ README.md
└─ .gitignore      ignora .env, node_modules, *.db, dist, coverage
```
Dois projetos independentes (sem workspaces), como o enunciado exige. Os arquivos em `docs/` não contêm segredos nem caminhos locais.

### 3.2 Backend
```
backend/
├─ prisma/ schema.prisma, migrations/
├─ src/
│  ├─ env.ts                  validação das variáveis (primeiro import)
│  ├─ server.ts               sobe o servidor
│  ├─ app.ts                  Express: helmet, cors, limite de corpo, rota /graphql, /health
│  ├─ context.ts              lê Bearer, verifica JWT, expõe userId
│  ├─ lib/                    prisma.ts, jwt.ts, password.ts, errors.ts, logger.ts, dates.ts
│  ├─ graphql/                schema.ts (buildSchema), format-error.ts, validation-rules.ts
│  └─ modules/
│     ├─ auth/                auth.resolver.ts, auth.service.ts, auth.schemas.ts, auth.types.ts
│     ├─ category/            idem
│     ├─ transaction/         idem
│     └─ dashboard/           idem
└─ tests/                     unit/ e integration/
```
**Camadas:** o *resolver* só recebe a chamada, valida a entrada com os schemas Zod e delega; o *service* aplica as regras de negócio e é o **único** a falar com o Prisma; todo método de service recebe `userId` explicitamente. Tipos GraphQL ficam em `*.types.ts`. Nenhuma regra de negócio em resolver; nenhum acesso ao Prisma fora de service.

**TypeGraphQL:** `import 'reflect-metadata'` é a primeira linha de `server.ts`; `experimentalDecorators` ligado no `tsconfig`; **todo decorador declara o tipo explicitamente** (`@Field(() => String)`, `@Arg('id', () => ID)`), sem depender de `emitDecoratorMetadata` (o `tsx` e o esbuild não o emitem). O Vitest do backend usa `unplugin-swc` como garantia.

### 3.3 Frontend
```
frontend/src/
├─ main.tsx, app.tsx, routes.tsx, index.css
├─ assets/          Logo.svg
├─ lib/             apollo.ts, env.ts, format.ts, constants.ts, utils.ts (cn), text-validation.ts (compartilhado) e <domínio>-validation.ts (regras de formulário)
├─ graphql/         types.ts (tipos à mão) e um arquivo por operação (F6+)
├─ store/           auth.ts (Zustand)
├─ components/      ui/ (shadcn), header.tsx, nav-link.tsx, account-menu.tsx e componentes usados por 2+ páginas
└─ pages/
   ├─ _layouts/     app.tsx (cabeçalho + Outlet, privado), auth.tsx (card central + Outlet, só visitante)
   ├─ auth/         sign-in.tsx, sign-up.tsx
   ├─ app/          dashboard/, transactions/, categories/, profile/ (cada pasta com a página e os componentes e modais só dela)
   └─ error.tsx     error boundary da rota ("Algo deu errado. Recarregue a página.")
```
Páginas só compõem componentes e chamam o Apollo; regras de formatação ficam em `lib/format.ts` e regras de formulário em `lib/<domínio>-validation.ts` (um arquivo por domínio; `lib/text-validation.ts` guarda apenas os montadores compartilhados). Nomes em camelCase/PascalCase consistentes (ex.: `CategoryTag`, `TransactionTypeBadge`, `StatCard`).

### 3.4 Fluxo de uma requisição
Navegador → Apollo Client (`Authorization: Bearer`) → `POST /graphql` → helmet/cors/limite de corpo → `context` (JWT → `userId`) → resolver → Zod → service (filtra por `userId`) → Prisma → resposta. Erros passam por `format-error` (mascara 5xx).

---

## 4. Modelo de dados e migrações

### 4.1 Esquema (Prisma)
```prisma
model User {
  id           String        @id @default(cuid())
  name         String
  email        String        @unique          // sempre minúsculo
  passwordHash String
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
  categories   Category[]
  transactions Transaction[]
}

model Category {
  id           String        @id @default(cuid())
  title        String
  titleKey     String                          // title normalizado (NFC), em minúsculo e sem acentos
  description  String?
  icon         String                          // um dos 16 ícones permitidos
  color        String                          // uma das 7 cores permitidas
  userId       String
  user         User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  transactions Transaction[]
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
  @@unique([userId, titleKey])
  @@index([userId])
}

model Transaction {
  id          String    @id @default(cuid())
  description String
  amountCents Int                               // sempre positivo
  type        String                            // "INCOME" ou "EXPENSE"
  date        DateTime                          // dia civil guardado às 12:00 UTC
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  categoryId  String?                           // nulo = sem categoria
  category    Category? @relation(fields: [categoryId], references: [id], onDelete: SetNull)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  @@index([userId, date])
  @@index([userId, categoryId])
}
```
Valores de `type`, `icon` e `color` são validados pelo Zod e por enums do GraphQL (o SQLite guarda texto).

### 4.2 Regras de integridade e dados
- **Dinheiro em centavos, inteiro.** `amountCents` entre 1 e 2.000.000.000 (limite do inteiro de 32 bits do GraphQL). **Somas** (saldo, totais do mês, saldo por categoria) podem ultrapassar esse limite: nos tipos de resposta usam o escalar `Float` (valores inteiros exatos).
- **Datas.** A entrada é um texto `YYYY-MM-DD`, convertido para `YYYY-MM-DDT12:00:00Z`, para o dia não mudar por fuso. A API devolve o dia como texto `YYYY-MM-DD` e o front apenas reordena esse texto para `dd/mm/aa`, sem criar `Date`. Filtro de mês: intervalo `[primeiro dia 00:00Z, primeiro dia do mês seguinte 00:00Z)`.
- **"Mês corrente" do Dashboard** é enviado pelo cliente (`month`, `year` do relógio do navegador), para não depender do fuso do servidor.
- **E-mail** gravado em minúsculo e comparado em minúsculo.
- **Título da categoria**: unicidade por `(userId, titleKey)`, onde `titleKey` é o título normalizado (NFC) em minúsculo e sem acentos (único sem diferenciar maiúsculas nem acentos); conflito (código P2002) vira erro `CATEGORY_DUPLICATE`.
- **Excluir categoria**: `onDelete: SetNull` deixa as transações com `categoryId` nulo. Excluir usuário não existe na V1.
- Exclusões são definitivas (sem soft delete). `createdAt`/`updatedAt` são a auditoria básica.

### 4.3 Migrações
Usar **Prisma Migrate**. A migração inicial cria as três tabelas, os índices e as constraints. A pasta `prisma/migrations/` é versionada. Desenvolvimento: `db:migrate`; execução limpa (corretor): `db:deploy` (aplica só as pendentes; o Prisma controla execução duplicada). Nunca editar migrações já aplicadas; mudança = nova migração. O arquivo `.db` não é versionado.

### 4.4 Consultas e desempenho
Índices acima cobrem: lista por usuário e data, filtro por categoria e contagens. A busca por descrição usa `contains` **simples, sem a opção `mode`** (ela não existe para SQLite). No SQLite o `LIKE` ignora maiúsculas e minúsculas só em letras ASCII: buscar "almoco" não encontra "Almoço". Limitação aceita e documentada no README; sem índice, aceitável nesta escala. Selecionar só os campos necessários. Na lista, a consulta dos itens e a da contagem total rodam juntas com o mesmo filtro.

---

## 5. Contrato da API (GraphQL)

Endpoint único `POST /graphql` (variável `VITE_BACKEND_URL` aponta para ele). Autenticação por cabeçalho `Authorization: Bearer <token>`. Introspecção e página do Apollo ativas só fora de produção (`NODE_ENV`). O esquema é escrito por código (TypeGraphQL); tipos do front escritos à mão em `src/graphql/types.ts` (FSD 11.4).

### 5.1 Enumerações
- `TransactionType`: `INCOME`, `EXPENSE`.
- `CategoryIcon` (16): `briefcase-business`, `car-front`, `heart-pulse`, `piggy-bank`, `shopping-cart`, `ticket`, `tool-case`, `utensils`, `baggage-claim`, `book-open`, `dumbbell`, `gift`, `house`, `mailbox`, `paw-print`, `receipt-text`. (No GraphQL, nomes em MAIÚSCULAS com `_`: `BRIEFCASE_BUSINESS`...; o front converte para o nome do ícone lucide.)
- `CategoryColor` (7): `BLUE`, `PURPLE`, `PINK`, `RED`, `ORANGE`, `YELLOW`, `GREEN`.

### 5.2 Tipos de saída
```graphql
type User { id: ID!, name: String!, email: String!, createdAt: String! }
type AuthPayload { token: String!, user: User! }

type Category {
  id: ID!, title: String!, description: String, icon: CategoryIcon!, color: CategoryColor!
  transactionCount: Int!       # quantas transações têm esta categoria
  balanceCents: Float!         # entradas menos saídas desta categoria (pode ser negativo)
}
type CategoriesOverview {
  categories: [Category!]!     # ordenadas por título
  totalCategories: Int!
  totalTransactions: Int!      # todas as transações da pessoa, inclusive sem categoria
  mostUsed: Category           # maior transactionCount; empate: ordem alfabética; nulo se nenhuma tem transação
}
type Transaction {
  id: ID!, description: String!, amountCents: Int!, type: TransactionType!
  date: String!                # "YYYY-MM-DD"
  category: Category           # nulo = "Sem categoria"
}
type TransactionPage { items: [Transaction!]!, total: Int!, page: Int!, pageSize: Int!, totalPages: Int! }
type DashboardSummary {
  balanceCents: Float!         # soma de todas as entradas menos todas as saídas, todas as datas
  monthIncomeCents: Float!     # só o mês informado
  monthExpenseCents: Float!
  recent: [Transaction!]!      # 5 mais recentes
  categories: [Category!]!     # até 5, por transactionCount decrescente (empate: título)
}
```

### 5.3 Entradas
```graphql
input RegisterInput { name: String!, email: String!, password: String! }
input LoginInput { email: String!, password: String! }
input CategoryInput { title: String!, description: String, icon: CategoryIcon!, color: CategoryColor! }
input TransactionInput { description: String!, amountCents: Int!, type: TransactionType!, date: String!, categoryId: ID! }
input TransactionFilter {
  search: String, type: TransactionType, categoryId: ID
  uncategorized: Boolean       # true = só sem categoria (não combinar com categoryId)
  month: Int, year: Int        # juntos; ausentes = todos os períodos
}
```

**Regras do filtro:** `month` e `year` vêm juntos ou ambos ausentes (senão `VALIDATION`); `month` de 1 a 12 e `year` de 2000 a 2100; `uncategorized: true` junto com `categoryId` é `VALIDATION`; `categoryId` inexistente ou de outra pessoa devolve lista vazia (sem revelar nada); `search` vazio equivale a ausente.
**Regra do `CategoryInput`:** a atualização substitui todos os campos; `description` ausente ou `""` vira `null`; o título é gravado sem espaços nas pontas.

### 5.4 Operações
```graphql
type Query {
  me: User!
  categories: CategoriesOverview!
  transactions(filter: TransactionFilter, page: Int = 1): TransactionPage!   # tamanho de página fixo = 10
  dashboard(month: Int!, year: Int!): DashboardSummary!
}
type Mutation {
  register(input: RegisterInput!): AuthPayload!
  login(input: LoginInput!): AuthPayload!
  updateProfile(name: String!): User!
  createCategory(input: CategoryInput!): Category!
  updateCategory(id: ID!, input: CategoryInput!): Category!
  deleteCategory(id: ID!): Boolean!
  createTransaction(input: TransactionInput!): Transaction!
  updateTransaction(id: ID!, input: TransactionInput!): Transaction!
  deleteTransaction(id: ID!): Boolean!
}
```
Todas exigem sessão, **exceto** `register` e `login`.

### 5.5 Regras da lista de transações
- Ordenação **fixa**: `date` decrescente, depois `createdAt` decrescente. O cliente não escolhe campo nem direção.
- `pageSize` é sempre 10; não existe argumento para mudá-lo. `page` ≥ 1; página além da última devolve `items` vazio com o `total` correto.
- `search`: "contém" aplicado à descrição (máx. 100 caracteres); ignora maiúsculas/minúsculas apenas em letras ASCII (limitação do SQLite).
- A contagem `total` usa exatamente o mesmo filtro da listagem.
- Lista vazia devolve array vazio, nunca erro. `totalPages` = `ceil(total / 10)`, e é `0` quando `total` é `0`.

### 5.6 Erros
Erros GraphQL com `extensions.code`:
| code | Quando | Extra |
|---|---|---|
| `UNAUTHENTICATED` | sem token, token inválido ou expirado | |
| `VALIDATION` | entrada inválida, inclusive erros do próprio GraphQL (`BAD_USER_INPUT`, `GRAPHQL_VALIDATION_FAILED`, enum inválido, campo obrigatório ausente, limite de profundidade), todos mapeados para este código | `extensions.fields`: lista `{ field, message }` (consultas inválidas trazem só a mensagem "Consulta inválida.") |
| `EMAIL_TAKEN` | cadastro com e-mail já usado | |
| `INVALID_CREDENTIALS` | e-mail inexistente **ou** senha errada (mesma mensagem) | |
| `NOT_FOUND` | recurso inexistente **ou de outra pessoa** | |
| `CATEGORY_DUPLICATE` | título já usado pela pessoa | |
| `INTERNAL` | qualquer erro inesperado; mensagem genérica, sem detalhes | |

### 5.7 Esquema exportado
`npm run schema:emit` (backend) grava `backend/schema.graphql` com o esquema atual; o arquivo é versionado e o CI verifica que está atualizado. Tipos do front escritos à mão em `src/graphql/types.ts` (FSD 11.4), espelhando esse arquivo.

---

## 6. Regras de negócio e validações

### 6.1 Limites (validados no servidor com Zod; o front repete as mesmas regras nos formulários)
| Campo | Regra |
|---|---|
| Nome | texto sem espaços nas pontas, 2 a 80 caracteres |
| E-mail | formato válido, até 254 caracteres, gravado em minúsculo |
| Senha | 8 a 72 caracteres (e no máximo 72 bytes); nunca recortada nem alterada |
| Título da categoria | 1 a 40 caracteres após normalização (NFC, trim, espaços colapsados); único sem diferenciar maiúsculas nem acentos; ver regra de texto abaixo |
| Descrição da categoria | opcional, até 120 caracteres após normalização (vazia vira `null`); ver regra de texto abaixo |
| Ícone e cor | só valores das listas fixas |
| Descrição da transação | 1 a 100 caracteres, com a regra de texto da descrição (passos 1 a 6 abaixo) |
| Valor | inteiro em centavos, 1 a 2.000.000.000 |
| Data | `YYYY-MM-DD` real, entre 2000-01-01 e 2100-12-31; **datas futuras permitidas** [S] |
| Tipo | `INCOME` ou `EXPENSE` |
| Categoria da transação | obrigatória em criar/editar e deve pertencer à pessoa |
| Busca | até 100 caracteres |

Regra de texto (título e descrição da categoria), aplicada nesta ordem:
1. Normalizar silenciosamente: `normalize('NFC')`, remover espaços nas pontas e colapsar espaços repetidos em um só.
2. Vazio: erro "Campo obrigatório." no título; na descrição vira `null`.
3. Borda: começa com letra (`\p{L}`) ou número (`\p{N}`); termina com letra ou número (na descrição também pode terminar com `)`).
4. Caracteres permitidos: título aceita letras, números, espaço, `.` e `-`; descrição aceita esses e `,`, `(`, `)`, `/`.
5. Sequência de sinais: recusa sinal repetido (`..`, `--`, `,,`, `//`, `((`, `))`), espaço antes de `.`, `,` ou `)`, espaço depois de `(` e `.`/`,` seguidos de outro sinal.
6. Tamanho (após normalização): título 1 a 40; descrição até 120.

### 6.2 Mensagens (pt-BR)
| Situação | Mensagem |
|---|---|
| Campo vazio | "Campo obrigatório." |
| E-mail inválido | "Informe um e-mail válido." |
| Senha curta | "A senha deve ter no mínimo 8 caracteres." |
| Senha longa (mais de 72 caracteres ou 72 bytes) | "A senha é longa demais." |
| Nome curto | "Informe seu nome completo." |
| Nome longo | "O nome deve ter no máximo 80 caracteres." |
| `EMAIL_TAKEN` | "Este e-mail já está cadastrado." |
| `INVALID_CREDENTIALS` | "E-mail ou senha inválidos." |
| `CATEGORY_DUPLICATE` | "Você já tem uma categoria com esse título." |
| `NOT_FOUND` | "Registro não encontrado." |
| `UNAUTHENTICATED` | "Sua sessão expirou. Entre novamente." |
| `INTERNAL` / rede | "Não foi possível completar a ação. Tente novamente." |
| Falha ao carregar dados de tela | "Não foi possível carregar os dados." |
| Valor inválido | "Informe um valor maior que zero." |
| Valor acima do teto | "O valor deve ser no máximo R$ 20.000.000,00." |
| Data inválida ou fora da faixa | "Informe uma data válida." |
| Descrição da transação longa | "A descrição deve ter no máximo 100 caracteres." |
| Busca longa | "A busca deve ter no máximo 100 caracteres." |
| Página inválida | "A página deve ser maior ou igual a 1." |
| Mês inválido | "Informe um mês válido." |
| Ano inválido | "Informe um ano válido." |
| Período incompleto | "Informe mês e ano juntos." |
| Filtro `uncategorized` + `categoryId` | "Não combine "Sem categoria" com uma categoria específica." |
| Sem categorias ao criar transação | "Crie uma categoria primeiro." (com link) |
| Categoria não escolhida na transação | "Escolha uma categoria." |
| Lista de transações vazia (sem filtros) | "Nenhuma transação encontrada." |
| Lista de transações vazia (com filtros) | "Nada encontrado para esses filtros." |
| Dashboard sem transações recentes | "Nenhuma transação ainda." |
| Dashboard sem categorias cadastradas | "Nenhuma categoria ainda." |
| Dashboard com categorias sem transações | "Nenhuma categoria com transações ainda." |
| Sucesso | "Transação salva.", "Transação excluída.", "Categoria salva.", "Perfil atualizado." |
| Sem alteração no perfil | Botão desativado, sem mensagem. |
| Título: borda | "O título deve começar e terminar com letra ou número." |
| Título: caractere | "Use apenas letras, números, espaços, pontos e hífens." |
| Título: longo | "O título deve ter no máximo 40 caracteres." |
| Descrição: borda | "A descrição deve começar com letra ou número e terminar com letra, número ou parêntese." |
| Descrição: caractere | "Use apenas letras, números, espaços e os sinais . , - ( ) /" |
| Descrição: longa | "A descrição deve ter no máximo 120 caracteres." |
| Sequência de sinais (ambos) | "Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula." |

### 6.3 Regras por entidade
**Usuário:** e-mail único; só o nome pode ser alterado; a senha nunca é devolvida.
**Categoria:** título único por pessoa; ao excluir, as transações dela ficam sem categoria (não são apagadas) e o saldo não muda; editar uma categoria não altera suas transações.
**Transação:** valor sempre positivo, o tipo define o sinal; editar uma transação sem categoria exige escolher uma categoria; excluir é definitivo.

### 6.4 Cálculos
- `balanceCents` = Σ entradas − Σ saídas, todas as datas, incluindo transações sem categoria.
- `monthIncomeCents` e `monthExpenseCents`: só transações cujo `date` está no mês/ano informado.
- `Category.balanceCents` = Σ entradas − Σ saídas das transações daquela categoria (um reembolso, sendo entrada, abate os gastos). `transactionCount` = quantidade de transações da categoria.
- `mostUsed` e o resumo do Dashboard não consideram transações sem categoria.
- `totalTransactions` conta todas as transações da pessoa.

---

## 7. Autenticação, sessão e controle de acesso

### 7.1 Backend
- **Cadastro:** valida, rejeita e-mail existente, grava `passwordHash` (bcryptjs, custo 10), devolve `{ token, user }` (a pessoa já entra logada).
- **Login:** busca por e-mail minúsculo; se a pessoa não existir, compara a senha contra um hash falso fixo (para o tempo de resposta não revelar se o e-mail existe) e devolve `INVALID_CREDENTIALS`; mesma resposta para senha errada.
- **Token:** JWT HS256 assinado com `JWT_SECRET`; `sub` = id do usuário; expira em `JWT_EXPIRES_IN` (padrão 7 dias). Na verificação, aceitar só HS256. Sem refresh token. O token nunca é gravado no banco.
- **Contexto:** lê `Authorization: Bearer`; token ausente/ inválido/ expirado → `userId` indefinido. Operações protegidas chamam um guarda único que lança `UNAUTHENTICATED`. Se a pessoa do token não existir mais, tratar como não autenticada.
- **Isolamento:** todo service recebe `userId` do contexto e filtra por ele em toda leitura, atualização e exclusão. O dono nunca vem do cliente. Recurso de outra pessoa responde `NOT_FOUND`.
- Falhas de login e `UNAUTHENTICATED` geram uma linha de log (sem e-mail completo, senha ou token).

### 7.2 Frontend
- **Sessão em Zustand** (`token`, `user`). Persistência: com "Lembrar-me" marcado grava em `localStorage`; desmarcado, em `sessionStorage`. Ao iniciar, lê primeiro `localStorage`, depois `sessionStorage`; se houver token, chama `me` para validar. **Enquanto `me` não responde** (`isCheckingAuth`), as rotas não redirecionam: mostra-se uma tela de carregamento (skeleton), para um F5 em `/transacoes` não mandar a pessoa para `/`. Se o servidor estiver fora do ar, houver erro de rede ou passarem mais de **10 s** sem resposta (`SESSION_CHECK_TIMEOUT_MS`, requisição cancelada com `AbortController`), mostra o toast de `INTERNAL` (6.2), **mantém** a sessão salva e libera o app (`isCheckingAuth = false`); somente `UNAUTHENTICATED` limpa a sessão.
- **Apollo:** link de autenticação injeta o `Bearer`; link de erro: ao receber `UNAUTHENTICATED`, limpa a sessão e o cache do Apollo e leva à entrada com o aviso "Sua sessão expirou. Entre novamente.". O tratamento roda **uma única vez** (flag de logout em andamento) e o toast usa id fixo, para várias consultas falhando juntas não gerarem avisos repetidos.
- **Rotas:** `/` mostra `LoginPage` sem sessão e `DashboardPage` com sessão; `/cadastro` abre para visitantes (com sessão, redireciona para `/`); `/transacoes`, `/categorias`, `/perfil` são privadas e redirecionam visitantes para `/`; qualquer outra rota exibe a página 404 ("Página não encontrada") com botão para `/` ("Voltar ao Dashboard" com sessão; "Ir para o login" sem sessão). Este bloqueio é conveniência: a proteção real está no servidor.
- **Sair:** limpa `token`/`user` nos dois storages, chama `client.clearStore()` (**não** `resetStore`, que refaria as consultas sem token e geraria um falso "sessão expirada") e vai para `/`.
- "Recuperar senha": mostra o aviso "Em breve." (toast), sem chamada ao servidor.

### 7.3 Matriz de acesso
| Operação | Visitante | Usuário |
|---|---|---|
| `register`, `login` | sim | sim (inofensivo) |
| `me`, `updateProfile` | não | sim (próprios dados) |
| Categorias e transações (todas) | não | sim, só as próprias |
| Dados de outra pessoa | não | não (`NOT_FOUND`) |

---

## 8. Telas e componentes

Aparência (cores, tipografia, componentes, estados visuais) está em `docs/DESIGN.md`; aqui ficam conteúdo, comportamento e textos. Layout de referência: Figma (6 páginas e 2 modais), idioma pt-BR.

### 8.0 Convenções comuns
- **Botões de ação:** desativados assim que clicados, com spinner, até a ação terminar (seção 1.4).
- **Carregando:** skeleton (cinza) nos cartões, tabela e grade; nunca tela em branco.
- **Vazio:** ícone + texto central cinza + botão para criar.
- **Erro:** erro de campo logo abaixo do campo (estado Error); erro geral e sucesso em toast; quando a consulta principal falha sem dados em tela (Dashboard, Transações e Categorias), exibir estado de erro com a mensagem "Não foi possível carregar os dados." e botão "Tentar novamente" (além do toast de `INTERNAL`).
- **Foco visível** em todo elemento interativo; formulários enviam com Enter.
- **Formatação:** moeda `R$ 1.234,56` formatada com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` sobre o **valor absoluto** de `centavos / 100`; o sinal ASCII é prefixado à mão com espaço (`- R$ 89,50`, `+ R$ 340,25`, saldo negativo `- R$ 1.234,56`); data `dd/mm/aa` obtida **reordenando o texto `YYYY-MM-DD`** (nunca por `new Date`); valores com `font-variant-numeric: tabular-nums`.
- **Atualização depois de mutações:** toda mutação de categoria ou transação usa `refetchQueries: 'active'` (refaz só as consultas montadas na tela atual, sem aviso de consulta inexistente) e invalida no cache do Apollo os campos afetados das outras telas (`cache.evict` + `cache.gc()` no `update`: transação descarta `transactions`, `categories` e `dashboard`; categoria descarta `transactions` e `dashboard`), para que as outras telas busquem os dados atualizados ao abrir.
- **Transação sem categoria:** ao lado da descrição usa o ícone `tag` em cinza e a tag "Sem categoria".
- **Responsivo (mobile-first):** estilos base = tela pequena; `md` (≥768 px) e `lg` (≥1024 px) ampliam. A partir de `lg` o resultado segue o Figma. Abaixo disso: cartões empilhados, tabela dentro de um contêiner com rolagem horizontal, cabeçalho compacto, modais com margem lateral e altura máxima com rolagem. Sem design dedicado para celular.

### 8.1 Cabeçalho (páginas internas)
Logo (leva a `/`), links "Dashboard", "Transações", "Categorias" (ativo em verde e peso 600) e avatar com as iniciais que leva a `/perfil`. Regra das iniciais: com duas ou mais palavras, primeira letra da primeira e da última; com uma só palavra, as duas primeiras letras dela (ex.: "Ana" → "AN"). Em telas pequenas os links vão para um menu compacto.

### 8.2 Entrar (`/` sem sessão)
Card central: título "Fazer login", subtítulo "Entre na sua conta para continuar". Campos: **E-mail** (ícone mail, placeholder `mail@exemplo.com`); **Senha** (ícone lock, botão de mostrar/ocultar, placeholder "Digite sua senha"); caixa "Lembrar-me"; link "Recuperar senha" (toast "Em breve."); botão **Entrar**; divisor "ou"; texto "Ainda não tem uma conta?"; botão secundário **Criar conta** (`/cadastro`). Erro de credenciais: aviso no topo do formulário com a mensagem de `INVALID_CREDENTIALS`. Sucesso: guarda a sessão e mostra o Dashboard em `/`.

### 8.3 Cadastro (`/cadastro`)
Título "Criar conta", subtítulo "Comece a controlar suas finanças ainda hoje". Campos: **Nome completo** (user-round), **E-mail** (mail), **Senha** (lock, mostrar/ocultar, dica "A senha deve ter no mínimo 8 caracteres"). Botão **Cadastrar**; "ou"; "Já tem uma conta?"; botão secundário **Fazer login** (`/`). `EMAIL_TAKEN` aparece no campo e-mail. Sucesso: sessão iniciada (sem "Lembrar-me", logo `sessionStorage`) e vai ao Dashboard.

### 8.4 Dashboard (`/` com sessão)
- Três cartões: **Saldo total** (wallet), **Receitas do mês** (circle-arrow-up), **Despesas do mês** (circle-arrow-down). O mês é o do relógio do navegador.
- **Transações recentes**: 5 itens com ícone da categoria, descrição, data `dd/mm/aa`, tag da categoria (ou "Sem categoria"), valor com sinal em `gray-800` e ícone de tipo colorido. Link "Ver todas >" (`/transacoes`) e rodapé "+ Nova transação" (abre o modal).
- **Categorias**: título com link "Gerenciar >" (`/categorias`); linhas com tag, "N itens" e **saldo** (`+ R$`, `- R$` ou `R$ 0,00` em `gray-800`).
- Vazios: "Nenhuma transação ainda." (com botão "+ Nova transação"); em Categorias, "Nenhuma categoria ainda." (com link **Criar categoria** para `/categorias`) quando não há nenhuma categoria cadastrada, ou "Nenhuma categoria com transações ainda." (sem link) quando existem categorias mas nenhuma tem transação. Após criar/editar/excluir transação ou categoria, os dados são recarregados.

### 8.5 Transações (`/transacoes`)
- Cabeçalho: título "Transações", subtítulo "Gerencie todas as suas transações financeiras", botão **+ Nova transação**.
- **Filtros:** *Buscar* (ícone search, placeholder "Buscar por descrição", aplica após 400 ms sem digitar); *Tipo* (Todos, Entrada, Saída); *Categoria* (Todas, Sem categoria, cada categoria); *Período* (dois selects, mês e ano; abre no **mês atual**; o ano lista do ano atual menos 10 até o ano atual mais 1, e a opção "Todos os períodos" no select de mês limpa os dois; transações fora dessa faixa aparecem em "Todos os períodos"); botão **Limpar filtros** (volta tudo para "Todos", inclusive o período). Mudar qualquer filtro volta à página 1. Filtros e página guardados no `sessionStorage` da aba (`financy.transactionFilters`), vinculados ao usuário (ignorados se outra pessoa entrar na mesma aba) e apagados com a sessão; a URL não leva parâmetros (decisão do usuário em 16/12).
- **Tabela:** Descrição (ícone da categoria, ou `tag` cinza se não tiver, + texto), Data, Categoria (tag ou "Sem categoria" cinza), Tipo (Entrada verde / Saída vermelha com ícone), Valor (`+ R$` / `- R$` em `gray-800`), Ações (lixeira vermelha e editar).
- **Rodapé:** "a a b | N resultados" (ex.: "1 a 10 | 27 resultados"; singular: "1 a 1 | 1 resultado") e paginação `‹ 1 2 3 ›` com a página ativa em verde; botões desativados nos extremos; com muitas páginas, mostrar janela com reticências. Com `total = 0` o rodapé e a paginação não aparecem (vale o estado vazio).
- **Excluir:** abre confirmação "Excluir transação?" — "Esta ação não pode ser desfeita." — botões **Cancelar** e **Excluir**. Se a página ficar vazia, voltar à anterior. Toast "Transação excluída."
- Vazios: sem nenhuma transação, "Nenhuma transação encontrada." + botão; com filtros ativos e sem resultado, "Nada encontrado para esses filtros." + **Limpar filtros**.

### 8.6 Categorias (`/categorias`)
- Título "Categorias", subtítulo "Organize suas transações por categorias", botão **+ Nova categoria**.
- Três cartões (ícone à esquerda, valor grande em cima e rótulo em maiúsculas embaixo): **Total de categorias** (ícone `tag`), **Total de transações** (`arrow-up-down`), **Categoria mais utilizada** (ícone e cor da própria categoria; se nenhuma tiver transação, ícone `tag` cinza e "—").
- Grade de cartões (4 colunas no desktop): ícone da categoria em quadrado arredondado (fundo `light`, ícone `base`), título, descrição, tag, "N itens", ações lixeira e editar. Esses cartões **não** mostram valor em reais.
- **Excluir:** ao clicar na lixeira, o botão **daquela linha** desativa e abre a confirmação; ele é reativado ao cancelar ou ao concluir. Texto com N > 1: *"Excluir categoria?" — "A categoria "{título}" será removida. As {N} transações dela ficarão sem categoria e não serão apagadas, então o saldo não muda. Para recategorizá-las, edite uma a uma."*; com N = 1: *"A categoria "{título}" será removida. A 1 transação dela ficará sem categoria e não será apagada, então o saldo não muda. Para recategorizá-la, edite-a."*; com N = 0: *"A categoria "{título}" será removida."* Botões **Cancelar** e **Excluir categoria** (vermelho); ambos desativados enquanto exclui, exceto Cancelar antes de confirmar. Toast "Categoria excluída."
- Vazio: "Nenhuma categoria ainda." + botão **+ Nova categoria**.

### 8.7 Perfil (`/perfil`)
Avatar com iniciais, nome e e-mail. Campo **Nome completo** (editável, 2–80), campo **E-mail** desabilitado com a dica "O e-mail não pode ser alterado". Botão **Salvar alterações** (desativado enquanto o nome não mudou) e botão **Sair da conta** (contorno vermelho). Sucesso: toast "Perfil atualizado."

### 8.8 Modal de transação
Título "Nova transação" (ou "Editar transação"), subtítulo "Registre sua despesa ou receita", botão fechar (X). Controle **Despesa / Receita** (padrão Despesa). Campos: **Descrição** (placeholder "Ex. Almoço no restaurante"); **Data** (seletor; padrão hoje, data local do navegador); **Valor** (prefixo "R$", máscara `0,00` que preenche da direita para a esquerda e converte para centavos; ao colar, só os dígitos são aproveitados; apagar tudo volta a `0,00`; dígitos além do teto de R$ 20.000.000,00 são ignorados); **Categoria** (select; sem categorias: desabilitado, dica "Crie uma categoria primeiro." com link que fecha o modal e leva a `/categorias`). Botão **Salvar** (largura total). Em edição os campos vêm preenchidos; se a transação está sem categoria, o select vem vazio e exige escolha ("Escolha uma categoria."). Fechar (X, Esc, clique fora) descarta e limpa; não fecha enquanto salva. Sucesso: toast, fecha e recarrega os dados.

### 8.9 Modal de categoria
Título "Nova categoria" (ou "Editar categoria"), subtítulo "Organize suas transações com categorias", X. **Sugestões** (só ao criar; **Sugestões cortadas por prazo (11.4)**): pílulas clicáveis que preenchem título, ícone e cor; as que a pessoa já tem ficam desativadas:
| Sugestão | Ícone | Cor |
|---|---|---|
| Alimentação | utensils | orange |
| Saúde | heart-pulse | red |
| Lazer | ticket | purple |
| Moradia | house | blue |
| Transporte | car-front | yellow |
| Compras | shopping-cart | pink |
| Educação | book-open | green |
| Salário | briefcase-business | green |

Campos: **Título** (placeholder "Ex. Alimentação"), **Descrição** (campo de 1 linha com a dica "Opcional" abaixo), **Ícone** (grade com os 16, um selecionado), **Cor** (7 amostras, uma selecionada). Botão **Salvar**. `CATEGORY_DUPLICATE` aparece no campo título. Título e descrição têm limite rígido (`maxLength` 40/120), contador "N/40" ou "N/120" junto ao campo atualizado a cada tecla e repetem a regra de texto do servidor (6.1); ao atingir o limite (ou ao colar texto maior, cortado no limite), borda e contador ficam em vermelho com a mensagem de "longo" da seção 6.2.

---

## 9. Fluxos funcionais

1. **Cadastro:** preenche nome, e-mail, senha → Cadastrar (botão desativa) → valida → cria conta e sessão → Dashboard. Erros: campo inválido (no campo), `EMAIL_TAKEN`, falha geral (toast).
2. **Entrada:** e-mail, senha, "Lembrar-me" opcional → Entrar → sessão guardada no storage escolhido → Dashboard. Erro: `INVALID_CREDENTIALS` (aviso no formulário).
3. **Sessão expirada:** qualquer chamada com `UNAUTHENTICATED` → limpa sessão e cache → entrada com aviso.
4. **Criar categoria:** Categorias → "+ Nova categoria" → preenche título, ícone e cor → Salvar → aparece na grade e nos contadores. Erro: título duplicado.
5. **Editar categoria:** lápis → modal preenchido → Salvar → atualizações refletem nas transações exibidas.
6. **Excluir categoria:** lixeira (desativa) → confirmação com N → confirma → categoria some; transações permanecem como "Sem categoria"; saldos não mudam.
7. **Criar transação:** "+ Nova transação" (Dashboard ou Transações) → Despesa/Receita, descrição, data, valor, categoria → Salvar → lista, totais e Dashboard atualizam. Sem categorias: orientado a criar uma.
8. **Editar transação:** lápis → modal preenchido → Salvar. Transação sem categoria exige escolher uma.
9. **Excluir transação:** lixeira → confirmação → exclui → lista e totais atualizam.
10. **Filtrar e paginar:** altera filtros (busca com 400 ms) → volta à página 1 → "a a b | N resultados" → botões de página.
11. **Perfil:** altera nome → Salvar alterações; ou "Sair da conta" → sessão limpa → entrada.
12. **Acesso indevido:** visitante digita `/transacoes` → vai a `/`; usuário tenta ler/alterar id de outra pessoa pela API → `NOT_FOUND`.

---

## 10. Segurança, logs e tratamento de erros

### 10.1 Regras obrigatórias para o código
1. **Sem SQL por concatenação ou interpolação.** Só o Prisma Client; SQL bruto, se inevitável, apenas com parâmetros.
2. **Segredos:** `JWT_SECRET` só no `.env` (fora do git); o app não sobe sem ele, e em `production` exige 32 ou mais caracteres e recusa o valor de exemplo (tabela da seção 2.3); o `.env.example` traz só um valor de exemplo, nunca um segredo real. Nenhum segredo no front nem em `docs/`.
3. **Senha:** hash bcryptjs; nunca aparece em resposta, log, teste ou mensagem de erro. **Token:** nunca vai para o banco nem para o log.
4. **Isolamento:** todo acesso a dados filtra por `userId` do contexto (seção 7.1); teste automatizado de acesso cruzado obrigatório.
5. **Credenciais:** mesma mensagem e tempo semelhante para e-mail inexistente e senha errada.
6. **Erros:** respostas de erro inesperado são genéricas (`INTERNAL`); detalhes só no log do servidor. Erros do Prisma (inclusive `P2002`) são traduzidos para os códigos da seção 5.6; nenhum nome de tabela ou campo vaza.
7. **Entrada:** todo input validado com Zod antes de chegar ao service; limites da seção 6.1; listas fixas para enums, ícones, cores, tipo e ordenação; corpo da requisição limitado a 100 kb.
8. **GraphQL:** limite de profundidade de consulta (máx. 8) por regra de validação; introspecção/Sandbox só fora de produção; prevenção de CSRF padrão do Apollo mantida; sem `batching` aberto.
9. **HTTP:** `helmet` ativo (com a política de segurança de conteúdo/CSP **desligada fora de `production`**, para o Apollo Sandbox carregar); `cors` com origem vinda de `CORS_ORIGIN` (lista; vazio = qualquer origem), métodos `GET`, `POST` e `OPTIONS`, cabeçalhos permitidos deixados no padrão do pacote (espelha o pedido do preflight), **sem** credenciais (não usamos cookies).
10. **Front:** proibido `dangerouslySetInnerHTML`, `eval` e `innerHTML` (regra `react/no-danger` no lint); todo texto de usuário é renderizado como texto; links externos com `rel="noopener noreferrer"`.
11. **Dependências:** versões travadas pelo lockfile; `npm audit --omit=dev` no CI apenas como **aviso** (não bloqueia o PR; alerta sem correção disponível não pode travar o trabalho); não adicionar pacote sem necessidade.
12. **Logs de aplicação sem dados pessoais:** não registrar e-mail completo, senha, token nem corpo de login.

### 10.2 Logs
Função `logger` própria (sem biblioteca), uma linha JSON por evento na saída padrão: `{ "level": "info|warn|error", "time": ISO, "event": "...", ... }`. Eventos: subida do servidor, falha de login (`auth.login_failed`), token inválido ou expirado (`auth.unauthenticated`), recurso inexistente/alheio (`access.not_found`), erro inesperado (`error.unhandled` com mensagem e pilha), falha de validação do ambiente. Sem gravação em banco nem arquivo (logo, sem contingência).

### 10.3 Tratamento de erros
- **Backend:** `format-error` mantém erros conhecidos (código e mensagem em pt-BR), mapeia os erros do próprio GraphQL (`BAD_USER_INPUT`, `GRAPHQL_VALIDATION_FAILED`) para `VALIDATION` e converte todo o resto em `INTERNAL`. Falhas não capturadas (`unhandledRejection`, `uncaughtException`) são logadas e encerram o processo.
- **Frontend:** erros de campo vêm de `extensions.fields` ou da validação local; erros gerais e de rede viram toast com a mensagem de `INTERNAL`; `UNAUTHENTICATED` segue a seção 7.2. Um *error boundary* na raiz mostra "Algo deu errado. Recarregue a página." sem detalhes técnicos.

---

## 11. Plano de implementação (fases e branches)

### 11.1 Regras de trabalho
- A `main` está sempre funcionando e **nunca recebe commit direto**. Cada tarefa pequena abre uma branch a partir da `main` (`feat/…`, `fix/…`, `test/…`, `docs/…`, `chore/…`, `refactor/…`), termina, abre PR para a `main`; só entra com o CI verde e revisão aprovada. Merge por **squash**, com título em Conventional Commits.
- Commits semânticos em português, um por unidade coesa: `feat(auth): cadastro e login com JWT`. Sem `--no-verify` e sem *force push*.
- **CI (GitHub Actions)**, em todo PR e a cada push na `main`, para `backend` e `frontend`: `npm ci`, `lint`, `typecheck`, `test`, `build`, mais `npm audit --omit=dev` como aviso e, no backend, a verificação de que `schema.graphql` está atualizado (`schema:emit` seguido de `git diff --exit-code`). Proteção de branch: PR obrigatório, CI obrigatório, sem *force push*.
- Cada tarefa tem um brief (`docs/fases/<fase>-brief.md`) e, ao fim, um resultado (`docs/fases/<fase>-resultado.md`) com o que foi feito, arquivos tocados, saída dos testes e dúvidas; `docs/STATUS.md` registra branch e PR; `docs/ERROS.md` registra erros e soluções (rótulos `[spec]` e `[design]` para falhas de especificação e de design).
- A branch `extras` (itens da seção 13) nunca entra na `main` antes do envio.

### 11.2 Fases (cada uma se divide em branches pequenas)
| Fase | Entrega | Aceite |
|---|---|---|
| **F0** Estrutura inicial | repo, `.gitignore`, `.nvmrc`, `AGENTS.md`, `docs/`, CI base, README esqueleto, proteção da `main` | CI roda em branch de teste; nada de segredo versionado |
| **F1** Backend base | projeto TS, `env` com Zod/dotenv, Prisma + migração inicial, Express + Apollo, helmet/cors, `/health`, `logger`, `format-error` | servidor sobe; migração aplica do zero; teste de `env` (variável faltando; `JWT_SECRET` curto aceito em `development`/`test` e recusado em `production`; valor de exemplo recusado em `production`; `NODE_ENV` omitido vale `production`) |
| **F2** Autenticação | `register`, `login`, `me`, `updateProfile`, JWT, bcrypt, contexto e guarda | testes: cadastro, e-mail duplicado, login inválido (mesma mensagem), sem token, token expirado |
| **F3** Categorias | CRUD, `categories` (overview), saldo por categoria, título único | testes: duplicata, acesso cruzado, excluir mantém transações sem categoria |
| **F4** Transações e Dashboard | CRUD, lista com filtros e paginação de 10, `dashboard` | testes: filtros, página fora do intervalo, sem categoria, totais, limites de valor, acesso cruzado |
| **F5** Front base | Vite, Tailwind v4 com tokens em `@theme` (DESIGN), shadcn, Apollo + tipos do front escritos à mão em `src/graphql/types.ts` (FSD 11.4), rotas, layout/cabeçalho, utilitários de formatação | build e lint ok; rotas privadas redirecionam; testes de `format.ts` |
| **F6** Entrar e Cadastro | páginas, sessão (Zustand + storage), `Lembrar-me`, logout, expiração | fluxo completo com o backend; testes do store e dos schemas |
| **F7** Categorias (UI) | página, modal (sugestões cortadas, ver 11.4), exclusão com confirmação | CRUD visual; estados vazio/carregando; botão desativa durante a ação |
| **F8** Transações (UI) | página, filtros, paginação, modal, exclusão | idem; "a a b \| N resultados"; filtros combinam |
| **F9** Dashboard e Perfil | cartões, recentes, resumo por categoria, perfil | valores batem com o backend |
| **F10** Revisão final | revisão de segurança (seção 10), README (como rodar, variáveis, glossário, mapa Figma→Tailwind), conferência visual com o Figma, checklist dos 22 itens | checklist 100% marcado; repo público com `backend/` e `frontend/`; `main` verde |

### 11.3 Regras de teste
- **Backend (Vitest):** `env`; autenticação; **isolamento entre usuários em todas as operações de categoria e transação**; duplicata de categoria; exclusão de categoria preservando transações; filtros, paginação e totais; limites de entrada.
- **Frontend (Vitest):** `format.ts` (moeda e data), schemas Zod dos formulários, store de sessão (escolha de storage). Sem testes de ponta a ponta no navegador.
- Todo teste usa banco SQLite próprio (arquivo temporário) e nunca o de desenvolvimento.

### 11.4 Ordem de corte (se o prazo apertar)
Cortar nesta ordem, nunca antes: **1)** sugestões de categoria no modal; **2)** `seed`; **3)** `graphql-codegen` (tipos do front escritos à mão); **4)** testes do front; **5)** adaptação para tela pequena. **Nunca cortar:** os 22 requisitos obrigatórios, o teste de acesso cruzado, CORS, `.env.example`, a confirmação de exclusão de categoria e a regra de desativar botões.

**Registro (14/12/2026):** itens **1 a 3** cortados por prazo (sugestões de categoria no modal, `seed` e `graphql-codegen`; tipos do front escritos à mão).

---

## 12. Critérios de aceitação

### 12.1 Mapa dos requisitos obrigatórios do desafio
Checklist do portal = 22 itens (BE1–BE10 e FE1–FE12). T1–T4 são requisitos técnicos do enunciado fora do checklist.
| # | Requisito | Fase | Verificação |
|---|---|---|---|
| BE1 | Criar conta e fazer login (API) | F2 | testes de auth |
| BE2 | Ver/gerenciar só as próprias transações e categorias (API) | F2–F4 | testes de acesso cruzado |
| BE3–BE6 | Transação: criar, deletar, editar, listar (API) | F4 | testes de transação |
| BE7–BE10 | Categoria: criar, deletar, editar, listar (API) | F3 | testes de categoria |
| FE1 | Criar conta e fazer login (front) | F6 | fluxo manual + testes do store |
| FE2 | Ver/gerenciar só as próprias transações e categorias (front) | F7–F9 | duas contas, dados separados |
| FE3–FE6 | Transação: criar, deletar, editar, listar (front) | F8 | fluxo manual |
| FE7–FE10 | Categoria: criar, deletar, editar, listar (front) | F7 | fluxo manual |
| FE11 | React + GraphQL + Vite, sem framework | F5 | build |
| FE12 | Seguir o Figma o mais fielmente possível | F5–F10 | conferência tela a tela |
| T1 | TypeScript, GraphQL, Prisma, SQLite | F1 | revisão |
| T2 | CORS habilitado | F1 | teste de cabeçalho |
| T3 | `.env.example` (`JWT_SECRET`, `DATABASE_URL`; `VITE_BACKEND_URL`) | F0–F5 | revisão |
| T4 | Repositório público com `backend/` e `frontend/`; extras só em outra branch | F0, F10 | revisão |

### 12.2 Critérios gerais
- [ ] Todos os itens do mapa acima atendidos e demonstráveis.
- [ ] `npm ci && npm run db:deploy && npm run dev` (back) e `npm ci && npm run dev` (front) funcionam seguindo só o README.
- [ ] Dois usuários não veem nem alteram dados um do outro (testes).
- [ ] Todo botão de ação desativa durante a ação; formulários mostram erros no campo.
- [ ] Páginas internas redirecionam visitantes; sessão expirada volta à entrada com aviso.
- [ ] Excluir categoria preserva as transações como "Sem categoria"; o saldo não muda.
- [ ] Valores e datas formatados em pt-BR sem mudança de dia por fuso.
- [ ] Telas conferidas contra o Figma no desktop; em tela pequena nada quebra.
- [ ] CI verde na `main`; nenhum segredo versionado; lockfiles versionados.
- [ ] Nada implementado fora deste FSD.

---

## 13. Recursos não incluídos (não inventar)
Redefinição de senha por e-mail e envio de e-mail; bloqueio por tentativas de login; refresh token e cookie `httpOnly`; foto de perfil e qualquer upload; exportação (CSV) e gráficos; papéis e administrador (RBAC); soft delete e lixeira; configurações globais; alteração de e-mail e exclusão de conta; transações recorrentes, anexos e orçamento; modo escuro e outros idiomas; Docker e deploy; seletor de itens por página, rolagem infinita e paginação por cursor; ordenação escolhida pelo usuário; design dedicado para celular; testes de ponta a ponta no navegador; integrações externas. Itens opcionais do desafio ou de futuro ficam na branch `extras`.

---

## 14. Pendências e decisões futuras
Nenhuma bloqueia o início da codificação. A resolver durante as fases:
1. Fixar versões exatas do Node e das bibliotecas, conferindo peers (F0/F1/F5; ver seção 2.2).
2. Escolher entre uma biblioteca de limite de profundidade compatível com `graphql@16` ou uma regra de validação própria (F1).
3. Confirmar no Figma real: quantas categorias aparecem no resumo do Dashboard, os ícones dos cartões da tela Categorias e os tamanhos estimados do DESIGN (F10).
4. Textos finais de mensagens podem ser ajustados na conferência visual (F10), sem mudar regras.

O FSD está pronto para orientar o agente de código junto com `docs/DESIGN.md` e `AGENTS.md`.
