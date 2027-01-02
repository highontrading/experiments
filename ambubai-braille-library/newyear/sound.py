"""Sound for the New Year carousel: one ElevenLabs score across all five slides + designed sparkle.
    python3 newyear/sound.py  ->  build/newyear/audio/mix.wav (5 x 6.5 s = 32.5 s, unnormalized)
make.sh masters it to -14 LUFS, cuts it into one segment per slide and muxes each into its MP4,
so the music carries on as people swipe. Cue times mirror newyear/slides.js."""
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
SR, SL = 48000, 6.5
N = int(SL * 5 * SR)
rng = np.random.default_rng(27)
fx = np.zeros((N, 2))
def hp(x, f): return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x, axis=0)
def lp(x, f): return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x, axis=0)
def bp(x, a, b): return sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x, axis=0)
def place(sig, slide, t, gain=1.0, pan=0.0):
    i = int(((slide - 1) * SL + t) * SR)
    if i < 0: sig, i = sig[-i:], 0
    if sig.ndim == 1:
        sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], 1) * np.sqrt(2)
    j = min(N, i + len(sig))
    if j > i: fx[i:j] += sig[: j - i] * gain
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
PENTA = [76, 78, 81, 83, 86, 88, 90, 93]          # E major pentatonic, high

def chime(f, d=1.6):  # a soft glassy bell for each rising Braille cell
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in ((1, 1, 2.2), (2.0, 0.3, 4), (3.01, 0.12, 7))) * np.minimum(1, t / 0.003)
def shimmer(d=1.2, n=14):
    out = np.zeros(int(d * SR))
    for i in range(n):
        s = chime(hz(PENTA[i % len(PENTA)] + 12 * (i // len(PENTA))), 0.6) * 0.25
        k = int(i / n * (d - 0.6) * SR); out[k:k + len(s)] += s[: len(out) - k]
    return out
def whoosh(d=0.5):
    t = tt(d); u = t / d; x = rng.standard_normal(len(t))
    return (bp(x, 300, 900) * (1 - u) + bp(x, 2500, 7000) * u) * np.sin(np.pi * u) ** 2
def crackle(d=1.4):  # a firework bursting into sparks
    t = tt(d); x = np.zeros(len(t))
    boom = np.sin(2 * np.pi * 70 * t * (1 + np.exp(-t * 30))) * np.exp(-t * 7) * 0.7
    for _ in range(60):
        k = int(rng.random() ** 0.7 * (d - 0.05) * SR); L = int(0.006 * SR)
        x[k:k + L] += hp(rng.standard_normal(L), 3000) * rng.random() * np.exp(-k / SR * 1.8)
    return boom + x * 0.6
def pop(f=900):
    t = tt(0.15); return np.sin(2 * np.pi * f * t * (1 + 0.4 * np.exp(-t * 50))) * np.exp(-t * 30)

# slide 1: five gold cells rise (the first ones are already up on frame 1), three fireworks
for ci in range(5):
    at = -0.5 + ci * 0.16 + 0.1
    if at > 0.02: place(chime(hz(PENTA[ci])), 1, at, 0.22, pan=-0.4 + ci * 0.2)
for at, pan in ((2.3, -0.5), (3.3, 0.5), (4.6, 0.3)):
    place(whoosh(0.4), 1, at - 0.05, 0.12, pan); place(crackle(), 1, at + 0.35, 0.22, pan)
# slide 2: the reveal, cell by cell, then "happy new year" in small Braille
place(whoosh(0.5), 2, 0.15, 0.1)
for ci in range(5): place(chime(hz(PENTA[ci + 1])), 2, 0.9 + ci * 0.14 + 0.1, 0.2, pan=-0.4 + ci * 0.2)
for ci in range(5): place(pop(1400 + ci * 80), 2, 1.5 + ci * 0.18, 0.05)
place(shimmer(1.0), 2, 3.6, 0.5)
# slide 3: the dance frame, then three arches of smiling faces
place(whoosh(0.6), 3, 0.7, 0.13)
for i, pan in enumerate((-0.5, 0.0, 0.5)): place(chime(hz(PENTA[3 + i])), 3, 1.3 + i * 0.2 + 0.1, 0.18, pan)
# slide 4: each wish lands with a chime
for i in range(3): place(chime(hz(PENTA[2 + i * 2])), 4, 1.0 + i * 0.45 + 0.05, 0.2)
# slide 5: fireworks over the school, the button, "happy new year" in Braille
for at, pan in ((0.4, -0.6), (1.2, 0.6), (2.0, 0.0), (2.9, -0.4), (3.7, 0.4), (4.6, -0.2), (5.4, 0.3)):
    place(whoosh(0.4), 5, at - 0.05, 0.1, pan); place(crackle(), 5, at + 0.35, 0.2, pan)
place(shimmer(1.2), 5, 1.2, 0.45); place(pop(1000), 5, 2.3, 0.2)

def ir(sec, damp):
    n = int(sec * SR); t = np.arange(n) / SR
    x = lp(np.random.default_rng(3).standard_normal((n, 2)) * np.exp(-t / damp)[:, None], 7000)
    return x / np.sqrt((x ** 2).sum(0))
h = ir(2.2, 0.6)
fx = fx + np.stack([fftconvolve(fx[:, i], h[:, i])[:N] for i in range(2)], 1) * 0.35

sr, m = wavfile.read(P("build/newyear/audio/score.wav")); m = m.astype(np.float32) / 32768
if sr != SR: m = resample_poly(m, SR, sr, axis=0)
music = np.zeros((N, 2)); music[: min(N, len(m))] = m[:N]
mix = music * 0.9 + fx
mix[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))[:, None]
mix = np.tanh(mix * 0.9) / 0.9
wavfile.write(P("build/newyear/audio/mix.wav"), SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print("mix ok  peak %.2f | music %.1f  fx %.1f dB" % (np.abs(mix).max(), db(music * 0.9), db(fx)))
