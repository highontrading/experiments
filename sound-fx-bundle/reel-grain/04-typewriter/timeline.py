"""SOUND FX grain reel 04: 'Words hit harder with sound.' Kinetic typography and writing: a typewriter page, glass
keycaps, serif word slams and a hand-written notepad, showing the Typing & Text pack plus a few Impacts & Hits text
slams. Music bed: Epidemic Sound, 'Drifting Valleys' by Fredrik Wimmercranz."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("typewriter", 4.4, 11.0), ("keys", 11.0, 18.6), ("slam", 18.6, 27.0),
          ("hand", 27.0, 36.4), ("end", 36.4, 45.0)]
BG = "bg6"
BGS = [   # one image (green motion blur, pale sky), framed low on the green so white type reads
    {"t0": 0.0, "id": BG, "dim": 0.54, "cam": {"s": 2.05, "x": 60, "y": -350, "r": 0.02}},
    {"t0": 4.4, "id": BG, "tr": "glide", "dur": 1.5, "dim": 0.5, "cam": {"s": 1.6, "x": -170, "y": -350, "r": -0.05}},
    {"t0": 11.0, "id": BG, "tr": "glide", "dur": 1.4, "dim": 0.55, "cam": {"s": 2.2, "x": 190, "y": -320, "r": 0.05}},
    {"t0": 18.6, "id": BG, "tr": "blur", "dur": 1.0, "dim": 0.55, "cam": {"s": 1.85, "x": -40, "y": -350, "r": -0.03}},
    {"t0": 27.0, "id": BG, "tr": "iris", "dur": 1.1, "dim": 0.55, "cam": {"s": 1.55, "x": -190, "y": -350, "r": 0.04}},
    {"t0": 36.4, "id": BG, "tr": "glide", "dur": 1.5, "dim": 0.52, "cam": {"s": 1.25, "x": 0, "y": -200}},
]
EVENTS = [
    # hook: the line types itself, the last line slams, a pill pops
    (0.2, "typing-letter-ticks", -6, "hticks", S),
    (1.9, "impact-text-slam-01", -4, "hslam", S),
    (3.1, "typing-text-pop", -4, "hpill", S),
    # 01 typewriter
    (4.4, "pro-silk-whoosh-pro-01", -4, "w1", None),
    (4.85, "pro-paper-slide", -2, "paper", S),
    (5.5, "typing-typewriter-key-01", -3, "kT", S),
    (5.8, "typing-typewriter-key-02", -3, "kY", S),
    (6.1, "typing-typewriter-key-01", -3, "kP", S),
    (6.4, "typing-typewriter-key-02", -3, "kE", S),
    (6.75, "typing-carriage-return", -3, "cr", S),
    (7.4, "typing-typewriter-line", -2, "line", S),
    # 02 keys
    (11.0, "pro-silk-whoosh-pro-02", -4, "w2", None),
    (11.9, "typing-mechanical-key-01", 0, "mk1", S),
    (12.3, "typing-mechanical-key-02", 0, "mk2", S),
    (12.7, "typing-mechanical-key-03", 0, "mk3", S),
    (13.4, "typing-space-bar", -1, "space", S),
    (14.1, "typing-typing-short", -2, "burst", S),
    (15.9, "typing-enter-key", -1, "enter", S),
    (16.65, "typing-text-pop", -3, "kpop", S),
    (17.15, "typing-laptop-typing", -4, "laptop", S, {"max_len": 1.35}),
    # 03 slam
    (18.6, "pro-silk-whoosh-pro-03", -4, "w3", None),
    (19.3, "typing-word-thump-01", -2, "t1", S),
    (19.95, "typing-word-thump-02", -2, "t2", S),
    (20.6, "typing-word-thump-01", -2, "t3", S),
    (21.35, "impact-text-slam-01", -3, "slam1", S),
    (22.6, "impact-sub-drop-02", -5, "drop", S),
    (23.7, "impact-thud-01", -2, "read", S),
    (24.45, "impact-punch-01", -4, "heard", S),
    (25.25, "impact-text-slam-02", -3, "felt", S),
    # 04 hand
    (27.0, "pro-focus-pull", -4, "w4", None),
    (28.1, "typing-marker-scribble", -3, "scrib1", S),
    (30.0, "typing-pencil-tick", 0, "tick1", S),
    (30.6, "typing-pencil-tick", 0, "tick2", S),
    (31.2, "typing-pencil-tick", 0, "tick3", S),
    (32.6, "typing-backspace-burst", -2, "bksp", S),
    (33.6, "typing-text-pop", -3, "hpop", S),
    (34.45, "typing-marker-scribble", -4, "scrib2", S),
    # end
    (36.4, "pro-silk-whoosh-pro-01", -4, "w5", None),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_Drifting Valleys*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "TYPE & TEXT", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34})
