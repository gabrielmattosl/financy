---
name: Financy
source: Style Guide do Figma (Financy Community) — valores marcados "estimado" não constam no Figma
colors:
  brand-dark: '#124B2B'
  brand-base: '#1F6F43'
  gray-800: '#111827'
  gray-700: '#374151'
  gray-600: '#4B5563'
  gray-500: '#6B7280'
  gray-400: '#9CA3AF'
  gray-300: '#D1D5DB'
  gray-200: '#E5E7EB'
  gray-100: '#F8F9FA'
  black: '#000000'
  white: '#FFFFFF'
  danger: '#EF4444'
  success: '#19AD70'
  blue: { dark: '#1D4ED8', base: '#2563EB', light: '#DBEAFE' }
  purple: { dark: '#7E22CE', base: '#9333EA', light: '#F3E8FF' }
  pink: { dark: '#BE185D', base: '#DB2777', light: '#FCE7F3' }
  red: { dark: '#B91C1C', base: '#DC2626', light: '#FEE2E2' }
  orange: { dark: '#C2410C', base: '#EA580C', light: '#FFEDD5' }
  yellow: { dark: '#A16207', base: '#CA8A04', light: '#FEF9C3' }
  green: { dark: '#15803D', base: '#16A34A', light: '#DCFCE7' }
typography:
  fontFamily: Inter # @fontsource-variable/inter; pesos 400, 500, 600, 700
  title-page: { fontSize: 24px, fontWeight: '700', lineHeight: 32px } # estimado
  title-card: { fontSize: 18px, fontWeight: '600', lineHeight: 28px } # estimado
  body-base: { fontSize: 16px, fontWeight: '400', lineHeight: 24px }
  body-md: { fontSize: 14px, fontWeight: '400', lineHeight: 20px }
  label: { fontSize: 14px, fontWeight: '500', lineHeight: 20px }
  caption: { fontSize: 12px, fontWeight: '400', lineHeight: 16px }
  value-big: { fontSize: 28px, fontWeight: '700', lineHeight: 36px } # estimado (valores dos cards)
rounded:
  DEFAULT: 8px # cards, inputs, botões (estimado ~8px)
  full: 9999px # tags e avatar
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px # padding dos cards (estimado)
  xl: 32px
page:
  background: '#F8F9FA'
  card: { background: '#FFFFFF', border: '1px solid #E5E7EB' }
icons: lucide (lucide-react), traço 1.5–2px, 16–24px
logo: Logo.svg (134x32, verde #1F6F43)
---

## Marca e estilo

App de finanças pessoais, limpo e leve, só desktop, idioma pt-BR. Fundo cinza muito claro, cartões brancos com borda fina, verde como cor de ação. Densidade confortável; nada de sombras pesadas. Desktop é o alvo de fidelidade; telas pequenas se adaptam (ver regra 5).

## Cores

- **brand-base `#1F6F43`**: botão primário, link de navegação ativo, item ativo da paginação, foco de input. **brand-dark `#124B2B`**: hover do primário.
- **Cinzas**: gray-800 títulos e valores; gray-700 texto; gray-500 texto secundário e placeholder; gray-300/200 bordas e divisores; gray-100 fundo da página.
- **Feedback**: `danger #EF4444` (erro, excluir, saída/despesa); `success #19AD70` (sucesso, entrada/receita).
- **Famílias de cor das categorias** (7: blue, purple, pink, red, orange, yellow, green): ícone e destaque usam `base`; fundo do ícone e da tag usam `light`; texto da tag usa `dark`.

### Variável do shadcn → token

| Variável shadcn                                               | Token DESIGN                                 |
| ------------------------------------------------------------- | -------------------------------------------- |
| `--primary` / `--ring`                                        | `brand-base` (`#1F6F43`, hover `brand-dark`) |
| `--primary-foreground`                                        | `white` (`#FFFFFF`)                          |
| `--destructive`                                               | `danger` (`#EF4444`)                         |
| `--background` / `--muted` / `--accent`                       | `gray-100` (`#F8F9FA`)                       |
| `--card` / `--popover` / `--secondary`                        | `white` (`#FFFFFF`)                          |
| `--foreground` / `--card-foreground` / `--popover-foreground` | `gray-800` (`#111827`)                       |
| `--secondary-foreground`                                      | `gray-700` (`#374151`)                       |
| `--muted-foreground`                                          | `gray-500` (`#6B7280`)                       |
| `--border`                                                    | `gray-200` (`#E5E7EB`)                       |
| `--input`                                                     | `gray-300` (`#D1D5DB`)                       |
| `--radius` (`rounded-md`/`rounded-lg`)                        | `8px` (`0.5rem`)                             |

## Tipografia

Inter em tudo. Texto principal 16px (`text-base`) em subtítulos de página e do cartão de Entrar/Cadastro, texto digitado e placeholder de inputs e selects, rótulo dos botões grandes (48px), opções Despesa/Receita e descrição da transação nas listas; tags, datas e "N itens" usam 14px (`text-sm`). Valores monetários: `font-variant-numeric: tabular-nums`, formato `R$ 1.234,56`; sinal ASCII e espaço antes do cifrão (`- R$ 89,50`, `+ R$ 340,25`, saldo negativo `- R$ 1.234,56`). Valores das listas do Dashboard e de Transações ficam em `gray-800`; a cor fica só no ícone de tipo. Datas `dd/mm/aa`.

## Layout e espaçamento

- Header fixo no topo: logo à esquerda, links "Dashboard · Transações · Categorias" (ativo em `brand-base` e peso 600), avatar redondo com iniciais à direita (leva ao Perfil).
- Conteúdo centralizado, largura máxima `1280px` (`--container-content`), margem lateral `48px` no desktop (largura útil `1184px` em `1280px`; `24px` abaixo de `1024px`), `48px` entre cabeçalho e conteúdo no desktop e espaçamento vertical entre blocos `24px`.
- Grades: dashboard com 3 cards de resumo; categorias com 3 cards de resumo e grid de cartões (4 colunas no desktop).
- Páginas de login e cadastro: logo e card central (448px, padding 32px, medido no Figma) alinhados ao topo (logo a 48px do topo) sobre o fundo `gray-100`.

## Elevação e forma

Sem sombra nos cartões; borda `gray-200` de 1px, raio 8px. Sombra suave só em modal e dropdown (`0 8px 24px rgba(0,0,0,0.08)`) com overlay escuro 50% (sem desfoque). Tag e avatar usam raio total; ícone de categoria usa quadrado com raio 8px.

## Componentes

- **Input**: borda `gray-300`, raio 8px, altura 48px (medido no Figma), ícone lucide à esquerda em `gray-400`, label acima (14/500). Estados: _Empty_ (placeholder `gray-400`), _Active_ (borda `brand-base`), _Filled_ (texto `gray-800`), _Error_ (borda `danger` + mensagem `danger` abaixo), _Disabled_ (fundo `gray-100`, texto `gray-400`), _Select_ (chevron-down).
- **Botão (Label Button)** Md e Sm: _primário_ verde `brand-base` com texto branco (hover `brand-dark`); _secundário_ branco/cinza com borda `gray-300`; _Disabled_ com opacidade reduzida e cursor bloqueado. Variante **destrutivo-contorno** (fundo branco, borda e texto `danger`) para "Sair da conta"; o botão de confirmar exclusão nos modais usa fundo `danger` e texto branco. **Loading** = spinner à esquerda do rótulo + `disabled` (regra do projeto: toda ação assíncrona).
- **Icon Button**: quadrado com borda, ícone lucide; variante de **excluir** em vermelho (`trash`); editar usa `square-pen`.
- **Link**: verde, com chevron (`Ver todas >`, `Gerenciar >`).
- **Paginação**: botões quadrados com `chevron-left/right`; página ativa em verde; _Hover_ e _Disabled_ conforme Style Guide.
- **Tag de categoria**: pílula com fundo `light` e texto `dark` da família da categoria.
- **Linha de categoria do Dashboard**: tag da categoria, "N itens" e saldo à direita com sinal em `gray-800`: positivo `+ R$ …`, negativo `- R$ …`, zero `R$ 0,00`.
- **Tag "Sem categoria"**: pílula cinza (`gray-100` de fundo, `gray-600` de texto, ícone `tag`), usada nas transações órfãs e como opção do filtro de categoria.
- **Atalhos de sugestão de categoria**: fileira de pílulas clicáveis no topo do modal "Nova categoria" (ícone + nome, com a cor da categoria); ao clicar, preenche título, ícone e cor.
- **Modal de confirmação de exclusão**: título, texto explicativo (para categoria: nº de transações que ficarão sem categoria e que o saldo não muda), botão "Cancelar" (secundário) e botão de excluir em vermelho; ambos seguem a regra de desativar durante a ação.
- **Tipo da transação**: _Entrada_ verde com `circle-arrow-up`; _Saída_ vermelho com `circle-arrow-down`.
- **Card de resumo**: no Dashboard, ícone no topo (wallet, circle-arrow-up, circle-arrow-down), rótulo `gray-500`, valor grande `gray-800`. Na tela Categorias, layout horizontal: ícone de 24px à esquerda, valor grande `gray-800` em cima e rótulo em maiúsculas `gray-500` embaixo (`tag` em `gray-700`, `arrow-up-down` em `purple-base` e, em "Categoria mais utilizada", ícone e cor da própria categoria; sem categoria usada, `tag` em `gray-700` e "—").
- **Tabela**: cabeçalho `gray-500` em caixa baixa ou 12–14px, linhas separadas por borda `gray-200`, ações à direita.
- **Modal (Dialog)**: centralizado, título + subtítulo, botão fechar `x`, rodapé com botão "Salvar" de largura total. Alternância Despesa/Receita em controle segmentado.
- **Seletor de ícone** (16 opções) e **seletor de cor** (7 cores): grade de botões quadrados; selecionado com borda `brand-base`. No modal de categoria (decisão do usuário em 19/12 de seguir o Figma, substituindo a decisão de 15/12): placeholder do título `"Ex. Alimentação"`, descrição em `Input` de 1 linha (48px) com dica `"Opcional"` abaixo, padrão ao criar é ícone maleta (`briefcase-business`) e cor verde (`green`), ordem dos ícones `briefcase-business, car-front, heart-pulse, piggy-bank, shopping-cart, ticket, tool-case, utensils, paw-print, house, gift, dumbbell, book-open, baggage-claim, mailbox, receipt-text` e ordem das cores `GREEN, BLUE, PURPLE, PINK, RED, ORANGE, YELLOW`.

## Estados que o Figma não traz (definidos aqui)

- **Carregando**: skeleton `gray-200` nos cards, tabela e grid; botão com spinner + `disabled`.
- **Vazio**: ícone lucide + texto `gray-500` centralizado + botão de criar.
- **Erro**: erro de campo sob o input em `danger`; erro de servidor/rede em toast `danger`; sucesso em toast `success`.
- **Erro ao carregar**: ícone `circle-alert` cinza em círculo, texto 'Não foi possível carregar os dados.' e botão contorno Tentar novamente (desativado com spinner enquanto refaz).
- **Foco visível**: anel de 2px `brand-base` em todo elemento interativo (acessibilidade).

## Ícones e logo

Todos os ícones vêm do pacote `lucide-react`. Lista usada: mail, lock, eye, eye-closed, user-round, user-round-plus, log-in, log-out, plus, x, search, square-pen, trash, tag, arrow-up-down, wallet, circle-arrow-up, circle-arrow-down, circle-alert, chevron-left/right/up/down, loader-circle (spinner de carregamento) e, para categorias, briefcase-business, car-front, heart-pulse, piggy-bank, shopping-cart, ticket, tool-case, utensils, baggage-claim, book-open, dumbbell, gift, house, mailbox, paw-print, receipt-text. O logo está em `Logo.svg` (copiar para `frontend/src/assets`).

## Regras para quem codifica

1. Nunca usar cor, tamanho ou raio fora deste arquivo; se faltar, registrar em `docs/ERROS.md` com o rótulo `[design]`.
2. Tokens viram variáveis CSS em `@theme` (Tailwind v4): `brand-base`, `gray-*`, famílias de cor, `danger`, `success`.
3. Nomes de componentes e props em camelCase consistente (`CategoryTag`, `TransactionTypeBadge`, `StatCard`).
4. Conferir cada tela contra o PNG do Figma antes de dar a fase como pronta.
5. Mobile-first: escrever os estilos da tela pequena para a grande (Tailwind: base = celular; `md:`/`lg:` = desktop). A partir de ~1024 px o resultado deve ser fiel ao Figma. Em celular nada quebra (cards empilhados, tabela com rolagem lateral, menu compacto, modais que cabem na tela), mas não há design dedicado. Se o custo crescer, reduzir a adaptação em vez de atrasar o prazo.
