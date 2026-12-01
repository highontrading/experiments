#!/usr/bin/env bash
# Build one art-style reel.
#   ./make.sh <style>           frames, sound, MP4 -> out/<style>.mp4 + out/<style>_poster.jpg
#   ./make.sh <style> stills    12 check stills -> build/<style>/contact.png
#   ./make.sh <style> encode    re-encode from existing frames + sound
set -euo pipefail
cd "$(dirname "$0")"
S="${1:?usage: ./make.sh <style> [stills|encode]}"
B="build/$S"

if [[ "${2:-}" == "stills" ]]; then
  rm -rf "$B/stills"
  node render.js "$S" --times 0.5,1.2,2.2,3.2,4.3,5.4,6.6,7.6,8.6,9.7,10.6,11.8
  ffmpeg -loglevel error -y -pattern_type glob -i "$B/stills/t_*.png" \
    -vf "scale=360:-1,tile=6x2:padding=4" -frames:v 1 "$B/contact.png"
  echo "-> $B/contact.png"; exit 0
fi

if [[ "${2:-}" != "encode" ]]; then
  rm -rf "$B/frames"
  node render.js "$S"
  python3 "styles/$S.sound.py" "$B/sound.wav"
fi

mkdir -p out
ffmpeg -loglevel error -y -framerate 30 -i "$B/frames/f%04d.png" -i "$B/sound.wav" \
  -c:v libx264 -profile:v high -preset slow -crf 17 -pix_fmt yuv420p -r 30 \
  -c:a aac -b:a 256k -movflags +faststart -shortest "out/$S.mp4"
ffmpeg -loglevel error -y -i "$B/frames/f0255.png" -q:v 2 "out/${S}_poster.jpg"
echo "-> out/$S.mp4"
