#!/usr/bin/env bash
# Render several reels one after another:  ./queue.sh 01-mute:5.9 02-one-dot:7.7 ...   (<reel>:<cover time s>)
cd "$(dirname "$0")"
for item in "$@"; do ./make.sh "${item%%:*}" "${item##*:}" 2>&1 | tail -1; done
