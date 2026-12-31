-- Quem lê o quê (spec, seção 2). Só há políticas de leitura: toda gravação
-- passará por funções do banco, que conferem o papel e as regras de negócio.
-- Usuário desativado não lê nada, mesmo com uma sessão ainda válida.

-- O Supabase concede TRUNCATE e outros privilégios que o RLS não controla.
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;

-- Funções de apoio, em um esquema que a API não expõe. São SECURITY DEFINER
-- para consultar perfis, eventos e turnos sem passar pelo RLS deles.
create schema privado;

create function privado.papel()
returns public.papel_usuario
language sql stable security definer set search_path = ''
as $$ select papel from public.perfis where id = (select auth.uid()) and ativo $$;

create function privado.e_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(privado.papel() = 'admin', false) $$;

create function privado.evento_atual()
returns uuid
language sql stable security definer set search_path = ''
as $$ select id from public.eventos where ativo and privado.papel() is not null $$;
comment on function privado.evento_atual is 'Evento ativo, o único que o vendedor enxerga. Nulo para quem não é usuário ativo.';

create function privado.meus_turnos()
returns setof uuid
language sql stable security definer set search_path = ''
as $$
  select id from public.turnos
  where vendedor_id = (select auth.uid()) and evento_id = privado.evento_atual()
$$;

revoke execute on all functions in schema privado from public;
grant usage on schema privado to authenticated;
grant execute on all functions in schema privado to authenticated;

-- A leitura é concedida por tabela; as políticas abaixo escolhem as linhas.
grant select on
  public.perfis, public.eventos, public.configuracoes_pix, public.categorias, public.produtos,
  public.familias, public.comandas, public.participantes, public.contatos,
  public.turnos, public.retiradas, public.vendas, public.itens_venda,
  public.pagamentos, public.devolucoes, public.contatos_devolucao, public.cobrancas, public.backups
to authenticated;

-- A chave secreta, usada só no servidor, cria e altera usuários (tarefas 1.3 e 1.6).
grant select, insert, update on public.perfis to service_role;

-- Só o admin: telefones, dados de devolução, famílias, cobranças e backups.
create policy leitura on public.contatos for select to authenticated
  using ((select privado.e_admin()));
create policy leitura on public.contatos_devolucao for select to authenticated
  using ((select privado.e_admin()));
create policy leitura on public.familias for select to authenticated
  using ((select privado.e_admin()));
create policy leitura on public.cobrancas for select to authenticated
  using ((select privado.e_admin()));
create policy leitura on public.backups for select to authenticated
  using ((select privado.e_admin()));

-- Cada um lê o próprio perfil.
create policy leitura on public.perfis for select to authenticated
  using ((select privado.e_admin()) or (id = (select auth.uid()) and ativo));

-- O vendedor precisa dos dados do Pix para mostrar o QR Code.
create policy leitura on public.configuracoes_pix for select to authenticated
  using ((select privado.papel()) is not null);

-- O vendedor lê o que é do evento ativo.
create policy leitura on public.eventos for select to authenticated
  using ((select privado.e_admin()) or id = (select privado.evento_atual()));
create policy leitura on public.categorias for select to authenticated
  using ((select privado.e_admin()) or evento_id = (select privado.evento_atual()));
create policy leitura on public.produtos for select to authenticated
  using ((select privado.e_admin()) or evento_id = (select privado.evento_atual()));
create policy leitura on public.participantes for select to authenticated
  using ((select privado.e_admin()) or evento_id = (select privado.evento_atual()));
create policy leitura on public.comandas for select to authenticated
  using ((select privado.e_admin()) or evento_id = (select privado.evento_atual()));

-- O vendedor lê só o movimento dos próprios turnos, não o extrato das comandas.
create policy leitura on public.turnos for select to authenticated
  using ((select privado.e_admin()) or id in (select privado.meus_turnos()));
create policy leitura on public.retiradas for select to authenticated
  using ((select privado.e_admin()) or turno_id in (select privado.meus_turnos()));
create policy leitura on public.vendas for select to authenticated
  using ((select privado.e_admin()) or turno_id in (select privado.meus_turnos()));
create policy leitura on public.itens_venda for select to authenticated
  using (
    (select privado.e_admin())
    or venda_id in (
      select id from public.vendas where turno_id in (select privado.meus_turnos())
    )
  );
create policy leitura on public.pagamentos for select to authenticated
  using ((select privado.e_admin()) or turno_id in (select privado.meus_turnos()));

-- Devoluções por Pix são assunto do admin; as em dinheiro saem do caixa do turno.
create policy leitura on public.devolucoes for select to authenticated
  using (
    (select privado.e_admin())
    or (forma = 'dinheiro' and turno_id in (select privado.meus_turnos()))
  );
