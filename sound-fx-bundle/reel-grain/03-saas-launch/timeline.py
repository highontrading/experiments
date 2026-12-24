"""SOUND FX grain reel 03: 'Your app deserves to sound expensive.' A premium SaaS product demo in frosted glass:
a cursor drives a control panel, an AI command bar, a notification stack and a revenue card, every move with its
sound from the SaaS & UI Motion and UI Interactions packs. Background bg1 (yellow blur on black), one image, the
camera reframes it per chapter. Music bed: Epidemic Sound, 'Observatory' by Out To The World."""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "reel-kit"))
from kit import build  # noqa: E402

S = "start"
SCENES = [("hook", 0.0, 4.4), ("click", 4.4, 12.0), ("type", 12.0, 20.0), ("notify", 20.0, 28.2),
          ("metrics", 28.2, 36.4), ("end", 36.4, 45.0)]
BGS = [   # one image; the camera keeps the bright yellow off the type and under the frosted panels
    {"t0": 0.0, "id": "bg1", "dim": 0.5, "cam": {"s": 1.3, "x": 200, "y": -300}},
    {"t0": 4.4, "id": "bg1", "tr": "glide", "dur": 1.5, "dim": 0.48, "cam": {"s": 1.6, "x": 200, "y": -350, "r": 0.05}},
    {"t0": 12.0, "id": "bg1", "tr": "glide", "dur": 1.4, "dim": 0.55, "cam": {"s": 1.5, "x": 200, "y": 350, "r": -0.06}},
    {"t0": 20.0, "id": "bg1", "tr": "iris", "dur": 1.1, "dim": 0.57, "cam": {"s": 2.0, "x": 200, "y": -350}},
    {"t0": 28.2, "id": "bg1", "tr": "glide", "dur": 1.4, "dim": 0.5, "cam": {"s": 1.5, "x": 180, "y": -200, "r": 0.07}},
    {"t0": 36.4, "id": "bg1", "tr": "leak", "dur": 1.2, "dim": 0.56, "cam": {"s": 1.25, "x": 200, "y": -350, "r": -0.06}},
]
EVENTS = [
    # hook: the line types itself in glass taps, 'expensive' blooms, the cursor selects it
    (0.1, "saas-glass-tap-01", -7, "h1", S),
    (1.15, "saas-glass-tap-02", -7, "h2", S),
    (2.2, "saas-logo-bloom", -6, "h3", S, {"max_len": 2.0}),
    (3.45, "saas-soft-thock-01", -4, "hsel", S),
    # 01 click: a glass billing panel
    (4.4, "pro-silk-whoosh-pro-01", -4, "w1", None),
    (4.72, "saas-panel-slide", -3, "panel", S),
    (6.2, "saas-glass-swipe", -3, "seg", S),
    (7.3, "saas-trackpad-click", -2, "plan", S),
    (8.4, "saas-glass-toggle-01", -2, "tog", S),
    (9.5, "saas-button-press", -2, "btn", S),
    (10.6, "ui-pop-02", -5, "badge", S),
    # 02 type: an AI command bar
    (12.0, "pro-silk-whoosh-pro-02", -4, "w2", None),
    (12.7, "saas-modal-open", -3, "bar", S),
    (13.5, "saas-soft-keys", -3, "keys", S),
    (15.8, "saas-send", -3, "send", S),
    (17.0, "ui-message-received", -3, "reply", S),
    (18.6, "ui-like", -4, "like", S),
    # 03 notify: the launch lands
    (20.0, "pro-focus-pull", -3, "w3", None),
    (20.8, "saas-notification-01", -5, "n1", S),
    (21.9, "ui-notification-02", -7, "n2", S),
    (23.0, "saas-notification-02", -5, "n3", S),
    (24.2, "saas-morph-02", -4, "morph", S),
    (25.0, "saas-success", -4, "success", S),
    (26.6, "saas-glass-ding", -5, "ding", S, {"max_len": 1.5}),
    # 04 metrics: the revenue card
    (28.2, "pro-silk-whoosh-pro-03", -4, "w4", None),
    (28.62, "saas-drop-in", -2, "card", S),
    (29.5, "saas-number-roll", -3, "roll", S),
    (31.1, "saas-data-ticks", -4, "ticks", S),
    (32.6, "saas-hover", -3, "hover", S),
    (33.3, "saas-loading-shimmer", -4, "shimmer", S),
    # end card
    (36.4, "pro-grain-swell", -5, "w5", None, {"hide_label": True}),
    (36.9, "pro-end-card-bloom", -3, "bloom", S),
    (39.3, "saas-haptic-tick-01", -8, "stats", S, {"hide_label": True}),
    (41.3, "pro-shape-pop-03", -5, "cta", S, {"hide_label": True}),
    (42.7, "pro-follow-tag", -3, "follow", S),
]

if __name__ == "__main__":
    music = glob.glob("/tmp/claude-0/s/571555436849/scratchpad/music/ES_Observatory*.wav")
    build(HERE, SCENES, EVENTS, 45.0, "SAAS & UI", extra={
        "bgs": BGS, "music": music[0] if music else None, "music_lufs": -22,
        "duck_db": 6, "sfx_lufs": -16, "grain": 0.34})
