"""SOUND FX SaaS & UI Motion reel: single source of truth for picture and sound.

Seven small UI scenes; every UI moment (hover, click, toggle, snap, send…) is driven by one sound from the new
SaaS & UI Motion pack. `anchor: start` means the visual action begins with the sound's first transient; otherwise
the sound's loudest instant lands on `hit`. Writes build/timeline.json.
"""
import json
import os
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
BUNDLE = os.path.join(os.path.dirname(HERE), "dist", "SOUND FX")
FPS, W, H = 60, 1080, 1920
CTA = "link in bio"

SCENES = [  # (key, t0, t1)
    ("button", 0.0, 3.9), ("settings", 3.9, 8.1), ("cards", 8.1, 12.9), ("modal", 12.9, 16.5),
    ("message", 16.5, 20.4), ("metrics", 20.4, 24.6), ("reveal", 24.6, 31.4),
]
S = "start"
EVENTS = [  # (hit, sound id, gain dB, key, anchor)
    (0.55, "saas-hover", -2, "hover", S),
    (1.15, "saas-trackpad-click", 0, "click", S),
    (1.45, "saas-data-ticks", -9, "loading", S),
    (2.75, "saas-success", -4, "done", S),
    (4.3, "saas-glass-toggle-01", -2, "toggle", S),
    (5.05, "saas-slider-drag", -3, "slider", S),
    (6.25, "saas-picker-scroll", -2, "picker", S),
    (8.45, "saas-panel-slide", -3, "sheet", S),
    (9.55, "saas-micro-swish-01", -3, "swipe1", None),
    (10.25, "saas-micro-swish-02", -3, "swipe2", None),
    (11.05, "saas-magnet-snap", -2, "snap", S),
    (11.95, "saas-drop-in", -1, "drop", S),
    (13.2, "saas-modal-open", -3, "open", S),
    (14.3, "saas-error", -4, "error", S),
    (15.15, "saas-button-press", -1, "retry", S),
    (15.7, "saas-modal-close", -3, "close", S),
    (16.8, "saas-soft-keys", 0, "keys", S),
    (18.75, "saas-send", -3, "send", S),
    (19.55, "saas-notification-01", -5, "notif", S),
    (20.75, "saas-number-roll", -4, "count", S),
    (22.35, "saas-morph-01", -5, "morph", S),
    (23.35, "saas-bubble", -3, "badge1", S),
    (23.62, "saas-glass-tap-02", -5, "badge2", S),
    (23.89, "saas-glass-tap-01", -5, "badge3", S),
    (24.85, "saas-zoom-glass", -4, "zoom", S),
    (25.65, "saas-loading-shimmer", -6, "progress", S),
    (27.7, "saas-logo-bloom", -3, "logo", S),
    (29.55, "saas-glass-tap-03", -6, "cta", S),
]
DUR = 31.4


def load(path):
    """Decode any audio file to 48 kHz float32 stereo."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"],
                       capture_output=True, check=True)
    return 48000, np.frombuffer(r.stdout, np.float32).reshape(-1, 2)


def envelope(y, sr, win=0.01):
    a = np.abs(y).max(1)
    k = max(1, int(win * sr))
    return np.convolve(a, np.ones(k) / k, mode="same")


def onsets(y, sr, thresh=0.2):
    e = envelope(y, sr, 0.003)
    e = e / (e.max() + 1e-9)
    hop = int(0.003 * sr)
    f = e[::hop]
    out, last = [], -1
    for i in range(1, len(f)):
        if f[i] > thresh and f[i] - f[i - 1] > 0.08 and (i - last) * hop / sr > 0.02:
            out.append(round(i * hop / sr, 3))
            last = i
    return out


def main():
    meta = json.load(open(os.path.join(BUNDLE, "sounds.json")))
    by_id = {s["id"]: s for s in meta["sounds"]}
    events = []
    for hit, sid, gain, key, anchor in EVENTS:
        s = by_id[sid]
        path = os.path.join(BUNDLE, s["wav"])
        sr, y = load(path)
        pk = 0.0 if anchor == S else float(np.argmax(envelope(y, sr)) / sr)
        start = round(hit - pk, 3)
        scene = next(k for k, a, b in SCENES if a <= hit < b)
        events.append({"hit": round(hit, 3), "start": start, "peak": round(pk, 3), "sound": sid, "label": s["name"],
                       "wav": path, "secs": s["seconds"], "len": s["seconds"], "gain": gain, "key": key, "scene": scene,
                       "onsets": [round(start + o, 3) for o in onsets(y, sr)]})
    tl = {"fps": FPS, "w": W, "h": H, "dur": DUR, "cta": CTA, "total_sounds": len(meta["sounds"]),
          "total_packs": len(meta["packs"]), "scenes": [{"key": k, "t0": a, "t1": b} for k, a, b in SCENES],
          "events": events}
    os.makedirs(os.path.join(HERE, "build"), exist_ok=True)
    json.dump(tl, open(os.path.join(HERE, "build", "timeline.json"), "w"), indent=1)
    for e in events:
        print(f"{e['hit']:6.2f}  start {e['start']:6.2f}  {e['scene']:<9} {e['key']:<9} {e['label']:<18} onsets {len(e['onsets'])}")
    print(f"{len(events)} events, {DUR}s at {FPS} fps")


if __name__ == "__main__":
    sys.exit(main())
