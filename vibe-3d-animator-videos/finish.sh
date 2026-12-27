#!/usr/bin/env bash
# finish.sh NAME FRAMES_DIR AUDIO WIDTHxHEIGHT N START STEP -> out/NAME.mp4 (web-ready). GRADE="filter" adds a colour tweak first
set -e; cd "$(dirname "$0")"; mkdir -p out build/tmp; N=$1; D=$2; A=$3; W=${4%x*}; H=${4#*x}; C=$5; S=$6; ST=$7
rm -f build/tmp/$N.txt; for ((i=0;i<C;i++)); do f=$(( S + i / ST * ST )); echo "file '$PWD/$D/$(printf f_%04d.png $f)'" >> build/tmp/$N.txt; echo "duration 0.0416666667" >> build/tmp/$N.txt; done
G="${GRADE:+$GRADE,}scale=$W:$H:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv444p,unsharp=5:5:0.45:5:5:0,eq=saturation=1.04,vignette=angle=PI/15,noise=alls=3:allf=t,format=yuv420p"
ffmpeg -v error -y -r 24 -f concat -safe 0 -i build/tmp/$N.txt -i $A -vf "$G" -map 0:v -map 1:a -frames:v $C -r 24 -c:v libx264 -preset slow -crf 19 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -t $(python3 -c "print($C/24)") out/$N.mp4
ffprobe -v error -select_streams v -count_frames -show_entries stream=width,height,nb_read_frames:format=duration,size -of csv=p=0 out/$N.mp4 | tr '\n' ' '; echo $N
