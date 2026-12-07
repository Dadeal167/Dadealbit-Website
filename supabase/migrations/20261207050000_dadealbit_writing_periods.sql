begin;

create table public.dadealbit_writing_additions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  recorded_at timestamptz not null default statement_timestamp(),
  words_added integer not null check (words_added > 0)
);

create index dadealbit_writing_additions_user_time
  on public.dadealbit_writing_additions (user_id, recorded_at);

alter table public.dadealbit_writing_additions enable row level security;
revoke all on table public.dadealbit_writing_additions from public, anon, authenticated;
grant select on table public.dadealbit_writing_additions to authenticated;

create policy "Read own writing additions"
  on public.dadealbit_writing_additions for select to authenticated
  using ((select auth.uid()) = user_id);

create function public.record_dadealbit_writing_addition()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.dadealbit_writing_additions (user_id, words_added)
    values (new.user_id, new.word_count - old.word_count);
  return new;
end;
$$;

revoke execute on function public.record_dadealbit_writing_addition()
  from public, anon, authenticated;

-- Each browser's first sync sets a baseline. Without earlier observations, its
-- existing words cannot be attributed to a particular day or month.
create trigger record_dadealbit_writing_addition
  after update of word_count on public.dadealbit_writing_stats
  for each row when (new.word_count > old.word_count)
  execute function public.record_dadealbit_writing_addition();

create function public.read_dadealbit_writing_periods(p_timezone text)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with clock_zone as (
    select coalesce((
      select name from pg_catalog.pg_timezone_names
      where char_length(p_timezone) <= 64 and name = p_timezone
    ), 'UTC') as name
  ), local_clock as (
    select name, statement_timestamp() at time zone name as local_now
    from clock_zone
  ), bounds as (
    select date_trunc('day', local_now) at time zone name as day_start,
      date_trunc('week', local_now) at time zone name as week_start,
      date_trunc('month', local_now) at time zone name as month_start,
      date_trunc('year', local_now) at time zone name as year_start
    from local_clock
  )
  select jsonb_build_object(
    'day', coalesce(sum(words_added) filter (where recorded_at >= day_start), 0),
    'week', coalesce(sum(words_added) filter (where recorded_at >= week_start), 0),
    'month', coalesce(sum(words_added) filter (where recorded_at >= month_start), 0),
    'year', coalesce(sum(words_added) filter (where recorded_at >= year_start), 0),
    'total', public.read_dadealbit_writing_total()
  )
  from public.dadealbit_writing_additions
  cross join bounds
  where user_id = (select auth.uid())
    and recorded_at >= least(week_start, year_start);
$$;

revoke execute on function public.read_dadealbit_writing_periods(text)
  from public, anon, authenticated;
grant execute on function public.read_dadealbit_writing_periods(text) to authenticated;

notify pgrst, 'reload schema';
commit;
