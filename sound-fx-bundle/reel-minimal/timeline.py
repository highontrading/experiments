"""SOUND FX minimal showcase: black, white, slow. Single source of truth for picture and sound.

Each pack gets one or two sounds, each alone with silence after it. An event names a bundle sound and the
moment its *hit* lands; the audio start is worked out from the sound's own peak, so the visual's key moment and
the loudest instant of the sound share a frame. Writes build/timeline.json.
"""
import json
import os
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
BUNDLE = os.path.join(os.path.dirname(HERE), "dist", "SOUND FX")
FPS, W, H = 60, 1080, 1920
PACK_LEN = 3.4
FIRST = 2.8
CTA = "link in bio"

# (pack key, [(hit offset in s, sound id, gain dB, visual, extra)])
PACKS = [
    ("whoosh", [(0.8, "whoosh-silk-swish", -2, "hairline", {}),
                (2.1, "whoosh-fast-swish-03", -4, "hairline", {"dir": -1, "y": 60})]),
    ("impact", [(0.8, "impact-thud-01", -1, "ring", {"r": 220}),
                (2.0, "impact-cinematic-boom-03", -5, "ring", {"r": 440, "slow": 1, "max_len": 2.4})]),
    ("riser", [(2.2, "riser-reverse-cymbal-02", -4, "climb", {})]),
    ("glitch", [(0.8, "glitch-glitch-burst-02", -8, "jitter", {}),
                (2.0, "glitch-hologram-off", -6, "collapse", {"anchor": "start"})]),
    ("ui", [(0.8, "ui-soft-click-01", 0, "fill", {}),
            (2.0, "ui-toggle-on", -2, "toggle", {})]),
    ("typing", [(0.5, "typing-typing-short", 0, "letters", {"anchor": "start", "text": "sound on"}),
                (2.3, "typing-enter-key", -1, "send", {})]),
    ("reward", [(0.8, "reward-coin-01", -5, "disc", {"anchor": "start"}),
                (2.1, "reward-point-ding-02", -7, "glow", {"anchor": "start", "max_len": 1.3})]),
    ("magic", [(0.7, "magic-twinkle-01", -5, "twinkle", {"anchor": "start"}),
               (1.9, "magic-crystal-ping-01", -8, "ping", {"anchor": "start", "max_len": 1.5})]),
    ("meme", [(0.8, "meme-boing-02", -5, "bounce", {"anchor": "start"}),
              (2.2, "meme-bloop", -4, "bloop", {"anchor": "start"})]),
    ("foley", [(0.8, "foley-page-flip-02", -1, "page", {}),
               (1.7, "foley-rain", -9, "rain", {"anchor": "start", "max_len": 1.6})]),
]
OUTRO_AT = FIRST + PACK_LEN * len(PACKS) + 0.2
OUTRO = [
    (OUTRO_AT + 0.6, "foley-water-drop-01", -3, "drop", {"anchor": "start", "max_len": 0.8}),
    (OUTRO_AT + 2.2, "ui-soft-click-02", -2, "stats", {"anchor": "start"}),
    (OUTRO_AT + 3.6, "ui-soft-click-01", -2, "cta", {"anchor": "start", "text": CTA}),
]
DUR = round(OUTRO_AT + 6.0, 2)


def load(path):
    """Decode any audio file to 48 kHz float32 stereo."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"],
                       capture_output=True, check=True)
    return 48000, np.frombuffer(r.stdout, np.float32).reshape(-1, 2)


def envelope(y, sr, win=0.01):
    a = np.abs(y).max(1)
    k = max(1, int(win * sr))
    return np.convolve(a, np.ones(k) / k, mode="same")


def onsets(y, sr, thresh=0.25):
    e = envelope(y, sr, 0.004)
    e = e / (e.max() + 1e-9)
    hop = int(0.004 * sr)
    f = e[::hop]
    out, last = [], -1
    for i in range(1, len(f)):
        if f[i] > thresh and f[i] - f[i - 1] > 0.12 and (i - last) * hop / sr > 0.045:
            out.append(round(i * hop / sr, 3))
            last = i
    return out


def main():
    meta = json.load(open(os.path.join(BUNDLE, "sounds.json")))
    by_id = {s["id"]: s for s in meta["sounds"]}
    packs = {p["key"]: p for p in meta["packs"]}
    events, segs = [], []

    def add(hit, sid, gain, viz, extra, pack):
        s = by_id[sid]
        path = os.path.join(BUNDLE, s["wav"])
        sr, y = load(path)
        pk = 0.0 if extra.get("anchor") == "start" else float(np.argmax(envelope(y, sr)) / sr)
        start = round(hit - pk, 3)
        ev = {"hit": round(hit, 3), "start": start, "peak": round(pk, 3), "sound": sid, "label": s["name"],
              "wav": path, "secs": s["seconds"], "len": round(min(s["seconds"], extra.get("max_len", 99)), 3), "gain": gain, "viz": viz,
              "pack": pack, **{k: v for k, v in extra.items() if k != "anchor"}}
        if viz == "letters":
            ev["onsets"] = [round(start + o, 3) for o in onsets(y, sr)]
        events.append(ev)

    for i, (key, evs) in enumerate(PACKS):
        t0 = round(FIRST + i * PACK_LEN, 3)
        p = packs[key]
        segs.append({"i": i, "t0": t0, "t1": round(t0 + PACK_LEN, 3), "key": key, "title": p["title"],
                     "number": p["number"], "count": p["count"]})
        for off, sid, g, viz, ex in evs:
            add(t0 + off, sid, g, viz, ex, key)
    for hit, sid, g, viz, ex in OUTRO:
        add(hit, sid, g, viz, ex, "outro")
    events.sort(key=lambda e: e["hit"])
    tl = {"fps": FPS, "w": W, "h": H, "dur": DUR, "outro": OUTRO_AT, "cta": CTA, "packs": segs, "events": events,
          "total_sounds": len(meta["sounds"])}
    os.makedirs(os.path.join(HERE, "build"), exist_ok=True)
    json.dump(tl, open(os.path.join(HERE, "build", "timeline.json"), "w"), indent=1)
    for e in events:
        print(f"{e['hit']:6.2f}  start {e['start']:6.2f}  {e['viz']:<9} {e['label']}")
    print(f"{len(events)} events, {DUR}s at {FPS} fps")


if __name__ == "__main__":
    sys.exit(main())
