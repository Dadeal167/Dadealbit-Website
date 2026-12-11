-- Additive, fully idempotent security hardening for writing stats tables and legacy RPCs.
-- Safe to run directly in Supabase SQL Editor; preserves active SECURITY DEFINER RPCs:
--   - public.read_dadealbit_document_writing_stats()
--   - public.sync_dadealbit_document_writing_stats(uuid, jsonb, text)
begin;

do $$
declare
  tbl text;
begin
  -- Revoke direct table access so all reads/writes flow exclusively through SECURITY DEFINER RPCs
  foreach tbl in array array[
    'public.dadealbit_writing_stats',
    'public.dadealbit_writing_events',
    'public.dadealbit_writing_accounts',
    'public.dadealbit_writing_documents',
    'public.dadealbit_writing_document_additions'
  ] loop
    if to_regclass(tbl) is not null then
      execute format('revoke all on table %s from public, anon, authenticated', tbl);
    end if;
  end loop;

  -- Revoke obsolete v1 RPCs if still present
  if to_regprocedure('public.read_dadealbit_writing_stats()') is not null then
    revoke execute on function public.read_dadealbit_writing_stats() from public, anon, authenticated;
  end if;
  if to_regprocedure('public.sync_dadealbit_writing_stats(integer,text)') is not null then
    revoke execute on function public.sync_dadealbit_writing_stats(integer, text) from public, anon, authenticated;
  end if;
end $$;

notify pgrst, 'reload schema';
commit;
