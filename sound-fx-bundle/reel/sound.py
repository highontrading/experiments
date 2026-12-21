"""Mix the reel's audio from build/timeline.json: the bundle's own WAVs on their hits, a quiet 120 BPM bed that
ducks under them, -14 LUFS master. Also writes build/meters.json (per-frame spectrum + scope) for the picture."""
import json
import os
import subprocess
import sys

import numpy as np
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "engine"))
from synth import (SR, N, T, sine, saw, lp, hp, bp, white, perc, sat, sweep, glide, varispeed, hz, adsr,  # noqa: E402
                   reverb, widen, st)
from kit import kick, hat  # noqa: E402
from timeline import load  # noqa: E402

TL = json.load(open(os.path.join(HERE, "build", "timeline.json")))
DUR = TL["dur"]
NS = N(DUR)


def db(x):
    return 10 ** (x / 20)


def place(out, y, t, g=1.0):
    i = N(t) if t > 0 else 0
    if t < 0:
        y = y[N(-t):]
    j = min(len(out), i + len(y))
    out[i:j] += y[: j - i] * g


def bed(rng):
    """Minimal tech-house pulse in A minor: kick on the beat, hats off the beat, plucked bass, airy pad."""
    b0, b1 = TL["bed"]["from"], TL["bed"]["to"]
    beat = TL["beat"]
    out = np.zeros((NS, 2))
    drums = np.zeros((NS, 2))
    k = st(lp(kick(0.4, 140, 50, 0.16), 2500))
    h = hat(rng, 0.09, 0.018)
    t, n = b0, 0
    while t < b1 - 0.01:
        place(drums, k, t, 0.9)
        place(drums, st(h) * np.array([0.8, 1.0]), t + beat / 2, 0.22)
        if n % 4 == 3:
            place(drums, st(hat(rng, 0.09, 0.03)) * np.array([1.0, 0.8]), t + beat * 0.75, 0.12)
        t += beat
        n += 1
    roots = [45, 41, 48, 43]  # A F C G
    bass = np.zeros(NS)
    pad = np.zeros(NS)
    bar = beat * 4
    for i in range(int((b1 - b0) / bar) + 1):
        t0 = b0 + i * bar
        if t0 >= b1:
            break
        r = roots[i % 4]
        for s16 in (0, 3, 6, 8, 11, 14):
            tt = t0 + s16 * beat / 4
            if tt >= b1:
                break
            m = N(0.22)
            note = (saw(hz(r - 12), m) * 0.6 + sine(hz(r - 12), m)) * perc(m, 0.09, 0.003)
            bass[N(tt):N(tt) + m] += lp(note, 700)[: len(bass[N(tt):N(tt) + m])] * 0.55
        m = N(bar)
        chord = [r + 12, r + 15 if r in (45,) else r + 16, r + 19]
        if r == 45:
            chord = [57, 60, 64]
        elif r == 41:
            chord = [53, 57, 60]
        elif r == 48:
            chord = [55, 60, 64]
        else:
            chord = [55, 59, 62]
        p = sum(saw(hz(c) * (1 + d), m, rng.random()) for c in chord for d in (-0.004, 0.004))
        p = lp(p, 1400) * adsr(m, 0.4, 0.3, 0.7, 0.6) * 0.05
        seg = pad[N(t0):N(t0) + m]
        seg += p[: len(seg)]
    music = drums + st(bass) + widen(pad, rng, 0.8)
    # the build: 9-11 s the bed filters away so the riser owns the moment, then slams back
    d0, d1 = TL["bed"]["drop"]
    fc = np.full(NS, 20.0)
    tt = T(NS)
    m = (tt >= d0) & (tt < d1)
    fc[m] = 20 * (2500 / 20) ** ((tt[m] - d0) / (d1 - d0)) ** 0.7
    gain = np.ones(NS)
    gain[m] = 1 - 0.75 * (tt[m] - d0) / (d1 - d0)
    music = sweep(music, fc, kind="hp", order=3) * gain[:, None]
    # tape-stop into the finale
    ts0 = b1 - 0.45
    i0, i1 = N(ts0), N(b1)
    seg = music[i0:i1 + N(0.5)].copy()
    rate = np.clip(1 - T(len(seg)) / 0.45, 0, 1) ** 1.5
    music[i0:i0 + len(seg)] = varispeed(seg, rate)
    music[i1:] *= 0
    return music


def lufs_of(mix):
    tmp = os.path.join(HERE, "build", "_pre.wav")
    from scipy.io import wavfile
    wavfile.write(tmp, SR, mix.astype(np.float32))
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", tmp, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                       capture_output=True, text=True)
    os.unlink(tmp)
    return float(r.stderr.rsplit("I:", 1)[1].split("LUFS")[0])


def limit(x, ceiling_db=-1.5, look=0.005, release=0.08):
    """Lookahead true-peak limiter: gain from the 4x-oversampled peak, held over the lookahead, smooth release."""
    from scipy.ndimage import minimum_filter1d
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(1).reshape(-1, 4).max(1)[: len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    g = np.minimum(1.0, db(ceiling_db) / np.maximum(pk, 1e-9))
    g = minimum_filter1d(g, size=2 * N(look) + 1)
    a = np.exp(-1 / (release * SR))
    sm = signal.lfilter([1 - a], [1, -a], g - 1) + 1  # release smoothing
    g = np.minimum(g, np.maximum(sm, g.min()))
    g = minimum_filter1d(g, size=N(0.002) + 1)
    return x * g[:, None]


def master(mix):
    """-14 LUFS integrated with peaks held under -1.5 dBTP (two passes: normalise, limit, re-normalise)."""
    first = lufs_of(mix)
    for _ in range(3):
        mix = mix * db(-14 - lufs_of(mix))
        mix = limit(mix)
    return mix, first


def meters(mix):
    fps = TL["fps"]
    nf = int(round(DUR * fps))
    mono = mix.mean(1)
    win = 2048
    bands = np.geomspace(55, 15000, 29)
    freqs = np.fft.rfftfreq(win, 1 / SR)
    hann = np.hanning(win)
    spec, scope = [], []
    prev = np.zeros(28)
    for f in range(nf):
        c = int((f / fps) * SR)
        seg = mono[max(0, c - win // 2): c + win // 2]
        seg = np.pad(seg, (0, win - len(seg)))
        X = np.abs(np.fft.rfft(seg * hann))
        v = np.array([X[(freqs >= lo) & (freqs < hi)].mean() if np.any((freqs >= lo) & (freqs < hi)) else 0
                      for lo, hi in zip(bands[:-1], bands[1:])])
        v = 20 * np.log10(v + 1e-9)
        v = np.clip((v + 10) / 50, 0, 1)
        v = np.maximum(v, prev * 0.82)  # fast attack, smooth release
        prev = v
        spec.append([int(x * 100) for x in v])
        s = mono[c: c + int(0.05 * SR)]
        s = np.pad(s, (0, int(0.05 * SR) - len(s)))[:: int(0.05 * SR) // 120][:120]
        scope.append([int(np.clip(x, -1, 1) * 100) for x in s])
    return {"bands": 28, "spec": spec, "scope": scope}


def main():
    rng = np.random.default_rng(7)
    sfx = np.zeros((NS, 2))
    for e in TL["events"]:
        _, y = load(e["wav"])
        y = y.astype(float)
        L = N(e["len"])
        if len(y) > L:
            y = y[:L].copy()
            k = min(N(0.4), L // 3)
            y[-k:] *= np.linspace(1, 0, k)[:, None] ** 2
        place(sfx, y, e["start"], db(e["gain"]))
    music = bed(rng)
    # sidechain: the bed ducks up to 9 dB under the effects (10 ms attack, 180 ms release)
    env = np.abs(sfx).max(1)
    att, rel = np.exp(-1 / (0.01 * SR)), np.exp(-1 / (0.18 * SR))
    e = signal.lfilter([1 - rel], [1, -rel], env)
    e = np.maximum(e, signal.lfilter([1 - att], [1, -att], env))
    duck = 1 - 0.65 * np.clip(e / 0.25, 0, 1)
    mix = sfx + music * db(-12) * duck[:, None]
    mix, lufs = master(mix)
    from scipy.io import wavfile
    wavfile.write(os.path.join(HERE, "build", "sound.wav"), SR, mix.astype(np.float32))
    json.dump(meters(mix), open(os.path.join(HERE, "build", "meters.json"), "w"), separators=(",", ":"))
    print(f"sound.wav written (pre-master {lufs:.1f} LUFS → -14), meters.json for {int(DUR * TL['fps'])} frames")


if __name__ == "__main__":
    main()
