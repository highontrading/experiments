"""Mix the minimal reel: each bundle sound alone on its hit over a barely-there room tone. No music.
Master -16 LUFS (dynamic, ASMR-close) under -1.5 dBTP. Writes build/sound.wav and build/meters.json."""
import json
import os
import subprocess

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d

from timeline import load, BUNDLE

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "build", "timeline.json")))
SR = 48000
NS = int(round(TL["dur"] * SR))
LOUD = -16.0


def db(x):
    return 10 ** (x / 20)


def place(out, y, t, g):
    i = int(round(t * SR))
    if i < 0:
        y, i = y[-i:], 0
    j = min(len(out), i + len(y))
    out[i:j] += y[: j - i] * g


def lufs(x):
    tmp = os.path.join(HERE, "build", "_m.wav")
    wavfile.write(tmp, SR, x.astype(np.float32))
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", tmp, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                       capture_output=True, text=True)
    os.unlink(tmp)
    return float(r.stderr.rsplit("I:", 1)[1].split("LUFS")[0])


def limit(x, ceiling_db=-1.5):
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(1).reshape(-1, 4).max(1)[: len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    gn = minimum_filter1d(np.minimum(1.0, db(ceiling_db) / np.maximum(pk, 1e-9)), size=481)
    a = np.exp(-1 / (0.12 * SR))
    sm = signal.lfilter([1 - a], [1, -a], gn - 1) + 1
    return x * minimum_filter1d(np.minimum(gn, sm), size=97)[:, None]


def main():
    mix = np.zeros((NS, 2))
    for e in TL["events"]:
        _, y = load(e["wav"])
        y = y.astype(float)
        L = int(e["len"] * SR)
        if len(y) > L:
            y = y[:L].copy()
            k = min(int(0.5 * SR), L // 2)
            y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
        place(mix, y, e["start"], db(e["gain"]))
    # room tone: the bundle's seamless loop, tiled, far under everything, fading in and out
    _, rt = load(os.path.join(BUNDLE, "10 Foley & Ambience", "WAV", "Room Tone.wav"))
    bed = np.tile(rt, (NS // len(rt) + 1, 1))[:NS].astype(float)
    fade = np.minimum(1, np.minimum(np.arange(NS) / (1.5 * SR), (NS - np.arange(NS)) / (2.0 * SR)))
    mix += bed * fade[:, None] * db(-30)
    first = lufs(mix)
    for _ in range(3):
        mix = limit(mix * db(LOUD - lufs(mix)))
    wavfile.write(os.path.join(HERE, "build", "sound.wav"), SR, mix.astype(np.float32))

    fps = TL["fps"]
    nf = int(round(TL["dur"] * fps))
    mono = mix.mean(1)
    span = int(0.04 * SR)
    scope, lev = [], []
    prev = 0.0
    for f in range(nf):
        c = int(f / fps * SR)
        s = np.pad(mono[c:c + span], (0, max(0, span - len(mono[c:c + span]))))
        scope.append([int(np.clip(v * 3, -1, 1) * 100) for v in s[:: span // 160][:160]])
        rms = np.sqrt(np.mean(s ** 2)) * 6
        prev = max(min(1.0, rms), prev * 0.9)
        lev.append(round(prev, 3))
    json.dump({"scope": scope, "level": lev}, open(os.path.join(HERE, "build", "meters.json"), "w"), separators=(",", ":"))
    print(f"sound.wav ({first:.1f} LUFS raw → {LOUD:g}), meters for {nf} frames")


if __name__ == "__main__":
    main()
