# Põe na Conta

App web para celular que controla as vendas da lanchonete temporária de um retiro de jovens da igreja: vendas em dinheiro, Pix ou na conta, caixa por turno e cobrança dos devedores pelo WhatsApp.

Leia [spec.md](spec.md) e a etapa atual do [plano.md](plano.md) antes de planejar ou programar. O `spec.md` é a fonte das regras, o `plano.md` traz as tarefas de cada etapa, e este arquivo, o contexto. Se uma decisão mudar, atualize o `spec.md`; ao terminar uma tarefa, marque-a no `plano.md`.

## Situação atual (01/01/2027)

- **Etapa 0 concluída** e no `master` (PR 1).
- **Etapa 1 concluída** (banco, login e permissões) e no `master` (PR 2).
- **Etapa 2 implementada** (eventos, cardápio e participantes) no branch `etapa-2-eventos-cardapio-participantes`, só no computador do usuário. As migrações dela já estão no banco de desenvolvimento. Faltam o PR, o teste do usuário no celular e o merge.
- O login funciona, e o primeiro admin já existe no banco de desenvolvimento. Ainda dizem "Em construção": Vender, Meu turno, Painel e Cobrança. A tela Contas só busca e cadastra; saldo e pagamento vêm na Etapa 4.
- **Visual no código:** as cores ficam em `src/app/tema.css`, com nome pelo papel, e as cores padrão do Tailwind estão desligadas; um teste acusa cor solta e contraste baixo. Os componentes base estão em `src/components/ui/`: use-os antes de criar outros. O `CampoDinheiro` trabalha em centavos.
- **Bordas do celular:** cada tela leva sua cor até a barra de status e a de gestos, com três peças: `themeColor` da área, `FaixaTopo` e o fundo do `body` em `globals.css`. Uma tela com outra cor nas bordas, como a de venda finalizada, precisa das três.
- **Medidas**, num meio-termo escolhido pelo usuário (mais folga ficou grande no Safari; menos, espremido no Chrome do iPhone): texto em 15,5 px, apoio em 14,5 px, títulos de tela em 23 px, cabeçalho e barra de abas com folga mínima de 10 px nas bordas do celular. Campos de digitação ficam em 16 px ou mais, senão o iPhone amplia a tela; áreas de toque, em 44 px ou mais.
- **Acesso às telas:** o `src/proxy.ts` renova a sessão e manda quem não tem login para `/entrar`. O papel é conferido em cada página, com `exigirUsuario` ou `exigirAdmin`, porque o layout não roda de novo ao trocar de tela; um teste unitário acusa a página que esquecer. O admin também usa a área do vendedor.
- **Bloqueio de login:** muitos logins seguidos da mesma rede, inclusive os dos testes, fazem o Supabase recusar todos por alguns minutos (erro 429). Se o `test:rls` ou o `test:e2e` falhar no login, espere antes de repetir. O `src/lib/supabase/buscar.ts` preserva esse erro, para a tela pedir que a pessoa espere.
- **Usuários:** a tela `/admin/usuarios`, aberta pelo perfil do admin, cria, desativa e redefine senha só de vendedores; o admin vem do script. Ela usa a chave secreta (`src/lib/supabase/admin.ts`), que ignora o RLS. Toda ação de servidor começa com `await exigirAdmin()` ou `await exigirUsuario()`; um teste unitário acusa a que esquecer. Ainda não há como trocar a senha do admin; um comando de terminal foi oferecido ao usuário.
- As 18 tabelas existem, com RLS só de leitura: ninguém grava direto. Cada gravação passa por uma função do banco.
- **Funções de gravação:** siga o modelo de `20270101120000_funcoes_eventos.sql`. Elas começam com `privado.exigir_admin()` ou `privado.exigir_usuario()`, recusam por regra com `privado.recusar(mensagem, campo)` e têm a execução tirada de `public` e `anon`. Na ação, `resultadoDoBanco` leva a mensagem ao formulário. Função nova entra na lista de `tests/rls/funcoes.test.ts`, que acusa a que faltar.
- **Id vindo da tela:** o formulário cria o id com `novoId()`, e repetir o envio não grava duas vezes. Os campos são controlados, para um erro não apagar o que foi digitado.
- **Evento nas telas do admin:** Produtos e Participantes mostram o evento ativo ou o do endereço (`?evento=`), aberto pela tela Eventos, no perfil. O aviso de evento de teste fica no `Cabecalho`, que só pode ser usado em Server Components; nos `error.tsx` e `loading.tsx`, use o `CabecalhoVazio`.
- **Teste no celular pela rede:** com o `npm run dev`, abra o endereço "Network" do terminal. O `allowedDevOrigins` libera `192.168.*.*`; em outra rede, a tela abre, mas os botões não respondem. Os campos de data foram corrigidos para o iPhone em `globals.css`, e o usuário confirmou no aparelho em 01/01/2027.
- **Ícones das categorias:** a chave de `src/features/cardapio/icones.tsx` é gravada no banco. Não a renomeie.

**Para retomar, nesta ordem:**

1. Confira se está no branch da Etapa 2 e se há mudanças sem commit (`git fetch` e depois `git status -sb`).
2. Se a Etapa 2 ainda não foi enviada, peça autorização para enviar o branch e abrir o PR. Com o PR aberto, peça o teste no celular. Na prévia, essas telas funcionam, porque não usam a chave secreta.
3. Depois do merge, a Etapa 3 começa em um branch próprio, pela tarefa 3.1 do `plano.md`.
4. O usuário autorizou o merge do PR 2 sem comentar o teste das medidas novas nem do Galaxy S24 Plus. Se ele relatar algo, ajuste. Para o branco embaixo no Galaxy, a opção oferecida foi deixar a barra de abas marrom.

**Pendente do usuário:**

- Etapa 3, até 15/01: chave Pix, recebedor, cidade e banco, digitados no app.
- Etapa 7, até 22/01: cardápio com preços e planilha de participantes.

## Serviços

- **GitHub:** repositório privado `ogabriellino/poe-na-conta-app`. O Actions roda lint, formatação, tipos, testes unitários e build nos PRs e no `master`; enviar um branch sem PR não roda nada. O `gh` não está instalado: abra e edite PRs pelo navegador do app, onde o usuário já está conectado, e confira as verificações por lá. O build do Actions roda sem as variáveis do Supabase: para repetir isso aqui, deixe-as vazias no comando. Leia os cookies antes das variáveis, como em `servidor.ts`.
- **Supabase:** só existe o de desenvolvimento, `poe-na-conta-app-dev`, em `us-east-1`, já ligado à CLI. Migração aplicada não se edita: cria-se outra. Tabelas novas não ganham permissão na API: além da política de RLS, precisam de `GRANT` explícito, inclusive para a chave secreta, que hoje só acessa `perfis`. As funções de apoio do RLS ficam no esquema `privado`, fora da API. O cadastro público está desligado; repita isso no banco de produção. Não rode `supabase config push` com o `config.jsonc` do projeto sem ver o `config diff`: ele difere do Supabase em outros pontos.
- **Netlify:** site `poe-na-conta-app-dev`, plano gratuito, ligado ao GitHub. Tinha 285 créditos em 31/12/2026; o ciclo vai até 28/01/2027.
  - Cada PR gera uma prévia em `https://deploy-preview-<PR>--poe-na-conta-app-dev.netlify.app`. Ela é privada e pede login da Netlify. Tem só as duas variáveis públicas do Supabase; sem a chave secreta, criar, desativar e redefinir senha dão erro nela. Pergunte antes de colocar a chave.
  - O `netlify.toml` cancela as publicações em produção até a Etapa 7. O merge do PR 1 confirmou que a trava funciona e não gasta créditos.
  - O adaptador `@netlify/plugin-nextjs` precisa continuar declarado no `netlify.toml`: sem ele, todas as páginas dão 404.
  - `netlify deploy` falha no Windows ao empacotar o `proxy.ts`. Use as prévias do PR.
  - O login da CLI da Netlify só vale no painel Terminal do app, não nos comandos que o Claude roda por fora dele.
  - Na Etapa 7, o site precisa ser tornado público, ou os vendedores não entram.
- **Região:** o servidor da Netlify fica em `us-east-2`. A leitura do banco levou 46 ms na mediana. Crie o banco de produção em `us-east-2`, não em São Paulo.
- **Resend:** entregou um e-mail com planilha anexa, com o remetente `onboarding@resend.dev`. Sem domínio próprio, só envia ao e-mail do dono da conta.
- **Chaves:** ficam no `.env.local`, já preenchido e fora do Git. O modelo é o `.env.example`. Não mostre os valores.

## Como trabalhar

- Um branch e um PR por etapa, com commits pequenos em português.
- O usuário avança um passo por vez. Faça o que foi pedido, mostre o resultado e pare.
- Peça autorização antes de enviar commits, fazer merge, gastar créditos ou mandar e-mails.

## Comandos

`npm run dev`, `npm run lint`, `npm run format`, `npm run typecheck`, `npm test`, `npm run build` e `npm run test:e2e` (testa a versão compilada, então rode o build antes). O `test:e2e` também cria contas e eventos temporários no Supabase de desenvolvimento: não o rode junto com o `test:rls`. Com a variável `CAPTURAS`, ele guarda imagens das telas na pasta indicada.

`npm run test:rls` testa as permissões no Supabase de desenvolvimento, com contas e dados fictícios que ele cria e apaga no fim, inclusive as sobras de uma execução interrompida. Leva cerca de 70 segundos, usa a CLI já conectada e não roda no Actions. Rode-o quando mudar tabela, política ou função do banco; tabela nova precisa entrar na lista do teste. Se houver um evento ativo, ele o desativa durante o teste e o reativa no fim, ou na execução seguinte, se for interrompido; com um turno aberto, não roda. Para testar uma tela com contas temporárias, use as funções de `tests/rls/banco.ts`.

`npm run admin:criar` cria o primeiro admin e pede a senha no terminal; quem roda é o usuário. O e-mail interno de cada conta é `<usuario>@poe-na-conta.internal`.

Banco: `npm run db:push` aplica as migrações no projeto ligado e `npm run db:tipos` gera `src/lib/supabase/tipos.ts`; não edite esse arquivo à mão. Antes de aplicar, rode `npm run db:push -- --dry-run` e confira se o destino é `poe-na-conta-app-dev`: a CLI o rotula como "production", embora seja o de desenvolvimento. Os dois comandos precisam de `--remote`, já incluído; sem ele, a CLI procura um banco local no Docker.

`cacheComponents` e `partialPrefetching`, que o modelo do Next.js liga por padrão, foram desligados: as telas dependem do login e do saldo atual.

@AGENTS.md

## Prazos

- Pronto para teste com os vendedores: **29/01/2027**
- Retiro: **05/02/2027 a 09/02/2027**

## Pessoas

- **Admin:** o usuário, dono do projeto. É o único que cobra, vê telefones e edita o cardápio.
- **Vendedores:** 2 jovens, em turnos diferentes, pelo celular.
- **Participantes:** cerca de 100. Alguns podem ser menores, por isso a comanda da família pode ficar com um responsável.

## Tecnologia

Next.js com TypeScript, Netlify, Supabase (Postgres e login) e, para o e-mail de backup, Resend. Tudo em planos gratuitos.

O usuário escolheu Next.js com Netlify no lugar da sugestão inicial, React na Cloudflare. Não troque sem perguntar.

Desenvolvimento e testes usam um projeto Supabase na nuvem, separado do de produção. O Docker não está instalado, e o usuário preferiu não usá-lo.

## Design e protótipos

Quadro de Design, privado do usuário: https://claude.ai/artifact/CAPNzuMrTYtybDy77xLUVh

| Conteúdo | Arquivo no quadro |
|---|---|
| **Vendedor e admin, paleta definitiva (Reconectados)** | `VendedorReconectados`, `AdminReconectados` |
| Telas com a paleta definitiva, lado a lado | `TelasReconectados` |
| Vendedor e admin, paleta descartada (Açaí e maracujá) | `Main`, `Admin` |
| Telas com a paleta descartada, lado a lado | `TelasVendedor`, `TelasAdmin` |
| Logo e paleta definitiva | `Logo` |

- O usuário pode editar o quadro à mão. Leia a versão atual antes de mudar algo e não apague os protótipos existentes.
- As referências visuais estão em `design-references/`: telas de PDV e os avatares do retiro "Reconectados" (`Avatar1.png` e `Avatar2.png`).
- **Logo:** o "õ" de "Põe" dentro de uma comanda com a borda picotada, com uma cruz no centro. Aprovada pelo usuário em 30/12/2026; não altere o desenho sem perguntar.
- **Fontes:** Bricolage Grotesque nos títulos e valores; Figtree no resto.
- **Cores:** a tabela da paleta está na seção 4 do `spec.md`. Não use as cores da Açaí e maracujá.
- A pedido do usuário: fundo do login em creme (`#FFF6D9`) com bolinhas amarelas (`#FFCE00`); venda finalizada em amarelo com bolinhas em amarelo-escuro (`#E0A100`); selo "Turno 1 aberto" em amarelo-claro (`#FFF0B8`) com texto café. Não use azul nesses elementos.
- Vermelho e verde indicam estados; não os use como decoração. Não use texto amarelo sobre fundo claro.
- As cores do Reconectados são deste retiro, e o app atende vários eventos. Deixe as cores em variáveis, fáceis de trocar.
- Os logotipos JA e MRNT aparecem em creme no rodapé do login do Reconectados, a pedido do usuário. Vêm dos originais `JA.png` e `mrnt.png`, de `design-references/`; em `public/marca/` ficam só as silhuetas, pintadas com a cor do tema. `Maranata.png` não é usado. A marca "Reconectados" não foi usada; pergunte antes de incluí-la.

**Limites dos protótipos:**

- Nomes, telefones, produtos, preços e vendas são fictícios. Não os use como cardápio real.
- O QR Code e o botão do WhatsApp são simulados, e os dois protótipos não trocam dados.
- Faltam telas para: cancelamentos, retiradas, devoluções por Pix, marcar esgotado pelo vendedor, histórico de vendas, eventos, usuários, configurações e backup. Elas continuam no escopo.
- Em caso de diferença entre protótipo e `spec.md`, vale o `spec.md`.

## Decisões fáceis de errar

- A compra vai para a comanda definida no cadastro, não escolhida na venda. Só o admin troca, e as compras antigas não se movem.
- Quem o vendedor cadastra começa com comanda individual.
- O vendedor vê o saldo da comanda, não o extrato.
- Não é um SaaS para várias igrejas, embora o pedido inicial usasse a palavra. É uma igreja com vários eventos.
- A internet no local é garantida. Não construir modo offline.
- Turnos: 10h às 14h, 14h às 18h e 20h às 23h59. São 3 por dia para 2 vendedores, com só um aberto por vez.
- O dia de uma venda é o dia em que o turno foi aberto.
- A cobrança usa link `wa.me`, com envio manual pelo admin. Não usar API do WhatsApp nem automação.
- O Pix é conferido pelo vendedor. Não há integração com banco.
- Sem estoque, mas os relatórios mostram a **quantidade vendida** de cada produto.
- Nada é apagado: vendas são canceladas, com motivo.
- Venda por Pix cancelada sem participante: quem devolve é o admin, por Pix, a partir de uma lista de pendentes. O vendedor não devolve em dinheiro.
- No caixa esperado, a venda em dinheiro cancelada continua na soma: o dinheiro vira crédito e fica no caixa, ou sai como devolução. Excluí-la descontaria o valor duas vezes.
- Descontos, cortesias e pagamento dividido estão fora do escopo.

## Cuidados

- Cada publicação em produção na Netlify gasta 15 dos 300 créditos mensais, e, sem créditos, todos os sites da conta param. Teste localmente ou em prévias e publique pouco.
- As permissões valem no banco (RLS), não só na tela. Vendedores não podem ler telefones.
- Nunca coloque no repositório telefones, chave Pix, planilhas de participantes, backups ou chaves secretas.

## Preferências

- Conversar com o usuário e escrever a interface em português do Brasil.
