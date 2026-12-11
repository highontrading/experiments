set -e
cd /tmp/claude-0/s/114581200851/scratchpad
S=sfx
VO=(7.6 13.2 20.0 23.4 29.2 36.4 40.2 44.4 47.6)
IN=""; F=""; i=0
for k in 0 1 2 3 4 5 6 7 8; do IN="$IN -i kq4/p$k.wav"; d=$(python3 -c "print(int(${VO[$k]}*1000))"); F="$F[$i:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=$d|$d[v$k];"; i=$((i+1)); done
F="$F[v0][v1][v2][v3][v4][v5][v6][v7][v8]amix=inputs=9:normalize=0,volume=1.5,asplit=2[vo][vosc0];[vosc0]apad=whole_dur=84[vosc];"
# score
IN="$IN -i kq/audio/score.mp3"; F="$F[$i:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=start=4,asetpts=PTS-STARTPTS,volume=0.5,apad=pad_dur=4,afade=t=in:d=1.5,afade=t=out:st=76.5:d=5.5[sc1];"; i=$((i+1))
IN="$IN -i kq/audio/score.mp3"; F="$F[$i:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=start=22:end=46,asetpts=PTS-STARTPTS,volume=0.42,afade=t=in:d=5,afade=t=out:st=17:d=7,adelay=61000|61000[sc2];"; i=$((i+1))
F="$F[sc1][sc2]amix=inputs=2:normalize=0[sc0];"
F="$F[sc0][vosc]sidechaincompress=threshold=0.015:ratio=6:attack=80:release=1100:makeup=1[sc];"
# sfx: file time vol
n=0; LBL=""
while read f t v; do IN="$IN -i $S/$f.mp3"; d=$(python3 -c "print(int($t*1000))"); F="$F[$i:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=$v,adelay=$d|$d[s$n];"; LBL="$LBL[s$n]"; i=$((i+1)); n=$((n+1)); done <<'L'
bowl_a 0.3 0.42
tingsha_a 6.4 0.16
tingsha_b 22.9 0.12
bell_a 34.1 0.30
swell_a 49.3 0.45
chimes_a 52.9 0.16
bowl_a 58.7 0.36
bell_a 76.4 0.26
L
F="$F${LBL}amix=inputs=$n:normalize=0[sfx];"
F="$F[vo][sc][sfx]amix=inputs=3:normalize=0,atrim=0:82,afade=t=out:st=80.4:d=1.6,loudnorm=I=-16:TP=-1.5:LRA=11[out]"
ffmpeg -y -loglevel error $IN -filter_complex "$F" -map "[out]" -ar 48000 -ac 2 kq4/mix.wav
ffmpeg -hide_banner -i kq4/mix.wav -af ebur128 -f null - 2>&1 | grep -A3 "Integrated loud" | head -4
ffprobe -v error -show_entries format=duration -of csv=p=0 kq4/mix.wav
