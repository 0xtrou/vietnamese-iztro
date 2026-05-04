-- Fix consume_budget: parenthesization on `at time zone` after interval addition
-- Original used: date_trunc(...) + interval '1 day' at time zone 'UTC'
-- Postgres parses this as `interval '1 day' at time zone 'UTC'` which is invalid.
-- Fix: parenthesize the addition before applying `at time zone`.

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
  -- Compute tomorrow UTC midnight, properly parenthesized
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

revoke all on function public.consume_budget(integer) from public;
grant execute on function public.consume_budget(integer) to service_role;
