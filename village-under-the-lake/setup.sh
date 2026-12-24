#!/bin/bash
# A new machine: get the big files that are not in git (scans, baked people and places, three.js) from the project's shared folder. About 2 minutes instead of 25.
set -e; kit="${1:-/mnt/project-files/village-under-the-lake/kit}"; cd "$(dirname "$0")/../last-bus-3d"
for f in node_modules assets baked; do [ -e "$f/.ready" ] && continue; echo "unpacking $f"; cat "$kit/$f".tar.* | tar xf -; touch "$f/.ready"; done
[ -f "$kit/photo.jpg" ] && cp "$kit/photo.jpg" baked/photo.jpg      # the newer photograph, with both anklets
python3 -c "import numpy, scipy, PIL" 2>/dev/null || pip install -q numpy scipy pillow
command -v ffmpeg >/dev/null || { apt-get update -qq; apt-get install -y -qq ffmpeg; }
command -v xvfb-run >/dev/null || { apt-get update -qq; apt-get install -y -qq xvfb; }
echo ready
