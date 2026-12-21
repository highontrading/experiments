#!/usr/bin/env bash
# SOUND FX showcase reel: timeline -> sound (mix + meters) -> frames -> MP4 (1080x1920, 30 fps).
#   ./make.sh           full build -> out/sound_fx_showcase.mp4 + out/cover.jpg
#   ./make.sh stills    24-still contact sheet only (look before you render)
#   ./make.sh encode    re-encode from existing frames + sound
# Needs the bundle built first (../make.sh), Node + Playwright, Python 3 + numpy + scipy, ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"
[[ -f "../dist/SOUND FX/sounds.json" ]] || (cd .. && ./make.sh)

python3 timeline.py >/dev/null
if [[ "${1:-}" != "encode" ]]; then python3 sound.py; fi

if [[ "${1:-}" == "stills" ]]; then
  rm -rf build/stills
  node render.js --stills 24
  ffmpeg -loglevel error -y -pattern_type glob -i 'build/stills/s*.png' \
    -vf "scale=270:-1,tile=8x3:padding=6:color=white" -frames:v 1 build/contact.png
  echo "-> build/contact.png"; exit 0
fi

if [[ "${1:-}" != "encode" ]]; then rm -rf build/frames; node render.js; fi

mkdir -p out
ffmpeg -loglevel error -y -framerate 30 -i build/frames/f%04d.png -i build/sound.wav \
  -map 0:v -map 1:a -c:v libx264 -profile:v high -preset slow -crf 16 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest out/sound_fx_showcase.mp4
# cover: the logo frame of the finale
ffmpeg -loglevel error -y -i build/frames/f1024.png -q:v 2 out/cover.jpg
echo "-> out/sound_fx_showcase.mp4, out/cover.jpg"
