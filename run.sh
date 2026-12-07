#!/bin/bash
termux-wake-lock
cd ~/atlas-restored/Knightbot-MD
while true; do
  echo "[RUN] Starting bot $(date)"
  node index.js
  echo "[RUN] Bot crashed, restarting in 3s..."
  sleep 3
done
