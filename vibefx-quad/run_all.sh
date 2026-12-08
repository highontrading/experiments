#!/bin/bash
cd /tmp/qd
doit(){ n=$(printf %02d $(($1+1))); python3 -I quad.py $1 out/v$n.mp4 && python3 -I mix.py $1 out/v$n.mp4 out/quad$n.mp4 && echo "ok $n"; }
export -f doit
seq 0 9 | xargs -P 3 -I{} bash -c 'doit {}'
