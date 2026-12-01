#!/usr/bin/env bash
# Build one episode: contact sheet -> frames -> sound -> final MP4.
set -euo pipefail
cd "$(dirname "$0")"
export EPISODE="${EPISODE:-shots_ep01}"
mkdir -p build out
case "${1:-all}" in
  stills) python3 render.py stills ;;
  sound)  python3 sound.py ;;
  *)
    python3 render.py stills
    python3 render.py frames
    python3 sound.py
    ffmpeg -v error -y -i build/picture.mp4 -i build/mix.wav -crf 23 \
      -af "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=disabled" -c:v libx264 -preset slow -tune grain \
      -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 -movflags +faststart out/door01_the_keyhole.mp4
    echo "-> out/door01_the_keyhole.mp4"
    ;;
esac
