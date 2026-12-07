# SUPABASE.md

Setup + maintenance guide cho Supabase backend (auth + charts + entitlements).

## Project info

- Project URL: `https://hsdcwzbcqiaxzrcvqgcm.supabase.co`
- Dashboard: https://supabase.com/dashboard/project/hsdcwzbcqiaxzrcvqgcm

## Initial setup (one-time)

### 1. Run database migration

Vào **Dashboard → SQL Editor → New query**, paste nội dung `supabase/migrations/001_init.sql` rồi **Run**.

Tạo 2 tables:
- `public.charts` (user_id, name, input JSONB, is_public, timestamps)
- `public.entitlements` (user_id × chart_id × scope, amount_vnd, payment_ref)

Plus RLS policies + trigger touch updated_at.

### 2. Enable Email auth (magic link / OTP)

**Dashboard → Authentication → Providers → Email**:
- Enable Email provider: ON
- Confirm email: tùy chọn (recommend OFF cho passwordless flow nhanh)
- Secure email change: ON
- Email OTP expiry: 3600s default OK

**Dashboard → Authentication → Email Templates → Magic Link**:
- Customize subject + body nếu muốn (default OK)

### 3. Enable Google OAuth

**Google Cloud Console**:
1. Tạo OAuth 2.0 Client ID (Web application)
2. Authorized redirect URIs:
   - `https://hsdcwzbcqiaxzrcvqgcm.supabase.co/auth/v1/callback`
3. Copy Client ID + Client Secret

**Supabase Dashboard → Authentication → Providers → Google**:
- Enable: ON
- Paste Client ID + Client Secret
- Skip nonce check: OFF (default secure)

### 4. Enable Facebook OAuth

**Facebook Developers → My Apps → Create App** (Consumer type):
1. Add Facebook Login product
2. Settings → Valid OAuth Redirect URIs:
   - `https://hsdcwzbcqiaxzrcvqgcm.supabase.co/auth/v1/callback`
3. App Settings → Basic → copy App ID + App Secret

**Supabase Dashboard → Authentication → Providers → Facebook**:
- Enable: ON
- Paste App ID (Client ID) + App Secret

### 5. URL configuration ⚠ QUAN TRỌNG

**Dashboard → Authentication → URL Configuration**:

- **Site URL**: `https://opensource.solo.engineer/iztro`
  (KHÔNG để `localhost` — đây là fallback redirect khi `redirect_to` bị reject)
- **Redirect URLs** (allow list):
  - `https://opensource.solo.engineer/iztro/auth/callback`
  - `https://opensource.solo.engineer/iztro/**` (wildcard cho mọi subpath nếu muốn)
  - `http://localhost:3000/auth/callback` (dev)

**Symptom của misconfig**: sau khi click Google → redirect về `localhost:3000/?code=...`
thay vì `opensource.solo.engineer/iztro/auth/callback?code=...`. Code exchange fail, user không signin được.

**Fix tạm thời (đã có trong code)**: home page (`app/page.tsx`) auto-forward stray
`?code=` xuống `/auth/callback` để session vẫn set được. Nhưng vẫn nên fix Site URL
trong dashboard để flow đúng.

## Env vars

Trong `.env.local`:

```bash
# Public (exposed to browser via NEXT_PUBLIC_*) — read-only access via RLS
NEXT_PUBLIC_SUPABASE_URL=https://hsdcwzbcqiaxzrcvqgcm.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_<token>

# Server-only — bypasses RLS for system tables (llm_cache, llm_quota, audit, config)
# Lấy từ Dashboard → Settings → API Keys → Secret keys → sb_secret_*
# (Đây là new API key system, replaces legacy service_role key)
SUPABASE_SECRET_KEY=sb_secret_<token>
```

⚠ `SUPABASE_SECRET_KEY` KHÔNG prefix `NEXT_PUBLIC_` — exposed = full DB access bypass mọi RLS. Chỉ dùng server-side, không log.

**Backward compat**: code fall back to `SUPABASE_SERVICE_ROLE_KEY` nếu `SUPABASE_SECRET_KEY` không set, nhưng nên migrate sang key mới (legacy service_role outdated).

## Migrations

Run theo thứ tự trong Dashboard SQL Editor:

1. `supabase/migrations/001_init.sql` — charts + entitlements
2. `supabase/migrations/002_llm_infra.sql` — llm_cache + llm_quota + llm_requests + app_config

Migration 002 tạo:
- `llm_cache` — server-side L2 cache (cross-device, permanent, keyed bằng PROMPT_VERSION)
- `llm_quota` — per-user hourly + daily counters (fixed-window)
- `llm_requests` — audit log mọi request (cached or fresh)
- `app_config` — runtime config table với 4 rows initial: rate_limits, budget, features, budget_state

Tất cả 4 bảng này có RLS deny-all → chỉ service role đọc/ghi được.

## Schema overview

### `charts`
| col | type | notes |
|---|---|---|
| id | uuid PK | auto |
| user_id | uuid FK → auth.users | owner |
| name | text | hiển thị |
| input | jsonb | BirthInput payload (gender, date, time, calendar...) |
| is_public | boolean default true | shareable link |
| created_at, updated_at | timestamptz | auto |

RLS:
- SELECT: `is_public OR auth.uid() = user_id` → ai có link cũng đọc được nếu public
- INSERT/UPDATE/DELETE: chỉ owner

### `entitlements`
| col | type | notes |
|---|---|---|
| id | uuid PK | auto |
| user_id | uuid FK | buyer |
| chart_id | uuid FK | which chart unlocked |
| scope | text | 'all' \| 'palace' \| 'star' \| 'overview' |
| amount_vnd | int | 150000 default |
| payment_ref | text | gateway transaction id (filled later) |
| purchased_at | timestamptz | auto |

UNIQUE(user_id, chart_id, scope) — không buy lại scope đã có.

RLS:
- SELECT: chỉ owner buyer thấy
- INSERT: chỉ buyer tự insert (post-payment webhook sẽ dùng service role bypass RLS để insert)
- Không có UPDATE/DELETE policies → append-only

## Common ops

```sql
-- List user's charts
select id, name, created_at, is_public from charts
where user_id = auth.uid()
order by created_at desc;

-- Check entitlements for a chart
select * from entitlements
where user_id = auth.uid() and chart_id = '<chart-id>';

-- Manually grant entitlement (admin via service role / SQL editor)
insert into entitlements (user_id, chart_id, scope, payment_ref)
values ('<user-uuid>', '<chart-uuid>', 'all', 'manual-grant');
```

## Future migrations

Pattern: `supabase/migrations/00X_<short_name>.sql`. Number tăng dần, tên describe purpose.

Để CI/CD apply migrations tự động sau này, cài Supabase CLI + `supabase db push`. Hiện tại run thủ công qua Dashboard SQL Editor.
