#!/usr/bin/env bash
# Restart next-server if it dies (Cloudflare 502 = nothing on port 3000).
set -u
cd "$(dirname "$0")/.."
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=2048}"
LOG="${PWD}/nohup.out"
while true; do
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) starting shop on 127.0.0.1:3000" >>"$LOG"
  npx next start --hostname 127.0.0.1 --port 3000 >>"$LOG" 2>&1 || true
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) shop exited — restarting in 2s" >>"$LOG"
  sleep 2
done
