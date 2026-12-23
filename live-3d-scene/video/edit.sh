#!/bin/sh
# edit.sh <frames dir> <sound.wav> <titles dir> <out.mp4> : joins the frames, titles and sound
ffmpeg -y -loglevel error -framerate 24 -i "$1/%05d.jpg" -loop 1 -framerate 24 -t 25 -i "$3/title.png" -loop 1 -framerate 24 -t 25 -i "$3/end.png" -i "$2" -filter_complex "
[1]fade=in:st=0.35:d=0.5:alpha=1,fade=out:st=2.95:d=0.5:alpha=1[a];[2]fade=in:st=21.9:d=0.6:alpha=1,fade=out:st=24.5:d=0.4:alpha=1[b];
[0]eq=saturation=1.05:contrast=1.03,vignette=PI/7[v];[v][a]overlay=enable='between(t,0,3.6)'[w];[w][b]overlay=enable='gte(t,21.8)',fade=in:0:4,fade=out:st=24.55:d=0.45,format=yuv420p[o];[3]loudnorm=I=-14:TP=-1.5:LRA=8,aresample=48000[s]" \
 -map "[o]" -map "[s]" -t 25 -c:v libx264 -preset slow -crf 17 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart "$4"
