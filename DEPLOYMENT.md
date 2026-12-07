# DEPLOYMENT.md

## Cloudflare Workers + D1 (hiện tại)

App chạy trên Cloudflare Workers qua OpenNext, DB là D1 `tuvi`, auth là Better Auth.

Địa chỉ public: **https://opensource.solo.engineer/iztro** — Next `basePath: "/iztro"` (`next.config.js`, helper
`src/lib/base-path.ts`), Worker `tuvi` gắn bằng Workers routes trên zone `solo.engineer` (`wrangler.jsonc`:
`opensource.solo.engineer/iztro*`, kèm các route `.well-known/*/iztro` cho client OAuth/MCP — `worker.ts`
viết lại về `/iztro/.well-known/…`). Worker index của host giữ `opensource.solo.engineer/*`. Host cũ
`iztro.solo.engineer` gắn vào Worker `solo-legacy-redirects` (301 sang URL mới, giữ path + query).

Chỉ deploy bằng tay từ máy có quyền (`npm run deploy`) — không có CI deploy.

```bash
npm run db:migrate:remote           # schema + knowledge seed
npx wrangler secret put LLM_API_KEY
npx wrangler secret put BETTER_AUTH_SECRET   # openssl rand -base64 32
npx wrangler secret put BETTER_AUTH_URL      # https://opensource.solo.engineer/iztro (gồm basePath)
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put EMAIL_FROM
npx wrangler secret put GOOGLE_CLIENT_ID     # tuỳ chọn
npx wrangler secret put GOOGLE_CLIENT_SECRET # tuỳ chọn
npm run deploy
```

- Google OAuth redirect URI: `${BETTER_AUTH_URL}/api/auth/callback/google` = `https://opensource.solo.engineer/iztro/api/auth/callback/google`.
- Passkey: rpID = `opensource.solo.engineer` (hostname của BETTER_AUTH_URL). Passkey tạo trên `iztro.solo.engineer` không dùng được nữa — đăng nhập bằng mã email rồi thêm passkey mới.
- Cookie phiên đặt `Path=/iztro` (host dùng chung với app khác).
- Knowledge content sửa ở `supabase/migrations/*.sql` + `scripts/apply-migration-*.ts` (nguồn tác giả), rồi `npm i --no-save @electric-sql/pglite && npm run db:seedgen` để sinh lại `migrations/0002_knowledge.sql`. Migration đó DROP + CREATE lại bảng knowledge, nên muốn áp lại lên D1 thì dùng `wrangler d1 execute tuvi --remote --file migrations/0002_knowledge.sql`.
- User/chart cũ trên Supabase KHÔNG được migrate (quyết định: chỉ seed knowledge).

