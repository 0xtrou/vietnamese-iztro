# DEPLOYMENT.md

Production deployment cho `tuvi-app` — Next.js 14 + iztro + LLM streaming.

## Architecture

```
Internet → Cloudflare DNS (A iztro.solo.engineer → 172.93.218.221, DNS-only)
        → Caddy (omniroute:443, auto Let's Encrypt cert)
        → reverse_proxy localhost:3000 (flush_interval -1 cho SSE)
        → next-server (pm2-managed, bind 127.0.0.1:3000 only)
        → Next.js dotenv reads /opt/tuvi-app/.env.local at boot
```

**Cloudflare DNS-only (gray cloud)** — không proxy vì SSE/streaming bị buffer ở Cloudflare free tier. Nếu cần bật proxy → Enterprise plan với "Disable Buffering" hoặc dùng workaround chunked-encoding.

## Server

| Field | Value |
|---|---|
| Host | `omniroute` (172.93.218.221) |
| OS | Ubuntu 24.04.4 LTS |
| User | `ubuntu` (passwordless sudo) |
| Access | qua gumpbox MCP — server_id `0DDE5068-7716-4EBE-AB78-0D2A3154AD38` |

## Paths

| Path | Notes |
|---|---|
| `/opt/tuvi-app/` | Project root (perms `750 ubuntu:ubuntu`) |
| `/opt/tuvi-app/.env.local` | Secrets (perms `600 ubuntu:ubuntu`) — KHÔNG commit |
| `/opt/tuvi-app/ecosystem.config.js` | PM2 deployment config |
| `/home/ubuntu/.pm2/dump.pm2` | PM2 process list (resurrect on reboot) |
| `/home/ubuntu/.pm2/logs/tuvi-app-{out,error}.log` | Runtime logs |
| `/etc/caddy/Caddyfile` | Reverse proxy config (root only) |
| `/etc/systemd/system/pm2-ubuntu.service` | systemd unit for pm2 daemon |

## Stack versions

```
Node     20.20.2  (NodeSource apt repo)
npm      10.8.2
pm2      7.0.1
Caddy    via apt
Next.js  14.2.15  (project)
iztro    2.5.x    (project)
```

## Initial deployment (đã làm — reference)

```bash
# 1. Provision (one-time, on server)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs unzip
sudo npm install -g pm2
sudo mkdir -p /opt/tuvi-app && sudo chown ubuntu:ubuntu /opt/tuvi-app

# 2. Upload code (zip from local — repo private, không clone từ github được)
# Local:
cd ~/Workspace/Cabin/tuvi-app
zip -rq /tmp/tuvi-app-deploy.zip . \
  -x 'node_modules/*' '.next/*' '.git/*' '.env.local' '.claude/*' '*.tsbuildinfo' '.DS_Store' 'next-env.d.ts'
# (Upload qua gumpbox upload_file → /tmp/tuvi-app-deploy.zip)

# Server:
cd /opt/tuvi-app && unzip -q /tmp/tuvi-app-deploy.zip
rm /tmp/tuvi-app-deploy.zip

# 3. Secrets (server)
cat > /opt/tuvi-app/.env.local <<EOF
LLM_BASE_URL=https://llm.solo.engineer/v1
LLM_API_KEY=<redacted>
LLM_MODEL=mastermind
EOF
chmod 600 /opt/tuvi-app/.env.local

# 4. Build + start
cd /opt/tuvi-app
npm ci
npm run build
sudo systemctl start pm2-ubuntu  # kick the systemd-managed pm2 daemon
pm2 start ecosystem.config.js
pm2 save --force

# 5. Caddy reverse proxy (append to /etc/caddy/Caddyfile)
sudo tee -a /etc/caddy/Caddyfile <<'EOF'

iztro.solo.engineer {
    reverse_proxy localhost:3000 {
        flush_interval -1
    }
}
EOF
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
# Cert auto-obtain via tls-alpn-01 trên request đầu tiên

# 6. Tighten dir perms
sudo chmod 750 /opt/tuvi-app
```

## Update production (redeploy procedure)

Pipeline đầy đủ từ code change → live trên `iztro.solo.engineer`:

### 1. Local — verify + push

```bash
cd ~/Workspace/Cabin/tuvi-app

# Type check (block deploy nếu fail)
npx tsc --noEmit

# Commit + push
git add <changed-files>
git commit -m "<message>"
git push origin main
```

### 2. Local — bundle zip

```bash
ZIP=/tmp/tuvi-app-deploy.zip
rm -f "$ZIP"
zip -rq "$ZIP" . \
  -x 'node_modules/*' '.next/*' '.git/*' '.env.local' '.claude/*' '*.tsbuildinfo' '.DS_Store' 'next-env.d.ts'
ls -lh "$ZIP"   # ~150-200KB
```

**Excludes** quan trọng:
- `.env.local` — secrets ở server đã có, không overwrite.
- `node_modules` + `.next` — cài/build lại trên server.
- `.git` + `.claude` — không cần production.

### 3. Upload qua gumpbox MCP

```bash
URL="http://127.0.0.1:7792/global/mcp/<session-token>"
SERVER="0DDE5068-7716-4EBE-AB78-0D2A3154AD38"   # omniroute
SESSION="<session-id from request_session>"

curl -s -X POST "$URL" -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{
    "name":"invoke_resource_action",
    "arguments":{
      "resource":"sessions","action":"upload_file",
      "params":{
        "server_id":"'$SERVER'","session_id":"'$SESSION'",
        "local_path":"/tmp/tuvi-app-deploy.zip",
        "remote_path":"/tmp/tuvi-app-deploy.zip"
      }
    }
  }}'
```

Nếu local path chưa được authorize trước đó — call `request_access_to_path` với `path: /tmp/tuvi-app-deploy.zip` trước.

### 4. Server — unzip + build + reload

Run qua gumpbox `execute_command` (hoặc SSH nếu có alias):

```bash
set -e
cd /opt/tuvi-app

# Unzip overwrite (-o); .env.local không trong zip nên giữ nguyên
unzip -oq /tmp/tuvi-app-deploy.zip
rm /tmp/tuvi-app-deploy.zip

# Verify .env.local intact
ls -la .env.local   # phải còn perm 600 ubuntu:ubuntu

# Cài deps mới (skip nếu package-lock không đổi)
npm ci

# Production build
npm run build

# Zero-downtime reload (graceful — giữ connection cũ tới khi xong)
pm2 reload tuvi-app
sleep 3

# Verify
pm2 list
curl -s -o /dev/null -w "127.0.0.1:3000 -> HTTP %{http_code}\n" http://127.0.0.1:3000/
curl -s -o /dev/null -w "https://iztro.solo.engineer -> HTTP %{http_code}\n" https://iztro.solo.engineer/
```

### 5. Local — cleanup

```bash
rm -f /tmp/tuvi-app-deploy.zip
```

### Choosing reload vs restart vs hard restart

| Command | Khi dùng | Behavior |
|---|---|---|
| `pm2 reload tuvi-app` | Code-only changes (mặc định) | Zero-downtime — drain connections cũ trước khi swap process |
| `pm2 restart tuvi-app` | Khi update `.env.local` (secrets) | Hard restart — kill + start lại để re-read env |
| `pm2 stop && pm2 start ecosystem.config.js` | Đổi ecosystem config | Full re-init |

### One-shot script

Có sẵn `scripts/deploy.sh` ở repo. Setup 1 lần:

```bash
mkdir -p ~/.config/tuvi-app
cp scripts/deploy.env.example ~/.config/tuvi-app/deploy.env
chmod 600 ~/.config/tuvi-app/deploy.env
# Edit fill in GUMPBOX_URL + GUMPBOX_SESSION (xem comments trong file)
```

Sau đó mỗi lần update:

```bash
./scripts/deploy.sh                # full: bundle + upload + ci + build + reload
./scripts/deploy.sh --no-build     # chỉ upload + reload (khi rebuild không cần)
./scripts/deploy.sh --restart      # dùng pm2 restart (re-read env) thay reload
```

Script tự làm bước 2-5 (bundle + upload + server-side commands + cleanup). Bạn vẫn nên `git push` trước (bước 1) để repo và server đồng bộ.

**Setup gumpbox session lần đầu** (chỉ cần làm 1 lần):

1. `claude mcp add` đã có (xem comments trong `deploy.env.example`)
2. List servers để tìm `server_id` của omniroute:
   ```
   invoke_resource_action(resource=servers, action=list)
   ```
3. Request session:
   ```
   invoke_resource_action(resource=sessions, action=request_session,
     params={server_id: "<from-step-2>", client_name: "tuvi-app deploy"})
   ```
4. Copy `session_id` từ response → paste vào `deploy.env`. Session lasts cho đến khi bị xóa thủ công trong gumpbox UI.

**Gotcha — SSH idle disconnect**:

Gumpbox tự đóng SSH connection sau idle timeout. Khi script báo:
```
Error: Session not authorized. Use request_session action first to get user approval.
```
hoặc
```
Error: Server not connected. Use connect_and_open_feature on servers resource first.
```

**Cách fix**: mở gumpbox UI → omniroute → click "Connect". Sau đó retry script (session_id cũ vẫn dùng được). Hoặc gọi `invoke_resource_action(resource=servers, action=connect_and_open_feature, params={server_id, feature:"general"})` để bật UI cho user click.

### Lưu ý quan trọng

- **`.env.local`** không có trong zip → file trên server giữ nguyên. Nếu cần update secrets:
  1. Edit `/opt/tuvi-app/.env.local` trên server (qua gumpbox `execute_command` với heredoc)
  2. `chmod 600 /opt/tuvi-app/.env.local`
  3. `pm2 restart tuvi-app` (NOT reload — cần re-read env)
- **PROMPT_VERSION** trong `src/lib/llm-cache.ts` — bump khi thay đổi system prompt LLM. Cache cũ trên client (localStorage) tự invalidate; user lần đọc tới sẽ regenerate.
- **Build failures** → pm2 vẫn chạy code cũ (vì `pm2 reload` chỉ swap khi process mới ready). Fix lỗi rồi build lại.

## PM2 ecosystem config

File `/opt/tuvi-app/ecosystem.config.js`:

```js
module.exports = {
  apps: [{
    name: "tuvi-app",
    script: "./node_modules/.bin/next",
    args: "start -H 127.0.0.1 -p 3000",
    cwd: "/opt/tuvi-app",
    exec_mode: "fork",
    instances: 1,
    autorestart: true,
    max_memory_restart: "500M",
    max_restarts: 10,
    min_uptime: "30s",
    env: { NODE_ENV: "production" },
    error_file: "/home/ubuntu/.pm2/logs/tuvi-app-error.log",
    out_file: "/home/ubuntu/.pm2/logs/tuvi-app-out.log",
    log_date_format: "YYYY-MM-DD HH:mm:ss",
    merge_logs: true,
  }],
};
```

**Key decisions**:
- `script: "./node_modules/.bin/next"` (không qua `npm start`) — pm2 args pass thẳng vào next binary, không bị npm nuốt.
- `args: "-H 127.0.0.1"` — bind loopback, expose qua Caddy thôi.
- `max_memory_restart: 500M` — phòng leak; Next.js prod thường ~80-150MB.

## Persistence (reboot survival)

```
systemd pm2-ubuntu.service (enabled)
  → on boot: pm2 resurrect
    → reads /home/ubuntu/.pm2/dump.pm2
      → starts từ ecosystem config đã save
```

Để verify enable: `systemctl is-enabled pm2-ubuntu` → `enabled`.

**Nếu cần re-setup**:
```bash
sudo env PATH=$PATH pm2 startup systemd -u ubuntu --hp /home/ubuntu
pm2 save --force
```

## Common ops

```bash
# Status
pm2 list
pm2 info tuvi-app

# Logs
pm2 logs tuvi-app             # tail live
pm2 logs tuvi-app --lines 100 --nostream   # last 100, exit
tail -f /home/ubuntu/.pm2/logs/tuvi-app-error.log

# Restart variants
pm2 reload tuvi-app           # zero-downtime (graceful)
pm2 restart tuvi-app          # hard restart (re-reads env)
pm2 stop tuvi-app             # stop process
pm2 delete tuvi-app           # remove from list

# Caddy
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy   # apply Caddyfile changes
sudo journalctl -u caddy -f   # live logs

# Health
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:3000/
curl -s -o /dev/null -w "HTTP %{http_code}\n" https://iztro.solo.engineer/
```

## Security audit (verified ngày deploy)

| Item | Status |
|---|---|
| `.env.local` perms | `600 ubuntu:ubuntu` ✓ |
| `/opt/tuvi-app` perms | `750 ubuntu:ubuntu` ✓ |
| `LLM_API_KEY` trong dump.pm2 | KHÔNG có ✓ (Next.js dotenv loads runtime, không qua pm2 spawn env) |
| `pm2 env <id>` expose secret | KHÔNG ✓ (chỉ NODE_ENV, USER, HOME) |
| pm2 logs leak secret | KHÔNG ✓ (grep `sk-` → 0 matches) |
| systemd unit reference secret | KHÔNG ✓ |
| `/tmp/*.zip` cleanup | Đã xóa ✓ |
| App bind public | KHÔNG ✓ (chỉ `127.0.0.1:3000`) |

**Mô hình**: secret chỉ tồn tại 1 chỗ trên server (`/opt/tuvi-app/.env.local` chmod 600) → load vào process memory bởi Next.js → không leak qua pm2/logs/dump.

## Update secrets

```bash
# Edit file (trên server)
sudo nano /opt/tuvi-app/.env.local
# hoặc upload file mới qua gumpbox upload_file rồi mv

chmod 600 /opt/tuvi-app/.env.local
chown ubuntu:ubuntu /opt/tuvi-app/.env.local

# Restart để re-read env
pm2 restart tuvi-app
```

## Troubleshooting

| Symptom | Check |
|---|---|
| 502 from domain | `pm2 list` (online?), `curl http://127.0.0.1:3000/` (app reachable?) |
| 503/timeout | Caddy logs `journalctl -u caddy -n 50` |
| App start fail | `pm2 logs tuvi-app --err --lines 50` |
| Cert error | Caddy logs filter `tls.obtain` — Let's Encrypt rate limit hay DNS issue |
| SSE bị buffer | Verify Caddy block có `flush_interval -1`; verify Cloudflare DNS-only (gray) |
| OOM | `pm2 info tuvi-app` xem memory; tăng `max_memory_restart` trong ecosystem |
| Reboot không tự up | `systemctl status pm2-ubuntu`; `pm2 save --force` lại |

## Live URL

- **Production**: https://iztro.solo.engineer
- **Internal**: http://127.0.0.1:3000 (loopback only, Caddy front)

## Repo

- Git: `git@github.com:0xtrou/iztro.git` (private?)
- Local working copy: `~/Workspace/Cabin/tuvi-app`

`.env.local` KHÔNG commit (gitignore pattern `.env*.local`).
