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

---

## (Legacy) PM2 + Supabase trên omniroute

Phần dưới mô tả deployment cũ, giữ để tham khảo.

Production deployment cho `tuvi-app` từ local desktop này lên server `omniroute`.

Current verified facts, 2026-05-07:

- Local repo: `/home/khangtd/Workspace/Cabin/iztro`
- Server SSH alias: `omniroute`
- Server host: `172.93.218.221`
- Server user: `ubuntu`
- App root on server: `/opt/tuvi-app`
- Runtime: PM2 process `tuvi-app`
- Public URL: `https://iztro.solo.engineer`
- App binds only to `127.0.0.1:3000`; Caddy fronts public HTTPS.

Do not document or paste real secret values here. `.env.local` is gitignored.

## Architecture

```text
Internet
  → Cloudflare DNS, A iztro.solo.engineer → 172.93.218.221, DNS-only
  → Caddy on omniroute :443
  → reverse_proxy localhost:3000 with flush_interval -1 for SSE
  → Next.js production server managed by PM2
  → /opt/tuvi-app/.env.local loaded at boot
  → Supabase + OpenAI-compatible LLM upstreams
```

Cloudflare should stay **DNS-only** for this app unless streaming buffering has been tested. `/api/interpret` uses SSE streaming, and proxy buffering can break perceived streaming.

## Server inventory

| Field | Value |
| --- | --- |
| SSH alias | `omniroute` |
| Host | `172.93.218.221` |
| User | `ubuntu` |
| App path | `/opt/tuvi-app` |
| PM2 process | `tuvi-app` |
| Node | `20.20.2` |
| npm | `10.8.2` |
| App version | `0.1.0` |
| PM2 mode | `fork` |
| PM2 cwd | `/opt/tuvi-app` |
| PM2 script | `/opt/tuvi-app/node_modules/.bin/next` |
| PM2 args | `start -H 127.0.0.1 -p 3000` |
| Logs | `/home/ubuntu/.pm2/logs/tuvi-app-{out,error}.log` |

Current server also runs Docker services `openclaw` and `omniroute`; both were healthy on the last check. They are separate from the Next.js PM2 app.

## Local desktop setup

Use this local working copy:

```bash
cd /home/khangtd/Workspace/Cabin/iztro
```

Install and validate locally:

```bash
npm install
npm test
npx tsc --noEmit
npm run build
```

Notes:

- `npm run lint` exists, but Next lint availability may depend on the local Next.js lint setup.
- The repo has operational TypeScript scripts under `scripts/`; LSP diagnostics may show script-only errors if dependencies/types are not resolved in the editor. Prefer `npm test`, `npx tsc --noEmit`, and `npm run build` for deploy gates.

## Environment variables

Local `.env.local` and server `/opt/tuvi-app/.env.local` should have the same shape, with different values allowed per environment.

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

Rules:

- `NEXT_PUBLIC_*` values can be bundled into client code.
- `SUPABASE_SECRET_KEY` and `LLM_API_KEY` are server-only.
- Never commit `.env`, `.env.local`, real keys, SSH passphrases, cookies, or PM2 env dumps.
- If changing env on server, use `pm2 restart tuvi-app`, not reload, so the process re-reads env.

## SSH access from this desktop

Check server access:

```bash
ssh omniroute 'hostname && whoami && pwd'
```

The SSH key may require a local passphrase. Use your SSH agent if possible:

```bash
ssh-add
ssh omniroute
```

Do not put the passphrase in scripts or docs. If it was pasted into chat or logs, rotate the key/passphrase.

## Deployment flow from this desktop

### 1. Local validation

```bash
cd /home/khangtd/Workspace/Cabin/iztro

npm test
npx tsc --noEmit
npm run build
```

For docs-only changes, `npm test`/build can be skipped if the diff only touches Markdown, but run them before code deploys.

### 2. Commit and push

```bash
git status --short
git add <changed-files>
git commit -m "<message>"
git push origin main
```

Commit style in this repo is plain descriptive, often mixed English/Vietnamese, for example:

```text
Fix phi hóa receive merge — re-fetch cross-palace meaning khi merge với landing entry
Add unified Sprint 3 cách cục migration runner
Migration 057 + p6.4: Sát tinh brightness duality + Thiên Không
```

### 3. Server pull, install, build, reload

Run from local desktop:

```bash
ssh omniroute 'set -e
cd /opt/tuvi-app

git pull --ff-only
npm ci
npm run build
pm2 reload tuvi-app
pm2 save --force
'
```

Use `pm2 reload tuvi-app` for normal code-only deploys. It performs a graceful reload.

Use `pm2 restart tuvi-app` when:

- `/opt/tuvi-app/.env.local` changed
- Node process env must be re-read
- reload does not pick up runtime config

### 4. Verify deployment

```bash
ssh omniroute 'set -e
pm2 list
pm2 describe tuvi-app
curl -s -o /dev/null -w "local HTTP %{http_code}\n" http://127.0.0.1:3000/
'

curl -s -o /dev/null -w "public HTTP %{http_code}\n" https://iztro.solo.engineer/
```

Expected:

- PM2 process `tuvi-app` is `online`
- script path is `/opt/tuvi-app/node_modules/.bin/next`
- args are `start -H 127.0.0.1 -p 3000`
- local health returns `200` or an expected redirect/status
- public URL returns `200` or an expected redirect/status

## One-shot deploy command

For a normal deploy after pushing `main`:

```bash
ssh omniroute 'set -e
cd /opt/tuvi-app
git pull --ff-only
npm ci
npm run build
pm2 reload tuvi-app
pm2 save --force
pm2 list
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:3000/
'
```

Then verify public URL from local:

```bash
curl -s -o /dev/null -w "HTTP %{http_code}\n" https://iztro.solo.engineer/
```

## PM2 ecosystem config

Tracked file: `ecosystem.config.js`.

Server process uses:

```js
module.exports = {
  apps: [
    {
      name: "tuvi-app",
      script: "./node_modules/.bin/next",
      args: "start -H 127.0.0.1 -p 3000",
      cwd: "/opt/tuvi-app",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      max_restarts: 10,
      min_uptime: "30s",
      kill_timeout: 5000,
      env: {
        NODE_ENV: "production",
      },
      error_file: "/home/ubuntu/.pm2/logs/tuvi-app-error.log",
      out_file: "/home/ubuntu/.pm2/logs/tuvi-app-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
      merge_logs: true,
    },
  ],
};
```

Key decisions:

- `script: "./node_modules/.bin/next"`, PM2 calls the Next binary directly.
- `args: "start -H 127.0.0.1 -p 3000"`, bind only loopback.
- `cwd: "/opt/tuvi-app"`, server deploy path.
- `max_memory_restart: "500M"`, guardrail for leaks.

If `ecosystem.config.js` changes:

```bash
ssh omniroute 'set -e
cd /opt/tuvi-app
git pull --ff-only
pm2 delete tuvi-app || true
pm2 start ecosystem.config.js
pm2 save --force
pm2 list
'
```

## Common operations

```bash
# Status
ssh omniroute 'pm2 list'
ssh omniroute 'pm2 describe tuvi-app'

# Logs, non-streaming
ssh omniroute 'pm2 logs tuvi-app --lines 100 --nostream'
ssh omniroute 'tail -n 100 /home/ubuntu/.pm2/logs/tuvi-app-error.log'

# Logs, live stream
ssh omniroute 'pm2 logs tuvi-app'

# Reload/restart
ssh omniroute 'pm2 reload tuvi-app'
ssh omniroute 'pm2 restart tuvi-app'

# Caddy
ssh omniroute 'sudo caddy validate --config /etc/caddy/Caddyfile'
ssh omniroute 'sudo systemctl reload caddy'
ssh omniroute 'sudo journalctl -u caddy -n 100 --no-pager'

# Health
ssh omniroute 'curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:3000/'
curl -s -o /dev/null -w "HTTP %{http_code}\n" https://iztro.solo.engineer/
```

## Persistence after reboot

PM2 should be managed by the `pm2-ubuntu` systemd service and restored from PM2's saved process list.

Verify:

```bash
ssh omniroute 'systemctl is-enabled pm2-ubuntu && systemctl status pm2-ubuntu --no-pager'
ssh omniroute 'pm2 save --force'
```

If PM2 startup needs to be recreated:

```bash
ssh omniroute 'sudo env PATH=$PATH pm2 startup systemd -u ubuntu --hp /home/ubuntu'
ssh omniroute 'pm2 save --force'
```

## Security checks

Useful read-only checks:

```bash
ssh omniroute 'set -e
ls -ld /opt/tuvi-app
ls -l /opt/tuvi-app/.env.local
pm2 describe tuvi-app | sed -n "1,80p"
pm2 logs tuvi-app --lines 200 --nostream | grep -E "sk-|sb_secret_" || true
'
```

Expected:

- `/opt/tuvi-app/.env.local` exists and is not world-readable.
- PM2 env should not expose `LLM_API_KEY` or `SUPABASE_SECRET_KEY` through copied shell env.
- Logs should not contain real keys.

## Troubleshooting

| Symptom | Check | Likely fix |
| --- | --- | --- |
| SSH fails with `Permission denied (publickey)` | `ssh -v omniroute` | Load the right key with `ssh-add`; verify alias/user. |
| Build fails on server | `npm run build` output | Fix code locally, push, pull again. PM2 keeps old app until reload. |
| Domain returns 502 | `pm2 list`; local curl to `127.0.0.1:3000` | Start/reload PM2 app. |
| Local curl works, public URL fails | Caddy logs and config | Validate/reload Caddy, check DNS. |
| SSE feels buffered | Caddy reverse proxy block | Ensure `flush_interval -1`; keep Cloudflare DNS-only. |
| Env changed but app still uses old values | `pm2 restart tuvi-app` | Restart, not reload. |
| High PM2 restart count | `pm2 logs tuvi-app --lines 200 --nostream`; `pm2 describe tuvi-app` | Inspect crashes or memory restarts. |
| Reboot does not restore app | `systemctl status pm2-ubuntu`; `pm2 resurrect` | Re-run PM2 startup and `pm2 save --force`. |

## Legacy deployment notes

Older notes referenced gumpbox/MCP upload flow and a local path `~/Workspace/Cabin/tuvi-app`. For this desktop, use:

```bash
/home/khangtd/Workspace/Cabin/iztro
```

The server path remains:

```bash
/opt/tuvi-app
```

Prefer the SSH + git pull flow in this file unless the server loses GitHub access or deploy keys.
