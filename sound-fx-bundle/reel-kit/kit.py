"""Shared build steps for the timeline-layout reels (title, UI/kinetic stage, clip timeline, watermark).

A reel folder has a timeline.py that defines SCENES and EVENTS and calls build(); kit handles the rest:
    python3 timeline.py            -> build/timeline.json (events with real start times and onsets)
    python3 ../reel-kit/kit.py mix <reel dir>   -> build/sound.wav + build/meters.json

EVENTS entries are (hit seconds, sound id, gain dB, key, anchor): anchor "start" makes the visual begin with the
sound's first transient; None lands the sound's loudest instant on `hit`; a number is the sound's own hit offset.
"""
import json
import os
import subprocess
import sys

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUNDLE = os.path.join(ROOT, "dist", "SOUND FX")
SR = 48000


def load(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2)


def envelope(y, win=0.01):
    a = np.abs(y).max(1)
    k = max(1, int(win * SR))
    return np.convolve(a, np.ones(k) / k, mode="same")


def onsets(y, thresh=0.2):
    e = envelope(y, 0.003)
    e = e / (e.max() + 1e-9)
    hop = int(0.003 * SR)
    f = e[::hop]
    out, last = [], -1
    for i in range(1, len(f)):
        if f[i] > thresh and f[i] - f[i - 1] > 0.08 and (i - last) * hop / SR > 0.02:
            out.append(round(i * hop / SR, 3))
            last = i
    return out


def build(reel_dir, scenes, events, dur, line2, cta="link in bio", fps=60, extra=None):
    meta = json.load(open(os.path.join(BUNDLE, "sounds.json")))
    by_id = {s["id"]: s for s in meta["sounds"]}
    out = []
    for hit, sid, gain, key, anchor, *opt in events:
        s = by_id[sid]
        path = os.path.join(BUNDLE, s["wav"])
        y = load(path)
        if anchor == "start":
            pk = 0.0
        elif isinstance(anchor, (int, float)):
            pk = float(anchor)
        else:
            pk = float(np.argmax(envelope(y)) / SR)
        start = round(hit - pk, 3)
        scene = next(k for k, a, b in scenes if a <= hit < b)
        ev = {"hit": round(hit, 3), "start": start, "peak": round(pk, 3), "sound": sid, "label": s["name"],
              "pack_title": s["pack_title"], "wav": path, "secs": s["seconds"],
              "len": min(s["seconds"], (opt[0] or {}).get("max_len", 99) if opt else 99), "gain": gain,
              "key": key, "scene": scene, "onsets": [round(start + o, 3) for o in onsets(y)]}
        if opt and opt[0]:
            ev.update({k: v for k, v in opt[0].items() if k != "max_len"})
        out.append(ev)
    tl = {"fps": fps, "w": 1080, "h": 1920, "dur": dur, "cta": cta, "line2": line2,
          "total_sounds": len(meta["sounds"]), "total_packs": len(meta["packs"]),
          "scenes": [{"key": k, "t0": a, "t1": b} for k, a, b in scenes], "events": out, **(extra or {})}
    os.makedirs(os.path.join(reel_dir, "build"), exist_ok=True)
    json.dump(tl, open(os.path.join(reel_dir, "build", "timeline.json"), "w"), indent=1)
    for e in out:
        print(f"{e['hit']:6.2f}  start {e['start']:6.2f}  {e['scene']:<10} {e['key']:<10} {e['label']:<20} on {len(e['onsets'])}")
    print(f"{len(out)} events, {dur}s at {fps} fps")


# ---------------------------------------------------------------- mix + master + meters
def db(x):
    return 10 ** (x / 20)


def _lufs(x, tmp):
    wavfile.write(tmp, SR, x.astype(np.float32))
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", tmp, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                       capture_output=True, text=True)
    os.unlink(tmp)
    return float(r.stderr.rsplit("I:", 1)[1].split("LUFS")[0])


def _limit(x, ceiling_db=-1.5):
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(1).reshape(-1, 4).max(1)[: len(x)]
    pk = np.pad(pk, (0, len(x) - len(pk)), mode="edge")
    gn = minimum_filter1d(np.minimum(1.0, db(ceiling_db) / np.maximum(pk, 1e-9)), size=481)
    a = np.exp(-1 / (0.12 * SR))
    sm = signal.lfilter([1 - a], [1, -a], gn - 1) + 1
    return x * minimum_filter1d(np.minimum(gn, sm), size=97)[:, None]


def mix(reel_dir, loud=-16.0, room_db=-30.0):
    b = lambda f: os.path.join(reel_dir, "build", f)  # noqa: E731
    tl = json.load(open(b("timeline.json")))
    ns = int(round(tl["dur"] * SR))
    out = np.zeros((ns, 2))
    for e in tl["events"]:
        y = load(e["wav"]).astype(float)
        L = int(e["len"] * SR)
        if len(y) > L:
            y = y[:L].copy()
            k = min(int(0.4 * SR), L // 2)
            y[-k:] *= (np.cos(np.linspace(0, np.pi / 2, k)) ** 2)[:, None]
        i = int(round(e["start"] * SR))
        if i < 0:
            y, i = y[-i:], 0
        j = min(ns, i + len(y))
        out[i:j] += y[: j - i] * db(e["gain"])
    rt = load(os.path.join(BUNDLE, "10 Foley & Ambience", "WAV", "Room Tone.wav"))
    bed = np.tile(rt, (ns // len(rt) + 1, 1))[:ns].astype(float)
    fade = np.minimum(1, np.minimum(np.arange(ns) / (1.0 * SR), (ns - np.arange(ns)) / (1.5 * SR)))
    out += bed * fade[:, None] * db(room_db)
    for _ in range(3):
        out = _limit(out * db(loud - _lufs(out, b("_m.wav"))))
    wavfile.write(b("sound.wav"), SR, out.astype(np.float32))
    fps, nf = tl["fps"], int(round(tl["dur"] * tl["fps"]))
    mono, span, lev, prev = out.mean(1), int(0.04 * SR), [], 0.0
    for f in range(nf):
        c = int(f / fps * SR)
        s = mono[c:c + span]
        prev = max(min(1.0, float(np.sqrt(np.mean(s ** 2)) * 6) if len(s) else 0), prev * 0.9)
        lev.append(round(prev, 3))
    json.dump({"level": lev}, open(b("meters.json"), "w"), separators=(",", ":"))
    print(f"mixed {len(tl['events'])} sounds at {loud:g} LUFS → {b('sound.wav')}")


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "mix":
        mix(os.path.abspath(sys.argv[2]))
