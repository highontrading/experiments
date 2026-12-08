import subprocess,numpy as np,json,os,sys
from concurrent.futures import ProcessPoolExecutor
def sc(f):
    r=subprocess.run(['ffmpeg','-v','error','-i','clips/'+f,'-vf','scale=54:96','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,96,54,3).astype(np.float32)
    d=np.abs(np.diff(a,axis=0)).mean()
    dev=np.abs(a-a[0]).mean(axis=(1,2,3)).max()
    return f[:-4],len(a),float(d),float(dev)
with ProcessPoolExecutor(8) as ex:
    res=list(ex.map(sc,sorted(os.listdir('clips'))))
json.dump(res,open('scores.json','w'))
import statistics
print(statistics.quantiles([r[2] for r in res],n=4),statistics.quantiles([r[3] for r in res],n=4), min(r[1] for r in res), max(r[1] for r in res))
