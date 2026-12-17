"""The film's single source of truth: when each VO line starts (s).
Writes build/timeline.json (sound.py) and build/timeline.js (stage).  python3 film/timeline.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR, FPS = 60.0, 30
VO = {  # line -> start time in the film (v2: cut to the score's beat grid, ~118 bpm)
    "l01": 0.40, "l02": 3.45, "l03": 5.15, "l04": 8.00, "l05": 13.60, "l06": 16.00, "l07": 21.00,
    "l08": 25.70, "l09": 32.50, "l10": 36.00, "l11": 38.60, "l12": 42.30, "l13": 45.50, "l14": 52.60,
}
words = json.load(open(os.path.join(ROOT, "script/vo_words.json")))
durs = json.load(open(os.path.join(ROOT, "build/vo/durations.json")))
beats = json.load(open(os.path.join(ROOT, "build/music/beats.json")))["beats"] if os.path.exists(os.path.join(ROOT, "build/music/beats.json")) else []
tl = {"dur": DUR, "fps": FPS, "vo": {}, "words": {}, "beats": beats}
prev_end = 0
for k, t0 in VO.items():
    assert t0 >= prev_end, f"{k} overlaps the line before it"
    prev_end = t0 + durs[k]
    tl["vo"][k] = {"t": t0, "dur": durs[k]}
    tl["words"][k] = [[w, round(t0 + s, 3)] for w, s, e in words[k]]
assert prev_end < DUR - 3.0, "the last line must end before the end card"
os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
json.dump(tl, open(os.path.join(ROOT, "build/timeline.json"), "w"), indent=1)
open(os.path.join(ROOT, "build/timeline.js"), "w").write("window.TL = " + json.dumps(tl) + ";\n")
print("timeline ok, last line ends at", round(prev_end, 2))
