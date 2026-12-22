# TESTING.md

## Unit tests

Vitest, mocked Supabase client. Run:

```bash
npm test                # one-shot
npm run test:watch      # watch mode
```

### Kiểm tra trước khi nâng iztro

```bash
npm test -- tests/ttl- tests/viet- tests/chart-options.test.ts
```

Bộ `ttl-*` đối chiếu bảng và lá số mẫu Tân Biên. `viet-calendar` kiểm tra thêm lịch GMT+7 và quy ước riêng của app. Không đổi ngày âm của mẫu cách cục khi cập nhật lịch. Giữ một bản CommonJS duy nhất của `lunar-typescript` cho cả `iztro` và `lunar-lite` (kiểm tra bằng `npm ls lunar-typescript`).

**Coverage**:
- `tests/config.test.ts` — config TTL cache, default merge, invalidation, DB error fallback
- `tests/llm-cache-db.test.ts` — get hit/miss, save guard (skip <50 chars), upsert correctness
- `tests/llm-quota.test.ts` — first call, increment, hourly/daily exceeded, window expiry reset
- `tests/llm-budget.test.ts` — disabled bypass, increment, at-limit reject, day rollover

19 unit tests cover all 4 server-side gating modules.

## Manual e2e via curl

These exercise the live API. Need:
- A signed-in browser session (export the cookie below)
- A chart you own (and one you don't, for negative cases)

### Get session cookie

DevTools → Application → Cookies → `https://opensource.solo.engineer/iztro` → copy `sb-<project>-auth-token` value.

```bash
export COOKIE='sb-hsdcwzbcqiaxzrcvqgcm-auth-token=...'
export CHART_ID='your-chart-uuid'
export OTHER_CHART_ID='someone-elses-chart-uuid'
```

### 1. Anonymous request → 401

```bash
curl -s -o /tmp/r.json -w "%{http_code}\n" -X POST \
  -H "Content-Type: application/json" \
  -d "{\"scope\":\"palace\",\"cacheKey\":\"manual\",\"payload\":{\"chartId\":\"$CHART_ID\",\"layer\":\"tamly\",\"frame\":\"nature\",\"palaceName\":\"Mệnh\"}}" \
  https://opensource.solo.engineer/iztro/api/interpret
# Expect: 401 + "Bạn cần đăng nhập"
cat /tmp/r.json
```

### 2. Authed request to NOT-OWNED chart → 403

```bash
curl -s -o /tmp/r.json -w "%{http_code}\n" -X POST \
  -H "Cookie: $COOKIE" \
  -H "Content-Type: application/json" \
  -d "{\"scope\":\"palace\",\"cacheKey\":\"manual\",\"payload\":{\"chartId\":\"$OTHER_CHART_ID\",\"layer\":\"tamly\",\"frame\":\"nature\",\"palaceName\":\"Mệnh\"}}" \
  https://opensource.solo.engineer/iztro/api/interpret
# Expect: 403
cat /tmp/r.json
```

### 3. Owner — fresh request (cache MISS) — first time generating

```bash
KEY="manual-test-$(date +%s)"
curl -sN -X POST \
  -H "Cookie: $COOKIE" \
  -H "Content-Type: application/json" \
  -D /tmp/headers.txt \
  -d "{\"scope\":\"palace\",\"cacheKey\":\"$KEY\",\"payload\":{\"chartId\":\"$CHART_ID\",\"layer\":\"tamly\",\"frame\":\"nature\",\"palaceName\":\"Mệnh\",\"palaceBranch\":\"Dần\",\"heavenlyStem\":\"Giáp\",\"majorStars\":[],\"minorStars\":[],\"adjectiveStars\":[],\"detectedPatterns\":[],\"phiHoaSummary\":[],\"natalAnchor\":{\"soulBranch\":\"Dần\",\"bodyBranch\":\"Dần\"},\"birth\":{\"name\":\"X\",\"gender\":\"Nam\",\"dateLabel\":\"DL 1995-01-01\",\"timeLabel\":\"Tý\"},\"periodLabel\":\"Bản Mệnh\"}}" \
  https://opensource.solo.engineer/iztro/api/interpret 2>&1 | head -20
grep -i "x-cache" /tmp/headers.txt   # Expect: X-Cache: MISS
```

### 4. Same key again (cache HIT) — should be near-instant

```bash
curl -sN -X POST \
  -H "Cookie: $COOKIE" \
  -H "Content-Type: application/json" \
  -D /tmp/headers.txt \
  -d "{\"scope\":\"palace\",\"cacheKey\":\"$KEY\",\"payload\":{...same as above...}}" \
  https://opensource.solo.engineer/iztro/api/interpret > /tmp/sse.txt
grep -i "x-cache" /tmp/headers.txt   # Expect: X-Cache: HIT
wc -l /tmp/sse.txt                    # Should be many lines (cached text replayed)
```

### 5. Force regen (owner only, bypass cache)

```bash
curl -sN -X POST \
  -H "Cookie: $COOKIE" \
  -H "Content-Type: application/json" \
  -D /tmp/headers.txt \
  -d "{\"scope\":\"palace\",\"cacheKey\":\"$KEY\",\"force\":true,\"payload\":{...}}" \
  https://opensource.solo.engineer/iztro/api/interpret
grep -i "x-cache" /tmp/headers.txt   # Expect: X-Cache: MISS (forced)
```

### 6. Rate limit (manual stress)

Loop with unique cache keys to bypass cache, hit fresh quota:

```bash
for i in $(seq 1 35); do
  KEY="stress-$(date +%s)-$i"
  STATUS=$(curl -s -o /tmp/r.json -w "%{http_code}" -X POST \
    -H "Cookie: $COOKIE" -H "Content-Type: application/json" \
    -d "{\"scope\":\"palace\",\"cacheKey\":\"$KEY\",\"payload\":{\"chartId\":\"$CHART_ID\",...}}" \
    https://opensource.solo.engineer/iztro/api/interpret)
  echo "$i: $STATUS"
  if [ "$STATUS" = "429" ]; then cat /tmp/r.json; break; fi
done
# Expect 429 around request 31 (default hourly limit 30)
```

## Inspecting state via SQL

In Supabase Dashboard → SQL Editor:

```sql
-- Recent cache entries
select cache_key, scope, layer, length(text) as len, created_at
from llm_cache
order by created_at desc limit 20;

-- Audit log: cache hit ratio last 24h
select
  count(*) filter (where cached) as hits,
  count(*) filter (where not cached) as misses,
  round(100.0 * count(*) filter (where cached) / count(*), 1) as hit_pct
from llm_requests
where created_at > now() - interval '24 hours';

-- Top users by request volume today
select user_id, count(*) as requests, count(*) filter (where cached) as cached_count
from llm_requests
where created_at::date = current_date
group by user_id order by requests desc limit 20;

-- Current quota state (per user)
select user_id, hourly_count, hourly_reset_at, daily_count, daily_reset_at
from llm_quota
order by daily_count desc limit 20;

-- Today's budget consumption
select value->>'daily_count' as count, value->>'daily_reset_at' as reset_at
from app_config where key = 'budget_state';
```

## Tweaking config without redeploy

```sql
-- Loosen rate limit
update app_config set value = '{"hourly": 60, "daily": 200}'::jsonb
where key = 'rate_limits';

-- Disable budget gate temporarily
update app_config set value = jsonb_set(value, '{enabled}', 'false')
where key = 'budget';

-- Disable cache (debug only — every request hits LLM)
update app_config set value = jsonb_set(value, '{cache_enabled}', 'false')
where key = 'features';

-- Reset budget counter (force a fresh day)
update app_config set value = '{"daily_count": 0, "daily_reset_at": null}'::jsonb
where key = 'budget_state';
```

Config TTL: 60s in-memory cache. Edits picked up within a minute (or instantly via `pm2 restart tuvi-app`).
