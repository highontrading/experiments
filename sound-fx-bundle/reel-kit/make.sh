#!/usr/bin/env bash
# Build one timeline-layout reel:  ../reel-kit/make.sh <reel dir> <output name> <cover time s>
#   steps: timeline.py -> mix (sound + meters) -> frames (60 fps) -> MP4 + cover
set -euo pipefail
KIT="$(cd "$(dirname "$0")" && pwd)"
REEL="$(cd "$1" && pwd)"; NAME="$2"; COVER="${3:-0}"
[[ -f "$KIT/../dist/SOUND FX/sounds.json" ]] || (cd "$KIT/.." && ./make.sh)
cd "$REEL"
python3 timeline.py >/dev/null
python3 "$KIT/kit.py" mix "$REEL"
rm -rf build/frames && node "$KIT/render.js" "$REEL"
mkdir -p out
ffmpeg -loglevel error -y -framerate 60 -i build/frames/f%04d.png -i build/sound.wav \
  -map 0:v -map 1:a -c:v libx264 -profile:v high -preset slow -crf 14 -tune animation -pix_fmt yuv420p -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "out/$NAME.mp4"
CF=$(python3 -c "print(f'{max(1, round($COVER*60)):04d}')")
ffmpeg -loglevel error -y -i "build/frames/f$CF.png" -q:v 2 out/cover.jpg
echo "-> $REEL/out/$NAME.mp4"
