"""v5 sound: no whooshes. Every sound is synthesised here and tuned to one key (D major pentatonic), so the
edit plays like a quiet instrument:

  clip snaps      soft mallet notes: a gentle melody as Claude builds the timeline
  cursor grabs    tiny mouse clicks           log lines       muted keyboard taps
  3D ring         glass-harmonica chord, panned with the ring's rotation
  "Marina"        crystal pizzicato per letter over a felt sub thock
  photos          camera shutters             toggles         switch clicks + falling two-note
  search/prompt   keyboard thocks per character, a bubble on send
  glass ribbon    crystal dust following the ribbon, a mallet glissando as it grows
  each edit word  felt-piano notes climbing the scale, a soft sub under each
  "Vibe Editor"   reversed felt note into a deep thock + felt chord
  plugin card     notification two-note, click, success arpeggio
  black & white   relay clunk + falling glass tone;   "watch": rising glass arpeggio + thock
  pull-out / fly-in  a lens servo                     end card  felt chord + kalimba sparkle

usage: python3 v5/sound5.py <out.wav>
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "tools"))
from sound import SR, room_ir, master  # noqa: E402

rng = np.random.default_rng(5)
NOTE = lambda m: 440.0 * 2 ** ((m - 69) / 12)  # noqa: E731
PENTA = [62, 64, 66, 69, 71]  # D E F# A B


def penta(k, octave=0):
    return NOTE(PENTA[k % 5] + 12 * (k // 5 + octave))


def tt(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "bp", fs=SR, output="sos"), x)


def lp(x, f):
    return sosfilt(butter(2, f, "lp", fs=SR, output="sos"), x)


def norm(x, pk=1.0):
    return (x / (np.abs(x).max() + 1e-9) * pk).astype(np.float32)


def mallet(f, d=0.7):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.30) + 0.30 * np.sin(2 * np.pi * 4.0 * f * t) * np.exp(-t / 0.045)
    x += 0.10 * np.sin(2 * np.pi * 9.8 * f * t) * np.exp(-t / 0.015)
    x += 0.18 * bp(rng.standard_normal(len(t)), 2000, 8000) * np.exp(-t / 0.002)
    x *= np.minimum(1, t / 0.0015)
    return norm(x)


def felt(f, d=1.8):
    t = tt(d)
    x = sum((1 / k ** 1.7) * np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k)) * np.exp(-t / (1.1 / k ** 0.6)) for k in range(1, 8))
    x += 0.2 * lp(rng.standard_normal(len(t)), 1400) * np.exp(-t / 0.012)
    x = lp(x, 3200) * np.minimum(1, t / 0.004)
    return norm(x)


def thock(f0=72, f1=40, d=0.6):
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t / 0.06)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.17)
    x += 0.25 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.008)
    return norm(x * np.minimum(1, t / 0.002))


def harmonica(freqs, d, att=0.5, rel=0.5):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t * 1.001) for f in freqs)
    env = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel) * (1 + 0.18 * np.sin(2 * np.pi * 5.2 * t))
    return norm(x * env)


def crystal(f, d=0.05):
    t = tt(d)
    return norm(np.sin(2 * np.pi * f * t) * np.hanning(len(t)) ** 2)


def key():
    t = tt(0.06)
    x = bp(rng.standard_normal(len(t)), 1500, 6500) * np.exp(-t / 0.004)
    x += 0.7 * np.sin(2 * np.pi * rng.uniform(170, 260) * t) * np.exp(-t / 0.02)
    d = int(rng.uniform(0.012, 0.02) * SR)
    x[d:] += 0.35 * bp(rng.standard_normal(len(t) - d), 2000, 8000) * np.exp(-t[: len(t) - d] / 0.003)
    return norm(x)


def click(sharp=1.0):
    t = tt(0.04)
    x = bp(rng.standard_normal(len(t)), 2500, 10000) * np.exp(-t / (0.0012 / sharp))
    d = int(0.011 * SR)
    x[d:] += 0.6 * bp(rng.standard_normal(len(t) - d), 2000, 9000) * np.exp(-t[: len(t) - d] / 0.001)
    return norm(x)


def switch():
    t = tt(0.08)
    x = click(1.4)[: len(t)] if len(click()) >= len(t) else np.pad(click(1.4), (0, len(t) - len(click(1.4))))
    x = x + 0.4 * np.sin(2 * np.pi * 3100 * t) * np.exp(-t / 0.025) + 0.5 * np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.02)
    return norm(x)


def shutter():
    t = tt(0.16)
    x = np.zeros(len(t))
    for at, a in ((0.0, 1.0), (0.075, 0.8)):
        i = int(at * SR)
        n = len(t) - i
        x[i:] += a * bp(rng.standard_normal(n), 1800, 9000) * np.exp(-t[:n] / 0.003)
        x[i:] += 0.5 * a * np.sin(2 * np.pi * 900 * t[:n]) * np.exp(-t[:n] / 0.012)
    mid = (t > 0.01) & (t < 0.07)
    x[mid] += 0.25 * bp(rng.standard_normal(mid.sum()), 600, 2200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 320 * t[mid])))
    return norm(x)


def bubble(f0=420, f1=980, d=0.12):
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / d)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.5)


def servo(d, up=True):
    t = tt(d)
    f = 95 + 70 * (t / d if up else 1 - t / d)
    tone = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * 0.3
    x = lp(tone, 700)
    gear = (np.sin(2 * np.pi * 38 * t) > 0.96).astype(float) * rng.standard_normal(len(t))
    x += 0.5 * bp(gear, 1500, 6000)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.8
    return norm(x * env)


def glide(f0, f1, d=0.7):
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    return norm(x * np.minimum(1, t / 0.03) * np.exp(-t / (d * 0.6)))


class Mix:
    def __init__(self, dur):
        self.x = np.zeros((int(dur * SR) + SR, 2), np.float32)

    def add(self, s, at, db, pan=0.0):
        g = 10 ** (db / 20)
        L, R = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        i = int(max(0, at) * SR)
        j = min(len(self.x), i + len(s))
        if j > i:
            self.x[i:j, 0] += s[: j - i] * g * L
            self.x[i:j, 1] += s[: j - i] * g * R


def main():
    out = sys.argv[1]
    solo = "--solo" in sys.argv  # just the edited reel: no studio, timeline or camera pull-out sounds
    S = json.load(open(os.path.join(WS, "v5build", "story.json")))
    M, E, T = S["moments"], S["els"], S["T"]
    mx = Mix(T)
    n = int(T * SR)

    if not solo:
        # pull-out from the monitor, fly back in at the end
        mx.add(servo(1.3, up=False), 0.1, -31)
        mx.add(thock(90, 55, 0.4), 1.36, -27)
        mx.add(servo(1.0, up=True), E["end"]["fly"], -31)

        # Claude building the timeline: a mallet note per clip snap, a click per cursor grab
        for k, c in enumerate(S["clips"]):
            pan = ((c["t0"] / S["tl_end"]) - 0.5) * 0.9
            mx.add(click(), c["at"] - 0.02, -33, pan)
            mx.add(mallet(penta([0, 2, 4, 3, 1, 3, 2, 4][k % 8], 1)), c["at"] + 0.28, -25, pan)
        for kk in S["camkeys"]:
            mx.add(crystal(penta(4, 2), 0.04), max(0.5, kk - 1.2), -34, 0.3)
        for at, tg, tx in S["log"]:
            for j in range(3):
                mx.add(key(), at + j * 0.07, -36, -0.55)

    else:
        # the first frame: a soft felt note under the ring so it opens on a sound, not silence
        mx.add(felt(penta(0, -1), 2.2), 0.0, -27)
        mx.add(crystal(penta(4, 2), 0.05), 0.05, -31, 0.25)

    # 3D ring: glass harmonica, panned with the rotation
    r = E["ring"]
    hm = harmonica([penta(0, 0), penta(2, 0), penta(3, 0)], r["t1"] - r["t0"] + 0.3, att=0.6, rel=0.35)
    for seg in range(0, len(hm), SR // 20):
        tseg = r["t0"] + seg / SR
        mx.add(hm[seg: seg + SR // 20], tseg, -30, 0.5 * np.sin(-tseg * 0.9))
    mx.add(crystal(penta(3, 2), 0.06), r["t1"], -28)

    # "Marina": crystal pizzicato per letter over a felt thock
    m = E["marina"]
    mx.add(thock(70, 42), m["t0"] + 0.05, -23)
    for j in range(6):
        mx.add(mallet(penta(j, 2), 0.35), m["t0"] + j * 0.045, -33, -0.3 + 0.12 * j)

    # photos: two camera shutters
    for k, st in enumerate(E["photos"]["shutter"]):
        mx.add(shutter(), st, -20, -0.35 if k == 0 else 0.35)

    # toggles switch off
    tg = E["toggles"]
    for k in range(2):
        mx.add(mallet(penta(1 + k, 0), 0.4), tg["t0"] + k * 0.12 + 0.1, -30)
        mx.add(switch(), tg["off"][k], -20, 0.25)
        mx.add(mallet(penta(3, 1), 0.3), tg["off"][k] + 0.02, -33)
        mx.add(mallet(penta(1, 1), 0.4), tg["off"][k] + 0.1, -33)

    # search: typing + press; prompt: attach snap, typing, send bubble
    p = E["prompt"]
    s0 = p["t0"]
    for j in range(6):
        mx.add(key(), s0 + 0.25 + j * (0.5 / 6), -27, -0.1)
    mx.add(click(0.8), M["RAW"] - 0.47, -24)
    mx.add(mallet(penta(2, 1), 0.5), M["RAW"] - 0.15, -29)
    mx.add(mallet(penta(4, 1), 0.4), p["attach_at"] + 0.05, -27, -0.4)
    nch = len(p["text"])
    tdur = p["send_at"] - 0.15 - p["type_at"]
    for j in range(nch):
        if p["text"][j] != " ":
            mx.add(key(), p["type_at"] + j * tdur / nch, -29, 0.05)
    mx.add(click(), p["send_at"], -23)
    mx.add(bubble(), p["send_at"] + 0.03, -22)

    # glass ribbon: mallet glissando as it grows, crystal dust while it turns
    rb = E["ribbon"]
    for j in range(9):
        mx.add(mallet(penta(j, 1), 0.5), rb["t0"] + j * 0.09, -31, -0.6 + 0.15 * j)
    t = rb["t0"] + 0.3
    while t < rb["t1"]:
        mx.add(crystal(rng.uniform(2600, 6400), rng.uniform(0.012, 0.03)), t, -38 + rng.uniform(-4, 2), float(np.sin(t * 0.85 * 2)))
        t += rng.exponential(1 / 22)
    for j in range(6):
        mx.add(mallet(penta(5 - j, 1), 0.4), rb["t1"] + j * 0.06, -33)

    # each edit word: felt piano climbing the scale, a soft sub under each
    for k, (at, word) in enumerate(E["words"]["items"]):
        mx.add(felt(penta(k, -1)), at - 0.02, -21)
        mx.add(thock(60, 40, 0.4), at, -29)

    # chat card
    ch = E["chat"]
    mx.add(bubble(380, 760), ch["t0"] + 0.18, -24, 0.3)
    for j in range(5):
        mx.add(crystal(1800, 0.02), ch["reply_at"] - 0.5 + j * 0.1, -38, -0.3)
    mx.add(bubble(500, 1000), ch["reply_at"] - 0.55, -25, -0.3)
    mx.add(mallet(penta(3, 1)), ch["reply_at"], -26)
    mx.add(mallet(penta(0, 2)), ch["reply_at"] + 0.1, -27)

    # fly-through + "Vibe Editor"
    fl = felt(penta(0, -1))[: int(0.5 * SR)][::-1].copy()
    mx.add(norm(fl), M["VE"] - 0.5, -24)
    mx.add(thock(65, 36, 0.8), M["VE"], -17)
    for f in (penta(0, -2), penta(3, -2), penta(1, -1), penta(2, -1)):
        mx.add(felt(f, 2.4), M["VE"] + 0.01, -24)
    for j in range(11):
        mx.add(crystal(penta(j % 5, 2), 0.03), E["hero"]["t0"] + abs(j - 5) * 0.035, -37, -0.5 + 0.1 * j)

    # plugin card
    pl = E["plugin"]
    mx.add(mallet(penta(3, 1)), pl["t0"] + 0.05, -25, 0.1)
    mx.add(mallet(penta(0, 2)), pl["t0"] + 0.16, -25, 0.1)
    mx.add(click(0.9), pl["press"], -21, 0.4)
    for j, k in enumerate((0, 2, 3)):
        mx.add(mallet(penta(k, 2), 0.5), pl["press"] + 0.1 + j * 0.07, -27, 0.4)

    # black & white, then the colour back on "watch"
    bw = E["bw"]
    mx.add(click(0.5), bw["t0"], -20)
    mx.add(thock(55, 35, 0.4), bw["t0"] + 0.01, -24)
    mx.add(glide(penta(0, 1), penta(3, 0), 0.8), bw["t0"] + 0.05, -30)
    for j in range(12):
        mx.add(key(), bw["tag_at"] + j * 0.03, -33, -0.2)
    for j in range(5):
        mx.add(mallet(penta(3 + j, 0), 0.6), M["WATCH"] + j * 0.08, -26, -0.5 + 0.25 * j)
    mx.add(thock(70, 40, 0.6), M["WATCH"] + 0.35, -22)

    # ---- motion graphics layer
    G = E["mg"]
    pn = G["pin"]                                     # location pin drops, coordinates type in
    mx.add(thock(95, 52, 0.35), pn["t0"] + 0.12, -27, 0.3)
    mx.add(mallet(penta(2, 1), 0.5), pn["t0"] + 0.15, -29, 0.3)
    for j in range(12):
        mx.add(key(), pn["t0"] + 0.6 + j * 0.06, -37, 0.4)
    af = G["af"]                                      # autofocus: soft click, then the double focus beep
    mx.add(click(0.7), af["t0"], -33)
    mx.add(crystal(penta(4, 2), 0.06), af["t0"] + 0.55, -28)
    mx.add(crystal(penta(4, 2), 0.06), af["t0"] + 0.66, -28)
    for at in G["sweeps"]:                            # light sweep: a glassy shimmer that travels left to right
        for j in range(7):
            mx.add(crystal(penta(4 - j % 5, 2 + (j < 3)), 0.04), at - 0.25 + j * 0.07, -36, -0.8 + 0.27 * j)
    mx.add(felt(penta(0, 0), 1.2), G["burst"], -27)    # the Claude spark
    for j in range(6):
        mx.add(crystal(penta(j % 5, 2), 0.03), G["burst"] + 0.06 + j * 0.04, -35, -0.5 + 0.2 * j)
    mx.add(mallet(penta(4, 1), 0.5), G["pulse"] + 0.05, -31, 0.6)
    for k, (at, _) in enumerate(G["checks"]["items"]):  # checklist ticks
        mx.add(click(0.7), at + 0.03, -31, -0.6)
        mx.add(crystal(penta(k, 2), 0.05), at + 0.2, -31, -0.6)
    mx.add(glide(penta(0, 1), penta(4, 1), 0.45), G["underline"], -33)
    rc = np.random.default_rng(5)                     # confetti
    for j in range(14):
        mx.add(crystal(rc.uniform(2400, 6000), rc.uniform(0.012, 0.03)), G["confetti"] + rc.uniform(0, 0.8), -35, 0.4 + rc.uniform(-0.3, 0.3))
    rs = G["rawstrip"]
    for j in range(len(rs["text"]) // 2):
        mx.add(key(), rs["t0"] + j * 0.6 / (len(rs["text"]) // 2), -39, 0.0)
    pl2 = G["play"]                                   # play button, render bar, done chord
    mx.add(thock(80, 45, 0.45), pl2["t0"], -23)
    mx.add(mallet(penta(0, 1), 0.6), pl2["t0"] + 0.02, -26)
    mx.add(mallet(penta(2, 1), 0.4), pl2["morph"], -30)
    nfill = 9
    for j in range(nfill):
        mx.add(crystal(penta(j % 5, 1 + j // 5), 0.04), pl2["morph"] + 0.35 + j * (pl2["done"] - pl2["morph"] - 0.35) / nfill, -35, -0.6 + 0.15 * j)
    for f in (penta(0, 2), penta(2, 2), penta(4, 2)):
        mx.add(mallet(f, 0.7), pl2["done"], -28)

    # done + end card
    mx.add(mallet(penta(4, 1), 0.4), M["LAST"] + 0.06, -30, 0.5)
    e0 = E["end"]["t0"] + 0.4 if solo else E["end"]["fly"] + 0.75  # the title settles
    for f in (penta(0, -2), penta(3, -2), penta(2, -1), penta(4, -1)):
        mx.add(felt(f, 2.6), e0, -22)
    for j in range(6):
        mx.add(mallet(penta(j, 2), 0.6), e0 + 0.15 + j * 0.06, -32, -0.5 + 0.2 * j)

    sx = mx.x[:n]
    wet = fftconvolve(sx, room_ir(0.9), axes=0)[: len(sx)].astype(np.float32)
    sx = (sx + 0.22 * wet) * 1.45
    v, _ = sf.read(os.path.join(WS, "v2build", "man", "voice.wav"), dtype="float32", always_2d=True)
    voice = np.zeros((n, 2), np.float32)
    m_ = min(len(v), n)
    voice[:m_] = v[:m_]
    env = np.convolve(np.abs(voice).max(1), np.ones(int(0.05 * SR)) / int(0.05 * SR), "same")
    mix = voice + sx * (1 - 0.28 * np.clip(env / 0.12, 0, 1))[:, None]
    fo = np.clip((T - 0.05 - np.arange(n) / SR) / 0.6, 0, 1)
    mix *= fo[:, None]
    master(mix.astype(np.float32), out)
    print(f"v5 sound: {T:.2f}s -> {out}")


if __name__ == "__main__":
    main()
