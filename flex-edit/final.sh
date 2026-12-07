set -e
cd /tmp/claude-0/s/754982671986/scratchpad
ls segs/seg_*.mp4 | sort | sed "s|^|file '$PWD/|;s|$|'|" > segs/list.txt
ffmpeg -v error -y -f concat -safe 0 -i segs/list.txt -c copy base.mp4
ffmpeg -v error -y -i base.mp4 -i overlay.mov -ss 11.281 -t 39.375 -i song.mp3 \
 -filter_complex "[0:v][1:v]overlay=format=auto:shortest=1,noise=alls=4:allf=t,fade=t=out:st=38.85:d=0.5,format=yuv420p[v];[2:a]afade=t=in:d=0.06,afade=t=out:st=37.9:d=1.47[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 19 -maxrate 30M -bufsize 60M -profile:v high -r 30 -c:a aac -b:a 320k -movflags +faststart -t 39.375 \
 /home/user/experiments/flex-edit/flex_edit_sunset_session_16x9.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact /home/user/experiments/flex-edit/flex_edit_sunset_session_16x9.mp4
