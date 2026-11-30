#!/usr/bin/env bash
# Build the reel: frames -> sound -> MP4.
#   ./make.sh            full build -> out/sketch_to_glow.mp4 + out/poster.jpg
#   ./make.sh stills     12 check stills -> build/contact.png
#   ./make.sh encode     re-encode from existing frames + sound
set -euo pipefail
cd "$(dirname "$0")"

if [[ "${1:-}" == "stills" ]]; then
  rm -rf build/stills
  node render.js --times 0.6,1.4,2.4,3.4,4.5,5.6,6.6,7.6,8.6,9.6,10.6,11.8
  ffmpeg -loglevel error -y -pattern_type glob -i 'build/stills/t_*.png' \
    -vf "scale=360:-1,tile=6x2:padding=4" -frames:v 1 build/contact.png
  echo "-> build/contact.png"; exit 0
fi

if [[ "${1:-}" != "encode" ]]; then
  rm -rf build/frames
  node render.js
  python3 sound.py
fi

mkdir -p out
ffmpeg -loglevel error -y -framerate 30 -i build/frames/f%04d.png -i build/sound.wav \
  -c:v libx264 -profile:v high -preset slow -crf 17 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 256k -movflags +faststart -shortest out/sketch_to_glow.mp4
ffmpeg -loglevel error -y -i build/frames/f0340.png -q:v 2 out/poster.jpg
echo "-> out/sketch_to_glow.mp4"
