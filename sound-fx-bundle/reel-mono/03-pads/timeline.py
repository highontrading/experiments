"""12 PACKS: a sampler. Each pad is one pack; they switch on one by one, then get played together."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

# pack: (name, sounds, signature sound, gain, anchor, max len, jam sound, jam gain, jam len)
PADS = [
    ("Whooshes", 21, "whoosh-air-whoosh-01", 0, S, 1.3, "whoosh-swipe-01", -2, 0.3), ("Impacts", 22, "impact-deep-hit-02", -1, S, 1.5, "impact-punch-01", 0, 0.4),
    ("Risers", 20, "riser-uplifter-01", -2, S, 1.3, "riser-uplifter-02", -4, 0.8), ("Glitch", 21, "glitch-glitch-burst-01", -6, S, 1.0, "glitch-glitch-burst-02", -10, 0.25),
    ("Interface", 21, "ui-notification-01", -3, S, 1.4, "ui-pop-01", 0, 0.3), ("Typing", 22, "typing-typing-short", 1, S, 1.3, "typing-mechanical-key-02", 1, 0.2),
    ("Rewards", 20, "reward-coin-01", -4, S, 1.2, "reward-coin-02", -7, 0.6), ("Magic", 20, "magic-sparkle-02", -3, S, 1.4, "magic-twinkle-01", -5, 0.7),
    ("Meme", 20, "meme-boing-02", -4, S, 1.0, "meme-squeak", -4, 0.3), ("Foley", 25, "foley-camera-shutter-01", 2, S, 1.0, "foley-camera-shutter-01", 0, 0.3),
    ("SaaS UI", 38, "saas-success", -1, S, 1.5, "saas-glass-tap-02", 1, 0.4), ("Pro Motion", 33, "pro-spark-hit", -1, S, 1.4, "pro-shape-pop-02", -1, 0.4),
]
STEP = 1.62
EVENTS = [(0.45 + i * STEP, p[2], p[3], f"p{i}", p[4], {"max_len": p[5]}) for i, p in enumerate(PADS)]
# the jam: 120 BPM, 16 steps a bar, from t0
T0, Q = 20.4, 0.125
BARS = [
    {1: "x...x...x...x...", 10: "....x.......x...", 5: "..x...x...x...x."},
    {1: "x...x...x...x...", 10: "....x.......x...", 5: "..x.x.x...x.x.x.", 11: "x..x..x...x..x.."},
    {1: "x...x...x...x...", 10: "....x.......x...", 5: "..x.x.x...x.x.x.", 11: "x..x..x...x..x..", 0: "......x.......x.", 4: "...x.....x.....x"},
    {1: "x..x..x.x..x..x.", 10: "....x.......x...", 5: "x.x.x.x.x.x.x.x.", 6: "x.......x.......", 4: "..x...x...x...x.", 3: "............x...", 2: "..........x....."},
    {1: "x...x...x...x...", 10: "....x.......x...", 5: "..x.x.x...x.x.x.", 11: "x..x..x...x..x..", 7: "x.......x.......", 8: "......x.......x.", 9: "....x.......x..."},
    {1: "x..x..x.x..x..x.", 10: "x.x.x.x.x.x.x.x.", 5: "x.x.x.x.x.x.x.x.", 6: "x...x...x...x...", 4: "..x...x...x...x.", 0: "......x.......x.", 3: "............xxx.", 2: "........x......."},
]
HITS, seen, lab = [], {}, -9
for b, bar in enumerate(BARS):
    for pad, pat in bar.items():
        for i, c in enumerate(pat):
            if c == "x":
                t = round(T0 + b * 2 + i * Q, 3)
                p = PADS[pad]
                HITS.append((t, pad))
                show = t - lab >= 0.5 and t - seen.get(pad, -9) >= 2.4
                EVENTS.append((t, p[6], p[7], f"j{len(HITS)}", S, {"max_len": p[8], "hide_label": not show}))
                if show:
                    seen[pad], lab = t, t
EVENTS.append((32.45, "impact-cinematic-boom-02", -3, "all", S, {"max_len": 2.4, "hide_label": True}))
EVENTS.append((32.45, "magic-ethereal-shine", -4, "shine", S))

if __name__ == "__main__":
    reel(__file__, "12 PACKS. ONE BUNDLE", EVENTS, "pro-brand-tag-tech", pads=[p[:2] for p in PADS], jam=HITS)
