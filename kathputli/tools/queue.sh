#!/usr/bin/env bash
# render queued episodes one after another: tools/queue.sh   (reads tools/queue.txt, one showNN per line)
cd "$(dirname "$0")/.."
while true; do
  EP=$(head -1 tools/queue.txt 2>/dev/null)
  [ -z "$EP" ] && { sleep 20; continue; }
  sed -i '1d' tools/queue.txt
  echo "=== $EP $(date)" >> tools/queue.log
  export EPISODE_DIR="episodes/$EP"
  python3 render.py stills >> tools/queue.log 2>&1
  ( ./make_episode.sh "$EP" frames && ./make_episode.sh "$EP" sound && ./make_episode.sh "$EP" mux ) >> tools/queue.log 2>&1
  cp episodes/$EP/out/*.mp4 episodes/$EP/out/*contact_sheet.jpg /mnt/project-files/kathputli/episodes/ 2>>tools/queue.log
  echo "=== DONE $EP $(date)" >> tools/queue.log
done
