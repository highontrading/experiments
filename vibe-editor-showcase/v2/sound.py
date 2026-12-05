"""v2 sound design: soft, close-mic'd ASMR-style cues on the exact frame of every glass animation.

usage: python3 v2/sound.py <job> <edited|compare> <out.wav> [--I 1.8 --O 2.2 --wipe a,b]
"""
import argparse
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "tools"))
from sound import SR, Bus, room_ir, pad, master, wrapper_cues  # noqa: E402


def cues(bus, story, off=0.0):
    T = story["T"]
    for e in story["elements"]:
        t0, t1, ty = e["t0"] + off, e["t1"] + off, e["type"]
        if ty == "title":
            bus.add("pv-whoosh", max(off, t0 + 0.05), -27, hp=500, lp=9000)
            bus.add("pv-glass", max(off, t0 + 0.12), -22)
            bus.add("pv-shimmer", t0 + 0.95, -30, hp=2200, pan=0.2)
            bus.add("pv-swipe", t1 - 0.38, -31, hp=900, pan=-0.2)
        elif ty == "viewfinder":
            bus.add("pv-click", t0, -21)
            bus.add("pv-tick2", t0 + 0.3, -25, pan=0.1)
            if e.get("chip_at"):
                bus.add("pv-tick", e["chip_at"] + off, -27)
        elif ty == "pills":
            for k, it in enumerate(e["items"]):
                pan = -0.25 + 0.5 * k if len(e["items"]) > 1 else 0
                bus.add("pv-pop2", it["at"] + off, -21, pan=pan)
                bus.add("pv-swipe", it["strike"] + off, -24, hp=800, pan=pan)
        elif ty == "prompt":
            bus.add("pv-glass", t0 + 0.04, -21)
            bus.add("pv-pop3", e["attach_at"] + off, -20, pan=-0.2)
            bus.add("pv-tick", e["attach_at"] + off + 0.45, -28, pan=0.3)
            bus.add("pv-shimmer", e["name_at"] + off, -29, hp=1800)
            ln = e["send_at"] - 0.25 - e["type_at"]
            if ln > 0.3:
                bus.add("pv-typing", e["type_at"] + off, -26, hp=300, maxlen=ln)
            bus.add("pv-send", e["send_at"] + off, -20, hp=200)
            bus.add("pv-whoosh", t1 - 0.36, -28, hp=600)
        elif ty == "typebar":
            bus.add("pv-glass", t0 + 0.04, -22)
            ln = e["send_at"] - 0.18 - e["type_at"]
            if ln > 0.3:
                bus.add("pv-typing", e["type_at"] + off, -26, hp=300, maxlen=ln)
            bus.add("pv-send", e["send_at"] + off, -20, hp=200)
        elif ty == "checklist":
            bus.add("pv-glass", t0 + 0.04, -21)
            for k, r in enumerate(e["rows"]):
                bus.add("pv-tick2", r["at"] + off, -17, pan=(-0.15 if k % 2 else 0.15))
            bus.add("pv-chime", e["all_at"] + off + 0.05, -25, hp=900)
            bus.add("pv-swipe", t1 - 0.36, -30, hp=900)
        elif ty == "hero":
            bus.add("pv-reverse", t0 - 0.55, -25, hp=250)
            bus.add("pv-thump", t0 + 0.1, -20)
            bus.add("pv-pop", t0 + 0.12, -22)
            bus.add("pv-shimmer", t0 + 0.75, -24, hp=1500)
            bus.add("pv-tick", e["sub_at"] + off, -28)
            bus.add("pv-swipe", t1 - 0.4, -29, hp=900)
        elif ty == "endsweep":
            bus.add("pv-whoosh", t0 - 0.05, -20, hp=300)
            bus.add("pv-glow", t0 + 0.3, -24, hp=250)
            bus.add("pv-chime", t0 + 0.45, -21, hp=700)
    # glass caption pills: a tiny glassy tap as each pill forms
    for c in story["captions"]:
        prev = False
        for w in c["words"]:
            if w["glass"] and not prev:
                bus.add("pv-tick", w["t"] + off - 0.04, -31)
            prev = w["glass"]
    # soft-focus cuts: an airy breath through the blur
    for cut in story["cuts"]:
        bus.add("pv-whoosh", cut + off - 0.28, -29, hp=700, lp=8000)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("job")
    ap.add_argument("mode", choices=["edited", "compare"])
    ap.add_argument("out")
    ap.add_argument("--I", type=float, default=1.8)
    ap.add_argument("--O", type=float, default=2.2)
    ap.add_argument("--wipe", default="")
    a = ap.parse_args()
    d = os.path.join(WS, "v2build", a.job)
    story = json.load(open(os.path.join(d, "story.json")))
    v, _ = sf.read(os.path.join(d, "voice.wav"), dtype="float32", always_2d=True)
    D = story["T"]
    off = a.I if a.mode == "compare" else 0.0
    total = D + (a.I + a.O if a.mode == "compare" else 0.0)
    sfx = Bus(total)
    cues(sfx, story, off)
    if a.mode == "compare":
        wrapper_cues(sfx, a.I, D, [float(x) for x in a.wipe.split(",")])
    sx = sfx.x[: int(total * SR)]
    wet = fftconvolve(sx, room_ir(), axes=0)[: len(sx)].astype(np.float32)
    sx = sx + 0.14 * wet
    mix = np.zeros_like(sx)
    i = int(off * SR)
    n = min(len(v), len(mix) - i)
    mix[i: i + n] += v[:n]
    env = np.abs(mix).max(1)
    k = int(0.05 * SR)
    env = np.convolve(env, np.ones(k) / k, "same")
    mix += sx * (1 - 0.35 * np.clip(env / 0.12, 0, 1))[:, None]
    p, _ = pad(total, db=-37)
    mix += p
    master(mix, a.out)
    print(f"{a.job} {a.mode}: {total:.2f}s -> {a.out}")


if __name__ == "__main__":
    main()
