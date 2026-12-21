#!/usr/bin/env bash
# SOUND FX minimal showcase: timeline -> sound + meters -> frames (60 fps) -> MP4.
#   ./make.sh            full build -> out/sound_fx_minimal.mp4 + out/cover.jpg
#   ./make.sh stills     contact sheet of 24 stills only
#   ./make.sh encode     re-encode from existing frames + sound
set -euo pipefail
cd "$(dirname "$0")"
[[ -f "../dist/SOUND FX/sounds.json" ]] || (cd .. && ./make.sh)
python3 timeline.py >/dev/null
[[ "${1:-}" == "encode" ]] || python3 sound.py
if [[ "${1:-}" == "stills" ]]; then
  rm -rf build/stills && node render.js --stills 24
  ffmpeg -loglevel error -y -pattern_type glob -i 'build/stills/s*.png' \
    -vf "scale=270:-1,tile=8x3:padding=6:color=0x444444" -frames:v 1 build/contact.png
  echo "-> build/contact.png"; exit 0
fi
if [[ "${1:-}" != "encode" ]]; then rm -rf build/frames; node render.js --workers 4; fi
mkdir -p out
ffmpeg -loglevel error -y -framerate 60 -i build/frames/f%04d.png -i build/sound.wav \
  -map 0:v -map 1:a -c:v libx264 -profile:v high -preset slow -crf 14 -tune animation -pix_fmt yuv420p -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest out/sound_fx_minimal.mp4
ffmpeg -loglevel error -y -i build/frames/f1890.png -q:v 2 out/cover.jpg   # SOUND FX end card
echo "-> out/sound_fx_minimal.mp4, out/cover.jpg"
