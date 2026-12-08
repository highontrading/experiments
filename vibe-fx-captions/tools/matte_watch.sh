# finalize each background as soon as its u2net mattes (and, for living-room, keyframes) are complete
cd "$(dirname "$0")/.."
left="blush-pink violet chair-studio living-room"
while [ -n "$left" ]; do
  next=""
  for bg in $left; do
    m=$(ls footage/$bg/m 2>/dev/null | wc -l)
    ok=0; [ "$m" -ge 358 ] && ok=1
    if [ "$bg" = living-room ]; then k=$(ls footage/$bg/k 2>/dev/null | wc -l); [ "$k" -ge 91 ] || ok=0; fi
    if [ $ok = 1 ]; then python3 tools/finalize_mattes.py $bg; else next="$next $bg"; fi
  done
  left=$(echo $next); [ -n "$left" ] && sleep 30
done
echo all mattes final
