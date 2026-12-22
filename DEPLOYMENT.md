# DEPLOYMENT.md

## Cloudflare Workers + D1 (hiện tại)

App chạy trên Cloudflare Workers qua OpenNext, DB là D1 `tuvi`, auth là Better Auth.

Địa chỉ public: **https://opensource.solo.engineer/story** — Next `basePath: "/story"` (`next.config.js`, helper
`src/lib/base-path.ts`), Worker `tuvi` gắn bằng Workers routes trên zone `solo.engineer` (`wrangler.jsonc`:
`opensource.solo.engineer/story*`, kèm các route `.well-known/*/story` cho client OAuth/MCP). Worker index của host giữ `opensource.solo.engineer/*`.
Địa chỉ cũ `/iztro*` vẫn gắn vào Worker này: trang web được chuyển sang `/story` kèm phiên đăng nhập, còn `/iztro/mcp`,
`/iztro/oauth/*` và metadata của nó trả lời tại chỗ cho agent đã kết nối (`src/lib/legacy-base.ts`, ADR 0014). Host cũ
`iztro.solo.engineer` gắn vào Worker `solo-legacy-redirects` (301 sang URL mới, giữ path + query).

Chỉ deploy bằng tay từ máy có quyền (`npm run deploy`) — không có CI deploy.

```bash
npm run db:migrate:remote           # schema + knowledge seed
npx wrangler secret put LLM_API_KEY
npx wrangler secret put BETTER_AUTH_SECRET   # openssl rand -base64 32
npx wrangler secret put BETTER_AUTH_URL      # https://opensource.solo.engineer (chỉ dùng origin)
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put EMAIL_FROM
npx wrangler secret put GOOGLE_CLIENT_ID     # tuỳ chọn
npx wrangler secret put GOOGLE_CLIENT_SECRET # tuỳ chọn
npm run deploy
```

- Google OAuth redirect URI đang dùng: `https://opensource.solo.engineer/iztro/api/auth/callback/google` (địa chỉ cũ, `src/lib/auth/server.ts`). Muốn đổi: thêm `https://opensource.solo.engineer/story/api/auth/callback/google` vào Google Console TRƯỚC, rồi mới bỏ `redirectURI` trong code.
- Passkey: rpID = `opensource.solo.engineer` (hostname của BETTER_AUTH_URL). Passkey tạo trên `iztro.solo.engineer` không dùng được nữa — đăng nhập bằng mã email rồi thêm passkey mới.
- Cookie phiên đặt `Path=/story` (host dùng chung với app khác).
- Knowledge content sửa ở `supabase/migrations/*.sql` + `scripts/apply-migration-*.ts` (nguồn tác giả), rồi `npm i --no-save @electric-sql/pglite && npm run db:seedgen` để sinh lại `migrations/0002_knowledge.sql`. Migration đó DROP + CREATE lại bảng knowledge, nên muốn áp lại lên D1 thì dùng `wrangler d1 execute tuvi --remote --file migrations/0002_knowledge.sql`.
- User/chart cũ trên Supabase KHÔNG được migrate (quyết định: chỉ seed knowledge).

