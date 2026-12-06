"""v4 sound: every one of the ~8,000 split-flaps clacks on its own frame (synthesised, panned to where the
flap is), plus a receipt printer, rubber stamp and paper tear for the boarding pass, and a tech-house track that
drops on "music", goes muffled on "raw version" and opens back up on "watch".

usage: python3 v4/sound4.py <out.wav> [--off 0] [--total T] [--wrapper I,O,wipe_a,wipe_b]
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "tools"))
from sound import SR, Bus, room_ir, master, wrapper_cues  # noqa: E402

rng = np.random.default_rng(11)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "bp", fs=SR, output="sos"), x, axis=0)


def clack_bank(n=32):
    """small plastic flap hitting its stop: a click, a woody body, a lighter second tap."""
    bank = []
    for k in range(n):
        L = int(0.045 * SR)
        t = np.arange(L) / SR
        hit = bp(rng.standard_normal(L) * np.exp(-t / 0.0011), 1400, 9000)
        f1, f2 = rng.uniform(1700, 3300), rng.uniform(450, 900)
        body = 0.55 * np.sin(2 * np.pi * f1 * t) * np.exp(-t / 0.0035) + 0.45 * np.sin(2 * np.pi * f2 * t) * np.exp(-t / 0.007)
        x = hit + 0.35 * body
        d = int(rng.uniform(0.006, 0.013) * SR)
        x[d:] += 0.45 * bp(rng.standard_normal(L - d) * np.exp(-t[: L - d] / 0.0008), 2000, 10000)
        x *= np.exp(-t / 0.02)
        bank.append((x / np.abs(x).max()).astype(np.float32))
    return bank


def resample(x, rate):
    idx = np.arange(0, len(x) - 1, rate)
    return np.interp(idx, np.arange(len(x)), x).astype(np.float32)


def printer(dur, steps):
    """thermal/receipt printer: stepper whine pulsing with each line feed, plus a tick per step."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    step = (t * steps / dur) % 1
    gate = np.exp(-step * 5.0)
    whine = (np.sign(np.sin(2 * np.pi * 410 * t)) * 0.4 + np.sin(2 * np.pi * 820 * t) * 0.3) * gate
    grit = bp(rng.standard_normal(n), 2500, 9000) * gate * 0.5
    x = bp(whine, 300, 5000) + grit
    for k in range(steps):
        i = int(k * dur / steps * SR)
        L = min(int(0.01 * SR), n - i)
        x[i: i + L] += bp(rng.standard_normal(L), 1500, 8000) * np.exp(-np.arange(L) / (0.0015 * SR)) * 1.6
    x *= np.minimum(1, np.minimum(t / 0.02, (dur - t) / 0.03))
    return (x / np.abs(x).max()).astype(np.float32)


def tear(dur=0.42):
    n = int(dur * SR)
    t = np.arange(n) / SR
    crackle = (rng.random(n) < 0.06).astype(np.float32) * rng.standard_normal(n)
    x = bp(rng.standard_normal(n) * 0.35 + crackle * 2.5, 900, 7500)
    env = np.minimum(1, t / 0.03) * np.exp(-np.maximum(0, t - 0.22) / 0.06)
    x *= env * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t) ** 2)
    return (x / np.abs(x).max()).astype(np.float32)


def slap(dur=0.08):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sosfilt(butter(2, 2600, "lp", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.012)
    x += 0.8 * np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.03)
    return (x / np.abs(x).max()).astype(np.float32)


def put(buf, x, at, db, pan=0.0):
    g = 10 ** (db / 20)
    L, R = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    i = int(max(0, at) * SR)
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j, 0] += x[: j - i] * g * L
        buf[i:j, 1] += x[: j - i] * g * R


def load_music():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(WS, "v4build", "music_raw.mp3"),
                          "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--off", type=float, default=0.0)
    ap.add_argument("--total", type=float, default=0.0)
    ap.add_argument("--wrapper", default="")
    a = ap.parse_args()
    S = json.load(open(os.path.join(WS, "v4build", "story.json")))
    M = {k: v + a.off for k, v in S["moments"].items()}
    off = a.off
    total = a.total or S["T"] + off
    n = int(total * SR)
    v, _ = sf.read(os.path.join(WS, "v2build", "man", "voice.wav"), dtype="float32", always_2d=True)
    voice = np.zeros((n, 2), np.float32)
    i0 = int(off * SR)
    m = min(len(v), n - i0)
    voice[i0: i0 + m] = v[:m]

    # ---------------------------------------------------------------- the flaps
    flaps = np.zeros((n, 2), np.float32)
    bank = clack_bank()
    for k, (t, pan, lvl) in enumerate(S["clacks"]):
        x = bank[(k * 7 + int(t * 997)) % len(bank)]
        rate = 0.68 if lvl >= 2 else (0.9 if lvl >= 1.1 else 1.0 + 0.12 * ((k * 13) % 7 - 3) / 3)
        if rate != 1.0:
            x = resample(x, rate)
        db = -23 + 20 * np.log10(lvl) + rng.uniform(-3, 1.5) + (4 if lvl < 0.5 else 0)
        put(flaps, x, t + off, db, max(-0.9, min(0.9, pan)))

    # ---------------------------------------------------------------- the rest of the sound design
    sfx = Bus(total)
    E = {e["type"]: e for e in S["elements"]}
    for wv in S["waves"]:
        bus_t = wv["t0"] + off
        sfx.add("pv-whoosh", bus_t - 0.08, -29, hp=700, lp=9000)
    sfx.add("pv-riser", off + 0.0, -34, hp=400, maxlen=0.6)
    P = E["pass"]
    put(flaps, printer(P["print"], 16), P["t0"] + off, -24)
    for k in range(12):
        sfx.add("pv-tick", P["raw_at"] + off + k * 0.035, -33, pan=-0.2, rate=1.2)
    sfx.add("pv-thump", P["stamp_at"] + off, -19)
    put(flaps, slap(), P["stamp_at"] + off, -18)
    put(flaps, tear(), P["tear_at"] + off, -21, pan=0.15)
    sfx.add("pv-whoosh", P["tear_at"] + off + 0.1, -27, hp=500)
    z = E["zoom"]
    sfx.add("pv-whoosh", z["t0"] + off - 0.05, -26, hp=400, rate=0.85)
    sfx.add("pv-thump", z["t0"] + off + 0.24, -23)
    sfx.add("pv-shimmer", M["COLOR"] + 0.1, -29, hp=2000)
    sfx.add("pv-chime", M["ALL"] + 0.35, -27, hp=900)
    sfx.add("pv-reverse", M["VE"] - 0.45, -25, hp=250)
    sfx.add("pv-thump", M["VE"] + 0.08, -17)
    sfx.add("pv-glow", M["VE"] + 0.15, -26, hp=200)
    sfx.add("pv-whip", M["WATCH"] - 0.12, -25, hp=400)
    sfx.add("pv-thump", M["WATCH"] + 0.05, -23)
    sfx.add("pv-thump", M["LAST"] + 0.1, -20)
    sfx.add("pv-chime", M["LAST"] + 0.85, -22, hp=700)
    sfx.add("pv-glow", M["LAST"] + 0.8, -26, hp=250)
    if a.wrapper:
        I, O, wa, wb = map(float, a.wrapper.split(","))
        wrapper_cues(sfx, I, S["T"], [wa, wb])
    sx = sfx.x[:n] + flaps
    wet = fftconvolve(sx, room_ir(), axes=0)[: len(sx)].astype(np.float32)
    sx = sx + 0.12 * wet

    # ---------------------------------------------------------------- music: drop, muffle, reopen
    mu = load_music()
    bed = np.zeros((n, 2), np.float32)
    s0 = int((M["MUSIC"] - 0.02) * SR)
    seg = mu[: n - s0]
    bed[s0: s0 + len(seg)] = seg
    muff = sosfilt(butter(4, 320, "lp", fs=SR, output="sos"), bed, axis=0).astype(np.float32)
    t = np.arange(n) / SR
    mk = np.clip((t - (M["RAWV"] - 0.15)) / 0.3, 0, 1) * np.clip((M["WATCH"] - t) / 0.12, 0, 1)
    bed = bed * (1 - mk)[:, None] + muff * (mk * 1.25)[:, None]
    fo = np.clip((total - 0.15 - t) / 0.9, 0, 1) ** 1.5
    env = np.abs(voice).max(1)
    w = int(0.12 * SR)
    env = np.convolve(env, np.ones(w) / w, "same")
    duck = np.convolve(1 - 0.6 * np.clip(env / 0.07, 0, 1), np.ones(w) / w, "same")
    bed *= (10 ** (-15.5 / 20) * duck * fo)[:, None]

    venv = np.convolve(np.abs(voice).max(1), np.ones(int(0.05 * SR)) / int(0.05 * SR), "same")
    mix = voice + sx * (1 - 0.3 * np.clip(venv / 0.12, 0, 1))[:, None] + bed
    master(mix.astype(np.float32), a.out)
    print(f"v4 sound: {total:.2f}s -> {a.out}")


if __name__ == "__main__":
    main()
