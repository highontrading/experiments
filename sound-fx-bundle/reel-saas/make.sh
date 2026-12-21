#!/usr/bin/env bash
# SOUND FX SaaS & UI Motion reel: timeline -> sound + meters -> frames (60 fps) -> MP4.
#   ./make.sh          full build -> out/sound_fx_saas_ui.mp4 + out/cover.jpg
#   ./make.sh encode   re-encode only
set -euo pipefail
cd "$(dirname "$0")"
[[ -f "../dist/SOUND FX/sounds.json" ]] || (cd .. && ./make.sh)
python3 timeline.py >/dev/null
if [[ "${1:-}" != "encode" ]]; then python3 sound.py; rm -rf build/frames; node render.js --workers 4; fi
mkdir -p out
ffmpeg -loglevel error -y -framerate 60 -i build/frames/f%04d.png -i build/sound.wav \
  -map 0:v -map 1:a -c:v libx264 -profile:v high -preset slow -crf 14 -tune animation -pix_fmt yuv420p -r 60 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest out/sound_fx_saas_ui.mp4
ffmpeg -loglevel error -y -i build/frames/f1716.png -q:v 2 out/cover.jpg   # logo bloom end card
echo "-> out/sound_fx_saas_ui.mp4, out/cover.jpg"
