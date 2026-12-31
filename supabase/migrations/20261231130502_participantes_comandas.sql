-- Famílias, comandas, participantes e telefones (spec, seções 3.5 e 3.8).

create table public.familias (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid not null references public.eventos (id),
  codigo text not null check (btrim(codigo) <> ''),
  unique (evento_id, id),
  unique (evento_id, codigo)
);

create table public.comandas (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid not null references public.eventos (id),
  titular_id uuid not null,
  familia_id uuid,
  criado_em timestamptz not null default now(),
  unique (evento_id, id),
  foreign key (evento_id, familia_id) references public.familias (evento_id, id)
);
comment on column public.comandas.titular_id is 'Quem paga e recebe a cobrança.';
comment on column public.comandas.familia_id is 'Nulo: comanda individual.';

create table public.participantes (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid not null references public.eventos (id),
  nome text not null check (btrim(nome) <> ''),
  igreja text not null check (btrim(igreja) <> ''),
  familia_id uuid not null,
  comanda_id uuid not null,
  criado_em timestamptz not null default now(),
  unique (evento_id, id),
  foreign key (evento_id, familia_id) references public.familias (evento_id, id),
  -- Participante e comanda apontam um para o outro: a conferência fica para o
  -- fim da transação, para que os dois possam ser criados juntos.
  foreign key (evento_id, comanda_id) references public.comandas (evento_id, id)
    deferrable initially deferred
);
comment on column public.participantes.comanda_id is 'Comanda atual. As vendas guardam a comanda da época.';

alter table public.comandas
  add foreign key (evento_id, titular_id) references public.participantes (evento_id, id)
  deferrable initially deferred;

create unique index comandas_uma_por_familia on public.comandas (familia_id) where familia_id is not null;
create unique index comandas_uma_individual on public.comandas (titular_id) where familia_id is null;
create index comandas_titular on public.comandas (titular_id, evento_id);
create index participantes_familia on public.participantes (familia_id, evento_id);
create index participantes_comanda on public.participantes (comanda_id, evento_id);

-- Separada porque só o admin pode ler telefones. Apagar o telefone é apagar a linha.
create table public.contatos (
  participante_id uuid primary key references public.participantes (id),
  whatsapp text not null check (whatsapp ~ '^55[1-9][0-9][0-9]{8,9}$')
);

alter table public.familias enable row level security;
alter table public.comandas enable row level security;
alter table public.participantes enable row level security;
alter table public.contatos enable row level security;
