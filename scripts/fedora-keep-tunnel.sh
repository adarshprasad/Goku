#!/usr/bin/env bash
# Restart cloudflared if it dies (public 502 while 127.0.0.1:3000 still works).
set -u
LOG="${HOME}/cloudflared.log"
while true; do
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) starting cloudflared tunnel tavaru" >>"$LOG"
  cloudflared tunnel run tavaru >>"$LOG" 2>&1 || true
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) tunnel exited — restarting in 2s" >>"$LOG"
  sleep 2
done
