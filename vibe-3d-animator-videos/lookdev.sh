#!/usr/bin/env bash
# build a scene and render preview stills: lookdev.sh SCENE FRAMES [PCT] [SAMPLES] -> build/look/SCENE.jpg
set -e; cd "$(dirname "$0")"; B=/opt/blender/blender-4.2.3-linux-x64/blender; mkdir -p build/look
[ "$5" = nobuild ] || $B -b -P scenes/$1.py -- build/$1.blend 2>&1 | grep -E "Error|Traceback|File .*scenes|line [0-9]+|SAVED" || true
rm -f build/look/$1_f*.png
$B -b build/$1.blend -P lib/render.py -- stills $2 build/look/$1 --pct ${3:-33} --samples ${4:-12} 2>&1 | grep -E "^STILL|Error"
python3 - "$1" <<'P'
import sys, glob
from PIL import Image
fs = sorted(glob.glob(f'build/look/{sys.argv[1]}_f*.png')); ims = [Image.open(f).convert('RGB') for f in fs]
h = 760; ims = [i.resize((i.width * h // i.height, h)) for i in ims]
s = Image.new('RGB', (sum(i.width + 6 for i in ims), h)); x = 0
for i in ims: s.paste(i, (x, 0)); x += i.width + 6
s.save(f'build/look/{sys.argv[1]}.jpg', quality=88)
P
