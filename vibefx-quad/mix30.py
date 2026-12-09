import json, subprocess, sys
i = int(sys.argv[1]); vid = sys.argv[2]; out = sys.argv[3]
ev = json.load(open(vid + '.ev.json')); A = '/tmp/qd/au/'
inputs = [A + f'm30_{i+1}.mp3', A + f'h30_{i+1}.mp3', A + 'cta30.mp3']
trim = 'silenceremove=start_periods=1:start_threshold=-45dB,'
flt = ['[0:a]atrim=0:30,afade=t=in:d=0.15,afade=t=out:st=29.0:d=1.0,volume=0.45[mus]',
       f'[1:a]{trim}atempo=1.03,adelay=380|380[hk]',
       f'[2:a]{trim}atempo=1.06,adelay=27250|27250[cta]']
sfx = [('intro', 0.0, 0.55, 0), ('pop', 0.33, 0.6, 0), ('riser', 25.95, 0.45, 0), ('hit', 27.38, 0.7, 0),
       ('shimmer', 27.45, 0.35, 0), ('pop', 27.78, 0.55, 0)]
for t, p in ev:
    sfx.append(('soft', t - 0.05, 0.22, -0.5 if p % 2 == 0 else 0.5))
labels = []
for k, (name, t, vol, pan) in enumerate(sfx):
    inputs.append(A + f'sfx_{name}.mp3'); idx = len(inputs) - 1
    l = 1 - max(0, pan); r = 1 + min(0, pan); ms = int(max(0, t) * 1000)
    flt.append(f'[{idx}:a]aformat=channel_layouts=stereo,pan=stereo|c0={l:.2f}*c0|c1={r:.2f}*c1,adelay={ms}|{ms},volume={vol}[s{k}]')
    labels.append(f'[s{k}]')
flt.append('[hk][cta]amix=inputs=2:normalize=0,asplit=2[vo][sc]')
flt.append('[mus][sc]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=300[musd]')
flt.append(f'[musd][vo]{"".join(labels)}amix=inputs={2+len(labels)}:normalize=0,atrim=0:30,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000[aout]')
cmd = ['ffmpeg', '-v', 'error', '-y']
for f in inputs: cmd += ['-i', f]
cmd += ['-i', vid, '-filter_complex', ';'.join(flt), '-map', f'{len(inputs)}:v', '-map', '[aout]',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', '30', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
