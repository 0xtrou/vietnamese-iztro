-- Tuvi app — initial schema (charts + entitlements)
-- Run in Supabase SQL Editor (Dashboard → SQL Editor → New query → paste → Run)

-- ────────────────────────────────────────────────────────────────────────────
-- Extensions
-- ────────────────────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ────────────────────────────────────────────────────────────────────────────
-- charts
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.charts (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  -- BirthInput shape — { name, gender, calendar, date, timeIndex, isLeapMonth? }
  input       jsonb not null,
  -- Future: cached astrolabe (computed iztro output) for fast SSR. Defer.
  is_public   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists charts_user_id_idx on public.charts(user_id);
create index if not exists charts_created_at_idx on public.charts(created_at desc);

-- ────────────────────────────────────────────────────────────────────────────
-- entitlements — paid access for detailed LLM reports
-- ────────────────────────────────────────────────────────────────────────────
create table if not exists public.entitlements (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  chart_id     uuid not null references public.charts(id) on delete cascade,
  -- 'all' = full LLM report bundle; reserved for future granular scopes
  scope        text not null default 'all' check (scope in ('all', 'palace', 'star', 'overview')),
  amount_vnd   integer not null default 150000,
  payment_ref  text,    -- gateway transaction id (filled when payment integrated)
  purchased_at timestamptz not null default now(),

  unique(user_id, chart_id, scope)
);

create index if not exists entitlements_user_chart_idx on public.entitlements(user_id, chart_id);

-- ────────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- ────────────────────────────────────────────────────────────────────────────
alter table public.charts enable row level security;
alter table public.entitlements enable row level security;

-- charts: any signed-in user (or anon via shareable link if is_public) can SELECT
-- (decision: charts public-by-link by default; row visibility based on is_public flag)
drop policy if exists "charts_select_public" on public.charts;
create policy "charts_select_public"
  on public.charts for select
  using (is_public or auth.uid() = user_id);

drop policy if exists "charts_insert_own" on public.charts;
create policy "charts_insert_own"
  on public.charts for insert
  with check (auth.uid() = user_id);

drop policy if exists "charts_update_own" on public.charts;
create policy "charts_update_own"
  on public.charts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "charts_delete_own" on public.charts;
create policy "charts_delete_own"
  on public.charts for delete
  using (auth.uid() = user_id);

-- entitlements: only the buyer can read their own; only buyer can insert their own
-- Service role (server-side post-payment-webhook) will bypass RLS.
drop policy if exists "entitlements_select_own" on public.entitlements;
create policy "entitlements_select_own"
  on public.entitlements for select
  using (auth.uid() = user_id);

drop policy if exists "entitlements_insert_own" on public.entitlements;
create policy "entitlements_insert_own"
  on public.entitlements for insert
  with check (auth.uid() = user_id);

-- No update / delete policies — entitlements are append-only.

-- ────────────────────────────────────────────────────────────────────────────
-- Trigger: keep updated_at fresh
-- ────────────────────────────────────────────────────────────────────────────
create or replace function public.tg_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists charts_touch_updated_at on public.charts;
create trigger charts_touch_updated_at
  before update on public.charts
  for each row execute function public.tg_touch_updated_at();
