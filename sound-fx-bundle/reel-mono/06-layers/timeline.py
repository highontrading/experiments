"""LAYERS: how big sounds are built. Each layer plays alone, then the whole stack plays as one hit."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

# recipe: name, seconds of time axis [left of the hit, right of the hit], layers (label, sound, offset of its anchor from the hit, gain, anchor, max len, solo length)
RECIPES = [
    ("TRAILER HIT", 2.1, 1.9, [("BUILD-UP", "riser-noise-riser-01", 0, -5, None, 2.0, 2.15), ("PULL-IN", "riser-reverse-cymbal-02", 0, -5, None, 1.5, 1.55),
                               ("MOVEMENT", "whoosh-air-whoosh-03", -0.12, -4, None, 1.1, 1.2), ("IMPACT", "impact-cinematic-boom-01", 0, -1, S, 1.9, 1.75),
                               ("WEIGHT", "impact-sub-drop-01", 0.05, -2, S, 1.8, 1.6)], 0.35, 1),
    ("PREMIUM CLICK", 0.16, 0.56, [("BODY", "saas-trackpad-click", 0, 2, S, 0.3, 0.8), ("TONE", "saas-glass-tap-02", 0.02, 0, S, 0.45, 0.8),
                                   ("AIR", "pro-air-puff-01", 0.0, -2, S, 0.34, 0.8), ("SPARKLE", "typing-text-blip-02", 0.1, -8, S, 0.05, 0.8)], 14.4, 4),
    ("LOGO REVEAL", 2.2, 2.3, [("SHIMMER", "magic-glitter-rise", -0.05, -6, None, 2.7, 1.9), ("LIFT", "riser-uplifter-01", 0, -5, None, 1.2, 1.2),
                               ("HIT", "pro-spark-hit", 0, -2, S, 1.3, 1.2), ("BLOOM", "saas-logo-bloom", 0.04, -3, S, 2.3, 1.6)], 22.2, 1),
]
EVENTS, VIEW = [], []
for r, (name, before, after, layers, t, plays) in enumerate(RECIPES):
    v = {"name": name, "before": before, "after": after, "t0": t, "layers": [], "plays": []}
    for i, (lab, sid, off, gain, anchor, ml, solo) in enumerate(layers):
        hit = t + (solo - 0.25 if anchor is None else 0.12)
        EVENTS.append((hit, sid, gain + 2, f"r{r}s{i}", anchor, {"max_len": ml}))
        v["layers"].append([lab, sid, f"r{r}s{i}", f"r{r}p0l{i}"])
        t += solo + 0.12
    v["full"] = t
    t += before + 0.25
    for p in range(plays):
        v["plays"].append(t)
        for i, (lab, sid, off, gain, anchor, ml, solo) in enumerate(layers):
            EVENTS.append((t + off, sid, gain, f"r{r}p{p}l{i}", anchor, {"max_len": ml, "hide_label": True}))
        t += (before + after + 0.35) if before > 1 else [0.62, 0.5, 0.62, 0.9][p]
        if before > 1 and p == plays - 1:
            t -= before
    v["end"] = t
    VIEW.append(v)
    print(name, v["t0"], "full", round(v["full"], 2), "plays", [round(x, 2) for x in v["plays"]], "end", round(t, 2))

if __name__ == "__main__":
    reel(__file__, "HOW BIG SOUNDS ARE BUILT", EVENTS, "pro-brand-tag-cinematic", recipes=VIEW)
