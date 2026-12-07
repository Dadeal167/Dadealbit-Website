begin;

create table public.dadealbit_writing_stats (
  user_id uuid not null references auth.users (id) on delete cascade,
  browser_id uuid not null,
  word_count integer not null check (word_count >= 0),
  snapshot_at bigint not null check (snapshot_at > 0),
  primary key (user_id, browser_id)
);

alter table public.dadealbit_writing_stats enable row level security;
revoke all on table public.dadealbit_writing_stats from public, anon, authenticated;
grant select, insert on table public.dadealbit_writing_stats to authenticated;
grant update (word_count, snapshot_at) on table public.dadealbit_writing_stats to authenticated;

create policy "Read own writing snapshots"
  on public.dadealbit_writing_stats for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Insert own writing snapshots"
  on public.dadealbit_writing_stats for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Update own writing snapshots"
  on public.dadealbit_writing_stats for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.read_dadealbit_writing_total()
returns bigint
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(sum(word_count), 0)
  from public.dadealbit_writing_stats
  where user_id = (select auth.uid());
$$;

create function public.sync_dadealbit_writing_total(
  p_user_id uuid,
  p_browser_id uuid,
  p_word_count integer,
  p_snapshot_at bigint
)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_user_id is null or p_user_id is distinct from auth.uid() then
    raise exception 'The active session changed before writing stats were synced' using errcode = '42501';
  end if;

  insert into public.dadealbit_writing_stats as snapshots (user_id, browser_id, word_count, snapshot_at)
    values (p_user_id, p_browser_id, p_word_count, p_snapshot_at)
  on conflict (user_id, browser_id) do update
    set word_count = excluded.word_count, snapshot_at = excluded.snapshot_at
    where snapshots.snapshot_at <= excluded.snapshot_at;

  return public.read_dadealbit_writing_total();
end;
$$;

revoke execute on function public.read_dadealbit_writing_total() from public, anon, authenticated;
revoke execute on function public.sync_dadealbit_writing_total(uuid, uuid, integer, bigint) from public, anon, authenticated;
grant execute on function public.read_dadealbit_writing_total() to authenticated;
grant execute on function public.sync_dadealbit_writing_total(uuid, uuid, integer, bigint) to authenticated;

notify pgrst, 'reload schema';
commit;
