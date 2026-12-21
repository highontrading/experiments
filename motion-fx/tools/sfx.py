"""MOTION FX sound library: original motion-design sound effects, synthesised from scratch (no samples, seeded = repeatable).

Sound language taken from the reference reels (REFERENCES.md):
  * every element that lands gets a PITCHED cue, and repeated elements climb a scale (swatch pings, wire pops)
  * air, not cartoon: short band-passed noise swishes for motion, long doppler whooshes for camera moves
  * the big moment gets ONE full-spectrum hit (sub + transient + room) or an 808 sub drop
  * digital textures for data: odometer ticks, blips, pixel crackle; glass taps for UI surfaces
All files: 48 kHz, 16-bit stereo WAV, peak -1 dBFS (level each cue in the effect's sfx list).

usage: python3 sfx.py [out_dir]       (default: ../web/assets/sfx)
"""
import json
import os
import sys
import wave

import numpy as np
from scipy import signal

SR = 48000
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "web", "assets", "sfx")
LIB = {}


def snd(name, desc):
    def deco(fn):
        LIB[name] = (fn, desc)
        return fn
    return deco


# ------------------------------------------------------------------ building blocks
def tt(sec):
    return np.arange(int(sec * SR)) / SR


def rng(seed):
    return np.random.default_rng(seed)


def env(n, a, d, curve=6.0, hold=0.0):
    """attack a s (sine-shaped), optional hold, exponential decay over d s."""
    t = np.arange(n) / SR
    e = np.ones(n)
    if a > 0:
        m = t < a
        e[m] = np.sin(0.5 * np.pi * t[m] / a) ** 2
    m = t > a + hold
    e[m] = np.exp(-curve * (t[m] - a - hold) / max(d, 1e-4))
    return e


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, min(f, SR * 0.45), "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "high", fs=SR, output="sos"), x)


def bp_sweep(x, f_of_t, q=1.2, block=128):
    """band-pass with a moving centre frequency (block-wise, state carried)."""
    y = np.zeros_like(x)
    zi = None
    for i in range(0, len(x), block):
        fc = float(np.clip(f_of_t(i / SR), 40, SR * 0.42))
        bw = fc / q
        sos = signal.butter(1, [max(20, fc - bw / 2), min(SR * 0.45, fc + bw / 2)], "band", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        y[i:i + block], zi = signal.sosfilt(sos, x[i:i + block], zi=zi)
    return y


def chirp(t, f0, f1, curve="exp"):
    if curve == "exp":
        f = f0 * (f1 / f0) ** (t / t[-1])
    else:
        f = f0 + (f1 - f0) * (t / t[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / SR), f


def bell(t, f, partials=((1, 1, 1), (2.76, .35, 1.8), (5.4, .12, 3.2), (8.93, .05, 5)), decay=0.6):
    """inharmonic glassy bell: (ratio, amp, decay multiplier)."""
    y = np.zeros_like(t)
    for r, a, dm in partials:
        y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dm / decay * 4)
    return y


def click(n, seed=1, f=6000, dur=0.004):
    r = rng(seed)
    k = int(dur * SR)
    x = np.zeros(n)
    x[:k] = r.standard_normal(k) * np.exp(-np.arange(k) / (k / 5))
    return hp(x, f * 0.5)


def reverb(x, sec=1.2, wet=0.25, damp=5000, seed=9, pre=0.012):
    """stereo room: decorrelated exponentially decaying noise IR, darkened."""
    r = rng(seed)
    x = np.asarray(x, np.float64).copy()
    k = min(len(x) // 4, int(0.012 * SR))
    x[-k:] *= np.linspace(1, 0, k) ** 2                       # never truncate a sounding dry signal (click)
    n = int(sec * SR)
    t = np.arange(n) / SR
    out = []
    for ch in range(2):
        ir = r.standard_normal(n) * np.exp(-6.9 * t / sec)
        ir = lp(ir, damp) * np.linspace(1, 0.4, n)
        ir = np.r_[np.zeros(int(pre * SR)), ir]
        ir /= np.sqrt((ir ** 2).sum())
        out.append(signal.fftconvolve(x, ir)[: len(x) + n])
    dry = np.r_[x, np.zeros(len(out[0]) - len(x))]
    return np.stack([dry * (1 - wet * 0.5) + wet * out[0], dry * (1 - wet * 0.5) + wet * out[1]], 1)


def stereo(x, width=0.0, seed=3):
    """mono -> stereo; width > 0 adds a short decorrelated haas side."""
    if width <= 0:
        return np.stack([x, x], 1)
    d = int(0.0007 * SR)
    side = np.r_[np.zeros(d), x[:-d]] if d else x
    return np.stack([x + width * (side - x) * 0.5, x - width * (side - x) * 0.5], 1)


def sat(x, drive=2.0):
    return np.tanh(x * drive) / np.tanh(drive)


def fade(y, ms=6):
    k = int(ms / 1000 * SR)
    y = y.copy()
    y[-k:] *= np.linspace(1, 0, k)[:, None] if y.ndim == 2 else np.linspace(1, 0, k)
    return y


# ------------------------------------------------------------------ the library
SCALE = [1046.5, 1318.5, 1568.0, 1760.0, 2093.0, 2637.0]   # C6 E6 G6 A6 C7 E7 (major pentatonic, climbs)


def ping(f, seed):
    t = tt(0.9)
    y = bell(t, f, decay=0.35) * env(len(t), 0.0015, 0.8, 5)
    y += 0.25 * np.sin(2 * np.pi * f * 0.5 * t) * env(len(t), 0.002, 0.25, 6)    # body
    y += 0.3 * click(len(t), seed, 7000)
    return reverb(y, 0.9, 0.22, 7000, seed)


for i, f in enumerate(SCALE):
    snd(f"mfx-ping-{i + 1}", f"Glassy UI ping, step {i + 1} of a rising pentatonic scale (use 1, 2, 3... for elements landing in sequence)")(
        lambda f=f, i=i: ping(f, 20 + i))


@snd("mfx-glass", "Crisp glass tap: a glass pill, card or tile touching down")
def _():
    t = tt(0.7)
    y = bell(t, 3150, ((1, 1, 1), (1.47, .6, 1.4), (2.31, .4, 2), (3.9, .2, 3)), decay=0.22) * env(len(t), 0.0008, 0.6, 6)
    y += 0.6 * click(len(t), 4, 9000, 0.003)
    return reverb(y, 0.8, 0.25, 9000, 5)


@snd("mfx-swish", "Short air swish (0.25 s): a letter, chip or pill flying into place")
def _():
    t = tt(0.32)
    x = rng(11).standard_normal(len(t))
    y = bp_sweep(x, lambda s: 1800 + 5200 * np.sin(np.pi * min(s / 0.28, 1)), 1.6) * env(len(t), 0.11, 0.2, 5)
    return reverb(y, 0.4, 0.12, 8000, 12)


@snd("mfx-whoosh", "Doppler whoosh (0.7 s): camera moves, panels sliding across")
def _():
    t = tt(0.8)
    x = rng(13).standard_normal(len(t))
    y = bp_sweep(x, lambda s: 300 * (12 ** np.sin(np.pi * min(s / 0.7, 1))), 1.1) * env(len(t), 0.32, 0.45, 5)
    y += 0.35 * lp(rng(14).standard_normal(len(t)), 260) * env(len(t), 0.3, 0.4, 5)
    st = stereo(y, 0.8)
    pan = np.linspace(-0.6, 0.6, len(t))
    return st * np.stack([1 - pan * 0.5, 1 + pan * 0.5], 1)


@snd("mfx-whip", "Very fast whip (0.18 s): smears, snaps, whip pans")
def _():
    t = tt(0.22)
    x = rng(15).standard_normal(len(t))
    y = bp_sweep(x, lambda s: 2500 + 6000 * (s / 0.2), 2.0) * env(len(t), 0.06, 0.12, 6)
    return stereo(y, 0.6)


@snd("mfx-riser", "Tension riser (1.3 s): noise swell + rising tone into a hit")
def _():
    t = tt(1.35)
    x = rng(16).standard_normal(len(t))
    nz = bp_sweep(x, lambda s: 400 * (20 ** (s / 1.3) ), 2.2) * (t / t[-1]) ** 2.2
    tone, _ = chirp(t, 220, 1760)
    tone2, _ = chirp(t, 223, 1771)
    y = nz + 0.25 * (tone + tone2) * (t / t[-1]) ** 2.5
    y *= np.r_[np.ones(len(t) - 600), np.linspace(1, 0, 600)]
    return reverb(y, 1.0, 0.25, 8000, 17)


@snd("mfx-sine-rise", "Pure sine glissando (0.8 s): a clean rising line under typing or a dot growing")
def _():
    t = tt(0.85)
    a, _ = chirp(t, 880, 3520)
    b, _ = chirp(t, 1320, 5280)
    y = (a + 0.3 * b) * env(len(t), 0.25, 0.6, 3) * np.cos(0.5 * np.pi * np.clip((t - 0.6) / 0.25, 0, 1)) ** 2
    return reverb(y, 1.2, 0.35, 9000, 18)


@snd("mfx-impact", "Full-spectrum hit (1.6 s): sub thump + transient + room. The one big moment (dive, reveal)")
def _():
    t = tt(1.7)
    sub, _ = chirp(t, 110, 38)
    y = sat(1.4 * sub * env(len(t), 0.003, 0.9, 5), 2.2)
    y += 0.8 * lp(rng(19).standard_normal(len(t)), 5000) * env(len(t), 0.001, 0.25, 9)
    y += 0.5 * click(len(t), 20, 3000, 0.006)
    return reverb(y, 1.6, 0.3, 4000, 21)


@snd("mfx-sub-drop", "808 sub drop (1.8 s): a downward sweep into a long sub boom, for scene changes")
def _():
    t = tt(1.9)
    sw, _ = chirp(t, 180, 34)
    y = sat(sw * env(len(t), 0.01, 1.7, 2.6), 1.8)
    oct_, _ = chirp(t, 360, 68)                                  # octave harmonic so it reads on phone speakers
    y += 0.22 * oct_ * env(len(t), 0.01, 0.9, 3)
    y = lp(y, 1500)
    y += 0.25 * click(len(t), 22, 2000, 0.005)
    return fade(stereo(y))


@snd("mfx-sub-kick", "Short sub kick (0.5 s): accents, a heavy word landing")
def _():
    t = tt(0.5)
    k, _ = chirp(t, 150, 45)
    y = sat(k * env(len(t), 0.002, 0.4, 6), 2.5) + 0.3 * click(len(t), 23, 2500, 0.004)
    return stereo(lp(y, 3000))


def key(seed, f):
    t = tt(0.12)
    y = 0.9 * click(len(t), seed, f, 0.003) + 0.35 * np.sin(2 * np.pi * (f / 9) * t) * env(len(t), 0.0005, 0.03, 7)
    y = bp_sweep(y, lambda s: f / 2, 0.7)
    return reverb(y, 0.25, 0.12, 9000, seed)


snd("mfx-key", "Soft keystroke tick: typing, one per letter or word")(lambda: key(30, 5200))
snd("mfx-key-2", "Second keystroke variant (alternate with mfx-key)")(lambda: key(31, 4300))


@snd("mfx-tick", "Mechanical odometer tick: one digit step")
def _():
    t = tt(0.08)
    y = click(len(t), 32, 3500, 0.002) + 0.4 * bell(t, 2400, ((1, 1, 1), (2.1, .4, 2)), 0.03)
    return stereo(y * env(len(t), 0.0004, 0.07, 6))


@snd("mfx-roll", "Odometer roll (0.7 s): rapid accelerating then slowing ticks of a counter spinning up")
def _():
    t = tt(0.75)
    y = np.zeros(len(t))
    pos, i = 0.0, 0
    while pos < 0.68:
        gap = 0.012 + 0.05 * (pos / 0.68) ** 2.2
        k = int(pos * SR)
        tk = tt(0.03)
        c = click(len(tk), 40 + i, 3800, 0.0015) + 0.3 * np.sin(2 * np.pi * (2600 + 300 * (i % 3)) * tk) * np.exp(-tk * 260)
        y[k:k + len(tk)] += c[: len(y) - k] * (0.6 + 0.4 * (i % 2))
        pos += gap
        i += 1
    return reverb(y, 0.3, 0.12, 9000, 41)


@snd("mfx-lock", "Lock-in thunk + click: a counter or capsule settling on its final value")
def _():
    t = tt(0.4)
    b, _ = chirp(t, 420, 160)
    y = 0.8 * b * env(len(t), 0.001, 0.1, 6) + 0.8 * click(len(t), 42, 4500, 0.003)
    y += 0.3 * bell(t, 1760, decay=0.12)
    return reverb(y, 0.5, 0.18, 8000, 43)


def blip(f, seed, dur=0.09):
    t = tt(dur)
    sq = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + 0.5 * np.sin(2 * np.pi * f * t)
    y = lp(sq, 7000) * env(len(t), 0.001, dur * 0.9, 5)
    return reverb(y, 0.3, 0.15, 8000, seed)


snd("mfx-blip", "Digital blip: a digit or pixel block appearing")(lambda: blip(1568, 50))
snd("mfx-blip-hi", "Higher digital blip (alternate / climb with mfx-blip)")(lambda: blip(2093, 51))


@snd("mfx-pixel", "Pixel crackle (0.6 s): a granular sparkle of tiny blips as blocks assemble into a word")
def _():
    t = tt(0.65)
    y = np.zeros(len(t))
    r = rng(52)
    for i in range(46):
        at = (i / 46) ** 1.3 * 0.55
        f = r.choice(SCALE) * r.choice([1, 1.5, 2])
        g = blip(f, 60 + i, 0.025)[:, 0] * (0.4 + 0.6 * r.random()) * (1 - at / 0.7)
        k = int(at * SR)
        y[k:k + len(g)] += g[: len(y) - k]
    return reverb(y, 0.6, 0.25, 9000, 53)


@snd("mfx-bloom", "Glow bloom swell (1.0 s): a soft airy pad that blooms as neon or light comes up")
def _():
    t = tt(1.1)
    y = np.zeros(len(t))
    for f, a in ((523.25, 1), (783.99, .7), (1046.5, .5), (1567.98, .3), (2093, .2)):
        y += a * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 5 * t))
    y += 0.4 * bp_sweep(rng(54).standard_normal(len(t)), lambda s: 3000 + 4000 * s, 3)
    y *= env(len(t), 0.35, 0.7, 4)
    return reverb(y, 1.6, 0.45, 7000, 55)


@snd("mfx-shimmer", "High shimmer (1.0 s): glints and a specular sweep across glass")
def _():
    t = tt(1.0)
    y = np.zeros(len(t))
    r = rng(56)
    for i in range(18):
        at = r.random() * 0.75
        g = bell(tt(0.25), r.uniform(4200, 8400), ((1, 1, 1), (2.76, .3, 2)), 0.08) * env(int(0.25 * SR), 0.0015, 0.25, 0.01)
        k = int(at * SR)
        y[k:k + len(g)] += g[: len(y) - k] * r.uniform(0.2, 0.6) * np.sin(np.pi * at / 0.8)
    return reverb(y, 1.2, 0.4, 11000, 57)


@snd("mfx-zap", "Energy zap (0.45 s): an FM laser chirp for beams and lock-ons")
def _():
    t = tt(0.45)
    car, f = chirp(t, 2400, 180)
    mod = np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR + 2.5 * mod * env(len(t), 0, 0.4, 3)) * env(len(t), 0.002, 0.4, 5)
    return reverb(sat(y, 1.5), 0.5, 0.2, 9000, 58)


@snd("mfx-crackle", "Electric crackle (0.7 s): sparks and arcs riding a beam")
def _():
    t = tt(0.7)
    r = rng(59)
    y = np.zeros(len(t))
    for i in range(70):
        k = int(r.random() * 0.6 * SR)
        n = int(r.uniform(0.001, 0.006) * SR)
        y[k:k + n] += r.standard_normal(n) * r.uniform(0.3, 1)
    y = hp(y, 1500) + 0.25 * np.sin(2 * np.pi * 120 * t) * sat(np.sin(2 * np.pi * 60 * t), 4) * 0.4
    return reverb(y * env(len(t), 0.01, 0.65, 3), 0.5, 0.2, 9000, 60)


@snd("mfx-pop", "Rounded pop: a pill or bubble springing open")
def _():
    t = tt(0.25)
    s, _ = chirp(t, 900, 260)
    y = s * env(len(t), 0.001, 0.12, 6) + 0.5 * click(len(t), 61, 3000, 0.002)
    return reverb(y, 0.35, 0.15, 8000, 62)


@snd("mfx-blob", "Wet blob pop: ink or a soft shape landing with a squash")
def _():
    t = tt(0.35)
    s, _ = chirp(t, 160, 620)
    y = s * env(len(t), 0.004, 0.12, 6) + 0.4 * lp(rng(63).standard_normal(len(t)), 900) * env(len(t), 0.001, 0.06, 8)
    return reverb(y, 0.4, 0.2, 6000, 64)


@snd("mfx-ring", "Shock ring 'wom' (0.8 s): a ring or ripple expanding out")
def _():
    t = tt(0.85)
    s, _ = chirp(t, 300, 90)
    nz = bp_sweep(rng(65).standard_normal(len(t)), lambda u: 2600 * (0.2 ** (u / 0.8)) + 200, 1.5)
    y = 0.7 * s * env(len(t), 0.01, 0.5, 5) + 0.5 * nz * env(len(t), 0.02, 0.6, 5)
    return reverb(y, 1.0, 0.3, 6000, 66)


@snd("mfx-burst", "Radial burst (0.6 s): a transient crack that blows outward, for speed-line bursts")
def _():
    t = tt(0.6)
    nz = rng(67).standard_normal(len(t))
    y = hp(nz, 1200) * env(len(t), 0.001, 0.08, 7) + 0.6 * bp_sweep(nz, lambda u: 6000 * (0.15 ** (u / 0.5)) + 300, 1.3) * env(len(t), 0.02, 0.45, 5)
    k, _ = chirp(t, 140, 50)
    y += 0.6 * k * env(len(t), 0.002, 0.2, 6)
    return reverb(stereo(y, 1)[:, 0], 0.7, 0.3, 8000, 68)


@snd("mfx-scatter", "Particle scatter (0.7 s): letters or pixels blowing apart, airy with tiny ticks")
def _():
    t = tt(0.75)
    r = rng(69)
    y = 0.6 * bp_sweep(r.standard_normal(len(t)), lambda u: 5000 + 3000 * np.sin(u * 6), 1.4) * env(len(t), 0.05, 0.6, 4)
    for i in range(24):
        k = int(r.random() * 0.55 * SR)
        g = click(int(0.01 * SR), 70 + i, r.uniform(4000, 9000), 0.0015)
        y[k:k + len(g)] += g * r.uniform(0.2, 0.6)
    return reverb(y, 0.7, 0.3, 10000, 71)


@snd("mfx-swipe", "Soft card swipe (0.3 s): a panel, card or tile sliding in")
def _():
    t = tt(0.32)
    y = bp_sweep(rng(72).standard_normal(len(t)), lambda u: 700 + 2200 * u / 0.3, 1.0) * env(len(t), 0.08, 0.22, 5)
    return reverb(lp(y, 6000), 0.3, 0.12, 7000, 73)


@snd("mfx-thock", "Soft 'thock': a tile or heavy letter landing (felt, not loud)")
def _():
    t = tt(0.3)
    s, _ = chirp(t, 260, 120)
    y = s * env(len(t), 0.001, 0.12, 7) + 0.3 * lp(click(len(t), 74, 1500, 0.004), 4000)
    return reverb(y, 0.35, 0.14, 5000, 75)


@snd("mfx-beam", "Beam hum (0.9 s): a sustained energy line drawing across, with a sweep")
def _():
    t = tt(0.95)
    f = 180 + 60 * np.sin(2 * np.pi * 3 * t)
    y = sat(np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 3.01) / SR), 2)
    y = bp_sweep(y + 0.3 * rng(76).standard_normal(len(t)), lambda u: 600 + 3000 * u, 1.2)
    return reverb(y * env(len(t), 0.08, 0.75, 4), 0.6, 0.25, 8000, 77)


@snd("mfx-dot", "Glow dot 'bloop': a small glowing dot or cursor appearing")
def _():
    t = tt(0.3)
    s, _ = chirp(t, 600, 1500)
    y = s * env(len(t), 0.004, 0.2, 6)
    return reverb(y, 0.6, 0.3, 9000, 78)


@snd("mfx-tape-stop", "Tape-stop slowdown (0.6 s): a scene freezing or winding down before a cut")
def _():
    t = tt(0.6)
    s, _ = chirp(t, 520, 40)
    y = sat(s + 0.5 * np.sign(s) * 0.3, 1.5) * env(len(t), 0.005, 0.55, 2.5)
    return reverb(lp(y, 2500), 0.4, 0.15, 5000, 79)



# ------------------------------------------------------------------ premium UI kit (mfxu-*)
# Refined product-UI sounds for the classy edits: tonal bodies and micro-transients only, no noise sweeps
# (no whooshes, swishes, risers or booms). Quiet by design: level them around -14..-22 dB in the cues.
UI_NOTES = [523.25, 659.25, 783.99, 987.77, 1174.66]          # C5 E5 G5 B5 D6: a Cmaj9 set, any sequence is musical


def mixp(*xs):
    """sum mono arrays of different lengths (zero-padded)."""
    n = max(len(x) for x in xs); y = np.zeros(n)
    for x in xs:
        y[:len(x)] += x
    return y


def fm_bell(f, dur, ratio=3.5, index=2.2, decay=1.2, seed=0):
    t = tt(dur)
    ie = index * np.exp(-t * 6)
    y = np.sin(2 * np.pi * f * t + ie * np.sin(2 * np.pi * f * ratio * t))
    y += 0.25 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 9)
    return y * env(len(t), 0.002, dur, decay * 6.5)            # ~ -50 dB by the end: rings out, never cut


def mallet(f, dur=0.5):
    t = tt(dur)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 30) \
        + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)
    return y * env(len(t), 0.0015, dur, 1)


def tuned_click(f, dur=0.05, seed=1, q=8):
    t = tt(dur)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * (f / q) * 0.5) + 0.5 * click(len(t), seed, f * 1.5, 0.0012)
    return y * env(len(t), 0.0004, dur, 6)


@snd("mfxu-tap", "Soft UI tap: a card or chip touching down (rounded, warm, no click harshness)")
def _():
    y = mixp(tuned_click(1150, 0.09, 101, 14), 0.5 * tuned_click(2300, 0.05, 102, 10))
    return reverb(lp(y, 6500), 0.35, 0.14, 7000, 103)


@snd("mfxu-click", "Crisp micro click: a precise selection, a cursor landing")
def _():
    y = mixp(tuned_click(3100, 0.04, 104, 6), 0.25 * tuned_click(5200, 0.02, 105, 5))
    return reverb(y, 0.25, 0.1, 9000, 106)


@snd("mfxu-toggle", "Two-stage toggle switch: on")
def _():
    a = tuned_click(2600, 0.04, 107, 7)
    b = tuned_click(1800, 0.06, 108, 9)
    y = np.zeros(int(0.12 * SR)); y[:len(a)] += a; k = int(0.045 * SR); y[k:k + len(b)] += 0.9 * b
    return reverb(y, 0.3, 0.12, 8000, 109)


def soft_key(seed, f):
    t = tt(0.08)
    y = lp(click(len(t), seed, 2400, 0.003), 4200) * 0.8 + 0.35 * np.sin(2 * np.pi * f * t) * np.exp(-t * 90)
    return reverb(y * env(len(t), 0.0005, 0.07, 6), 0.22, 0.1, 6000, seed + 1)


snd("mfxu-key", "Soft keyboard tap (premium, low-key): one per letter or word")(lambda: soft_key(110, 380))
snd("mfxu-key-2", "Second soft keyboard tap (alternate with mfxu-key)")(lambda: soft_key(112, 330))


@snd("mfxu-tick", "Fine tick: a dial step, a list moving one row")
def _():
    return reverb(tuned_click(4200, 0.025, 114, 5) * 0.8, 0.2, 0.08, 10000, 115)


for _i, _f in enumerate(UI_NOTES):
    snd(f"mfxu-chime-{_i + 1}", f"Warm FM chime, step {_i + 1} of a Cmaj9 set: elements arriving in sequence")(
        lambda f=_f, i=_i: reverb(mixp(0.9 * fm_bell(f, 1.1, 3.5, 1.6, 0.9), 0.3 * mallet(f * 2, 0.3)), 1.0, 0.24, 7000, 120 + i))


@snd("mfxu-confirm", "Confirm chime: two warm notes rising (success, sent, paid)")
def _():
    a, b = fm_bell(783.99, 0.9, 3.5, 1.4, 0.8), fm_bell(1174.66, 1.0, 3.5, 1.4, 0.9)
    y = np.zeros(int(1.2 * SR)); y[:len(a)] += a; k = int(0.11 * SR); y[k:k + len(b)] += 0.95 * b
    return reverb(y, 1.1, 0.26, 7000, 130)


@snd("mfxu-notify", "Elegant notification: a soft three-note mallet arpeggio")
def _():
    y = np.zeros(int(0.9 * SR))
    for j, f in enumerate((659.25, 987.77, 1318.5)):
        m = mallet(f, 0.5) * (0.9 - 0.15 * j); k = int(j * 0.075 * SR); y[k:k + len(m)] += m
    return reverb(y, 0.9, 0.22, 8000, 131)


@snd("mfxu-haptic", "Subtle haptic thud: felt more than heard, for a panel or card settling")
def _():
    t = tt(0.16)
    s_, _f = chirp(t, 95, 55)
    y = mixp(s_ * env(len(t), 0.003, 0.12, 6), 0.15 * lp(click(len(t), 132, 900, 0.004), 1500))
    return stereo(lp(y, 900))


@snd("mfxu-settle", "Soft settle: haptic + a muted click as a value locks")
def _():
    t = tt(0.3)
    h = lp(chirp(t, 120, 70)[0] * env(len(t), 0.002, 0.1, 6), 1200)
    y = mixp(0.8 * h, 0.6 * tuned_click(2000, 0.3, 133, 10))
    return reverb(y, 0.4, 0.14, 7000, 134)


@snd("mfxu-pop", "Soft rounded pop: a bubble or chip opening, gentle")
def _():
    t = tt(0.14)
    s_, _f = chirp(t, 700, 380)
    y = lp(s_ * env(len(t), 0.002, 0.1, 7), 3500)
    return reverb(y, 0.3, 0.14, 7000, 135)


@snd("mfxu-select", "Plucked select: a soft string pluck for a highlighted row or option")
def _():
    n = int(0.5 * SR); f = 880.0; p_ = int(SR / f)
    r = rng(136); buf = r.uniform(-1, 1, p_); y = np.zeros(n)
    for i in range(n):
        y[i] = buf[i % p_]; buf[i % p_] = 0.5 * (buf[i % p_] + buf[(i + 1) % p_]) * 0.996
    return reverb(lp(y, 5000) * env(n, 0.001, 0.45, 4), 0.6, 0.2, 7000, 137)


@snd("mfxu-count", "Soft counting ticks (0.8 s): a number rolling up, rounded and quiet")
def _():
    y = np.zeros(int(0.9 * SR)); pos, i = 0.0, 0
    while pos < 0.78:
        g = tuned_click(2800 + 200 * (i % 3), 0.02, 140 + i, 5) * (0.5 + 0.3 * (i % 2))
        k = int(pos * SR); y[k:k + len(g)] += g[: len(y) - k]
        pos += 0.022 + 0.06 * (pos / 0.78) ** 2; i += 1
    return reverb(lp(y, 7000), 0.3, 0.1, 8000, 141)


@snd("mfxu-glow", "Gentle tonal bloom (0.9 s): a soft chord swelling as light or a glass surface comes up; no noise")
def _():
    t = tt(1.0)
    y = sum(a * np.sin(2 * np.pi * f * t + 0.2 * np.sin(2 * np.pi * 0.7 * t)) for f, a in ((261.63, .6), (392.0, .5), (493.88, .35), (587.33, .3), (783.99, .18)))
    return reverb(lp(y, 3000) * env(len(t), 0.4, 0.55, 3), 1.4, 0.35, 5000, 142)


@snd("mfxu-glass", "Refined glass tap: a frosted card or tile landing, bright but soft")
def _():
    t = tt(0.6)
    y = bell(t, 2350, ((1, 1, 1), (1.51, .5, 1.4), (2.42, .3, 2.2), (3.8, .12, 3)), decay=0.18) * env(len(t), 0.001, 0.5, 6)
    return reverb(mixp(0.9 * y, 0.3 * tuned_click(4800, 0.02, 143, 5)), 0.7, 0.22, 8000, 144)

# ------------------------------------------------------------------ write
def write(name, y):
    y = np.asarray(y, np.float64)
    if y.ndim == 1:
        y = np.stack([y, y], 1)
    y = hp(y.T, 25).T                                          # no DC / rumble below 25 Hz
    y = y / (np.abs(y).max() + 1e-9) * 10 ** (-1 / 20)          # peak -1 dBFS
    k = int(0.004 * SR)
    y[-k:] *= np.linspace(1, 0, k)[:, None]
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())
    return len(y) / SR


def main():
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for name, (fn, desc) in LIB.items():
        sec = write(name, fn())
        meta[name] = {"file": name + ".wav", "seconds": round(sec, 3), "desc": desc}
        print(f"  {name:16s} {sec:5.2f}s  {desc[:70]}")
    with open(os.path.join(OUT, "sfx.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=1)
    print(f"{len(meta)} sounds -> {os.path.abspath(OUT)}")


if __name__ == "__main__":
    main()
