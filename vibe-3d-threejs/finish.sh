#!/usr/bin/env bash
# finish.sh SCENE [FRAMES_DIR] -> out/SCENE.mp4 (full quality), out/SCENE-web.mp4 (small, for the page), out/SCENE-poster.jpg
# Uses build/audio/SCENE.wav, which `python3 sound/SCENE.py` writes. POSTER=frame number for the still.
set -e; cd "$(dirname "$0")"; S=$1; D=${2:-build/$S}; mkdir -p out; FPS=${FPS:-24}
ENC="-c:v libx264 -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -movflags +faststart -shortest"
V="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
ffmpeg -v error -y -r $FPS -i "$D/%04d.jpg" -i build/audio/$S.wav -vf "$V" $ENC -preset slow -crf 17 -b:a 192k out/$S.mp4
ffmpeg -v error -y -r $FPS -i "$D/%04d.jpg" -i build/audio/$S.wav -vf "scale=720:-2:flags=lanczos,$V" $ENC -preset slow -crf 25 -maxrate 3500k -bufsize 7000k -b:a 128k out/$S-web.mp4
cp "$D/$(printf %04d ${POSTER:-60}).jpg" out/$S-poster.jpg
for f in out/$S.mp4 out/$S-web.mp4; do echo "$f $(ffprobe -v error -select_streams v -count_frames -show_entries stream=width,height,nb_read_frames:format=duration,size -of csv=p=0 $f | tr '\n' ' ')"; done
