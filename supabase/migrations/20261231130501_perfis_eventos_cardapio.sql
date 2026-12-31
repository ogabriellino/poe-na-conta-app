-- Usuários, eventos, configuração do Pix e cardápio (spec, seções 2, 3.1, 3.7 e 3.9).
-- Valores em dinheiro são sempre inteiros, em centavos.
-- O RLS nasce ligado e sem políticas: nada é acessível pela API até a tarefa 1.2.

create type public.papel_usuario as enum ('admin', 'vendedor');

create table public.perfis (
  id uuid primary key references auth.users (id),
  usuario text not null unique check (usuario ~ '^[a-z0-9][a-z0-9._-]{2,29}$'),
  nome text not null check (btrim(nome) <> ''),
  papel public.papel_usuario not null,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create table public.eventos (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (btrim(nome) <> ''),
  inicio date not null,
  fim date not null,
  teste boolean not null default false,
  ativo boolean not null default false,
  modelo_mensagem text check (btrim(modelo_mensagem) <> ''),
  criado_em timestamptz not null default now(),
  check (fim >= inicio)
);
comment on column public.eventos.modelo_mensagem is 'Modelo da cobrança. Nulo usa o modelo padrão do app.';

create unique index eventos_um_ativo on public.eventos (ativo) where ativo;

-- Linha única. Os tamanhos máximos são os do padrão BR Code.
create table public.configuracoes_pix (
  id boolean primary key default true check (id),
  chave text not null check (btrim(chave) <> '' and length(chave) <= 77),
  recebedor text not null check (btrim(recebedor) <> '' and length(recebedor) <= 25),
  cidade text not null check (btrim(cidade) <> '' and length(cidade) <= 15),
  banco text not null check (btrim(banco) <> ''),
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid not null references public.perfis (id)
);

-- O par (evento_id, id) permite que as outras tabelas exijam, por chave
-- estrangeira, que tudo seja do mesmo evento.
create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid not null references public.eventos (id),
  nome text not null check (btrim(nome) <> ''),
  icone text not null check (btrim(icone) <> ''),
  ordem integer not null default 0,
  unique (evento_id, id)
);

create unique index categorias_nome_unico on public.categorias (evento_id, lower(nome));

create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  evento_id uuid not null references public.eventos (id),
  categoria_id uuid not null,
  nome text not null check (btrim(nome) <> ''),
  preco_centavos integer not null check (preco_centavos > 0),
  disponivel boolean not null default true,
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  unique (evento_id, id),
  foreign key (evento_id, categoria_id) references public.categorias (evento_id, id)
);
comment on column public.produtos.disponivel is 'Falso: esgotado.';
comment on column public.produtos.ativo is 'Falso: arquivado.';

create unique index produtos_nome_unico on public.produtos (evento_id, lower(nome)) where ativo;
create index produtos_categoria on public.produtos (categoria_id, evento_id);

alter table public.perfis enable row level security;
alter table public.eventos enable row level security;
alter table public.configuracoes_pix enable row level security;
alter table public.categorias enable row level security;
alter table public.produtos enable row level security;
