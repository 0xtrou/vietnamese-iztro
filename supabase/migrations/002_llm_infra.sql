-- Tuvi app — LLM infrastructure
--   1. Persistent cache (cross-device, cost saver)
--   2. Per-user rate limit (sliding fixed-window)
--   3. Audit log (every request, cached or fresh)
--   4. Runtime config (rate limits + budget — editable via dashboard)
--
-- All operations from API server use SERVICE ROLE key → bypass RLS.
-- RLS on these tables denies everything by default to prevent client access.

-- ────────────────────────────────────────────────────────────────────────────
-- llm_cache — persistent cache, server-side L2
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.llm_cache (
  cache_key       text primary key,
  chart_id        uuid references public.charts(id) on delete cascade,
  scope           text not null,              -- 'palace' | 'overview' | 'star'
  layer           text,                        -- 'truyenthong' | 'tamly' | 'tamlinh' | star scope variants
  frame           text,                        -- 'lesson' | 'nature'
  branch          text,                        -- palace branch (palace + star)
  domain          text,                        -- overview domain or star name
  period_key      text,                        -- "{kind}:{label}"
  prompt_version  text not null,
  text            text not null,
  token_estimate  integer,
  created_at      timestamptz not null default now()
);

create index if not exists llm_cache_chart_idx on public.llm_cache(chart_id);
create index if not exists llm_cache_created_idx on public.llm_cache(created_at desc);

-- ────────────────────────────────────────────────────────────────────────────
-- llm_quota — per-user fixed-window counters
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.llm_quota (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  hourly_count     integer not null default 0,
  hourly_reset_at  timestamptz not null default now() + interval '1 hour',
  daily_count      integer not null default 0,
  daily_reset_at   timestamptz not null default now() + interval '1 day',
  updated_at       timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────────────────
-- llm_requests — audit log
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.llm_requests (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid references auth.users(id) on delete set null,
  chart_id     uuid references public.charts(id) on delete cascade,
  cache_key    text not null,
  cached       boolean not null,        -- true = served from cache (no LLM call)
  scope        text not null,
  layer        text,
  frame        text,
  duration_ms  integer,
  created_at   timestamptz not null default now()
);

create index if not exists llm_requests_user_created_idx on public.llm_requests(user_id, created_at desc);
create index if not exists llm_requests_chart_idx on public.llm_requests(chart_id);

-- ────────────────────────────────────────────────────────────────────────────
-- app_config — runtime config (admin editable)
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.app_config (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now(),
  note        text
);

-- Initial config rows
insert into public.app_config (key, value, note) values
  ('rate_limits',
   '{"hourly": 30, "daily": 100}'::jsonb,
   'Per-user limits on FRESH LLM calls (cache hits do not count). Adjust via dashboard.'),
  ('budget',
   '{"daily_max_requests": 5000, "daily_alert_threshold": 4000, "enabled": true}'::jsonb,
   'Org-level daily fresh-request cap. enabled=false disables budget gate. Reset at midnight UTC.'),
  ('features',
   '{"cache_enabled": true, "audit_enabled": true, "rate_limit_enabled": true}'::jsonb,
   'Feature toggles. Set to false to bypass corresponding gate (debugging only).')
on conflict (key) do nothing;

-- daily request counter (separate row in app_config, mutable)
insert into public.app_config (key, value, note) values
  ('budget_state',
   '{"daily_count": 0, "daily_reset_at": null}'::jsonb,
   'Mutable counter — current day fresh request count. Reset by API on day rollover.')
on conflict (key) do nothing;

-- ────────────────────────────────────────────────────────────────────────────
-- RLS — deny everything to client; only service role accesses these tables
-- ────────────────────────────────────────────────────────────────────────────
alter table public.llm_cache enable row level security;
alter table public.llm_quota enable row level security;
alter table public.llm_requests enable row level security;
alter table public.app_config enable row level security;

-- No policies = effectively deny all for non-service-role.
-- Service role bypasses RLS automatically.

-- Trigger: keep updated_at fresh on app_config + llm_quota
create or replace function public.tg_touch_updated_at_app()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists app_config_touch on public.app_config;
create trigger app_config_touch
  before update on public.app_config
  for each row execute function public.tg_touch_updated_at_app();

drop trigger if exists llm_quota_touch on public.llm_quota;
create trigger llm_quota_touch
  before update on public.llm_quota
  for each row execute function public.tg_touch_updated_at_app();
