"""Reusable instruments (drums, whoosh cores, bells, blips) built on synth.py."""
import numpy as np
from synth import *  # noqa: F401,F403
from synth import add
from synth import (N, T, SR, colored, sweep, swell, pan, perc, sine, lp, hp, bp, sat, partials, st, saw, square,
                   tri, glide, reverb, mix, CYMBAL_F, white, pink, peak, widen, BELL, GLOCK, CHIME, COIN, hz, fm)


def whoosh(rng, d, f0, fpk, f1, peakpos=0.55, bw=0.9, pans=(-0.6, 0.6), color=-1.0, a_pow=2.0, r_pow=1.6,
           air=0.35, nper=1024):
    """Band-passed noise whose centre frequency and level follow a fly-by shape, panned across."""
    n = N(d)
    u = np.linspace(0, 1, n)
    fc = np.where(u < peakpos, f0 * (fpk / f0) ** (u / peakpos),
                  fpk * (f1 / fpk) ** ((u - peakpos) / (1 - peakpos)))
    e = swell(n, peakpos, a_pow, r_pow)
    body = sweep(colored(n, rng, color), fc, bw, "bp", nper=nper)
    thin = sweep(white(n, rng), fc * 2.4, bw * 0.6, "bp", nper=nper) * air
    y = (body + thin) * e
    p = np.interp(u, [0, 1], pans)
    return pan(y, p)


def thump(d, f0=150, f1=45, tau_f=0.035, tau=0.25, drive=1.5):
    n = N(d)
    t = T(n)
    f = f1 + (f0 - f1) * np.exp(-t / tau_f)
    return sat(sine(f, n) * perc(n, tau, 0.001), drive)


def crack(rng, d=0.03, lo=1200, hi=6000, tau=0.008):
    n = N(d)
    return bp(white(n, rng), lo, hi) * perc(n, tau, 0.0002)


def snare(rng, tone=190, tau_n=0.16, tau_t=0.07, d=0.5):
    n = N(d)
    t = T(n)
    body = sine(tone * (1 + 0.5 * np.exp(-t / 0.01)), n) * perc(n, tau_t)
    rattle = bp(white(n, rng), 1500, 9000) * perc(n, tau_n, 0.0005)
    return body * 0.8 + rattle * 0.9


def kick(d=0.5, f0=160, f1=48, tau=0.3):
    return thump(d, f0, f1, 0.03, tau, 2.0)


def cymbal(rng, d=2.0, tau=0.8, scale=1.0, hpf=6000):
    n = N(d)
    m = np.zeros(n)
    for f in CYMBAL_F:
        m += square(f * 2.0 * scale * (1 + rng.uniform(-0.01, 0.01)), n, ph0=rng.random())
    m = hp(m, hpf, 4) + 0.6 * hp(white(n, rng), hpf * 1.2, 2)
    return m * perc(n, tau, 0.001)


def hat(rng, d=0.12, tau=0.03):
    return cymbal(rng, d, tau, 1.2, 8000)


def tom(d=0.6, f0=220, f1=110, tau=0.25):
    return thump(d, f0, f1, 0.06, tau, 1.2)


def wood(rng, f=900, d=0.15, tau=0.03):
    n = N(d)
    ex = white(n, rng) * perc(n, 0.002)
    return peak(ex, f, 18) * 6 + sine(f, n) * perc(n, tau) * 0.4


def click(rng, f=3500, d=0.02, tau=0.0015, q=6):
    n = N(d)
    return peak(white(n, rng) * perc(n, tau, 0.0001), f, q) * 3


def blip(f, d=0.06, shape="sine", tau=None, f_end=None):
    n = N(d)
    fr = f if f_end is None else glide(n, f, f_end)
    osc = {"sine": sine, "square": lambda a, b: square(a, b) * 0.5, "tri": tri, "saw": lambda a, b: saw(a, b) * 0.5}[shape]
    e = perc(n, tau, 0.001) if tau else np.minimum(1, np.linspace(1, 0, n) * 4) * np.minimum(1, np.linspace(0, 1, n) * 40)
    return osc(fr, n) * e


def bell(rng, f, d=2.0, decay=0.8, spec=None, strike=0.15):
    n = N(d)
    y = partials(f, n, spec or BELL, rng, decay, jitter=0.002)
    y += strike * bp(white(n, rng), f, min(f * 6, 20000)) * perc(n, 0.004)
    return y


def chord_tone(rng, notes, d, shape="saw", detune=0.006, voices=3):
    n = N(d)
    out = np.zeros(n)
    for m in notes:
        for i in range(voices):
            f = hz(m) * (1 + (i - (voices - 1) / 2) * detune)
            out += (saw(f, n, rng.random()) if shape == "saw" else square(f, n, ph0=rng.random()) if shape == "square"
                    else sine(f, n, rng.random() * 6.28))
    return out / np.sqrt(len(notes) * voices)


def sequence(events, total=None):
    """events: list of (at_seconds, signal, gain)."""
    out = mix(*events)
    if total:
        from synth import pad_to
        out = pad_to(out, N(total))
    return out
