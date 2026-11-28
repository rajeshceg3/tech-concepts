#!/bin/bash
# verify-live.sh - prove repo folders byte-match the live apps.
set -u
cd "$(dirname "$0")/.."
FAILF=$(mktemp)
check() { local d="$1" base="${2%/}"
  find "$d" -type f | while read -r f; do
    rel="${f#$d/}"
    lh=$(curl -sfSL --max-time 30 "$base/$rel" | sha256sum | cut -d' ' -f1) || lh=""
    rh=$(sha256sum "$f" | cut -d' ' -f1)
    if [ -z "$lh" ]; then echo "LIVE-FETCH-FAIL $f"; echo x >> "$FAILF"; fi
    if [ "$lh" != "$rh" ]; then echo "MISMATCH $f"; echo x >> "$FAILF"; fi
  done
}
check borrow-room https://borrow-room.pages.dev
check cmake-clinic https://cmake-clinic.pages.dev
check debug-foundry https://debugfoundry.pages.dev
check inference-fieldbook https://inference-fieldbook.pages.dev
check kv-cache https://kv-cache.netlify.app
check kv-cache-preemption https://kv-cache-preemption.netlify.app
check learn-arduino https://learn-arduino-red.vercel.app
check learn-esp32 https://learn-esp32-xi.vercel.app
check little-inference https://little-inference.pages.dev
check llm-inference-map https://llm-inference-drab.vercel.app
check prefill-and-decode https://prefill-and-decode.netlify.app
check rust-traits-atlas https://rust-traits-atlas.pages.dev
check siphon-lab https://siphon-lab.vercel.app
check token-traffic https://token-traffic.vercel.app
[ -s "$FAILF" ] && echo "FAILURES PRESENT" || echo "ALL FILES MATCH LIVE"; rm -f "$FAILF"
