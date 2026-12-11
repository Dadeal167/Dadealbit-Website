-- Additive security hardening for writing stats tables and legacy RPCs.
-- Preserves 20261209090000_dadealbit_writing_initial_and_history.sql RPC signatures and history logic.
begin;

-- Revoke legacy direct table access so all writes must flow through SECURITY DEFINER RPCs
revoke select, insert, update, delete on table public.dadealbit_writing_stats from public, anon, authenticated;
revoke select, insert, update, delete on table public.dadealbit_writing_events from public, anon, authenticated;
revoke select, insert, update, delete on table public.dadealbit_writing_documents from public, anon, authenticated;
revoke select, insert, update, delete on table public.dadealbit_writing_document_additions from public, anon, authenticated;

-- Revoke obsolete v1 RPCs if still present
do $$
begin
  if to_regprocedure('public.read_dadealbit_writing_stats()') is not null then
    revoke execute on function public.read_dadealbit_writing_stats() from public, anon, authenticated;
  end if;
  if to_regprocedure('public.sync_dadealbit_writing_stats(integer,text)') is not null then
    revoke execute on function public.sync_dadealbit_writing_stats(integer, text) from public, anon, authenticated;
  end if;
end $$;

notify pgrst, 'reload schema';
commit;
