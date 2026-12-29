"""Build + mix for the white voiceover reels.

    python3 timeline.py               -> build/timeline.json  (words at their placed times + sound events)
    python3 ../white.py mix <reel>    -> build/sound.wav + build/meters.json   (voice on top, bundle SFX around it)
"""
import json
import os
import sys

import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "reel-kit"))
import kit  # noqa: E402

SR, S = kit.SR, "start"


def place(n, segs):
    """segs: [(first word, last word, new start)]. Returns the words at their new times and the cuts for the mix."""
    src = json.load(open(f"{HERE}/vo/{n}.json"))
    words, cuts = [], []
    for k, (a, b, t) in enumerate(segs):
        off = t - src[a][1]
        lo = 0.0 if a == 0 else (src[a - 1][2] + src[a][1]) / 2
        hi = src[b][2] + 0.25 if b == len(src) - 1 else (src[b][2] + src[b + 1][1]) / 2
        cuts.append([round(lo, 3), round(hi, 3), round(lo + off, 3)])
        words += [[w, round(s + off, 3), round(e + off, 3)] for w, s, e in src[a:b + 1]]
    assert len(words) == len(src), (len(words), len(src))
    return words, cuts


def reel(file, n, segs, events, dur, accent, **extra):
    words, cuts = place(n, segs)
    ev = events([w[1] for w in words]) if callable(events) else events
    kit.build(os.path.dirname(os.path.abspath(file)), [("main", 0.0, dur)], sorted(ev, key=lambda e: e[0]), dur, "",
              extra={"words": words, "vo": f"{HERE}/vo/{n}.mp3", "cuts": cuts, "accent": accent, **extra})


def mix(reel_dir):
    b = lambda f: os.path.join(reel_dir, "build", f)  # noqa: E731
    tl = json.load(open(b("timeline.json")))
    ns = int(tl["dur"] * SR)
    src, vo, sfx = kit.load(tl["vo"]).astype(float), np.zeros((ns, 2)), np.zeros((ns, 2))
    for lo, hi, t in tl["cuts"]:
        y = src[int(lo * SR):int(hi * SR)].copy()
        k = min(int(0.02 * SR), len(y) // 4)
        y[:k] *= np.linspace(0, 1, k)[:, None]
        y[-k:] *= np.linspace(1, 0, k)[:, None]
        i = max(0, int(t * SR))
        y = y[:ns - i]
        vo[i:i + len(y)] += y
    for e in tl["events"]:
        y = kit.load(e["wav"]).astype(float)[: int(e["len"] * SR)].copy()
        k = min(int(0.3 * SR), len(y) // 2)
        y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
        i = int(e["start"] * SR)
        if i < 0:
            y, i = y[-i:], 0
        y = y[: ns - i]
        sfx[i:i + len(y)] += y * kit.db(e["gain"])
    vo *= kit.db(-15 - kit._lufs(vo, b("_m.wav")))
    env = np.abs(vo).max(1)
    a = np.exp(-1 / (0.09 * SR))
    from scipy.signal import lfilter
    duck = kit.db(-3.5 * np.clip(lfilter([1 - a], [1, -a], env) / 0.08, 0, 1))
    out = vo + sfx * duck[:, None]
    for _ in range(3):
        out = kit._limit(out * kit.db(-14 - kit._lufs(out, b("_m.wav"))), -2.2)
    wavfile.write(b("sound.wav"), SR, out.astype(np.float32))
    lev, prev, m = [], 0.0, sfx.mean(1)
    for f in range(int(tl["dur"] * tl["fps"])):
        s = m[int(f / tl["fps"] * SR):][: int(0.04 * SR)]
        prev = max(min(1.0, float(np.sqrt(np.mean(s ** 2)) * 8) if len(s) else 0), prev * 0.88)
        lev.append(round(prev, 3))
    json.dump({"level": lev}, open(b("meters.json"), "w"))
    print("mixed", len(tl["events"]), "sounds under the voice; voice-to-SFX", round(kit._lufs(vo, b("_m.wav")) - kit._lufs(sfx, b("_m.wav")), 1), "LU")


if __name__ == "__main__":
    if sys.argv[1:2] == ["mix"]:
        mix(os.path.abspath(sys.argv[2]))
