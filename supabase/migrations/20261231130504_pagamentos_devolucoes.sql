-- Pagamentos, devoluções, cobranças e backups (spec, seções 3.5, 3.6, 3.10 e 3.12).

create type public.situacao_devolucao as enum ('pendente', 'feita');
create type public.situacao_backup as enum ('sucesso', 'erro');

create table public.pagamentos (
  id uuid primary key default gen_random_uuid(),
  operacao_id uuid unique,
  evento_id uuid not null references public.eventos (id),
  comanda_id uuid not null,
  venda_id uuid unique,
  turno_id uuid,
  valor_centavos integer not null check (valor_centavos > 0),
  forma public.forma_pagamento not null check (forma <> 'conta'),
  registrado_por uuid not null references public.perfis (id),
  criado_em timestamptz not null default now(),
  cancelado_em timestamptz,
  cancelado_por uuid references public.perfis (id),
  motivo_cancelamento text check (btrim(motivo_cancelamento) <> ''),
  foreign key (evento_id, comanda_id) references public.comandas (evento_id, id),
  foreign key (evento_id, venda_id) references public.vendas (evento_id, id),
  foreign key (evento_id, turno_id) references public.turnos (evento_id, id),
  constraint pagamentos_origem check (
    (venda_id is null and operacao_id is not null)
    or (venda_id is not null and operacao_id is null and turno_id is not null)
  ),
  -- Ao cancelar uma venda paga na hora, o pagamento dela permanece e vira crédito.
  constraint pagamentos_de_venda_nao_cancela check (venda_id is null or cancelado_em is null),
  check (num_nonnulls(cancelado_em, cancelado_por, motivo_cancelamento) in (0, 3))
);
comment on column public.pagamentos.venda_id is 'Preenchido no pagamento gerado por venda à vista com participante.';
comment on column public.pagamentos.turno_id is 'Nulo: registrado pelo admin fora de turno, sem alterar nenhum caixa.';

create index pagamentos_comanda on public.pagamentos (comanda_id, evento_id);
create index pagamentos_turno on public.pagamentos (turno_id, evento_id);

create table public.devolucoes (
  id uuid primary key default gen_random_uuid(),
  operacao_id uuid not null unique,
  evento_id uuid not null references public.eventos (id),
  comanda_id uuid,
  venda_id uuid unique,
  turno_id uuid,
  valor_centavos integer not null check (valor_centavos > 0),
  forma public.forma_pagamento not null check (forma <> 'conta'),
  situacao public.situacao_devolucao not null,
  registrado_por uuid not null references public.perfis (id),
  criado_em timestamptz not null default now(),
  concluido_em timestamptz,
  concluido_por uuid references public.perfis (id),
  foreign key (evento_id, comanda_id) references public.comandas (evento_id, id),
  foreign key (evento_id, venda_id) references public.vendas (evento_id, id),
  foreign key (evento_id, turno_id) references public.turnos (evento_id, id),
  constraint devolucoes_origem check (num_nonnulls(comanda_id, venda_id) = 1),
  constraint devolucoes_pendente_so_pix check (
    situacao = 'feita' or (forma = 'pix' and venda_id is not null)
  ),
  constraint devolucoes_conclusao check (
    num_nonnulls(concluido_em, concluido_por) = case situacao when 'feita' then 2 else 0 end
  )
);
comment on column public.devolucoes.comanda_id is 'Devolução de crédito da comanda.';
comment on column public.devolucoes.venda_id is 'Devolução de venda cancelada sem participante.';
comment on column public.devolucoes.turno_id is 'Em dinheiro, o caixa de onde saiu. Nulo: do bolso do admin, sem alterar nenhum caixa.';

create index devolucoes_comanda on public.devolucoes (comanda_id, evento_id);
create index devolucoes_turno on public.devolucoes (turno_id, evento_id);

-- Separada porque só o admin pode ler. Apagar os dados é apagar a linha.
create table public.contatos_devolucao (
  devolucao_id uuid primary key references public.devolucoes (id),
  nome text not null check (btrim(nome) <> ''),
  chave_pix text not null check (btrim(chave_pix) <> ''),
  whatsapp text not null check (whatsapp ~ '^55[1-9][0-9][0-9]{8,9}$')
);

create table public.cobrancas (
  id uuid primary key default gen_random_uuid(),
  comanda_id uuid not null references public.comandas (id),
  saldo_centavos integer not null check (saldo_centavos > 0),
  cobrado_em timestamptz not null default now(),
  cobrado_por uuid not null references public.perfis (id),
  desfeito_em timestamptz,
  desfeito_por uuid references public.perfis (id),
  check (num_nonnulls(desfeito_em, desfeito_por) in (0, 2))
);

create index cobrancas_comanda on public.cobrancas (comanda_id, cobrado_em);

create table public.backups (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  situacao public.situacao_backup not null,
  erro text,
  check ((situacao = 'erro') = (erro is not null))
);

create index backups_criado_em on public.backups (criado_em);

alter table public.pagamentos enable row level security;
alter table public.devolucoes enable row level security;
alter table public.contatos_devolucao enable row level security;
alter table public.cobrancas enable row level security;
alter table public.backups enable row level security;
