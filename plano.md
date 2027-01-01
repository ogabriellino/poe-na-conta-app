# Plano de implementação: Põe na Conta

Aprovado pelo usuário em 30/12/2026. O `spec.md` é a fonte das regras, este arquivo traz as tarefas, e o `CLAUDE.md` diz em que ponto o trabalho está. Marque cada tarefa ao terminar.

Este plano segue a ordem da seção 8 do `spec.md`, em 8 etapas. Cada etapa termina com algo que funciona e foi testado.

## Arquitetura

- **App:** Next.js 16 (App Router), TypeScript estrito, Tailwind 4, Radix UI, Lucide e Zod. Os componentes base são próprios, em `src/components/ui/`, e os formulários usam Server Actions com `useActionState`.
- **Leitura:** Server Components, com a sessão do usuário (o RLS vale sempre).
- **Escrita:** Server Action valida com Zod e chama uma função transacional do Postgres. Nenhuma tela grava direto em tabela financeira.
- **Chave secreta do Supabase:** só em módulos `server-only`, para gerenciar usuários e gerar o backup. Usar as chaves novas (`sb_publishable_`/`sb_secret_`), pois as antigas serão descontinuadas no início de 2027.

```
supabase/migrations/     tabelas, RLS e funções (SQL versionado)
src/app/(auth)/entrar
src/app/(vendedor)/      vender, contas, meu-turno, perfil
src/app/(admin)/admin/   painel, devedores, participantes, cardapio, turnos, vendas, usuarios, eventos, configuracoes
src/features/<dominio>/  componentes, actions, queries e schemas de cada domínio
src/lib/                 dinheiro, datas, telefone, pix, whatsapp, supabase
src/components/ui/       componentes visuais sem regra de negócio
netlify/functions/       backup-diario
tests/unit, tests/rls, tests/e2e
```

### Modelo de dados: diferenças em relação ao spec

- `familias` (evento, código) e **`comandas`** (evento, titular, família opcional; no máximo uma por família).
- `participantes` ganha `igreja`, `familia_id` e `comanda_id` (a comanda **atual**).
- `vendas` guarda `participante_id` (quem consumiu) **e** `comanda_id` (quem paga, fixado na hora). `pagamentos`, `devolucoes` de crédito e `cobrancas` apontam para a comanda.
- `contatos` guarda só o WhatsApp do participante. O destino da cobrança é o contato do titular.
- `retiradas` ganha dados de cancelamento.

### Regras que o banco garante

- **Esperado do caixa** = troco + vendas em dinheiro do turno, **inclusive canceladas** + pagamentos avulsos em dinheiro não cancelados − retiradas não canceladas − devoluções em dinheiro. A venda cancelada continua na soma porque o dinheiro ou vira crédito e permanece no caixa, ou sai como devolução. Excluí-la descontaria o valor duas vezes.
- **Recebido** = pagamentos não cancelados (incluindo os gerados por venda à vista com participante) + vendas à vista sem participante não canceladas. Assim nada conta em dobro. As devoluções aparecem em linha própria.
- Pagamento gerado por uma venda só é desfeito cancelando a venda.
- **Ajuste pós-fechamento** = esperado recalculado − esperado gravado. O valor gravado nunca muda.
- Índices únicos parciais: um turno aberto por evento e um evento ativo. Não se troca o evento ativo com turno aberto.
- `operacao_id` (UUID) único por operação: repetir a chamada devolve o mesmo resultado.
- Bloqueio de linha na comanda (pagamento) e no turno (venda e fechamento), para ações simultâneas.
- A venda envia o total visto na tela. Se o preço mudou, o banco recusa e a tela atualiza, evitando um QR com valor errado.
- Funções `SECURITY DEFINER` com `search_path` vazio, checagem de papel e de usuário ativo, e sem execução para `anon`.

### Visual

A fonte é o que está aprovado: **seção 4 do `spec.md`** (logo e paleta), **`CLAUDE.md`** (fontes, medidas e regras de uso) e o quadro de Design (`VendedorReconectados`, `AdminReconectados` e `Logo`).

| Papel | Cor |
|---|---|
| Cabeçalhos, logo e texto sobre amarelo | `#3D2F2E` café |
| Botão principal e aba atual | `#FFCE00` amarelo |
| Filtros e opções selecionados | `#005BBF` azul |
| Fundo das telas | `#F5F5F4` |
| Fundo do login | `#FFF6D9`, com bolinhas `#FFCE00` |
| Venda finalizada | `#FFCE00`, com bolinhas `#E0A100` |
| Selo do turno aberto | `#FFF0B8`, com texto `#3D2F2E` |
| Dívida / recebido e disponível | `#C42B47` / `#1B7048`, só como estado |

- **Logo:** o "õ" na comanda picotada com a cruz, usado sem alterar o desenho: versão normal em fundo claro ou amarelo, versão clara em fundo café, e ícone do app.
- **Fontes:** Bricolage Grotesque em títulos e valores; Figtree no resto. Servidas pelo próprio app (`next/font`).
- **Cores em variáveis CSS** com nome por papel, em um único arquivo, para trocar em outros retiros. Nenhuma cor solta nos componentes.
- **Telas:** seguir os protótipos, incluindo a navegação inferior com Vender, Contas e Meu turno. As telas que faltam neles (cancelamentos, retiradas, devoluções, esgotados, histórico, eventos, usuários, configurações e backup) usam os mesmos componentes.
- Em diferença entre protótipo e spec, vale o spec. A paleta "Açaí e maracujá" foi descartada, e a marca "Reconectados" não entra sem a sua autorização.

---

## Etapa 0: Preparação e riscos técnicos

- [x] 0.1 Atualizar `spec.md` e `CLAUDE.md` com as decisões do plano.
- [x] 0.2 Criar o projeto Next.js, com ESLint, Prettier, Vitest, Playwright e `.env.example`; `.gitignore` cobrindo `.env*`, planilhas e backups.
- [x] 0.3 Configurar GitHub Actions: lint, tipos, testes unitários e build em jobs paralelos.
- [x] 0.4 Ligar o Supabase de desenvolvimento; confirmar que `db push` e a geração de tipos funcionam sem Docker.
- [x] 0.5 Publicar uma **prévia** na Netlify: validar Next.js 16 (incluindo `proxy.ts`) e medir a demora entre Netlify e Supabase. Isso define a região do banco de produção.
- [x] 0.6 Enviar um e-mail de teste do Resend com anexo. A documentação indica que o remetente de teste só envia ao e-mail do dono da conta, então ela deve ser criada com o e-mail que receberá o backup.

**Concluída em 31/12/2026.** Resultados no `CLAUDE.md`.

## Etapa 1: Banco, login e permissões

- [x] 1.0 Remover o que era provisório: página `/diagnostico`, `src/proxy.ts` atual e, em uma migração nova, a função `diagnostico` do banco.
- [x] 1.1 Migrações de tabelas, restrições, índices e valores em centavos (inteiros).
- [x] 1.2 RLS em todas as tabelas; `contatos` e `contatos_devolucao` legíveis só pelo admin.
- [x] 1.3 Login por usuário e senha (e-mail interno gerado a partir do usuário), cadastro público desligado, script para criar o primeiro admin.
- [x] 1.4 Proteção de rotas por papel e layouts de vendedor e admin.
- [x] 1.5 Exportar a logo do quadro de Design para `public/` (símbolo, versão clara e ícones do app); tema com as variáveis de cor e as fontes; componentes base (botão, campo, campo de dinheiro, cartão, diálogo, gaveta, aviso) e estados de carregamento, vazio e erro.
- [x] 1.6 Tela de usuários: criar, desativar e redefinir senha.
- [x] 1.7 Testes de RLS com contas reais de vendedor, admin, usuário desativado e anônimo.

**Pronto quando:** um vendedor, acessando o banco direto com a própria conta, não lê telefones nem grava em tabelas financeiras. Atendido: `npm run test:rls`.

**Concluída em 31/12/2026, no PR 2.** Conferência final:

- [x] Cores nas bordas da tela conferidas pelo usuário no Safari do iPhone 13.
- [x] Enviar ao PR 2 o ajuste de fontes e folgas e a mensagem de login bloqueado.
- [ ] Retorno do usuário sobre o teste nos celulares (não impede a Etapa 2): fontes e folgas no iPhone 13 (Safari e Chrome); tudo, inclusive as cores nas bordas, no Galaxy S24 Plus.
- [x] Merge do PR 2, com a autorização do usuário.

## Etapa 2: Eventos, cardápio e participantes

- [ ] 2.1 Eventos: criar, ativar, marcar como teste, copiar cardápio; faixa visível no evento de teste. Ajustar o `test:rls`, que hoje não roda com um evento ativo.
  - **Já existe no banco:** a tabela `eventos` (nome, início, fim, teste, ativo, modelo da mensagem) e o índice que permite um só evento ativo. O admin lê todos; o vendedor, só o ativo, por `privado.evento_atual()`. Nenhum evento foi criado ainda.
  - **Falta:** as funções de gravação, que serão as primeiras do app e o modelo das próximas. Elas ficam no esquema `public`, para a API alcançá-las, com as regras de "Regras que o banco garante". O Postgres libera a execução de função nova para todos: tire de `public` e `anon` e conceda só a `authenticated`.
  - **Ativar** troca o evento ativo em uma única transação e é recusado se houver turno aberto.
  - **Copiar cardápio** leva categorias e produtos para o evento novo, com ids novos. Confirmar com o usuário se os arquivados ficam de fora e se os esgotados voltam como disponíveis.
  - **Tela:** o protótipo não a tem. Siga o modelo da de usuários (`src/features/usuarios/`), com entrada pelo perfil do admin. A faixa do evento de teste aparece nas duas áreas.
- [ ] 2.2 Cardápio: categorias com ícone e ordem; produtos com preço, esgotado e arquivado.
- [ ] 2.3 Participantes, famílias e comandas: cadastro, edição, definir responsável e trocar comanda.
- [ ] 2.4 Cadastro na hora pelo vendedor, com sugestão de nomes parecidos (sem diferenciar acentos).
- [ ] 2.5 Importação por colagem: nome, igreja, família, WhatsApp, responsável e comanda; prévia com erros, duplicados e sem WhatsApp; gravação tudo ou nada.
- [ ] 2.6 Normalização de telefone (55 + DDD + número), com testes.

**Pronto quando:** 100 participantes fictícios são importados com famílias e comandas corretas.

## Etapa 3: Turnos, vendas e Pix

- [ ] 3.1 Abrir turno (sugestão pelo horário, troco inicial) e aviso de turno além do horário.
- [ ] 3.2 Função `registrar_venda`: preços do banco, itens gravados com nome e preço, produto esgotado recusado e repetição segura.
- [ ] 3.3 Tela Vender: busca, categorias, produtos, carrinho e total sempre visível.
- [ ] 3.4 Pagamento em dinheiro, com calculadora de troco (o valor entregue não é gravado).
- [ ] 3.5 Venda na conta: buscar participante, mostrar a comanda de destino e o saldo.
- [ ] 3.6 Pix: configuração, geração do código copia e cola (padrão BR Code, com CRC) e QR Code; confirmação manual do vendedor.
- [ ] 3.7 Retiradas, resumo do turno e fechamento com esperado, contado e diferença.
- [ ] 3.8 Marcar produto como esgotado ou disponível.

**Pronto quando:** um turno completo é feito no celular, e o QR abre com o valor certo em bancos diferentes.

## Etapa 4: Contas, pagamentos e cancelamentos

- [ ] 4.1 `registrar_pagamento`: parcial, nunca acima da dívida; fora de turno só para admin.
- [ ] 4.2 Tela Contas: busca, saldo (dívida, quitado ou crédito) e pagamento.
- [ ] 4.3 `cancelar_venda` com os quatro casos da seção 3.6 do spec.
- [ ] 4.4 Dinheiro sem turno aberto: o admin escolhe Pix ou o próprio bolso, sem mexer em nenhum caixa.
- [ ] 4.5 Cancelar pagamento e retirada, com motivo.
- [ ] 4.6 Devoluções por Pix pendentes: coleta dos dados pelo vendedor e tela do admin para concluir e avisar o cliente.
- [ ] 4.7 Devolução de crédito pelo admin.
- [ ] 4.8 Ajustes pós-fechamento e histórico de turnos e vendas do admin.

**Pronto quando:** os testes de saldo e caixa cobrem cada combinação de forma de pagamento, participante e turno.

## Etapa 5: Relatórios e cobrança

- [ ] 5.1 Consultas no banco com filtros de dia, turno e vendedor; o dia é o da abertura do turno (fora de turno, a data em São Paulo).
- [ ] 5.2 Painel: vendido, recebido, em aberto e devoluções.
- [ ] 5.3 Produtos por quantidade e valor; turnos; lista de canceladas.
- [ ] 5.4 Devedores por comanda, com filtro de cobrado e não cobrado.
- [ ] 5.5 Mensagem editável: itens por dia, pagamentos, saldo e chave Pix. Em comanda de família, os itens mostram quem consumiu.
- [ ] 5.6 Botão do WhatsApp, marcar e desfazer "cobrado", copiar texto quando faltar telefone ou a mensagem for longa.

**Pronto quando:** os totais batem com uma planilha calculada à mão, e o link abre a conversa certa em Android e iPhone.

## Etapa 6: Backup e dados pessoais

- [ ] 6.1 Gerador único da planilha (uma aba por tabela), usado pelo botão e pelo envio automático.
- [ ] 6.2 Função agendada `0 6 * * *` (3h em Brasília), registrando sucesso ou erro em `backups`.
- [ ] 6.3 Aviso no app se houver erro **ou** se não houver backup com sucesso nas últimas 26 horas, o que cobre o agendamento que nem rodou.
- [ ] 6.4 Apagar telefones e dados de devoluções feitas, liberado só sem dívidas nem devoluções pendentes, com confirmação.

**Pronto quando:** a planilha com volume de um retiro inteiro é gerada e enviada bem abaixo do limite de 30 segundos.

## Etapa 7: Publicação e treino

- [ ] 7.1 Revisão de segurança e de acessibilidade (contraste, foco, toque mínimo de 44 px) e comparação das telas com os protótipos.
- [ ] 7.2 Criar o Supabase de produção em `us-east-2` (perto do servidor da Netlify), tirar do `netlify.toml` a trava de publicação, tornar o site público, aplicar as migrações e configurar as variáveis na Netlify.
- [ ] 7.3 Uma publicação em produção (15 créditos) e verificação do backup real às 3h.
- [ ] 7.4 Evento de teste para o treino; evento real com cardápio e participantes.
- [ ] 7.5 Guia de uma página para os vendedores; ensaio de turno completo em celulares reais.
- [ ] 7.6 Correções reunidas em poucas publicações. Durante o retiro, só urgências.

---

## Boas práticas em todas as etapas

- Um branch e um PR por etapa, com commits pequenos. Migração aplicada nunca é editada: cria-se outra.
- Regra financeira fica no banco, e cálculo puro (Pix, telefone, mensagem, dinheiro) em `src/lib`, testado sem tela.
- Testes escritos junto com a regra, principalmente nas Etapas 3 e 4.
- Interface em português, dados fictícios nos testes, nenhum telefone ou chave em logs ou no repositório.

## O que preciso de você

| Item | Necessário para | Data limite |
|---|---|---|
| Chave Pix, recebedor, banco e cidade (digitados no app) | teste do QR, Etapa 3 | 15/01 |
| Lista de produtos com preços | Etapa 7 | 22/01 |
| Planilha de participantes, com família e responsável | Etapa 7 | 22/01 |
| Celulares Android e iPhone e 2 ou mais bancos para teste | Etapas 3 e 5 | 22/01 |
| Vendedores disponíveis para o treino | Etapa 7 | a partir de 29/01 |

**Tempo:** estimo algumas horas do meu trabalho para as Etapas 0 a 6, a maior parte em testes e correções. O calendário depende mais das contas, dos testes em celulares e das suas revisões. Se apertar, o que pode ficar para depois de 29/01 sem parar a venda: 6.4 e a edição do modelo de mensagem (5.5). O backup não deve ser adiado.

## Verificação

- **Unitários (Vitest):** dinheiro, datas perto da meia-noite, telefone, Pix com CRC conhecido, mensagem e leitura da importação.
- **Banco (Vitest com `supabase-js`, contas reais):** RLS, saldo, caixa, repetição da mesma operação, dois pagamentos simultâneos e dois turnos simultâneos. A suíte só roda no projeto de desenvolvimento e recusa a URL de produção.
- **Ponta a ponta (Playwright, tela de 390 px):** abrir turno, vender nas três formas, pagar, cancelar, fechar e cobrar.
- **Execução:** lint, tipos, unitários e build rodam em paralelo. Banco e ponta a ponta dividem o mesmo banco e o único evento ativo, então rodam um após o outro.
- **Aceite:** os 11 critérios da seção 9 do spec viram uma lista de conferência. Somam-se quatro: compra de um membro cai na comanda da família; membro individual não afeta a família; trocar de comanda não move compras antigas; cancelar retirada corrige o esperado.
- **Manual:** QR em bancos diferentes, tamanho máximo do link do WhatsApp e planilha aberta no Excel.
