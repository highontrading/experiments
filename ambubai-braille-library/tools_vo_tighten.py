"""Shrink long pauses inside each trimmed VO line -> build/vo/<id>_c.wav, durations.json"""
import numpy as np, glob, json
from scipy.io import wavfile
MAXP = {"l06": 0.62, "l11": 0.55, "l07": 0.14, "l13": 0.6}   # per-line max internal pause (s)
DEF = 0.42
info = {}
for f in sorted(glob.glob("build/vo/l??_t.wav")):
    lid = f.split("/")[-1][:3]
    sr, x = wavfile.read(f); x = x.astype(np.float32) / 32768
    e = np.convolve(np.abs(x), np.ones(int(.02 * sr)) / int(.02 * sr), "same")
    quiet = e < 0.012
    out, i, n = [], 0, len(x)
    mp = int(MAXP.get(lid, DEF) * sr)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            run = j - i
            if run > mp and i > 0 and j < n:
                keep = x[i:j]
                h = mp // 2
                seg = np.concatenate([keep[:h], keep[-(mp - h):]])
                # tiny crossfade at the join
                out.append(seg)
            else:
                out.append(x[i:j])
            i = j
        else:
            j = i
            while j < n and not quiet[j]: j += 1
            out.append(x[i:j]); i = j
    y = np.concatenate(out)
    wavfile.write(f.replace("_t.wav", "_c.wav"), sr, (y * 32767).astype(np.int16))
    info[lid] = round(len(y) / sr, 3)
    print(lid, f"{len(x)/sr:.2f} -> {len(y)/sr:.2f}")
print("total", round(sum(info.values()), 2))
json.dump(info, open("build/vo/durations.json", "w"), indent=1)
