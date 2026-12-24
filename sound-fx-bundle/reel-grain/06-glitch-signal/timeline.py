"""SOUND FX grain reel 06: 'Signal found.' A tech / glitch reel for the Glitch & Digital pack: a receiver boots,
a headline breaks into RGB-split bands and resolves, a terminal hunts for a signal, then the signal is lost and the
screen powers down to a dot. Background: bg3 (halftone stars). Music bed: Epidemic Sound, 'Moon Traffic'."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("boot", 4.4, 12.2), ("glitch", 12.2, 20.2), ("stream", 20.2, 28.2),
          ("lost", 28.2, 36.4), ("end", 36.4, 45.0)]
BGS = [   # one image, framed differently per chapter; the camera glides between framings
    {"t0": 0.0, "id": "bg3", "dim": 0.3, "cam": {"s": 1.25, "x": 40, "y": 120}},
    {"t0": 4.4, "id": "bg3", "tr": "glide", "dur": 1.5, "dim": 0.26, "cam": {"s": 2.2, "x": -100, "y": 120, "r": -0.05}},
    {"t0": 12.2, "id": "bg3", "tr": "blur", "dur": 1.1, "dim": 0.3, "cam": {"s": 1.9, "x": -180, "y": 300, "r": 0.05}},
    {"t0": 20.2, "id": "bg3", "tr": "glide", "dur": 1.4, "dim": 0.34, "cam": {"s": 2.0, "x": 60, "y": 330, "r": -0.02}},
    {"t0": 28.2, "id": "bg3", "tr": "iris", "dur": 1.1, "dim": 0.36, "cam": {"s": 1.3, "x": -120, "y": 60, "r": 0.06}},
    {"t0": 36.4, "id": "bg3", "tr": "glide", "dur": 1.4, "dim": 0.34, "cam": {"s": 1.9, "x": -140, "y": 40, "r": 0.03}},
]
EVENTS = [
    # hook: words come out of the static
    (0.1, "glitch-static-burst-01", -12, "h1", S),
    (1.45, "glitch-bitcrush-zap-01", -10, "h2", S),
    (2.3, "glitch-byte-blips-01", -9, "h3", S),
    (3.35, "pro-shape-pop-02", -6, "hpill", S),
    # 01 boot
    (4.4, "pro-silk-whoosh-pro-01", -4, "w1", None),
    (5.0, "glitch-power-up", -5, "power", S),
    (7.25, "glitch-hologram-on", -5, "holo", S),
    (9.05, "glitch-scan-beep", -5, "scan", S),
    (10.9, "pro-data-cascade", -6, "cascade", S),
    # 02 glitch
    (12.2, "pro-silk-whoosh-pro-02", -4, "w2", None),
    (13.55, "glitch-glitch-burst-01", -5, "gb1", S),
    (14.5, "glitch-data-stutter-01", -5, "st1", S),
    (15.45, "glitch-bitcrush-zap-02", -6, "zap1", S),
    (16.35, "glitch-glitch-burst-03", -5, "gb2", S),
    (17.45, "glitch-data-stutter-02", -5, "st2", S),
    (18.35, "glitch-glitch-burst-02", -5, "gb3", S),
    (19.05, "pro-shape-pop-01", -6, "gpill", S),
    # 03 stream
    (20.2, "pro-silk-whoosh-pro-03", -4, "w3", None),
    (20.95, "pro-glide-01", -5, "term_in", None),
    (21.5, "glitch-data-stream", -6, "stream", S),
    (24.35, "glitch-digital-error-01", -8, "err", S),
    (25.25, "glitch-byte-blips-02", -8, "retry", S),
    (26.2, "pro-hud-lock-on", -5, "lock", S),
    # 04 lost
    (28.2, "pro-grain-swell", -6, "w4", None),
    (28.85, "glitch-static-burst-02", -9, "static", S),
    (30.35, "glitch-interference", -8, "interf", S),
    (32.05, "glitch-signal-loss", -6, "loss", S),
    (33.35, "glitch-power-down", -5, "pdown", S),
    # end
    (36.4, "pro-silk-whoosh-pro-01", -4, "w5", None),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_Moon Traffic*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "GLITCH", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34})
