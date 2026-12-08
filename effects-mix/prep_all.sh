set -x
cd /home/user/src/red/effects-lab && python3 engine/prep.py && python3 -c "
import sys; sys.path.insert(0,'/home/user/src/red/effects-pack/red/engine')
import prep, glob, os
prep.B='/home/user/src/red/effects-lab/build'
prep.cuts(sorted(glob.glob(prep.B+'/src/*.jpg')))"
cd /home/user/src/red/effects-pack/red && python3 engine/prep.py
cd /home/user/src/pink/effects-pack/pink && python3 engine/prep.py
cd /home/user/src/purple/effects-pack/purple && python3 engine/prep.py
echo ALLDONE
