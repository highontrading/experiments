#!/bin/bash
cd /tmp/qd
doit(){ n=$(printf %02d $(($1+1))); python3 -I quad30.py $1 out30/v$n.mp4 && echo "video $n"; }
export -f doit
seq 0 3 | xargs -P 4 -I{} bash -c 'doit {}'
