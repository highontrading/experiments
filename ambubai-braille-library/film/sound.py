"""Sound for SIX DOTS (v2): ElevenLabs score + ElevenLabs VO + designed hits + the girls' real singing.
    python3 film/sound.py  ->  build/film/mix.wav (48 kHz stereo, 60 s, unnormalized; make.sh masters it)
Cut times are computed the same way as in film/scenes.js (VO words + the score's beat grid)."""
import json, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
TL = json.load(open(P("build/timeline.json")))
SR, DUR = 48000, TL["dur"]
N = int(DUR * SR)
rng = np.random.default_rng(3)
V = {k: v["t"] for k, v in TL["vo"].items()}
Wd = lambda l, i: TL["words"][l][min(i, len(TL["words"][l]) - 1)][1]
BEATS = TL["beats"]
beat = lambda t: min(BEATS, key=lambda b: abs(b - t))

def buf(): return np.zeros((N, 2))
music, fx, vo, real = buf(), buf(), buf(), buf()
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x, axis=0)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)
def place(dst, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l, sig * r], 1) * np.sqrt(2)
    if i < 0: sig, i = sig[-i:], 0
    j = min(N, i + len(sig))
    if j > i: dst[i:j] += sig[: j - i] * gain
def load(name, peak_db=None):
    sr, x = wavfile.read(P("build", name)); x = x.astype(np.float32) / 32768
    if x.ndim == 1: x = np.stack([x, x], 1)
    if sr != SR: x = resample_poly(x, SR, sr, axis=0)
    if peak_db is not None: x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)
    return x
def faded(x, fi=0.3, fo=0.6):
    n = len(x); e = np.ones(n); a, b = int(fi * SR), int(fo * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if b: e[n - b:] = np.linspace(1, 0, b)
    return x * e[:, None]
tt = lambda d: np.arange(int(d * SR)) / SR

# ------------------------------------------------------------ designed hits --
def whoosh(d=0.5, lo=300, hi=4000):
    t = tt(d); u = t / d; x = rng.standard_normal(len(t))
    return (bp(x, lo * 0.7, lo * 1.6) * (1 - u) + bp(x, hi * 0.6, min(hi * 1.5, 20000)) * u * 0.8) * np.sin(np.pi * u) ** 2
def impact(d=1.4, f=50, click=1.0):
    t = tt(d)
    body = np.sin(2 * np.pi * f * t * (1 + 0.8 * np.exp(-t * 18))) * np.exp(-t * 3.2)
    snap = hp(rng.standard_normal(len(t)), 1500) * np.exp(-t / 0.012) * 0.6 * click
    return body + snap
def slamhit(d=0.5):  # tight thud for type slams
    t = tt(d)
    return np.sin(2 * np.pi * 85 * t * (1 + 1.5 * np.exp(-t * 40))) * np.exp(-t * 10) + lp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.02) * 0.4
def riser(d=1.5):
    t = tt(d); u = t / d; x = rng.standard_normal(len(t))
    y = np.zeros(len(t)); seg = 2400
    for i in range(0, len(t), seg):
        fc = 400 * (8000 / 400) ** (i / len(t)); y[i:i + seg] = bp(x[i:i + seg], fc * 0.8, min(fc * 1.25, 20000))
    return lp(y, 9000) * u ** 2
def pop(f=900):
    t = tt(0.12); return np.sin(2 * np.pi * f * t * (1 + 0.5 * np.exp(-t * 60))) * np.exp(-t * 35)
def tick():
    t = tt(0.05); return np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.01) * 0.6 + hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.002) * 0.4
def shimmer(d=2.0):
    t = tt(d)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (1.5 + k)) * 0.25 for k, f in enumerate([1760, 2349, 2637, 3520]))
def tape(d=0.35):  # tape slapping on
    t = tt(d); return bp(rng.standard_normal(len(t)), 300, 4000) * np.exp(-t / 0.05) + slamhit(d) * 0.6

six = 3.6; dark = beat(7.55); room = 15.75; drop = beat(21.05); ko = Wd("l07", 3) - 0.04
lamp = beat(28.07); ribbon = beat(29.07); lib = beat(30.58); shelves = 32.45; top = 35.6; sing = beat(38.57)
dream = 42.2; doors = 45.45; open_ = Wd("l13", 5) - 0.05; mont = beat(48.3); cta = 52.5
mont_t = [mont]
for _ in range(7): mont_t.append(beat(mont_t[-1] + 0.51))

place(fx, whoosh(0.45), six - 0.35, 0.25); place(fx, impact(1.0, 60, 0.6), six, 0.35)
for i in range(6): place(fx, pop(700 + i * 90), six + 0.06 + i * 0.07, 0.12, pan=-0.4 if i < 3 else 0.4)
for i in range(30): place(fx, tick(), Wd("l03", 0) + 0.15 + rng.random() * 1.0, 0.03, pan=rng.uniform(-0.8, 0.8))
place(fx, riser(1.2), dark - 1.2, 0.12); place(fx, impact(2.0, 42), dark, 0.5)
place(fx, impact(1.6, 46), Wd("l04", 1) - 0.02, 0.55)
place(fx, tape(), Wd("l04", 4) - 0.02, 0.5); place(fx, tape(), Wd("l04", 5) - 0.02, 0.45)
place(fx, whoosh(0.6, 200, 2500), V["l05"] - 0.3, 0.2); place(fx, shimmer(2.5), V["l05"], 0.35)
place(fx, whoosh(0.5, 400, 5000), room, 0.2)
for w in (4, 6, 8): place(fx, slamhit(), Wd("l06", w) - 0.12, 0.45)
place(fx, riser(2.2), drop - 2.2, 0.22); place(fx, whoosh(0.3), drop - 0.25, 0.25); place(fx, impact(1.8, 48), drop, 0.6)
place(fx, slamhit(), ko, 0.5)
for i in range(16): place(fx, tick(), ko + i * 0.034, 0.05)
place(fx, whoosh(0.7, 300, 6000), Wd("l07", 7) + 0.4, 0.3)
place(fx, pop(600), Wd("l08", 3) - 0.06, 0.3); place(fx, pop(800), Wd("l08", 6) - 0.05, 0.22)
place(fx, whoosh(0.3), lamp - 0.15, 0.2); place(fx, whoosh(0.3), ribbon - 0.15, 0.2); place(fx, pop(1000), Wd("l08", 8), 0.25)
place(fx, impact(1.4, 55), lib, 0.45)
for i in range(15): place(fx, tick(), Wd("l08", 13) + 0.2 + i * 0.04, 0.05)
place(fx, whoosh(0.5), shelves - 0.2, 0.22); place(fx, whoosh(0.4), shelves + 0.4, 0.15)
place(fx, faded(load("sfx/page.wav", -14), 0.01, 0.3), shelves + 0.05, 0.4)
place(fx, whoosh(0.4), top - 0.2, 0.2); place(fx, pop(900), Wd("l10", 3) + 0.25, 0.25); place(fx, pop(700), Wd("l10", 5), 0.22)
place(fx, whoosh(0.4), sing - 0.2, 0.2)
place(fx, whoosh(0.4), dream - 0.2, 0.15)
place(fx, impact(1.2, 40, 0.3), doors, 0.4)
place(fx, riser(0.8), open_ - 0.8, 0.15); place(fx, whoosh(0.9, 200, 8000), open_, 0.35); place(fx, shimmer(2.0), open_ + 0.1, 0.3)
for i, t0 in enumerate(mont_t[1:]): place(fx, whoosh(0.22, 500, 5000), t0 - 0.12, 0.1)
place(fx, impact(1.4, 52), cta, 0.4); place(fx, pop(700), cta + 0.25, 0.2); place(fx, pop(850), cta + 0.45, 0.2)
place(fx, pop(1100), Wd("l14", 4) - 0.05, 0.25); place(fx, pop(1300), Wd("l14", 7) + 0.15, 0.3)
place(fx, shimmer(3.0), 55.5, 0.3)
place(fx, faded(load("sfx/fingers.wav", -16), 0.3, 0.8), shelves + 0.6, 0.6)
place(fx, faded(load("sfx/yard.wav", -22), 0.6, 1.0), mont, 0.6)

# the girls really singing at the opening, after "They sing on stage."
place(real, faded(hp(load("sfx/singing.wav", -6), 120), 0.25, 0.5), Wd("l11", 3) + 0.4, 1.0)
real[int((dream + 0.25) * SR):] = 0

# ---------------------------------------------------------------- the score --
score = load("music/score.wav")
place(music, score[: N], 0.0, 1.0)

# ---------------------------------------------------------------------- vo --
for k, v in TL["vo"].items():
    sr, x = wavfile.read(P("build/vo", k + "_c.wav")); x = x.astype(np.float32) / 32768
    if sr != SR: x = resample_poly(x, SR, sr)
    x = hp(x * (0.17 / np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))), 80)
    place(vo, np.stack([x, x], 1), v["t"], 1.0)

def ir(sec, damp, seed):
    r = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR
    x = lp(r.standard_normal((n, 2)) * np.exp(-t / damp)[:, None], 6000)
    return x / np.sqrt((x ** 2).sum(0))
def verb(x, sec, damp, wet, seed=1):
    h = ir(sec, damp, seed)
    return x + np.stack([fftconvolve(x[:, i], h[:, i])[:N] for i in range(2)], 1) * wet
fx = verb(fx, 1.6, 0.4, 0.18, 4)
vo = verb(vo, 1.0, 0.2, 0.06, 5)

# dynamics of the score: quieter under the 2007 section, room for the real singing
t = np.arange(N) / SR
dyn = np.interp(t, [0, 7.5, 8.0, 15.5, 16.0, 20.9, 21.1, 40.3, 40.6, 42.0, 42.4, 58.5, 60],
                   [0.9, 0.9, 0.62, 0.62, 0.8, 0.85, 1.0, 1.0, 0.45, 0.45, 1.0, 1.0, 0.0])
music *= dyn[:, None]
env = np.abs(vo).max(1); k = int(0.03 * SR); env = np.convolve(env, np.ones(k) / k, "same")
att, rel = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.35 * SR))
g = np.zeros(N); s = 0.0
for i in range(0, N, 32):
    e = env[i]; s = e + (s - e) * (att ** 32 if e > s else rel ** 32); g[i:i + 32] = s
duck = 1 - 0.68 * np.clip(g / 0.1, 0, 1)
mix = music * 0.78 * duck[:, None] + fx + vo + np.tanh(real * 2.6) * 0.8 * (1 - 0.4 * np.clip(g / 0.12, 0, 1))[:, None]
mix[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))[:, None] ** 2
mix = np.tanh(mix * 0.55) / 0.9
os.makedirs(P("build/film"), exist_ok=True)
wavfile.write(P("build/film/mix.wav"), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print("mix ok  peak %.2f  rms %.3f | music %.1f fx %.1f vo %.1f dB" % (np.abs(mix).max(), np.sqrt((mix ** 2).mean()),
      db(music * 0.85 * duck[:, None]), db(fx), db(vo)))
if os.environ.get("STEMS"):
    act = g > 0.06
    m = music * 0.78 * duck[:, None]
    print("while speaking: music %.1f  vo %.1f  fx %.1f dB" % (db(m[act]), db(vo[act]), db(fx[act])))
    print("between lines:  music %.1f dB" % db(m[~act]))
