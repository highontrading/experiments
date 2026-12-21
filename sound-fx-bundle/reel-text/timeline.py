"""SOUND FX reel 'TEXT ANIMATION': kinetic typography where every word, letter and stroke moves to its sound."""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("type", 0.0, 4.2), ("thump", 4.2, 7.6), ("ticks", 7.6, 10.4), ("slide", 10.4, 13.6),
          ("glitch", 13.6, 16.4), ("write", 16.4, 20.2), ("typewriter", 20.2, 24.6), ("reveal", 24.6, 32.2)]
EVENTS = [
    (0.35, "typing-typing-short", 0, "type", S),
    (1.9, "typing-enter-key", -2, "enter", None),
    (2.5, "typing-text-pop", -2, "feel", S),
    (3.2, "impact-text-slam-01", -4, "alive", None),
    (4.6, "typing-word-thump-01", -3, "w1", S),
    (5.2, "typing-word-thump-02", -3, "w2", S),
    (5.8, "typing-word-thump-01", -3, "w3", S),
    (6.4, "typing-word-thump-02", -2, "w4", S),
    (7.2, "whoosh-fast-swish-01", -5, "wout", None),
    (8.0, "typing-letter-ticks", -2, "ticks", S),
    (9.35, "reward-point-ding-02", -9, "tickding", S, {"max_len": 1.2}),
    (10.85, "whoosh-fast-swish-02", -4, "slide1", None),
    (11.6, "whoosh-swipe-01", -3, "slide2", None),
    (12.7, "whoosh-silk-swish", -5, "slideout", None),
    (14.0, "glitch-glitch-burst-03", -9, "glitch", S),
    (14.9, "glitch-data-stutter-01", -9, "stutter", S),
    (15.7, "glitch-bitcrush-zap-02", -11, "zap", S),
    (16.8, "typing-marker-scribble", -3, "scribble", S),
    (18.55, "typing-pencil-tick", -1, "check", S),
    (19.25, "magic-sparkle-03", -9, "sparkle", S, {"max_len": 0.9}),
    (20.45, "typing-typewriter-line", -3, "tw", S),
    (26.6, "riser-noise-riser-01", -6, "riser", None),
    (26.6, "impact-cinematic-boom-03", -6, "boom", None, {"max_len": 1.6}),
    (28.4, "saas-logo-bloom", -3, "logo", S),
    (30.2, "typing-text-pop", -3, "cta", S, {"hide_label": True}),
]

if __name__ == "__main__":
    build(os.path.dirname(os.path.abspath(__file__)), SCENES, EVENTS, 32.2, "TEXT ANIMATION", extra={"switch_at": 28.4})
