#!/usr/bin/env bash
# Deploy tuvi-app to omniroute via gumpbox MCP.
#
# Pipeline: bundle → upload → unzip → npm ci → build → pm2 reload → verify.
# Preserves /opt/tuvi-app/.env.local on server (not in zip).
#
# Required env vars (export trước khi chạy, hoặc đặt trong ~/.config/tuvi-app/deploy.env):
#   GUMPBOX_URL       — full MCP URL incl session token (http://127.0.0.1:7792/global/mcp/<token>)
#   GUMPBOX_SERVER    — server_id của omniroute trong gumpbox (UUID)
#   GUMPBOX_SESSION   — session_id (request một lần qua request_session, reuse)
#
# Usage:
#   ./scripts/deploy.sh
#   ./scripts/deploy.sh --no-build     # skip npm ci + build (chỉ upload + reload)
#   ./scripts/deploy.sh --restart      # dùng pm2 restart thay vì reload (re-read env)
#
# Hint: git push trước khi deploy để repo + server sync.

set -euo pipefail

# ── Load config ──────────────────────────────────────────────────────────────
CONFIG_FILE="${HOME}/.config/tuvi-app/deploy.env"
if [[ -f "$CONFIG_FILE" ]]; then
  # shellcheck disable=SC1090
  source "$CONFIG_FILE"
fi

: "${GUMPBOX_URL:?GUMPBOX_URL required (see script header)}"
: "${GUMPBOX_SERVER:?GUMPBOX_SERVER required}"
: "${GUMPBOX_SESSION:?GUMPBOX_SESSION required}"

# ── Args ─────────────────────────────────────────────────────────────────────
DO_BUILD=1
RELOAD_CMD="pm2 reload tuvi-app"
for arg in "$@"; do
  case "$arg" in
    --no-build) DO_BUILD=0 ;;
    --restart)  RELOAD_CMD="pm2 restart tuvi-app" ;;
    *) echo "Unknown arg: $arg" >&2; exit 2 ;;
  esac
done

# ── Helpers ──────────────────────────────────────────────────────────────────
PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ZIP="/tmp/tuvi-app-deploy.zip"

call_mcp() {
  # call_mcp <name> <arguments-json>
  python3 - "$1" "$2" "$GUMPBOX_URL" <<'PYEOF'
import json, sys, urllib.request
name, args, url = sys.argv[1], sys.argv[2], sys.argv[3]
payload = json.dumps({
  "jsonrpc": "2.0", "id": 1, "method": "tools/call",
  "params": {"name": name, "arguments": json.loads(args)},
}).encode()
req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
r = json.load(urllib.request.urlopen(req, timeout=600))
if r.get("result", {}).get("isError"):
    print(r, file=sys.stderr); sys.exit(1)
content = r.get("result", {}).get("content", [{}])[0].get("text", "")
print(content)
PYEOF
}

build_args() {
  # build_args <key1> <val1> <key2> <val2> ... — outputs JSON object
  python3 - "$@" <<'PYEOF'
import json, sys
it = iter(sys.argv[1:])
print(json.dumps(dict(zip(it, it))))
PYEOF
}

run_remote() {
  # run_remote <command-string>
  local cmd="$1"
  local params
  params=$(build_args server_id "$GUMPBOX_SERVER" session_id "$GUMPBOX_SESSION" command "$cmd")
  local args
  args=$(python3 - "$params" <<'PYEOF'
import json, sys
print(json.dumps({"resource": "sessions", "action": "execute_command", "params": json.loads(sys.argv[1])}))
PYEOF
)
  call_mcp "invoke_resource_action" "$args"
}

upload_file() {
  # upload_file <local> <remote>
  local local_path="$1" remote_path="$2"

  # Authorize local path (idempotent)
  local auth_params
  auth_params=$(build_args path "$local_path" reason "tuvi-app deploy")
  local auth_args
  auth_args=$(python3 - "$auth_params" <<'PYEOF'
import json, sys
p = json.loads(sys.argv[1])
p["is_directory"] = False
print(json.dumps({"resource": "sessions", "action": "request_access_to_path", "params": p}))
PYEOF
)
  call_mcp "invoke_resource_action" "$auth_args" >/dev/null

  # Upload
  local up_params
  up_params=$(build_args server_id "$GUMPBOX_SERVER" session_id "$GUMPBOX_SESSION" local_path "$local_path" remote_path "$remote_path")
  local up_args
  up_args=$(python3 - "$up_params" <<'PYEOF'
import json, sys
print(json.dumps({"resource": "sessions", "action": "upload_file", "params": json.loads(sys.argv[1])}))
PYEOF
)
  call_mcp "invoke_resource_action" "$up_args"
}

# ── 1. Type-check (optional but recommended) ─────────────────────────────────
echo "▶ type-check"
cd "$PROJECT_ROOT"
npx tsc --noEmit

# ── 2. Bundle ────────────────────────────────────────────────────────────────
echo "▶ bundle → $ZIP"
rm -f "$ZIP"
zip -rq "$ZIP" . \
  -x 'node_modules/*' '.next/*' '.git/*' '.env.local' '.claude/*' '*.tsbuildinfo' '.DS_Store' 'next-env.d.ts'
ls -lh "$ZIP"

# ── 3. Upload ────────────────────────────────────────────────────────────────
echo "▶ upload → omniroute:/tmp/tuvi-app-deploy.zip"
upload_file "$ZIP" "/tmp/tuvi-app-deploy.zip"

# ── 4. Server — unzip + build + reload ───────────────────────────────────────
echo "▶ server: unzip + build + reload"
if [[ $DO_BUILD -eq 1 ]]; then
  REMOTE_CMD='set -e
cd /opt/tuvi-app
unzip -oq /tmp/tuvi-app-deploy.zip
rm /tmp/tuvi-app-deploy.zip
npm ci 2>&1 | tail -3
npm run build 2>&1 | tail -10
'"$RELOAD_CMD"' 2>&1 | tail -3
sleep 3
pm2 list
curl -s -o /dev/null -w "127.0.0.1:3000 -> HTTP %{http_code}\n" http://127.0.0.1:3000/
curl -s -o /dev/null -w "https://iztro.solo.engineer -> HTTP %{http_code} time=%{time_total}s\n" https://iztro.solo.engineer/'
else
  REMOTE_CMD='set -e
cd /opt/tuvi-app
unzip -oq /tmp/tuvi-app-deploy.zip
rm /tmp/tuvi-app-deploy.zip
'"$RELOAD_CMD"' 2>&1 | tail -3
sleep 2
curl -s -o /dev/null -w "https://iztro.solo.engineer -> HTTP %{http_code}\n" https://iztro.solo.engineer/'
fi
run_remote "$REMOTE_CMD"

# ── 5. Cleanup ───────────────────────────────────────────────────────────────
echo "▶ cleanup"
rm -f "$ZIP"

echo ""
echo "✓ deployed → https://iztro.solo.engineer"
