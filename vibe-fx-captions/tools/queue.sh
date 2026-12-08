# run produce.sh for each background in order, one at a time
cd "$(dirname "$0")/.."
for bg in "$@"; do
  while pgrep -f "tools/produce.sh" > /dev/null; do sleep 15; done
  bash tools/produce.sh $bg 4 > build/produce_$bg.log 2>&1
done
