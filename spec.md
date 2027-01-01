# Põe na Conta: especificação

App web para celular que registra as vendas da lanchonete temporária do retiro de jovens da igreja, controla as contas a pagar e ajuda o admin a cobrar pelo WhatsApp.

- **Status:** decisões fechadas em entrevista e propostas revisadas e aprovadas em 30/12/2026. O andamento está no `CLAUDE.md`.
- **Pronto para teste até:** 29/01/2027
- **Retiro:** 05/02/2027 a 09/02/2027 (5 dias)
- **Público:** cerca de 100 participantes, 2 vendedores e 1 admin

## 1. Resumo das decisões

| Área | Decisão |
|---|---|
| Alcance | Uma única igreja, com vários eventos (um por retiro). Sem cadastro público nem cobrança pelo uso. |
| Acesso | Contas individuais criadas pelo admin. Vendedores não veem telefones nem fazem cobranças. |
| Venda | Produtos e uma única forma de pagamento: dinheiro, Pix ou conta. Cliente obrigatório só na conta. Entrega na hora. |
| Pix | QR Code com a chave do admin e o valor. O vendedor confere o comprovante e finaliza a venda. |
| Comanda | Individual ou da família, centralizada em um responsável. Definida no cadastro; só o admin troca. |
| Conta | Sem limite, com saldo visível. Pagamento parcial a qualquer momento, nunca acima da dívida. |
| Turnos | Três por dia: 10h às 14h, 14h às 18h e 20h às 23h59. Um aberto por vez. Os horários são apenas referência, e não regras. |
| Caixa | Troco inicial, retiradas com motivo e contagem no fechamento. |
| Cancelamento | Com motivo e sem apagar nada. |
| Cardápio | Só o admin edita. O vendedor marca esgotado ou disponível. |
| Participantes | Colados de uma planilha, com família e comanda. O vendedor cadastra na hora. |
| Relatórios | Vendido, recebido e em aberto; quantidade e valor por produto; devedores. |
| Cobrança | Só o admin, ao titular da comanda, por link do WhatsApp com a mensagem pronta. |
| Backup | Automático às 3h, por e-mail, e manual a qualquer momento. |
| Tecnologia | Next.js com TypeScript, Netlify e Supabase, em planos gratuitos. |
| Visual | Logo aprovada e paleta Reconectados: café, amarelo e azul (seção 4). |

### Fora do escopo

Uso sem internet, controle de estoque, custo e lucro, descontos, cortesias, pagamento dividido entre formas, confirmação automática de Pix, fila de preparo, envio automático pelo WhatsApp e cadastro de outras igrejas.

## 2. Perfis e permissões

| Ação | Vendedor | Admin |
|---|:---:|:---:|
| Abrir e fechar o próprio turno | Sim | Sim |
| Fechar o turno de outra pessoa | Não | Sim |
| Registrar venda (exige turno próprio aberto) | Sim | Sim |
| Registrar pagamento de conta durante o próprio turno | Sim | Sim |
| Registrar pagamento de conta fora de turno | Não | Sim |
| Registrar retirada do caixa no próprio turno | Sim | Sim |
| Cancelar venda, pagamento ou retirada do próprio turno aberto | Sim | Sim |
| Cancelar qualquer venda, pagamento ou retirada | Não | Sim |
| Marcar produto como esgotado ou disponível | Sim | Sim |
| Criar produto, mudar preço, organizar categorias | Não | Sim |
| Cadastrar participante na hora, com comanda individual | Sim | Sim |
| Definir responsável e trocar a comanda de um participante | Não | Sim |
| Ver nome do participante e saldo da comanda | Sim | Sim |
| Ver o extrato da comanda | Não | Sim |
| Ver, importar e editar telefones | Não | Sim |
| Cobrar pelo WhatsApp | Não | Sim |
| Ver o resumo do próprio turno | Sim | Sim |
| Ver relatórios e baixar backup | Não | Sim |
| Ver devoluções por Pix pendentes e marcá-las como feitas | Não | Sim |
| Gerenciar eventos, usuários e configurações | Não | Sim |

O vendedor digita o telefone ao cadastrar alguém, ou a chave Pix e o WhatsApp de uma devolução, mas não consegue consultá-los depois.

## 3. Regras de negócio

### 3.1 Eventos

- Cada evento tem participantes, cardápio, turnos, vendas e dívidas próprios.
- Ao criar um evento, o admin pode copiar o cardápio de outro. Os produtos arquivados vão junto, ainda arquivados, e os esgotados voltam como disponíveis.
- O admin pode preparar o cardápio e os participantes de um evento que não está ativo.
- O evento ativo não é trocado com um turno aberto. Depois do primeiro turno, não dá mais para mudar se o evento é de teste.
- Existe um evento de teste para treinar os vendedores, sem misturar números com o real.
- Só um evento fica ativo por vez, e os vendedores trabalham sempre nele. A tela avisa claramente quando é o evento de teste.

### 3.2 Turnos

| Turno | Horário |
|---|---|
| 1 | 10h às 14h |
| 2 | 14h às 18h |
| 3 | 20h às 23h59 |

- São 3 turnos por dia para 2 vendedores. O app não fixa escala: quem abre o turno é o responsável por ele.
- Só pode haver um turno aberto por evento. O próximo só abre depois que o anterior for fechado.
- O app sugere o turno pelo horário atual. Os horários servem de referência e não bloqueiam vendas nem fecham o turno sozinhos, para que um atraso não pare a fila.
- Um turno aberto além do horário final mostra um aviso ao vendedor e ao admin.
- Venda, pagamento ou retirada pertence ao dia em que o turno foi **aberto**, mesmo se passar da meia-noite.

### 3.3 Caixa

- **Abertura:** o vendedor informa o troco inicial.
- **Retirada:** valor e motivo são obrigatórios (por exemplo, "comprar gelo" ou "entregue ao admin"). Retirada lançada errada é cancelada com motivo, com as mesmas permissões do cancelamento de pagamento, e deixa de contar no esperado.
- **Fechamento:** o vendedor conta o dinheiro, e o app mostra esperado, contado e diferença.

```
esperado = troco inicial
         + vendas em dinheiro, inclusive as canceladas
         + pagamentos de conta em dinheiro não cancelados
         - retiradas não canceladas
         - devoluções em dinheiro
```

- A venda em dinheiro cancelada continua na soma: o dinheiro vira crédito e fica no caixa, ou sai como devolução. Excluí-la descontaria o valor duas vezes.
- Pix e vendas na conta aparecem no resumo do turno, mas não entram no dinheiro esperado.
- Pagamentos registrados pelo admin fora de turno abatem a dívida e não alteram nenhum caixa.
- Depois do fechamento, a contagem original não muda. Se o admin cancelar uma venda daquele turno, o ajuste aparece à parte.

### 3.4 Vendas

- Uma venda tem um ou mais produtos, com quantidades, e **uma** forma de pagamento.
- O cliente é obrigatório na conta e opcional em dinheiro e Pix.
- O nome e o preço do produto são gravados na venda. Mudanças posteriores no cardápio não alteram o histórico.
- Produto esgotado não pode ser vendido.
- Na venda em dinheiro, uma calculadora de troco ajuda o vendedor. O valor entregue pelo cliente não é gravado.
- Se o preço mudar enquanto a venda está na tela, o app recusa a venda e mostra o total atualizado.
- Se o cliente quiser pagar só uma parte na hora, o vendedor lança tudo na conta e registra um pagamento parcial em seguida.
- Tocar duas vezes em "confirmar" não pode gerar duas vendas.

### 3.5 Comandas, conta e pagamentos

- **Comanda** é a conta em que as compras são lançadas. Tem um titular, que é quem paga, e pode ser individual ou da família.
- Uma família pode ter uma comanda centralizada em um responsável. Um membro dela pode, ainda assim, ter comanda individual.
- A comanda é definida no cadastro, não na venda. Ao vender, o app só informa o destino: "Vai para a comanda de Maria".
- Só o admin troca a comanda de um participante. As compras já feitas ficam na comanda antiga.
- Cada venda na conta guarda quem consumiu e a comanda que paga.
- O saldo é da comanda como um todo; o pagamento não é ligado a uma compra específica.

```
saldo devedor = compras não canceladas - pagamentos + devoluções
```

- Saldo positivo é dívida; negativo é crédito.
- Pagamentos podem ser em dinheiro ou Pix e parciais. O valor não pode passar da dívida atual.
- Ao escolher um participante na venda, o vendedor vê o nome do titular e o saldo da comanda, não o extrato.
- O crédito abate automaticamente as próximas compras na conta. O admin também pode devolvê-lo, com registro.
- Dinheiro da lanchonete só pode ser devolvido com um turno aberto, e a devolução entra nesse turno, para o caixa bater. Sem turno aberto, o admin devolve por Pix ou do próprio bolso, sem alterar nenhum caixa.

### 3.6 Cancelamentos

- O motivo é obrigatório. Nada é apagado: a venda fica no histórico como cancelada, com autor e horário.
- Para corrigir uma venda, cancela-se e lança-se de novo.

| Venda cancelada | Efeito |
|---|---|
| Na conta | Sai da dívida. Se a comanda já tinha sido paga, a diferença vira crédito dela. |
| Paga na hora, com participante | O valor vira crédito da comanda do participante. |
| Paga em dinheiro, sem participante | O valor é devolvido na hora, em dinheiro, e sai do caixa do turno aberto. |
| Paga por Pix, sem participante | O admin devolve por Pix. Até lá, a devolução fica pendente. |

- **Devolução por Pix pendente:** ao cancelar, é obrigatório informar nome, chave Pix e WhatsApp do cliente. Só o admin vê esses dados. Ele faz o Pix, marca a devolução como feita e pode abrir a conversa no WhatsApp para avisar o cliente.
- O cancelamento de um pagamento lançado errado segue as mesmas permissões e regras de registro: o vendedor cancela só os do próprio turno aberto, e o admin, qualquer um. A dívida volta, e o pagamento em dinheiro sai do esperado do turno.

### 3.7 Produtos

- Campos: nome, categoria, preço, disponível ou esgotado, ativo ou arquivado.
- Tamanhos e sabores são produtos separados: "Açaí 300 ml", "Açaí 500 ml".
- Adicionais pagos são produtos comuns: "Adicional: leite ninho".
- Produto já vendido é arquivado, nunca apagado.

### 3.8 Participantes

- Campos: nome, igreja, id da família, WhatsApp. Todos os campos são obrigatórios, exceto Whatsapp.
- Quem não tem família no retiro recebe um id de família próprio, gerado pelo app (`AUTO-001`).
- O responsável é da mesma família. Ao trocar de responsável, o novo assume a comanda, inclusive o que a família já deve. Ele só sai dela depois de haver outro, se mais alguém a usar.
- O responsável precisa estar cadastrado como participante, mesmo que não vá ao retiro.
- **Importação:** o admin cola linhas de uma planilha. Antes de salvar, o app mostra erros, possíveis duplicados e quem está sem WhatsApp. Com algum erro, nada é importado; os duplicados ficam de fora.
  - Colunas, nesta ordem: nome, igreja, id da família, WhatsApp, responsável e comanda.
  - Responsável: "sim" em quem paga pela família, ou o nome dessa pessoa em cada linha.
  - Comanda: "individual" ou "família". Vazia, a pessoa entra na do responsável da família, se houver; senão, fica com a individual.
- Cadastro na hora: o app sugere nomes parecidos, para evitar duplicatas. A pessoa começa com comanda individual, e só o admin pode colocá-la na de outra.
- Telefones são guardados no formato internacional, só com dígitos (55 + DDD + número).

### 3.9 Pix

- O admin configura a chave, o nome do recebedor, a cidade e o banco. A cidade é exigida pelo QR Code.
- Na venda ou no pagamento por Pix, o app mostra o QR Code e o código copia e cola já com o valor.
- O vendedor confere o comprovante na tela do cliente e confirma. Não há integração com banco.

### 3.10 Cobrança pelo WhatsApp

- Disponível só para o admin, desde o início do evento.
- A lista mostra as comandas com dívida, com o titular, o saldo e a situação "cobrado" ou "não cobrado".
- O destino é o WhatsApp do titular da comanda: o responsável pela família ou o próprio indivíduo.
- O botão abre `https://wa.me/<número>?text=<mensagem>`, e o admin toca em enviar.
- O app não tem como saber se a mensagem foi enviada. Ele marca "cobrado" com data e hora ao tocar no botão, e o admin pode desfazer.
- Sem telefone, ou se a mensagem for longa demais para o link, o admin pode copiar o texto.
- O modelo da mensagem é editável. Exemplo:

```
Olá, {nome}! Segue a sua conta da lanchonete do {evento}:

05/02
2x Mini pizza: R$ 16,00
1x Suco: R$ 5,00

06/02
1x Açaí 300 ml: R$ 12,00

Total: R$ 33,00
Pago: R$ 10,00
Saldo: R$ 23,00

Chave Pix: {chave}

Deus abençoe!
```

Na comanda de família, cada item mostra quem consumiu.

### 3.11 Relatórios

Filtros por dia, turno e vendedor:

- total vendido, separado em dinheiro, Pix e conta;
- total recebido, em dinheiro e Pix, incluindo pagamentos de contas;
- total em aberto;
- **quantidade** e valor vendidos de cada produto, do mais para o menos vendido;
- turnos com esperado, contado, diferença e ajustes;
- comandas com dívida, do maior para o menor saldo.

Vendas canceladas não entram nos totais e têm uma lista própria. Vendido e recebido são números diferentes: a venda na conta conta como vendida no dia, e como recebida só quando for paga.

### 3.12 Backup e dados pessoais

- **Automático:** todo dia às 3h de Brasília (6h UTC), uma planilha com todos os dados vai para o e-mail do admin.
- **Manual:** botão para baixar a mesma planilha.
- Se o envio automático falhar, o admin vê um aviso no app.
- Depois que todas as contas do evento forem quitadas, o admin pode apagar os telefones e os dados das devoluções por Pix já feitas. Os valores permanecem.
- As planilhas enviadas também contêm esses dados e precisam ser apagadas manualmente do e-mail.

## 4. Telas

**Vendedor**
1. Entrar
2. Abrir turno
3. Vender: produtos por categoria, carrinho, pagamento, participante e QR Code
4. Contas: buscar participante, ver saldo da comanda, registrar pagamento, cadastrar
5. Meu turno: vendas, cancelamentos, retiradas, produtos esgotados e fechamento

**Admin**, além das telas acima:

6. Painel e relatórios
7. Devedores, cobrança e devoluções por Pix pendentes
8. Participantes e importação
9. Cardápio
10. Turnos e histórico de vendas
11. Eventos, usuários, Pix, modelo da mensagem e backup
12. Gerenciamento de produtos

A interface é em português do Brasil, pensada primeiro para o celular, com botões grandes e poucos toques por venda.

### Logo

O "õ" de "Põe" dentro de uma comanda com a borda picotada, com uma cruz no centro, em café e amarelo. Aprovada em 30/12/2026. As versões estão na prancha `Logo` do quadro de Design (link no `CLAUDE.md`).

### Paleta

Definitiva: **Reconectados**, com base nos avatares do retiro. Escolhida em 30/12/2026.

| Papel | Cor |
|---|---|
| Cabeçalhos, logo e texto sobre amarelo | `#3D2F2E` (café) |
| Botão principal e aba atual | `#FFCE00` (amarelo) |
| Filtros e opções selecionados | `#005BBF` (azul) |
| Fundo das telas | `#F5F5F4` |
| Fundo do login | `#FFF6D9` (creme), com bolinhas `#FFCE00` |
| Fundo da venda finalizada | `#FFCE00`, com bolinhas `#E0A100` |
| Selo do turno aberto | `#FFF0B8`, com texto `#3D2F2E` |
| Dívida | `#C42B47` (vermelho) |
| Recebido e produto disponível | `#1B7048` (verde) |

- Vermelho e verde indicam estados; não usar como decoração.
- Não usar texto amarelo sobre fundo claro.
- Produtos aparecem com o ícone da categoria, sem fotos.
- As cores ficam em variáveis no código, para facilitar a troca em outros retiros.

## 5. Arquitetura

- **Next.js com TypeScript** na **Netlify**
- **Supabase**: Postgres e autenticação
- **Resend**: e-mail do backup
- **Agendamento**: Netlify Scheduled Functions

### Requisitos técnicos

- Permissões aplicadas no banco (RLS), não só na tela.
- Telefones e dados de devolução por Pix em tabelas separadas, legíveis apenas pelo admin.
- Vendas, pagamentos, cancelamentos e fechamentos gravados por funções transacionais no banco, que calculam os totais com os preços do banco.
- Identificador único por operação, para evitar lançamentos duplicados.
- Restrição no banco para garantir um só turno aberto por evento.
- Valores em centavos, como números inteiros.
- Datas gravadas em UTC e exibidas em `America/Sao_Paulo`.
- Cadastro público desativado. Login por usuário e senha; o admin cria contas e redefine senhas.
- Chaves secretas só no servidor, em variáveis de ambiente.

### Modelo de dados inicial

Pode ser ajustado durante a construção.

| Tabela | Conteúdo |
|---|---|
| `perfis` | usuário, nome, papel (admin ou vendedor), ativo |
| `eventos` | nome, datas, teste, ativo, modelo da mensagem |
| `configuracoes_pix` | chave, recebedor, cidade, banco |
| `categorias`, `produtos` | cardápio do evento |
| `familias` | evento, id da família |
| `comandas` | evento, titular, família opcional (no máximo uma por família) |
| `participantes` | evento, nome, igreja, família e comanda atual |
| `contatos` | WhatsApp do participante (só admin) |
| `turnos` | período, vendedor, dia, abertura, troco, fechamento, esperado, contado |
| `retiradas` | turno, valor, motivo, dados de cancelamento |
| `vendas`, `itens_venda` | venda, forma de pagamento, participante opcional, comanda que paga, itens com nome e preço gravados, dados de cancelamento |
| `pagamentos` | comanda, valor, forma, turno opcional, dados de cancelamento |
| `devolucoes` | comanda ou venda, valor, forma, turno opcional, situação (pendente ou feita) |
| `contatos_devolucao` | nome, chave Pix e WhatsApp de devoluções por Pix sem participante (só admin) |
| `cobrancas` | comanda, data, saldo cobrado |
| `backups` | data, situação, erro |

Para o saldo fechar, uma venda à vista com participante gera também um pagamento no mesmo valor. Os relatórios não podem contar esse recebimento duas vezes.

## 6. Limites dos planos gratuitos

Consultados em 30/12/2026. Conferir de novo antes de publicar.

| Serviço | Limite | Consequência |
|---|---|---|
| Netlify | 300 créditos por mês; 15 por publicação em produção | No máximo 20 publicações por mês, menos o consumo do site. Testar localmente e em prévias. |
| Netlify | Sem créditos, todos os sites da conta pausam até o ciclo seguinte | Durante o retiro, publicar só correções urgentes. |
| Netlify | Função agendada roda por até 30 segundos, em UTC, só na versão publicada | O backup precisa ser rápido. |
| Supabase | 500 MB; pausa após 1 semana sem atividade | Espaço de sobra. Baixar o backup ao fim do retiro. |
| Supabase | Sem backup no plano gratuito | Motivo do backup diário próprio. |
| Resend | 100 e-mails por dia | O app usa 1 por dia. |

Fontes: [Netlify, créditos](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/), [Netlify, funções agendadas](https://docs.netlify.com/build/functions/scheduled-functions/), [Netlify, uso comercial](https://www.netlify.com/blog/introducing-netlify-free-plan.md), [Supabase, preços](https://supabase.com/pricing.md), [Resend, limites](https://resend.com/docs/knowledge-base/account-quotas-and-limits), [WhatsApp, link](https://faq.whatsapp.com/5913398998672934/).

## 7. Pendências

**Do admin**
- [ ] Lista de produtos, com tamanhos e preços
- [ ] Planilha de participantes
- [ ] Chave Pix, nome do recebedor, cidade e banco (configurar no app, não guardar no repositório)
- [x] Cores e logo do app: paleta Reconectados e logo aprovadas (30/12/2026)
- [x] Arquivos originais dos logotipos JA e MRNT, em PNG grande (31/12/2026)
- [x] Contas na Netlify, no Supabase e no Resend (31/12/2026)
- [x] Informar se a conta da Netlify já tem outros sites: não tem (31/12/2026)
- [x] Revisar as propostas da especificação (30/12/2026)

**Técnicas**
- [x] Testar o envio do Resend com anexo: entregue (31/12/2026). Sem domínio verificado, ele só envia ao e-mail do dono da conta, que por isso deve ser o que recebe o backup
- [ ] Testar o tamanho máximo da mensagem no link do WhatsApp em Android e iPhone
- [x] Testar o Next.js 16 em uma prévia da Netlify, incluindo `proxy.ts` (31/12/2026)
- [ ] Testar o QR Code Pix com aplicativos de bancos diferentes

## 8. Ordem de construção

1. Projeto, banco, login e permissões
2. Eventos, cardápio e participantes com importação
3. Turnos, caixa, vendas e Pix
4. Contas, pagamentos e cancelamentos
5. Relatórios e cobrança pelo WhatsApp
6. Backup automático e manual
7. Publicação, evento de teste e treino com os vendedores até 29/01/2027

## 9. Critérios de aceite

- Um vendedor registra uma venda na conta pelo celular, e o saldo da comanda é atualizado.
- Com dívida de R$ 40,00, um pagamento de R$ 25,00 deixa R$ 15,00; um pagamento de R$ 50,00 é recusado.
- Cancelar uma venda por Pix sem participante cria uma devolução pendente, cuja chave Pix e WhatsApp só o admin consegue ler.
- Um segundo turno não abre enquanto houver outro aberto.
- O fechamento calcula corretamente o esperado com venda em dinheiro, pagamento de conta, retirada e cancelamento.
- Mudar o preço de um produto não altera vendas anteriores.
- Um vendedor não consegue ler telefones nem cancelar vendas alheias, mesmo acessando o banco diretamente com a própria conta.
- O relatório mostra a quantidade vendida de cada produto por dia, turno e vendedor.
- A cobrança abre a conversa certa, com itens por dia, pagamentos, saldo e chave Pix.
- O backup das 3h chega por e-mail, e a planilha abre com todos os dados.
- A compra de um membro cai na comanda da família; a de um membro com comanda individual não a afeta.
- Trocar a comanda de um participante não move as compras antigas.
- Cancelar uma retirada corrige o dinheiro esperado do turno.
- Nenhum dado do evento de teste aparece no evento real.
