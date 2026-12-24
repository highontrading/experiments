"""SOUND FX grain reel 10: 'Comedy is timing.' The Meme & Reaction pack, played straight: premium, minimal glass,
and every joke lands on the beat. A thin edit ruler under each chapter shows the hits arriving on time.
Music bed: Epidemic Sound, 'Trust Me I Got This' by Stationary Sign (45 s edit)."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
HIDE = {"hide_label": True}
SCENES = [("hook", 0.0, 4.4), ("bounce", 4.4, 12.0), ("quiz", 12.0, 19.8), ("slide", 19.8, 27.8),
          ("tada", 27.8, 36.4), ("end", 36.4, 45.0)]
BGS = [   # one liquid image, framed differently per chapter; the camera glides between framings
    {"t0": 0.0, "id": "bg10", "dim": 0.46, "cam": {"s": 1.3, "x": 0, "y": 0}},
    {"t0": 4.4, "id": "bg10", "tr": "glide", "dur": 1.5, "dim": 0.5, "cam": {"s": 1.75, "x": -150, "y": 250, "r": -0.04}},
    {"t0": 12.0, "id": "bg10", "tr": "glide", "dur": 1.3, "dim": 0.46, "cam": {"s": 1.35, "x": 160, "y": -220, "r": 0.03}},
    {"t0": 19.8, "id": "bg10", "tr": "iris", "dur": 1.1, "dim": 0.5, "cam": {"s": 2.1, "x": 0, "y": 80}},
    {"t0": 27.8, "id": "bg10", "tr": "leak", "dur": 1.2, "dim": 0.5, "cam": {"s": 1.5, "x": 120, "y": 300, "r": 0.05}},
    {"t0": 36.4, "id": "bg10", "tr": "glide", "dur": 1.4, "dim": 0.54, "cam": {"s": 1.15, "x": 0, "y": -60, "r": -0.02}},
]
EVENTS = [
    # hook: "Comedy is ..." waits, then "timing." drops in late and bonks onto the line
    (0.15, "pro-air-puff-01", -7, "h1", S, HIDE),
    (2.45, "meme-bonk", -4, "hbonk", S),
    (3.4, "pro-shape-pop-02", -6, "hpill", S, HIDE),
    (4.4, "pro-silk-whoosh-pro-01", -4, "w1", None),
    # 01 bounce: a glass ball drops, boings, bloops to rest, gets squeezed (squeak, then honk) and zips off
    (5.75, "meme-boing-01", -4, "b1", S),
    (6.75, "meme-boing-02", -4, "b2", S),
    (7.45, "meme-bloop", -4, "b3", S),
    (8.55, "meme-squeak", -3, "squeak", S),
    (9.35, "meme-honk", -6, "honk", S),
    (10.45, "meme-zip", -3, "zip", S),
    (12.0, "pro-silk-whoosh-pro-02", -4, "w2", None),
    # 02 quiz: wrong answer buzzes and shakes, the right one lights up, rimshot
    (12.75, "pro-glide-01", -5, "card_in", None),
    (13.95, "saas-trackpad-click", -4, "clickA", S, HIDE),
    (14.2, "meme-wrong-buzzer", -6, "buzz", S),
    (15.55, "saas-trackpad-click", -4, "clickB", S, HIDE),
    (15.8, "meme-correct", -5, "correct", S),
    (17.55, "meme-rimshot", -4, "rim", S),
    (19.25, "pro-glide-02", -6, "card_out", None),
    (19.8, "whoosh-air-whoosh-01", -5, "w3", None),
    # 03 slide: the hype gauge rises and deflates, a record scratch rewinds the headline, the gauge goes woozy
    (20.55, "pro-paper-slide", -5, "dial_in", S, HIDE),
    (21.15, "meme-slide-whistle-up", -6, "up", S),
    (22.85, "meme-slide-whistle-down", -6, "down", S),
    (24.05, "pro-air-puff-02", -7, "nowhere", S, HIDE),
    (25.0, "meme-record-scratch", -4, "scratch", S),
    (25.95, "meme-wobble", -6, "wobble", S),
    (27.8, "pro-silk-whoosh-pro-03", -4, "w4", None),
    # 04 ta-da: wait for it ... the cork pops, ta-da, and then the empty beat: crickets
    (28.35, "pro-air-puff-01", -7, "wait", S, HIDE),
    (29.75, "meme-cork-pop", -5, "cork", S),
    (31.05, "meme-ta-da", -5, "tada", S),
    (33.15, "pro-shape-pop-01", -7, "empty", S, HIDE),
    (33.55, "meme-crickets", -4, "crickets", S, {"max_len": 2.8}),
    # end card
    (36.4, "pro-silk-whoosh-pro-01", -4, "w5", None),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_Trust Me I Got This*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "MEME & FUN", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34})
