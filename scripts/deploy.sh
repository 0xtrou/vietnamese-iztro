#!/usr/bin/env bash
# Deploy tuvi-app to omniroute via git pull (SSH deploy key on server).
#
# Pipeline:
#   local: type-check → git push origin main
#   server: cd /opt/tuvi-app && git pull --ff-only && npm ci && npm run build
#           → pm2 reload tuvi-app
#
# /opt/tuvi-app is a git clone using deploy key ~/.ssh/tuvi_deploy on omniroute.
# .env.local on server is gitignored — never overwritten.
#
# Required env (in ~/.config/tuvi-app/deploy.env):
#   GUMPBOX_URL, GUMPBOX_SERVER, GUMPBOX_SESSION
#
# Usage:
#   ./scripts/deploy.sh
#   ./scripts/deploy.sh --no-build     # skip ci+build (rare; only if static/public asset change)
#   ./scripts/deploy.sh --restart      # pm2 restart instead of reload (re-read env)
#   ./scripts/deploy.sh --skip-push    # skip local git push (if already pushed manually)

set -euo pipefail

# ── Load config ──────────────────────────────────────────────────────────────
CONFIG_FILE="${HOME}/.config/tuvi-app/deploy.env"
if [[ -f "$CONFIG_FILE" ]]; then
  # shellcheck disable=SC1090
  source "$CONFIG_FILE"
fi

: "${GUMPBOX_URL:?GUMPBOX_URL required (see ~/.config/tuvi-app/deploy.env)}"
: "${GUMPBOX_SERVER:?GUMPBOX_SERVER required}"
: "${GUMPBOX_SESSION:?GUMPBOX_SESSION required}"

# ── Args ─────────────────────────────────────────────────────────────────────
DO_BUILD=1
DO_PUSH=1
RELOAD_CMD="pm2 reload tuvi-app"
for arg in "$@"; do
  case "$arg" in
    --no-build)  DO_BUILD=0 ;;
    --restart)   RELOAD_CMD="pm2 restart tuvi-app" ;;
    --skip-push) DO_PUSH=0 ;;
    *) echo "Unknown arg: $arg" >&2; exit 2 ;;
  esac
done

# ── Helpers ──────────────────────────────────────────────────────────────────
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

run_remote() {
  local cmd="$1"
  python3 - "$GUMPBOX_URL" "$GUMPBOX_SERVER" "$GUMPBOX_SESSION" "$cmd" <<'PYEOF'
import json, sys, urllib.request
url, server, session, cmd = sys.argv[1:5]
payload = json.dumps({
  "jsonrpc": "2.0", "id": 1, "method": "tools/call",
  "params": {
    "name": "invoke_resource_action",
    "arguments": {
      "resource": "sessions", "action": "execute_command",
      "params": {"server_id": server, "session_id": session, "command": cmd},
    },
  },
}).encode()
req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
r = json.load(urllib.request.urlopen(req, timeout=600))
res = r.get("result", {})
if res.get("isError"):
    print(r, file=sys.stderr); sys.exit(1)
content = res.get("content", [{}])[0].get("text", "")
print(content)
PYEOF
}

# ── 1. Local — type-check + push ─────────────────────────────────────────────
cd "$PROJECT_ROOT"

echo "▶ type-check"
npx tsc --noEmit

if [[ $DO_PUSH -eq 1 ]]; then
  echo "▶ git push origin main"
  git push origin main
fi

# ── 2. Server — pull + build + reload ────────────────────────────────────────
if [[ $DO_BUILD -eq 1 ]]; then
  REMOTE_CMD='set -e
cd /opt/tuvi-app
echo "[1/4] git pull --ff-only"
git pull --ff-only 2>&1 | tail -5
echo ""
echo "[2/4] npm ci"
npm ci 2>&1 | tail -3
echo ""
echo "[3/4] npm run build"
npm run build 2>&1 | tail -8
echo ""
echo "[4/4] '"$RELOAD_CMD"'"
'"$RELOAD_CMD"' 2>&1 | tail -3
sleep 3
pm2 list
echo ""
echo "=== health ==="
curl -s -o /dev/null -w "127.0.0.1:3000 -> HTTP %{http_code}\n" http://127.0.0.1:3000/
curl -s -o /dev/null -w "https://opensource.solo.engineer/iztro -> HTTP %{http_code} time=%{time_total}s\n" https://opensource.solo.engineer/iztro/'
else
  REMOTE_CMD='set -e
cd /opt/tuvi-app
echo "[1/2] git pull --ff-only"
git pull --ff-only 2>&1 | tail -5
echo ""
echo "[2/2] '"$RELOAD_CMD"'"
'"$RELOAD_CMD"' 2>&1 | tail -3
sleep 2
curl -s -o /dev/null -w "https://opensource.solo.engineer/iztro -> HTTP %{http_code}\n" https://opensource.solo.engineer/iztro/'
fi

echo "▶ remote: pull + build + reload"
run_remote "$REMOTE_CMD"

echo ""
echo "✓ deployed → https://opensource.solo.engineer/iztro"
