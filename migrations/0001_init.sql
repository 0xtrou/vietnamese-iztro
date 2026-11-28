-- Tuvi app — D1 schema (thay Supabase Postgres).
-- Auth: Better Auth (user / session / account / verification) — schema sinh bởi better-auth getMigrations().
-- App: charts, entitlements, llm_cache, llm_quota, llm_requests, app_config.
-- Knowledge tables nằm ở 0002_knowledge.sql (generated).
--
-- Khác biệt so với Postgres:
--   - uuid → TEXT (sinh ở app bằng crypto.randomUUID())
--   - jsonb → TEXT JSON
--   - timestamptz → TEXT ISO-8601 UTC (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
--   - RLS → kiểm tra quyền ở tầng app (src/lib/actions/chart.ts, /api/interpret)
--   - RPC consume_quota / consume_budget → câu UPDATE ... RETURNING atomic (src/lib/server/llm-*.ts)

-- ── Better Auth ─────────────────────────────────────────────────────────────
create table "user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" integer not null, "image" text, "createdAt" date not null, "updatedAt" date not null);
create table "session" ("id" text not null primary key, "expiresAt" date not null, "token" text not null unique, "createdAt" date not null, "updatedAt" date not null, "ipAddress" text, "userAgent" text, "userId" text not null references "user" ("id") on delete cascade);
create table "account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" date, "refreshTokenExpiresAt" date, "scope" text, "password" text, "createdAt" date not null, "updatedAt" date not null);
create table "verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" date not null, "createdAt" date not null, "updatedAt" date not null);
create index "session_userId_idx" on "session" ("userId");
create index "account_userId_idx" on "account" ("userId");
create index "verification_identifier_idx" on "verification" ("identifier");

-- ── charts ──────────────────────────────────────────────────────────────────
create table charts (
  id          text primary key,
  user_id     text not null references "user"(id) on delete cascade,
  name        text not null,
  input       text not null,            -- BirthInput JSON
  is_public   integer not null default 1,
  created_at  text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index charts_user_id_idx on charts(user_id);
create index charts_created_at_idx on charts(created_at desc);

create trigger charts_touch_updated_at after update on charts
for each row when new.updated_at = old.updated_at
begin
  update charts set updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') where id = new.id;
end;

-- ── entitlements (reserved — chưa dùng) ────────────────────────────────────
create table entitlements (
  id           text primary key,
  user_id      text not null references "user"(id) on delete cascade,
  chart_id     text not null references charts(id) on delete cascade,
  scope        text not null default 'all' check (scope in ('all', 'palace', 'star', 'overview')),
  amount_vnd   integer not null default 150000,
  payment_ref  text,
  purchased_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique(user_id, chart_id, scope)
);

-- ── llm_cache ───────────────────────────────────────────────────────────────
create table llm_cache (
  cache_key       text primary key,
  chart_id        text references charts(id) on delete cascade,
  scope           text not null,
  layer           text,
  frame           text,
  branch          text,
  domain          text,
  period_key      text,
  prompt_version  text not null,
  text            text not null,
  token_estimate  integer,
  created_at      text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index llm_cache_chart_idx on llm_cache(chart_id);
create index llm_cache_created_idx on llm_cache(created_at desc);

-- ── llm_quota — fixed-window per user ──────────────────────────────────────
create table llm_quota (
  user_id          text primary key references "user"(id) on delete cascade,
  hourly_count     integer not null default 0,
  hourly_reset_at  text not null,
  daily_count      integer not null default 0,
  daily_reset_at   text not null,
  in_flight        integer not null default 0,
  updated_at       text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- ── llm_requests — audit log ────────────────────────────────────────────────
create table llm_requests (
  id           text primary key,
  user_id      text references "user"(id) on delete set null,
  chart_id     text references charts(id) on delete cascade,
  cache_key    text not null,
  cached       integer not null,
  scope        text not null,
  layer        text,
  frame        text,
  duration_ms  integer,
  created_at   text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index llm_requests_user_created_idx on llm_requests(user_id, created_at desc);
create index llm_requests_chart_idx on llm_requests(chart_id);

-- ── app_config — runtime config (JSON value) ───────────────────────────────
create table app_config (
  key         text primary key,
  value       text not null,
  updated_at  text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  note        text
);

insert into app_config (key, value, note) values
  ('rate_limits', '{"hourly": 30, "daily": 100}',
   'Per-user limits on FRESH LLM calls (cache hits do not count).'),
  ('budget', '{"daily_max_requests": 5000, "daily_alert_threshold": 4000, "enabled": true}',
   'Org-level daily fresh-request cap. enabled=false disables budget gate. Reset at midnight UTC.'),
  ('features', '{"cache_enabled": true, "audit_enabled": true, "rate_limit_enabled": true}',
   'Feature toggles. Set to false to bypass corresponding gate (debugging only).'),
  ('budget_state', '{"daily_count": 0, "daily_reset_at": null}',
   'Mutable counter — current day fresh request count. Reset by API on day rollover.');
