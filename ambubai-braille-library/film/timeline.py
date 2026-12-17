"""The film's single source of truth: when each VO line starts (s).
Writes build/timeline.json (sound.py) and build/timeline.js (stage).  python3 film/timeline.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR, FPS = 60.0, 30
VO = {  # line -> start time in the film
    "l01": 0.90, "l02": 2.75, "l03": 5.60, "l04": 10.20, "l05": 15.45, "l06": 18.60,
    "l07": 25.20, "l08": 30.30, "l09": 33.75, "l10": 36.00, "l11": 40.20, "l12": 46.40, "l13": 54.50,
}
words = json.load(open(os.path.join(ROOT, "script/vo_words.json")))
durs = json.load(open(os.path.join(ROOT, "build/vo/durations.json")))
tl = {"dur": DUR, "fps": FPS, "vo": {}, "words": {}}
prev_end = 0
for k, t0 in VO.items():
    assert t0 >= prev_end, f"{k} overlaps the line before it"
    prev_end = t0 + durs[k]
    tl["vo"][k] = {"t": t0, "dur": durs[k]}
    tl["words"][k] = [[w, round(t0 + s, 3)] for w, s, e in words[k]]
assert prev_end < DUR - 1.5, "the last line must end before the end card"
os.makedirs(os.path.join(ROOT, "build"), exist_ok=True)
json.dump(tl, open(os.path.join(ROOT, "build/timeline.json"), "w"), indent=1)
open(os.path.join(ROOT, "build/timeline.js"), "w").write("window.TL = " + json.dumps(tl) + ";\n")
print("timeline ok, last line ends at", round(prev_end, 2))
