-- Gravação de participantes, famílias e comandas (spec, seções 3.5 e 3.8).

-- p_familia vazia: o app gera um código próprio. O prefixo AUTO- evita que ele
-- coincida com um código da planilha e junte pessoas de famílias diferentes.
-- p_comanda:
--   individual   paga a própria conta
--   familia      entra na comanda da família, que já tem responsável
--   responsavel  passa a ser o titular da comanda da família
create function privado.gravar_participante(
  p_id uuid,
  p_evento_id uuid,
  p_nome text,
  p_igreja text,
  p_familia text,
  p_whatsapp text,
  p_comanda text
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_atual public.participantes;
  v_codigo text := upper(btrim(coalesce(p_familia, '')));
  v_familia uuid;
  v_comanda uuid;
begin
  -- Uma gravação por vez em cada evento, sem impedir as vendas.
  perform 1 from public.eventos where id = p_evento_id for no key update;
  if not found then
    perform privado.recusar('Evento não encontrado. Atualize a tela.');
  end if;
  if btrim(coalesce(p_nome, '')) = '' or length(p_nome) > 100 then
    perform privado.recusar('Confira o nome.', 'nome');
  end if;
  if btrim(coalesce(p_igreja, '')) = '' or length(p_igreja) > 100 then
    perform privado.recusar('Confira a igreja.', 'igreja');
  end if;
  if p_whatsapp !~ '^55[1-9][0-9][0-9]{8,9}$' then
    perform privado.recusar('Confira o WhatsApp: use DDD e número.', 'whatsapp');
  end if;

  select * into v_atual from public.participantes where id = p_id;
  if v_atual.evento_id <> p_evento_id then
    perform privado.recusar('Participante não encontrado. Atualize a tela.');
  end if;

  if v_codigo = '' then
    select 'AUTO-' || lpad(n::text, greatest(3, length(n::text)), '0') into v_codigo
    from (
      select coalesce(max(substr(codigo, 6)::integer), 0) + 1 as n
      from public.familias
      where evento_id = p_evento_id and codigo ~ '^AUTO-[0-9]{1,6}$'
    ) proximo;
  end if;
  insert into public.familias (evento_id, codigo) values (p_evento_id, v_codigo)
    on conflict (evento_id, codigo) do update set codigo = excluded.codigo
    returning id into v_familia;

  -- O responsável está deixando a comanda da família em que é o titular.
  select c.id into v_comanda from public.comandas c
    where c.id = v_atual.comanda_id and c.titular_id = p_id and c.familia_id is not null
      and (c.familia_id <> v_familia or p_comanda is distinct from 'responsavel');
  if found then
    if exists (select 1 from public.participantes where comanda_id = v_comanda and id <> p_id) then
      perform privado.recusar(
        'Esta pessoa é a responsável pela família. Escolha outro responsável antes.', 'comanda');
    end if;
    -- Sozinho nela, leva a comanda consigo, com as compras já feitas. Assim a
    -- família pode ter outro responsável sem herdar a dívida.
    update public.comandas set familia_id = null
      where id = v_comanda
        and not exists (select 1 from public.comandas where titular_id = p_id and familia_id is null);
  end if;

  if p_comanda = 'individual' then
    select id into v_comanda from public.comandas where titular_id = p_id and familia_id is null;
    if not found then
      insert into public.comandas (evento_id, titular_id) values (p_evento_id, p_id)
        returning id into v_comanda;
    end if;
  elsif p_comanda = 'familia' then
    select c.id into v_comanda
      from public.comandas c
      join public.participantes titular on titular.id = c.titular_id and titular.comanda_id = c.id
      where c.familia_id = v_familia and c.titular_id <> p_id;
    if not found then
      perform privado.recusar(format('A família %s ainda não tem responsável.', v_codigo), 'comanda');
    end if;
  elsif p_comanda = 'responsavel' then
    insert into public.comandas (evento_id, titular_id, familia_id)
      values (p_evento_id, p_id, v_familia)
      on conflict (familia_id) where familia_id is not null
        do update set titular_id = excluded.titular_id
      returning id into v_comanda;
  else
    perform privado.recusar('Escolha a comanda.', 'comanda');
  end if;

  insert into public.participantes (id, evento_id, nome, igreja, familia_id, comanda_id)
    values (p_id, p_evento_id, btrim(p_nome), btrim(p_igreja), v_familia, v_comanda)
    on conflict (id) do update set
      nome = excluded.nome,
      igreja = excluded.igreja,
      familia_id = excluded.familia_id,
      comanda_id = excluded.comanda_id;

  if p_whatsapp is null then
    delete from public.contatos where participante_id = p_id;
  else
    insert into public.contatos (participante_id, whatsapp) values (p_id, p_whatsapp)
      on conflict (participante_id) do update set whatsapp = excluded.whatsapp;
  end if;
end $$;

-- Cria ou altera, com família, responsável e comanda: só o admin.
create function public.salvar_participante(
  p_id uuid,
  p_evento_id uuid,
  p_nome text,
  p_igreja text,
  p_comanda text,
  p_familia text default null,
  p_whatsapp text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  perform privado.exigir_admin();
  perform privado.gravar_participante(
    p_id, p_evento_id, p_nome, p_igreja, p_familia, p_whatsapp, p_comanda);
end $$;

-- Cadastro na hora, no evento ativo: família própria e comanda individual.
-- Se o id já existe, não muda nada: o vendedor não edita participantes.
create function public.cadastrar_participante(
  p_id uuid,
  p_nome text,
  p_igreja text,
  p_whatsapp text default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_evento uuid := privado.evento_atual();
begin
  perform privado.exigir_usuario();
  if v_evento is null then
    perform privado.recusar('Nenhum evento está ativo.');
  end if;
  if exists (select 1 from public.participantes where id = p_id) then
    return;
  end if;
  perform privado.gravar_participante(
    p_id, v_evento, p_nome, p_igreja, null, p_whatsapp, 'individual');
end $$;

-- Tudo ou nada: um erro em qualquer linha desfaz a importação inteira.
create function public.importar_participantes(p_evento_id uuid, p_linhas jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_linha record;
begin
  perform privado.exigir_admin();
  if exists (
    select 1 from jsonb_to_recordset(p_linhas) as l (familia text, comanda text)
    where comanda = 'responsavel'
    group by upper(btrim(familia)) having count(*) > 1
  ) then
    perform privado.recusar('Há uma família com mais de um responsável.');
  end if;
  -- Os responsáveis primeiro, para a comanda da família já existir.
  for v_linha in
    select * from jsonb_to_recordset(p_linhas)
      as l (id uuid, nome text, igreja text, familia text, whatsapp text, comanda text)
    order by (comanda = 'responsavel') desc
  loop
    perform privado.gravar_participante(
      v_linha.id, p_evento_id, v_linha.nome, v_linha.igreja, v_linha.familia,
      v_linha.whatsapp, v_linha.comanda);
  end loop;
end $$;

revoke execute on all functions in schema privado from public;
revoke execute on function
  public.salvar_participante(uuid, uuid, text, text, text, text, text),
  public.cadastrar_participante(uuid, text, text, text),
  public.importar_participantes(uuid, jsonb)
from public, anon;
grant execute on function
  public.salvar_participante(uuid, uuid, text, text, text, text, text),
  public.cadastrar_participante(uuid, text, text, text),
  public.importar_participantes(uuid, jsonb)
to authenticated;
