#!/usr/bin/env bash
# Render reels one after another: ./render_queue.sh <dir>:<cover s> ...  (output out/sound_fx_<dir>.mp4)
cd "$(dirname "$0")"
for item in "$@"; do
  d="${item%%:*}"; c="${item##*:}"
  ./make.sh "$d" "sound_fx_${d#??-}" "$c" 2>&1 | tail -1
  rm -rf "$d/build/frames"
done
