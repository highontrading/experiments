"""Match VIBE FX colours to the creator's footage.

Every VIBE FX pack was designed for one backdrop (dark concrete, deep red, blush pink, violet, a lamp-lit lounge,
a light daylight studio, a warm creative studio): its surfaces, type colours and single accent were tuned to sit on
that backdrop. On someone else's footage we:

  1. read the footage's own colours (median of a few frames, with the person's area weighted down when a matte
     is available), and
  2. rank the packs by how close their backdrop is to the footage (CIELAB distance, lightness counts double:
     a light-studio pack on a dark room looks wrong faster than a slightly different hue), and
  3. pick ONE accent for every effect in the video: the best pack's own accent when the footage is close to that
     pack's backdrop (it was designed for it) or still reads well, otherwise the curated accent with the best
     contrast that does not fight the footage's dominant hue.

    match(video)            -> {"bg": {...}, "packs": [(id, score), ...], "accent": "RRGGBB", "why": "..."}

The edit plan uses it through `"accent": "match"` (the default for fx events) and `vibe.py fx-match <video>`.
"""
import json
import math
import os
import subprocess

# curated premium accents (the 7 pack accents + 3 extras), with the mood they carry
ACCENTS = {
    "FF5A1F": "ember", "E4572E": "vermilion", "FF9A3C": "lamp amber", "FFB547": "saffron", "E6CF9F": "champagne",
    "B8703F": "copper", "C9A46A": "gold", "8E2440": "claret", "7FB8A4": "sage mint", "9FB7FF": "cool periwinkle",
}


def _lab(hex6):
    r, g, b = (int(hex6[i:i + 2], 16) / 255.0 for i in (0, 2, 4))

    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = lin(r), lin(g), lin(b)
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883

    def f(t):
        return t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]


def _hue(lab):
    return math.degrees(math.atan2(lab[2], lab[1])) % 360, math.hypot(lab[1], lab[2])


def footage_colour(video, n=8):
    """Median Lab colour of the footage (n frames across the clip), in 0-100 / -128..127 units, plus its hex."""
    import cv2
    import numpy as np
    try:
        from vibe_engine.core import ffmpeg
        ff = ffmpeg()
    except Exception:
        ff = "ffmpeg"
    dur = 0.0
    try:
        out = subprocess.run([ff.replace("ffmpeg", "ffprobe") if ff.endswith("ffmpeg") else "ffprobe", "-v", "error",
                              "-show_entries", "format=duration", "-of", "csv=p=0", video],
                             capture_output=True, text=True).stdout.strip()
        dur = float(out or 0)
    except Exception:
        pass
    px = []
    times = [dur * (i + 0.5) / n for i in range(n)] if dur > 0 else [0]
    for t in times:
        r = subprocess.run([ff, "-v", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1", "-vf", "scale=96:170",
                            "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True)
        if len(r.stdout) != 96 * 170 * 3:
            continue
        im = np.frombuffer(r.stdout, np.uint8).reshape(170, 96, 3)
        # the centre column is usually the person: weight the frame's outer thirds (the backdrop) 3x
        w = np.ones((170, 96), np.float32)
        w[:, :24] = w[:, 72:] = 3.0
        w[:20, :] = 3.0
        lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
        reps = np.repeat(lab, w.reshape(-1).astype(int), axis=0)
        px.append(reps)
    if not px:
        raise RuntimeError(f"could not read frames from {video}")
    lab = np.median(np.concatenate(px), 0)
    L, a, b = float(lab[0]) * 100 / 255, float(lab[1]) - 128, float(lab[2]) - 128
    bgr = cv2.cvtColor(np.uint8([[lab]]), cv2.COLOR_LAB2BGR)[0, 0]
    return {"lab": [round(L, 1), round(a, 1), round(b, 1)], "hex": "%02X%02X%02X" % (bgr[2], bgr[1], bgr[0])}


def rank_packs(bg_lab, packs):
    out = []
    for k, p in packs.items():
        pl = p["backdrop"]["lab"]
        d = math.sqrt((2 * (pl[0] - bg_lab[0])) ** 2 + (pl[1] - bg_lab[1]) ** 2 + (pl[2] - bg_lab[2]) ** 2)
        out.append((k, round(d, 1)))
    out.sort(key=lambda x: x[1])
    return out


def accent_score(hex6, bg_lab):
    """Higher is better: lightness/chroma contrast against the footage, without sitting on the footage's own hue."""
    al = _lab(hex6)
    dl = abs(al[0] - bg_lab[0])
    de = math.dist(al, bg_lab)
    ha, ca = _hue(al)
    hb, cb = _hue(bg_lab)
    dh = min(abs(ha - hb), 360 - abs(ha - hb))
    same_hue = cb > 12 and dh < 35          # an orange accent on an orange wall disappears
    return de + 0.6 * dl - (40 if same_hue else 0) - (25 if dl < 18 else 0)


def match(video, packs):
    bg = footage_colour(video)
    ranked = rank_packs(bg["lab"], packs)
    best = ranked[0][0]
    own = packs[best]["accent"].upper()
    scores = {h: accent_score(h, bg["lab"]) for h in ACCENTS}
    top = max(scores, key=scores.get)
    if ranked[0][1] < 35:
        acc, why = own, f"this footage looks like the {packs[best]['name']} set, so its own accent (designed for it) is used"
    elif accent_score(own, bg["lab"]) >= scores[top] - 15:
        acc, why = own, f"{packs[best]['name']}'s own accent reads well here"
    else:
        acc, why = top, f"{ACCENTS[top]} has the best contrast on this footage"
    light = bg["lab"][0] > 60
    return {"bg": bg, "light": light, "packs": ranked, "accent": acc, "accent_name": ACCENTS.get(acc, "pack accent"),
            "why": why}


_CACHE = {}


def match_cached(video, packs, cache_dir=None):
    """match() once per video file (keyed by path + size + mtime), cached in the job folder when given."""
    try:
        st = os.stat(video)
        key = f"{os.path.abspath(video)}|{st.st_size}|{int(st.st_mtime)}"
    except OSError:
        key = video
    if key in _CACHE:
        return _CACHE[key]
    p = os.path.join(cache_dir, "fx_match.json") if cache_dir else None
    if p and os.path.exists(p):
        try:
            d = json.load(open(p, encoding="utf-8"))
            if d.get("key") == key:
                _CACHE[key] = d["m"]
                return d["m"]
        except Exception:
            pass
    m = match(video, packs)
    _CACHE[key] = m
    if p:
        with open(p, "w", encoding="utf-8") as f:
            json.dump({"key": key, "m": m}, f)
    return m
