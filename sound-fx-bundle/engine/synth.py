"""DSP toolkit for the SOUND FX bundle.

Every sound in the bundle is designed and rendered from code with these building blocks, so each file is
original and fully owned. All signals are float64 at 48 kHz; mono is shape (n,), stereo is shape (n, 2).
"""
import numpy as np
from scipy import signal

SR = 48000


# ---------------------------------------------------------------- time + shapes
def N(d):
    return max(1, int(round(d * SR)))


def T(n):
    return np.arange(n) / SR


def hz(midi):
    return 440.0 * 2 ** ((np.asarray(midi, float) - 69) / 12)


def curve(n, pts):
    """Piecewise-linear curve through (seconds, value) points."""
    ts, vs = zip(*pts)
    return np.interp(T(n), ts, vs)


def logcurve(n, pts):
    """Piecewise curve interpolated in log space (for frequencies)."""
    ts, vs = zip(*pts)
    return np.exp(np.interp(T(n), ts, np.log(vs)))


def glide(n, f0, f1, power=1.0):
    u = np.linspace(0, 1, n) ** power
    return f0 * (f1 / f0) ** u


def taper(x, ms=5.0):
    """Cosine fade over the last few ms so a layer never ends with a click."""
    k = min(len(x), N(ms / 1000))
    if k > 1:
        w = np.cos(np.linspace(0, np.pi / 2, k)) ** 2
        x = x.copy()
        x[-k:] *= w if x.ndim == 1 else w[:, None]
    return x


def perc(n, tau, attack=0.0005, curve_pow=1.0):
    t = T(n)
    e = np.exp(-t / tau)
    na = N(attack)
    if na > 1 and na < n:
        e[:na] *= np.linspace(0, 1, na) ** curve_pow
    return taper(e)


def swell(n, peak=0.6, a_pow=2.0, r_pow=1.5):
    """Rise to a peak at fraction `peak` of the length, then fall."""
    u = np.linspace(0, 1, n)
    return np.where(u < peak, (u / peak) ** a_pow, np.clip((1 - u) / (1 - peak), 0, 1) ** r_pow)


def adsr(n, a, d, s, r):
    na, nd, nr = N(a), N(d), N(r)
    ns = max(0, n - na - nd - nr)
    e = np.concatenate([np.linspace(0, 1, na), np.linspace(1, s, nd), np.full(ns, s), np.linspace(s, 0, nr)])
    return np.pad(e, (0, max(0, n - len(e))))[:n]


# ---------------------------------------------------------------- noise
def colored(n, rng, slope=0.0):
    """slope 0 = white, -1 = pink, -2 = brown (power slope per octave-ish)."""
    x = rng.standard_normal(n)
    if slope == 0:
        return x
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = f[1] if len(f) > 1 else 1
    X *= f ** (slope / 2)
    y = np.fft.irfft(X, n)
    return y / (np.std(y) + 1e-12)


def white(n, rng):
    return rng.standard_normal(n)


def pink(n, rng):
    return colored(n, rng, -1)


def brown(n, rng):
    return colored(n, rng, -2)


# ---------------------------------------------------------------- oscillators
def _f(freq, n):
    return np.broadcast_to(np.asarray(freq, float), (n,)).astype(float)


def phase(freq, n, ph0=0.0):
    return 2 * np.pi * np.cumsum(_f(freq, n)) / SR + ph0


def sine(freq, n, ph0=0.0):
    return np.sin(phase(freq, n, ph0))


def _blep(p, dt):
    y = np.zeros_like(p)
    m = p < dt
    t = p[m] / dt[m]
    y[m] = t + t - t * t - 1
    m = p > 1 - dt
    t = (p[m] - 1) / dt[m]
    y[m] = t * t + t + t + 1
    return y


def saw(freq, n, ph0=0.0):
    dt = np.clip(_f(freq, n) / SR, 1e-9, 0.5)
    p = (np.cumsum(dt) + ph0) % 1.0
    return 2 * p - 1 - _blep(p, dt)


def square(freq, n, pw=0.5, ph0=0.0):
    dt = np.clip(_f(freq, n) / SR, 1e-9, 0.5)
    p = (np.cumsum(dt) + ph0) % 1.0
    p2 = (p + (1 - pw)) % 1.0
    a = 2 * p - 1 - _blep(p, dt)
    b = 2 * p2 - 1 - _blep(p2, dt)
    return (a - b) * 0.5


def tri(freq, n, ph0=0.0):
    dt = _f(freq, n) / SR
    p = (np.cumsum(dt) + ph0) % 1.0
    return 2 * np.abs(2 * p - 1) - 1


def supersaw(freq, n, rng, voices=7, detune=0.012):
    out = np.zeros(n)
    f = _f(freq, n)
    for i in range(voices):
        d = (i - (voices - 1) / 2) / max(1, (voices - 1) / 2) * detune
        out += saw(f * (1 + d), n, rng.random())
    return out / np.sqrt(voices)


def partials(f, n, specs, rng=None, decay=1.0, jitter=0.0):
    """Additive inharmonic tone: specs = [(ratio, amp, decay_scale), …]."""
    t = T(n)
    out = np.zeros(n)
    for ratio, amp, dec in specs:
        j = 1 + (rng.uniform(-jitter, jitter) if (rng is not None and jitter) else 0)
        ph = rng.random() * 2 * np.pi if rng is not None else 0
        out += amp * np.sin(2 * np.pi * f * ratio * j * t + ph) * np.exp(-t / (decay * dec))
    return taper(out, 20)


BELL = [(0.5, 0.25, 1.6), (1, 1, 1), (1.183, 0.55, 0.85), (1.506, 0.45, 0.7), (2, 0.5, 0.6),
        (2.514, 0.25, 0.45), (2.662, 0.22, 0.4), (3.011, 0.18, 0.35), (4.166, 0.12, 0.25), (5.433, 0.08, 0.18)]
GLOCK = [(1, 1, 1), (2.756, 0.45, 0.45), (5.404, 0.22, 0.25), (8.933, 0.1, 0.14)]
CHIME = [(1, 1, 1), (2.0, 0.35, 0.7), (3.01, 0.18, 0.5), (4.13, 0.1, 0.35), (5.2, 0.05, 0.25)]
COIN = [(1, 1, 1), (1.47, 0.6, 0.8), (2.09, 0.5, 0.6), (2.56, 0.35, 0.5), (3.21, 0.25, 0.4), (4.1, 0.15, 0.3)]
CYMBAL_F = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0]


def fm(fc, ratio, index, n, index_env=None, ph0=0.0):
    fc = _f(fc, n)
    mod = sine(fc * ratio, n)
    idx = index * (index_env if index_env is not None else 1.0)
    return np.sin(phase(fc, n, ph0) + idx * mod)


# ---------------------------------------------------------------- filters
def _sos(kind, f, order=2):
    nyq = SR / 2
    if kind == "bp":
        lo, hi = f
        return signal.butter(order, [max(10, lo) / nyq, min(hi, nyq * 0.98) / nyq], btype="band", output="sos")
    return signal.butter(order, min(max(10, f), nyq * 0.98) / nyq, btype="low" if kind == "lp" else "high", output="sos")


def lp(x, f, order=2):
    return signal.sosfilt(_sos("lp", f, order), x, axis=0)


def hp(x, f, order=2):
    return signal.sosfilt(_sos("hp", f, order), x, axis=0)


def bp(x, lo, hi, order=2):
    return signal.sosfilt(_sos("bp", (lo, hi), order), x, axis=0)


def peak(x, f, q=8.0):
    b, a = signal.iirpeak(min(f, SR * 0.48), q, fs=SR)
    return signal.lfilter(b, a, x, axis=0)


def sweep(x, fc, bw=1.0, kind="bp", order=2, res=0.0, nper=1024):
    """Time-varying filter in the STFT domain. fc: array (len x) or scalar, in Hz."""
    if x.ndim == 2:
        return np.stack([sweep(x[:, c], fc, bw, kind, order, res, nper) for c in range(2)], 1)
    n = len(x)
    fc = _f(fc, n)
    nov = nper * 3 // 4
    f, tf, Z = signal.stft(x, SR, nperseg=nper, noverlap=nov)
    c = np.interp(tf, T(n), fc)[None, :]
    F = np.maximum(f[:, None], 1.0)
    if kind == "bp":
        g = np.exp(-0.5 * (np.log2(F / c) / bw) ** 2)
    elif kind == "lp":
        g = 1 / np.sqrt(1 + (F / c) ** (2 * order))
    else:
        g = 1 / np.sqrt(1 + (c / F) ** (2 * order))
    if res:
        g = g + res * np.exp(-0.5 * (np.log2(F / c) / 0.12) ** 2)
    _, y = signal.istft(Z * g, SR, nperseg=nper, noverlap=nov)
    y = y[:n]
    return np.pad(y, (0, n - len(y)))


def comb(x, delay_s, fb=0.6):
    d = N(delay_s)
    b = np.zeros(d + 1)
    b[0] = 1
    a = np.zeros(d + 1)
    a[0] = 1
    a[-1] = -fb
    return signal.lfilter(b, a, x, axis=0)


# ---------------------------------------------------------------- dynamics / colour
def sat(x, drive=2.0):
    return np.tanh(drive * x) / np.tanh(drive)


def crush(x, bits=6, hold=4):
    if hold > 1:
        idx = (np.arange(len(x)) // hold) * hold
        x = x[idx]
    q = 2 ** (bits - 1)
    return np.round(x * q) / q


def varispeed(x, rate):
    """Play x back with a time-varying rate (1 = normal; may go negative)."""
    rate = _f(rate, len(rate) if np.ndim(rate) else len(x))
    pos = np.clip(np.cumsum(rate), 0, len(x) - 1)
    idx = np.arange(len(x))
    if x.ndim == 2:
        return np.stack([np.interp(pos, idx, x[:, c]) for c in range(2)], 1)
    return np.interp(pos, idx, x)


def norm(x):
    m = np.max(np.abs(x))
    return x / m if m > 0 else x


# ---------------------------------------------------------------- stereo + space
def st(x):
    return x if x.ndim == 2 else np.stack([x, x], 1)


def pan(x, p):
    """Constant-power pan; p is -1 (left) … +1 (right), scalar or per-sample."""
    if x.ndim == 2:
        x = x.mean(1)
    p = np.clip(_f(p, len(x)), -1, 1)
    a = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2)


def widen(x, rng, amount=0.5, ms=12):
    """Decorrelate a mono signal into stereo with two short random FIRs."""
    if x.ndim == 2:
        x = x.mean(1)
    k = N(ms / 1000)
    out = []
    for _ in range(2):
        h = rng.standard_normal(k) * np.exp(-np.linspace(0, 6, k))
        h /= np.sqrt(np.sum(h ** 2))
        h = (1 - amount) * np.eye(1, k, 0)[0] + amount * h
        out.append(signal.fftconvolve(x, h)[: len(x)])
    return np.stack(out, 1)


def haas(x, ms=8, side=1):
    if x.ndim == 2:
        x = x.mean(1)
    d = N(ms / 1000)
    y = np.concatenate([np.zeros(d), x])[: len(x)]
    return np.stack([x, y], 1) if side > 0 else np.stack([y, x], 1)


def reverb(x, rng, decay=1.2, mix=0.3, damp=5000, pre=0.012, tail=True):
    """Algorithmic-free 'real' reverb: convolution with a synthesized stereo impulse response."""
    x = st(x)
    nir = N(decay * 1.4)
    t = T(nir)
    irs = []
    for _ in range(2):
        nz = rng.standard_normal(nir)
        lo = lp(nz, damp)
        ir = lo * np.exp(-6.9 * t / decay) + (nz - lo) * np.exp(-6.9 * t / (decay * 0.3))
        k = N(0.006)
        ir[:k] *= np.linspace(0, 1, k)
        ir /= np.sqrt(np.sum(ir ** 2))
        irs.append(np.concatenate([np.zeros(N(pre)), ir]))
    wl = signal.fftconvolve(x[:, 0], irs[0])
    wr = signal.fftconvolve(x[:, 1], irs[1])
    m = len(wl) if tail else len(x)
    out = np.zeros((m, 2))
    out[: len(x)] += x
    out[:, 0] += mix * wl[:m] * 3
    out[:, 1] += mix * wr[:m] * 3
    return out


def echo(x, delay=0.18, fb=0.4, repeats=5, pingpong=True, damp=6000):
    x = st(x)
    d = N(delay)
    out = np.zeros((len(x) + d * repeats, 2))
    out[: len(x)] += x
    tap = x.copy()
    for i in range(1, repeats + 1):
        tap = lp(tap, damp) * fb
        if pingpong:
            tap = tap[:, ::-1]
        out[i * d: i * d + len(x)] += tap
    return out


# ---------------------------------------------------------------- assembly
def place(dst, src, at):
    """Add stereo src into stereo dst at `at` seconds, growing dst if needed."""
    src = st(src)
    i = N(at) if at > 0 else 0
    need = i + len(src)
    if need > len(dst):
        dst = np.concatenate([dst, np.zeros((need - len(dst), 2))])
    dst[i:need] += taper(src, 3)
    return dst


def mix(*parts):
    """mix((at, signal, gain), …) → stereo."""
    out = np.zeros((1, 2))
    for at, sig, g in parts:
        out = place(out, st(sig) * g, at)
    return out


def pad_to(x, n):
    x = st(x)
    if len(x) >= n:
        return x[:n]
    return np.concatenate([x, np.zeros((n - len(x), 2))])


def fade(x, fin=0.0, fout=0.0):
    x = st(x).copy()
    a, b = N(fin) if fin else 0, N(fout) if fout else 0
    if a > 1:
        x[:a] *= (np.sin(np.linspace(0, np.pi / 2, a)) ** 2)[:, None]
    if b > 1:
        x[-b:] *= (np.cos(np.linspace(0, np.pi / 2, b)) ** 2)[:, None]
    return x


def finish(x, peak_db=-1.0, tail_db=-60.0, fout=0.012, trim=True, fin=0.0, max_rms_db=-12.0, loop=False):
    """Master a sound: DC/rumble removal, trim silent tail, click-free edges, true-peak normalise."""
    x = st(np.nan_to_num(np.asarray(x, float)))
    sos = signal.butter(2, 20 / (SR / 2), btype="high", output="sos")
    if loop:  # filter circularly so the seam stays seamless
        x = signal.sosfilt(sos, np.concatenate([x, x]), axis=0)[len(x):]
    else:
        x = signal.sosfilt(sos, x, axis=0)
    if trim and not loop:
        a = np.abs(x).max(1)
        thr = a.max() * 10 ** (tail_db / 20)
        idx = np.nonzero(a > thr)[0]
        if len(idx):
            x = x[: min(len(x), idx[-1] + N(0.03))]
    if not loop:
        k = min(48, len(x) // 4)
        x[:k] *= np.linspace(0, 1, k)[:, None]
        x = fade(x, fin, fout)
    tp = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max()
    if tp > 0:
        x = x * (10 ** (peak_db / 20) / tp)
    rms = np.sqrt(np.mean(x ** 2))
    if max_rms_db is not None and rms > 10 ** (max_rms_db / 20):
        x = x * (10 ** (max_rms_db / 20) / rms)
    return x.astype(np.float32)


def add(*xs):
    """Sum signals of different lengths (mono or stereo), padding the shorter ones."""
    stereo = any(np.ndim(x) == 2 for x in xs)
    xs = [st(x) if stereo else x for x in xs]
    n = max(len(x) for x in xs)
    out = np.zeros((n, 2)) if stereo else np.zeros(n)
    for x in xs:
        out[: len(x)] += x
    return out
