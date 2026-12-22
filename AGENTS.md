# AGENTS.md

Hướng dẫn cho agent khi làm việc trong repo này. File này lấy nền từ `CLAUDE.md`, nhưng đã cập nhật theo code hiện tại và takeover research ngày 2026-05-07.

## Project overview

**Story** (tên cũ tuvi-app) là ứng dụng web Next.js 14 cho lá số Tử Vi Đẩu Số tiếng Việt.

Triết lý sản phẩm: **phản chiếu, không phải bói**. `iztro` xử lý calendar math và astrolabe math. App dùng dữ liệu đó để tạo ngôn ngữ phản chiếu hành vi, không tiên đoán số phận.

Không viết nội dung kiểu:

- “Bạn sẽ giàu.”
- “Bạn chắc chắn ly hôn.”
- “Năm này sẽ bệnh.”
- “Bạn là linh hồn X.”

Viết kiểu:

- “Mẫu này gợi ý một cách bạn có thể phản ứng khi áp lực tăng.”
- “Điểm cần quan sát là...”
- “Câu hỏi tốt ở đây là...”

## Current stack

- Next.js `14.2.15` App Router + TypeScript
- React 18
- Supabase Auth + Supabase DB + RLS
- Supabase admin/secret client cho server-only system tables
- `iztro` `2.5.4`, locale chính là `vi-VN`
- OpenAI-compatible LLM endpoint qua `/api/interpret`
- LLM streaming SSE, cache, quota, budget, audit
- DB-backed knowledge packs cho interpretation
- `pdfmake` + `html2canvas` cho PDF export
- Vitest cho unit tests
- Tailwind có config, nhưng UI hiện chủ yếu dùng inline styles + CSS variables

## Current architecture

```text
Home/auth
  / → page.tsx
    → HomeShell
      → OnboardScreen
      → createChart()
      → Supabase charts

Chart
  /chart/[id]
    → getChart()
    → ChartShell
      → computeAstrolabe(chart.input)
      → ChartScreen
        → ChartView
        → ExportMenu

Palace
  /chart/[id]/palace/[branch]
    → getChart() + owner check
    → PalaceShell
      → computeAstrolabe()
      → resolvePeriod()
      → PalaceScreen
        → useKnowledge()
        → buildPalaceKnowledgePack()
        → PalaceCircuitResponsive
        → owner-only SynthesisPanel → /api/interpret

Overview
  /chart/[id]/overview
    → getChart() + owner check
    → OverviewShell
      → computeAstrolabe()
      → resolvePeriod()
      → OverviewScreen
        → buildDomainKnowledgePack()
        → owner-only domain/chart-frame synthesis → /api/interpret

Knowledge
  KnowledgeProvider
    → /api/knowledge
      → loadKnowledgeDump()
      → Supabase knowledge tables via adminClient()
      → buildKnowledgeIndex()

LLM
  client thin params
    → /api/interpret
      → validateParams()
      → auth + owner check
      → deriveAstrolabeAndPeriod()
      → cache/probe
      → quota
      → budget
      → build prompt
      → upstream /chat/completions stream
      → normalized SSE
      → cache + audit

PDF
  ExportMenu
    → PdfExportOverlay
      → buildFullReportDocDefinition()
      → computeAstrolabe()
      → build packs
      → probe cached LLM text only
      → rasterize ChartView
      → pdfmake Blob
```

## Important files

| Path | Why it matters |
| --- | --- |
| `src/lib/iztro-service.ts` | Core astrology facade: validate input, compute astrolabe, resolve periods, phi hóa, yearly extras, Tuần/Triệt, rings, legacy localStorage helpers. |
| `src/lib/iztro-corrections.ts` | Local corrections applied to every computed astrolabe. Any change affects UI, LLM, PDF. |
| `src/lib/actions/chart.ts` | Server actions for chart CRUD/import/list under Supabase auth/RLS. |
| `src/lib/supabase/server.ts` | Server Supabase client with cookies. |
| `src/lib/supabase/admin.ts` | Secret-key admin client. Server-only. Never import into client code. |
| `src/app/api/interpret/route.ts` | Central LLM proxy: auth, owner check, cache, quota, budget, prompt, stream, audit. |
| `src/lib/server/build-payload.ts` | Trust boundary: validates thin client params and rebuilds chart data server-side. |
| `src/lib/server/knowledge-db.ts` | Loads DB-backed Tử Vi knowledge dump. |
| `src/lib/interpretation/knowledge-types.ts` | Converts knowledge dump into lookup maps. |
| `src/lib/interpretation/knowledge-pack.ts` | Builds palace-level knowledge pack. High-risk merge logic for phi hóa in/out. |
| `src/lib/interpretation/domain-pack.ts` | Builds overview-domain packs. |
| `src/lib/interpretation/period-pack.ts` | Builds decadal/yearly period packs. |
| `src/lib/server/synthesis-prompt.ts` | Main synthesis prompts and voice rules. |
| `src/components/chart/ChartView.tsx` | Canonical 12-palace chart UI, also used by PDF rasterization. |
| `src/lib/pdf/build-full-report.ts` | PDF orchestration. Touches chart math, packs, cache probes, rasterization, builders. |
| `src/lib/pdf/chart-image.ts` | Browser-only DOM rasterizer. Fragile around theme/layout. |
| `supabase/migrations/*` | DB schema/content source of truth. Docs may be stale. |
| `scripts/apply-migration-*` | Operational content migrations for knowledge/cách-cục data. |

## Data, auth, and privacy rules

Current persistence is **not localStorage-only**.

- Primary chart storage: Supabase table `charts`.
- Auth: Supabase Auth.
- Visibility: `charts.is_public` plus RLS policies.
- Legacy localStorage chart functions still exist in `src/lib/iztro-service.ts` for migration/fallback paths.
- Theme prefs still use localStorage key `tuvi.prefs.v1`.
- Interpretation settings use localStorage key `tuvi-app:settings`.
- Knowledge data lives in Supabase knowledge tables and is exposed through `/api/knowledge`.
- LLM cache/quota/budget/audit/config live in Supabase system tables and RPCs.

Rules:

- Never expose `.env.local` values in docs, logs, or user-facing output.
- Never commit `.env`, `.env.local`, or real keys.
- Treat `SUPABASE_SECRET_KEY` as server-only.
- Never import `adminClient()` into client components.
- Never move knowledge/admin DB operations into browser code.
- Do not log birth data, journal-like content, or full LLM payloads casually.
- `/api/interpret` must keep rebuilding trusted payloads from `chartId`, not from client-provided full chart data.
- Non-owner synthesis should stay blocked both in UI and API.

## Environment variables

`.env.local` is gitignored.

Required for Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
SUPABASE_SECRET_KEY=sb_secret_xxx
```

Required for LLM synthesis:

```env
LLM_BASE_URL=https://llm.solo.engineer/v1
LLM_API_KEY=sk-...
LLM_MODEL=mastermind
```

Only `NEXT_PUBLIC_*` values can be read by client code. `SUPABASE_SECRET_KEY` and `LLM_API_KEY` are server-only.

## Interpretation and LLM rules

There are two interpretation systems.

### Legacy/static system

Files:

- `src/lib/interpretation/composer.ts`
- `src/lib/interpretation/overview.ts`
- `src/lib/interpretation/llm-prompt.ts`
- `clusters.ts`, `axes.ts`, `triangles.ts`, `special-patterns.ts`

Used by legacy scopes such as `palace`, `overview`, `star`.

### DB-backed knowledge-pack system

Files:

- `src/lib/interpretation/knowledge-types.ts`
- `src/lib/interpretation/knowledge-pack.ts`
- `src/lib/interpretation/domain-pack.ts`
- `src/lib/interpretation/period-pack.ts`
- `src/lib/server/knowledge-db.ts`
- `src/lib/server/synthesis-prompt.ts`

Used by current Phase 1 UI and Phase 2 synthesis:

- `palace-synthesis`
- `overview-synthesis`
- `chart-frame-synthesis`
- `period-synthesis`

LLM endpoint rules:

- `/api/interpret` accepts thin params only.
- It authenticates the user.
- It loads chart by `chartId`.
- It checks `chart.user_id === user.id` for synthesis.
- It derives astrolabe and period server-side.
- It checks cache before quota.
- `probe: true` returns cached text or `204`, never triggers fresh LLM.
- `force: true` consumes more quota and deletes current cache before regeneration.
- It saves cache only after clean upstream `[DONE]` and enough accumulated text.
- It must release in-flight quota slots in cleanup.

If you change `/api/interpret`, verify together:

- auth
- owner check
- cache hit
- cache miss probe
- quota fail
- budget fail
- upstream fail
- client SSE parsing
- cache save path
- in-flight release

## PDF export rules

PDF export is shipped, not pending.

Main path:

- `src/components/ExportMenu.tsx`
- `src/components/pdf/PdfExportOverlay.tsx`
- `src/lib/pdf/build-full-report.ts`
- `src/lib/pdf/runtime.ts`
- `src/lib/pdf/chart-image.ts`
- `src/lib/pdf-cache.ts`

Important behavior:

- Full report probes cached LLM text only. It does not generate fresh LLM text.
- PDF runtime is browser-only.
- `chart-image.ts` renders `ChartView` offscreen, forces light theme, rasterizes with `html2canvas`, then cleans up.
- PDF uses Be Vietnam Pro fonts from `public/fonts/` via pdfmake VFS.
- Any `ChartView` layout/style change can affect PDF output.

## iztro rules and pitfalls

`iztro` version: `2.5.4`.

Always compute with locale `vi-VN`.

```ts
astro.config({
  yearDivide: "exact",
  horoscopeDivide: "exact",
});
```

This means year/horoscope boundary follows **Lập Xuân**, not lunar New Year.

### `astro.bySolar()` and `astro.byLunar()`

```ts
astro.bySolar(date, timeIndex, gender, fixLeap, "vi-VN")
astro.byLunar(date, timeIndex, gender, isLeapMonth, fixLeap, "vi-VN")
```

- Date string is like `YYYY-M-D` or `YYYY-MM-DD`.
- `timeIndex` is `0..12`.
- `0` is early Tý hour.
- `12` is late Tý hour.
- Prefer solar input when possible.

### Palace ordering

`astrolabe.palaces` is ordered by earthly branch starting at **Dần index 0**:

```text
0 Dần
1 Mão
2 Thìn
3 Tỵ
4 Ngọ
5 Mùi
6 Thân
7 Dậu
8 Tuất
9 Hợi
10 Tý
11 Sửu
```

Critical mapping:

```ts
astrolabe.palaces.forEach((p, i) => {
  names[branchIndex(p.earthlyBranch)] = scope.palaceNames[i];
});
```

`scope.palaceNames[i]` aligns 1:1 with `astrolabe.palaces[i]`.

Do **not** derive period palace placement by counterclockwise or clockwise loops from scope Mệnh unless you verify against `iztro` source for this exact version.

### Horoscope scopes

```ts
const h = astrolabe.horoscope(refDate);
```

Important scopes:

- `h.decadal`
- `h.yearly`
- `h.age`, this is Tiểu Hạn
- `h.monthly`
- `h.daily`
- `h.hourly`

Do not use `h.tieuhan`. Current code uses `h.age`.

### Mutagens

`mutagenToKey()` must handle both Vietnamese and Chinese labels:

- `Lộc` / `禄`
- `Quyền` / `权`
- `Khoa` / `科`
- `Kỵ` / `忌`

`FunctionalPalace` exposes methods such as:

- `hasMutagen`
- `fliesTo`
- `fliesOneOfTo`
- `selfMutaged`
- `selfMutagedOneOf`
- `mutagedPlaces()`

But be careful: `selfMutaged(...)` returns boolean. If you need star-level self-mutagen info, prefer the app-level stem table and star search used by `resolveSelfMutagensWithStars()` / `resolveOutgoingPhiHoa()`.

### Other pitfalls

- `chineseDate` can be a string. Use `String(astrolabe.chineseDate)` if displaying.
- `resolveYearlyExtras()` depends on `horoscope(refDate).yearly` star/mutagen shape.
- Brightness labels from `iztro` may need normalization to the app’s 5-level DB keys.
- `Tử Tức` vs `Tử Nữ` naming matters. Migration `037` renamed toward `Tử Nữ` to match current `iztro` vi-VN usage.

## Product decisions to preserve

Do not reopen unless user explicitly asks.

1. Phi hóa display shows the active period only. No multi-period overlay by default.
2. Supported periods: Bản Mệnh, Đại Hạn, Lưu Niên, Tiểu Hạn.
3. Skip lưu nguyệt/lưu nhật by default to avoid daily-horoscope product framing.
4. Interpretation style is behavioral observation with light/shadow sides, not prediction.
5. Spiritual layer is opt-in, not the default voice.
6. LLM prompts must enforce “reflection, not fortune-telling.”
7. Client must not send full trusted chart payloads for synthesis. Server rebuilds them.
8. PDF export should use cached synthesis text only unless user explicitly asks to change generation behavior.

## Code conventions

- File/folder/component names: English.
- Code variables: English.
- UI text explaining Tử Vi concepts: Vietnamese.
- Tử Vi domain terms stay Vietnamese/Hán-Việt: Mệnh, Phụ Mẫu, Phi Hóa Lộc, Tứ Hóa.
- `iztro` locale: always `"vi-VN"` unless you are writing a specific external API test.
- Styling: prefer existing inline styles + CSS variables from `src/app/globals.css`.
- Do not add emoji to UI unless user asks.
- Match current App Router patterns. Do not recreate the old single-page state machine from stale docs.
- For server-only modules, keep imports server-only. Watch for accidental client boundary leaks.

## Commands

```bash
npm install
npm run dev          # local dev server
npm run build        # production build
npm run start        # start built app
npm test             # vitest run
npm run test:watch   # vitest watch
npm run lint         # next lint, may depend on Next lint availability
npx tsc --noEmit     # type check
npm run reset-rate-limit
npm run audit-phi-hoa
```

Before reporting a code change as done, run the smallest relevant validation first. For high-risk shared logic, run tests plus typecheck/build when feasible.

## Deployment and PM2 deploy

Production is deployed from this desktop to server alias `omniroute`.

Current production facts, verified 2026-05-07:

- Public URL: `https://opensource.solo.engineer/story`
- PM2 process: `tuvi-app`
- PM2 deploy config: `ecosystem.config.js`
- PM2 deploy environment: `production`
- Deploy root: `/opt/tuvi-app`
- Runtime cwd: `/opt/tuvi-app/current`
- PM2 deploy source: `/opt/tuvi-app/source`
- Shared server env: `/opt/tuvi-app/shared/.env.local`
- Runtime command: `next start -H 127.0.0.1 -p 3000`
- Caddy fronts public HTTPS and reverse-proxies to `127.0.0.1:3000`.

PM2 deploy layout is now the source of truth on the server:

```text
/opt/tuvi-app/
  current -> /opt/tuvi-app/source
  source/
  shared/.env.local
```

Use PM2 deploy for normal production deploys:

```bash
pm2 deploy ecosystem.config.js production update
```

The production post-deploy script does:

```bash
ln -sfn ../shared/.env.local .env.local
npm ci
npm run build
pm2 startOrReload ecosystem.config.js --env production --only tuvi-app
pm2 save --force
```

If PM2 keeps stale process metadata after a deploy config change, reset only `tuvi-app` from the deployed current directory:

```bash
ssh omniroute 'set -e
cd /opt/tuvi-app/current
pm2 delete tuvi-app || true
pm2 start ecosystem.config.js --only tuvi-app
pm2 save --force
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:3000/
'
```

Verify production after deploy:

```bash
ssh omniroute 'set -e
pm2 describe tuvi-app
curl -s -o /dev/null -w "local HTTP %{http_code}\n" http://127.0.0.1:3000/
curl -s -o /dev/null -w "manifest HTTP %{http_code}\n" http://127.0.0.1:3000/manifest.webmanifest
curl -s -o /dev/null -w "sw HTTP %{http_code}\n" http://127.0.0.1:3000/sw.js
'

curl -s -o /dev/null -w "public HTTP %{http_code}\n" https://opensource.solo.engineer/story/
curl -s -o /dev/null -w "public manifest HTTP %{http_code}\n" https://opensource.solo.engineer/story/manifest.webmanifest
curl -s -o /dev/null -w "public sw HTTP %{http_code}\n" https://opensource.solo.engineer/story/sw.js
```

Staging deploy was tested with:

- Deploy root: `/opt/tuvi-app-pm2-staging`
- PM2 process: `tuvi-app-staging`
- Port: `127.0.0.1:3001`
- Status: setup/update/build/start verified, then cleaned up after production switch.

To re-test staging in the future, recreate `shared/.env.local` from production first, then run PM2 deploy setup/update:

```bash
ssh omniroute 'set -e
sudo rm -rf /opt/tuvi-app-pm2-staging
sudo mkdir -p /opt/tuvi-app-pm2-staging/shared
sudo chown -R ubuntu:ubuntu /opt/tuvi-app-pm2-staging
cp /opt/tuvi-app/shared/.env.local /opt/tuvi-app-pm2-staging/shared/.env.local
chmod 600 /opt/tuvi-app-pm2-staging/shared/.env.local
'

pm2 deploy ecosystem.config.js staging setup
pm2 deploy ecosystem.config.js staging update
```

Rollback options:

```bash
pm2 deploy ecosystem.config.js production revert 1
pm2 deploy ecosystem.config.js production list
pm2 deploy ecosystem.config.js production current
```

Do not put SSH passphrases or private keys into `.env.local`, docs, scripts, or chat logs. Use `ssh-agent` locally when GitHub or `omniroute` SSH access needs a passphrase.

## Documentation status

Several docs are stale. Do not treat them as source of truth without checking code.

High-confidence stale areas:

- `README.md` still describes localStorage/no-server behavior.
- `CLAUDE.md` still contains old “Backend tối thiểu / Không DB” and old page state-machine architecture.
- `HANDOFF.md` has stale PDF/self-mutagen notes.
- `SUPABASE.md` does not reflect the full migration chain and current auth/providers.
- `TESTING.md` has old `/api/interpret` payload examples.
- `DEPLOYMENT.md` has incomplete current env/backend notes.

When in doubt, verify with code and GitNexus, not docs.

## Working style for agents

- Talk to the user in Vietnamese unless they ask otherwise.
- Be direct and concise.
- If unsure, inspect code or run a targeted test. Do not guess.
- For large refactors or architecture changes, propose the plan before editing.
- For bug fixes, fix minimally. Do not refactor unrelated code.
- Never suppress TypeScript errors with `as any`, `@ts-ignore`, or `@ts-expect-error`.
- Never commit unless the user explicitly asks.
- Never expose real secrets in replies or docs.

## High-risk edit checklist

Before editing any function/class/method, follow the GitNexus rules below.

Extra caution for these symbols/files:

- `computeAstrolabe`
- `resolvePeriod`
- `resolvePhiHoa`
- `resolveOutgoingPhiHoa`
- `resolveYearlyExtras`
- `buildPalaceKnowledgePack`
- `buildDomainKnowledgePack`
- `validateParams`
- `buildCacheKey`
- `deriveAstrolabeAndPeriod`
- `POST` in `src/app/api/interpret/route.ts`
- `getCachedText` / `saveCachedText`
- `checkAndConsumeQuota`
- `checkAndConsumeBudget`
- `buildFullReportDocDefinition`
- `rasterizeChart`

For API route changes, prefer `gitnexus_api_impact()` first.

<!-- gitnexus:start -->
# GitNexus — Code Intelligence

This project is indexed by GitNexus as **iztro** (3534 symbols, 5111 relationships, 163 execution flows). Use the GitNexus MCP tools to understand code, assess impact, and navigate safely.

> If any GitNexus tool warns the index is stale, run `npx gitnexus analyze` in terminal first.

## Always Do

- **MUST run impact analysis before editing any symbol.** Before modifying a function, class, or method, run `gitnexus_impact({target: "symbolName", direction: "upstream"})` and report the blast radius (direct callers, affected processes, risk level) to the user.
- **MUST run `gitnexus_detect_changes()` before committing** to verify your changes only affect expected symbols and execution flows.
- **MUST warn the user** if impact analysis returns HIGH or CRITICAL risk before proceeding with edits.
- When exploring unfamiliar code, use `gitnexus_query({query: "concept"})` to find execution flows instead of grepping. It returns process-grouped results ranked by relevance.
- When you need full context on a specific symbol — callers, callees, which execution flows it participates in — use `gitnexus_context({name: "symbolName"})`.

## Never Do

- NEVER edit a function, class, or method without first running `gitnexus_impact` on it.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis.
- NEVER rename symbols with find-and-replace — use `gitnexus_rename` which understands the call graph.
- NEVER commit changes without running `gitnexus_detect_changes()` to check affected scope.

## Resources

| Resource | Use for |
|----------|---------|
| `gitnexus://repo/iztro/context` | Codebase overview, check index freshness |
| `gitnexus://repo/iztro/clusters` | All functional areas |
| `gitnexus://repo/iztro/processes` | All execution flows |
| `gitnexus://repo/iztro/process/{name}` | Step-by-step execution trace |

## CLI

| Task | Read this skill file |
|------|---------------------|
| Understand architecture / "How does X work?" | `.claude/skills/gitnexus/gitnexus-exploring/SKILL.md` |
| Blast radius / "What breaks if I change X?" | `.claude/skills/gitnexus/gitnexus-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?" | `.claude/skills/gitnexus/gitnexus-debugging/SKILL.md` |
| Rename / extract / split / refactor | `.claude/skills/gitnexus/gitnexus-refactoring/SKILL.md` |
| Tools, resources, schema reference | `.claude/skills/gitnexus/gitnexus-guide/SKILL.md` |
| Index, status, clean, wiki CLI commands | `.claude/skills/gitnexus/gitnexus-cli/SKILL.md` |

<!-- gitnexus:end -->
