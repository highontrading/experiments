#!/usr/bin/env bash
# Plain, lit, rain and warmer versions of the film scenes, for the wipes in reels 2 and 3 -> build/v/NAME/00001.jpg
#   variants/render.sh FOLDER    a copy of vibe-3d-threejs (branch claude/project-thread-ebtdhv) after `npm install`, `patch -p0 < modes.patch` and `cp spin.js scenes/`
set -e; V=$(cd "$(dirname "$0")/.." && pwd)/build/v; cd "$1"
frames() { python3 -c "print(','.join(str(round($1 + i * $2, 3)) for i in range($3)))"; }      # first film frame, step, how many
draw() { for k in 0/2 1/2; do xvfb-run -a node render.mjs $2 --mode $3 --width $4 --samples $5 --frames $6 --index --out $V/$1 --shard $k > /dev/null & done; wait; echo "$1 $(ls $V/$1 | wc -l)"; }
draw gd_flat guardian clay 720 4 $(frames 96 1 40)
draw du_flat duel flat 720 4 $(frames 44 1 40)
draw gl_flat glider flat 720 4 $(frames 70 1 40)
draw rk_flat rickshaw flat 720 4 $(frames 0 .62 296)
draw rk_real rickshaw real 720 8 $(frames 0 .62 296)
draw ly_flat rickshaw flat 600 4 $(frames 82 .27 170)
draw ly_dry rickshaw dry 600 7 $(frames 82 .27 170)
draw ly_rain rickshaw rain 600 6 $(frames 82 .27 170)
draw gl_real glider real 720 7 $(frames 112 .4 130)
draw gl_warm glider warm 720 7 $(frames 112 .4 130)
draw spin spin real 600 3 $(frames 0 1 116)
python3 "$V/../../variants/rain.py"
