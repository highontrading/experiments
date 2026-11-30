import subprocess, numpy as np, sys
offs=[4.2,10.6,17.8,27.2,36.6,40.6,52.8,64.6,72.0,82.9]
inputs=[]; fc=[]
for i,o in enumerate(offs):
    inputs+=["-i",f"audio/vo/l{i:02d}.mp3"]
    fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(o*1000)}|{int(o*1000)}[v{i}]")
n=len(offs)
fc.append("".join(f"[v{i}]" for i in range(n))+f"amix=inputs={n}:normalize=0,highpass=f=75,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3500:t=q:w=1.2:g=1.5,acompressor=threshold=0.12:ratio=3:attack=10:release=200:makeup=1.6,aecho=0.9:0.6:35|70:0.12|0.06,apad=whole_dur=93.5,asplit=3[vo][key][vost]")
def add(path, start, vol, fin, fout, dur):
    k=len(inputs)//2; inputs.extend(["-i",path]); d=int(start*1000)
    fc.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{dur},afade=t=in:d={fin},afade=t=out:st={dur-fout}:d={fout},volume={vol},adelay={d}|{d}[x{k}]"); return f"[x{k}]"
m=len(inputs)//2; inputs+=["-i","audio/music.mp3"]
ride="0.62*(1-0.58*clip((t-61.5)/2,0,1)*clip((87-t)/1.2,0,1))*(1-0.4*clip((t-9.8)/0.8,0,1)*clip((14.8-t)/0.8,0,1))*(1-0.3*clip((t-26.5)/0.8,0,1)*clip((33.6-t)/0.8,0,1))*(1-0.66*clip(clip((t-3.85)/0.45,0,1)*clip((14.66-t)/0.7,0,1)+clip((t-17.45)/0.45,0,1)*clip((33.43-t)/0.7,0,1)+clip((t-36.25)/0.45,0,1)*clip((48.27-t)/0.7,0,1)+clip((t-52.45)/0.45,0,1)*clip((79.85-t)/0.7,0,1)+clip((t-82.55)/0.45,0,1)*clip((86.80-t)/0.7,0,1),0,1))"
fc.append(f"[{m}:a]aresample=48000,aformat=channel_layouts=stereo,volume='{ride}':eval=frame,afade=t=out:st=89.5:d=3.5[mus]")
fc.append("[mus][key]sidechaincompress=threshold=0.05:ratio=2:attack=80:release=500:makeup=1,asplit=2[mduck][must]")
sfx=[add("audio/wind.mp3",0.0,0.30,1.5,4,12), add("audio/river.mp3",12.5,0.24,1.0,3,10),
     add("audio/rapids.mp3",42.3,0.28,0.6,2.5,6.5), add("audio/whoosh.mp3",51.6,0.35,0.05,1.2,3), add("audio/whoosh.mp3",86.2,0.28,0.05,1.2,3)]
fc.append("[mduck][vo]"+"".join(sfx)+f"amix=inputs={2+len(sfx)}:normalize=0,atrim=0:93,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]")
cmd=["ffmpeg","-v","error","-y",*inputs,"-filter_complex",";".join(fc),"-map","[out]","-c:a","pcm_s16le","audio/mix.wav",
     "-map","[vost]","-t","93","audio/st_vo.wav","-map","[must]","-t","93","audio/st_mus.wav"]
r=subprocess.run(cmd,capture_output=True,text=True); print(r.returncode, r.stderr[-600:])
def load(p):
    raw=subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","8000","-f","s16le","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.int16).astype(float)/32768
v=load("audio/st_vo.wav"); mu=load("audio/st_mus.wav")
for o in offs:
    a=int((o+0.3)*8000); b=a+2*8000
    dv=20*np.log10(np.sqrt((v[a:b]**2).mean())+1e-9); dm=20*np.log10(np.sqrt((mu[a:b]**2).mean())+1e-9)
    print(f"{o:5.1f} diff {dv-dm:5.1f}")
