"""SAME THREE WHOOSHES: everyone hears the recycled sounds; then the categories, the wall, and search-click-drop."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from white import S, reel  # noqa: E402

SEGS = [(0, 0, 0.1), (1, 6, 0.95), (7, 10, 3.0), (11, 15, 4.3), (16, 17, 6.3), (18, 19, 7.65), (20, 24, 8.95), (25, 26, 10.6), (27, 28, 11.5), (29, 31, 12.3),
        (32, 35, 13.95), (36, 38, 15.05)]


def events(w):
    W3 = "whoosh-air-whoosh-02"
    return [
        (w[0], "impact-text-slam-02", -5, "ed", S), (w[1] - 0.03, "pro-silk-whoosh-pro-02", -12, "s2", None), (w[3], "saas-haptic-tick-01", -7, "tk", S),
        (w[5] + 0.02, W3, -5, "c0", None, {"max_len": 0.9}), (w[5] + 0.3, W3, -5, "c1", None, {"max_len": 0.9}), (w[5] + 0.58, W3, -5, "c2", None, {"max_len": 0.9}),
        (w[7] - 0.04, "riser-downlifter-02", -16, "fall", S, {"max_len": 1.0}), (w[9], "magic-crystal-ping-02", -15, "hear", S, {"max_len": 1.0}),
        (w[11] - 0.03, "pro-glide-01", -12, "so", None), (w[14] - 0.02, "whoosh-fly-by-02", -4, "p0", None, {"max_len": 1.5}),
        (w[14] + 0.02, "saas-number-roll", -14, "n0", S, {"max_len": 0.5}), (w[16] + 0.03, "impact-deep-hit-01", -4, "p1", S, {"max_len": 1.1}),
        (w[18] + 0.85, "riser-uplifter-01", -4, "p2", None), (w[21] - 0.02, "pro-spark-hit", -7, "wall", S), (w[21], "pro-data-cascade", -11, "wall2", S),
        (w[25] - 0.05, "saas-modal-open", -9, "srch", S), (w[25] + 0.08, "typing-typing-short", -5, "type", S, {"max_len": 0.55}), (w[26] + 0.15, "saas-data-ticks", -14, "res", S, {"max_len": 0.5}),
        (w[27] + 0.06, "saas-trackpad-click", -1, "click", S), (w[29] - 0.02, "pro-silk-whoosh-pro-01", -9, "drop", None),
        (w[31] + 0.02, "impact-cinematic-boom-03", -3, "boom", S, {"max_len": 1.5}), (w[31], "saas-magnet-snap", -5, "snap", None),
        (w[32] - 0.03, "pro-silk-whoosh-pro-03", -11, "want", None), (w[36], "impact-text-slam-01", -5, "comment", S), (w[37], "pro-spark-hit", -4, "pill", S),
    ]


if __name__ == "__main__":
    import json
    lib = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "dist", "SOUND FX", "sounds.json")))["sounds"]
    rest = [s["id"] for s in lib if s["pack"] not in ("whoosh", "impact", "riser")]
    assert len(rest) == 220 and [sum(s["pack"] == p for s in lib) for p in ("whoosh", "impact", "riser")] == [21, 22, 20]
    reel(__file__, "02", SEGS, events, 17.7, [122, 84, 255], rest=rest)
