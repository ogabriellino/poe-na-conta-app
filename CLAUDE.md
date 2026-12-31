# Põe na Conta

App web para celular que controla as vendas da lanchonete temporária de um retiro de jovens da igreja: vendas em dinheiro, Pix ou na conta, caixa por turno e cobrança dos devedores pelo WhatsApp.

Leia [spec.md](spec.md) antes de planejar ou programar. Ele é a fonte das regras; este arquivo traz só o contexto. Se uma decisão mudar, atualize o `spec.md`.

## Situação atual (31/12/2026)

- A entrevista de requisitos terminou, e as propostas foram revisadas e aprovadas. As decisões estão no `spec.md`.
- Há protótipos clicáveis do vendedor e do admin e a logo no quadro de Design (veja "Design e protótipos").
- **Paleta definitiva: Reconectados**, escolhida pelo usuário em 30/12/2026.
- **Plano de implementação aprovado** em 30/12/2026: 8 etapas (0 a 7), na ordem da seção 8 do spec, com um branch e um PR por etapa.
- **Etapa 0 concluída** em 31/12/2026, no branch `etapa-0-preparacao` (PR 1). Próxima: Etapa 1, em um branch novo, depois do merge. Feitas: 0.1 (spec), 0.2 (projeto Next.js e ferramentas), 0.3 (GitHub Actions, verificado no PR 1) e 0.4 (Supabase de desenvolvimento).
- 0.5 concluída: cada PR gera uma prévia em `https://deploy-preview-<PR>--poe-na-conta-app-dev.netlify.app`, com leitura do banco e `proxy.ts` funcionando. As variáveis públicas do Supabase valem só para prévias.
- As prévias são privadas: pedem login da Netlify. Na Etapa 7, o site de produção precisa ser tornado público, ou os vendedores não entram.
- O servidor da Netlify fica em `us-east-2`. A leitura do banco de desenvolvimento (`us-east-1`) levou 46 ms na mediana de 20 aberturas. Crie o banco de produção em `us-east-2`, ou em `us-east-1` se não houver; um banco em São Paulo ficaria longe do servidor.
- O adaptador `@netlify/plugin-nextjs` está declarado no `netlify.toml`, com versão fixa. Sem ele, todas as páginas dão 404. No Windows, `netlify deploy` falha ao empacotar o `proxy.ts`: use as prévias do PR.
- O `netlify.toml` cancela as publicações em produção até a Etapa 7. A página `/diagnostico`, o `src/proxy.ts` atual e a função `diagnostico` do banco são provisórios e saem na Etapa 1.
- 0.6: o Resend entregou um e-mail com planilha anexa em 31/12/2026, com o remetente `onboarding@resend.dev`, sem domínio próprio. O usuário confirmou que recebeu e abriu a planilha.
- O banco de desenvolvimento é o projeto `poe-na-conta-app-dev`, na região `us-east-1`. Só tem a extensão `unaccent`. O cadastro público ainda está ligado e deve ser desligado na Etapa 1.
- As telas do app ainda não existem: a página inicial é provisória. Paleta, fontes e logo entram na Etapa 1.

## Comandos

`npm run dev`, `npm run lint`, `npm run format`, `npm run typecheck`, `npm test`, `npm run build` e `npm run test:e2e` (testa a versão compilada, então rode o build antes).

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
- As referências visuais estão em `design-references/`: telas de PDV e os avatares do retiro "Reconectados" (`Avatar1.png` e `Avatar2.png`). `deprecated/` guarda exportações antigas; não use como referência.
- **Logo:** o "õ" de "Põe" dentro de uma comanda com a borda picotada, com uma cruz no centro. Aprovada pelo usuário em 30/12/2026; não altere o desenho sem perguntar.
- **Fontes:** Bricolage Grotesque nos títulos e valores; Figtree no resto.
- **Cores:** a tabela da paleta está na seção 4 do `spec.md`. Não use as cores da Açaí e maracujá.
- A pedido do usuário: fundo do login em creme (`#FFF6D9`) com bolinhas amarelas (`#FFCE00`); venda finalizada em amarelo com bolinhas em amarelo-escuro (`#E0A100`); selo "Turno 1 aberto" em amarelo-claro (`#FFF0B8`) com texto café. Não use azul nesses elementos.
- Vermelho e verde indicam estados; não os use como decoração. Não use texto amarelo sobre fundo claro.
- As cores do Reconectados são deste retiro, e o app atende vários eventos. Deixe as cores em variáveis, fáceis de trocar.
- Os logotipos JA e MRNT aparecem em creme no rodapé do login do Reconectados, a pedido do usuário. Foram extraídos do `Avatar2.png`, em baixa resolução: para o app, use os originais. `JA.png` e `Maranata.png` já estão em `design-references/`, mas confirme com o usuário, pois o segundo traz "MARANATA" e o protótipo usa "MRNT". A marca "Reconectados" não foi usada; pergunte antes de incluí-la.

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
