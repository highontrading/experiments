"""Sound engine (ENGINE - shared by every episode).

    EPISODE_DIR=episodes/door04 python3 soundkit.py      -> episodes/door04/build/mix.wav

Uses the shared ElevenLabs library in sfx/ (see gen_sfx.py). Each episode adds a `sound_plan.py` with
    def plan(): return dict(
        beds=[("wind_house", t0, t1, gain), ...],        # looped ambience
        music=[("drone", t0, t1, gain), ...],           # looped/trimmed score cues
        events=[("door_creak", t, gain), ...])          # one-shots (t on the final timeline; use epi.at(...))
The series signature is added automatically: three knocks at 0 s, a film-burn whoosh on every dip
transition, sting + boom on every SCARE, three knocks + theme on the end card. Narration is ducked above all.
"""
import os, subprocess, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
import epi

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.join(HERE, "sfx")
_cache = {}


def load(name):
    if name not in _cache:
        path = name if os.path.exists(name) else os.path.join(LIB, f"{name}.mp3")
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        _cache[name] = np.frombuffer(raw, np.float32).astype(np.float64)
    return _cache[name]


def add(buf, sig, t, gain=1.0):
    i = int(t * SR)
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


def loop(name, dur):
    src = load(name)
    n = int(dur * SR)
    if len(src) >= n:
        return fade(src[:n], 0.4, 0.8)
    xf = int(0.5 * SR)
    out = np.zeros(n + len(src))
    pos = 0
    while pos < n:
        seg = src.copy()
        seg[:xf] *= np.linspace(0, 1, xf)
        seg[-xf:] *= np.linspace(1, 0, xf)
        out[pos:pos + len(seg)] += seg
        pos += len(src) - xf
    return fade(out[:n], 0.4, 0.8)


def reverb(x, secs=1.6, wet=0.25):
    rng = np.random.default_rng(3)
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * (6.9 / secs))
    ir = sosfilt(butter(2, 3500 / (SR / 2), output="sos"), ir)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - wet) + fftconvolve(x, ir)[:len(x)] * wet


def follow(x, rel=0.35):
    a = np.convolve(np.abs(x), np.ones(882) / 882, mode="same")
    ds = a[::220]
    o = np.zeros_like(ds)
    for i in range(1, len(ds)):
        c = 0.5 if ds[i] > o[i - 1] else np.exp(-220 / (rel * SR))
        o[i] = c * o[i - 1] + (1 - c) * ds[i]
    return np.interp(np.arange(len(a)), np.arange(len(ds)) * 220, o)


def load_vo(N):
    v = load(epi.VO_FILE)
    out = np.zeros(N)
    cuts = [0.0] + [p for p, _ in epi.GAP_PTS] + [len(v) / SR + 1]
    f = int(0.008 * SR)
    for a, b in zip(cuts[:-1], cuts[1:]):
        seg = v[int(a * SR):min(len(v), int(b * SR))].copy()
        if len(seg) > 2 * f:
            seg[:f] *= np.linspace(0, 1, f)
            seg[-f:] *= np.linspace(1, 0, f)
        add(out, seg, epi.F(a + 1e-6))
    return out


def norm(x):
    return x / (np.max(np.abs(x)) + 1e-9)


def mix():
    N = int(epi.DUR * SR)
    plan = epi._load("episode_sound", os.path.join(epi.EP_DIR, "sound_plan.py")).plan()
    import render as R
    vo = norm(load_vo(N))
    beds = np.zeros(N)
    mus = np.zeros(N)
    fx = np.zeros(N)
    for name, t0, t1, gain in plan.get("beds", []):
        add(beds, loop(name, t1 - t0), t0, gain)
    for name, t0, t1, gain in plan.get("music", []):
        add(mus, loop(name, t1 - t0), t0, gain)
    for ev in plan.get("events", []):
        name, t, gain = ev[:3]
        add(fx, load(name), t, gain)
    # ---- series signature
    add(fx, load("knocks3"), 0.0, 1.0)
    for s in R.SHOTS[1:]:
        if s["trans"] == "dip":
            add(fx, load("whoosh_burn"), s["start"] - 0.35, 0.35)
    for t in epi.SCARE_TIMES:
        add(fx, load("riser")[-int(1.2 * SR):], t - 1.2, 0.5)
        add(fx, load("sting"), t, 1.0)
        add(fx, load("boom"), t, 0.8)
    add(fx, load("knocks3"), epi.T_TITLE + 0.2, 1.0)
    add(mus, fade(load("theme")[:int(epi.TITLE_HOLD * SR + SR)], 0.6, 1.2), epi.T_TITLE + 0.4, 0.9)
    # ---- the breath before each scare: everything drops away
    hole = np.ones(N)
    for t in epi.SCARE_TIMES:
        a, b = int((t - 0.9) * SR), int(t * SR)
        hole[a:b] = np.linspace(1, 0.1, b - a)
        c = min(N, b + int(1.5 * SR))
        hole[b:c] = np.linspace(0.1, 1, c - b)
    duck = np.clip(norm(follow(vo)) * 3, 0, 1)
    out = (reverb(vo, 0.6, 0.07) * 0.95 +
           norm(beds) * 0.20 * (1 - 0.35 * duck) * hole +
           norm(reverb(mus, 2.2, 0.3)) * 0.24 * (1 - 0.45 * duck) * hole +
           norm(reverb(fx, 1.4, 0.22)) * 0.62)
    out[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
    out = np.tanh(out * 1.05) / np.tanh(1.05)
    out = norm(out) * 0.95
    path = os.path.join(epi.EP_DIR, "build", "mix.wav")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    print("wrote", path)


if __name__ == "__main__":
    mix()
