# CLAUDE.md

Hướng dẫn cho Claude Code khi làm việc trong project này.

## Project là gì

**Story** (repo `vietnamese-iztro`, Worker `tuvi`) — ứng dụng web Next.js 14 hiển thị lá số Tử Vi Đẩu Số tiếng Việt với khung **phản chiếu, không phải bói**.

Triết lý cốt lõi: tách rigorous calendar math (iztro library) khỏi diễn giải hành vi (archetypes như MBTI, không phải tiên đoán). Frame là "phản chiếu, không phải bói" — không phán sự kiện, không tuổi thọ, không định mệnh; được nói XU HƯỚNG phía trước theo nhân quả và nhiều nhánh khả năng, có mốc vận hạn; gợi mở bằng quan sát trần thuật, không đặt câu hỏi cuối bài.

## Stack

- Next.js 14.2.15 App Router + TypeScript
- iztro 2.5.4 với locale `vi-VN`
- Tailwind CSS (config có nhưng dùng inline styles + CSS vars chính)
- localStorage persistence cho journal + prefs (charts của user đăng nhập lưu D1)
- **Base path**: app ở https://opensource.solo.engineer/story — `basePath: "/story"` trong `next.config.js`. `<Link>` / `router.push` / `redirect()` tự thêm; còn `fetch("/api/…")`, `<a>`/`<img>`/`<form action>` thô, callbackURL của Better Auth, icon/manifest metadata thì bọc `withBase()` (`src/lib/base-path.ts`). URL tuyệt đối (canonical, JSON-LD, sitemap) dùng `SITE_URL` ở đó.
- **Năm bộ môn, một hồ sơ** (ADR 0013, 0015, 0016, 0019): Tử Vi, Hoàng Đạo, Thần số học, Cân xương, Cao Ly. Danh sách ở `src/components/nav/features.tsx`; phép tính ở `src/lib/{hoang-dao,than-so,cao-ly,birth-moment}.ts`; màn hình ở `src/components/bo-mon/`; lời đọc ở D1 `tuvi_bo_mon` (`content/bo_mon.jsonl`). `hoang-dao.ts` chỉ chạy ở server. MCP: `get_discipline`. Hồ sơ dưới 16 tuổi (`src/lib/tre-em.ts`) chỉ nhận lời đọc `tre_em`, không ghép Cao Ly.
- **Địa chỉ cũ `/iztro`** vẫn phục vụ link cũ và agent đã kết nối: `src/lib/legacy-base.ts` (ADR 0014). Mục đã lưu gọi là "hồ sơ", "lá số" chỉ còn là lá số Tử Vi / Hoàng Đạo (ADR 0013).
- **Hosting**: Cloudflare Workers qua `@opennextjs/cloudflare` (1.15.x — bản cuối hỗ trợ Next 14). Config: `wrangler.jsonc`, `open-next.config.ts`.
- **DB**: Cloudflare D1 (binding `DB`, truy cập qua `getDB()` ở `src/lib/db/d1.ts`). Schema `migrations/0001_init.sql`; knowledge seed `migrations/0002_knowledge.sql` là GENERATED (`npm run db:seedgen`, xem `scripts/d1-seedgen/`). Không còn Supabase runtime.
- **Auth**: Better Auth (`src/lib/auth/`) — passkey + OTP email (Resend) + Google (tuỳ chọn), rate limit lưu D1.
- API routes: `/api/interpret` (LLM SSE), `/api/knowledge`, `/api/auth/[...all]` (Better Auth).
- **Job luận giải chạy nền**: `/api/interpret` giao việc gọi LLM cho Durable Object `LlmJob` (`src/lib/server/llm-job/`, loại SQLite — dùng được ở gói Cloudflare free), mỗi bài một object đặt tên theo cacheKey. Job chạy trong alarm (tới 15 phút), giữ chữ trong bộ nhớ + kho của object, chỉ ghi D1 khi xong (cache, audit, nhả quota). Tải lại trang / mở tab khác → probe nối lại job đang chạy (không gọi LLM lần hai, không tốn lượt). Entry Worker là `worker.ts` (bọc `.open-next/worker.js` để export `LlmJob`); không có binding `LLM_JOB` (next dev, test) thì route gọi LLM trực tiếp như cũ. Gói free giới hạn 50 subrequest mỗi lần chạy: đừng ghi D1 / thăm dò theo từng đoạn chữ.
- **MCP**: `/mcp` một endpoint cấp tài khoản (`src/lib/server/mcp/`), OAuth 2.1 tự viết ở `/oauth/*` (authorize = màn đồng ý, consent, token, register, revoke). Scope `charts:read` / `charts:write` (tạo + sửa, KHÔNG xoá). Mọi ghi lá số (web hay agent) đi qua `src/lib/server/chart-store.ts` để ghi `chart_versions` (lịch sử + khôi phục). UI: Tài khoản → Kết nối agent (`/dashboard/tai-khoan/ket-noi`: địa chỉ MCP, ứng dụng, token, bật/tắt từng lá số); trang `/dashboard/chart/<id>/ket-noi` chỉ còn công tắc lá số đó + lịch sử phiên bản.
- **Không còn drawer**: Cách luận / Thông tin / Kết nối là trang riêng của lá số, link trên nav. Cách luận (frame + layer) lưu RIÊNG từng lá số (`src/lib/settings-context.tsx`: chủ → D1 `chart_lens`, người xem → localStorage theo id).
- **Tài khoản** `/dashboard/tai-khoan` (tab Hồ sơ / Đăng nhập / Bảo mật / Thiết bị / Kết nối agent): đăng nhập không mật khẩu (passkey + OTP email), mã chống lừa đảo in ở đầu mọi thư (`src/lib/auth/email.ts`). Guard: `src/middleware.ts` (cookie) + `src/lib/auth/guards.ts` (server); trang lỗi dùng `StatusPage`. Trang cần đăng nhập phải noindex (metadata + `next.config.js` X-Robots-Tag + `robots.ts`).

## Architecture

State machine 4 màn hình ở `src/app/page.tsx`:
```
onboard → chart ⇄ palace
              ↓
           science
```

```
src/
  app/
    layout.tsx                # Root, html lang="vi", theme-auto class
    page.tsx                  # State machine 4 màn hình
    globals.css               # Design tokens (light + dark + 5 ngũ hành colors)
    api/
      interpret/route.ts      # POST endpoint, stream LLM SSE
  components/
    AppHeader.tsx             # Header + theme cycle button (light/dark/auto)
    OnboardScreen.tsx         # Form + saved charts picker
    ChartScreen.tsx           # 12-palace 4×4 grid + period selector + phi hóa
    PalaceScreen.tsx          # 3-layer narrative + LLM drawer
    OverviewScreen.tsx        # Luận giải chung — 4 khía cạnh × 3 tầng, parallel LLM streaming
    ScienceScreen.tsx         # 4 nguyên tắc + 3 lăng kính
  lib/
    iztro-service.ts          # Façade: validate, compute, periods, phi hóa, persistence
    star-elements.ts          # Star → ngũ hành (kim/mộc/thủy/hỏa/thổ) mapping
    archetypes.ts              # Legacy archetypes (still used khi composer fallback)
    palace-questions.ts        # 12 cung × 3 câu gợi ý cho trang Nhật ký
    interpretation/
      types.ts                # Layer, NarrativeBlock, ClusterMatch, etc.
      clusters.ts             # ~20 cụm sao + brightness-aware narratives × 3 layer
      axes.ts                 # 6 trục đối + narratives × 3 layer
      triangles.ts            # 4 vòng tam hợp + narratives × 3 layer
      special-patterns.ts     # La Võng / Tứ Linh / Tử Phủ Vũ Tướng Liêm / Triệt-key / phi hoá hội tụ
      composer.ts             # Compose NarrativeSet for a palace
      overview.ts             # Chart-level overview (4 domains: spiritual / social / career-family / legacy)
      llm-prompt.ts           # System + user prompt builder (palace + overview)
```

## Decisions đã chốt — không reopen trừ khi user yêu cầu

Quyết định từ 2026-12-22 trở đi nằm ở `docs/adr/` (đọc `README.md` ở đó trước).

1. **Phi hóa hiển thị**: chỉ giai đoạn đang xem (active period only), KHÔNG overlay nhiều giai đoạn trên lá số. Lý do: dễ học, tránh nhầm hóa natal vs hóa phi tinh. Chỗ các lớp vận gặp nhau chỉ hiện ở trang Vận hạn và trong bài luận (ADR 0011).
2. **Periods support**: Bản Mệnh / Đại Hạn / Lưu Niên / Tiểu Hạn. Cố tình SKIP lưu nguyệt/lưu nhật để tránh daily-horoscope thinking.
3. **Interpretation depth**: visual markers + plain-language reading. Vận gặp Bản Mệnh tính ở `src/lib/interpretation/period-layers.ts` (ADR 0011).
4. **Reading style**: 6 mục, đi từ cách cục, qua sao lẻ, ra đời sống (chốt lại 2026-12-01): "Liên kết cách cục" (nêu ĐỦ mọi cách đã khớp — đắc / phản vi kỳ / phá / đắc cách hạn chế / cách đặc biệt / cách — và nối chúng: trục chính, nâng, nén, phá, đảo chiều) · "Sao lẻ" (sao không thuộc cách nào, khối SAO LẺ, tô thêm / làm lệch bức tranh) · rồi 4 mục rút ra từ đó, mỗi mục 5-8 câu (vd Quan Lộc: "Cách làm nghề" · "Khi thuận" · "Khi nghịch" · "Xu hướng phía trước"). CĂN CỨ BẮT BUỘC: mỗi ý có chip dẫn `[Cung×Sao]`, `[Cung→Cung]+Hóa`… (render thành AnnotationChip) — đừng hạ xuống "tùy chọn" như e9df9ef từng làm. Giọng Tử Vi / Thái Thứ Lang (Tân Biên). Mục "Xu hướng phía trước" theo nhân quả, ít nhất 2 nhánh ("nếu cứ … thì dễ …; nếu … thì …"), mốc lấy từ vận hạn trong payload; KHÔNG "sẽ / chắc chắn / tất", KHÔNG phán sự kiện cụ thể (cưới, giàu, phá sản, ốm), KHÔNG tuổi thọ, KHÔNG định mệnh (xem docs/TTL-DECISIONS.md).
5. **Storage + privacy**: charts + journal + prefs vẫn 100% localStorage. Khi user bấm "Đọc sâu hơn" trong PalaceScreen, app gửi cấu trúc lá số (palace + sao + brightness + period + detected patterns + birth info) lên `/api/interpret`, từ đó proxy lên LLM endpoint trong `.env.local`. **KHÔNG gửi journal entries** (trang `/dashboard/chart/<id>/nhat-ky`, chỉ localStorage, ADR 0012). Đây là update so với v1 ban đầu (vốn 100% offline) — boundary mới được document trong `INTERPRETATION.md`.
6. **Theme**: light/dark/auto cycle, persisted in localStorage. Cách luận thì theo từng lá số (xem trên).
7. **Interpretation tiers**: 3 tầng đọc — Truyền thống / Tâm lý / Tâm linh — toggle qua tab. Default là Truyền thống (chốt 2026-12-01). Tầng Tâm linh dùng ngôn ngữ tâm linh Việt quen thuộc, gần Tử Vi (nhân quả, nghiệp duyên, phúc đức, tu tâm, gieo trồng, buông bỏ, duyên lành), mỗi đoạn một ý cụ thể, dễ hiểu — opt-in, không default. Đã bỏ hẳn khung cũ "Người Chứng Kiến / Tín hiệu vs Màn hình 3D" (test `tests/no-legacy-spiritual-terms.test.ts` giữ).
8. **LLM frame**: system prompt encode nguyên tắc "phản chiếu, không phải bói" — KHÔNG phán sự kiện ("sẽ giàu/ốm/cưới năm X"), được nói xu hướng theo nhân quả + nhiều nhánh + mốc vận hạn; KHÔNG khẳng định bản chất linh hồn ("bạn LÀ Old Soul"). Kết bằng MỘT QUAN SÁT TRẦN THUẬT — KHÔNG kết bằng câu hỏi mở (chốt lại 2026-11; câu hỏi cuối phá nhịp đọc).
9. **Luận giải chung**: 4 khía cạnh — Tâm linh (Mệnh+Phúc+Tật) / Xã hội (Mệnh+Di+Quan+Nô) / Sự nghiệp-Gia đình (tam hợp Bản thể + trục Phu-Thê + Phụ + Huynh + Tử + Điền) / Di sản (vòng Phụ-Tử-Nô + Điền). Mỗi domain stream LLM song song, share 1 layer toggle. Truy cập qua nút "Luận giải chung" trên ChartScreen header.

## iztro API — findings quan trọng

### `astro.bySolar(date, hour, gender, fixLeap, locale)` và `astro.byLunar()`
Returns Astrolabe với: solarDate, lunarDate, chineseDate, time, gender, fiveElementsClass, earthlyBranchOfSoulPalace, earthlyBranchOfBodyPalace, palaces[12].

### Palace structure
M��i palace có: name, earthlyBranch, heavenlyStem, majorStars[], minorStars[], adjectiveStars[], decadal.range [start, end], decadal.heavenlyStem, ages[].

### `astrolabe.horoscope(date)` — quan trọng nhất
Returns: decadal, yearly, monthly, daily, age (tiểu hạn). Mỗi scope có:
- `heavenlyStem`, `earthlyBranch` (where Mệnh giai đoạn sits)
- `palaceNames[12]` — palace names for that scope
- `mutagen[4]` — 4 stars in [Lộc, Quyền, Khoa, Kỵ] order

### CRITICAL — palace ordering alignment
**`scope.palaceNames[i]` aligns 1:1 với `astrolabe.palaces[i]`** — both indexed by chart's natal palace order starting at Dần. Mapping đơn giản:
```ts
astrolabe.palaces.forEach((p, i) => {
  names[branchIndex(p.earthlyBranch)] = scope.palaceNames[i];
});
```

**KHÔNG dùng counterclockwise loop từ scope's Mệnh** — đã verify bằng node test, sai. Code trong `resolvePeriod()` ở `iztro-service.ts` đã làm đúng.

### Phi tinh native methods
Palace có: `fliesTo`, `fliesOneOfTo`, `notFlyTo`, `selfMutaged`, `mutagedPlaces`. iztro fully supports tự hóa. Hiện chưa dùng — sẽ cần khi implement tự hóa ở v2.

## Conventions

- **Tên file/folder/component**: tiếng Anh (PalaceScreen, ChartScreen)
- **Tên biến code**: tiếng Anh (palace, branch, periodKind)
- **UI text/comments giải thích Tử Vi concepts**: tiếng Việt (Mệnh, Phụ Mẫu, Phi Hóa Lộc)
- **Locale string truyền vào iztro**: `"vi-VN"` (mọi chỗ)
- **Styling**: inline styles với CSS vars (`var(--paper)`, `var(--ink)`, etc.) — không Tailwind classes trừ khi cần utility
- **Không dùng emoji** trong UI text trừ khi user yêu cầu
- **Khối ngang hàng cùng chiều cao** (app-wide, chốt 2026-12-01): các thẻ / khối đứng cạnh nhau trên một hàng phải cao bằng nhau. Grid thẻ không đặt `align-items: start`; thẻ lồng trong wrapper thì đặt class `.eq-row` (globals.css) lên hàng.

## Design tokens (globals.css)

Light mode: warm paper (`#F5EFE0`), deep ink (`#1A1916`), accent đỏ-cam (`#993C1D`).
Dark mode: graphite (`#1A1816`) với paper-cream ink — không pure black.
Phi hóa colors: Lộc xanh lá (`#3B6D11`), Quyền xanh dương (`#185FA5`), Khoa amber (`#BA7517`), Kỵ đỏ (`#A32D2D`).

## Pitfalls đã gặp

1. **Palace ordering**: dễ nhầm direction (clockwise vs counterclockwise). Verify với node test trước khi modify `resolvePeriod()`.
2. **iztro mutagen strings**: có thể là `"Lộc"`/`"Quyền"`/`"Khoa"`/`"Kỵ"` (vi-VN) hoặc `"禄"`/`"权"`/`"科"`/`"忌"` (zh-CN). Function `mutagenToKey()` handle cả hai.
3. **Tiểu hạn = age horoscope**: gọi `h.age` không phải `h.tieuhan`.
4. **chineseDate type**: là string trong vi-VN locale, dùng `String(astrolabe.chineseDate)` cho an toàn.

## Commands

```bash
npm install
npm run dev      # http://localhost:3000/story (basePath /story — xem DEPLOYMENT.md)
npm run build    # production build
npx tsc --noEmit # type check
npm run db:migrate:local   # apply D1 migrations local (trước npm run dev)
npm run preview            # build OpenNext + chạy trên workerd local
npm run deploy             # build + deploy Cloudflare
npm run db:migrate:remote  # apply D1 migrations production
```

## Env vars

Local: `.dev.vars` (gitignored, mẫu ở `.env.example`). Production: `wrangler secret put <NAME>`.
`LLM_BASE_URL` + `LLM_MODEL` nằm trong `wrangler.jsonc` vars. Secrets: `LLM_API_KEY`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID/SECRET` (tuỳ chọn), `RESEND_API_KEY` + `EMAIL_FROM`.

Server-side only. Never read trên client. LLM endpoint là OpenAI-compatible (chat/completions, SSE streaming).

## Pending v2 features (theo thứ tự ưu tiên)

1. **Tự hóa visualization** — dùng `palace.selfMutaged` từ iztro
2. **Compare 2 charts side-by-side** — hữu ích cho coaching, đối chiếu vợ chồng
3. **Lưu nguyệt / lưu nhật** — chỉ thêm nếu user explicitly request, mặc định avoid

## Tone khi làm việc

User là indie dev người Việt, thinking-first, communication thẳng. Trả lời ngắn gọn, nói thẳng, không waffle. Khi disagree với approach của user thì nói rõ. Khi không chắc thì verify bằng test code, không guess. Nếu phải refactor lớn, propose trước rồi mới làm.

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

## Merge vào main

Không push merge từ máy lên `main`. Mở pull request rồi merge qua GitHub API:

```bash
gh api repos/0xtrou/vietnamese-iztro/pulls -f base=main -f head=<branch> -f title="<tóm tắt>" -f body="..."
gh api -X PUT repos/0xtrou/vietnamese-iztro/pulls/<number>/merge -f merge_method=merge
```

GitHub ký commit merge cho tài khoản 0xtrou, nên commit hiện Verified dưới tên chủ repo.
