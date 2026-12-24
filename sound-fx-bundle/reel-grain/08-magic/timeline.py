"""SOUND FX grain reel 08: 'Add a little magic.' The Magic & Sparkle pack, shown as light: four-point stars bloom
on every sparkle, a wand unveils a word, a spell rings out and a gem catches the shine, over a violet-and-teal
aurora. Music bed: Epidemic Sound, 'Vapor' by Ben Elson (45 s edit)."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("sparkle", 4.4, 12.0), ("reveal", 12.0, 19.6), ("spell", 19.6, 27.6),
          ("shine", 27.6, 36.4), ("end", 36.4, 45.0)]
BGS = [   # one aurora, framed differently per chapter; the camera glides between framings
    {"t0": 0.0, "id": "bg8", "dim": 0.3, "cam": {"s": 1.6, "x": 0, "y": 60, "r": 0.02}},
    {"t0": 4.4, "id": "bg8", "tr": "glide", "dur": 1.5, "dim": 0.26, "cam": {"s": 1.25, "x": -120, "y": -180, "r": -0.04}},
    {"t0": 12.0, "id": "bg8", "tr": "glide", "dur": 1.4, "dim": 0.36, "cam": {"s": 1.7, "x": 150, "y": 240, "r": 0.03}},
    {"t0": 19.6, "id": "bg8", "tr": "iris", "dur": 1.1, "dim": 0.34, "cam": {"s": 2.0, "x": -40, "y": -300, "r": 0.0}},
    {"t0": 27.6, "id": "bg8", "tr": "glide", "dur": 1.5, "dim": 0.28, "cam": {"s": 1.4, "x": -160, "y": 110, "r": 0.05}},
    {"t0": 36.4, "id": "bg8", "tr": "blur", "dur": 1.2, "dim": 0.32, "cam": {"s": 1.15, "x": 0, "y": 0, "r": -0.02}},
]
EVENTS = [
    # hook: "Add a little / magic."
    (0.3, "magic-twinkle-01", -6, "h1", S),
    (1.55, "magic-sparkle-03", -5, "h2", S),
    (3.0, "pro-shape-pop-02", -7, "hpill", S),
    # 01 Sparkle: stars bloom in a glass window
    (4.4, "whoosh-silk-swish", -5, "w1", None),
    (5.3, "magic-sparkle-01", -4, "sp1", S),
    (6.5, "magic-sparkle-02", -4, "sp2", S),
    (7.7, "magic-twinkle-01", -4, "tw1", S),
    (8.5, "magic-twinkle-02", -4, "tw2", S),
    (9.4, "magic-sparkle-03", -4, "sp3", S),
    (10.15, "magic-glitter-rise", -4, "rise", S),
    # 02 Reveal: a veiled card, a wand, a word
    (12.0, "whoosh-air-whoosh-02", -6, "w2", None),
    (12.75, "pro-glide-01", -6, "card_in", None),
    (13.4, "magic-wand-swish-01", -3, "wand", S),
    (14.4, "magic-magic-reveal-01", -3, "reveal", S),
    (16.55, "magic-twinkle-02", -5, "tittle", S),
    (17.3, "magic-chime-swell", -4, "chime", S),
    # 03 Spell: dust, a ring of light, a poof, an orb that teleports
    (19.6, "whoosh-reverse-whoosh-01", -5, "w3", None),
    (20.3, "magic-fairy-dust", -3, "dust", S),
    (22.7, "magic-spell-cast", -3, "spell", S),
    (25.0, "magic-poof", -3, "poof", S),
    (25.95, "magic-teleport", -4, "tele", S),
    (27.0, "magic-twinkle-01", -7, "land", S),
    # 04 Shine: a gem's facets, a title that shines, a bell tree
    (27.6, "pro-silk-whoosh-pro-02", -5, "w4", None),
    (28.5, "magic-crystal-ping-01", -5, "ping1", S, {"max_len": 2.6}),
    (29.3, "magic-crystal-ping-02", -5, "ping2", S, {"max_len": 2.6}),
    (30.1, "magic-crystal-ping-01", -5, "ping3", S, {"max_len": 2.6}),
    (31.5, "magic-ethereal-shine", -3, "shine", S),
    (33.4, "magic-bell-tree", -4, "bell", S),
    # end card
    (36.4, "pro-silk-whoosh-pro-03", -5, "w5", None),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_Vapor*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "MAGIC", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34})
