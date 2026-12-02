#!/usr/bin/env bash
# Build one episode end to end:  ./make_episode.sh door04 [stills|check|frames|sound|mux|all]
set -euo pipefail
cd "$(dirname "$0")"
EP="${1:?usage: ./make_episode.sh doorNN [stage]}"
STAGE="${2:-all}"
export EPISODE_DIR="episodes/$EP"
B="$EPISODE_DIR/build"; mkdir -p "$B" "$EPISODE_DIR/out"
SLUG=$(python3 -c "import epi; print(epi.cfg.SLUG)")
run_stills() { python3 render.py stills; }
run_check()  { python3 checks.py; }
run_frames() { python3 render.py frames; }
run_sound()  { python3 soundkit.py; }
run_mux() {
  M=$(ffmpeg -i "$B/mix.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "
import sys,json; t=sys.stdin.read(); d=json.loads(t[t.rindex('{'):t.rindex('}')+1])
print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
  ffmpeg -v error -y -i "$B/picture.mp4" -i "$B/mix.wav" -filter_complex \
    "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11:$M:linear=true,alimiter=limit=0.79:level=disabled,aresample=48000[au]" \
    -map 0:v -map "[au]" -c:v libx264 -preset slow -crf "${CRF:-23}" -maxrate 10M -bufsize 20M -tune grain -pix_fmt yuv420p -c:a aac -b:a 256k \
    -movflags +faststart "$EPISODE_DIR/out/${EP}_${SLUG}.mp4"
  cp "$B/contact_sheet.jpg" "$EPISODE_DIR/out/${EP}_contact_sheet.jpg" 2>/dev/null || true
  echo "-> $EPISODE_DIR/out/${EP}_${SLUG}.mp4"
}
case "$STAGE" in
  stills) run_stills ;; check) run_check ;; frames) run_frames ;; sound) run_sound ;; mux) run_mux ;;
  all) run_stills; run_check || echo "checks flagged problems (advisory), rendering anyway"; run_frames; run_sound; run_mux ;;
esac
