#!/bin/bash
# Produce the four reels of one background: voiceover -> timeline -> sound -> frames -> mux + clips.
#   bash tools/produce.sh <bg> [parallel=2]
set -e
cd "$(dirname "$0")/.."
bg=$1; par=${2:-2}
python3 tools/reel.py $bg
ids=$(python3 -c "import json;print(' '.join(r['id'] for r in json.load(open('scripts/$bg.json'))['reels']))")
for id in $ids; do python3 tools/sound.py $id > /dev/null; done
echo "$ids" | tr ' ' '\n' | xargs -P $par -I{} sh -c 'node render.js reel build/reels/{}.json > build/render_{}.log 2>&1 && echo rendered {}'
node tools/meta.js
python3 tools/finish.py $ids
