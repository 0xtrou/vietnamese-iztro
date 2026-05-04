-- Tuvi-app — atomic gating functions (race-free quota/budget/concurrency)
--
-- Replaces JS check-then-write pattern in llm-quota.ts + llm-budget.ts which
-- has TOCTOU race: 20 parallel requests all read count=29, all pass < 30 check,
-- all increment to 30+. Now: single SQL UPDATE with predicate is atomic per row.

-- ────────────────────────────────────────────────────────────────────────────
-- llm_quota: add in_flight column for concurrency limiting
-- ────────────────────────────────────────────────────────────────────────────
alter table public.llm_quota
  add column if not exists in_flight integer not null default 0;

-- ────────────────────────────────────────────────────────────────────────────
-- consume_quota — atomic check + reset + increment
-- Returns: status text ('ok' | 'hourly_exceeded' | 'daily_exceeded' | 'concurrency_exceeded')
--          + counters
-- ────────────────────────────────────────────────────────────────────────────
create or replace function public.consume_quota(
  p_user_id          uuid,
  p_hourly_limit     integer,
  p_daily_limit      integer,
  p_concurrency_max  integer default 5
)
returns table (
  status            text,
  hourly_count      integer,
  hourly_reset_at   timestamptz,
  daily_count       integer,
  daily_reset_at    timestamptz,
  in_flight         integer
)
language plpgsql
security definer
as $$
declare
  v_now            timestamptz := now();
  v_hourly_count   integer;
  v_hourly_reset   timestamptz;
  v_daily_count    integer;
  v_daily_reset    timestamptz;
  v_in_flight      integer;
begin
  -- Upsert with reset-on-expiry + atomic check-and-increment
  insert into public.llm_quota (user_id, hourly_count, hourly_reset_at, daily_count, daily_reset_at, in_flight)
  values (p_user_id, 0, v_now + interval '1 hour', 0, v_now + interval '1 day', 0)
  on conflict (user_id) do nothing;

  -- Lock the row + read fresh state with reset applied
  select
    case when q.hourly_reset_at <= v_now then 0 else q.hourly_count end,
    case when q.hourly_reset_at <= v_now then v_now + interval '1 hour' else q.hourly_reset_at end,
    case when q.daily_reset_at  <= v_now then 0 else q.daily_count  end,
    case when q.daily_reset_at  <= v_now then v_now + interval '1 day'  else q.daily_reset_at  end,
    q.in_flight
  into v_hourly_count, v_hourly_reset, v_daily_count, v_daily_reset, v_in_flight
  from public.llm_quota q
  where q.user_id = p_user_id
  for update;

  -- Check limits
  if v_in_flight >= p_concurrency_max then
    return query select 'concurrency_exceeded'::text, v_hourly_count, v_hourly_reset, v_daily_count, v_daily_reset, v_in_flight;
    return;
  end if;
  if v_hourly_count >= p_hourly_limit then
    return query select 'hourly_exceeded'::text, v_hourly_count, v_hourly_reset, v_daily_count, v_daily_reset, v_in_flight;
    return;
  end if;
  if v_daily_count >= p_daily_limit then
    return query select 'daily_exceeded'::text, v_hourly_count, v_hourly_reset, v_daily_count, v_daily_reset, v_in_flight;
    return;
  end if;

  -- All checks passed — increment counters atomically
  update public.llm_quota
  set hourly_count    = v_hourly_count + 1,
      hourly_reset_at = v_hourly_reset,
      daily_count     = v_daily_count + 1,
      daily_reset_at  = v_daily_reset,
      in_flight       = v_in_flight + 1
  where user_id = p_user_id;

  return query select 'ok'::text, (v_hourly_count + 1)::integer, v_hourly_reset, (v_daily_count + 1)::integer, v_daily_reset, (v_in_flight + 1)::integer;
end;
$$;

-- Decrement in_flight after stream completes (success or fail)
create or replace function public.release_in_flight(p_user_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update public.llm_quota
  set in_flight = greatest(in_flight - 1, 0)
  where user_id = p_user_id;
end;
$$;

-- ────────────────────────────────────────────────────────────────────────────
-- consume_budget — atomic org-wide daily cap
-- ────────────────────────────────────────────────────────────────────────────
create or replace function public.consume_budget(
  p_daily_max integer
)
returns table (
  status        text,
  daily_count   integer,
  daily_reset_at timestamptz
)
language plpgsql
security definer
as $$
declare
  v_now           timestamptz := now();
  v_tomorrow_utc  timestamptz;
  v_state         jsonb;
  v_count         integer;
  v_reset_at      timestamptz;
begin
  -- Compute tomorrow UTC midnight (parenthesize before `at time zone`)
  v_tomorrow_utc := (date_trunc('day', v_now at time zone 'UTC') + interval '1 day') at time zone 'UTC';

  -- Lock the budget_state row
  select value into v_state
  from public.app_config
  where key = 'budget_state'
  for update;

  v_count := coalesce((v_state->>'daily_count')::integer, 0);
  v_reset_at := coalesce((v_state->>'daily_reset_at')::timestamptz, v_tomorrow_utc);

  -- Day rollover
  if v_reset_at <= v_now then
    v_count := 0;
    v_reset_at := v_tomorrow_utc;
  end if;

  -- Check
  if v_count >= p_daily_max then
    return query select 'exceeded'::text, v_count, v_reset_at;
    return;
  end if;

  -- Increment
  v_count := v_count + 1;
  update public.app_config
  set value = jsonb_build_object(
    'daily_count', v_count,
    'daily_reset_at', v_reset_at
  )
  where key = 'budget_state';

  return query select 'ok'::text, v_count, v_reset_at;
end;
$$;

-- ────────────────────────────────────────────────────────────────────────────
-- prune_old_cache — TTL cleanup. Call periodically (cron / manual / Edge Function).
-- ────────────────────────────────────────────────────────────────────────────
create or replace function public.prune_old_cache(
  p_keep_version  text,                 -- only keep rows with this prompt_version
  p_max_age_days  integer default 90
)
returns integer  -- rows deleted
language plpgsql
security definer
as $$
declare
  v_deleted integer;
begin
  delete from public.llm_cache
  where prompt_version != p_keep_version
     or created_at < now() - (p_max_age_days || ' days')::interval;
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

-- ────────────────────────────────────────────────────────────────────────────
-- Permissions: only service role can call these (default for SECURITY DEFINER + RLS deny-all)
-- ────────────────────────────────────────────────────────────────────────────
revoke all on function public.consume_quota(uuid, integer, integer, integer) from public;
revoke all on function public.release_in_flight(uuid) from public;
revoke all on function public.consume_budget(integer) from public;
revoke all on function public.prune_old_cache(text, integer) from public;
grant execute on function public.consume_quota(uuid, integer, integer, integer) to service_role;
grant execute on function public.release_in_flight(uuid) to service_role;
grant execute on function public.consume_budget(integer) to service_role;
grant execute on function public.prune_old_cache(text, integer) to service_role;
