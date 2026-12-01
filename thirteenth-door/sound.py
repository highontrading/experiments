"""Door 1 soundtrack: ElevenLabs narration + synthesised horror sound design
(placeholder until ElevenLabs Music/SFX credits are available).

Series sonic identity: THREE KNOCKS and a warped music-box lullaby."""
import numpy as np, subprocess, os, wave
from scipy.signal import butter, sosfilt, fftconvolve
import timeline as TL
import shots_ep01 as SH

SR = 44100
N = int(TL.DUR * SR)
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(13)
A = SH.A


def tt(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, d=0.2, sus=0.0, r=0.05):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (sus + (1 - sus) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    k = int(r * SR)
    if k and n > k:
        e[-k:] *= np.linspace(1, 0, k)
    return e


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], btype="band", output="sos"), x)


def lp(x, f, o=2):
    return sosfilt(butter(o, f / (SR / 2), output="sos"), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f / (SR / 2), btype="high", output="sos"), x)


def add(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf) or len(sig) == 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[:j - i] * gain


def reverb(x, secs=1.8, wet=0.3, damp=3000):
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * (6.9 / secs))
    ir = lp(ir, damp)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - wet) + fftconvolve(x, ir)[:len(x)] * wet


# ------------------------------------------------------------------ sounds
def knock(g=1.0, wood=1.0):
    t = tt(0.35)
    body = np.sin(2 * np.pi * (95 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 26)
    crack = bp(rng.normal(0, 1, len(t)), 250, 1400) * np.exp(-t * 60) * wood
    return (body * 0.9 + crack * 0.6) * g


def thud(g=1.0, f=55, d=0.6):
    t = tt(d)
    fr = f * (1 + 1.2 * np.exp(-t * 18))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * g


def tick(g=1.0, f=3200):
    t = tt(0.03)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 300) * g + bp(rng.normal(0, 1, len(t)), 2000, 6000) * np.exp(-t * 400) * 0.3 * g


def wall_hammer(g=1.0):
    t = tt(0.5)
    s = thud(1.0, 70, 0.5) + bp(rng.normal(0, 1, len(t)), 80, 500) * np.exp(-t * 20) * 0.8
    rattle = bp(rng.normal(0, 1, len(t)), 2000, 5000) * np.exp(-t * 12) * 0.15 * (np.sin(t * 2 * np.pi * 31) > 0)
    return lp(s, 600) * g + rattle * g


def creak(d=1.2, f0=180, g=1.0, seed=0):
    """stick-slip: a train of impulses at a wandering rate through a resonant band"""
    r = np.random.default_rng(seed)
    n = int(d * SR)
    out = np.zeros(n)
    t = 0.0
    while t < d:
        rate = f0 * (0.6 + 0.8 * np.sin(np.pi * t / d) + r.uniform(-0.2, 0.2))
        i = int(t * SR)
        if i < n:
            out[i] = r.uniform(0.5, 1)
        t += 1 / max(30, rate)
    out = bp(out, 400, 1800) + bp(out, 1800, 3200) * 0.4
    return out * np.sin(np.pi * np.arange(n) / n) ** 0.7 * g * 3


def heartbeat(g=1.0):
    out = np.zeros(int(0.5 * SR))
    a = thud(1.0, 48, 0.25)
    b = thud(0.7, 44, 0.25)
    out[:len(a)] += a
    i = int(0.22 * SR)
    out[i:i + len(b)] += b[:len(out) - i]
    return out * g


def sting(d=1.6, g=1.0):
    """dissonant string screech cluster with a low boom"""
    t = tt(d)
    out = np.zeros(len(t))
    for f in (1180, 1250, 1320, 1870):
        fm = f * (1 + 0.012 * np.sin(2 * np.pi * 6.5 * t + f))
        ph = 2 * np.pi * np.cumsum(fm) / SR
        out += (2 * ((ph / (2 * np.pi)) % 1) - 1)
    out = bp(out, 900, 5000) * env(len(t), 0.01, d * 0.5, 0.0, 0.2) * 0.25
    return (out + thud(1.4, 40, d)[:len(t)] * 0.8) * g


def riser(d=0.7, g=1.0):
    t = tt(d)
    s = bp(rng.normal(0, 1, len(t)), 500, 6000) * (t / d) ** 3
    return s * g * 0.6


def cluster_swell(d=1.6, g=1.0):
    t = tt(d)
    out = np.zeros(len(t))
    for f in (110.0, 116.5, 164.8, 174.6):
        ph = 2 * np.pi * f * t
        out += (2 * ((ph / (2 * np.pi)) % 1) - 1)
    return lp(out, 1200) * np.sin(np.pi * t / d) ** 2 * 0.18 * g


def pen_scratch(d=1.2, g=1.0):
    n = int(d * SR)
    s = bp(rng.normal(0, 1, n), 2500, 7000)
    am = (np.sin(np.arange(n) / SR * 2 * np.pi * 9) > 0.2) * (0.5 + 0.5 * rng.uniform(0, 1, n))
    return lp(s * am, 7000) * 0.25 * g


def caw(g=1.0):
    t = tt(0.45)
    f = 600 * (1 - 0.35 * t / 0.45)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 2 * ((ph / (2 * np.pi)) % 1) - 1
    s = bp(s, 900, 2600) * env(len(t), 0.02, 0.2, 0.4, 0.1)
    return s * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)) * g


def footstep(g=1.0):
    return lp(thud(0.6, 80, 0.15) + bp(rng.normal(0, 1, int(0.15 * SR)), 150, 900) * np.exp(-tt(0.15) * 40) * 0.4, 900) * g


def roll_clacks(d=1.0, g=1.0):
    out = np.zeros(int(d * SR))
    t, gap = 0.0, 0.07
    while t < d:
        add(out, knock(0.3, 1.4)[:int(0.05 * SR)] * (1 - t / d), t)
        t += gap
        gap *= 1.18
    return out * g


def hum(d, g=1.0):
    t = tt(d)
    s = (np.sin(2 * np.pi * 220 * t) + 0.5 * np.sin(2 * np.pi * 331 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * t))
    return s * np.minimum(1, t / 0.6) * 0.12 * g


def pluck(f, d):
    n = int(d * SR)
    p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.998
    return hp(out, 300)


def music_box(t0, notes, beat=0.42, g=1.0, buf=None):
    """warped music-box lullaby (the series theme). wow/flutter makes it uneasy"""
    for k, m in enumerate(notes):
        if m is None:
            continue
        f = 440 * 2 ** ((m - 69) / 12) * (1 + 0.012 * np.sin(k * 1.7))
        s = pluck(f, 1.4) * env(int(1.4 * SR), 0.002, 0.5)
        s += np.sin(2 * np.pi * f * 2.0 * tt(1.4)) * np.exp(-tt(1.4) * 6) * 0.2
        add(buf, s, t0 + k * beat, g)


LULLABY = [76, 79, 78, 71, None, 76, 79, 81, 78, None, 74, 76, 72, 71]


# ------------------------------------------------------------------ build
def ambience():
    out = np.zeros(N)
    t = np.arange(N) / SR
    wind = lp(rng.normal(0, 1, N), 380) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t) ** 2)
    drone = (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 55.6 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t)) * 0.18
    out += wind * 0.5 + drone
    # drop everything to near-silence just before the eye (the breath before the scare)
    m = np.ones(N)
    a, b = int((TL.T_EYE - 0.9) * SR), int(TL.T_EYE * SR)
    m[a:b] = np.linspace(1, 0.08, b - a)
    m[b:b + int(0.3 * SR)] = 0.08
    c, d = b + int(0.3 * SR), b + int(2.3 * SR)
    m[c:d] = np.linspace(0.08, 1, d - c)
    # morning shots are a little lighter
    for s0, s1 in ((A["s04"], A["s13"]),):
        i, j = int(s0 * SR), int(s1 * SR)
        m[i:j] *= 0.55
    return out * m


def sfx():
    out = np.zeros(N)
    # S01: the sonic logo - three knocks - over a ticking clock
    for k in (0.2, 0.6, 1.0):
        add(out, knock(1.0), k)
    for k in range(int(A["s02"] / 0.5)):
        add(out, tick(0.5), 1.3 + k * 0.5)
    add(out, tick(1.2, 1400), 1.25)
    # S02: hammering inside the walls
    for k in range(5):
        add(out, wall_hammer(1.0), A["s02"] + 1.25 + k * 0.5)
    # S03: bed creak as June sits up
    add(out, creak(0.5, 260, 0.6, 1), A["s03"] + 0.15)
    # S04: diary - pen scratching
    add(out, pen_scratch(1.4, 0.8), A["s04"] + 0.05)
    # S05: the door reveal
    sting_t = TL.F(7.76)
    add(out, riser(0.6, 0.6), sting_t - 0.6)
    add(out, thud(1.2, 42, 1.6), sting_t)
    add(out, cluster_swell(2.0, 1.2), sting_t)
    # S07: crows over the farmhouse
    add(out, caw(0.5), A["s07"] + 0.4)
    add(out, caw(0.4), A["s07"] + 1.9)
    # S12: Dad stops laughing - floor creak
    add(out, creak(1.0, 160, 0.9, 2), A["s12"] + 0.15)
    # S13: footsteps with candle
    for k in range(5):
        add(out, footstep(0.6), A["s13"] + 0.2 + k * 0.52)
        add(out, creak(0.25, 300, 0.25, 10 + k), A["s13"] + 0.25 + k * 0.52)
    # S14-S15: heartbeat getting faster
    t, bpm = A["s14"], 66
    while t < TL.T_EYE - 0.1:
        add(out, heartbeat(0.9), t)
        t += 60 / bpm
        bpm = min(110, bpm + 6)
    # THE EYE
    add(out, riser(0.5, 0.7), TL.T_EYE - 0.5)
    add(out, sting(1.8, 1.3), TL.T_EYE)
    # S16: it knocks three times
    for k in range(3):
        kt = TL.F(30.48) + 0.07 + k * 0.4
        add(out, knock(1.5, 1.2), kt)
        add(out, bp(rng.normal(0, 1, int(0.3 * SR)), 2000, 6000) * np.exp(-tt(0.3) * 14) * 0.25, kt + 0.02)
    # S17: a low swell under "never open it"
    add(out, cluster_swell(2.6, 0.8), A["s17"])
    # S18: the door creaks open, the green hum, a block rolls out
    add(out, creak(1.8, 120, 1.2, 3), A["s18a"] + 0.6)
    add(out, creak(2.2, 90, 1.0, 4), A["s18b"])
    add(out, hum(TL.T_TITLE - A["s18b"], 1.0), A["s18b"] + 0.3)
    add(out, roll_clacks(1.0, 0.9), A["s18b"] + 1.9)
    add(out, thud(0.9, 46, 1.2), A["s18b"] + 2.6)
    # title: three knocks again
    for k in (0.3, 0.7, 1.1):
        add(out, knock(1.0), TL.T_TITLE + k)
    add(out, thud(1.0, 40, 1.8), TL.T_TITLE + 2.0)
    return out


def music():
    out = np.zeros(N)
    music_box(A["s04"] + 0.2, LULLABY, 0.42, 1.0, out)
    music_box(TL.T_TITLE + 1.4, LULLABY[:6], 0.46, 0.9, out)
    # wow & flutter
    t = np.arange(N) / SR
    idx = np.clip((t + 0.004 * np.sin(2 * np.pi * 0.7 * t)) * SR, 0, N - 1).astype(int)
    return out[idx]


def load_vo():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(HERE, "audio/ep01_vo_raw.mp3"), "-ac", "1", "-ar",
                          str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)
    out = np.zeros(N)
    cuts = [0.0] + [p for p, _ in TL.GAPS] + [len(v) / SR + 1]
    fade = int(0.008 * SR)
    for a, b in zip(cuts[:-1], cuts[1:]):
        seg = v[int(a * SR):min(len(v), int(b * SR))].copy()
        if len(seg) > 2 * fade:
            seg[:fade] *= np.linspace(0, 1, fade)
            seg[-fade:] *= np.linspace(1, 0, fade)
        add(out, seg, TL.F(a + 1e-6))
    return out


def follow(x, rel=0.3):
    a = np.convolve(np.abs(x), np.ones(882) / 882, mode="same")
    ds = a[::220]
    o = np.zeros_like(ds)
    for i in range(1, len(ds)):
        c = 0.5 if ds[i] > o[i - 1] else np.exp(-220 / (rel * SR))
        o[i] = c * o[i - 1] + (1 - c) * ds[i]
    return np.interp(np.arange(len(a)), np.arange(len(ds)) * 220, o)


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def main():
    vo = norm(load_vo())
    amb = norm(ambience())
    fx = norm(reverb(sfx(), 1.6, 0.28))
    mu = norm(reverb(music(), 2.4, 0.45))
    duck = follow(vo)
    duck = np.clip(duck / (duck.max() + 1e-9) * 3, 0, 1)
    mix = reverb(vo, 0.6, 0.08) * 0.95 + amb * 0.22 * (1 - 0.4 * duck) + fx * 0.55 + mu * 0.22 * (1 - 0.5 * duck)
    crk = np.zeros(N)
    idx = rng.integers(0, N, 1500)
    crk[idx] = rng.uniform(-1, 1, len(idx))
    mix += hp(crk, 1500) * 0.04
    mix[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
    mix = np.tanh(mix * 1.05) / np.tanh(1.05)
    mix = norm(mix) * 0.95
    with wave.open(os.path.join(HERE, "build/mix.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print("wrote build/mix.wav")


if __name__ == "__main__":
    main()
