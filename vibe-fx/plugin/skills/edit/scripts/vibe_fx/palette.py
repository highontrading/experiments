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
        if p.get("utility"):
            continue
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
    va = None
    try:
        va = video_accent(video)
    except Exception:
        pass
    if va and accent_score(va, bg["lab"]) >= scores[top] - 20:
        acc, why = va, "taken from the video's own colours (the strongest colour on screen)"
        ACCENTS.setdefault(va, "your video's colour")
    elif ranked[0][1] < 35:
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


# --------------------------------------------------------------------------- theme transfer (any pack, any video)
#
# Every pack writes its colours literally (hex, rgb()/rgba() triplets) in theme.css and in each effect. To make any
# effect belong to any video, the served CSS/JS is re-coloured on the fly:
#   * neutrals (paper, ink, glass, hairlines: chroma < ~18) keep their lightness, so contrast and the design's
#     light/dark structure stay exactly as designed, but their tint moves from the pack's backdrop to the video's;
#   * colours (accents, tonal cards, data series) rotate around the hue wheel by the same angle that takes the pack's
#     accent to the video's accent, with chroma scaled to match, so their relationships survive.

def _lab_to_hex(lab):
    L, a, b = lab
    fy = (L + 16) / 116
    fx, fz = fy + a / 500, fy - b / 200

    def finv(t):
        return t ** 3 if t ** 3 > 0.008856 else (t - 16 / 116) / 7.787
    x, y, z = finv(fx) * 0.95047, finv(fy), finv(fz) * 1.08883
    r = 3.2406 * x - 1.5372 * y - 0.4986 * z
    g = -0.9689 * x + 1.8758 * y + 0.0415 * z
    bb = 0.0557 * x - 0.2040 * y + 1.0570 * z

    def gam(c):
        c = max(0.0, min(1.0, c))
        return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return "%02X%02X%02X" % tuple(int(round(gam(c) * 255)) for c in (r, g, bb))


def video_accent(video, n=6):
    """The footage's own strongest colour (clothes, props, light), lifted to an accent lightness, or None."""
    import cv2
    import numpy as np
    try:
        from vibe_engine.core import ffmpeg
        ff = ffmpeg()
    except Exception:
        ff = "ffmpeg"
    px = []
    for i in range(n):
        r = subprocess.run([ff, "-v", "error", "-ss", f"{0.5 + i * 2.0:.2f}", "-i", video, "-frames:v", "1",
                            "-vf", "scale=96:170", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True)
        if len(r.stdout) == 96 * 170 * 3:
            px.append(cv2.cvtColor(np.frombuffer(r.stdout, np.uint8).reshape(170, 96, 3), cv2.COLOR_BGR2LAB)
                      .reshape(-1, 3).astype(np.float32))
    if not px:
        return None
    lab = np.concatenate(px)
    L, a, b = lab[:, 0] * 100 / 255, lab[:, 1] - 128, lab[:, 2] - 128
    C = np.hypot(a, b)
    hue_deg = np.degrees(np.arctan2(b, a)) % 360
    skin = (hue_deg > 20) & (hue_deg < 85) & (C < 48)      # faces and hands are not a theme colour
    sel = (C > 18) & (L > 18) & (L < 92) & ~skin
    bg = footage_colour(video)["lab"]
    bh, bc = math.degrees(math.atan2(bg[2], bg[1])) % 360, math.hypot(bg[1], bg[2])
    if bc > 10:      # the wall's own colour is the backdrop, not an accent
        sel &= np.abs((hue_deg - bh + 180) % 360 - 180) > 30
    if sel.sum() < len(lab) * 0.015:      # nothing colourful enough on screen
        return None
    h = (np.degrees(np.arctan2(b[sel], a[sel])) % 360).astype(int) // 15
    hist = np.bincount(h, weights=C[sel], minlength=24)
    hb = int(np.argmax(hist))
    m = h == hb
    hue = math.radians(float(np.median(np.degrees(np.arctan2(b[sel][m], a[sel][m])) % 360)))
    chroma = float(min(max(np.percentile(C[sel][m], 70), 38), 62))
    return _lab_to_hex([66.0, chroma * math.cos(hue), chroma * math.sin(hue)])


def theme_spec(video, pack, packs, accent=None):
    """What the re-colouring needs for one video + pack: both backdrops, both accents (Lab)."""
    bg = footage_colour(video)["lab"]
    p = packs[pack]
    return {"bg": bg, "pack_bg": p["backdrop"]["lab"], "pack_accent": _lab(p["accent"]),
            "accent": _lab((accent or p["accent"]).lstrip("#"))}


def _hdiff(h1, h2):
    """Signed smallest angle h2 - h1 (radians)."""
    return (h2 - h1 + math.pi) % (2 * math.pi) - math.pi


def _polar(C, h):
    return C * math.cos(h), C * math.sin(h)


def _map_lab(lab, sp):
    """Move one colour from the pack's palette into the video's.

    A pack has two colour roles: its backdrop family (surfaces, cards, glass tints) and its accent
    family (type, rules, highlights). Surfaces take the video's backdrop hue (or the accent hue at low
    chroma when the video is near-grey); accents take the video accent's hue, chroma and lightness;
    near-greys pick up a whisper of the video's tint and pure white/black stay as they are."""
    L, a, b = lab
    C = math.hypot(a, b)
    if C < 3:
        return [L, a, b]
    h = math.atan2(b, a)
    PB, VB, PA, A = sp["pack_bg"], sp["bg"], sp["pack_accent"], sp["accent"]
    pbh, pbc = math.atan2(PB[2], PB[1]), math.hypot(PB[1], PB[2])
    vbh, vbc = math.atan2(VB[2], VB[1]), math.hypot(VB[1], VB[2])
    pah, pac = math.atan2(PA[2], PA[1]), max(math.hypot(PA[1], PA[2]), 1.0)
    ah, ac = math.atan2(A[2], A[1]), math.hypot(A[1], A[2])

    # neutral: keep a little of its own tint, take most of the video's
    na, nb = 0.35 * a + 0.5 * VB[1], 0.35 * b + 0.5 * VB[2]
    nc = math.hypot(na, nb)
    if nc > min(C, 12):
        k = min(C, 12) / nc
        na, nb = na * k, nb * k

    # surface family: the pack's backdrop hue becomes the video's (or the accent's, quietly, on grey sets)
    if vbc >= 8:
        sh, sc = vbh, min(max(vbc / max(pbc, 1.0), 0.35), 1.2)
    else:
        sh, sc = ah, 0.45
    sh = sh + _hdiff(pbh, h) * 0.5 if pbc >= 12 else sh
    sa, sb = _polar(min(C * sc, 30), sh)

    # accent family: rotate onto the video accent, follow its strength and lightness
    xh = h + _hdiff(pah, ah)
    xc = C * min(max(ac / pac, 0.55), 1.6)
    xa, xb = _polar(xc, xh)
    xL = L + (A[0] - PA[0]) * 0.4                    # keep most of its own contrast

    # how much this colour belongs to each family
    t = min(max((C - 6) / 16, 0.0), 1.0)                     # 0 = neutral, 1 = colourful
    wa = max(0.0, 1 - abs(_hdiff(pah, h)) / math.radians(55))
    wb = max(0.0, 1 - abs(_hdiff(pbh, h)) / math.radians(50)) if pbc >= 12 else 0.0
    wo = max(0.0, 1 - wa - wb)                                # other colours: half the accent turn
    oa, ob = _polar(C * min(max(ac / pac, 0.7), 1.2), h + _hdiff(pah, ah) * 0.5)
    tot = wa + wb + wo
    wa, wb, wo = wa / tot, wb / tot, wo / tot
    ca, cb = wa * xa + wb * sa + wo * oa, wa * xb + wb * sb + wo * ob
    cL = wa * xL + (1 - wa) * L
    return [L * (1 - t) + cL * t, na * (1 - t) + ca * t, nb * (1 - t) + cb * t]


def retheme(src, sp):
    """Re-colour CSS/JS source text with a theme_spec. Hex (#rgb, #rrggbb) and rgb()/rgba() triplets."""
    import re
    cache = {}

    def conv(r, g, b):
        k = (r, g, b)
        if k not in cache:
            cache[k] = _lab_to_hex(_map_lab(_lab("%02X%02X%02X" % k), sp))
        return cache[k]

    def hx(m):
        h = m.group(1)
        if len(h) == 3:
            h = "".join(c * 2 for c in h)
        out = conv(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
        return "#" + out

    def rgb(m):
        r, g, b = (int(float(x)) for x in (m.group(2), m.group(3), m.group(4)))
        if max(r, g, b) > 255:
            return m.group(0)
        o = conv(r, g, b)
        return f"{m.group(1)}({int(o[0:2], 16)}, {int(o[2:4], 16)}, {int(o[4:6], 16)}"
    src = re.sub(r"#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b(?![0-9A-Fa-f])", hx, src)
    src = re.sub(r"\b(rgba?)\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)", rgb, src)
    return src
