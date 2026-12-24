"""EDIT WITH ME: sounds go from the pack onto a real timeline one by one, then the finished edit plays."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

# clip: sound, place on the 7 s cut, anchor, gain, lane, len, bit of the cut to preview after dropping it [from, to]
CLIPS = [
    ("whoosh-air-whoosh-03", 1.75, None, 0, 0, 1.1, 1.15, 2.2), ("foley-camera-shutter-01", 2.5, S, 2, 1, 0.3, 2.3, 3.1),
    ("whoosh-fast-swish-02", 3.3, None, 0, 0, 0.5, 2.95, 3.85), ("riser-uplifter-01", 5.0, None, -3, 1, 1.2, 3.85, 4.95),
    ("impact-cinematic-boom-03", 5.0, S, -1, 0, 1.95, 4.9, 6.1), ("magic-sparkle-01", 5.7, S, -4, 1, 1.25, 5.6, 6.6),
    ("foley-city-ambience", 0.0, S, 0, 2, 3.25, 0, 0), ("foley-wind", 3.35, S, 0, 2, 3.6, 0, 0), ("typing-text-pop", 0.6, S, 2, 1, 0.2, 0, 0),
]
EVENTS, BUILD = [], []
t = 0.25
for i, (sid, pos, anchor, gain, lane, ln, a, b) in enumerate(CLIPS):
    quick = i >= 6
    if i == 6:
        t = 22.0
    grab, drop = t + 0.38, t + (0.92 if quick else 1.05)
    EVENTS += [(grab, "saas-trackpad-click", -3, f"g{i}", S, HIDE), (drop, "saas-magnet-snap", -3, f"m{i}", None, HIDE)]
    row = {"t": t, "grab": grab, "drop": drop, "lane": lane, "sound": sid, "from": None}
    if not quick:
        p0 = drop + 0.16
        EVENTS.append((p0 + pos - a, sid, gain, f"s{i}", anchor, {"max_len": ln}))
        row["from"], row["play"], row["to"] = a, p0, b
        t = p0 + (b - a) + 0.04
    else:
        t = drop + 0.4
    BUILD.append(row)
print("first six placed by", round(BUILD[5]["play"] + 1, 2), "all nine by", round(t, 2))
RUNS = [(14.7, 6), (26.4, 9)]
for r, (t0, n) in enumerate(RUNS):
    EVENTS.append((t0 - 0.12, "typing-space-bar", 0, f"sp{r}", S, HIDE))
    for i, (sid, pos, anchor, gain, lane, ln, a, b) in enumerate(CLIPS[:n]):
        EVENTS.append((t0 + pos, sid, gain - (6 if lane == 2 else 0), f"run{r}c{i}", anchor, {"max_len": ln}))

if __name__ == "__main__":
    reel(__file__, "EDIT WITH ME", EVENTS, "pro-brand-tag-minimal", build=BUILD, runs=RUNS)
