#!/usr/bin/env bash
# showcase.sh -> build/showcase/f_0001..f_0300.png: the four square shots in cutting order, cuts on the beat of showcase.wav
set -e; cd "$(dirname "$0")"; D=build/showcase; rm -rf $D; mkdir -p $D; n=0
shot() { # FOLDER FIRST COUNT STEP LAST
  for ((i=0;i<$3;i++)); do f=$(( $2 + i / $4 * $4 )); if [ $f -gt $5 ]; then f=$5; fi
    s=build/$1/$(printf f_%04d.png $f); [ -s $s ] || { echo "missing $s"; exit 1; }
    n=$((n+1)); ln -s "$PWD/$s" $D/$(printf f_%04d.png $n); done; }
shot opener_square 1 60 1 60
shot perfume_square 37 72 1 108
shot burger_square 21 84 1 104
shot robot_square 61 84 2 141
echo "$n frames"
