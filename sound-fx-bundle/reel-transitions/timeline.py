"""SOUND FX reel 'TRANSITIONS': white-line shots cut together, a different transition for every sound."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("shots", 0.0, 23.75), ("end", 23.75, 27.8)]
T = lambda name, pre, post, change=True: {"tname": name, "pre": pre, "post": post, "change": change}  # noqa: E731
EVENTS = [
    (0.9, "whoosh-air-whoosh-01", -3, "t1", None, T("slide", 0.32, 0.3)),
    (2.3, "whoosh-fast-swish-01", -3, "t2", None, T("whip pan", 0.16, 0.16)),
    (3.7, "whoosh-zoom-01", -4, "t3", None, T("zoom through", 0.5, 0.3)),
    (5.2, "whoosh-spin-whoosh", -4, "t4", None, T("spin", 0.45, 0.4)),
    (6.7, "whoosh-whoosh-hit-02", -4, "t5", 0.58, T("push + hit", 0.42, 0.45)),
    (8.2, "whoosh-reverse-whoosh-01", -3, "t6", None, T("reverse swell cut", 1.0, 0.12)),
    (9.6, "glitch-glitch-burst-01", -9, "t7", S, T("glitch", 0.05, 0.5)),
    (11.2, "whoosh-deep-sub-whoosh-01", -4, "t8", None, T("drop", 0.55, 0.55)),
    (13.0, "riser-reverse-cymbal-01", -7, "r9", None, T("build", 2.1, 0.0, False)),
    (13.0, "impact-cinematic-boom-01", -7, "t9", None, {**T("flash reveal", 0.0, 0.6), "max_len": 1.8}),
    (14.6, "riser-tape-stop-01", -4, "t10", S, T("tape stop", 0.0, 1.2, False)),
    (16.0, "riser-tape-start", -4, "t11", S, T("tape start", 0.0, 0.9)),
    (17.75, "riser-suction-01", -4, "t12", None, T("suction", 1.2, 0.35)),
    (19.0, "whoosh-swipe-02", -2, "t13", None, T("card swipe", 0.16, 0.22)),
    (20.45, "whoosh-wind-transition", -6, "t14", None, T("wind dissolve", 0.7, 0.6)),
    (22.25, "whoosh-fly-by-01", -5, "t15", None, T("fly-by", 0.55, 0.55)),
    (23.8, "saas-logo-bloom", -3, "logo", S),
    (25.6, "ui-pop-02", -3, "cta", S, {"hide_label": True}),
]

if __name__ == "__main__":
    build(os.path.dirname(os.path.abspath(__file__)), SCENES, EVENTS, 27.8, "TRANSITIONS", extra={"switch_at": 23.8})
