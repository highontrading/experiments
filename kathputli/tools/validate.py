"""quick check of a show's shots: phrases resolve, every shot draws (SVG only)."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import epi
SH = epi._load("vshots", os.path.join(epi.EP_DIR, "shots.py"))
sp = epi._load("vsound", os.path.join(epi.EP_DIR, "sound_plan.py")).plan()
prev = 0
for s in SH.SHOTS:
    assert s["end"] > s["start"], (s["name"], s["start"], s["end"])
    if abs(s["start"] - prev) > 0.01:
        print("GAP/OVERLAP before", s["name"], prev, s["start"])
    prev = s["end"]
    for f in (0.0, 0.5, 0.95):
        s["draw"]((s["end"] - s["start"]) * f)
print("ok", len(SH.SHOTS), "shots", round(epi.DUR, 1), "s")
