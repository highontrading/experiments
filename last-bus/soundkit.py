"""Sound engine for THE LAST BUS (ENGINE - shared by every episode).

    EPISODE_DIR=episodes/ep04 python3 soundkit.py      -> episodes/ep04/build/mix.wav (mono, 44.1 kHz, 16-bit)

Library: sfx/*.mp3 (see gen_sfx.py). Every file is loudness-matched when it is loaded (active RMS -> -20 dBFS), so a
gain of 1.0 means "as loud as the narration" for every sound and plan gains are comparable across files.

Each episode adds `sound_plan.py`:
    import epi
    def plan(): return dict(
        beds=[("rain_tin_roof", t0, t1, gain), ...],      # looped ambience, crossfaded at the edges
        music=[("score_drone", t0, t1, gain), ...],       # looped score cues (ducked under the narration)
        events=[("bell", epi.at("I pulled the bell."), 0.8), ...],   # one-shots: (name, t, gain[, max_len])
        quiet=[(t0, t1, level), ...])                     # optional: pull beds+music down to `level` (dramatic silence)

The series signature is added automatically:
  * sonic logo (bell rope ting-ting + ticket punch) at 0 s, before the narration starts at VO_OFFSET (2.0 s)
  * on every SCARE: everything drops away for 0.9 s (the breath), then riser tail + sting + boom on the word
  * end card: sonic logo again + the series theme
  * a film-burn whoosh on every dip transition, when the render step's shot list (render.SHOTS) is available
Narration sits on top; beds and music are ducked under it; a look-ahead peak limiter catches the peaks.
Loudness (two-pass loudnorm to -14 LUFS, TP -1.5 dBFS) is done at the final mux, not here.
"""
import os, subprocess, sys, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.ndimage import maximum_filter1d
import epi

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.join(HERE, "sfx")
REF_DB = -20.0
_cache = {}

# bus levels (linear, relative to the narration at 1.0)
VO_GAIN, BED_GAIN, MUSIC_GAIN, FX_GAIN, SIG_GAIN = 1.0, 0.42, 0.5, 0.5, 0.75
BED_DUCK, MUSIC_DUCK = 0.45, 0.55          # how far beds / music dip while someone is speaking
BREATH = 0.9                               # seconds of near-silence before every scare


def _decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def active_rms(x):
    """RMS over the loud part of a sound (frames within 25 dB of the loudest), so short hits and tails match."""
    n = int(0.05 * SR)
    fr = x[:len(x) // n * n].reshape(-1, n) if len(x) >= n else x.reshape(1, -1)
    r = np.sqrt(np.mean(fr ** 2, axis=1)) + 1e-12
    keep = r > r.max() * 10 ** (-25 / 20)
    return np.sqrt(np.mean(r[keep] ** 2))


def load(name, matched=True):
    key = (name, matched)
    if key not in _cache:
        path = name if os.path.exists(name) else os.path.join(LIB, f"{name}.mp3")
        x = _decode(path)
        if matched:
            x = x * (10 ** (REF_DB / 20) / active_rms(x))
            pk = np.max(np.abs(x))
            if pk > 0.98:                       # very peaky hits: keep the peak sane, the limiter does the rest
                x *= 0.98 / pk
        _cache[key] = x
    return _cache[key]


def add(buf, sig, t, gain=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or len(sig) == 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[:j - i] * gain


def fade(x, a=0.05, b=0.3):
    x = x.copy()
    na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb)
    return x


def loop(name, dur, fin=0.6, fout=1.0):
    """Loop a library file to `dur` seconds with 0.8 s equal-power crossfades, faded in and out."""
    src = load(name)
    n = int(dur * SR)
    if len(src) >= n:
        return fade(src[:n], fin, fout)
    xf = min(int(0.8 * SR), len(src) // 3)
    ramp = np.linspace(0, np.pi / 2, xf)
    out = np.zeros(n + len(src))
    pos = 0
    while pos < n:
        seg = src.copy()
        if pos:
            seg[:xf] *= np.sin(ramp)
        seg[-xf:] *= np.cos(ramp)
        out[pos:pos + len(seg)] += seg
        pos += len(src) - xf
    return fade(out[:n], fin, fout)


def reverb(x, secs=1.6, wet=0.25, seed=3):
    rng = np.random.default_rng(seed)
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * (6.9 / secs))
    ir = sosfilt(butter(2, 3500 / (SR / 2), output="sos"), ir)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - wet) + fftconvolve(x, ir)[:len(x)] * wet


def follow(x, att=0.02, rel=0.35):
    """Smoothed amplitude envelope (fast attack, slow release) for ducking."""
    a = np.convolve(np.abs(x), np.ones(882) / 882, mode="same")
    ds = a[::220]
    o = np.zeros_like(ds)
    ca, cr = np.exp(-220 / (att * SR)), np.exp(-220 / (rel * SR))
    for i in range(1, len(ds)):
        c = ca if ds[i] > o[i - 1] else cr
        o[i] = c * o[i - 1] + (1 - c) * ds[i]
    return np.interp(np.arange(len(a)), np.arange(len(ds)) * 220, o)


def limiter(x, ceiling=0.89, look=0.005, rel=0.08):
    """Look-ahead peak limiter: gain never lets |x| exceed `ceiling` (about -1 dBFS)."""
    la = int(look * SR)
    pk = maximum_filter1d(np.abs(x), size=2 * la + 1)
    g = np.minimum(1.0, ceiling / (pk + 1e-12))
    ds = g[::64]
    o = ds.copy()
    cr = np.exp(-64 / (rel * SR))
    for i in range(1, len(ds)):
        o[i] = ds[i] if ds[i] < o[i - 1] else cr * o[i - 1] + (1 - cr) * ds[i]
    g = np.minimum(g, np.interp(np.arange(len(x)), np.arange(len(ds)) * 64, o))
    g = np.convolve(g, np.ones(la) / la, mode="same")
    y = x * g
    return np.clip(y, -ceiling, ceiling)


def load_vo(N):
    v = load(epi.VO_FILE, matched=False)
    out = np.zeros(N)
    cuts = [0.0] + [p for p, _ in epi.GAP_PTS] + [len(v) / SR + 1]
    f = int(0.008 * SR)
    for a, b in zip(cuts[:-1], cuts[1:]):
        seg = v[int(a * SR):min(len(v), int(b * SR))].copy()
        if len(seg) > 2 * f:
            seg[:f] *= np.linspace(0, 1, f)
            seg[-f:] *= np.linspace(1, 0, f)
        add(out, seg, epi.F(a + 1e-6))
    return out * (10 ** (REF_DB / 20) / active_rms(out))


def shots():
    try:
        sys.path.insert(0, HERE)
        import render as R
        return R.SHOTS
    except Exception:
        return []


def check(plan):
    """Warn about anything the plan puts inside the breath before a scare (it should be silent there)."""
    msgs = []
    for ev in plan.get("events", []):
        for s in epi.SCARE_TIMES:
            if s - BREATH < ev[1] < s - 0.02:
                msgs.append(f"  event {ev[0]!r} at {ev[1]:.2f}s sits in the breath before the scare at {s:.2f}s")
    for ev in plan.get("events", []):
        if not 0 <= ev[1] < epi.DUR:
            msgs.append(f"  event {ev[0]!r} at {ev[1]:.2f}s is outside the episode (0-{epi.DUR}s)")
    for m in msgs:
        print("WARNING", m)
    return msgs


def mix(out_path=None):
    N = int(epi.DUR * SR)
    plan = epi._load("episode_sound", os.path.join(epi.EP_DIR, "sound_plan.py")).plan()
    check(plan)
    vo = load_vo(N)
    beds, mus, fx, sig = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
    for name, t0, t1, gain in plan.get("beds", []):
        add(beds, loop(name, t1 - t0), t0, gain)
    for name, t0, t1, gain in plan.get("music", []):
        add(mus, loop(name, t1 - t0, 1.5, 1.5), t0, gain)
    for ev in plan.get("events", []):
        name, t, gain = ev[:3]
        s = load(name)
        if len(ev) > 3 and ev[3]:
            s = fade(s[:int(ev[3] * SR)], 0.005, min(0.4, ev[3] / 3))
        add(fx, s, t, gain)
    # ---- series signature
    add(sig, load("logo"), 0.0, 1.1)
    for s in shots()[1:]:
        if s.get("trans") == "dip":
            add(sig, load("whoosh_burn"), s["start"] - 0.35, 0.3)
    for t in epi.SCARE_TIMES:
        add(sig, fade(load("riser")[int(1.6 * SR):int(2.8 * SR)], 0.3, 0.02), t - 1.2, 0.45)
        add(sig, load("sting"), t, 0.9)
        add(sig, load("boom"), t, 0.8)
    add(sig, load("logo"), epi.T_TITLE + 0.2, 1.0)
    theme = load("theme")
    add(mus, fade(theme[:int((epi.TITLE_HOLD + 1.0) * SR)], 0.8, 1.4), epi.T_TITLE + 0.5, 1.4)
    # ---- the breath before each scare: beds and music fall away, then come back
    hole = np.ones(N)
    for t in epi.SCARE_TIMES:
        a, b = max(0, int((t - BREATH) * SR)), int(t * SR)
        hole[a:b] = np.minimum(hole[a:b], np.linspace(1, 0.06, b - a))
        c = min(N, b + int(1.8 * SR))
        hole[b:c] = np.minimum(hole[b:c], np.linspace(0.06, 1, c - b))
    for t0, t1, level in plan.get("quiet", []):
        a, b, r = min(N, int(t0 * SR)), min(N, int(t1 * SR)), int(0.4 * SR)
        env = np.ones(N)
        env[a:b] = level
        env[max(0, a - r):a] = np.linspace(1, level, a - max(0, a - r))
        env[b:min(N, b + r)] = np.linspace(level, 1, min(N, b + r) - b)
        hole = np.minimum(hole, env)
    duck = np.clip(follow(vo) / (np.max(follow(vo)) + 1e-9) * 3, 0, 1)
    out = (reverb(vo, 0.6, 0.06) * VO_GAIN +
           reverb(beds, 0.8, 0.1) * BED_GAIN * (1 - BED_DUCK * duck) * hole +
           reverb(mus, 2.4, 0.3) * MUSIC_GAIN * (1 - MUSIC_DUCK * duck) * hole +
           reverb(fx, 1.2, 0.2) * FX_GAIN +
           reverb(sig, 1.4, 0.22) * SIG_GAIN)
    out[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
    out = limiter(out * 2.2)
    path = out_path or os.path.join(epi.EP_DIR, "build", "mix.wav")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print("wrote", path, f"({epi.DUR}s)")
    return path


if __name__ == "__main__":
    mix()
