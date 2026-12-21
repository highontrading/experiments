"""SOUND FX showcase reel: the single source of truth for picture and sound.

Every event names a bundle sound and the moment its *hit* should land (on the beat). The audio start is worked out
from the sound's own peak, so the visual climax and the loudest instant of the sound are the same frame.
Writes build/timeline.json for stage.js (picture) and sound.py (audio).
"""
import json
import os
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BUNDLE = os.path.join(ROOT, "dist", "SOUND FX")
FPS, W, H = 30, 1080, 1920
BPM = 120
BEAT = 60 / BPM
DUR = 39.5
CTA = "Link in bio"

PACKS = [
    # (start, pack key, events: (hit time offset in s, sound id, gain dB, visual, extra))
    (3.0, "whoosh", [(0.5, "whoosh-air-whoosh-01", -3, "streak", {}),
                     (1.5, "whoosh-swipe-02", -3, "card", {}),
                     (2.5, "whoosh-zoom-01", -4, "zoom", {})]),
    (6.0, "impact", [(0.5, "impact-punch-01", -2, "punch", {}),
                     (1.5, "impact-text-slam-01", -2, "slam", {"word": "BAM"}),
                     (2.5, "impact-cinematic-boom-01", -1, "boom", {"max_len": 2.2})]),
    (9.0, "riser", [(2.0, "riser-noise-riser-01", -3, "rise", {"show_from": 0.0}),
                    (2.0, "riser-downlifter-02", -2, "fall", {"max_len": 1.4})]),
    (12.0, "glitch", [(0.5, "glitch-glitch-burst-01", -5, "glitch", {"word": "GLITCH"}),
                      (1.5, "glitch-data-stutter-02", -6, "stutter", {}),
                      (2.5, "glitch-power-down", -5, "crt", {"anchor": "start"})]),
    (15.0, "ui", [(0.5, "ui-toggle-on", -3, "toggle", {}),
                  (1.25, "ui-notification-01", -4, "notif", {"anchor": "start"}),
                  (2.0, "ui-pop-01", -3, "pop", {"k": 0}),
                  (2.25, "ui-pop-02", -3, "pop", {"k": 1}),
                  (2.5, "ui-pop-03", -3, "pop", {"k": 2})]),
    (18.0, "typing", [(0.4, "typing-typing-short", -1, "type", {"anchor": "start", "text": "make it sound expensive"}),
                      (1.9, "typing-enter-key", -1, "enter", {}),
                      (2.5, "typing-typewriter-bell", -6, "bell", {"anchor": "start", "max_len": 1.2})]),
    (21.0, "reward", [(0.5, "reward-coin-01", -4, "coin", {"anchor": "start"}),
                      (1.0, "reward-counter-ticks", -5, "counter", {"anchor": "start", "to": 10000})]),
    (24.0, "magic", [(0.5, "magic-wand-swish-01", -4, "wand", {}),
                     (2.0, "magic-magic-reveal-01", -4, "reveal", {"peak": 0.79, "max_len": 1.8})]),
    (27.0, "meme", [(0.5, "meme-boing-01", -4, "boing", {"anchor": "start"}),
                    (1.4, "meme-record-scratch", -4, "scratch", {"anchor": "start"}),
                    (2.2, "meme-rimshot", -4, "rimshot", {"anchor": "start"})]),
    (30.0, "foley", [(0.5, "foley-camera-shutter-01", -2, "shutter", {"anchor": "start"}),
                     (1.3, "foley-page-flip-01", -2, "page", {}),
                     (1.9, "foley-rain", -8, "rain", {"anchor": "start", "max_len": 1.6})]),
]
FINALE = 33.0
OUTRO = [
    (FINALE, "riser-reverse-cymbal-01", -6, "pre", {}),
    (FINALE, "impact-trailer-braam-01", -2, "logo", {"anchor": "start"}),
    (34.7, "typing-word-thump-01", -3, "stat", {"anchor": "start", "text": "212 sounds"}),
    (35.2, "typing-word-thump-02", -3, "stat", {"anchor": "start", "text": "10 packs"}),
    (35.7, "typing-word-thump-01", -3, "stat", {"anchor": "start", "text": "WAV + MP3"}),
    (36.2, "typing-word-thump-02", -3, "stat", {"anchor": "start", "text": "+ Claude plugin"}),
    (37.2, "reward-payment-received", -5, "cta", {"anchor": "start", "text": CTA}),
]
INTRO = [
    (0.58, "whoosh-whoosh-hit-01", -1, "title", {"peak": 0.58}),
    (1.6, "typing-word-thump-01", -3, "intro-word", {"anchor": "start", "text": "212 sounds."}),
    (2.1, "typing-word-thump-02", -3, "intro-word", {"anchor": "start", "text": "Built in code."}),
]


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
    """Transient times (s) of a percussive sound: rises of the 5 ms envelope."""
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
    events = []

    def add(hit, sid, gain, viz, extra, pack=None):
        s = by_id[sid]
        path = os.path.join(BUNDLE, s["wav"])
        sr, y = load(path)
        env = envelope(y, sr)
        pk = extra.get("peak", 0.0 if extra.get("anchor") == "start" else float(np.argmax(env) / sr))
        start = round(hit - pk, 3)
        ev = {"hit": round(hit, 3), "start": start, "peak": round(pk, 3), "sound": sid, "label": s["name"],
              "wav": path, "len": min(s["seconds"], extra.get("max_len", 99)), "gain": gain, "viz": viz,
              "pack": pack, **{k: v for k, v in extra.items() if k not in ("peak", "anchor")}}
        if viz in ("type", "counter", "rimshot", "rain", "pop"):
            ev["onsets"] = [round(start + o, 3) for o in onsets(y, sr)]
        events.append(ev)

    for hit, sid, g, viz, ex in INTRO:
        add(hit, sid, g, viz, ex, "intro")
    segs = []
    for i, (t0, key, evs) in enumerate(PACKS):
        p = packs[key]
        segs.append({"i": i, "t0": t0, "t1": t0 + 3.0, "key": key, "title": p["title"], "number": p["number"],
                     "count": p["count"]})
        for off, sid, g, viz, ex in evs:
            add(t0 + off, sid, g, viz, ex, key)
    for hit, sid, g, viz, ex in OUTRO:
        add(hit, sid, g, viz, ex, "outro")
    events.sort(key=lambda e: e["hit"])
    tl = {"fps": FPS, "w": W, "h": H, "dur": DUR, "bpm": BPM, "beat": BEAT, "finale": FINALE, "cta": CTA,
          "total_sounds": len(meta["sounds"]), "packs": segs, "events": events,
          "bed": {"from": 3.0, "to": FINALE, "drop": [9.0, 11.0]}}
    os.makedirs(os.path.join(HERE, "build"), exist_ok=True)
    json.dump(tl, open(os.path.join(HERE, "build", "timeline.json"), "w"), indent=1)
    for e in events:
        late = "" if e["start"] >= 0 else "  !! starts before 0"
        print(f"{e['hit']:6.2f}  start {e['start']:6.2f}  {e['viz']:<10} {e['label']}{late}")
    print(f"{len(events)} events, {DUR}s")
    return 0


if __name__ == "__main__":
    sys.exit(main())
