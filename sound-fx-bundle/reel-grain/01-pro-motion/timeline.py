"""@ideabro.studio grain reel: 'Pro Motion'. A guided, ASMR-smooth walk through the new Pro Motion & Brand Tags
sounds on frosted glass over drifting, grainy backgrounds. Music bed: Epidemic Sound, 'Theories' (45 s edit)."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("glide", 4.4, 11.6), ("motion", 11.6, 19.6), ("tech", 19.6, 27.0),
          ("tags", 27.0, 36.0), ("end", 36.0, 45.0)]
BGS = [   # one image, framed differently per chapter; the camera glides between framings
    {"t0": 0.0, "id": "bg4", "dim": 0.42, "cam": {"s": 1.18}},
    {"t0": 4.4, "id": "bg4", "tr": "glide", "dur": 1.5, "dim": 0.46, "cam": {"s": 1.55, "x": -150, "y": 260, "r": -0.04}},
    {"t0": 11.6, "id": "bg4", "tr": "glide", "dur": 1.3, "dim": 0.44, "cam": {"s": 1.3, "x": 120, "y": -220, "r": 0.03}},
    {"t0": 19.6, "id": "bg4", "tr": "iris", "dur": 1.1, "dim": 0.5, "cam": {"s": 2.0, "x": 0, "y": 40}},
    {"t0": 27.0, "id": "bg4", "tr": "glide", "dur": 1.4, "dim": 0.5, "cam": {"s": 1.4, "x": 160, "y": 180, "r": 0.05}},
    {"t0": 36.0, "id": "bg4", "tr": "leak", "dur": 1.2, "dim": 0.48, "cam": {"s": 1.12}},
]
EVENTS = [
    (0.25, "pro-air-puff-01", -6, "h1", S),
    (1.05, "pro-air-puff-02", -6, "h2", S),
    (1.85, "pro-brand-tag-minimal", -4, "h3", S),
    (3.05, "pro-shape-pop-02", -6, "hpill", S),
    (4.4, "pro-silk-whoosh-pro-01", -3, "w1", None),
    (5.15, "pro-glide-01", -3, "card_in", None),
    (6.1, "pro-shape-pop-01", -5, "chip1", S),
    (6.35, "pro-shape-pop-02", -5, "chip2", S),
    (6.6, "pro-shape-pop-03", -5, "chip3", S),
    (7.75, "pro-snap-zoom", -4, "zoom", 0.31),
    (8.7, "pro-liquid-morph-01", -5, "morph", S),
    (9.9, "saas-trackpad-click", -2, "play", S),
    (10.85, "pro-glide-02", -4, "card_out", None),
    (11.6, "pro-silk-whoosh-pro-02", -3, "w2", None),
    (12.3, "pro-silk-whoosh-pro-03", -4, "title", None),
    (13.5, "pro-paper-slide", -2, "deck", S),
    (14.95, "pro-rubber-snap", -3, "stretch", 0.72),
    (16.0, "pro-swipe-reveal", -3, "swipe", S),
    (17.2, "pro-shutter-glide", -2, "shutter", S),
    (18.35, "pro-air-puff-01", -4, "puff", S),
    (19.6, "pro-focus-pull", -3, "w3", None),
    (20.35, "pro-hud-scan", -5, "scan", S),
    (22.0, "pro-hud-lock-on", -4, "lock", S),
    (23.65, "pro-data-cascade", -5, "cascade", S),
    (25.1, "pro-tape-rewind", -5, "rewind", S),
    (27.0, "pro-grain-swell", -5, "swell", None),
    (27.0, "pro-soft-sub-drop", -5, "sub", S, {"max_len": 1.4}),
    (28.3, "pro-brand-tag-bright", -4, "tag1", S),
    (30.8, "pro-brand-tag-tech", -4, "tag2", S),
    (33.2, "pro-brand-tag-cinematic", -5, "tag3", S, {"max_len": 2.6}),
    (36.0, "pro-silk-whoosh-pro-01", -4, "w4", None),
    (36.5, "pro-end-card-bloom", -3, "bloom", S),
    (38.9, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.0, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.4, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_Theories*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "PRO MOTION", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -23,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34})
