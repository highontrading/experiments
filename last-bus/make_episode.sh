#!/usr/bin/env bash
# Build one episode end to end:  ./make_episode.sh ep04 [stills|frames|sound|mux|all]
#   stills -> episodes/epNN/build/contact_sheet.jpg     frames -> build/picture.mp4 (3 workers)
#   sound  -> build/mix.wav                              mux    -> episodes/epNN/out/epNN_<slug>.mp4 (-14 LUFS, TP -1.5)
set -euo pipefail
cd "$(dirname "$0")"
EP="${1:?usage: ./make_episode.sh epNN [stage]}"
STAGE="${2:-all}"
export EPISODE_DIR="episodes/$EP"
B="$EPISODE_DIR/build"; mkdir -p "$B" "$EPISODE_DIR/out"
SLUG=$(python3 -c "import epi; print(epi.cfg.SLUG)")
run_stills() { python3 render.py stills; }
run_frames() { python3 render.py frames -j "${JOBS:-3}"; }
run_sound()  { python3 soundkit.py; }
run_mux() {
  M=$(ffmpeg -i "$B/mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "
import sys,json; t=sys.stdin.read(); d=json.loads(t[t.rindex('{'):t.rindex('}')+1])
print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
  OUT="$EPISODE_DIR/out/${EP}_${SLUG}.mp4"
  ffmpeg -v error -y -i "$B/picture.mp4" -i "$B/mix.wav" -filter_complex \
    "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11:$M:linear=true,alimiter=limit=0.79:level=disabled,aresample=48000[au]" \
    -map 0:v -map "[au]" -c:v libx264 -preset slow -crf "${CRF:-20}" -maxrate 7M -bufsize 14M -tune grain -pix_fmt yuv420p \
    -c:a aac -b:a 256k -shortest -movflags +faststart "$OUT"
  SZ=$(stat -c %s "$OUT")
  if [ "$SZ" -gt 100000000 ]; then
    echo "over 100 MB, re-encoding at CRF 23"
    ffmpeg -v error -y -i "$OUT" -c:v libx264 -preset slow -crf 23 -maxrate 6M -bufsize 12M -tune grain -pix_fmt yuv420p -c:a copy -movflags +faststart "$OUT.tmp.mp4"
    mv "$OUT.tmp.mp4" "$OUT"
  fi
  cp "$B/contact_sheet.jpg" "$EPISODE_DIR/out/${EP}_contact_sheet.jpg" 2>/dev/null || true
  ffmpeg -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
  echo "-> $OUT ($(du -h "$OUT" | cut -f1))"
}
case "$STAGE" in
  stills) run_stills ;; frames) run_frames ;; sound) run_sound ;; mux) run_mux ;;
  all) run_stills; run_frames; run_sound; run_mux ;;
esac
