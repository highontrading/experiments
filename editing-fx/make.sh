#!/usr/bin/env bash
# Build the Editing FX bundle for one footage clip.
#   ./make.sh walk                 every style
#   ./make.sh walk punch-cut ...   only these styles
set -euo pipefail
cd "$(dirname "$0")"
FOOT=${1:-walk}; shift || true
STYLES=${*:-"punch-cut depth-layer golden-diary feature-doc tape-deck signal-loss cover-story kinetic-rush paper-cut clean-studio neon-noir comic-panel"}
JOBS=${JOBS:-3}
for s in $STYLES; do
  ( node render.js --style "$s" --footage "$FOOT" | tail -1 && python3 sound.py --footage "$FOOT" --style "$s" ) &
  while (( $(jobs -r | wc -l) >= JOBS )); do wait -n; done
done
wait
