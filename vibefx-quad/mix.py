#!/usr/bin/env python3
import json, subprocess, sys
i = int(sys.argv[1]); vid = sys.argv[2]; out = sys.argv[3]
ev = json.load(open(vid + '.ev.json'))
A = '/tmp/qd/au/'
inputs = [A + f'music{i % 5 + 1}.mp3', A + f'hook{i + 1:02d}.mp3', A + 'cta.mp3']
flt = []
flt.append('[0:a]atrim=0:15,afade=t=in:d=0.15,afade=t=out:st=14.2:d=0.8,volume=0.42[mus]')
trim = 'silenceremove=start_periods=1:start_threshold=-45dB,'
flt.append(f'[1:a]{trim}atempo=1.04,adelay=380|380,volume=1.0[hk]')
flt.append(f'[2:a]{trim}atempo=1.10,adelay=12850|12850,volume=1.0[cta]')
sfx = [('intro', 0.0, 0.55, 0), ('pop', 0.33, 0.6, 0), ('riser', 11.55, 0.45, 0), ('hit', 12.98, 0.7, 0),
       ('shimmer', 13.05, 0.35, 0), ('pop', 13.38, 0.55, 0)]
for t, p in ev:
    sfx.append(('swish' if p % 2 else 'whoosh', t - 0.12, 0.38, -0.45 if p % 2 == 0 else 0.45))
labels = []
for k, (name, t, vol, pan) in enumerate(sfx):
    inputs.append(A + f'sfx_{name}.mp3'); idx = len(inputs) - 1
    l = 1 - max(0, pan); r = 1 + min(0, pan)
    flt.append(f'[{idx}:a]aformat=channel_layouts=stereo,pan=stereo|c0={l:.2f}*c0|c1={r:.2f}*c1,'
               f'adelay={int(max(0,t)*1000)}|{int(max(0,t)*1000)},volume={vol}[s{k}]')
    labels.append(f'[s{k}]')
flt.append('[hk][cta]amix=inputs=2:normalize=0,asplit=2[vo][sc]')
flt.append('[mus][sc]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=300[musd]')
flt.append(f'[musd][vo]{"".join(labels)}amix=inputs={2 + len(labels)}:normalize=0,atrim=0:15,'
           'loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000[aout]')
cmd = ['ffmpeg', '-v', 'error', '-y']
for f in inputs: cmd += ['-i', f]
cmd += ['-i', vid, '-filter_complex', ';'.join(flt), '-map', f'{len(inputs)}:v', '-map', '[aout]',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', '15', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
