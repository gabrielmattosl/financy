# DOCUMENTO DE REQUISITOS DO PRODUTO (PRD) — Financy

Versão para aprovação · 05/12/2026 · Fontes: enunciado do Desafio Prático (portal), layout do Figma e decisões confirmadas em `EXPLORACAO-IDEIA.md`. Documento puramente funcional: não define tecnologia. (A versão anterior, com conteúdo técnico, está no histórico do git; o que era técnico vai para as Decisões Técnicas.)

## 1. Visão Geral do Produto
- **Nome:** Financy (nome do desafio; pode ser alterado depois).
- **O que é:** aplicação web para a pessoa organizar suas finanças pessoais, registrando entradas (receitas) e saídas (despesas) e agrupando-as por categorias.
- **Público:** pessoas que querem acompanhar o próprio dinheiro. Cada pessoa vê apenas os próprios dados.
- **Benefício principal:** saber quanto tem, quanto entrou e quanto saiu, e para onde o dinheiro vai.
- **Contexto de uso:** computador (o layout previsto é só para desktop), em português do Brasil.

## 2. Problema que o Sistema Resolve
Sem um sistema, o controle costuma ficar em anotações soltas ou planilhas: os registros se espalham, é difícil saber o saldo atual, quanto se gastou no mês e em quê, e é fácil esquecer ou errar valores. O Financy reúne tudo num só lugar, com saldo, totais do mês e organização por categoria.

## 3. Objetivos do Sistema
**Objetivo principal:** permitir que cada pessoa registre e acompanhe suas receitas e despesas, organizadas por categorias, de forma simples e privada.

**Objetivos específicos**
1. Permitir criar conta e entrar no sistema com segurança.
2. Registrar, editar, consultar e excluir transações.
3. Criar, editar, consultar e excluir categorias para classificar as transações.
4. Mostrar um resumo (saldo, receitas e despesas do mês, transações recentes, categorias).
5. Garantir que ninguém veja ou altere dados de outra pessoa.

## 4. Personas e Perfis de Usuário
| Perfil | Descrição simples | Principais ações no sistema | Permissões básicas |
| --- | --- | --- | --- |
| Visitante | Pessoa sem sessão iniciada | Criar conta; entrar | Acessa apenas as telas de entrada e cadastro |
| Usuário | Pessoa com conta e sessão iniciada | Gerenciar transações e categorias; ver resumo; editar o próprio nome; sair | Acessa somente os próprios dados |

Não existe perfil de administrador na primeira versão.

## 5. Escopo da Primeira Versão

O sistema tem **6 páginas** (Entrar, Cadastro, Dashboard, Transações, Categorias, Perfil) e **2 janelas de formulário** (transação e categoria), como no layout.

### 5.0 Endereços e acesso às páginas
- **Página inicial (`/`):** sem sessão iniciada mostra a tela de entrada; com sessão iniciada mostra o Dashboard. Não existe página de entrada separada.
- **Páginas internas (Transações, Categorias, Perfil):** só abrem com sessão iniciada. Se um visitante digitar o endereço de uma delas, é levado de volta para a tela de entrada, sem ver nenhum dado.
- O Cadastro é a única outra página aberta a visitantes. Quem já tem sessão e abre o Cadastro é levado ao Dashboard.
- A numeração da lista de transações (1, 2, 3…) é a paginação dentro da página Transações, não são endereços.
- Este bloqueio na tela é só conveniência: a proteção real dos dados vale em toda consulta ao servidor (ver regra 7.1).

### 5.1 Conta e acesso
- **Criar conta:** informa nome completo, e-mail e senha. Ao concluir, a pessoa já entra no sistema e vai para o Dashboard.
- **Entrar:** informa e-mail e senha.
- **Lembrar-me:** se marcado, a pessoa continua com a sessão iniciada depois de fechar o navegador; se desmarcado, a sessão termina ao fechar a aba.
- **Sair da conta:** encerra a sessão a partir do Perfil.
- **Recuperar senha:** o link aparece na tela de entrada (como no layout), mas apenas informa "Em breve".
- **Perfil:** mostra nome e e-mail; o nome pode ser alterado; o e-mail aparece bloqueado ("O e-mail não pode ser alterado").

### 5.2 Categorias
- Criar, editar, listar e excluir categorias.
- Cada categoria tem título, descrição (opcional), um ícone (16 opções) e uma cor (7 opções).
- **O título é único por pessoa:** não é possível ter duas categorias com o mesmo título.
- **Sugestões prontas:** a janela "Nova categoria" mostra atalhos com categorias comuns (como Alimentação, Saúde, Lazer, Moradia, Transporte, Compras). Ao clicar em um, título, ícone e cor são preenchidos e a pessoa só confirma; pode alterar antes de salvar. Nada é criado automaticamente. A lista final fica no FSD.
- A tela de categorias mostra: total de categorias, total de transações, categoria mais utilizada e um cartão por categoria com ícone, nome, descrição, quantidade de itens e ações de editar e excluir.
- **Excluir categoria:** ver regra 7.4.

### 5.3 Transações
- Criar, editar, listar e excluir transações.
- Cada transação tem tipo (entrada ou saída), descrição, data, valor e categoria.
- A lista mostra descrição, data, categoria, tipo, valor (com sinal) e ações; 10 por página, com o total de resultados e botões de página.
- Filtros: busca por descrição, tipo, categoria (inclui "Sem categoria") e período (mês e ano). O período abre no mês atual e há uma opção **Limpar** para ver todos os períodos; cada filtro também pode ser limpo individualmente.
- Criar e editar usam a mesma janela (modal), com alternância Despesa/Receita.
- **Excluir transação:** pede confirmação antes de apagar.

### 5.4 Dashboard
- Três cards: saldo total, receitas do mês e despesas do mês.
- Lista das 5 transações mais recentes, com link "Ver todas" e atalho "Nova transação".
- Card de categorias com tag, quantidade de itens e o **saldo da categoria em reais** (entradas menos saídas), com sinal (`+ R$` / `- R$` / `R$ 0,00`) em cinza escuro (decisão de 19/12), e link "Gerenciar".

## 6. Funcionalidades Fora de Escopo
| Item | Motivo |
| --- | --- |
| Redefinir senha por e-mail | Não é requisito do desafio; ficará numa versão futura (branch de extras) |
| Mecanismos avançados de sessão (renovação, armazenamento protegido) | Não exigido; adiado para versão futura |
| Foto de perfil (avatar) | Opcional no enunciado; só em branch de extras |
| Exportar transações e gráficos | Não pedido |
| Design dedicado para celular (telas próprias) | O layout fornecido é só desktop; a primeira versão apenas se adapta a telas pequenas (regra 7.6) |
| Modo escuro e outros idiomas | Não pedido |
| Alterar e-mail e excluir conta | O layout bloqueia o e-mail; exclusão de conta não foi discutida |
| Transações recorrentes, anexos, orçamento mensal | Não pedidos |
| Seletor de itens por página | Fixo em 10, como no layout |
| Rolagem infinita e exportação de dados | Não se aplicam à tela em formato de tabela |

## 7. Regras de Negócio

### 7.1 Privacidade
1. Cada pessoa vê e gerencia apenas as transações e categorias que ela mesma criou.
2. Tentar acessar algo de outra pessoa resulta em "não encontrado", sem revelar que existe.

### 7.2 Conta
1. O e-mail identifica a conta e não pode se repetir.
2. A senha deve ter no mínimo 8 caracteres.
3. A mensagem de erro de entrada é a mesma para e-mail inexistente ou senha incorreta.
4. Apenas o nome pode ser alterado no Perfil.

### 7.3 Transações
1. O valor é sempre positivo; o tipo (entrada ou saída) define se soma ou subtrai.
2. Valores aparecem no formato brasileiro (`R$ 1.234,56`); datas no formato `dd/mm/aa`.
3. Entradas aparecem com `+` e ícone verde; saídas com `-` e ícone vermelho.
4. Ao criar ou editar, a categoria deve ser escolhida entre as categorias existentes da própria pessoa. Se ainda não houver categorias, a pessoa é orientada a criar uma primeiro.
5. A lista é ordenada da data mais recente para a mais antiga.
6. Trocar qualquer filtro volta a lista para a primeira página.

### 7.4 Categorias
1. **Excluir uma categoria que tem transações é permitido, mas as transações não são apagadas**, pois isso mudaria o saldo.
2. Ao pedir a exclusão, o botão fica desativado na hora e abre uma janela de confirmação que explica: (a) a categoria será removida; (b) as N transações ficarão "sem categoria"; (c) elas não serão apagadas e o saldo não muda; (d) para recategorizá-las será preciso editar uma a uma.
3. O botão de confirmar também fica desativado enquanto a exclusão acontece; "Cancelar" continua disponível.
4. Transações sem categoria aparecem com a etiqueta cinza "Sem categoria" e podem ser encontradas pelo filtro "Sem categoria". Ao editar uma delas, a categoria deve ser escolhida.
5. Ícone e cor são escolhidos entre as opções do layout.
6. Duas categorias da mesma pessoa não podem ter o mesmo título; ao tentar, a pessoa vê o aviso junto ao campo.

### 7.5 Cálculos
1. **Saldo total** = todas as entradas menos todas as saídas, de todas as datas, incluindo transações sem categoria.
2. **Receitas e despesas do mês** consideram apenas o mês corrente.
3. Totais por categoria e "categoria mais utilizada" não contam transações sem categoria.
4. **Saldo da categoria** (linha do Dashboard) = entradas menos saídas das transações daquela categoria; uma entrada, como um reembolso, abate os gastos. Mostrado com sinal e cor.

### 7.6 Comportamento da interface (vale para todas as telas)
1. **Todo botão que dispara uma ação (entrar, cadastrar, salvar, excluir, confirmar, sair, aplicar filtro) fica desativado assim que é clicado** e só volta ao normal quando a ação termina, com sucesso ou erro, mostrando indicador de carregamento. Isso evita cliques repetidos.
2. Erros de preenchimento aparecem junto ao campo; falhas gerais aparecem como aviso temporário.
3. Telas sem dados mostram uma mensagem e o botão para criar o primeiro item.
4. **Telas pequenas:** o sistema é construído pensando primeiro na tela pequena e se amplia para o desktop, que segue o layout do Figma. Em celular nada pode quebrar: cartões empilhados, tabela com rolagem lateral, menu compacto, janelas que cabem na tela. Não há design dedicado para celular na primeira versão; se isso se mostrar caro, a adaptação é reduzida.

## 8. Informações que o Sistema Precisa Controlar
| Informação | Para que serve no sistema | Observações importantes |
| --- | --- | --- |
| Usuário | Identifica a pessoa e seus dados | Nome, e-mail (único) e senha; a senha nunca é exibida |
| Categoria | Classificar transações | Título, descrição opcional, ícone e cor; pertence a um usuário |
| Transação | Registrar uma entrada ou saída | Tipo, descrição, data, valor, categoria (pode ficar sem categoria); pertence a um usuário |
| Sessão | Manter a pessoa dentro do sistema | Duração depende de "Lembrar-me" |

## 9. Fluxos Principais de Uso

### Criar conta
1. Visitante abre a tela inicial e escolhe "Criar conta".
2. Informa nome, e-mail e senha (mínimo 8 caracteres).
3. Clica em "Cadastrar" (botão fica desativado com indicador).
4. O sistema valida; se o e-mail já existe, avisa.
5. Em caso de sucesso, a pessoa entra e vê o Dashboard.

### Entrar
1. Informa e-mail e senha e, opcionalmente, marca "Lembrar-me".
2. Clica em "Entrar".
3. Em caso de sucesso, vê o Dashboard; em caso de erro, vê a mensagem única de credenciais inválidas.

### Criar uma categoria
1. Em Categorias, clica "+ Nova categoria".
2. Informa título, descrição (opcional), escolhe ícone e cor e clica "Salvar".
3. A categoria aparece no grid e nos contadores.

### Excluir uma categoria
1. Clica na lixeira da categoria; o botão desativa.
2. Lê o aviso sobre as transações que ficarão sem categoria.
3. Confirma ou cancela; ao confirmar, a categoria some e as transações permanecem como "Sem categoria".

### Registrar uma transação
1. Clica "+ Nova transação" (Dashboard ou Transações).
2. Escolhe Despesa ou Receita; informa descrição, data, valor e categoria; clica "Salvar".
3. A transação aparece na lista e os totais são atualizados.

### Filtrar e navegar nas transações
1. Em Transações, usa busca, tipo, categoria ou período.
2. A lista volta para a página 1 com os resultados e mostra "a a b | N resultados".
3. Navega entre páginas pelos botões.

### Editar ou excluir transação
1. Na lista, clica em editar (abre a janela preenchida) ou na lixeira (pede confirmação).
2. Confirma a ação; a lista e os totais se atualizam.

### Atualizar o Perfil e sair
1. Abre o Perfil pelo avatar, altera o nome e clica "Salvar alterações"; ou clica "Sair da conta".

## 10. Histórias de Usuário
- Como visitante, quero criar uma conta para começar a controlar minhas finanças.
- Como usuário, quero entrar com e-mail e senha e escolher ficar conectado para não repetir o login sempre.
- Como usuário, quero registrar receitas e despesas para saber quanto entra e sai.
- Como usuário, quero editar ou excluir uma transação para corrigir erros.
- Como usuário, quero criar categorias com ícone e cor para classificar meus gastos.
- Como usuário, quero excluir uma categoria sem perder minhas transações nem alterar meu saldo.
- Como usuário, quero filtrar transações por texto, tipo, categoria e mês para encontrar o que preciso.
- Como usuário, quero ver um resumo no Dashboard para entender rapidamente minha situação.
- Como usuário, quero alterar meu nome e sair da conta pelo Perfil.
- Como usuário, quero que ninguém acesse meus dados.

## 11. Critérios de Aceitação
**Conta e acesso**
- [ ] Consigo criar conta com nome, e-mail e senha de 8 ou mais caracteres e já entro no Dashboard.
- [ ] Não consigo criar conta com e-mail já usado nem com senha curta; vejo a mensagem junto ao campo.
- [ ] Consigo entrar; com dados errados vejo uma mensagem única, sem dizer qual dado está errado.
- [ ] Com "Lembrar-me" marcado, continuo dentro ao reabrir o navegador; desmarcado, saio ao fechar a aba.
- [ ] Sair da conta me leva para a tela de entrada, e não consigo voltar às telas internas sem entrar de novo.
- [ ] "Recuperar senha" mostra "Em breve".

**Categorias**
- [ ] Consigo criar, editar, listar e excluir categorias, com ícone e cor.
- [ ] O aviso de exclusão informa quantas transações ficarão sem categoria e que o saldo não muda.
- [ ] Após excluir, as transações continuam existindo como "Sem categoria".

**Transações**
- [ ] Consigo criar, editar, listar e excluir transações; a exclusão pede confirmação.
- [ ] A lista mostra 10 por página, com total de resultados e navegação entre páginas.
- [ ] Os filtros de busca, tipo, categoria (inclusive "Sem categoria") e período funcionam juntos.
- [ ] Valores e datas aparecem no formato brasileiro, com o sinal e a cor corretos.

**Dashboard**
- [ ] O saldo total soma todas as datas; receitas e despesas mostram só o mês atual.
- [ ] Vejo as 5 transações mais recentes e o resumo por categoria.

**Interface e privacidade**
- [ ] Todo botão de ação fica desativado com indicador de carregamento durante a ação.
- [ ] Um usuário não vê nem altera dados de outro.
- [ ] As telas seguem o layout do Figma no desktop e não quebram em tela pequena.
- [ ] Digitar o endereço de uma página interna sem ter sessão leva à tela de entrada.
- [ ] Não consigo criar duas categorias com o mesmo título.

## 12. Consultas, Relatórios e Indicadores
- **Transações:** lista com busca por descrição, filtros por tipo, categoria e período (mês/ano) e paginação de 10 itens. Quem acessa: o próprio usuário.
- **Dashboard:** saldo total, receitas e despesas do mês, 5 transações recentes, resumo por categoria. Ajuda a decidir se o gasto do mês está dentro do esperado.
- **Categorias:** total de categorias, total de transações e categoria mais utilizada.
- Não há relatórios exportáveis na primeira versão.

## 13. Permissões e Segurança Funcional
| Perfil | Pode fazer | Não pode fazer | Observações |
| --- | --- | --- | --- |
| Visitante | Criar conta; entrar; ver o aviso de "Recuperar senha" | Acessar Dashboard, Transações, Categorias ou Perfil | Telas internas redirecionam para a entrada |
| Usuário | Gerenciar as próprias transações e categorias; ver resumo; alterar o próprio nome; sair | Ver ou alterar dados de outra pessoa; alterar o próprio e-mail | Acesso a dados alheios devolve "não encontrado" |

## 14. Limitações da Primeira Versão
- Layout fiel ao Figma apenas em desktop; em telas pequenas o sistema se adapta sem design dedicado. Apenas português do Brasil.
- Sem recuperação de senha funcional.
- Sem foto de perfil, exportações, gráficos ou integrações externas.
- Sem recategorização em lote: transações sem categoria são corrigidas uma a uma.
- Sem perfis de administrador.

## 15. Pontos Pendentes Antes do FSD
Nenhum bloqueia a construção. Serão resolvidos nas Decisões Técnicas ou no FSD, e você confirma ao aprovar este PRD:
1. Limites de tamanho dos textos (nome, descrição, título, descrição da categoria) e limites de valor.
2. Se a data da transação pode ser futura (sugestão: sim, sem restrição).
3. Duração da sessão (sugestão: 7 dias) e comportamento ao expirar (voltar à entrada com aviso).
4. Texto exato das mensagens de erro e dos estados vazio e de carregamento.
5. Se o e-mail diferencia maiúsculas de minúsculas (sugestão: não diferencia).
6. Lista final das categorias sugeridas, com ícone e cor de cada uma.

(Decidido: título de categoria único por pessoa; sugestões prontas no modal; mobile-first sem design dedicado.)

## 16. Resumo Final do PRD
O Financy permite que cada pessoa crie uma conta, entre (com opção de continuar conectada), registre receitas e despesas, organize-as por categorias e acompanhe saldo e totais do mês num Dashboard. Excluir uma categoria nunca apaga transações: elas passam a "Sem categoria". Todo botão de ação fica desativado enquanto a ação acontece. Ficam fora da primeira versão: redefinição de senha por e-mail, avatar, exportações, versão para celular e extras. O PRD está pronto para ir ao próximo passo (Decisões Técnicas) assim que você aprovar e confirmar os pontos pendentes acima.

## Anexo A — Origem de cada item (rastreabilidade)
| Origem | Itens |
| --- | --- |
| **Enunciado (obrigatório)** | Criar conta e entrar; ver/gerenciar só os próprios dados; CRUD de transações e de categorias (back e front); página raiz `/` com entrada (sem sessão) ou Dashboard (com sessão); 6 páginas e 2 janelas; seguir o Figma o mais fielmente possível. Técnicos, fora deste PRD: TypeScript, GraphQL, Prisma, SQLite, React+Vite, CORS, `.env.example`, repo público com `backend/` e `frontend/`, extras em outra branch |
| **Figma (seguir o layout)** | Perfil (nome editável, e-mail bloqueado, sair); cards e listas do Dashboard; filtros; paginação de 10 com "a a b / N resultados"; cards-resumo e grid de categorias; 16 ícones e 7 cores; janelas de transação (Despesa/Receita) e categoria; dica de senha de 8 caracteres; checkbox "Lembrar-me" e link "Recuperar senha"; formatos `R$` e `dd/mm/aa`; cores de entrada e saída |
| **Adição nossa** | Excluir categoria mantendo as transações (com aviso) e "Sem categoria" + filtro; botões desativados em toda ação; "Lembrar-me" funcional; "Recuperar senha" com "Em breve"; cadastro já entra logado; regra do saldo e dos totais do mês; totais por categoria sem as sem-categoria; mensagem única de credenciais; "não encontrado" para dados alheios; confirmação ao excluir transação; ordenação por data; orientar criar categoria antes da transação; estados vazio/erro; valor sempre positivo; título de categoria único; sugestões prontas no modal; bloqueio de páginas internas; mobile-first sem design dedicado |
| **Sugestão (não obrigatória, pendente)** | Data futura permitida; sessão de 7 dias; e-mail sem diferenciar maiúsculas; limites de tamanho; textos das mensagens; lista final das categorias sugeridas |
| **Extra (fora do escopo)** | Seção 6 |
