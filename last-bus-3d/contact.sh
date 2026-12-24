#!/bin/bash
# Look at a part before rendering it: contact.sh 01 [shots, e.g. 3,6-8] [width] [samples]   gives build/look/01.jpg, two moments of every shot
cd "$(dirname "$0")"; part=$1; mkdir -p build/look; out=build/look/$part; rm -rf "$out"
frames=$(python3 - "$part" "${2:-}" <<'P'
import json, sys
shots = json.load(open(f"../village-under-the-lake/plan/{sys.argv[1]}.json"))["shots"]
want = set()
for a in filter(None, sys.argv[2].split(",")):
    lo, _, hi = a.partition("-"); want |= set(range(int(lo), int(hi or lo) + 1))
print(",".join(str(int(24 * (s["start"] + k * (s["end"] - s["start"])))) for i, s in enumerate(shots, 1) if not want or i in want for k in (.22, .85)))
P
)
# two browsers side by side use the four cores better than one
a=$(echo $frames | tr , '\n' | awk '{l[NR]=$0} END{for(i=1;i<=NR/2;i++) printf "%s%s",(i>1?",":""),l[i]}'); b=$(echo $frames | tr , '\n' | awk '{l[NR]=$0} END{for(i=int(NR/2)+1;i<=NR;i++) printf "%s%s",(i>int(NR/2)+1?",":""),l[i]}')
for f in "$a" "$b"; do [ -n "$f" ] && xvfb-run -a node render.mjs --page play.html --query "part=$part" --out "$out" --width "${3:-432}" --samples "${4:-6}" --frames "$f" 2>&1 | grep -v ^frame | cut -c1-600 & sleep 1; done; wait
python3 - "$out" <<'P'
import glob, sys
from PIL import Image, ImageDraw
files = sorted(glob.glob(sys.argv[1] + "/*.jpg")); ims = [Image.open(f).convert("RGB") for f in files]
if not ims: sys.exit("no frames")
h = 560; ims = [i.resize((i.width * h // i.height, h)) for i in ims]; w = ims[0].width; per = 9 if len(ims) > 10 else max(1, len(ims)); rows = -(-len(ims) // per)
sheet = Image.new("RGB", (w * per, h * rows))
for n, (i, f) in enumerate(zip(ims, files)):
    ImageDraw.Draw(i).text((6, 6), f[-8:-4], fill=(255, 255, 0)); sheet.paste(i, (n % per * w, n // per * h))
sheet.save(sys.argv[1] + ".jpg", quality=88); print(sys.argv[1] + ".jpg", sheet.size)
P
