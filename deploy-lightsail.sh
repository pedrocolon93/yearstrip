#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# deploy-lightsail.sh — Push Yearstrip to the shared Lightsail box and rebuild
# its container. It binds host port 3002; the shared proxy (appNavigator's
# proxy/) owns 80/443 and serves it over HTTPS. Same flow as appNavigator's and DNDLLM-Web's scripts.
#
# Usage:
#   ./deploy-lightsail.sh              # rsync + docker compose up -d --build
#   ./deploy-lightsail.sh --restart    # docker compose restart only
#   HOST=1.2.3.4 KEY=~/.ssh/foo.pem ./deploy-lightsail.sh   # override target
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

cd "$(dirname "$0")"
# Your server: HOST and KEY come from the environment or from deploy.env (not in git).
ENV_HOST="${HOST:-}" ENV_KEY="${KEY:-}"
[ -f deploy.env ] && . ./deploy.env
HOST="${ENV_HOST:-${HOST:-}}"
KEY="${ENV_KEY:-${KEY:-}}"
SSH_USER="${SSH_USER:-ubuntu}"
REMOTE_DIR="${REMOTE_DIR:-/home/ubuntu/yearstrip}"
PUBLIC_URL="${PUBLIC_URL:-https://yearstrip.pedroacolon.com}"
# Only these are sent, so photos or exports left in this folder never are.
FILES=(Dockerfile .dockerignore docker-compose.yml web.Caddyfile
       index.html styles.css fonts.css dates.js store.js visits.js app.js)

case "${1:-}" in
  ""|--restart) ;;
  *) sed -n '3,11p' "$0"; exit 0 ;;
esac

[ -n "$HOST" ] && [ -n "$KEY" ] || { echo "✗ set HOST and KEY, or put them in deploy.env" >&2; exit 1; }
[ -f "$KEY" ] || { echo "✗ ssh key not found at $KEY (set KEY=...)" >&2; exit 1; }
SSH_OPTS=(-i "$KEY" -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15 -o ServerAliveInterval=30)
remote() { ssh "${SSH_OPTS[@]}" "$SSH_USER@$HOST" "$@"; }

if [ "${1:-}" = "--restart" ]; then
  remote "cd $REMOTE_DIR && sudo docker compose restart"
else
  echo "▶ rsync → $SSH_USER@$HOST:$REMOTE_DIR"
  remote "mkdir -p $REMOTE_DIR"
  rsync -az -e "ssh ${SSH_OPTS[*]}" "${FILES[@]}" "$SSH_USER@$HOST:$REMOTE_DIR/"
  echo "▶ docker compose up -d --build"
  remote "cd $REMOTE_DIR && sudo docker compose up -d --build 2>&1" | tail -10
  echo "▶ address in the shared proxy"
  remote '~/appNavigator/proxy/add-site.sh yearstrip' < yearstrip.caddy
fi

echo "▶ smoke probes"
sleep 3
curl -fsS --max-time 15 -o /dev/null -w "  /        → HTTP %{http_code}\n" "$PUBLIC_URL/"
curl -fsS --max-time 15 -o /dev/null -w "  /healthz → HTTP %{http_code}\n" "$PUBLIC_URL/healthz"
echo "✔ deploy finished. $PUBLIC_URL/"
