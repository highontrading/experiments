#!/bin/bash
# Retime a 24 fps clip to 0.75x at a true 30 fps with motion-compensated in-between frames, so nothing judders
# and two forward passes of a 10 s clip fill a 25 s edit.   usage: tools/smooth.sh name [name...]   (4 at a time)
cd "$(dirname "$0")/../footage" && mkdir -p smooth
printf '%s\n' "$@" | xargs -P4 -I{} sh -c 'ffmpeg -v error -y -i {}.mp4 -an -vf "scale=720:1280:flags=lanczos,setpts=PTS*4/3,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none" -c:v libx264 -preset fast -crf 10 -pix_fmt yuv420p smooth/{}.part.mp4 </dev/null && mv smooth/{}.part.mp4 smooth/{}.mp4 && echo "{} done"'
