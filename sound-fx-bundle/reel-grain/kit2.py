"""Mix for the grain reels: the bundle's SFX on their hits over a licensed music bed that ducks under them.

    python3 ../kit2.py mix <reel dir>

The bed (TL["music"]) is levelled to TL["music_lufs"] (default -24 LUFS), faded in and out, and ducked up to
TL["duck_db"] (default 6 dB) under the effects; the whole mix is mastered to -14 LUFS, peaks under -1 dBTP.
"""
import json
import os
import sys

import numpy as np
from scipy import signal

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "reel-kit"))
from kit import SR, load, db, _lufs, _limit  # noqa: E402
from scipy.io import wavfile  # noqa: E402


def mix(reel_dir):
    b = lambda f: os.path.join(reel_dir, "build", f)  # noqa: E731
    tl = json.load(open(b("timeline.json")))
    ns = int(round(tl["dur"] * SR))
    sfx = np.zeros((ns, 2))
    for e in tl["events"]:
        y = load(e["wav"]).astype(float)
        L = int(e["len"] * SR)
        if len(y) > L:
            y = y[:L].copy()
            k = min(int(0.4 * SR), L // 2)
            y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
        i = int(round(e["start"] * SR))
        if i < 0:
            y, i = y[-i:], 0
        j = min(ns, i + len(y))
        sfx[i:j] += y[: j - i] * db(e["gain"])
    bed = np.zeros((ns, 2))
    if tl.get("music"):
        m = load(tl["music"]).astype(float)[:ns]
        bed[: len(m)] = m
        t = np.arange(ns) / SR
        bed *= np.minimum(1, np.minimum(t / 1.2, (tl["dur"] - t) / 2.5))[:, None]
        bed *= db(tl.get("music_lufs", -24) - _lufs(bed, b("_m.wav")))
        env = np.abs(sfx).max(1)
        att, rel = np.exp(-1 / (0.012 * SR)), np.exp(-1 / (0.25 * SR))
        e1 = signal.lfilter([1 - rel], [1, -rel], env)
        e1 = np.maximum(e1, signal.lfilter([1 - att], [1, -att], env))
        duck = db(-tl.get("duck_db", 6) * np.clip(e1 / 0.2, 0, 1))
        bed *= duck[:, None]
    sfx *= db(tl.get("sfx_lufs", -17) - _lufs(sfx, b("_m.wav")))
    out = sfx + bed
    for _ in range(3):
        out = _limit(out * db(-14 - _lufs(out, b("_m.wav"))), -1.0)
    wavfile.write(b("sound.wav"), SR, out.astype(np.float32))
    fps, nf = tl["fps"], int(round(tl["dur"] * tl["fps"]))
    mono, span, lev, prev = sfx.mean(1), int(0.04 * SR), [], 0.0
    for f in range(nf):
        c = int(f / fps * SR)
        s = mono[c:c + span]
        prev = max(min(1.0, float(np.sqrt(np.mean(s ** 2)) * 5) if len(s) else 0), prev * 0.9)
        lev.append(round(prev, 3))
    json.dump({"level": lev}, open(b("meters.json"), "w"), separators=(",", ":"))
    print(f"mixed {len(tl['events'])} sounds + bed at -14 LUFS → {b('sound.wav')}")


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "mix":
        mix(os.path.abspath(sys.argv[2]))
