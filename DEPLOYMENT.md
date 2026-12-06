# DEPLOYMENT.md

## Cloudflare Workers + D1 (hiện tại)

App chạy trên Cloudflare Workers qua OpenNext, DB là D1 `tuvi`, auth là Better Auth.

```bash
npm run db:migrate:remote           # schema + knowledge seed
npx wrangler secret put LLM_API_KEY
npx wrangler secret put BETTER_AUTH_SECRET   # openssl rand -base64 32
npx wrangler secret put BETTER_AUTH_URL      # https://tuvi.<subdomain>.workers.dev
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put EMAIL_FROM
npx wrangler secret put GOOGLE_CLIENT_ID     # tuỳ chọn
npx wrangler secret put GOOGLE_CLIENT_SECRET # tuỳ chọn
npm run deploy
```

- Google OAuth redirect URI: `${BETTER_AUTH_URL}/api/auth/callback/google`.
- Knowledge content sửa ở `supabase/migrations/*.sql` + `scripts/apply-migration-*.ts` (nguồn tác giả), rồi `npm i --no-save @electric-sql/pglite && npm run db:seedgen` để sinh lại `migrations/0002_knowledge.sql`. Migration đó DROP + CREATE lại bảng knowledge, nên muốn áp lại lên D1 thì dùng `wrangler d1 execute tuvi --remote --file migrations/0002_knowledge.sql`.
- User/chart cũ trên Supabase KHÔNG được migrate (quyết định: chỉ seed knowledge).

