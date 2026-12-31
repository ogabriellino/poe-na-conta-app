-- Provisória: permite à página /diagnostico medir a leitura do banco sem login.
-- Não expõe dados. A Etapa 1 remove esta função junto com a página.
create function public.diagnostico()
returns boolean
language sql
stable
set search_path = ''
as $$ select true $$;

revoke execute on function public.diagnostico() from public;
grant execute on function public.diagnostico() to anon;
