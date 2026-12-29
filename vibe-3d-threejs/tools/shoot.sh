#!/usr/bin/env bash
# Renders reels one after the other and puts a high quality silent master of each in OUT.   tools/shoot.sh duck ship
# It can be stopped and started again: finished frames are kept.
cd "$(dirname "$0")/.."; OUT=${OUT:-/mnt/project-files/vibe-3d-animator/instagram-reels/masters}; mkdir -p "$OUT"
for s in "$@"; do tools/get.sh $s; for k in 0 1; do xvfb-run -a node render.mjs $s --samples ${SAMPLES:-11} --shard $k/2 > build/$s.$k.log 2>&1 & done; wait
	N=$(grep -ho 'of [0-9]*' build/$s.*.log | head -1 | cut -c4-); H=$(ls build/$s | grep -c 'jpg$'); [ "$N" = "$H" ] || { echo "$s: $H of $N frames, run it again"; continue; }
	ffmpeg -v error -y -framerate 24 -i build/$s/%04d.jpg -c:v libx264 -preset slow -crf 11 -pix_fmt yuv420p -movflags +faststart build/$s.master.mp4 && cp build/$s.master.mp4 "$OUT/$s.mp4" && echo "$s done: $H frames"; done
