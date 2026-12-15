# Brief F7 — Categorias (UI)

Referência: `docs/FSD.md` seções 5.1 a 5.4, 6.1 (regra de texto), 6.2, 8.0, 8.6, 8.9, 9 (fluxos 4 a 6), F7 da seção 11 e 11.4; `docs/DESIGN.md`; `docs/fases/F5-brief.md` (padrão pizza.shop, vale integralmente). Branch única `feat/front-categorias` (PLANO.md), em **2 blocos na ordem abaixo**, cada um com ciclo TDD onde houver lógica (`test` → `feat`/`fix` → `refactor`). Ao fim de cada bloco: verificações verdes, commit, `docs/fases/F7-resultado.md` atualizado. O PR só é aberto pelo usuário depois do Bloco 2.

## Regras comuns
- Regras do AGENTS.md e as "Regras comuns" do F5-brief valem integralmente (shadcn primeiro, pasta por página, `@/`, kebab-case). Componentes e modal só desta página ficam em `pages/app/categories/`; o que o Dashboard (F9) também vai usar (`CategoryIcon` em círculo, `CategoryTag`) vai para `src/components/`.
- **Sugestões do modal estão CORTADAS** (FSD 11.4, item 1): não implementar as pílulas da tabela do FSD 8.9.
- Componentes do shadcn pela CLI que a tela pedir: `dialog`, `alert-dialog`, `textarea`. Nenhum outro pacote.
- Operações em `src/graphql/` (um arquivo por operação): `categories.ts` (query `categories` com `categories`, `totalCategories`, `totalTransactions`, `mostUsed`), `create-category.ts`, `update-category.ts`, `delete-category.ts`. Tipos à mão em `types.ts`.
- **Toda mutação** refaz as consultas ativas `categories`, `transactions` e `dashboard` (`refetchQueries`, FSD 8.0), mesmo que as duas últimas ainda não existam na tela.
- **Conferência com o backend é obrigatória** (regra do AGENTS.md): sem navegador, marcar "não verificado" no STATUS e avisar; não marcar a fase como pronta.

## Bloco 1 — Regra de texto do front e página Categorias
Fazer:
- **Regra de texto no front** (`src/lib/text-validation.ts`), conferida em três camadas (decisão do usuário em 15/12): no formulário antes de enviar (esta fase), no servidor com Zod (já existe) e no banco (título único por pessoa via `titleKey`, já existe). A do front é a mesma do servidor (FSD 6.1, ordem 1 a 6) e com as mensagens do 6.2: normalização NFC/trim/espaços, vazio, borda, caracteres permitidos, sequência de sinais e tamanho. Título: obrigatório, 1–40. Descrição: opcional (vazia vira `null`), até 120. Reproduzir a lógica de `backend/src/lib/text-validation.ts` (não importar do backend: projetos independentes). Schema `categoryFormSchema` com título, descrição, ícone (lista de 16) e cor (lista de 7).
- **Página `/categorias`** (`pages/app/categories/categories.tsx`, FSD 8.6 e Figma): título "Categorias", subtítulo "Organize suas transações por categorias", botão **+ Nova categoria** (abre o modal do Bloco 2; neste bloco pode ficar sem ação). Três cartões de resumo com `Card` do shadcn: **Total de categorias** (`tag`), **Total de transações** (`arrow-up-down`), **Categoria mais utilizada** (`piggy-bank`; título, ou "—" se `mostUsed` for nulo). Grade de cartões (1 coluna no celular, 2 no `md`, 3 no `lg`): ícone da categoria em círculo (fundo `light`, ícone `base`, pelos mapas de `constants.ts`), título, descrição, `CategoryTag` (pílula fundo `light`, texto `dark`), "N itens" (singular "1 item") e ações editar (`square-pen`) e excluir (`trash`, vermelho) com `aria-label`. **Sem valor em reais** nos cartões.
- **Estados** (FSD 8.0): carregando = `Skeleton` nos 3 cartões e na grade; vazio = "Nenhuma categoria ainda." + botão **+ Nova categoria**; erro de rede = toast de `INTERNAL`.
- **Ajuste da revisão da F6:** renomear o grupo `ERROR_MESSAGES` de `constants.ts` para `MESSAGES` (ou separar `INFO_MESSAGES` com o "Em breve."), atualizando os usos.

Aceite:
- Testes da regra de texto (`it.each`) com esta tabela, que é o resultado real do backend (conferido na revisão em 15/12 com `categoryInputSchema`); o front tem de dar o mesmo:

| Campo | Entrada | Resultado |
|---|---|---|
| título | `"   Comida   boa  "` | aceito como `"Comida boa"` |
| título | `"Comida - boa"`, `"Sr. Silva"`, `"2026 metas"`, `"Água"` | aceitos sem mudança |
| título | `".Comida"`, `"Comida."`, `"Comida!"` | "O título deve começar e terminar com letra ou número." |
| título | `"Comida..boa"` | "Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula." |
| título | `"a , b"` | "Use apenas letras, números, espaços, pontos e hífens." |
| título | 41 × `"x"` | "O título deve ter no máximo 40 caracteres." |
| descrição | `"Gastos (fixos)"` | aceita |
| descrição | `"Gastos ( fixos)"` | "Revise a pontuação: sem sinais repetidos nem espaço antes de ponto ou vírgula." |
| descrição | `"   "` | vira `null` |
| descrição | 121 × `"y"` | "A descrição deve ter no máximo 120 caracteres." |
- Teste do singular/plural de "N itens" (`0 itens`, `1 item`, `2 itens`) se virar função em `lib/format.ts`.
- Conferência no navegador com o backend: cartões de resumo batem com a API; vazio aparece para conta nova.

## Bloco 2 — Modal de categoria e exclusão
Fazer:
- **Modal** (`pages/app/categories/category-dialog.tsx`, `Dialog` do shadcn, FSD 8.9 sem sugestões): "Nova categoria" ou "Editar categoria", subtítulo "Organize suas transações com categorias", X. Campos: **Título** (placeholder "Ex.: Alimentação, Saúde, Transporte" — decisão do usuário em 15/12, mais exemplos que o Figma; registrar no DESIGN), **Descrição** (opcional, `Textarea` ou `Input`), **Ícone** (grade de 16 botões quadrados; selecionado com borda `brand-base`; `aria-label` com o nome do ícone e `aria-pressed`), **Cor** (7 amostras; mesma regra de seleção). Padrão ao criar: ícone `BRIEFCASE_BUSINESS` (maleta) e cor `BLUE`, o primeiro de cada lista (decisão de 15/12). Botão **Salvar** de largura total, `disabled` + `Spinner` enquanto salva. React Hook Form + `zodResolver(categoryFormSchema)`.
- **Contador** (FSD 8.9, decisão de 12/12): `maxLength` 40/120, contador "N/40" e "N/120" junto ao campo atualizado a cada tecla; ao atingir o limite (ou ao colar texto maior, cortado no limite), borda e contador em `danger` com a mensagem de "longo" do 6.2.
- **Erros:** `CATEGORY_DUPLICATE` no campo título ("Você já tem uma categoria com esse título."); `VALIDATION` com `extensions.fields` no campo correspondente; `NOT_FOUND` e `INTERNAL` em toast. Sucesso: toast "Categoria salva.", fecha e os dados atualizam. Fechar (X, Esc, clique fora) descarta e limpa; **não fecha enquanto salva**. Editar abre com os campos preenchidos.
- **Exclusão** (`AlertDialog`, FSD 8.6): a lixeira **daquela linha** fica desativada enquanto a confirmação estiver aberta ou excluindo. Texto com N > 0: *"A categoria "{título}" será removida. As {N} transações dela ficarão sem categoria e não serão apagadas, então o saldo não muda. Para recategorizá-las, edite uma a uma."*; com N = 0: *"A categoria "{título}" será removida."* Botões **Cancelar** e **Excluir categoria** (fundo `danger`), ambos desativados enquanto exclui. Toast "Categoria excluída.".

Aceite:
- Teste do texto da confirmação (função pura que monta a frase para N = 0, 1 e 5; com 1, "A 1 transação dela ficará sem categoria..." se o singular for implementado, senão registrar a frase usada).
- Conferência no navegador com o backend (tabela no resultado): criar; editar; título duplicado (inclusive com outra caixa/acento, ex.: "Agua" contra "Água") mostra o erro no campo; contador fica vermelho aos 40; excluir categoria com transações mostra N certo e as transações continuam existindo (conferir pela API `transactions(filter: { uncategorized: true })`); botões desativados durante as ações; **isolamento entre contas** (seção abaixo).
- Lint, typecheck, test e build verdes; `prettier --check` limpo nos dois projetos.

## Isolamento entre contas (conferência obrigatória, decisão do usuário em 15/12)
Qualquer cenário em que uma pessoa veja, mesmo por um instante, algum dado de outra é **erro a corrigir**, não achado aceito. Conferir com duas contas, A e B, cada uma com categorias (e transações criadas pela API, pois a tela de transações é da F8):
1. **Dois navegadores separados** (perfis ou contextos isolados, simulando pessoas em lugares distintos), A e B logados ao mesmo tempo: nenhum nome, iniciais, e-mail, categoria, total, "mais utilizada" ou transação de um aparece no outro, em `/`, `/categorias`, `/perfil` e no cabeçalho; criar, editar ou excluir em A não muda nada na tela de B após recarregar.
2. **Mesmo navegador, troca de conta sem recarregar:** A sai, B entra; nada de A aparece nem por um instante (cache do Apollo limpo por `clearStore`); `localStorage`/`sessionStorage` só com a sessão de B; o botão "voltar" do navegador não mostra telas com dados de A.
3. **API com id alheio:** com o token de B, `updateCategory`/`deleteCategory` com o id de uma categoria de A → `NOT_FOUND` e a categoria de A intacta (já coberto no backend; repetir aqui).
4. **URL:** as rotas do front não carregam id de registro; confirmar que nenhuma rota nova desta fase recebe id na URL.
O resultado traz a tabela desses 4 itens. Se o navegador não estiver disponível, marcar "não verificado" e avisar (a revisão faz).

## Registrar (gravar inteiro, regra do AGENTS.md)
- `docs/ERROS.md`, `[código]` F6 (aceito na revisão, corrigido aqui): "Em breve." estava em `ERROR_MESSAGES.comingSoon`; grupo renomeado.
- `docs/DESIGN.md` e `docs/ERROS.md` (`[design]` F7): placeholder do título da categoria passa a "Ex.: Alimentação, Saúde, Transporte" (decisão do usuário, mais exemplos que o Figma); ícone e cor padrão do modal = maleta e azul.
- `docs/ERROS.md`, `[spec]` F7: o FSD 8.9 ainda descreve as sugestões do modal, cortadas em 14/12 (FSD 11.4 item 1); acrescentar ao FSD 8.9 a nota "Sugestões cortadas por prazo (11.4)" sem apagar a tabela (ordenado por este brief).

## Fim da F7
`docs/STATUS.md` (F6 concluída com PR #26; F7 pronta para PR **só se** a conferência no navegador foi feita), `docs/fases/F7-resultado.md` com os 2 blocos, a tabela da conferência e a saída literal das verificações dos dois projetos, `docs/ERROS.md` com o que aparecer (coluna Prevenção). Não avançar para a F8.
