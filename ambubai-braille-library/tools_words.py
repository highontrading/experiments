"""Word timestamps of the tightened VO lines -> script/vo_words.json (committed, so builds need no whisper)."""
from faster_whisper import WhisperModel
from scipy.io import wavfile
from scipy.signal import resample_poly
import glob, json, numpy as np
m = WhisperModel("small.en", device="cpu", compute_type="int8")
out = {}
for f in sorted(glob.glob("build/vo/l??_c.wav")):
    sr, x = wavfile.read(f); a = resample_poly(x.astype(np.float32) / 32768, 1, 3)
    segs, _ = m.transcribe(a, word_timestamps=True)
    out[f.split("/")[-1][:3]] = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
json.dump(out, open("script/vo_words.json", "w"), indent=0)
for k, v in out.items(): print(k, " ".join(f"{w}@{s}" for w, s, e in v))
