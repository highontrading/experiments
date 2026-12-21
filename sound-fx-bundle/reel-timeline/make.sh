#!/usr/bin/env bash
# SOUND FX timeline reel: the minimal reel's soundtrack on a scrolling edit timeline.
#   ./make.sh          full build -> out/sound_fx_timeline.mp4 + out/cover.jpg
#   ./make.sh encode   re-encode only
set -euo pipefail
cd "$(dirname "$0")"
OFFSET=1.2   # trim the silent hook so a clip is on screen from frame one
[[ -f ../reel-minimal/build/sound.wav ]] || (cd ../reel-minimal && python3 timeline.py >/dev/null && python3 sound.py)
if [[ "${1:-}" != "encode" ]]; then rm -rf build/frames; node render.js --workers 4 --offset $OFFSET; fi
mkdir -p out
ffmpeg -loglevel error -y -framerate 60 -i build/frames/f%04d.png -ss $OFFSET -i ../reel-minimal/build/sound.wav \
  -map 0:v -map 1:a -c:v libx264 -profile:v high -preset slow -crf 14 -tune animation -pix_fmt yuv420p -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest out/sound_fx_timeline.mp4
ffmpeg -loglevel error -y -i build/frames/f0420.png -q:v 2 out/cover.jpg
echo "-> out/sound_fx_timeline.mp4, out/cover.jpg"
