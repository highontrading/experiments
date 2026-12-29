#!/usr/bin/env bash
# Contact sheet of one reel:  ./stills.sh <reel dir> <t,t,t...> [columns]
set -euo pipefail
cd "$(dirname "$0")/$1"
python3 timeline.py | tail -1
python3 ../white.py mix . >/dev/null
rm -rf build/stills && node ../render.js . --times "$2" >/dev/null
ffmpeg -loglevel error -y -pattern_type glob -i 'build/stills/t_*.png' -vf "crop=1080:1500:0:200,scale=360:-1,tile=${3:-6}x$(( ($(ls build/stills | wc -l) + ${3:-6} - 1) / ${3:-6} )):padding=6:color=gray" -frames:v 1 build/sheet.png
