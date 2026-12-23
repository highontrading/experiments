#!/bin/bash
# Mix the 10 second soundtrack from the Last Bus effect library: sound.sh out.wav
set -euo pipefail
cd "$(dirname "$0")"
out=${1:-build/mix.wav}
mkdir -p "$(dirname "$out")"
# Rain bed; engine far behind the fog, opening up as the bus nears; brakes as it stops;
# a baby once it is still; a riser cut dead with the picture.
ffmpeg -v error -y \
	-i sfx/ghat_monsoon.mp3 -i sfx/score_drone.mp3 -i sfx/bus_climb.mp3 -i sfx/bus_climb.mp3 \
	-i sfx/bus_idle.mp3 -i sfx/air_brake.mp3 -i sfx/baby_far.mp3 -i sfx/riser.mp3 -i sfx/boom.mp3 \
	-filter_complex "
	[0]atrim=1:11,asetpts=PTS-STARTPTS,afade=t=in:d=0.5,volume=0.42[rain];
	[1]atrim=0:10,lowpass=f=420,afade=t=in:d=2.5,volume=0.22[drone];
	[2]atrim=0:9,lowpass=f=260,volume='0.03+0.55*min(1,t/6)':eval=frame,afade=t=out:st=7.2:d=1.2[far];
	[3]atrim=0:9,dynaudnorm=f=250:g=9:p=0.7,highpass=f=180,volume='0.95*pow(min(1,max(0,t-1.5)/5.4),2.4)':eval=frame,afade=t=out:st=7.1:d=1.2[near];
	[4]atrim=0:3.2,afade=t=in:d=1.0,volume=1.1,adelay=7000:all=1[idle];
	[5]volume=0.7,adelay=6900:all=1[brake];
	[6]atrim=0:1.7,highpass=f=300,afade=t=in:d=0.3,volume=0.7,aecho=0.8:0.6:90|170:0.25|0.15,adelay=8250:all=1[baby];
	[7]atrim=0:4.05,volume=0.75,adelay=5870:all=1[rise];
	[8]lowpass=f=140,volume=0.30,adelay=3680:all=1[thud];
	[rain][drone][far][near][idle][brake][baby][rise][thud]amix=inputs=9:normalize=0:duration=longest,
	atrim=0:10,afade=t=out:st=9.90:d=0.05,alimiter=limit=0.89,aresample=48000[a]" \
	-map '[a]' -ac 2 "$out.pre.wav"
# Two-pass loudness: -14 LUFS, peaks under -1.5 dBTP.
m=$(ffmpeg -hide_banner -i "$out.pre.wav" -af loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$m" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
ffmpeg -v error -y -i "$out.pre.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=20:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true" -ar 48000 "$out"
rm "$out.pre.wav"
