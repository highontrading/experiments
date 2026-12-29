#!/usr/bin/env bash
# Plain, lit, rain and warmer versions of the film scenes, and the build stages (wires, camera from outside) for reels 2 to 7 -> build/v/NAME/00001.jpg
#   variants/render.sh FOLDER    a copy of vibe-3d-threejs (branch claude/project-thread-ebtdhv) after `npm install`, `patch -p0 < modes.patch` and `cp spin.js scenes/`
set -e; V=$(cd "$(dirname "$0")/.." && pwd)/build/v; cd "$1"
frames() { python3 -c "print(','.join(str(round($1 + i * $2, 3)) for i in range($3)))"; }      # first film frame, step, how many
draw() { local n=$1 s=$2 m=$3 w=$4 q=$5 f=$6; shift 6; for k in 0/2 1/2; do xvfb-run -a node render.mjs $s --mode $m --width $w --samples $q --frames $f --index --out $V/$n --shard $k "$@" > /dev/null & done; wait; echo "$n $(ls $V/$n | wc -l)"; }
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
# reels 4 to 7
draw du_wire duel wire 720 4 $(frames 37.5 .12 90)
draw du_over duel over 720 4 $(frames 37.5 1.3 72) --over '{"PATH":[1.55,5.4],"OVER":{"eye":[9.5,11,26],"eye2":[12.5,10,24],"target":[1.6,3.4,2],"fov":45}}'
draw du_plain duel flat 720 4 $(frames 37.5 .2065 75)
draw du_real duel real 720 7 $(frames 37.5 .2065 139)
for m in slow:real warm:warm close:close; do draw du_${m%:*} duel ${m#*:} 600 6 $(frames 58 .3 82); done
draw gd_clay guardian clay 720 4 $(frames 96 1 56)
draw gd_warm guardian warm 720 6 $(frames 150 1 66)
draw pg_sq penguins real 600 5 $(frames 168 .62 76) --height 600
draw pg_wide penguins real 800 5 $(frames 168 .62 76) --height 450
draw pg_flat penguins flat 720 3 $(frames 95 .47 75)
draw pg_real penguins real 720 5 $(frames 95 .47 116)
python3 "$V/../../variants/rain.py"
