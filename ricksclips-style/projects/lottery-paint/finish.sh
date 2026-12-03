#!/bin/bash
# Final assembly (same chain as tools/RENDER.bat): frames + face glow (screen 0.4) + captions + mix.
# Never overwrites: picks the next free rendered/lottery-paint_vN.mp4.
set -e
cd "$(dirname "$0")"
FR=${1:-work/frames_v1}
mkdir -p rendered
n=1; while [ -e rendered/lottery-paint_v$n.mp4 ]; do n=$((n+1)); done
OUT=rendered/lottery-paint_v$n.mp4
ffmpeg -v error -y -framerate 30 -i $FR/f%04d.jpg -i work/mix.wav -filter_complex \
 "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.5/0 1/1',gblur=sigma=20[g];[a][g]blend=all_mode=screen:all_opacity=0.4,format=yuv420p,ass=captions.ass:fontsdir=../../tools/fonts[v]" \
 -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 192k -shortest -movflags +faststart $OUT
echo $OUT
