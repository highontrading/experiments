#!/usr/bin/env bash
# Cut the five shots used from the school's "braille library opening program" video
# (YouTube 6fGFMNTlHRU, 19 Dec 2024) into assets/clips/*.mp4, graded to match the film.
#   ./tools_clips.sh /path/to/yt.mp4        (download it with yt-dlp)
set -euo pipefail
cd "$(dirname "$0")"
SRC="$1"
G="eq=contrast=1.10:saturation=0.95:gamma=0.92:brightness=-0.03,colorbalance=bs=0.04:bm=0.02:rh=-0.02"
cut() { # name start duration
  ffmpeg -loglevel error -y -ss "$2" -t "$3" -i "$SRC" -an -vf "$G,fps=30" \
    -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p "assets/clips/$1.mp4"
  echo "$1: $3 s from $2 s"
}
cut library_sign  86.0 7.0    # the garlanded LIBRARY door
cut shelves      408.3 5.5    # shelves of Braille books
cut fingertips   532.0 7.0    # a girl reading Braille with her fingertips
cut singing      736.0 7.6    # girls singing at the ceremony
cut whole_school 1921.0 8.0   # the camera pulls back over the whole school
