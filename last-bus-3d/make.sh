#!/bin/bash
# Render every frame and encode the finished clip: make.sh [samples] [parallel browsers]
set -euo pipefail
cd "$(dirname "$0")"
samples=${1:-12}; jobs=${2:-3}; total=240
run=(node render.mjs)
command -v xvfb-run >/dev/null && [ -z "${DISPLAY:-}" ] && run=(xvfb-run -a node render.mjs)
pids=()
for ((j = 0; j < jobs; j++)); do
	list=$(seq -s, "$j" "$jobs" $((total - 1)))
	"${run[@]}" --out frames --frames "$list" --samples "$samples" & pids+=($!)
done
for p in "${pids[@]}"; do wait "$p"; done
bash sound.sh build/mix.wav
mkdir -p out
ffmpeg -v error -y -framerate 24 -i frames/%04d.jpg -i build/mix.wav \
	-vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 16 \
	-colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart \
	-shortest out/milestone-13_test-shot.mp4
