"""Sound for Sketch to Glow, synthesized with numpy only. No samples.

Phase times match PH in stage.js.
    python3 sound.py  ->  build/sound.wav (48 kHz stereo, 12.0 s)
"""
import pathlib
import wave

import numpy as np

SR, DUR = 48000, 12.0
N = int(SR * DUR)
T = np.arange(N) / SR
rng = np.random.default_rng(3)
L = np.zeros(N)
Rr = np.zeros(N)
PH = {"sketch": 0.0, "paint": 2.6, "move": 4.6, "glow": 7.0, "post": 9.4}


def hz(m):  # midi -> Hz
    return 440.0 * 2 ** ((m - 69) / 12)


def onepole(x, a):  # simple low-pass, a in (0,1): higher = darker
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp_fft(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def bp_fft(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (lo / np.maximum(f, 1)) ** 4)) * (1 / (1 + (f / hi) ** 4))
    return np.fft.irfft(X, len(x))


def put(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    j = min(N, i + len(sig))
    if j <= i:
        return
    L[i:j] += sig[: j - i] * gain * np.sqrt(0.5 * (1 - pan))
    Rr[i:j] += sig[: j - i] * gain * np.sqrt(0.5 * (1 + pan))


def smooth(t, a, b):
    x = np.clip((t - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


# --- pad: a slow D-major-pentatonic chord that opens up as night falls ---
night = smooth(T, PH["glow"], PH["glow"] + 1.0)
fade = smooth(T, 0, 1.2) * (1 - smooth(T, 11.2, 12.0) * 0.85)
for k, m in enumerate([50, 57, 62, 66, 69, 76]):
    bright = 1.0 if k < 4 else night
    for det in (-0.12, 0.12):
        ph = 2 * np.pi * hz(m + det) * T + k
        tone = np.sin(ph) + 0.25 * night * np.sin(2 * ph)
        put(tone * fade * bright * 0.035 * (1 + 0.3 * np.sin(T * 0.4 + k)), 0, pan=det * 4)

# --- sketch: pen scratching while lines are drawn ---
noise = rng.standard_normal(N)
scr = bp_fft(noise, 2500, 7000)
act = smooth(T, 0.1, 0.3) * (1 - smooth(T, 2.3, 2.6))
grit = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7.3 * T) * np.sin(2 * np.pi * 2.1 * T + 1))
put(scr * act * grit * 0.05, 0, pan=-0.2)

# --- paint: water drops for each blooming patch and splatter ---
def drop(f0=900, f1=280, d=0.18):
    t = np.arange(int(d * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)

for k, t0 in enumerate([2.95, 3.1, 3.25, 3.4, 3.55]):
    put(drop(900 + 120 * k, 260 + 30 * k), t0, 0.32, pan=(-0.4, 0.3, -0.1, 0.4, 0.0)[k])
for t0 in rng.uniform(3.0, 3.8, 10):
    put(drop(1700, 700, 0.07), t0, 0.08, pan=rng.uniform(-0.8, 0.8))
wash = lp_fft(noise, 900) * smooth(T, 2.6, 2.9) * (1 - smooth(T, 3.6, 4.4))
put(wash * 0.06, 0)

# --- move: a whoosh as the koi launches, then soft swirl ---
w = bp_fft(rng.standard_normal(N), 200, 2200)
env = smooth(T, 4.4, 4.9) * (1 - smooth(T, 4.9, 6.0))
put(w * env * 0.22, 0, pan=0.3)
swirl = lp_fft(rng.standard_normal(N), 500) * smooth(T, 4.8, 5.5) * (1 - smooth(T, 9.0, 10.0)) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * T))
put(swirl * 0.07, 0)

# --- glow: a riser into night, then sparkling pentatonic chimes ---
riser = bp_fft(rng.standard_normal(N), 1500, 9000) * smooth(T, 6.0, 7.0) * (1 - smooth(T, 7.0, 7.4))
put(riser * 0.12, 0)

def chime(m, d=1.2):
    t = np.arange(int(d * SR)) / SR
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 8)) * np.exp(-t * 4.5) * np.minimum(1, t / 0.003)

scale = [74, 76, 78, 81, 83, 86, 88, 90, 93]
t0 = 7.05
while t0 < 9.3:
    put(chime(int(rng.choice(scale))), t0, 0.06, pan=rng.uniform(-0.7, 0.7))
    t0 += rng.uniform(0.07, 0.22)

# --- post: hit on the flash, chimes as the title writes, a final ding ---
t = np.arange(int(1.5 * SR)) / SR
boom = np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 18)) * t) * np.exp(-t * 3.5)
put(boom * 0.55, PH["post"])
put(bp_fft(rng.standard_normal(len(t)), 300, 6000) * np.exp(-t * 9) * 0.25, PH["post"])
for k, m in enumerate([62, 66, 69, 74, 78, 81]):
    put(chime(m, 1.8), 9.75 + k * 0.2, 0.09, pan=-0.5 + k * 0.2)
put(chime(86, 2.2), 11.0, 0.12)
put(chime(93, 2.2), 11.02, 0.05)

# --- a feedback-delay "reverb" and master ---
def verb(x):
    y = x.copy()
    for d, g in ((0.031, 0.5), (0.047, 0.45), (0.071, 0.4), (0.113, 0.35), (0.167, 0.3)):
        n = int(d * SR)
        z = np.zeros_like(x)
        for rep in range(1, 6):
            if rep * n >= len(x):
                break
            z[rep * n:] += x[: len(x) - rep * n] * g ** rep
        y += lp_fft(z, 5000) * 0.35
    return y

L2, R2 = verb(L), verb(np.roll(Rr, 7))
st = np.stack([L2, R2], 1)
st = np.tanh(st * 1.4) / 1.4
st *= 0.89 / np.max(np.abs(st))
st[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))[:, None]
pathlib.Path("build").mkdir(exist_ok=True)
with wave.open("build/sound.wav", "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((st * 32767).astype("<i2").tobytes())
print("-> build/sound.wav", f"peak {20 * np.log10(np.max(np.abs(st))):.1f} dBFS")
