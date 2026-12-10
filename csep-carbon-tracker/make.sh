#!/usr/bin/env bash
# CSEP Carbon Tracker explainer: timeline -> frames -> (audio) -> MP4
#   ./make.sh            render picture and encode (adds audio if build/sound.wav can be made)
#   ./make.sh audio      fetch ElevenLabs VO + music + SFX, retime picture to the real voice, full rebuild
#   ./make.sh stills     contact sheet only
#   ./make.sh encode     re-encode from existing frames
set -euo pipefail
cd "$(dirname "$0")"
if [[ "${1:-}" == "audio" ]]; then python3 voice.py; fi
python3 prep_data.py >/dev/null
python3 timeline.py
if [[ "${1:-}" == "stills" ]]; then
  rm -rf build/stills; node render.js --stills 15
  ffmpeg -loglevel error -y -pattern_type glob -i 'build/stills/t_*.png' -vf "scale=640:-1,tile=3x5:padding=6:color=white" -frames:v 1 build/contact.png
  echo "-> build/contact.png"; exit 0
fi
if [[ "${1:-}" != "encode" ]]; then rm -rf build/frames; node render.js --workers 4; fi
AUDIO=()
if ls build/vo.mp3 build/music.mp3 build/sfx/*.mp3 >/dev/null 2>&1 || [[ -f build/vo.mp3 ]]; then python3 mix.py && AUDIO=(-i build/sound.wav -map 1:a -c:a aac -b:a 256k); fi
mkdir -p out
ffmpeg -loglevel error -y -framerate 30 -i build/frames/f%04d.jpg "${AUDIO[@]:0:2}" \
  -vf "noise=alls=3:allf=t,vignette=angle=PI/6,format=yuv420p" -map 0:v \
  "${AUDIO[@]:2}" -c:v libx264 -profile:v high -preset slow -crf 17 -r 30 -movflags +faststart -t 60 out/csep_carbon_tracker_explainer.mp4
echo "-> out/csep_carbon_tracker_explainer.mp4"
