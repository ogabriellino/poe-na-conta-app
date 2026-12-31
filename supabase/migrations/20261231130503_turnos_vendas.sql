-- Turnos, retiradas, vendas e itens (spec, seções 3.2 a 3.4).
-- operacao_id é gerado pela tela: repetir a mesma operação não grava duas vezes.
-- Nada é apagado: o cancelamento preenche os três campos cancelado_em,
-- cancelado_por e motivo_cancelamento.

create type public.forma_pagamento as enum ('dinheiro', 'pix', 'conta');

create table public.turnos (
  id uuid primary key default gen_random_uuid(),
  operacao_id uuid not null unique,
  evento_id uuid not null references public.eventos (id),
  numero smallint not null check (numero between 1 and 3),
  vendedor_id uuid not null references public.perfis (id),
  aberto_em timestamptz not null default now(),
  dia date not null generated always as ((aberto_em at time zone 'America/Sao_Paulo')::date) stored,
  troco_inicial_centavos integer not null check (troco_inicial_centavos >= 0),
  fechado_em timestamptz,
  fechado_por uuid references public.perfis (id),
  esperado_centavos integer,
  contado_centavos integer check (contado_centavos >= 0),
  unique (evento_id, id),
  check (num_nonnulls(fechado_em, fechado_por, esperado_centavos, contado_centavos) in (0, 4)),
  check (fechado_em >= aberto_em)
);
comment on column public.turnos.dia is 'Dia da abertura em São Paulo. É o dia de todas as vendas do turno.';
comment on column public.turnos.esperado_centavos is 'Gravado no fechamento e nunca alterado.';

create unique index turnos_um_aberto on public.turnos (evento_id) where fechado_em is null;
create index turnos_dia on public.turnos (evento_id, dia);

create table public.retiradas (
  id uuid primary key default gen_random_uuid(),
  operacao_id uuid not null unique,
  turno_id uuid not null references public.turnos (id),
  valor_centavos integer not null check (valor_centavos > 0),
  motivo text not null check (btrim(motivo) <> ''),
  registrado_por uuid not null references public.perfis (id),
  criado_em timestamptz not null default now(),
  cancelado_em timestamptz,
  cancelado_por uuid references public.perfis (id),
  motivo_cancelamento text check (btrim(motivo_cancelamento) <> ''),
  check (num_nonnulls(cancelado_em, cancelado_por, motivo_cancelamento) in (0, 3))
);

create index retiradas_turno on public.retiradas (turno_id);

create table public.vendas (
  id uuid primary key default gen_random_uuid(),
  operacao_id uuid not null unique,
  evento_id uuid not null references public.eventos (id),
  turno_id uuid not null,
  forma public.forma_pagamento not null,
  participante_id uuid,
  comanda_id uuid,
  total_centavos integer not null check (total_centavos > 0),
  registrado_por uuid not null references public.perfis (id),
  criado_em timestamptz not null default now(),
  cancelado_em timestamptz,
  cancelado_por uuid references public.perfis (id),
  motivo_cancelamento text check (btrim(motivo_cancelamento) <> ''),
  unique (evento_id, id),
  foreign key (evento_id, turno_id) references public.turnos (evento_id, id),
  foreign key (evento_id, participante_id) references public.participantes (evento_id, id),
  foreign key (evento_id, comanda_id) references public.comandas (evento_id, id),
  constraint vendas_conta_exige_participante check (forma <> 'conta' or participante_id is not null),
  constraint vendas_participante_com_comanda check (num_nonnulls(participante_id, comanda_id) in (0, 2)),
  check (num_nonnulls(cancelado_em, cancelado_por, motivo_cancelamento) in (0, 3))
);
comment on column public.vendas.participante_id is 'Quem consumiu.';
comment on column public.vendas.comanda_id is 'Quem paga, fixado na hora da venda.';

create index vendas_turno on public.vendas (turno_id, evento_id);
create index vendas_participante on public.vendas (participante_id, evento_id);
create index vendas_comanda on public.vendas (comanda_id, evento_id);

create table public.itens_venda (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid not null,
  venda_id uuid not null,
  produto_id uuid not null,
  nome text not null check (btrim(nome) <> ''),
  preco_centavos integer not null check (preco_centavos > 0),
  quantidade integer not null check (quantidade > 0),
  subtotal_centavos integer not null generated always as (preco_centavos * quantidade) stored,
  unique (venda_id, produto_id),
  foreign key (evento_id, venda_id) references public.vendas (evento_id, id),
  foreign key (evento_id, produto_id) references public.produtos (evento_id, id)
);
comment on column public.itens_venda.nome is 'Nome do produto na hora da venda.';
comment on column public.itens_venda.preco_centavos is 'Preço do produto na hora da venda.';

create index itens_venda_produto on public.itens_venda (produto_id, evento_id);

alter table public.turnos enable row level security;
alter table public.retiradas enable row level security;
alter table public.vendas enable row level security;
alter table public.itens_venda enable row level security;
