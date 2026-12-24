"""SOUND FX grain reel 09: 'Sound you can almost touch.' Tactile foley and ambience from the Foley & Ambience pack,
drawn as warm still-lifes over code-made desert dunes under a low sun. Music bed: Epidemic Sound, 'Runnels' (lo-fi)."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("camera", 4.4, 12.2), ("paper", 12.2, 20.0), ("room", 20.0, 28.2),
          ("weather", 28.2, 36.4), ("end", 36.4, 45.0)]
BGS = [   # one image (bg9 dunes), framed per chapter; the sun stays high, the text sits on the dunes
    {"t0": 0.0, "id": "bg9", "dim": 0.42, "cam": {"s": 1.3, "x": 40, "y": -230}},
    {"t0": 4.4, "id": "bg9", "tr": "glide", "dur": 1.5, "dim": 0.4, "cam": {"s": 1.6, "x": -150, "y": -330, "r": -0.03}},
    {"t0": 12.2, "id": "bg9", "tr": "glide", "dur": 1.4, "dim": 0.42, "cam": {"s": 1.95, "x": 170, "y": -350, "r": 0.045}},
    {"t0": 20.0, "id": "bg9", "tr": "iris", "dur": 1.1, "dim": 0.45, "cam": {"s": 1.45, "x": 60, "y": -290, "r": -0.015}},
    {"t0": 28.2, "id": "bg9", "tr": "leak", "dur": 1.3, "dim": 0.42, "cam": {"s": 2.1, "x": -130, "y": -350, "r": 0.06}},
    {"t0": 36.4, "id": "bg9", "tr": "glide", "dur": 1.5, "dim": 0.44, "cam": {"s": 1.3, "x": 0, "y": -260}},
]
EVENTS = [
    # hook: the lights come on, a drop lands, a switch clicks the sound on
    (0.3, "foley-light-switch", -4, "h1", S),
    (1.55, "foley-water-drop-01", -5, "h2", S),
    (3.25, "foley-pen-click", -2, "hpill", S),
    # 01 camera
    (4.4, "whoosh-silk-swish", -5, "w1", None),
    (5.85, "whoosh-zoom-01", -7, "zoom", None),
    (6.75, "foley-camera-shutter-01", -3, "shot1", S),
    (7.55, "foley-camera-shutter-02", -3, "shot2", S),
    (8.95, "foley-camera-flash", -4, "flash", None),
    (9.9, "foley-instant-camera", -3, "instant", S),
    # 02 paper
    (12.2, "whoosh-air-whoosh-01", -6, "w2", None),
    (13.0, "foley-page-flip-01", -3, "flip1", S),
    (13.8, "foley-page-flip-02", -3, "flip2", S),
    (14.75, "foley-pen-click", -1, "pen1", S),
    (17.0, "foley-pen-click", -1, "pen2", S),
    (17.75, "foley-paper-crumple", -3, "crumple", S),
    (19.25, "whoosh-fast-swish-02", -6, "toss", None),
    # 03 room
    (20.0, "whoosh-air-whoosh-02", -6, "w3", None),
    (20.85, "foley-light-switch", -3, "sw1", S),
    (21.75, "foley-light-switch", -3, "sw2", S),
    (22.55, "foley-clock-ticking", -4, "clock", S, {"max_len": 2.0}),
    (24.05, "foley-phone-vibrate", -4, "phone", S),
    (25.5, "foley-vinyl-crackle", -4, "vinyl", S, {"max_len": 2.7}),
    # 04 weather
    (28.2, "whoosh-wind-transition", -6, "w4", None),
    (28.95, "foley-water-drop-02", -4, "drop1", S),
    (29.65, "foley-water-drop-01", -4, "drop2", S),
    (30.45, "foley-rain", -5, "rain", S, {"max_len": 2.3}),
    (32.45, "foley-wind", -5, "wind", S, {"max_len": 1.7}),
    (33.95, "foley-ocean-waves", -4, "waves", S, {"max_len": 2.6}),
    # end
    (36.4, "pro-silk-whoosh-pro-02", -4, "w5", None),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_Runnels*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "FOLEY", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34, "dim_rgb": "38,12,8"})
