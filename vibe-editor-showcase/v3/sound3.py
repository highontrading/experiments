"""v3 sound: raw room tone in act 1, soft machine-vision cues in act 2, every spoken edit lands with its own
sound in act 3, the music drops in on "music", tape-stops into the rewind (her own voice played backwards),
and kicks back in on "after".

usage: python3 v3/sound3.py <out.wav> [--off 0] [--total T] [--wrapper I,O,wipe_a,wipe_b]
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
sys.path.insert(0, os.path.join(WS, "tools"))
from sound import SR, Bus, room_ir, pad, master, wrapper_cues  # noqa: E402

BEAT = 60 / 104


def load_music():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(WS, "v3build", "music_raw.mp3"),
                          "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def tape_stop(x, dur):
    """slow a clip to a halt over `dur` seconds (pitch falls with speed), like a deck losing power."""
    n = int(dur * SR)
    u = np.arange(n) / n
    speed = (1 - u) ** 1.6
    pos = np.cumsum(speed)
    pos = pos[pos < len(x) - 1]
    y = np.stack([np.interp(pos, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    y = sosfilt(butter(2, 9000, "lp", fs=SR, output="sos"), y, axis=0)
    y *= np.linspace(1, 0, len(y))[:, None] ** 0.7
    return y.astype(np.float32)


def tape_rewind(v, a, b, dur):
    """the last (b-a) seconds of her voice, backwards and squeezed into `dur`: a chattering rewind."""
    s = v[int(a * SR): int(b * SR)][::-1]
    pos = np.linspace(0, len(s) - 1, int(dur * SR))
    y = np.stack([np.interp(pos, np.arange(len(s)), s[:, c]) for c in (0, 1)], 1)
    y = sosfilt(butter(2, [350, 5200], "bp", fs=SR, output="sos"), y, axis=0)
    env = np.sin(np.pi * np.linspace(0, 1, len(y))) ** 0.6
    return (y * env[:, None]).astype(np.float32)


def cues(bus, S, off):
    M = {k: v + off for k, v in S["moments"].items()}
    E = {e["type"]: e for e in S["elements"]}
    A = lambda t: t + off  # noqa: E731
    # act 1: the phone starts recording
    bus.add("pv-click", A(0.02), -24)
    bus.add("pv-tick2", A(0.1), -30, pan=0.15)
    c = E["counter"]
    bus.add("pv-glass", A(c["t0"]) + 0.03, -27, pan=0.4)
    # act 2: Claude looks
    h = E["hud"]
    bus.add("pv-whoosh", M["A2"] - 0.1, -24, hp=400, lp=7000, rate=0.8)
    bus.add("pv-shimmer", M["A2"] + 0.1, -29, hp=2500)
    bus.add("pv-glow", M["A2"] + 0.35, -27, hp=300)
    bus.add("pv-tick2", M["A2"] + 0.56, -24, pan=0.1)
    bus.add("pv-tick", M["A2"] + 0.62, -27, pan=0.1, rate=0.9)
    bus.add("pv-swipe", M["A2"] + 0.9, -31, hp=1200)
    for k, tg in enumerate(h["tags"]):
        bus.add("pv-tick", A(tg["at"]), -29, pan=(tg["dx"] - 540) / 700, rate=1.0 + 0.06 * k)
    for k, (at, txt) in enumerate(h["log"]):
        bus.add("pv-typing", A(at), -35, hp=900, pan=-0.45, maxlen=min(0.45, 0.02 * len(txt)))
    bus.add("pv-glass", A(E["timeline"]["t0"]) + 0.04, -29)
    d = E["dictate"]
    bus.add("pv-glass", A(d["t0"]) + 0.04, -24)
    bus.add("pv-send", M["SEND"], -20, hp=200)
    bus.add("pv-reverse", M["SEND"] - 0.2, -29, hp=500)
    bus.add("pv-thump", M["SEND"] + 0.24, -22)
    bus.add("pv-chime", M["SEND"] + 0.25, -24, hp=900)
    bus.add("pv-shimmer", M["SEND"] + 0.3, -28, hp=2000)
    # act 3: each spoken edit happens on its word
    for k, it in enumerate(E["stack"]["items"]):
        bus.add("pv-pop2", A(it["at"]), -22, pan=-0.45)
        bus.add("pv-click", A(it["at"]) + 0.12, -27, pan=-0.45, rate=1.0 + 0.04 * k)
    b = E["broll"]
    bus.add("pv-whoosh", A(b["t0"]) - 0.05, -25, hp=500, pan=0.4)
    for k in range(3):
        bus.add("pv-pop3", A(b["t0"]) + 0.12 + 0.09 * k, -25, pan=0.4, rate=1.0 + 0.07 * k)
    bus.add("pv-swipe", A(b["t1"]) - 0.3, -30, hp=900, pan=0.5)
    z = E["zoombox"]
    bus.add("pv-riser", A(z["t0"]) - 0.12, -32, hp=600, maxlen=0.45)
    bus.add("pv-thump", A(z["t0"]) + 0.3, -26)
    bus.add("pv-tick2", A(z["t0"]) + 0.05, -26)
    bus.add("pv-glass", A(E["music"]["t0"]) + 0.03, -27, pan=-0.4)
    g = E["grade"]
    for t0, dur, _ in g["on"]:
        bus.add("pv-swipe", A(t0), -26, hp=500, rate=0.7)
        bus.add("pv-shimmer", A(t0) + 0.2, -29, hp=1800)
    tb = E["typebar"]
    bus.add("pv-glass", A(tb["t0"]) + 0.04, -23)
    ln = tb["send_at"] - 0.18 - tb["type_at"]
    if ln > 0.3:
        bus.add("pv-typing", A(tb["type_at"]), -27, hp=300, maxlen=ln)
    bus.add("pv-send", A(tb["send_at"]), -21, hp=200)
    for k, (ts, val) in enumerate(c["steps"][1:7]):
        for j in range(3):
            bus.add("pv-tick", A(ts) + 0.06 * j, -33, pan=0.45, rate=1.15 + 0.03 * k + 0.05 * j)
    # act 4: she steps out of the frame
    p = E["popout"]
    bus.add("pv-reverse", A(p["t0"]) - 0.35, -25, hp=250)
    bus.add("pv-whoosh", A(p["t0"]) + 0.05, -24, hp=300)
    bus.add("pv-thump", A(p["t0"]) + p["close"] - 0.05, -20)
    bus.add("pv-glass", A(p["t0"]) + p["close"], -22)
    bus.add("pv-shimmer", A(p["title_at"]) + 0.1, -24, hp=1500)
    bus.add("pv-tick", A(p["sub_at"]), -28)
    bus.add("pv-whoosh", A(p["t1"]) - p["open"], -26, hp=500)
    # act 5: rewind, raw, then snap back
    bus.add("pv-click", M["RW1"], -22)
    bus.add("pv-whip", M["AFTER"] - 0.18, -24, hp=400)
    bus.add("pv-thump", M["AFTER"], -21)
    bus.add("pv-pop", M["AFTER"] + 0.02, -24)
    for k in range(5):
        bus.add("pv-tick", M["RW0"] + 0.08 + 0.1 * k, -31, pan=0.45, rate=1.3 - 0.08 * k)
    e = E["endsweep"]
    bus.add("pv-whoosh", A(e["t0"]) - 0.05, -21, hp=300)
    bus.add("pv-glow", A(e["t0"]) + 0.3, -24, hp=250)
    bus.add("pv-chime", A(e["t0"]) + 0.45, -22, hp=700)
    for cap in S["captions"]:
        prev = False
        for w in cap["words"]:
            if w["glass"] and not prev:
                bus.add("pv-tick", A(w["t"]) - 0.04, -31)
            prev = w["glass"]
    for cut in S["cuts"]:
        bus.add("pv-whoosh", A(cut) - 0.28, -30, hp=700, lp=8000)


def music_bed(S, total, off, voice):
    M = {k: v + off for k, v in S["moments"].items()}
    mu = load_music()
    bed = np.zeros((int(total * SR), 2), np.float32)
    # section 1: drops in on "music", plays until the rewind, then tape-stops
    i0, i1 = int(M["MUSIC"] * SR), int(M["RW0"] * SR)
    seg = mu[: i1 - i0].copy()
    bed[i0: i0 + len(seg)] += seg
    ts = tape_stop(mu[i1 - i0:], 0.6)
    bed[i1: i1 + len(ts)] += ts
    # section 2: back on "after", on the beat it would have been on
    j = int(round((M["AFTER"] - M["MUSIC"]) / BEAT)) * int(round(BEAT * SR))
    k0 = int(M["AFTER"] * SR)
    seg = mu[j: j + len(bed) - k0].copy()
    f = int(0.012 * SR)
    seg[:f] *= np.linspace(0, 1, f)[:, None]
    bed[k0: k0 + len(seg)] += seg
    # gentle tail fade
    fo = int(0.9 * SR)
    bed[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    # duck under her voice
    env = np.abs(voice).max(1)
    w = int(0.12 * SR)
    env = np.convolve(env, np.ones(w) / w, "same")
    duck = 1 - 0.62 * np.clip(env / 0.07, 0, 1)
    duck = np.convolve(duck, np.ones(w) / w, "same")
    return bed * (10 ** (-17 / 20)) * duck[:, None]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--off", type=float, default=0.0)
    ap.add_argument("--total", type=float, default=0.0)
    ap.add_argument("--wrapper", default="")
    a = ap.parse_args()
    S = json.load(open(os.path.join(WS, "v3build", "story.json")))
    v, _ = sf.read(os.path.join(WS, "v2build", "woman", "voice.wav"), dtype="float32", always_2d=True)
    off = a.off
    total = a.total or S["T"] + off
    n = int(total * SR)
    voice = np.zeros((n, 2), np.float32)
    i = int(off * SR)
    m = min(len(v), n - i)
    voice[i: i + m] = v[:m]
    # nothing is spoken during the rewind: put her last words there, backwards and fast
    M = S["moments"]
    rw = tape_rewind(v, M["RW0"] - 2.8, M["RW0"], M["RW1"] - M["RW0"])
    r0 = int((M["RW0"] + off) * SR)
    voice_fx = np.zeros_like(voice)
    voice_fx[r0: r0 + len(rw)] += rw * 0.55
    sfx = Bus(total)
    cues(sfx, S, off)
    if a.wrapper:
        I, O, wa, wb = map(float, a.wrapper.split(","))
        wrapper_cues(sfx, I, S["T"], [wa, wb])
    sx = sfx.x[:n]
    wet = fftconvolve(sx, room_ir(), axes=0)[: len(sx)].astype(np.float32)
    sx = sx + 0.14 * wet
    env = np.abs(voice).max(1)
    k = int(0.05 * SR)
    env = np.convolve(env, np.ones(k) / k, "same")
    mix = voice + voice_fx + sx * (1 - 0.35 * np.clip(env / 0.12, 0, 1))[:, None]
    mix += music_bed(S, total, off, voice)
    # ambient pad only while Claude is "thinking" (act 2), fading out as the music arrives
    p, _ = pad(total, db=-35)
    t = np.arange(n) / SR
    g = np.clip((t - (M["A2"] + off - 0.2)) / 0.8, 0, 1) * np.clip(((M["MUSIC"] + off + 0.3) - t) / 0.8, 0, 1)
    mix += p[:n] * g[:, None]
    master(mix.astype(np.float32), a.out)
    print(f"v3 sound: {total:.2f}s -> {a.out}")


if __name__ == "__main__":
    main()
