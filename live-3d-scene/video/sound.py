# The film's soundtrack, made from scratch: sea, wind, gulls, rain, and a small piano-and-strings piece at 96 bpm.
import numpy as np, sys, wave
from numpy.fft import rfft, irfft, rfftfreq
SR, DUR, BEAT = 48000, 25.0, .625; N = int(SR * (DUR + .0)); t = np.arange(N) / SR; rng = np.random.default_rng(4)
def band(x, lo, hi, soft=.35):  # smooth band-pass
    f = np.maximum(rfftfreq(len(x), 1 / SR), 1); g = 1 / (1 + (lo / f) ** (2 / soft)) / (1 + (f / hi) ** (2 / soft)); return irfft(rfft(x) * g, len(x))
def env(points): p = np.array(points, float); return np.interp(t, p[:, 0], p[:, 1])
def put(buf, x, at, gain=1, pan=0):
    i = max(0, int(at * SR)); n = min(len(x), N - i)
    if n > 0: buf[0, i:i + n] += x[:n] * gain * np.cos((pan + 1) * np.pi / 4); buf[1, i:i + n] += x[:n] * gain * np.sin((pan + 1) * np.pi / 4)
noise = lambda: rng.standard_normal(N)
fx = np.zeros((2, N)); mus = np.zeros((2, N))
# sea: a steady wash, with waves that swell, break and hiss back
for c in (0, 1): fx[c] += band(noise(), 60, 420) * .10 + band(noise(), 300, 2400) * .035
for at, big in [(-.6, .8), (2.2, .9), (4.2, 1), (6.3, 1.3), (8.4, .8), (11.2, .5), (14.6, .9), (16.7, .8), (19.6, .5), (22.0, .6)]:
    L = int(4.2 * SR); s = np.arange(L) / SR; shape = np.where(s < 1.1, (s / 1.1) ** 2, np.exp(-(s - 1.1) * 1.15)); w = (band(rng.standard_normal(L), 90, 900) * .5 + band(rng.standard_normal(L), 900, 7000) * .42 * np.clip((s - .6) * 1.5, 0, 1)) * shape
    if at < 0: w = w[int(-at * SR):]; at = 0
    put(fx, w, at, .30 * big, rng.uniform(-.5, .5))
fx *= env([(0, 1), (8.7, 1), (8.9, .45), (13.6, .45), (13.9, 1), (17.4, .9), (17.6, .5), (25, .8)])
# wind up at the lamp room
wn = band(noise(), 220, 700, .2) * (.6 + .4 * np.sin(t * 1.7)) * env([(0, .1), (11, .1), (11.4, 1), (13.6, .9), (14, .15), (20, .15), (25, .35)]); fx += wn * .16
# gulls: falling, slightly rough calls
def gull(f, d):
    s = np.arange(int(d * SR)) / SR; k = s / d; fr = f * (1 + .28 * np.exp(-((k - .22) / .16) ** 2) - .22 * k) * (1 + .012 * np.sin(2 * np.pi * 31 * s)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return (np.sin(ph) + .55 * np.sin(2 * ph) + .3 * np.sin(3 * ph) + .12 * np.sin(4 * ph)) * np.sin(np.pi * np.clip(k, 0, 1)) ** .6 * (.8 + .2 * np.sin(2 * np.pi * 27 * s))
calls = np.zeros((2, N))
for at, f, d, g, p in [(1.0, 1180, .42, .5, -.6), (1.5, 1130, .34, .4, -.55), (1.92, 1090, .3, .3, -.5), (4.6, 1260, .4, .4, .6), (5.1, 1200, .32, .3, .6), (11.7, 1230, .44, .8, .4), (12.2, 1170, .34, .6, .45), (12.6, 1120, .3, .45, .5), (15.0, 1150, .4, .45, -.5), (15.5, 1100, .3, .3, -.45)]: put(calls, gull(f, d), at, g * .05, p)
# rain, with a hush before it
rn = env([(0, 0), (17.35, 0), (17.55, 1), (19.8, 1), (20.6, 0), (25, 0)])
for c in (0, 1): fx[c] += (band(noise(), 900, 9000) * .06 + band(noise(), 200, 700) * .04) * rn
for _ in range(150): L = int(.03 * SR); s = np.arange(L) / SR; put(fx, np.sin(2 * np.pi * rng.uniform(1500, 4200) * s) * np.exp(-s * 190), rng.uniform(17.5, 20.1), .05, rng.uniform(-1, 1))
# creaking boat
for at in (14.3, 15.6, 16.6): L = int(.5 * SR); s = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(170 + 40 * np.sin(s * 6)) / SR; put(fx, band(np.sign(np.sin(ph)) * rng.uniform(.5, 1, L), 300, 1300) * np.sin(np.pi * s / .5) ** 2, at, .035, .3)
# --- music
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(m, d=3.2, v=1):
    s = np.arange(int(d * SR)) / SR; f = hz(m); x = np.zeros_like(s)
    for h in range(1, 11): fh = f * h * np.sqrt(1 + .00035 * h * h); x += (np.sin(2 * np.pi * fh * s) + .5 * np.sin(2 * np.pi * fh * 1.0006 * s)) * v ** (h * .35) / h ** 1.55 * np.exp(-s * (.85 + h * .42) * (f / 330) ** .5) if fh < 15000 else 0
    return x * np.minimum(1, s / .004) * np.minimum(1, (d - s) / .2)
def strings(m, d, v=1):
    s = np.arange(int(d * SR)) / SR; x = np.zeros_like(s)
    for det in (-.07, -.03, .02, .06): ph = 2 * np.pi * np.cumsum(hz(m + det) * (1 + .0022 * np.sin(2 * np.pi * (5 + det * 6) * s + det * 50))) / SR; x += sum(np.sin(h * ph + det * h * 9) / h ** 1.75 for h in range(1, 9))
    return x * np.minimum(1, s / 1.1) * np.minimum(1, (d - s) / 1.2) * v * .25
bar = 4 * BEAT; chords = [(50, [62, 66, 69, 73]), (47, [62, 66, 69, 71]), (43, [59, 62, 66, 71]), (45, [61, 64, 69, 71]), (50, [62, 66, 69, 74]), (47, [62, 66, 71, 74]), (43, [62, 67, 71, 74]), (45, [61, 64, 69, 76]), (43, [62, 66, 71, 74]), (50, [62, 66, 69, 73])]
tune = {1: [(0, 78), (1.5, 76), (2.5, 74)], 2: [(0, 73), (2, 74)], 3: [(0, 76), (1.5, 74), (2.5, 73)], 4: [(0, 78), (1.5, 81), (3, 78)], 5: [(0, 83), (1.5, 81), (2.5, 78)], 6: [(0, 79), (2, 78)], 7: [(0, 76)], 8: [(0, 78), (2, 81)], 9: [(0, 74)]}
for i, (bass, ch) in enumerate(chords):
    at = i * bar; soft = .55 if i in (0, 7) else 1; d = bar + 1.4
    put(mus, piano(bass, 4, .7), at, .20 * soft, -.15)
    for k, st in enumerate([0, 1, 2, 3, 1, 2, 3, 2]):
        if i in (0, 9) and k % 2: continue
        put(mus, piano(ch[st], 2.6, .55), at + k * BEAT / 2 + rng.uniform(-.006, .006), .085 * soft, -.3 + st * .2)
    for b, m in tune.get(i, []): put(mus, piano(m, 3.4, .85), at + b * BEAT, .15, .12)
    lift = [0, .4, .6, .7, 1, 1, .9, .45, .9, 1][i]
    for k, m in enumerate([bass, *ch[:3]]): put(mus, strings(m + (0 if k else 12), d, 1), max(0, at - .15), .075 * lift, -.5 + k * .33)
    if i in (4, 5, 6, 8): put(mus, strings(ch[3] + 12, d, 1), at - .1, .032, .5)
def room(x, sec=2.4, wet=.3):  # a soft hall
    L = int(sec * SR); out = x.copy(); n = N + L
    for c in (0, 1): ir = band(rng.standard_normal(L), 180, 5200) * np.exp(-np.arange(L) / SR * 6.9 / sec); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); out[c] = x[c] + wet * irfft(rfft(x[c], n) * rfft(ir, n), n)[:N]
    return out
mix = room(mus, 2.6, .34) * .95 + room(calls, 1.8, .5) + fx * .62
mix *= env([(0, 0), (.12, 1), (23.7, 1), (25, 0)]); mix = np.tanh(mix / np.abs(mix).max() * 1.15) * .86
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32767).astype('<i2').tobytes())
