"""BEAT: a circular sequencer. Six sounds from six packs join ring by ring until the disc plays a full groove."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

BPM, T0 = 110, 0.1
STEP = 60 / BPM / 4
RINGS = [   # name comes from the library; (sound or cycle of sounds, gain, len)
    (["impact-punch-01"], 1, 0.5), (["impact-cinematic-snare-01"], -4, 0.42), (["foley-camera-shutter-01"], -1, 0.3),
    (["typing-mechanical-key-01", "typing-mechanical-key-03"], 0, 0.2), (["saas-glass-tap-01", "saas-glass-tap-02", "saas-glass-tap-03"], 1, 0.45), (["ui-pop-01", "ui-pop-03", "ui-pop-02"], -2, 0.23),
]
K4, KB = "x...x...x...x...", "x..x..x...x..x.."
SN, SH = "....x.......x...", "..x...x...x...x."
KY, K2 = "x.x.x.x.x.x.x.x.", "x.xxx.x.x.xxx.x."
GL, G2 = "x..x..x...x..x..", "x..x..x.x..x..xx"
PO, P2 = "......x.......x.", "...x..x....x..x."
o = "................"
SONG = [
    [K4, o, o, o, o, o], [K4, o, SH, o, o, o], [K4, SN, SH, o, o, o], [KB, SN, SH, KY, o, o],
    [K4, SN, SH, KY, GL, o], [KB, SN, SH, K2, GL, o], [K4, SN, SH, KY, G2, PO], [KB, "....x...", SH[:8], K2[:8], G2[:8], P2[:8]],
    [o, o, o, "............xxxx", GL, o], [K4, SN, SH, K2, G2, P2], [KB, SN, SH, K2, G2, P2], [K4, SN, SH, K2, GL, PO],
    [KB, "....x.......x.xx", SH, K2, G2, P2], [K4, SN, SH, K2, G2, P2], [KB, SN, SH, K2, G2, P2], ["x..x", "....", "..x.", "x.x.", "x..x", "...x"],
]
EVENTS, HITS, cyc = [], [], [0] * 6
for b, bar in enumerate(SONG):
    for r, pat in enumerate(bar):
        for i, c in enumerate(pat):
            if c != "x":
                continue
            ids, gain, ln = RINGS[r]
            sid = ids[cyc[r] % len(ids)]
            cyc[r] += 1
            s = b * 16 + i
            HITS.append((r, s))
            EVENTS.append((T0 + s * STEP, sid, gain, f"h{len(HITS)}", S, {"max_len": ln}))
at = lambda bar, st=0: T0 + (bar * 16 + st) * STEP  # noqa: E731
EVENTS += [(at(7, 8), "meme-record-scratch", 0, "scratch", S), (at(9), "riser-reverse-cymbal-01", -3, "rev", None),
           (at(9), "impact-deep-hit-01", -2, "drop", S, {"max_len": 1.6}), (at(13), "impact-deep-hit-02", -4, "drop2", S, {"max_len": 1.4}),
           (at(15, 4), "riser-tape-stop-01", -1, "stop", S)]

if __name__ == "__main__":
    reel(__file__, "THIS BEAT IS ALL SFX", EVENTS, "saas-logo-bloom", bar="none", hits=HITS, step=STEP, t0=T0,
         rings=["Punch 01", "Cinematic Snare 01", "Camera Shutter 01", "Mechanical Key", "Glass Tap", "Pop"])
