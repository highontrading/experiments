import subprocess, sys, concurrent.futures as cf
from timeline import *
BASE=("scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,"
      "unsharp=5:5:0.45:5:5:0,"
      "eq=contrast=1.05:saturation=0.9,"
      "colorbalance=rs=-0.03:gs=0.0:bs=0.035:rh=0.035:gh=0.01:bh=-0.03,"
      "curves=all='0/0.025 0.25/0.23 0.5/0.5 0.8/0.82 1/0.965'")
def job(k):
    clip,inp,dur,spd,z0,z1,dis,extra=SHOTS[k]
    total=dur+dis
    n=int(round(total*FPS))
    src=total*spd+0.5
    vf=f"setpts=(PTS-STARTPTS)/{spd},fps={FPS},{BASE}{extra}"
    cmd=["ffmpeg","-v","error","-y","-ss",str(inp),"-t",str(src),"-i",f"clips/{clip}.mp4","-vf",vf,"-frames:v",str(n),"-an","-c:v","libx264","-crf","12","-preset","fast","-pix_fmt","yuv420p",f"segs/s{k:02d}.mp4"]
    subprocess.run(cmd,check=True)
    got=subprocess.run(["ffprobe","-v","error","-count_frames","-select_streams","v:0","-show_entries","stream=nb_read_frames","-of","csv=p=0",f"segs/s{k:02d}.mp4"],capture_output=True,text=True).stdout.strip()
    return k,clip,n,got
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(job, range(len(SHOTS))): print(*r)
print("total", starts()[1])
