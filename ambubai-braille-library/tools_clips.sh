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
    -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p "assets/clips/$1.mp4"
  echo "$1: $3 s from $2 s"
}
# name          start  dur    what it shows (time in the source video)
cut faces       1906.2 7.4    # 31:46 girls in dark glasses, close, facing camera
cut faces2      1914.2 5.4    # 31:54 another row of faces
cut whole_school 1921.0 8.0   # 32:01 the camera pulls back over the whole school
cut wide_group  1953.0 7.0    # 32:33 the whole school, wide, in front of the new building
cut little      1931.2 7.0    # 32:11 the youngest girls
cut seated      170.0  5.6    #  2:50 girls seated at the ceremony
cut crowd       176.2  6.0    #  2:56 the whole audience, wide
cut portraits   53.6   5.8    #  0:53 Helen Keller and Louis Braille, garlanded
cut building    41.0   9.0    #  0:41 the school building
cut library_sign 86.0  7.0    #  1:26 the garlanded LIBRARY door
cut ribbon      391.0  4.6    #  6:31 the ribbon is cut at the library door
cut shelves     408.3  5.5    #  6:48 shelves of Braille books
cut reading     440.0  7.6    #  7:20 a girl reads a Braille book (over the shoulder)
cut fingertips  532.0  7.0    #  8:52 a girl reading Braille with her fingertips
cut swings      583.2  8.4    #  9:43 girls on the swings
cut singing     736.0  7.6    # 12:16 girls singing at the ceremony
cut lamp        1287.6 4.2    # 21:28 the youngest girls light the lamp
cut medals      1504.0 8.4    # 25:04 girls receive medals
