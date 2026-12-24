"""SOUND FX grain reel 07: 'Make every win feel like a win.' Rewards and gamified UI on frosted glass over the
golden star spiral: coins counted, an XP bar levelling up, an achievement unlocking, a payment landing.
Shows the Rewards & Game pack (reward-*). Music bed: Epidemic Sound, 'ko' by Karl Flykt."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("collect", 4.4, 12.2), ("level", 12.2, 20.0), ("unlock", 20.0, 28.2),
          ("paid", 28.2, 36.4), ("end", 36.4, 45.0)]
BGS = [   # one image (bright yellow spiral), dimmed hard; the camera travels along the spiral per chapter
    {"t0": 0.0, "id": "bg2", "dim": 0.52, "cam": {"s": 1.25, "x": 0, "y": 40}},
    {"t0": 4.4, "id": "bg2", "tr": "glide", "dur": 1.5, "dim": 0.5, "cam": {"s": 1.7, "x": -160, "y": -280, "r": -0.04}},
    {"t0": 12.2, "id": "bg2", "tr": "glide", "dur": 1.4, "dim": 0.52, "cam": {"s": 2.1, "x": 60, "y": 120, "r": 0.05}},
    {"t0": 20.0, "id": "bg2", "tr": "iris", "dur": 1.1, "dim": 0.53, "cam": {"s": 1.45, "x": 150, "y": 300, "r": -0.02}},
    {"t0": 28.2, "id": "bg2", "tr": "leak", "dur": 1.2, "dim": 0.53, "cam": {"s": 1.6, "x": -120, "y": 200, "r": 0.06}},
    {"t0": 36.4, "id": "bg2", "tr": "glide", "dur": 1.4, "dim": 0.54, "cam": {"s": 1.15, "r": 0.0}},
]
EVENTS = [
    # hook
    (0.15, "reward-bonus-pickup-01", -9, "h1", S),
    (1.3, "reward-point-ding-01", -8, "h2", S),
    (2.35, "reward-star-collect", -6, "h3", S),
    (3.45, "pro-shape-pop-02", -6, "hpill", S),
    # 01 collect
    (4.4, "pro-silk-whoosh-pro-01", -3, "w1", None),
    (5.1, "pro-glide-01", -4, "card_in", None),
    (6.0, "reward-coin-01", -5, "c1", S),
    (6.75, "reward-coin-02", -5, "c2", S),
    (7.5, "reward-coin-03", -5, "c3", S),
    (8.4, "reward-bonus-pickup-02", -5, "bonus", S),
    (9.3, "reward-coin-shower", -5, "shower", S),
    (11.45, "pro-glide-02", -6, "card_out", None),
    # 02 level up
    (12.2, "pro-focus-pull", -3, "w2", None),
    (13.0, "pro-shape-pop-01", -5, "xp_in", S),
    (13.85, "reward-counter-ticks", -4, "ticks", S),
    (15.95, "reward-level-up-01", -3, "lvl", S),
    (17.4, "reward-point-ding-02", -6, "perk", S),
    (18.6, "saas-button-press", -3, "claim", S),
    # 03 unlock
    (20.0, "pro-silk-whoosh-pro-02", -3, "w3", None),
    (20.75, "reward-achievement", -4, "badge", S),
    (23.65, "reward-star-collect", -5, "star", S),
    (25.05, "reward-gem-collect", -5, "gem", S),
    (26.45, "reward-bonus-pickup-01", -5, "bolt", S),
    (27.25, "pro-shape-pop-03", -6, "set", S),
    # 04 paid
    (28.2, "pro-grain-swell", -5, "swell", None),
    (29.0, "reward-payment-received", -4, "pay", S),
    (31.0, "reward-cash-register", -4, "till", S),
    (33.3, "reward-combo-chime", -4, "combo", S),
    (35.3, "pro-air-puff-02", -6, "fold", S),
    # end
    (36.4, "pro-silk-whoosh-pro-03", -4, "w4", None),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_ko*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "REWARDS", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34, "dim_rgb": "52,22,0"})
