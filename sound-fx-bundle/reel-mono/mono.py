"""Build + mix steps for the mono (solid black) reels, on top of reel-kit/kit.py.

    python3 timeline.py              -> build/timeline.json
    python3 ../mono.py mix <reel>    -> build/sound.wav + build/meters.json   (SFX + room tone only, no music)
"""
import functools
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "reel-kit"))
import kit  # noqa: E402

kit.load = functools.lru_cache(maxsize=None)(kit.load)
S = "start"
END, DUR = 34.7, 40.0
HIDE = {"hide_label": True}


def ending(bloom="saas-logo-bloom", gain=-3, whoosh="pro-silk-whoosh-pro-02"):
    """The shared end card: a sonic logo, then SOUND FX typed into a comment field and sent."""
    return [
        (34.85, whoosh, -8, "endwhoosh", None, HIDE),
        (35.0, bloom, gain, "bloom", S),
        (36.75, "typing-typing-short", -3, "ekeys", S, HIDE),
        (38.25, "saas-send", -3, "esend", S, HIDE),
    ]


def reel(file, line2, events, bloom="saas-logo-bloom", gain=-3, scenes=None, **extra):
    scenes = scenes or [("main", 0.0, END)]
    kit.build(os.path.dirname(os.path.abspath(file)), scenes + [("end", END, DUR)],
              sorted(events, key=lambda e: e[0]) + ending(bloom, gain), DUR, line2, extra={"switch_at": END, **extra})


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "mix":
        kit.mix(os.path.abspath(sys.argv[2]))
