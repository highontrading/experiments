"""@ideabro.space grain reel: 'Sounds from another space'. A cosmic, ASMR-smooth walk through the SaaS & UI and
Pro Motion sounds on frosted glass over drifting, grainy galaxy backgrounds.
Music bed: Epidemic Sound, 'Snowbrain' by Shiruky (45 s edit)."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("orbit", 4.4, 12.6), ("constellation", 12.6, 20.6), ("gravity", 20.6, 28.6),
          ("tags", 28.6, 36.4), ("end", 36.4, 45.0)]
BGS = [   # one image, framed differently per chapter; the camera glides between framings
    {"t0": 0.0, "id": "bg5", "dim": 0.5, "cam": {"s": 2.1, "x": 0, "y": 0}},
    {"t0": 4.4, "id": "bg5", "tr": "glide", "dur": 1.6, "dim": 0.34, "cam": {"s": 1.2, "r": 0.06}},
    {"t0": 12.6, "id": "bg5", "tr": "glide", "dur": 1.3, "dim": 0.4, "cam": {"s": 1.6, "x": -170, "y": -300, "r": -0.05}},
    {"t0": 20.6, "id": "bg5", "tr": "iris", "dur": 1.0, "dim": 0.45, "cam": {"s": 1.45, "x": 140, "y": 330}},
    {"t0": 28.6, "id": "bg5", "tr": "leak", "dur": 1.2, "dim": 0.4, "cam": {"s": 1.25, "x": 0, "y": -120, "r": 0.03}},
    {"t0": 36.4, "id": "bg5", "tr": "glide", "dur": 1.4, "dim": 0.48, "cam": {"s": 1.15, "r": -0.02}},
]
EVENTS = [
    (0.05, "saas-glass-tap-01", -8, "h1", S),
    (2.0, "pro-brand-tag-minimal", -4, "h2", S),
    (3.3, "saas-glass-tap-02", -7, "hpill", S),
    (4.4, "pro-focus-pull", -3, "w1", None),
    (5.15, "pro-glide-01", -4, "dial_in", None),
    (6.2, "saas-glass-toggle-01", -2, "toggle", S),
    (7.2, "saas-picker-scroll", -2, "picker", S),
    (9.2, "saas-slider-drag", -3, "slider", S),
    (10.4, "pro-shape-pop-02", -5, "planet1", S),
    (10.65, "pro-shape-pop-03", -5, "planet2", S),
    (11.55, "pro-liquid-morph-02", -5, "shrink", S),
    (12.6, "pro-silk-whoosh-pro-03", -4, "w2", None),
    (13.7, "saas-glass-tap-01", -4, "s1", S),
    (14.3, "saas-glass-tap-02", -4, "s2", S),
    (14.9, "saas-glass-tap-03", -4, "s3", S),
    (15.5, "saas-glass-tap-02", -4, "s4", S),
    (16.1, "pro-shape-pop-01", -5, "s5", S),
    (17.0, "pro-hud-lock-on", -4, "lock", S),
    (18.9, "pro-data-cascade", -5, "cascade", S),
    (20.6, "pro-glide-02", -4, "w3", None),
    (20.6, "pro-soft-sub-drop", -6, "sub", S, {"max_len": 1.4}),
    (21.4, "pro-liquid-morph-01", -5, "planet", S),
    (22.6, "saas-magnet-snap", -2, "moon", S),
    (23.8, "saas-drop-in", -2, "chipdrop", S),
    (25.0, "saas-modal-open", -3, "modal", S),
    (26.4, "saas-notification-02", -5, "notif", S),
    (27.6, "saas-modal-close", -3, "close", S),
    (28.6, "pro-grain-swell", -5, "swell", None),
    (28.6, "pro-spark-hit", -5, "spark", S),
    (29.8, "pro-brand-tag-warm", -4, "tag1", S),
    (32.2, "pro-brand-tag-playful", -4, "tag2", S),
    (34.1, "pro-brand-tag-bright", -4, "tag3", S),
    (36.4, "pro-silk-whoosh-pro-01", -4, "w4", None),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_Snowbrain*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "SPACE", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.36})
