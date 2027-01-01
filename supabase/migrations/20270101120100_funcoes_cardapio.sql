-- Gravação do cardápio (spec, seção 3.7).

create function public.salvar_categoria(p_id uuid, p_evento_id uuid, p_nome text, p_icone text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.exigir_admin();
  insert into public.categorias as c (id, evento_id, nome, icone, ordem)
    values (
      p_id, p_evento_id, btrim(p_nome), p_icone,
      (select coalesce(max(ordem), 0) + 1 from public.categorias where evento_id = p_evento_id)
    )
    on conflict (id) do update set nome = excluded.nome, icone = excluded.icone
      where c.evento_id = excluded.evento_id;
  if not found then
    perform privado.recusar('Categoria não encontrada. Atualize a tela.');
  end if;
exception when unique_violation then
  perform privado.recusar('Já existe uma categoria com esse nome.', 'nome');
end $$;

-- Recebe todas as categorias do evento, na ordem nova.
create function public.ordenar_categorias(p_evento_id uuid, p_ids uuid[])
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.exigir_admin();
  if (select array_agg(id order by id) from public.categorias where evento_id = p_evento_id)
    is distinct from (select array_agg(id order by id) from unnest(p_ids) as id)
  then
    perform privado.recusar('As categorias mudaram. Atualize a tela.');
  end if;
  update public.categorias c set ordem = nova.posicao
    from unnest(p_ids) with ordinality as nova (id, posicao)
    where c.id = nova.id;
end $$;

create function public.salvar_produto(
  p_id uuid,
  p_evento_id uuid,
  p_categoria_id uuid,
  p_nome text,
  p_preco_centavos integer,
  p_disponivel boolean
)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.exigir_admin();
  insert into public.produtos as p (id, evento_id, categoria_id, nome, preco_centavos, disponivel)
    values (p_id, p_evento_id, p_categoria_id, btrim(p_nome), p_preco_centavos, p_disponivel)
    on conflict (id) do update set
      categoria_id = excluded.categoria_id,
      nome = excluded.nome,
      preco_centavos = excluded.preco_centavos,
      disponivel = excluded.disponivel
      where p.evento_id = excluded.evento_id;
  if not found then
    perform privado.recusar('Produto não encontrado. Atualize a tela.');
  end if;
exception
  when unique_violation then
    perform privado.recusar('Já existe um produto com esse nome.', 'nome');
  when foreign_key_violation then
    perform privado.recusar('Categoria não encontrada. Atualize a tela.', 'categoria_id');
end $$;

create function public.arquivar_produto(p_id uuid, p_arquivar boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.exigir_admin();
  update public.produtos set ativo = not p_arquivar where id = p_id;
  if not found then
    perform privado.recusar('Produto não encontrado. Atualize a tela.');
  end if;
exception when unique_violation then
  perform privado.recusar('Já existe outro produto ativo com esse nome. Mude o nome de um deles.');
end $$;

-- O vendedor também marca esgotado, mas só no evento ativo.
create function public.mudar_disponibilidade(p_id uuid, p_disponivel boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.exigir_usuario();
  update public.produtos set disponivel = p_disponivel
    where id = p_id and ativo and (privado.e_admin() or evento_id = privado.evento_atual());
  if not found then
    perform privado.recusar('Produto não encontrado. Atualize a tela.');
  end if;
end $$;

revoke execute on function
  public.salvar_categoria(uuid, uuid, text, text),
  public.ordenar_categorias(uuid, uuid[]),
  public.salvar_produto(uuid, uuid, uuid, text, integer, boolean),
  public.arquivar_produto(uuid, boolean),
  public.mudar_disponibilidade(uuid, boolean)
from public, anon;
grant execute on function
  public.salvar_categoria(uuid, uuid, text, text),
  public.ordenar_categorias(uuid, uuid[]),
  public.salvar_produto(uuid, uuid, uuid, text, integer, boolean),
  public.arquivar_produto(uuid, boolean),
  public.mudar_disponibilidade(uuid, boolean)
to authenticated;
