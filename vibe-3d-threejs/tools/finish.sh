#!/bin/bash
# Puts the words and the sound on a rendered reel:  tools/finish.sh duck bust ...   -> OUT/NN-title.mp4 and .jpg
D="$(cd "$(dirname "$0")/.." && pwd)"; OUT="${OUT:-/mnt/project-files/vibe-3d-animator/instagram-reels}"; W="$D/build/final"; mkdir -p "$W" "$OUT/covers"
declare -A T=([duck]=01-giant-duck [bust]=02-sliced-statue [tvs]=03-tv-tower [camera]=04-one-product-four-places [ship]=05-flooded-ballroom [clocks]=06-3am-clocks [lamps]=07-thousand-lamps [boombox]=08-sound-on-boombox [chess]=09-same-move-chess [laptop]=10-it-grows)
declare -A C=([duck]=17.6 [bust]=5.6 [tvs]=2.7 [camera]=4.6 [ship]=6.2 [clocks]=8.6 [lamps]=5.6 [boombox]=4.0 [chess]=7.4 [laptop]=8.4)
for n in "$@"; do m="${MASTERS:-$OUT/masters}/$n.mp4"; f="$W/${T[$n]}.mp4"
ffmpeg -v error -y -i "$m" -framerate 24 -i "$D/build/text/$n/%04d.png" -i "$D/build/audio/$n.wav" -filter_complex "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]" -map "[v]" -map 2:a -r 24 -c:v libx264 -preset medium -crf 17 -maxrate 24M -bufsize 48M -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest "$f" || exit 1
ffmpeg -v error -y -ss "${C[$n]}" -i "$f" -frames:v 1 -q:v 2 "$W/${T[$n]}.jpg"; cp "$f" "$OUT/"; cp "$W/${T[$n]}.jpg" "$OUT/covers/"; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,r_frame_rate,duration -show_entries format=size -of csv=p=0 "$f" | tr '\n' ' '; echo "$n"; done
