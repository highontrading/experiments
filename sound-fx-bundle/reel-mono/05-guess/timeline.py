"""GUESS THE SOUND: five rounds. Hear it, pick A, B or C, then see what it was."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

# (sound, gain, replay after s or None, max len, options, right one, icon)
ROUNDS = [
    ("foley-instant-camera", 1, 1.75, 1.6, ["Stapler", "Instant camera", "Door lock"], 1, "camera"),
    ("foley-zipper", 2, 1.3, 0.9, ["Zipper", "Skateboard", "Sticky tape"], 0, "zipper"),
    ("foley-fireplace", 4, None, 3.6, ["Rain on a tent", "Popcorn", "Fireplace"], 2, "fire"),
    ("typing-typewriter-bell", 1, 1.75, 1.7, ["Shop door", "Typewriter bell", "Bike bell"], 1, "typewriter"),
    ("pro-tape-rewind", -1, 1.6, 1.2, ["Cassette rewind", "Sewing machine", "Helicopter"], 0, "cassette"),
]
STEP = 6.8
EVENTS = []
for i, (sid, gain, again, ml, opts, right, icon) in enumerate(ROUNDS):
    t = 0.4 + i * STEP
    rv = t + 4.75
    if i:
        EVENTS.append((t - 0.35, "saas-micro-swish-01", -6, f"in{i}", S, HIDE))
    EVENTS.append((t, sid, gain, f"q{i}", S, {"max_len": ml, "mask_until": rv}))
    if again:
        EVENTS.append((t + again, sid, gain, f"r{i}", S, {"max_len": ml, "mask_until": rv}))
    for k in range(3):
        EVENTS.append((t + 3.72 + k * 0.34, "typing-text-blip-01" if k < 2 else "typing-text-blip-02", -7, f"tick{i}{k}", S, HIDE))
    EVENTS.append((rv, "meme-correct", -5, f"ok{i}", S, {"max_len": 1.0, "hide_label": True}))
    EVENTS.append((rv + 0.75, sid, gain, f"a{i}", S, {"max_len": min(ml, 1.2)}))

if __name__ == "__main__":
    reel(__file__, "CAN YOU GUESS ALL 5?", EVENTS, "pro-brand-tag-playful", rounds=[[r[4], r[5], r[6], r[0]] for r in ROUNDS], step=STEP)
