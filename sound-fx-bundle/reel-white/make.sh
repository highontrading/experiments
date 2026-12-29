#!/usr/bin/env bash
# Build one white reel:  ./make.sh <reel dir> <cover time s>   (voice first: python3 make_vo.py)
set -euo pipefail
KIT="$(cd "$(dirname "$0")" && pwd)"; REEL="$KIT/${1%/}"; NAME="sound_fx_$(basename "$REEL" | sed 's/^[0-9]*-//')"
cd "$REEL"; mkdir -p out
python3 timeline.py >/dev/null; python3 "$KIT/white.py" mix "$REEL"
rm -rf build/frames; node "$KIT/render.js" "$REEL"
ffmpeg -loglevel error -y -framerate 60 -i build/frames/f%04d.png -i build/sound.wav -map 0:v -map 1:a \
  -c:v libx264 -profile:v high -preset slow -crf 13 -tune animation -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -vf "scale=out_color_matrix=bt709" -r 60 -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "out/$NAME.mp4"
ffmpeg -loglevel error -y -i "build/frames/f$(python3 -c "print(f'{round(${2:-1}*60)+1:04d}')").png" -q:v 2 out/cover.jpg
rm -rf build/frames; echo "-> $REEL/out/$NAME.mp4"
