#!/usr/bin/env bash
# Cut the shots used from the school's New Year's Eve 2026 footage (videos.rar, 31 Dec 2026) into
# assets/clips/ny_*.mp4, graded like the other clips. Shots marked "spare" are not used by the slides.   ./tools_clips_ny.sh /path/to/videos/
set -euo pipefail
cd "$(dirname "$0")"
SRC="$1"
G="eq=contrast=1.08:saturation=1.0:gamma=0.95:brightness=-0.02,colorbalance=bs=0.03:bm=0.01"
cut() { # name file start duration
  ffmpeg -loglevel error -y -ss "$3" -t "$4" -i "$SRC/$2" -an -vf "$G,fps=30,scale=1920:1080" \
    -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p "assets/clips/$1.mp4"
  echo "$1: $2 from $3 s, $4 s"
}
cut ny_cake      C2146.MP4 0.2 4.6    # the cake: Happy New Year 2027
cut ny_cakecut   C2151.MP4 9.0 6.5    # many hands cut the cake together   (spare)
cut ny_dance     C2154.MP4 2.0 10.0   # the whole hall dancing, arms up
cut ny_armsup    C2100.MP4 1.0 10.0   # arms up, close
cut ny_smile1    C2159.MP4 1.0 8.0    # girls dancing, laughing (close)   (spare)
cut ny_smile2    C2162.MP4 2.0 10.0
cut ny_smile3    C2164.MP4 0.5 8.0
cut ny_smile4    C2167.MP4 1.0 8.0
cut ny_smile5    C2160.MP4 2.0 8.0   (spare)
cut ny_sing      C2130.MP4 2.0 10.0   # girls singing into microphones
cut ny_sing2     C2120.MP4 1.0 8.0   (spare)
cut ny_group     C2180.MP4 0.0 11.0   # the whole school under the Happy New Year banner
cut ny_banner    C2099.MP4 0.0 8.5    # the banner and balloons   (spare)
cut ny_harmonium C2110.MP4 2.0 10.0   # live harmonium   (spare)
