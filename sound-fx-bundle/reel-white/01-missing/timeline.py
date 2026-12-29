"""WHAT IS MISSING: the edit looks good but feels empty, until one sound is dragged onto the cut."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from white import S, reel  # noqa: E402

SEGS = [(0, 3, 0.12), (4, 9, 1.45), (10, 12, 3.05), (13, 15, 4.5), (16, 22, 6.0), (23, 24, 8.85), (25, 29, 9.75), (30, 33, 11.05),
        (34, 34, 12.75), (35, 35, 13.45), (36, 36, 14.2), (37, 39, 15.45), (40, 42, 16.6)]


def events(w):
    return [
        (w[0], "saas-soft-thock-01", -9, "a0", S), (w[2], "saas-soft-thock-02", -9, "a2", S),
        (w[4] - 0.02, "pro-silk-whoosh-pro-02", -11, "up", None), (w[6], "saas-haptic-tick-01", -6, "t1", S), (w[8], "saas-haptic-tick-02", -6, "t2", S),
        (w[9] + 0.02, "saas-morph-02", -9, "empty", S), (w[10] - 0.02, "pro-glide-02", -12, "dead", None),
        (w[12], "pro-shape-pop-01", -4, "pop", S), (w[12] + 0.1, "pro-liquid-morph-01", -10, "flood", S),
        (w[13] - 0.05, "saas-modal-open", -8, "meet", S), (w[14], "saas-logo-bloom", -13, "bloom", S, {"max_len": 1.6}),
        (w[16] - 0.05, "pro-data-cascade", -10, "rows", S), (w[16] + 0.1, "saas-number-roll", -9, "roll", S), (w[20], "saas-picker-scroll", -7, "scroll", S),
        (w[24] + 0.06, "saas-trackpad-click", -2, "click", S), (w[25] + 0.08, "pro-silk-whoosh-pro-01", -8, "pan", None),
        (w[28], "saas-slider-drag", -13, "drag", S), (w[33] + 0.02, "whoosh-air-whoosh-03", -4, "wh", None),
        (w[33] + 0.02, "impact-deep-hit-02", -5, "land", S, {"max_len": 1.0}), (w[33], "saas-magnet-snap", -5, "snap", None),
        (w[34], "saas-glass-ding", -7, "clean", S, {"max_len": 0.9}), (w[35], "impact-punch-01", -2, "punchy", S),
        (w[36], "impact-cinematic-boom-03", -4, "cine", S, {"max_len": 1.4}), (w[37] - 0.03, "pro-silk-whoosh-pro-03", -11, "want", None),
        (w[40], "impact-text-slam-01", -5, "comment", S), (w[41], "pro-spark-hit", -4, "pill", S),
    ]


if __name__ == "__main__":
    reel(__file__, "01", SEGS, events, 19.2, [47, 128, 255],
         packs=[["Whooshes", 21], ["Impacts", 22], ["Risers", 20], ["Glitch", 21], ["Interface", 21], ["Typing", 22], ["Rewards", 20], ["Magic", 20], ["Meme", 20], ["Foley", 25], ["SaaS UI", 38], ["Pro Motion", 33]])
