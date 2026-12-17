"""Score + sound design + VO mix for SIX DOTS.

Music is synthesized here (felt piano, warm pad, bass, bells) and follows the film's sections.
Foley comes from ElevenLabs (build/sfx), the voice from ElevenLabs (build/vo/*_c.wav).
    python3 film/sound.py  ->  build/film/mix.wav (48 kHz stereo, 60 s, unnormalized)
"""
import json, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
TL = json.load(open(P("build/timeline.json")))
SR = 48000
DUR = TL["dur"]
N = int(DUR * SR)
rng = np.random.default_rng(3)
V = {k: v["t"] for k, v in TL["vo"].items()}
Wd = lambda l, i: TL["words"][l][min(i, len(TL["words"][l]) - 1)][1]

def buf(): return np.zeros((N, 2))
piano, pad, bass, bells, fx, vo = buf(), buf(), buf(), buf(), buf(), buf()

NOTES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def hz(n):
    s = NOTES[n[0]] + (1 if "#" in n else 0) - (1 if (len(n) > 2 and n[1] == "b") else 0)
    return 440.0 * 2 ** ((s + 12 * (int(n[-1]) + 1) - 69) / 12)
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

# ------------------------------------------------------------- instruments --
def felt_piano(f, dur, vel):
    """Additive felt piano: slightly stretched partials, soft hammer, quick top-end decay."""
    n = int((dur + 2.5) * SR); t = np.arange(n) / SR
    B = 0.00035
    x = np.zeros(n)
    for k in range(1, 10):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 9000: break
        amp = (1 / k ** 1.35) * (0.55 + 0.45 * vel) ** (k * 0.35)
        dec = 0.45 + 0.42 * k + f / 900
        x += amp * np.sin(2 * np.pi * fk * t + rng.random() * 6.28) * np.exp(-t * dec)
    att = np.minimum(1, t / 0.006)
    rel = np.where(t > dur, np.exp(-(t - dur) * 5), 1.0)
    x *= att * rel
    ham = lp(rng.standard_normal(int(0.012 * SR)) * np.exp(-np.arange(int(0.012 * SR)) / SR / 0.003), 1800)
    x[: len(ham)] += ham * 0.05 * vel
    return lp(x, 1800 + 2600 * vel) * vel

def pad_voice(freqs, dur, cutoff, att=1.6, rel=2.0):
    n = int((dur + rel) * SR); t = np.arange(n) / SR
    x = np.zeros((n, 2))
    for f in freqs:
        for d, side in ((-0.09, 0), (0.0, None), (0.08, 1)):
            ph = rng.random()
            saw = 2 * ((f * 2 ** (d / 12) * t + ph) % 1) - 1
            vib = 1 + 0.0025 * np.sin(2 * np.pi * 5.1 * t + ph * 6)
            saw = 2 * ((f * 2 ** (d / 12) * vib * t + ph) % 1) - 1
            if side is None: x += saw[:, None] * 0.6
            else: x[:, side] += saw
    env = np.minimum(1, t / att) * np.where(t > dur, np.exp(-(t - dur) * 3 / rel), 1.0)
    x = lp(x, cutoff, 2) * env[:, None]
    return x / (len(freqs) * 2.2)

def bell(f, vel, dur=3.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in
            ((1, 1, 1.3), (2.76, 0.35, 2.8), (5.4, 0.18, 5), (8.93, 0.08, 8)))
    return x * np.minimum(1, t / 0.002) * vel

def tick(vel=1.0):
    n = int(0.06 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.012) * 0.6
    x += hp(rng.standard_normal(n), 2500) * np.exp(-t / 0.0025) * 0.5
    x += np.sin(2 * np.pi * 640 * t) * np.exp(-t / 0.02) * 0.35
    return x * vel

def whoosh(dur=0.8, lo=300, hi=3200):
    """Airy swell: noise that brightens as it rises (crossfade of a dark and a bright band)."""
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    x = rng.standard_normal(n)
    dark, bright = bp(x, lo * 0.7, lo * 1.6), bp(x, hi * 0.6, min(hi * 1.5, 20000))
    env = np.sin(np.pi * u) ** 2 * (0.4 + 0.6 * u)
    return (dark * (1 - u) + bright * u * 0.8) * env

def sub(f=48, dur=1.6):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * f * t * (1 + 0.15 * np.exp(-t * 6))) * np.exp(-t * 2.2) * np.minimum(1, t / 0.01)

# ----------------------------------------------------------------- harmony --
# (start, bass, chord tones for the arpeggio, rate in s per note, piano vel, pad cutoff)
CH = [
    (0.0,  "D2",  ["D3", "A3", "E4", "F#4", "A4"], 0.84, 0.34, 700),
    (5.6,  "G2",  ["G3", "D4", "F#4", "A4", "B4"], 0.84, 0.36, 700),
    (10.2, "B1",  ["B2", "F#3", "D4", "F#4"], 1.25, 0.40, 480),
    (14.4, "E2",  ["E3", "B3", "D4", "G4"], 1.25, 0.36, 480),
    (18.6, "G2",  ["G3", "D4", "B4", "D5", "A4"], 0.42, 0.30, 900),
    (22.0, "F#2", ["F#3", "D4", "A4", "D5", "A4"], 0.42, 0.30, 900),
    (25.2, "B1",  ["B2", "F#3", "D4", "A4", "F#4"], 0.42, 0.32, 1000),
    (27.6, "A1",  ["A2", "E3", "C#4", "A4", "E4"], 0.42, 0.33, 1000),
    (30.3, "D2",  ["D3", "A3", "F#4", "A4", "D5", "A4"], 0.42, 0.40, 1500),
    (33.75, "C#2", ["A3", "E4", "A4", "C#5", "E5"], 0.42, 0.40, 1500),
    (36.0, "B1",  ["B2", "F#3", "D4", "F#4", "B4"], 0.42, 0.36, 1300),
    (40.2, "G1",  ["G2", "D3", "B3", "D4", "G4"], 0.84, 0.34, 1100),
    (43.4, "D2",  ["D3", "A3", "F#4", "A4", "D5", "E5"], 0.42, 0.42, 1900),
    (46.4, "G2",  ["G3", "D4", "B4", "D5", "F#5"], 0.42, 0.40, 1700),
    (49.9, "A2",  ["A3", "E4", "C#5", "E5", "A5"], 0.42, 0.42, 1700),
    (52.0, "B1",  ["B2", "F#3", "D4", "F#4", "B4"], 0.42, 0.40, 1600),
    (54.5, "G2",  ["G3", "D4", "B4", "D5", "G5"], 0.42, 0.42, 1800),
    (56.7, "A2",  ["A3", "E4", "C#5", "E5"], 0.42, 0.42, 1800),
    (57.8, "D2",  ["D3", "A3", "F#4", "A4", "D5"], 0.0, 0.48, 1500),
]
for idx, (t0, bs, tones, rate, vel, cut) in enumerate(CH):
    t1 = CH[idx + 1][0] if idx + 1 < len(CH) else DUR
    d = t1 - t0
    # pad (no pad in the first seconds: just piano and room)
    padgain = 0.0 if t0 < 5 else 0.22 if t0 < 30 else 0.3
    if padgain:
        place(pad, pad_voice([hz(n) for n in tones[:4]], d, cut, att=1.2 if t0 > 30 else 1.8), t0 - 0.15, padgain)
    # bass from the second section on
    if t0 >= 10:
        place(bass, felt_piano(hz(bs), d, 0.55), t0, 0.5)
    # arpeggio
    if rate > 0:
        k, t = 0, t0
        while t < t1 - 0.05:
            n = tones[k % len(tones)]
            v = vel * (1.0 if k % len(tones) == 0 else 0.78) * (0.92 + 0.16 * rng.random())
            place(piano, felt_piano(hz(n), rate * 1.8, v), t + rng.normal(0, 0.008), 1.0, pan=0.35 * np.sin(k * 1.3))
            k += 1; t += rate
    else:  # final chord, rolled, ringing out
        for k, n in enumerate(tones):
            place(piano, felt_piano(hz(n), 3.0, vel * (1 if k == 0 else 0.8)), t0 + k * 0.05, 1.0, pan=(k - 2) * 0.15)
# a few melody notes on the library reveal and the world pull-back
for t, n, v in [(30.3, "F#5", 0.42), (31.55, "A5", 0.36), (33.75, "E5", 0.4), (35.0, "C#5", 0.34),
                (43.4, "F#5", 0.45), (44.65, "A5", 0.4), (46.4, "B5", 0.4), (49.9, "C#6", 0.38), (52.0, "D6", 0.36),
                (54.5, "D6", 0.38), (56.7, "C#6", 0.36), (57.8, "D6", 0.42)]:
    place(piano, felt_piano(hz(n), 1.8, v), t, 0.9, pan=0.1)

# ------------------------------------------------------------- sound design --
def braille_ticks(t0, cells, stagger, gain, x0=0):
    for i in range(cells):
        place(fx, tick(0.8 + 0.4 * rng.random()), t0 + i * stagger + 0.12, gain, pan=-0.5 + i / max(1, cells - 1))
braille_ticks(-0.35, 13, 0.08, 0.10)          # close / your / eyes
braille_ticks(2.95, 9, 0.07, 0.09)           # find / a / book
for i in range(6): place(fx, tick(1.0), V["l11"] + 0.05 + i * 0.1 + 0.1, 0.16, pan=-0.3 if i < 3 else 0.3)   # six dots
for i in range(48):  # 63 patterns flicker: fast soft ticks
    tt = Wd("l11", 2) + 1.4 * (i / 48) ** 1.2
    place(fx, tick(0.6), tt, 0.04, pan=rng.uniform(-0.4, 0.4))
for i in range(60):  # one dot becomes seventy-five
    place(fx, tick(0.5 + 0.5 * rng.random()), 25.4 + rng.random() * 1.0, 0.035, pan=rng.uniform(-0.7, 0.7))
for i in range(40):  # the field of braille rises outward
    place(fx, tick(0.5), Wd("l11", 4) + 0.1 + rng.random() ** 1.5 * 1.6, 0.03, pan=rng.uniform(-0.9, 0.9))
braille_ticks(V["l09"] + 0.25, 15, 0.045, 0.05)
braille_ticks(57.6, 9, 0.05, 0.05)
# eleven warm lights come on (bells, D pentatonic), and one comes back
for i, n in enumerate(["D5", "E5", "F#5", "A5", "B5", "D6", "B5", "A5", "F#5", "E5", "D5"]):
    place(bells, bell(hz(n), 0.18), 10.95 + i * 0.05, 1.0, pan=-0.6 + i * 0.12)
place(bells, bell(hz("A5"), 0.5, 4), V["l05"] + 0.05, 1.0)
place(bells, bell(hz("E6"), 0.3, 4), V["l05"] + 0.08, 1.0)
place(fx, sub(46, 2.0), Wd("l04", 1) - 0.05, 0.5)            # 2007
place(fx, whoosh(0.9, 250, 2600), 9.65, 0.10)
place(fx, whoosh(1.0, 200, 4000), 17.95, 0.10)
place(fx, whoosh(0.9, 300, 3000), 29.9, 0.09)
place(fx, whoosh(0.8, 400, 3000), 35.5, 0.08)
place(fx, whoosh(0.9, 300, 3000), 53.8, 0.09)

def load(name, gain_db=None):
    sr, x = wavfile.read(P("build", name))
    x = x.astype(np.float32) / 32768
    if x.ndim == 1: x = np.stack([x, x], 1)
    if sr != SR: x = resample_poly(x, SR, sr, axis=0)
    if gain_db is not None:  # normalize peak to gain_db
        x = x / (np.abs(x).max() + 1e-9) * 10 ** (gain_db / 20)
    return x
def faded(x, fi=0.3, fo=0.6):
    n = len(x); e = np.ones(n)
    a, b = int(fi * SR), int(fo * SR)
    e[:a] = np.linspace(0, 1, a); e[n - b:] = np.linspace(1, 0, b)
    return x * e[:, None]
place(fx, faded(load("sfx/fingers.wav", -16), 0.4, 1.0), 0.0, 0.55)
place(fx, faded(load("sfx/fingers.wav", -16), 0.3, 1.0), 36.5, 0.8)
place(fx, faded(load("sfx/page.wav", -12), 0.02, 0.4), 5.25, 0.45)
place(fx, faded(load("sfx/page.wav", -12), 0.02, 0.4), 30.45, 0.4)
place(fx, faded(load("sfx/yard.wav", -20), 1.0, 1.4), 27.1, 0.7)
place(fx, faded(load("sfx/book.wav", -12), 0.01, 0.5), Wd("l13", 8) + 0.05, 0.35)
# the girls really singing at the opening (from the school's video), under "found their voice in music"
real = buf()
place(real, faded(hp(load("sfx/singing.wav", -6), 120), 0.9, 1.2), 46.2, 1.0)

# ---------------------------------------------------------------------- vo --
for k, v in TL["vo"].items():
    sr, x = wavfile.read(P("build/vo", k + "_c.wav"))
    x = x.astype(np.float32) / 32768
    if sr != SR: x = resample_poly(x, SR, sr)
    rms = np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))
    x = x * (0.16 / rms)
    x = hp(x, 80)
    place(vo, np.stack([x, x], 1), v["t"], 1.0)

# ------------------------------------------------------------------- reverb --
def ir(sec, damp, seed):
    r = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR
    x = r.standard_normal((n, 2)) * np.exp(-t / damp)[:, None]
    x = lp(x, 5500); x[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
    return x / np.sqrt((x ** 2).sum(0))
def verb(x, sec, damp, wet, seed=1):
    h = ir(sec, damp, seed)
    y = np.stack([fftconvolve(x[:, i], h[:, i])[:N] for i in range(2)], 1)
    return x * (1 - wet * 0.4) + y * wet
piano = verb(piano, 3.6, 0.9, 0.55, 1)
bells = verb(bells, 4.0, 1.2, 0.7, 2)
pad = verb(pad, 3.0, 1.0, 0.4, 3)
fx = fx * 0.8 + verb(fx, 1.8, 0.45, 0.25, 4) * 0.2
vo = vo + verb(vo, 1.2, 0.25, 0.08, 5)

music = piano * 0.42 + pad * 1.1 + bass * 0.5 + bells * 0.6
# the score steps back while the real singing plays
music *= (1 - 0.55 * np.interp(np.arange(N) / SR, [45.8, 46.8, 53.2, 54.4], [0, 1, 1, 0]))[:, None]
music = music + np.tanh(real * 2.6) * 0.75
# section dynamics: hush in the hook, lift at the library, swell at the world, breathe out at the end
tt = np.arange(N) / SR
dyn = np.interp(tt, [0, 5, 10.2, 18.6, 30.3, 43.4, 46, 54.5, 58, 60], [0.75, 0.85, 0.8, 0.9, 1.08, 1.18, 1.05, 1.12, 1.0, 0.0])
music *= dyn[:, None]
# duck the music under the voice
env = np.abs(vo).max(1)
k = int(0.03 * SR)
env = np.convolve(env, np.ones(k) / k, "same")
att, rel = np.exp(-1 / (0.05 * SR)), np.exp(-1 / (0.45 * SR))
g = np.zeros(N); s = 0.0
for i in range(0, N, 32):
    v = env[i]; s = v + (s - v) * (att ** 32 if v > s else rel ** 32); g[i:i + 32] = s
duck = 1 - 0.42 * np.clip(g / 0.12, 0, 1)
mix = music * duck[:, None] + fx + vo
# end: everything fades over the last 0.6 s
mix[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))[:, None] ** 2
mix = np.tanh(mix * 0.5) / 0.9
os.makedirs(P("build/film"), exist_ok=True)
wavfile.write(P("build/film/mix.wav"), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
print("mix ok  peak %.2f  rms %.3f" % (np.abs(mix).max(), np.sqrt((mix ** 2).mean())))
if os.environ.get("STEMS"):
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    m = music * duck[:, None]
    print("stem rms dB  music %.1f  (piano %.1f pad %.1f bass %.1f bells %.1f)  fx %.1f  vo %.1f" % (
        db(m), db(piano * 0.42), db(pad * 0.55), db(bass * 0.5), db(bells * 0.6), db(fx), db(vo)))
    for a, b in [(0, 5), (10, 18), (30, 36), (43, 46), (46.5, 54), (54, 60)]:
        i, j = int(a * SR), int(b * SR)
        print(f"  {a:>4}-{b:<4} music {db(m[i:j]):6.1f}  fx {db(fx[i:j]):6.1f}  vo {db(vo[i:j]):6.1f}")
