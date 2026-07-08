-- API permissions for InventoryBox backend routes.
-- The app reads and writes through Next.js API routes with SUPABASE_SERVICE_ROLE_KEY.

grant usage on schema public to service_role;

grant select, insert, update, delete on table public.items to service_role;
grant select, insert, update, delete on table public.running_records to service_role;
grant select, insert, update, delete on table public.notes to service_role;
grant select, insert, update, delete on table public.expenses to service_role;
grant select, insert, update, delete on table public.bills to service_role;
grant select, insert, update, delete on table public.workouts to service_role;

do $$
begin
  if exists (
    select 1
    from pg_proc
    join pg_namespace on pg_namespace.oid = pg_proc.pronamespace
    where pg_namespace.nspname = 'public'
      and pg_proc.proname = 'set_updated_at'
      and pg_proc.pronargs = 0
  ) then
    grant execute on function public.set_updated_at() to service_role;
  end if;
end $$;

-- Keep browser/client access closed by default. Do not grant table access to anon.
