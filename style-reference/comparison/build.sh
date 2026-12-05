#!/usr/bin/env bash
# Comparison reel: render the editor UI frames, then composite AFTER (edited) + BEFORE (raw, B&W) + chips + audio.
# Usage: build.sh <edited.mp4> <raw30.mp4> <out.mp4>    (needs data.json, clicks.wav, mask_*.png next to this script)
set -euo pipefail
cd "$(dirname "$0")"
node render.js chips && node render.js full
ffmpeg -v error -y -i ui.mkv -i "$1" -i "$2" -loop 1 -framerate 30 -i chips.png -loop 1 -framerate 30 -i mask_prog.png \
  -loop 1 -framerate 30 -i mask_src.png -i clicks.wav -filter_complex "\
[1:v]scale=461:820:flags=lanczos,format=rgba[p];[4:v]format=gray[mp];[p][mp]alphamerge[pa];\
[2:v]hue=s=0,eq=contrast=1.06:brightness=-0.02,scale=225:400:flags=lanczos,format=rgba[s];[5:v]format=gray[ms];[s][ms]alphamerge[sa];\
[0:v]format=rgba[u];[u][pa]overlay=518:440:shortest=1[o1];[o1][sa]overlay=141:872:shortest=1[o2];[3:v]format=rgba[ch];\
[o2][ch]overlay=0:0:shortest=1,format=yuv420p[v];\
[1:a]aresample=48000[a1];[6:a]aresample=48000,aformat=channel_layouts=stereo[a2];[a1][a2]amix=inputs=2:normalize=0:duration=first[a]" \
  -map "[v]" -map "[a]" -t 15 -r 30 -c:v libx264 -preset slow -crf 16 -tune animation -c:a aac -b:a 192k -movflags +faststart "$3"
