#!/usr/bin/env bash
# Build everything:  ./make.sh            film + carousel
#                    ./make.sh film       the 60 s film      -> out/film/six_dots_ambubai_60s.mp4
#                    ./make.sh carousel   the 5 slides       -> out/carousel/slide_0N.mp4
#                    ./make.sh newyear    New Year 2027 carousel -> out/newyear/slide_0N.mp4
#                    ./make.sh stills     film contact sheet  -> build/film/contact_sheet.jpg
#                    ./make.sh encode     re-encode the film from existing frames
# Needs: node + playwright (Chromium), python3 + numpy scipy pillow, ffmpeg, imagemagick (montage).
# The voiceover and SFX are already recorded in build/; re-record with tools_vo.py / tools_sfx.py.
set -euo pipefail
cd "$(dirname "$0")"
WHAT="${1:-all}"

[[ -f build/img/whole_school.jpg ]] || python3 prep_images.py
[[ -f build/clips/index.js ]] || python3 prep_clips.py
[[ -f build/vo/l13_c.wav ]] || { python3 tools_vo.py && python3 tools_vo_tighten.py; }
[[ -f build/music/score.wav ]] || ffmpeg -loglevel error -y -i build/music/score.mp3 -ar 48000 -ac 2 build/music/score.wav
python3 film/timeline.py

if [[ "$WHAT" == "stills" ]]; then
  rm -rf build/film/stills
  node render.js --page film/stage.html --out build/film/stills \
    --times 1.6,4.4,8.6,10.1,12.2,14.8,17.2,18.5,22.2,24.4,26.4,29.9,32.6,35.3,38.6,40.95,42.6,45.0,50.2,53.2,56.2,59.6
  montage build/film/stills/t*.png -geometry 270x480+4+4 -tile 8x build/film/contact_sheet.jpg
  echo "-> build/film/contact_sheet.jpg"; exit 0
fi

film() {
  if [[ "$WHAT" != "encode" ]]; then
    rm -rf build/film/frames
    node render.js --page film/stage.html --out build/film/frames --jobs 4
  fi
  python3 film/sound.py
  # two-pass loudness normalization to -14 LUFS / -1.5 dBTP (social platforms)
  m=$(ffmpeg -hide_banner -i build/film/mix.wav -af loudnorm=I=-14:TP=-2.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g() { echo "$m" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
  ffmpeg -loglevel error -y -i build/film/mix.wav -af "loudnorm=I=-14:TP=-2.0:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.71:attack=2:release=60:level=disabled" -ar 48000 build/film/master.wav
  mkdir -p out/film
  ffmpeg -loglevel error -y -framerate 30 -i build/film/frames/f%04d.png -i build/film/master.wav \
    -c:v libx264 -profile:v high -preset slow -crf 21 -pix_fmt yuv420p -r 30 -g 60 \
    -c:a aac -b:a 256k -movflags +faststart -shortest out/film/six_dots_ambubai_60s.mp4
  ffmpeg -loglevel error -y -ss 59.5 -i out/film/six_dots_ambubai_60s.mp4 -frames:v 1 -q:v 2 out/film/end_card.jpg
  ffmpeg -loglevel error -y -ss 1.7 -i out/film/six_dots_ambubai_60s.mp4 -frames:v 1 -q:v 2 out/film/cover.jpg
  echo "-> out/film/six_dots_ambubai_60s.mp4"
}

carousel() {
  mkdir -p out/carousel
  for s in 1 2 3 4 5; do
    rm -rf "build/carousel/s0$s"
    node render.js --page "carousel/stage.html?s=$s" --out "build/carousel/s0$s" --jobs 4
    ffmpeg -loglevel error -y -framerate 30 -i "build/carousel/s0$s/f%04d.png" \
      -c:v libx264 -profile:v high -preset slow -crf 21 -pix_fmt yuv420p -r 30 -movflags +faststart \
      "out/carousel/slide_0$s.mp4"
    last=$(ls "build/carousel/s0$s" | tail -1)
    ffmpeg -loglevel error -y -i "build/carousel/s0$s/$last" -q:v 2 "out/carousel/still_0$s.jpg"
  done
  list=$(mktemp)
  for s in 1 2 3 4 5; do echo "file '$PWD/out/carousel/slide_0$s.mp4'" >> "$list"; done
  ffmpeg -loglevel error -y -f concat -safe 0 -i "$list" -vf scale=720:-2 -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart out/carousel/preview_all_slides.mp4
  rm -f "$list"
  echo "-> out/carousel/"
}

newyear() {   # the New Year 2027 carousel with its score -> out/newyear/
  mkdir -p out/newyear build/newyear/audio
  [[ -f build/newyear/audio/score.wav ]] || ffmpeg -loglevel error -y -i build/newyear/audio/score.mp3 -ar 48000 -ac 2 build/newyear/audio/score.wav
  python3 newyear/sound.py
  # one master across all five slides (-14 LUFS), then one segment per slide so the music carries on across the swipe
  m=$(ffmpeg -hide_banner -i build/newyear/audio/mix.wav -af loudnorm=I=-14:TP=-2.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g() { echo "$m" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
  ffmpeg -loglevel error -y -i build/newyear/audio/mix.wav -af "loudnorm=I=-14:TP=-2.0:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.71:attack=2:release=60:level=disabled" -ar 48000 build/newyear/audio/master.wav
  for s in 1 2 3 4 5; do
    if [[ "${2:-}" != "audio" ]]; then
      rm -rf "build/newyear/s0$s"
      node render.js --page "newyear/stage.html?s=$s" --out "build/newyear/s0$s" --jobs 4
    fi
    ffmpeg -loglevel error -y -framerate 30 -i "build/newyear/s0$s/f%04d.png" \
      -c:v libx264 -profile:v high -preset slow -crf 21 -pix_fmt yuv420p -r 30 "build/newyear/v0$s.mp4"
    fi_=0.06; [[ $s == 1 ]] && fi_=0.01
    fo=0.35; [[ $s == 5 ]] && fo=0.05
    ffmpeg -loglevel error -y -ss "$(python3 -c "print(($s-1)*6.5)")" -t 6.5 -i build/newyear/audio/master.wav \
      -af "afade=t=in:d=$fi_,afade=t=out:st=$(python3 -c "print(6.5-$fo)"):d=$fo" "build/newyear/audio/seg0$s.wav"
    ffmpeg -loglevel error -y -i "build/newyear/v0$s.mp4" -i "build/newyear/audio/seg0$s.wav" -map 0:v -map 1:a \
      -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "out/newyear/slide_0$s.mp4"
    ffmpeg -loglevel error -y -i "build/newyear/s0$s/f0190.png" -q:v 2 "out/newyear/still_0$s.jpg"
  done
  list=$(mktemp)
  for s in 1 2 3 4 5; do echo "file '$PWD/build/newyear/v0$s.mp4'" >> "$list"; done
  ffmpeg -loglevel error -y -f concat -safe 0 -i "$list" -i build/newyear/audio/master.wav -map 0:v -map 1:a -vf scale=720:-2 \
    -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart out/newyear/preview_all_slides.mp4
  rm -f "$list"; echo "-> out/newyear/"
}

case "$WHAT" in
  newyear) newyear "$@" ;;
  film|encode) film ;;
  carousel) carousel ;;
  all) film; carousel ;;
esac
