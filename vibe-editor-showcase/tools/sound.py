"""Premium sound design for the showcase reels.

Every visual entrance gets a soft, premium sound (ElevenLabs-generated kit in sounds/),
placed on the exact frame of its visual, through a short shared room reverb, with a quiet
ambient pad underneath. Final mix: -14 LUFS, true peak limited.

usage: python3 tools/sound.py <man|woman> <edited|compare> <out.wav> [--I 1.8 --D 21.5 --wipe a,b]
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
sys.path.insert(0, os.path.join(WS, "tools"))
import plan as P  # noqa: E402

_cache = {}


def snd(name, hp=None, lp=None):
    key = (name, hp, lp)
    if key in _cache:
        return _cache[key]
    x, sr = sf.read(os.path.join(WS, "sounds", name + ".wav"), dtype="float32", always_2d=True)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, 1)
    if hp:
        x = sosfilt(butter(2, hp, "hp", fs=SR, output="sos"), x, axis=0).astype(np.float32)
    if lp:
        x = sosfilt(butter(2, lp, "lp", fs=SR, output="sos"), x, axis=0).astype(np.float32)
    x = x / (np.abs(x).max() + 1e-9) * 0.89  # -1 dBFS
    n = int(0.004 * SR)
    x[-n:] *= np.linspace(1, 0, n)[:, None]
    _cache[key] = x
    return x


class Bus:
    def __init__(self, dur):
        self.x = np.zeros((int(dur * SR) + SR, 2), np.float32)

    def add(self, name, at, db, pan=0.0, hp=None, lp=None, maxlen=None, rate=1.0):
        s = snd(name, hp, lp)
        if rate != 1.0:
            idx = np.arange(0, len(s) - 1, rate)
            s = np.stack([np.interp(idx, np.arange(len(s)), s[:, c]) for c in (0, 1)], 1).astype(np.float32)
        if maxlen:
            m = int(maxlen * SR)
            if len(s) > m:
                s = s[:m].copy()
                f = int(0.06 * SR)
                s[-f:] *= np.linspace(1, 0, f)[:, None]
        g = 10 ** (db / 20)
        L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        s = s * g * np.array([L * 1.414, R * 1.414], np.float32)
        i = int(max(0, at) * SR)
        j = min(len(self.x), i + len(s))
        if j > i:
            self.x[i:j] += s[: j - i]


def room_ir(sec=0.55, seed=3):
    rng = np.random.default_rng(seed)
    n = int(sec * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)).astype(np.float32) * np.exp(-t / 0.11)[:, None]
    ir = sosfilt(butter(2, [300, 7000], "bp", fs=SR, output="sos"), ir, axis=0)
    ir[: int(0.012 * SR)] = 0  # pre-delay
    return (ir / np.abs(ir).sum(0).max() * 6).astype(np.float32)


def reel_cues(bus, job, off=0.0):
    """Sounds for every effect of the inner edited reel."""
    plan = getattr(P, job)()
    for e in plan["events"]:
        t, typ, tag = float(e.get("at", 0)) + off, e["type"], e.get("tag")
        dur = float(e.get("dur", 1))
        if tag == "word":
            big = e["word"] in ("vibe editor", "claude")
            bus.add("pv-whoosh", t - 0.07, -21, hp=380, lp=9000)
            bus.add("pv-tick", t + 0.19, -27, pan=0.0)
            if big:
                bus.add("pv-shimmer", t + 0.05, -23, hp=1500)
        elif tag == "lead":
            bus.add("pv-click", t, -31, pan=0.0)
        elif tag == "arcs":
            bus.add("pv-glow", t, -22, hp=250)
        elif tag == "dot":
            bus.add("pv-shimmer", t, -24, hp=2000, pan=0.25)
        elif tag == "pills":
            for k, tt in enumerate(e["times"]):
                tt += off
                bus.add("pv-pop2", tt, -19, pan=-0.2 + 0.4 * k)
                bus.add("pv-swipe", tt + 0.38, -22, pan=-0.2 + 0.4 * k, hp=800)
        elif typ == "search":
            bus.add("pv-pop3", t, -20)
            bus.add("pv-typing", t + 0.18, -23, maxlen=1.15, hp=300)
        elif typ == "prompt":
            bus.add("pv-pop3", t, -20)
            bus.add("pv-typing", t + 0.25, -23, maxlen=min(1.9, dur - 1.0), hp=300)
            if dur > 3.5:
                bus.add("pv-typing", t + 2.05, -24, maxlen=dur - 2.9, hp=300)
            bus.add("pv-send", t + dur - 0.55, -19, hp=200)
        elif typ == "tag":
            bus.add("pv-tick2", t, -17)
        elif typ == "orbit_text":
            bus.add("pv-glow", t, -20, hp=250)
            bus.add("pv-whoosh", t + 0.05, -26, hp=600)
        elif typ == "checklist":
            bus.add("pv-glass", t, -21)
            for k, tt in enumerate(e.get("times", [])):
                bus.add("pv-tick2", float(tt) + off + 0.06, -14, pan=0.15)
        elif typ == "chat":
            bus.add("pv-pop", t + 0.12, -18, pan=0.35)
            bus.add("pv-pop3", t + 0.78, -17, pan=-0.35)
        elif typ == "zoom" and e.get("style") == "through":
            end = t + dur
            bus.add("pv-reverse", end - 0.68, -19, hp=250)
            bus.add("pv-thump", end - 0.02, -16)
            bus.add("pv-chime", end + 0.04, -24, hp=900)
        elif typ == "zoom" and e.get("style") == "pull":
            bus.add("pv-thump", t, -15)
        elif typ == "background":
            bus.add("pv-click", t, -17)
        elif typ == "bw":
            bus.add("pv-click", t, -21)
            bus.add("pv-tick", t + dur, -24)
        elif typ == "card":
            bus.add("pv-glass", t, -19)
        elif typ == "story_sticker":
            bus.add("pv-pop2", t, -18)
        elif typ == "flash" and dur <= 0.13:  # end flash
            bus.add("pv-chime", t, -21, hp=900)
        elif typ == "flash" and t - off > 18:
            bus.add("pv-tick", t, -24)


def wrapper_cues(bus, I, D, wipe):
    bus.add("pv-pop", 0.06, -18)
    bus.add("pv-glass", 0.05, -24)
    for i in range(4):
        bus.add("pv-tick", 0.56 + i * 0.085, -26, pan=-0.3 + 0.2 * i)
    bus.add("pv-whoosh", 0.25, -22, hp=400)
    bus.add("pv-pop3", 0.72, -19)
    bus.add("pv-shimmer", 1.02, -24, hp=1800)
    bus.add("pv-pop2", 0.93, -20)
    bus.add("pv-riser", 0.45, -23, hp=250, lp=11000)
    bus.add("pv-chime", 1.72, -20, hp=900)
    bus.add("pv-whip", 1.79, -16, hp=200)
    bus.add("pv-thump", 1.95, -16)
    bus.add("pv-swipe", 2.15, -21, hp=800)
    a, b = I + wipe[0], I + wipe[1]
    bus.add("pv-glass", a, -18)
    bus.add("pv-tick", a + 0.62 + (b - a - 1.24) * 0.38, -23, pan=-0.6)
    bus.add("pv-tick", a + 0.62 + (b - a - 1.24) * 0.78, -23, pan=0.4)
    bus.add("pv-whoosh", b - 0.62, -21, hp=400)
    bus.add("pv-whoosh", I + D - 0.3, -21, hp=400)
    bus.add("pv-chime", I + D + 0.15, -17, hp=700)
    bus.add("pv-glow", I + D + 0.12, -21, hp=250)


def voice_of(job):
    src = os.path.join(WS, "output", f"{job}-edited.mp4")
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vn", "-af", "highpass=f=90,afftdn=nr=9:nf=-42,lowpass=f=15500", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2)


def pad(dur, db=-36.0):
    x = snd("pv-pad", hp=90, lp=2600)
    n = int(dur * SR)
    reps = int(np.ceil(n / len(x))) + 1
    # crossfaded loop
    seg, xf = x[int(0.4 * SR): int(20.0 * SR)], int(1.0 * SR)
    out = seg.copy()
    while len(out) < n:
        fade = np.linspace(0, 1, xf)[:, None]
        out = np.concatenate([out[:-xf], out[-xf:] * (1 - fade) + seg[:xf] * fade, seg[xf:]])
    out = out[:n] * 10 ** (db / 20)
    f = int(0.9 * SR)
    out[:f] *= np.linspace(0, 1, f)[:, None]
    out[-int(1.4 * SR):] *= np.linspace(1, 0, int(1.4 * SR))[:, None]
    return out.astype(np.float32), reps


def master(x, out_wav, target=-14.0):
    tmp = out_wav + ".pre.wav"
    sf.write(tmp, x, SR, subtype="FLOAT")
    m = subprocess.run(["ffmpeg", "-nostats", "-i", tmp, "-af", f"loudnorm=I={target}:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"): m.rindex("}") + 1])
    af = (f"loudnorm=I={target}:TP=-1.2:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,"
          f"alimiter=limit=0.89:attack=3:release=60:level=0")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, "-ar", str(SR), "-c:a", "pcm_s24le", out_wav + ".2.wav"], check=True)
    # exact trim to the target after limiting
    m = subprocess.run(["ffmpeg", "-nostats", "-i", out_wav + ".2.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    got = float(m.split("I:")[-1].split("LUFS")[0])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out_wav + ".2.wav", "-af", f"volume={target - got:.2f}dB,alimiter=limit=0.89:attack=2:release=50:level=0",
                    "-c:a", "pcm_s24le", out_wav], check=True)
    os.remove(tmp)
    os.remove(out_wav + ".2.wav")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("mode", choices=["edited", "compare"])
    ap.add_argument("out")
    ap.add_argument("--I", type=float, default=1.8)
    ap.add_argument("--O", type=float, default=2.2)
    ap.add_argument("--wipe", default="")
    a = ap.parse_args()
    v = voice_of(a.job)
    D = len(v) / SR
    off = a.I if a.mode == "compare" else 0.0
    total = D + (a.I + a.O if a.mode == "compare" else 0.0)
    sfx = Bus(total)
    reel_cues(sfx, a.job, off)
    if a.mode == "compare":
        w = [float(x) for x in a.wipe.split(",")]
        wrapper_cues(sfx, a.I, D, w)
    sx = sfx.x[: int(total * SR)]
    wet = fftconvolve(sx, room_ir(), axes=0)[: len(sx)].astype(np.float32)
    sx = sx + 0.16 * wet
    mix = np.zeros_like(sx)
    i = int(off * SR)
    mix[i: i + len(v)] += v[: len(mix) - i]
    # gentle duck of sfx under speech
    env = np.abs(mix).max(1)
    k = int(0.05 * SR)
    env = np.convolve(env, np.ones(k) / k, "same")
    duck = 1 - 0.35 * np.clip(env / 0.12, 0, 1)
    mix += sx * duck[:, None]
    p, _ = pad(total)
    mix += p
    master(mix, a.out)
    print(f"{a.job} {a.mode}: {total:.2f}s -> {a.out}")


if __name__ == "__main__":
    main()
