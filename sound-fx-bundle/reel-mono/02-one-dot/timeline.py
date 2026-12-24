"""ONE DOT: a ball crosses a drawn world and every obstacle is one sound from the pack."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

# node: (t, x, y, how the dot arrives, obstacle, sound, gain, anchor, opts)
N = [
    (0.55, 0, 0, "arc", "pad", "impact-thud-01", 1, S), (1.05, 190, -20, "arc", "pad", "saas-glass-tap-01", 1, S),
    (1.45, 350, -60, "arc", "pad", "saas-glass-tap-02", 1, S), (1.85, 510, -100, "arc", "pad", "saas-glass-tap-03", 1, S),
    (2.5, 730, 60, "arc", "spring", "meme-boing-01", -3, S), (3.5, 1010, -250, "arc", "bell", "typing-typewriter-bell", -1, S),
    (4.3, 1230, 90, "arc", "water", "foley-water-drop-01", 2, S), (5.0, 1430, -40, "under", "bubble", "saas-bubble", 2, S),
    (5.7, 1640, -240, "arc", "chute", "meme-slide-whistle-down", -5, S), (6.75, 2080, 90, "slide", "wall", "meme-bonk", -1, S),
    (7.5, 2260, -60, "arc", "switch", "foley-light-switch", 3, S), (8.1, 2460, -110, "arc", "coin", "reward-coin-01", -5, S),
    (8.45, 2590, -150, "arc", "coin", "reward-coin-02", -5, S), (8.8, 2720, -190, "arc", "coin", "reward-coin-03", -5, S),
    (9.75, 2960, 20, "arc", "pipein", "riser-suction-01", -4, None), (10.7, 3330, -20, "pipe", "pipeout", "meme-cork-pop", -1, S),
    (11.8, 3620, -330, "arc", "star", "magic-crystal-ping-01", -3, S),
    (12.75, 3880, 70, "arc", "drum", "impact-punch-01", -1, S), (13.1, 4020, 70, "arc", "drum", "impact-punch-02", -1, S), (13.45, 4160, 70, "arc", "drum", "impact-punch-03", -1, S),
    (14.2, 4400, 60, "arc", "key:F", "typing-mechanical-key-01", 2, S), (14.48, 4510, 60, "arc", "key:X", "typing-mechanical-key-02", 2, S),
    (14.95, 4700, 60, "arc", "key:enter", "typing-enter-key", 1, S), (15.9, 5010, -60, "arc", "portal", "magic-teleport", -5, S),
    (16.9, 5420, -260, "warp", "portal", "ui-pop-02", 0, S), (17.75, 5640, 90, "arc", "band", "pro-rubber-snap", -1, None),
    (18.85, 5950, -240, "arc", "frame", "foley-camera-shutter-02", 1, S), (19.95, 6200, 90, "hang", "anvil", "impact-metal-hit-02", -6, S),
    (20.7, 6420, -20, "arc", "zip", "foley-zipper", 0, S), (21.45, 6860, -20, "slide", "zipend", "pro-air-puff-01", 0, S),
    (22.2, 7080, -20, "arc", "door", "foley-door-knock", 1, S), (23.6, 7400, -200, "arc", "star", "reward-star-collect", -3, S),
    (24.4, 7600, 90, "arc", "ramp", "riser-noise-riser-01", -5, S), (26.4, 8330, -560, "climb", "lip", "pro-air-puff-02", -2, S),
    (27.75, 8760, 100, "arc", "ground", "impact-cinematic-boom-01", -1, None), (28.75, 8900, 100, "arc", "tick", "saas-haptic-tick-01", 2, S),
    (29.1, 8960, 100, "arc", "tick", "saas-haptic-tick-02", 1, S), (29.35, 9000, 100, "arc", "tick", "saas-haptic-tick-01", 0, S),
    (30.15, 9240, 100, "roll", "edge", "whoosh-fly-by-01", -6, S), (31.9, 9560, 330, "fall", "hoop", "reward-achievement", -3, S),
]
EVENTS = [(n[0], n[5], n[6], f"n{i}", n[7], {"max_len": 2.2}) for i, n in enumerate(N)]

if __name__ == "__main__":
    reel(__file__, f"ONE DOT. {len(N)} SOUNDS", EVENTS, "pro-brand-tag-bright", nodes=[n[:5] for n in N])
