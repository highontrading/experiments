"""TOP 10: a countdown of the ten sounds editors reach for, each use-case acted out by its own word."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

# (use case, sound, gain, second play after s or None, max len)
ITEMS = [
    ("CAPTIONS", "ui-pop-01", 2, 0.9, 1), ("FREEZE FRAMES", "foley-camera-shutter-01", 2, 1.1, 1), ("JUMP CUTS", "whoosh-fast-swish-01", 1, 1.0, 1),
    ("TEXT ON SCREEN", "typing-typing-short", 2, None, 2), ("KEY FACTS", "reward-point-ding-01", -2, None, 2), ("GLITCH EDITS", "glitch-glitch-burst-03", -5, 1.1, 1),
    ("LOGO REVEALS", "pro-spark-hit", 0, None, 2), ("BUILD-UPS", "riser-reverse-cymbal-02", -1, None, 2), ("BIG STATEMENTS", "impact-sub-drop-01", 1, None, 2),
    ("TITLE CARDS", "whoosh-whoosh-hit-01", 0, None, 2.4),
]
STEP = 3.36
EVENTS = []
for i, (use, sid, gain, again, ml) in enumerate(ITEMS):
    t = 0.12 + i * STEP
    EVENTS += [(t, "saas-soft-thock-01", -5, f"num{i}", S, HIDE), (t + 0.62, sid, gain, f"a{i}", S, {"max_len": ml})]
    if again:
        EVENTS.append((t + 0.62 + again, sid, gain, f"b{i}", S, {"max_len": ml}))

if __name__ == "__main__":
    reel(__file__, "10 EVERY EDITOR NEEDS", EVENTS, "pro-brand-tag-warm", bar="name", items=[[i[0], i[1], i[3]] for i in ITEMS], step=STEP)
