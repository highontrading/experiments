#!/usr/bin/env bash
# render_all.sh SCENE [tall|square] [START END]  -> build/SCENE_tall/f_####.png (810x1440) or build/SCENE_square (810x810)
# Stops itself after LIMIT seconds (default 540) and picks up where it left off when run again.
set -e; cd "$(dirname "$0")"
B=/opt/blender/blender-4.2.3-linux-x64/blender
[ -x $B ] || { mkdir -p /opt/blender; curl -sL https://download.blender.org/release/Blender4.2/blender-4.2.3-linux-x64.tar.xz | tar xJ -C /opt/blender; }
S=$1; K=${2:-tall}
declare -A END=([opener]=132 [logo]=132 [burger]=132 [perfume]=144 [cafe]=144 [robot]=168)
declare -A SQ=([opener]="1 62" [perfume]="37 108" [burger]="21 104" [robot]="61 141"); STEP=1; [ $S = robot ] && STEP=2
if [ $K = square ]; then R=(${SQ[$S]}); W=810; H=810; else R=(1 ${END[$S]}); W=810; H=1440; fi
A=${3:-${R[0]}}; Z=${4:-${R[1]}}; mkdir -p build
[ -f textures/tomato.png ] || python3 lib/decals.py
if [ ! -f build/$S.blend ] || [ scenes/$S.py -nt build/$S.blend ] || [ lib/kit.py -nt build/$S.blend ]; then $B -b -P scenes/$S.py -- build/$S.blend 2>&1 | grep -E "Error|SAVED"; fi
timeout ${LIMIT:-540} $B -b build/$S.blend -P lib/rt.py -- $A $Z $STEP build/${S}_$K $W $H 24 2>&1 | grep -E "Error|FRAME" | tail -2 || true
echo "$S $K $A-$Z: $(ls build/${S}_$K | grep -vc part) frames done, need $(( (Z - A) / STEP + 1 ))"
