#!/usr/bin/env bash
# posters.sh -> out/NAME-poster.jpg: the still a page shows before each video plays
set -e; cd "$(dirname "$0")"
while read -r n t; do [ -s out/$n.mp4 ] || continue
  ffmpeg -v error -y -nostdin -ss $t -i out/$n.mp4 -frames:v 1 -q:v 2 out/$n-poster.jpg; done <<'L'
main-showcase 4.0
product-shot 4.5
logo-reveal 5.0
little-character 6.5
looping-cafe 0.0
burger 4.8
reel-opener 0.9
L
