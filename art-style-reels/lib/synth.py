"""Tiny numpy-only synth kit shared by every style's sound script."""
import pathlib
import wave

import numpy as np

SR, DUR = 48000, 12.0
N = int(SR * DUR)
T = np.arange(N) / SR


class Mix:
    def __init__(self, seed=1):
        self.L, self.R = np.zeros(N), np.zeros(N)
        self.rng = np.random.default_rng(seed)

    def put(self, sig, t0=0.0, gain=1.0, pan=0.0):
        i = int(t0 * SR); j = min(N, i + len(sig))
        if j <= i:
            return
        self.L[i:j] += sig[: j - i] * gain * np.sqrt(0.5 * (1 - pan))
        self.R[i:j] += sig[: j - i] * gain * np.sqrt(0.5 * (1 + pan))

    def noise(self, n=N):
        return self.rng.standard_normal(n)

    def write(self, path, verb_amt=0.35):
        L2, R2 = verb(self.L, verb_amt), verb(np.roll(self.R, 7), verb_amt)
        st = np.tanh(np.stack([L2, R2], 1) * 1.4) / 1.4
        st *= 0.89 / np.max(np.abs(st))
        k = int(0.05 * SR); st[-k:] *= np.linspace(1, 0, k)[:, None]
        pathlib.Path(path).parent.mkdir(parents=True, exist_ok=True)
        with wave.open(str(path), "wb") as f:
            f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
            f.writeframes((st * 32767).astype("<i2").tobytes())
        print("->", path)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def smooth(t, a, b):
    x = np.clip((t - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)


def lp(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / cutoff) ** 4), len(x))


def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), len(x))


def chime(m, d=1.2, bright=0.3):
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 8)) * np.exp(-t * 4.5) * np.minimum(1, t / 0.003)


def boom(d=1.5):
    t = tt(d)
    return np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 18)) * t) * np.exp(-t * 3.5)


def verb(x, amt=0.35):
    y = x.copy()
    for d, g in ((0.031, 0.5), (0.047, 0.45), (0.071, 0.4), (0.113, 0.35), (0.167, 0.3)):
        n = int(d * SR); z = np.zeros_like(x)
        for rep in range(1, 6):
            if rep * n >= len(x):
                break
            z[rep * n:] += x[: len(x) - rep * n] * g ** rep
        y += lp(z, 5000) * amt
    return y
