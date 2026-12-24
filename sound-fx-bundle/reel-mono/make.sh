#!/usr/bin/env bash
# Build one mono reel:  ./make.sh <reel dir> <cover time s>      e.g. ./make.sh 01-mute 5.8
#   timeline.py -> mix (sound + meters) -> frames (60 fps) -> out/sound_fx_<name>.mp4 + cover.jpg
set -euo pipefail
KIT="$(cd "$(dirname "$0")" && pwd)"
REEL="$KIT/${1%/}"; COVER="${2:-1}"; NAME="sound_fx_$(basename "$REEL" | sed 's/^[0-9]*-//')"
[[ -f "$KIT/../dist/SOUND FX/sounds.json" ]] || (cd "$KIT/.." && ./make.sh)
cd "$REEL"
python3 timeline.py >/dev/null
python3 "$KIT/mono.py" mix "$REEL"
rm -rf build/frames && node "$KIT/render.js" "$REEL"
mkdir -p out
ffmpeg -loglevel error -y -framerate 60 -i build/frames/f%04d.png -i build/sound.wav \
  -map 0:v -map 1:a -c:v libx264 -profile:v high -preset slow -crf 14 -tune animation -pix_fmt yuv420p -r 60 \
  -af "alimiter=limit=0.66:attack=1:release=60:level=0" -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "out/$NAME.mp4"
CF=$(python3 -c "print(f'{max(1, round($COVER*60)):04d}')")
ffmpeg -loglevel error -y -i "build/frames/f$CF.png" -q:v 2 out/cover.jpg
rm -rf build/frames
echo "-> $REEL/out/$NAME.mp4"
