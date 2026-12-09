begin;

create table if not exists public.dadealbit_writing_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  timezone text not null
);

create table if not exists public.dadealbit_writing_documents (
  user_id uuid not null references auth.users (id) on delete cascade,
  document_id text not null check (octet_length(document_id) between 1 and 512),
  revision bigint not null check (revision >= 0),
  modified_at bigint not null check (modified_at >= 0),
  word_count integer not null check (word_count >= 0),
  primary key (user_id, document_id)
);

create table if not exists public.dadealbit_writing_document_additions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  recorded_at timestamptz not null default statement_timestamp(),
  words_added integer not null check (words_added > 0)
);

create index if not exists dadealbit_writing_document_additions_user_time
  on public.dadealbit_writing_document_additions (user_id, recorded_at);

alter table public.dadealbit_writing_accounts enable row level security;
alter table public.dadealbit_writing_documents enable row level security;
alter table public.dadealbit_writing_document_additions enable row level security;
revoke all on public.dadealbit_writing_accounts, public.dadealbit_writing_documents,
  public.dadealbit_writing_document_additions from public, anon, authenticated;

create or replace function public.read_dadealbit_document_writing_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  account_id uuid := auth.uid();
  account_zone text;
  current_local_time timestamp;
  day_start timestamptz;
  week_start timestamptz;
  month_start timestamptz;
  year_start timestamptz;
  totals jsonb;
  additions jsonb;
begin
  if account_id is null then
    raise exception 'An authenticated account is required' using errcode = '42501';
  end if;

  select timezone into account_zone
    from public.dadealbit_writing_accounts where user_id = account_id;
  current_local_time := statement_timestamp() at time zone coalesce(account_zone, 'UTC');
  day_start := date_trunc('day', current_local_time) at time zone coalesce(account_zone, 'UTC');
  week_start := date_trunc('week', current_local_time) at time zone coalesce(account_zone, 'UTC');
  month_start := date_trunc('month', current_local_time) at time zone coalesce(account_zone, 'UTC');
  year_start := date_trunc('year', current_local_time) at time zone coalesce(account_zone, 'UTC');

  select jsonb_build_object(
    'timezone', account_zone,
    'total', coalesce(sum(word_count), 0),
    'documents', coalesce(jsonb_agg(jsonb_build_object(
      'document_id', document_id, 'revision', revision, 'modified_at', modified_at
    ) order by document_id), '[]'::jsonb)
  ) into totals
  from public.dadealbit_writing_documents where user_id = account_id;

  select jsonb_build_object(
    'day', coalesce(sum(words_added) filter (where recorded_at >= day_start), 0),
    'week', coalesce(sum(words_added) filter (where recorded_at >= week_start), 0),
    'month', coalesce(sum(words_added) filter (where recorded_at >= month_start), 0),
    'year', coalesce(sum(words_added) filter (where recorded_at >= year_start), 0)
  ) into additions
  from public.dadealbit_writing_document_additions
  where user_id = account_id and recorded_at >= least(week_start, year_start);

  return totals || additions;
end;
$$;

create or replace function public.sync_dadealbit_document_writing_stats(
  p_user_id uuid, p_documents jsonb, p_timezone text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  account_id uuid := auth.uid();
  account_zone text;
  incoming record;
  existing public.dadealbit_writing_documents%rowtype;
begin
  if account_id is null or account_id is distinct from p_user_id then
    raise exception 'The account changed before the writing stats were synced' using errcode = '42501';
  end if;
  if jsonb_typeof(p_documents) is distinct from 'array' then
    raise exception 'Expected a list of document snapshots' using errcode = '22023';
  end if;
  if jsonb_array_length(p_documents) not between 1 and 250 then
    raise exception 'Expected between 1 and 250 document snapshots' using errcode = '22023';
  end if;

  select name into account_zone from pg_catalog.pg_timezone_names
    where char_length(p_timezone) <= 64 and name = p_timezone;
  insert into public.dadealbit_writing_accounts (user_id, timezone)
    values (account_id, coalesce(account_zone, 'UTC'))
    on conflict (user_id) do nothing;

  -- Serialize writes for this account so simultaneous devices record a positive delta once.
  perform 1 from public.dadealbit_writing_accounts where user_id = account_id for update;

  for incoming in
    select * from jsonb_to_recordset(p_documents) as snapshot(
      document_id text, revision bigint, modified_at bigint, word_count integer
    )
    order by snapshot.document_id, snapshot.revision desc, snapshot.modified_at desc
  loop
    if incoming.document_id is null or octet_length(incoming.document_id) not between 1 and 512
      or incoming.revision is null or incoming.revision < 0
      or incoming.modified_at is null or incoming.modified_at < 0
      or incoming.word_count is null or incoming.word_count < 0 then
      raise exception 'Invalid writing document snapshot' using errcode = '22023';
    end if;

    select * into existing from public.dadealbit_writing_documents
      where user_id = account_id and document_id = incoming.document_id;
    if not found then
      -- Its first observation establishes a baseline; earlier writing dates are unknown.
      insert into public.dadealbit_writing_documents (user_id, document_id, revision, modified_at, word_count)
        values (account_id, incoming.document_id, incoming.revision, incoming.modified_at, incoming.word_count);
    elsif (incoming.revision, incoming.modified_at) > (existing.revision, existing.modified_at) then
      update public.dadealbit_writing_documents
        set revision = incoming.revision, modified_at = incoming.modified_at, word_count = incoming.word_count
        where user_id = account_id and document_id = incoming.document_id;
      if incoming.word_count > existing.word_count then
        insert into public.dadealbit_writing_document_additions (user_id, words_added)
          values (account_id, incoming.word_count - existing.word_count);
      end if;
    end if;
  end loop;

  return public.read_dadealbit_document_writing_stats();
end;
$$;

revoke execute on function public.read_dadealbit_document_writing_stats() from public, anon, authenticated;
revoke execute on function public.sync_dadealbit_document_writing_stats(uuid, jsonb, text) from public, anon, authenticated;
grant execute on function public.read_dadealbit_document_writing_stats() to authenticated;
grant execute on function public.sync_dadealbit_document_writing_stats(uuid, jsonb, text) to authenticated;

notify pgrst, 'reload schema';
commit;
