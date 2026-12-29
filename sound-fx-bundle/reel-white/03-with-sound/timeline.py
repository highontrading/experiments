"""WITH SOUND: the same button, title and logo, first silent, then with sound."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from white import S, reel  # noqa: E402

SEGS = [(0, 3, 0.12), (4, 9, 1.75), (10, 13, 4.1), (14, 19, 5.55), (20, 23, 8.35), (24, 30, 9.8), (31, 35, 13.2), (36, 39, 15.0), (40, 43, 16.6), (44, 45, 18.3), (46, 48, 19.35)]
PRESS0, PRESS1, TITLE, LOGO = 1.25, 3.28, 7.1, 11.62


def events(w):
    return [
        (PRESS1, "saas-trackpad-click", 2, "press", S), (PRESS1 + 0.03, "saas-glass-ding", -3, "ding", S, {"max_len": 0.9}), (PRESS1 + 0.06, "pro-shape-pop-02", -2, "pp", S),
        (w[10] - 0.06, "pro-silk-whoosh-pro-02", -10, "wp1", None), (TITLE - 0.02, "whoosh-reverse-whoosh-02", -4, "rv", None),
        (TITLE, "impact-cinematic-boom-01", 0, "boom", S, {"max_len": 1.7}), (TITLE, "impact-text-slam-01", -2, "slam", S),
        (w[20] - 0.06, "pro-silk-whoosh-pro-01", -10, "wp2", None), (LOGO - 0.02, "riser-uplifter-02", -5, "up", None),
        (LOGO, "saas-logo-bloom", 0, "bloom", S, {"max_len": 2.0}), (LOGO + 0.03, "pro-spark-hit", -3, "spark", S), (LOGO + 0.55, "magic-ethereal-shine", -9, "shine", S, {"max_len": 1.3}),
        (w[31] - 0.06, "pro-silk-whoosh-pro-03", -11, "wp3", None), (w[33], "saas-haptic-tick-01", -7, "tk", S), (w[36] - 0.04, "saas-modal-open", -10, "play", S),
        (w[40] - 0.04, "saas-number-roll", -8, "roll", S), (w[40], "pro-data-cascade", -11, "cas", S), (w[44], "riser-suction-02", -11, "suck", None, {"max_len": 1.6}),
        (w[45], "saas-lock-click", -1, "lock", S), (w[45], "impact-punch-02", -6, "pun", S), (w[46], "impact-text-slam-01", -5, "comment", S), (w[47], "pro-spark-hit", -4, "pill", S),
    ]


if __name__ == "__main__":
    import json
    lib = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "dist", "SOUND FX", "sounds.json")))["sounds"]
    assert len(lib) == 283
    reel(__file__, "03", SEGS, events, 21.9, [255, 92, 40], ids=[s["id"] for s in lib], at=[PRESS0, PRESS1, TITLE, LOGO])
