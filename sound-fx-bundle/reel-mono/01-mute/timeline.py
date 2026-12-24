"""SOUND ON: four short edits, each played on mute, then with its sound effects."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

# (clip, silent from, silent to, unmute click, sound-on from, sound-on to)
RUNS = [("a", 0.0, 3.05, 3.35, 4.55, 9.35), ("b", 9.35, 11.95, 12.2, 13.0, 17.5),
        ("c", 17.5, 19.9, 20.15, 20.95, 25.5), ("d", 25.5, 27.4, 27.65, 28.45, 34.7)]
A, B, C, D = (r[4] for r in RUNS)
EVENTS = [
    (3.35, "ui-toggle-on", 2, "on_a", S, HIDE), (4.45, "pro-tape-rewind", -5, "rew_a", 1.0),
    (A + 0.45, "whoosh-fly-by-02", -4, "fly", None), (A + 1.0, "impact-text-slam-01", -2, "s1", S),
    (A + 1.6, "impact-text-slam-02", -2, "s2", S), (A + 2.2, "impact-slam-01", -3, "s3", S),
    (A + 2.85, "glitch-glitch-burst-03", -7, "gl", S), (A + 3.7, "impact-cinematic-boom-03", -2, "boom", None, {"max_len": 1.9}),
    (12.2, "ui-toggle-on", 2, "on_b", S, HIDE), (12.9, "pro-tape-rewind", -7, "rew_b", 0.7, {"max_len": 0.7, "hide_label": True}),
    (B + 0.4, "saas-button-press", 1, "press", S), (B + 0.75, "saas-modal-open", -1, "modal", S),
    (B + 1.5, "saas-glass-toggle-01", 0, "tog", S), (B + 2.1, "saas-slider-drag", -1, "slide", S), (B + 3.3, "saas-success", -2, "ok", S),
    (20.15, "ui-toggle-on", 2, "on_c", S, HIDE), (20.85, "pro-tape-rewind", -7, "rew_c", 0.7, {"max_len": 0.7, "hide_label": True}),
    (C + 0.6, "whoosh-fast-swish-01", -2, "w1", None), (C + 1.4, "whoosh-swipe-02", -1, "w2", None),
    (C + 2.2, "foley-camera-shutter-01", 1, "snap", S), (C + 2.95, "ui-like", -1, "like", S), (C + 3.6, "typing-text-pop", 1, "cap", S),
    (27.65, "ui-toggle-on", 2, "on_d", S, HIDE), (28.35, "pro-tape-rewind", -7, "rew_d", 0.7, {"max_len": 0.7, "hide_label": True}),
    (D + 1.35, "riser-uplifter-01", -6, "up", None), (D + 1.4, "pro-spark-hit", -1, "spark", S), (D + 2.6, "magic-ethereal-shine", -5, "shine", S),
    (D + 4.0, "pro-shape-pop-01", -1, "pill", S),
]

if __name__ == "__main__":
    reel(__file__, "SAME EDIT. SOUND OFF VS ON", EVENTS, "saas-logo-bloom", runs=RUNS)
