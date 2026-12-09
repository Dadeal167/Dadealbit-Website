begin;

-- Pause writing-stat syncs while the first-snapshot records are reconciled.
lock table public.dadealbit_writing_accounts in share mode;

alter table public.dadealbit_writing_document_additions
  add column if not exists first_snapshot_document_id text;

create unique index if not exists dadealbit_writing_additions_first_snapshot
  on public.dadealbit_writing_document_additions (user_id, first_snapshot_document_id)
  where first_snapshot_document_id is not null;

-- Editor IDs have the form d + Date.now() in base 36 + five random characters.
-- Remote copies, backup copies and unrelated IDs do not give a creation date.
create or replace function public.dadealbit_writing_created_at(document_id text, modified_ms bigint)
returns timestamptz
language plpgsql
immutable
strict
set search_path = ''
as $$
declare
  encoded text := substring(document_id from '^d([0-9a-z]{8})[0-9a-z]{5}$');
  stamp_ms bigint := 0;
begin
  if encoded is null then
    return null;
  end if;
  for i in 1..length(encoded) loop
    stamp_ms := stamp_ms * 36 + strpos('0123456789abcdefghijklmnopqrstuvwxyz', substr(encoded, i, 1)) - 1;
  end loop;
  if stamp_ms >= modified_ms then
    return null;
  end if;
  return to_timestamp(stamp_ms::double precision / 1000);
end;
$$;

revoke execute on function public.dadealbit_writing_created_at(text, bigint) from public, anon, authenticated;

-- Legacy increases have no document ID. Restore only same-day initial counts
-- where no legacy increase since the draft was created could be counted twice.
insert into public.dadealbit_writing_document_additions
  (user_id, recorded_at, words_added, first_snapshot_document_id)
select doc.user_id, created.created_at, doc.word_count, doc.document_id
from public.dadealbit_writing_documents as doc
join public.dadealbit_writing_accounts as account on account.user_id = doc.user_id
cross join lateral (select public.dadealbit_writing_created_at(doc.document_id, doc.modified_at) as created_at) as created
where doc.word_count > 0
  and created.created_at between (date_trunc('day', statement_timestamp() at time zone account.timezone) at time zone account.timezone)
    and statement_timestamp()
  and not exists (
    select 1 from public.dadealbit_writing_document_additions as old
    where old.user_id = doc.user_id
      and old.first_snapshot_document_id is null
      and old.recorded_at >= created.created_at
  )
on conflict (user_id, first_snapshot_document_id) where first_snapshot_document_id is not null do nothing;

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
  history jsonb;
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

  -- Build the chart in the account time zone so its bars add up to each range.
  with ranges (name, start_at, end_at, step) as (
    values
      ('day', date_trunc('day', current_local_time), date_bin('3 hours', current_local_time,
        date_trunc('day', current_local_time)), interval '3 hours'),
      ('week', date_trunc('week', current_local_time), date_trunc('day', current_local_time), interval '1 day'),
      ('month', date_trunc('month', current_local_time), date_trunc('day', current_local_time), interval '1 day'),
      ('year', date_trunc('year', current_local_time), date_trunc('month', current_local_time), interval '1 month'),
      ('total', date_trunc('month', current_local_time) - interval '11 months',
        date_trunc('month', current_local_time), interval '1 month')
  ), events as (
    select recorded_at at time zone coalesce(account_zone, 'UTC') as event_at,
      words_added, first_snapshot_document_id is not null as is_first
    from public.dadealbit_writing_document_additions
    where user_id = account_id and recorded_at between
      ((date_trunc('month', current_local_time) - interval '11 months') at time zone coalesce(account_zone, 'UTC'))
      and statement_timestamp()
  ), grouped as (
    select ranges.name, case ranges.name
        when 'day' then date_bin('3 hours', events.event_at, ranges.start_at)
        when 'year' then date_trunc('month', events.event_at)
        when 'total' then date_trunc('month', events.event_at)
        else date_trunc('day', events.event_at)
      end as bucket,
      sum(events.words_added) filter (where events.is_first) as first_words,
      sum(events.words_added) filter (where not events.is_first) as later_words
    from ranges join events on events.event_at >= ranges.start_at
    group by ranges.name, bucket
  ), series as (
    select ranges.name, jsonb_agg(jsonb_build_object(
      'start', to_char(calendar.bucket, 'YYYY-MM-DD"T"HH24:MI'),
      'first', coalesce(grouped.first_words, 0),
      'later', coalesce(grouped.later_words, 0)
    ) order by calendar.bucket) as bars
    from ranges cross join lateral generate_series(ranges.start_at, ranges.end_at, ranges.step) as calendar(bucket)
    left join grouped on grouped.name = ranges.name and grouped.bucket = calendar.bucket
    group by ranges.name
  )
  select jsonb_object_agg(name, bars) into history from series;

  return totals || additions || jsonb_build_object('history', history);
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
  created_at timestamptz;
  day_start timestamptz;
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
  select timezone into account_zone from public.dadealbit_writing_accounts where user_id = account_id for update;
  day_start := date_trunc('day', statement_timestamp() at time zone account_zone) at time zone account_zone;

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
      insert into public.dadealbit_writing_documents (user_id, document_id, revision, modified_at, word_count)
        values (account_id, incoming.document_id, incoming.revision, incoming.modified_at, incoming.word_count);

      created_at := public.dadealbit_writing_created_at(incoming.document_id, incoming.modified_at);
      if incoming.word_count > 0 and created_at between day_start and statement_timestamp() then
        insert into public.dadealbit_writing_document_additions
          (user_id, recorded_at, words_added, first_snapshot_document_id)
        values (account_id, created_at, incoming.word_count, incoming.document_id)
        on conflict (user_id, first_snapshot_document_id) where first_snapshot_document_id is not null do nothing;
      end if;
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
