import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
from timeline import *
RAW='../raw'; OUT='../segs2'; os.makedirs(OUT,exist_ok=True)
only=set(int(a) for a in sys.argv[1:])
def cmd(i,s):
    n=s['n']; out=f'{OUT}/seg_{i:02d}.mp4'
    if s['src']=='BLACK':
        return ['ffmpeg','-v','error','-y','-f','lavfi','-i',f'color=c=black:s=1920x1080:r=30','-frames:v',str(n),'-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p',out]
    bump='+'.join(f"if(gte(on,{k}),exp(-(on-{k})/3),0)" for k in s['kicks']) or '0'
    z=f"({s['z0']}+({s['z1']}-{s['z0']})*on/{n})*(1+{s['punch']}*exp(-on/3.5))*(1+0.04*({bump}))"
    sh=s['shake']*28
    x=f"clip({s['cx']}*iw-iw/zoom/2+{sh}*sin(on*2.7)*exp(-on/9),0,iw-iw/zoom)"
    y=f"clip({s['cy']}*ih-ih/zoom/2+{sh}*cos(on*3.3)*exp(-on/9),0,ih-ih/zoom)"
    g=GAM[s['src']]*1.18
    rgb="rgbashift=rh=-16:bh=16:rv=4:bv=-4:enable='lt(n,3)'," if s['rgb'] else ''
    need=n/FPS*s['speed']+0.6
    fc=(f"[0:v]setpts=(PTS-STARTPTS)/{s['speed']},fps=30,zoompan=z='{z}':x='{x}':y='{y}':d=1:s=1920x1080:fps=30,"
        f"trim=end_frame={n},setpts=PTS-STARTPTS,eq=gamma={g:.3f}:contrast=1.08:saturation=1.1,format=gbrp,lut3d=vice.cube[g];"
        f"[1:v]format=gbrp[s];[g][s]blend=all_mode=overlay:all_opacity=0.75:shortest=1,split[a][b];"
        f"[b]curves=all='0/0 0.6/0 1/1',gblur=sigma=30[bl];[a][bl]blend=all_mode=screen:all_opacity=0.5,"
        f"vignette=PI/5,{rgb}format=yuv420p")
    return ['ffmpeg','-v','error','-y','-ss',str(s['sin']),'-t',f'{need:.3f}','-i',f"{RAW}/{s['src']}.MP4",
            '-loop','1','-framerate','30','-i','skygrad.png','-filter_complex',fc,'-frames:v',str(n),
            '-c:v','libx264','-crf','12','-preset','fast','-r','30',out]
def run(i):
    s=S[i]; c=cmd(i,s); r=subprocess.run(c,capture_output=True,text=True)
    res=subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v','-show_entries','stream=nb_read_frames','-of','csv=p=0',f'{OUT}/seg_{i:02d}.mp4'],capture_output=True,text=True).stdout.strip()
    return f"seg {i:02d} {s['src']} want {s['n']} got {res} {r.stderr[-300:]}"
idx=[i for i in range(len(S)) if not only or i in only]
with ThreadPoolExecutor(3) as ex:
    for line in ex.map(run,idx): print(line,flush=True)
