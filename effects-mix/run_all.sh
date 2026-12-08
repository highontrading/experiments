while ! grep -q ALLDONE /home/user/work/prep.log; do sleep 10; done
for r in mx01 mx02 mx03 mx04 mx05; do python3 build.py $r --workers 3 || echo "FAIL $r"; done
echo RUNDONE
