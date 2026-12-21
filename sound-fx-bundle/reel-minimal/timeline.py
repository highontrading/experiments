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
PACK_LEN = 2.6
FIRST = 1.8
CTA = "link in bio"

# (pack key, [(hit offset in s, sound id, gain dB, visual, extra)])
PACKS = [
    ("whoosh", [(0.5, "whoosh-silk-swish", -2, "hairline", {"y": -150}),
                (1.25, "whoosh-fast-swish-03", -4, "hairline", {"dir": -1, "y": 0}),
                (2.0, "whoosh-air-whoosh-02", -5, "hairline", {"y": 150, "max_len": 1.0})]),
    ("impact", [(0.45, "impact-thud-01", -1, "ring", {"r": 260}),
                (1.15, "impact-punch-02", -3, "ring", {"r": 330, "rings": 2}),
                (1.9, "impact-cinematic-boom-03", -5, "ring", {"r": 520, "rings": 3, "max_len": 1.6})]),
    ("riser", [(0.95, "riser-uplifter-02", -3, "climb", {"bars": 5}),
               (2.15, "riser-reverse-cymbal-02", -4, "climb", {"bars": 9})]),
    ("glitch", [(0.45, "glitch-glitch-burst-02", -8, "jitter", {}),
                (1.2, "glitch-byte-blips-01", -10, "blips", {"anchor": "start"}),
                (1.95, "glitch-hologram-off", -6, "collapse", {"anchor": "start", "max_len": 0.9})]),
    ("ui", [(0.4, "ui-soft-click-01", 0, "fill", {}),
            (1.0, "ui-toggle-on", -2, "toggle", {}),
            (1.6, "ui-pop-01", -3, "pop", {"k": 0}),
            (1.8, "ui-pop-02", -3, "pop", {"k": 1}),
            (2.0, "ui-pop-03", -3, "pop", {"k": 2})]),
    ("typing", [(0.3, "typing-typing-short", 0, "letters", {"anchor": "start", "text": "sound on"}),
                (1.85, "typing-enter-key", -1, "send", {})]),
    ("reward", [(0.4, "reward-coin-01", -5, "disc", {"anchor": "start", "max_len": 0.9}),
                (1.25, "reward-level-up-02", -9, "stairs", {"anchor": "start", "max_len": 1.2})]),
    ("magic", [(0.4, "magic-twinkle-01", -5, "twinkle", {"anchor": "start", "max_len": 0.9}),
               (1.1, "magic-sparkle-01", -7, "sparkle", {"anchor": "start", "max_len": 1.0}),
               (1.9, "magic-crystal-ping-01", -9, "ping", {"anchor": "start", "max_len": 1.0})]),
    ("meme", [(0.4, "meme-boing-02", -5, "bounce", {"anchor": "start"}),
              (1.3, "meme-bonk", -4, "bonk", {"anchor": "start"}),
              (2.0, "meme-bloop", -4, "bloop", {"anchor": "start"})]),
    ("foley", [(0.4, "foley-camera-shutter-01", -2, "shutter", {"anchor": "start"}),
               (1.1, "foley-page-flip-02", -1, "page", {}),
               (1.65, "foley-rain", -9, "rain", {"anchor": "start", "max_len": 1.0})]),
]
OUTRO_AT = FIRST + PACK_LEN * len(PACKS) + 0.15
OUTRO = [
    (OUTRO_AT + 0.45, "foley-water-drop-01", -3, "drop", {"anchor": "start", "max_len": 0.8}),
    (OUTRO_AT + 1.45, "ui-soft-click-02", -2, "stats", {"anchor": "start"}),
    (OUTRO_AT + 2.4, "ui-soft-click-01", -2, "cta", {"anchor": "start", "text": CTA}),
]
DUR = round(OUTRO_AT + 4.6, 2)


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
        if viz in ("letters", "blips", "stairs", "sparkle"):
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
