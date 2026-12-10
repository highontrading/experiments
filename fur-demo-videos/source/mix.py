import json, subprocess, sys
tl=json.load(open('build/timeline.json'))
CFG={'v1':('audio/score_main.mp3',-12.0,[(0.9,-14),(13.4,-16),(76.8,-15)]),
     'v2':('audio/score_gurukul.mp3',-13.5,[(13.4,-15),(50.6,-15)]),
     'v3':('audio/score_reel.mp3',-9.5,[(20.8,-14)])}
v=sys.argv[1]; music,mg,bowls=CFG[v]; cues=tl[v]['cues']; end=tl[v]['end']
inp=['-i',music]; fc=[]
for i,c in enumerate(cues): inp+=['-i',f'audio/vo/{v}_{i:02d}.mp3']
for b in bowls: inp+=['-i','audio/bowl.wav']
n=len(cues)
for i,c in enumerate(cues):
    d=int(c['s']*1000); fc.append(f'[{i+1}:a]aresample=44100,aformat=channel_layouts=stereo,volume=4dB,adelay={d}|{d}[vo{i}]')
fc.append(''.join(f'[vo{i}]' for i in range(n))+f'amix=inputs={n}:normalize=0:dropout_transition=0,apad=whole_dur={end}[vo]')
fc.append('[vo]asplit=2[vomix][vosc]')
fc.append(f'[0:a]aresample=44100,aformat=channel_layouts=stereo,volume={mg}dB,afade=t=in:st=0:d=1.5,afade=t=out:st={end-3.5}:d=3.5,apad=whole_dur={end},atrim=0:{end}[mus]')
fc.append('[mus][vosc]sidechaincompress=threshold=0.03:ratio=3:attack=80:release=900:makeup=1[musd]')
for j,(bt,bg) in enumerate(bowls):
    d=int(bt*1000); fc.append(f'[{n+1+j}:a]volume={bg}dB,adelay={d}|{d}[b{j}]')
fc.append('[musd][vomix]'+''.join(f'[b{j}]' for j in range(len(bowls)))+f'amix=inputs={2+len(bowls)}:normalize=0:dropout_transition=0,atrim=0:{end},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[out]')
cmd=['ffmpeg','-y','-loglevel','error']+inp+['-filter_complex',';'.join(fc),'-map','[out]','-c:a','pcm_s16le',f'out/{v}_mix.wav']
subprocess.run(cmd,check=True); print('mixed',v)
