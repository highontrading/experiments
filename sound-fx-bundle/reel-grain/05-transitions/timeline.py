"""SOUND FX grain reel 05: 'Cut. Glide. Land.' Cinematic transitions for editors: glass clip frames fly past the
camera, a riser charges a glass meter into a boom, a sub drop slams the frame and a tape stop halts the type, then a
reverse cymbal sucks into the final reveal under a trailer braam. Shows the Whooshes & Transitions, Risers & Builds
and Impacts & Hits packs over sunlit orange water (bg7). Music bed: Epidemic Sound, 'The Night Is Ours'."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("whoosh", 4.4, 12.2), ("rise", 12.2, 20.0), ("drop", 20.0, 28.2),
          ("reveal", 28.2, 36.4), ("end", 36.4, 45.0)]
BGS = [   # one image; the camera works hard here: glides, a zoom-through, a slow push into the boom, an iris, a leak
    {"t0": 0.0, "id": "bg7", "dim": 0.5, "cam": {"s": 1.55, "x": -170, "y": 260, "r": -0.03}},
    {"t0": 4.4, "id": "bg7", "tr": "glide", "dur": 1.5, "dim": 0.48, "cam": {"s": 1.25, "x": 190, "y": -280, "r": 0.05}},
    {"t0": 12.2, "id": "bg7", "tr": "glide", "dur": 1.2, "focus": 0.8, "dim": 0.5, "cam": {"s": 1.75, "x": -60, "y": 160, "r": -0.02}},
    {"t0": 15.3, "id": "bg7", "tr": "glide", "dur": 3.2, "focus": 0.2, "dim": 0.52, "cam": {"s": 2.15, "x": -90, "y": 200, "r": 0.035}},
    {"t0": 20.0, "id": "bg7", "tr": "iris", "dur": 1.0, "dim": 0.5, "cam": {"s": 1.35, "x": -190, "y": 320, "r": -0.06}},
    {"t0": 28.2, "id": "bg7", "tr": "leak", "dur": 1.2, "dim": 0.5, "cam": {"s": 1.6, "x": 150, "y": -330, "r": 0.03}},
    {"t0": 36.4, "id": "bg7", "tr": "glide", "dur": 1.4, "dim": 0.52, "cam": {"s": 1.15, "x": 0, "y": 60, "r": 0}},
]
EVENTS = [
    # hook: Cut. Glide. Land.
    (0.15, "whoosh-swipe-02", -5, "h_cut", S),
    (1.45, "whoosh-silk-swish", -4, "h_glide", None),
    (2.45, "impact-text-slam-01", -4, "h_land", S),
    (3.3, "riser-uplifter-02", -7, "h_pill", S),
    # 01 Whoosh: frames fly past the camera, a filmstrip swishes, a word whips in on a swipe, a frame spins
    (4.4, "whoosh-air-whoosh-01", -4, "w1", None),
    (5.4, "whoosh-fly-by-01", -3, "fly1", None),
    (6.75, "whoosh-fly-by-02", -3, "fly2", None),
    (7.75, "whoosh-fast-swish-01", -4, "sw1", S),
    (8.55, "whoosh-fast-swish-02", -4, "sw2", S),
    (9.35, "whoosh-fast-swish-03", -4, "sw3", S),
    (10.15, "whoosh-swipe-01", -3, "swipe", S),
    (11.2, "whoosh-spin-whoosh", -4, "spin", None),
    # 02 Rise: zoom through the frame, a riser charges the ring, a boom lands the title
    (12.2, "whoosh-zoom-01", -3, "w2", None),
    (12.9, "riser-noise-riser-02", -5, "riser", S),
    (16.95, "impact-cinematic-boom-01", -3, "boom", S, {"max_len": 3.0}),
    (18.7, "riser-downlifter-01", -8, "down", S, {"max_len": 1.8}),
    # 03 Drop: sub drop slams the frame, tape stop halts the type, tape start spins it up, a slam ends it
    (20.0, "whoosh-deep-sub-whoosh-01", -4, "w3", None),
    (20.9, "impact-sub-drop-01", -3, "sub", S, {"max_len": 1.6}),
    (22.1, "impact-punch-01", -5, "slow", S),
    (23.3, "riser-tape-stop-01", -3, "tstop", S),
    (25.0, "riser-tape-start", -3, "tstart", S),
    (26.9, "impact-slam-01", -4, "slam", S),
    # 04 Reveal: a reverse cymbal sucks the doors shut, they burst open on a braam
    (28.2, "whoosh-reverse-whoosh-01", -4, "w4", None),
    (30.4, "riser-reverse-cymbal-02", -4, "cym", None),
    (30.4, "impact-trailer-braam-01", -4, "braam", S, {"max_len": 4.6}),
    (32.2, "impact-thud-01", -4, "p1", S),
    (32.9, "impact-thud-02", -4, "p2", S),
    (33.6, "impact-punch-03", -6, "p3", S),
    # end
    (36.4, "whoosh-air-whoosh-02", -5, "w5", None),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_The Night Is Ours*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "TRANSITIONS", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34, "dim_rgb": "44,12,0"})
