#!/bin/bash
# Copy the code to a second place and render from there, so that later edits cannot change a render that is running. Frames that are finished stay.
# snap.sh   then:  cd ~/snap/village-under-the-lake && python3 film.py render NN
set -e; from="$(cd "$(dirname "$0")/.." && pwd)"; to="${1:-$HOME/snap}"; mkdir -p "$to"
tar cf - -C "$from" --exclude=last-bus-3d/node_modules --exclude=last-bus-3d/assets --exclude=last-bus-3d/baked --exclude=last-bus-3d/build --exclude=last-bus-3d/out --exclude=__pycache__ last-bus-3d village-under-the-lake | tar xf - -C "$to"
for d in node_modules assets baked; do ln -sfn "$from/last-bus-3d/$d" "$to/last-bus-3d/$d"; done
echo "ready in $to"
