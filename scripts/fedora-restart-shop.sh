#!/usr/bin/env bash
# Stop the old Next process, pull, rebuild, start shop + Cloudflare tunnel.
# Run from ~/huduku as adarsh (not root).
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Stopping shop and tunnel..."
if command -v fuser >/dev/null 2>&1; then
  fuser -k 3000/tcp >/dev/null 2>&1 || true
fi
pkill -f "fedora-keep-shop.sh" >/dev/null 2>&1 || true
pkill -f "fedora-keep-tunnel.sh" >/dev/null 2>&1 || true
pkill -f "next-server" >/dev/null 2>&1 || true
pkill -f "next start" >/dev/null 2>&1 || true
pkill -f "cloudflared tunnel" >/dev/null 2>&1 || true
sleep 2

git pull
npm run build

chmod +x scripts/fedora-keep-shop.sh scripts/fedora-keep-tunnel.sh
nohup bash scripts/fedora-keep-shop.sh >/dev/null 2>&1 &
echo "Shop starting (auto-restarts if it crashes). Watch with: tail -f nohup.out"

if command -v cloudflared >/dev/null 2>&1; then
  nohup bash scripts/fedora-keep-tunnel.sh >/dev/null 2>&1 &
  echo "Cloudflare tunnel starting. Watch with: tail -f ~/cloudflared.log"
else
  echo "cloudflared is not installed. Public https://tavaruseere.com will not work until you install it."
fi

echo "On this PC open http://127.0.0.1:3000/login — that does not need Cloudflare."
echo "If the public site shows Cloudflare 502, the shop process was down; this script brings it back."
echo "Then hard-refresh the browser (Ctrl+Shift+R)."
