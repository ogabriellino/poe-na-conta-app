-- Gravação de eventos (spec, seção 3.1) e a base das funções de gravação.
-- Toda função de gravação: fica em public, para a API alcançá-la; é SECURITY
-- DEFINER com search_path vazio; começa conferindo quem chama; e só
-- authenticated pode executá-la (o Postgres libera função nova para todos).
-- O id vem da tela: repetir a mesma chamada não grava duas vezes.

create function privado.exigir_usuario()
returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if privado.papel() is null then
    raise exception 'Sem permissão.' using errcode = '42501';
  end if;
end $$;

create function privado.exigir_admin()
returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not privado.e_admin() then
    raise exception 'Sem permissão.' using errcode = '42501';
  end if;
end $$;

create function privado.recusar(mensagem text, campo text default '')
returns void
language plpgsql set search_path = ''
as $$
begin
  raise exception '%', mensagem using errcode = 'P0001', hint = campo;
end $$;
comment on function privado.recusar is
  'Recusa por regra de negócio. A tela mostra a mensagem, e o hint diz em qual campo.';

-- Cria ou altera. O cardápio só é copiado na criação.
create function public.salvar_evento(
  p_id uuid,
  p_nome text,
  p_inicio date,
  p_fim date,
  p_teste boolean,
  p_copiar_de uuid default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_teste boolean;
begin
  perform privado.exigir_admin();
  if p_fim < p_inicio then
    perform privado.recusar('O fim não pode ser antes do início.', 'fim');
  end if;

  select teste into v_teste from public.eventos where id = p_id for update;
  if found then
    -- As vendas do treino virariam vendas de verdade, ou o contrário.
    if v_teste <> p_teste and exists (select 1 from public.turnos where evento_id = p_id) then
      perform privado.recusar('Este evento já teve turnos. Não dá mais para mudar se ele é de teste.', 'teste');
    end if;
    update public.eventos
      set nome = btrim(p_nome), inicio = p_inicio, fim = p_fim, teste = p_teste
      where id = p_id;
    return;
  end if;

  insert into public.eventos (id, nome, inicio, fim, teste)
    values (p_id, btrim(p_nome), p_inicio, p_fim, p_teste);

  if p_copiar_de is not null then
    if not exists (select 1 from public.eventos where id = p_copiar_de) then
      perform privado.recusar('O evento de origem não foi encontrado.', 'copiar_de');
    end if;
    insert into public.categorias (evento_id, nome, icone, ordem)
      select p_id, nome, icone, ordem from public.categorias where evento_id = p_copiar_de;
    -- Os arquivados vão junto, ainda arquivados; os esgotados voltam disponíveis.
    insert into public.produtos (evento_id, categoria_id, nome, preco_centavos, ativo)
      select p_id, nova.id, p.nome, p.preco_centavos, p.ativo
      from public.produtos p
      join public.categorias antiga on antiga.id = p.categoria_id
      join public.categorias nova on nova.evento_id = p_id and nova.nome = antiga.nome
      where p.evento_id = p_copiar_de;
  end if;
end $$;

create function public.ativar_evento(p_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.exigir_admin();
  -- Bloqueia também a abertura de um turno, que depende da linha do evento.
  perform 1 from public.eventos order by id for update;
  if not exists (select 1 from public.eventos where id = p_id) then
    perform privado.recusar('Evento não encontrado. Atualize a tela.');
  end if;
  if exists (select 1 from public.eventos where id = p_id and ativo) then
    return;
  end if;
  if exists (
    select 1 from public.turnos t join public.eventos e on e.id = t.evento_id
    where e.ativo and t.fechado_em is null
  ) then
    perform privado.recusar('Há um turno aberto. Feche-o antes de trocar o evento ativo.');
  end if;
  update public.eventos set ativo = false where ativo;
  update public.eventos set ativo = true where id = p_id;
end $$;

revoke execute on all functions in schema privado from public;
revoke execute on function
  public.salvar_evento(uuid, text, date, date, boolean, uuid),
  public.ativar_evento(uuid)
from public, anon;
grant execute on function
  public.salvar_evento(uuid, text, date, date, boolean, uuid),
  public.ativar_evento(uuid)
to authenticated;
