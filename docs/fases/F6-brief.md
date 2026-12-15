# Brief F6 — Entrar e Cadastro

Referência: `docs/FSD.md` seções 6.1, 6.2, 7.2, 8.0, 8.2, 8.3, 9 (fluxos 1 a 3), 10.1 (itens 3, 10 e 12), 10.3, F6 da seção 11 e 11.3; `docs/DESIGN.md`; `docs/fases/F5-brief.md` (padrão pizza.shop, vale integralmente). Branch única `feat/front-auth` (PLANO.md), em **2 blocos na ordem abaixo**, cada um com o seu ciclo TDD (`test` → `feat`/`fix` → `refactor`). Ao fim de cada bloco: verificações verdes, commit, `docs/fases/F6-resultado.md` atualizado. O PR só é aberto pelo usuário depois do Bloco 2.

## Regras comuns
- Regras do AGENTS.md e as "Regras comuns" do F5-brief valem integralmente (shadcn primeiro, uma pasta por página, `@/`, kebab-case, `<title>` nativo, sem `react-helmet-async`).
- Dependências novas permitidas: `react-hook-form`, `@hookform/resolvers` e os componentes do shadcn pela CLI que as telas pedirem (`checkbox`, `alert`). Nenhum outro pacote sem motivo no resultado.
- Operações GraphQL em `src/graphql/`, um arquivo por operação (`login.ts`, `register.ts`, `me.ts`), com `gql` e os tipos de resposta escritos à mão em `types.ts` (codegen cortado).
- Testes (FSD 11.3, modo leve): store de sessão, schemas Zod dos formulários e a lógica de verificação da sessão. Sem MSW, snapshot ou teste de estilo. O fluxo completo com o backend é conferido à mão e descrito no resultado.
- Nunca registrar senha, token ou e-mail em `console` (FSD 10.1 item 12). Nunca ler `.env`.

## Bloco 1 — Sessão, Apollo, 404 e ajustes da F5
Fazer:
- **Store de sessão** (`src/store/auth.ts`, FSD 7.2): `setSession(token, user, remember)` grava `{ token, user }` em `localStorage` com `remember = true` e em `sessionStorage` com `false`, limpando o outro storage. `clearSession()` limpa os dois. Ao iniciar, lê primeiro `localStorage`, depois `sessionStorage`; dado corrompido (JSON inválido ou sem `token`) é descartado e limpo. Chave única nomeada (ex.: `financy.session`).
- **Verificação da sessão ao abrir o app** (decisão do usuário em 14/12): se houver token salvo, `isCheckingAuth = true` e chama `me`.
  - Resposta ok: atualiza `user` e `isCheckingAuth = false`.
  - `UNAUTHENTICATED`: limpa a sessão e vai ao login (tratado pelo link de erro abaixo).
  - Servidor fora do ar, erro de rede ou **mais de 10 s sem resposta** (constante `SESSION_CHECK_TIMEOUT_MS = 10_000`; cancelar a requisição com `AbortController`): toast com a mensagem de `INTERNAL` do FSD 6.2, **mantém** a sessão salva e libera o app (`isCheckingAuth = false`), indo ao Dashboard. Sem token salvo, nada é chamado e o visitante vê o login.
  - Só `UNAUTHENTICATED` apaga a sessão; lentidão ou rede nunca deslogam. (Segurança: os dados só chegam com token aceito pelo servidor; FSD 7.2.)
- **Link de erro do Apollo** (FSD 7.2): ao receber `UNAUTHENTICATED`, limpa a sessão, chama `client.clearStore()` (**não** `resetStore`), navega para `/` e mostra o toast "Sua sessão expirou. Entre novamente." com **id fixo**, rodando **uma única vez** (flag de logout em andamento), para várias consultas falhando juntas não repetirem o aviso.
- **Sair** (função do store ou hook `useSignOut`): limpa os dois storages, `client.clearStore()` e vai para `/`. A tela de Perfil (F9) usará essa função.
- **Página 404** (decisão do usuário em 14/12; padrão da aula "Página 404" do pizza.shop): `pages/404.tsx` com "Página não encontrada" e um botão: com sessão "Voltar ao Dashboard", sem sessão "Ir para o login" (ambos para `/`). Substitui o redirecionamento de rota inexistente. Alterar a linha do FSD 7.2 ("qualquer outra rota redireciona para `/`") para descrever a 404 e acrescentar ao 7.2 a regra do tempo limite acima, com linha `[spec]` no ERROS.md.
- **Ajustes da revisão da F5:**
  - Largura máxima do conteúdo como token: `--container-content: 1120px` no `@theme` e `max-w-content` no lugar dos três `max-w-[1120px]` (header, layout app, skeleton).
  - `constants.ts`: remover os apelidos `CategoryIconKey`/`CategoryColorKey` (usar `CategoryIcon`/`CategoryColor`) e o `as const` redundante nas listas já anotadas.
  - `.gitignore`: acrescentar `*.tsbuildinfo` (o typecheck gera `frontend/tsconfig.app.tsbuildinfo`).

Aceite:
- Testes do store: `remember = true` grava só no `localStorage`; `false` só no `sessionStorage`; trocar de um para o outro limpa o anterior; `clearSession` limpa os dois; inicialização lê `localStorage` antes de `sessionStorage`; dado corrompido é descartado. Cada teste de erro com caso de controle.
- Testes da verificação da sessão (com timers falsos do Vitest e o `me` simulado): ok atualiza o usuário; `UNAUTHENTICATED` limpa; erro de rede mantém a sessão e mostra o toast; 10 s sem resposta cancela, mantém a sessão e mostra o toast; 9,9 s com resposta ok não dispara o tempo limite (caso de controle).
- Teste de rotas: `/qualquer` mostra a 404 com o botão certo com e sem sessão (o teste de redirecionamento antigo muda; justificar no resultado e no ERROS.md, regra do TDD).

## Bloco 2 — Telas Entrar e Cadastro
Fazer (FSD 8.2, 8.3 e Figma; React Hook Form + `zodResolver`, como no pizza.shop):
- **Medidas do Figma** (medidas na exportação 2x do Figma, em 14/12): card de 448px com padding 32px; **campos e botões principais com 48px de altura**. Ajustar o tamanho padrão do `Input` e do `Button` do shadcn para 48px (variante de tamanho, sem reescrever o componente) e atualizar o DESIGN ("~44px" → "48px, medido no Figma"), com linha `[design]` no ERROS.md. Ícone do campo à esquerda em `gray-400`, label acima (14/500), placeholder `gray-400`.
- **Schemas** em `pages/auth/` (ou `lib/` se usados por 2+ telas), repetindo as regras do FSD 6.1 com as mensagens do 6.2: nome sem espaços nas pontas, 2 a 80; e-mail válido até 254; senha 8 a 72 caracteres **e** no máximo 72 bytes (`new TextEncoder().encode(senha).length`), nunca recortada nem alterada.
- **Entrar** (`pages/auth/sign-in.tsx`): título, subtítulo, E-mail (ícone `mail`), Senha (ícone `lock`, botão mostrar/ocultar com `eye`/`eye-closed` e `aria-label`), `Checkbox` "Lembrar-me", link "Recuperar senha" (toast "Em breve.", sem chamada ao servidor), botão **Entrar**, divisor "ou", "Ainda não tem uma conta?" e botão secundário **Criar conta** (ícone `user-round-plus`, leva a `/cadastro`). `INVALID_CREDENTIALS` aparece como `Alert` no topo do formulário. Sucesso: `setSession(token, user, lembrarMe)` e Dashboard em `/`.
- **Cadastro** (`pages/auth/sign-up.tsx`): título, subtítulo, Nome completo (`user-round`), E-mail (`mail`), Senha (`lock`, mostrar/ocultar, dica "A senha deve ter no mínimo 8 caracteres"), botão **Cadastrar**, "ou", "Já tem uma conta?" e botão secundário **Fazer login** (ícone `log-in`, leva a `/`). `EMAIL_TAKEN` aparece no campo e-mail. Sucesso: `setSession(token, user, false)` (`sessionStorage`) e Dashboard.
- **Erros comuns às duas telas** (FSD 8.0 e 10.3): erro de campo logo abaixo do campo (borda `danger`); `VALIDATION` do servidor com `extensions.fields` vai para o campo correspondente; `INTERNAL`/rede em toast. Botão de envio `disabled` + `Spinner` durante o envio (`isSubmitting`); Enter envia; foco visível.
- Componentes repetidos nas duas telas (campo com ícone, campo de senha com mostrar/ocultar, divisor "ou") vão para `src/components/` (usados por 2+ páginas).

Aceite:
- Testes dos schemas (`it.each`): nome `" A "` (curto após trim), `"Ana"` ok, 81 caracteres recusado; e-mail inválido e com 255 caracteres recusados; senha de 7 recusada, 8 aceita, 72 ASCII aceita, 73 recusada, 37 × `"ç"` (74 bytes) recusada com a mensagem de "longa demais", 36 × `"ç"` (72 bytes) aceita. Mensagens idênticas às do FSD 6.2.
- Conferência manual com o backend rodando (descrever no resultado, passo a passo): cadastro → Dashboard; recarregar a página mantém a sessão (`sessionStorage`); sair e entrar com "Lembrar-me" → fechar e reabrir a aba mantém (`localStorage`); senha errada → alerta "E-mail ou senha inválidos."; e-mail repetido no cadastro → erro no campo; backend desligado → toast de `INTERNAL` e botão volta a ficar ativo.
- Lint, typecheck, test e build verdes; `prettier --check` limpo nos dois projetos.

## Registrar (gravar inteiro, regra do AGENTS.md)
- `docs/ERROS.md`, `[código]` F5: largura `max-w-[1120px]` repetida em 3 arquivos (número mágico); corrigido com o token `--container-content`.
- `docs/ERROS.md`, `[código]` F5: apelidos `CategoryIconKey`/`CategoryColorKey` e `as const` redundante sobraram do refactor; removidos.
- `docs/ERROS.md`, `[código]` F5 (aceito): se `VITE_BACKEND_URL` faltar, o erro ocorre ao carregar o app, fora do error boundary do router, e a tela fica branca; aceito porque só ocorre com configuração errada em desenvolvimento; o README (F10) explica o `.env`.
- `docs/ERROS.md`, `[ambiente]` F5: `frontend/tsconfig.app.tsbuildinfo` gerado pelo typecheck ficava como arquivo não versionado; `*.tsbuildinfo` no `.gitignore`.
- `docs/PLANO.md`, "Dívidas técnicas": remover o item do `Button`/`Input` com 32px (resolvido neste brief) e reescrever o item do chunk com a medição de 14/12: 718 kB (223 kB gzip), sendo react-dom 202 kB, `@apollo/client` 108, `react-router` 94, `zod` 66, `sonner` 33 e código do app 13; opções para depois do envio: separar bibliotecas em chunks próprios (cache) e `lazy` nas rotas.

## Fim da F6
`docs/STATUS.md` (F5 concluída com PR #24; F6 pronta para PR), `docs/fases/F6-resultado.md` com os 2 blocos e a saída literal das verificações dos dois projetos, `docs/ERROS.md` com o que aparecer (coluna Prevenção). Não avançar para a F7.
