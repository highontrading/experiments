#!/usr/bin/env bash
# sheet.sh SCENE FRAMES [WIDTH] [SAMPLES] -> build/look/SCENE.jpg, the chosen frames side by side.   ./sheet.sh rickshaw 0,40,80 432 4
set -e; cd "$(dirname "$0")"; S=$1; D=build/look/$S; rm -rf "$D"; mkdir -p "$D"
xvfb-run -a node render.mjs $S --frames $2 --width ${3:-432} --samples ${4:-4} --out $D ${HEIGHT:+--height $HEIGHT}
N=$(ls $D/*.jpg | wc -l); ffmpeg -v error -y -pattern_type glob -i "$D/*.jpg" -vf "tile=$(( N < 6 ? N : 6 ))x$(( (N + 5) / 6 )):padding=6" -frames:v 1 -q:v 3 build/look/$S.jpg; echo "build/look/$S.jpg"
