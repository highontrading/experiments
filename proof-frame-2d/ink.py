"""Hand-inked line engine.

Every line in the film comes from `ink()`: a centreline is smoothed, wobbled with
seeded low-frequency noise, then turned into a FILLED polygon whose width swells and
tapers to points. No SVG stroke is ever used. Fixed seeds mean a drawing is identical
on every frame, so lines never shimmer.

`shape()` builds a flat-filled body with one hard-edged shadow tone and one highlight
tone (both computed with shapely from the light direction), optional dot/tick texture,
and an inked outline that is broken into overlapping tapered strokes.
"""
import numpy as np
from shapely.geometry import Polygon, Point, MultiPolygon, LineString
from shapely import affinity
from palette import INK, tone

_default_rng = np.random.default_rng


def _safe_rng(seed=None):
    """seeds are often derived from coordinates; fold negatives so every seed is valid and stable"""
    return _default_rng(None if seed is None else abs(int(seed)) % (2 ** 32))


np.random.default_rng = _safe_rng

LIGHT = np.array([-0.55, 0.83])  # this scene: the desk lamp is low and to the left
MISREG = (2.2, 1.6)               # paint-to-line offset in drawing units


# ----------------------------------------------------------------- utilities
def f1(x):
    return f"{x:.1f}".rstrip("0").rstrip(".")


def pts_d(pts, close=True):
    if len(pts) == 0:
        return ""
    s = "M" + " ".join(f"{f1(x)},{f1(y)}" for x, y in pts)
    return s + ("Z" if close else "")


def noise1d(seed, n, freq):
    """Smooth value noise in [-1,1], n samples over `freq` cells."""
    rng = np.random.default_rng(seed)
    k = int(np.ceil(freq)) + 2
    v = rng.uniform(-1, 1, k)
    x = np.linspace(0, freq, n)
    i = np.floor(x).astype(int)
    f = x - i
    f = f * f * (3 - 2 * f)
    return v[i] * (1 - f) + v[np.minimum(i + 1, k - 1)] * f


def catmull(pts, closed=False, step=5.0):
    """Catmull-Rom resample through control points at ~`step` px spacing."""
    P = np.asarray(pts, float)
    if closed:
        P = np.vstack([P[-1], P, P[0], P[1]])
    else:
        P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        seg = np.linalg.norm(p2 - p1)
        n = max(2, int(seg / step))
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        t2, t3 = t * t, t * t * t
        c = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2
                   + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
        out.append(c)
    out = np.vstack(out)
    if not closed:
        out = np.vstack([out, P[-2]])
    return out


def normals(C):
    d = np.gradient(C, axis=0)
    L = np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    d = d / L
    return np.stack([-d[:, 1], d[:, 0]], 1)


def arclen(C):
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    return s


# ----------------------------------------------------------------- the ink line
def ink(pts, w=5.0, seed=0, taper=(0.18, 0.28), wobble=1.0, swell=0.35,
        closed_curve=False, color=INK, smooth=True, min_w=0.10, opacity=None):
    """One dip-pen stroke as a filled polygon path element."""
    C = catmull(pts, closed=closed_curve) if smooth and len(pts) > 2 else _lin(pts)
    if len(C) < 2:
        return ""
    s = arclen(C)
    L = s[-1]
    if L < 0.5:
        return ""
    t = s / L
    n = len(C)
    N = normals(C)
    # wobble the centreline (hand tremor) - low frequency, seeded
    wob = noise1d(seed, n, max(1.5, L / 70.0)) * wobble * min(2.2, 0.6 + L / 120.0)
    C = C + N * wob[:, None]
    # width: swell along the stroke, pointed ends
    sw = 1 + swell * noise1d(seed + 7, n, max(1.2, L / 110.0))
    a, b = taper
    a = max(a, 1e-3)
    b = max(b, 1e-3)
    pa = np.clip(t / a, 0, 1) ** 0.65
    pb = np.clip((1 - t) / b, 0, 1) ** 0.65
    prof = np.maximum(min_w, np.minimum(pa, pb))
    W = 0.5 * w * sw * prof
    N = normals(C)
    left = C + N * W[:, None]
    right = C - N * W[:, None]
    poly = np.vstack([left, right[::-1]])
    op = f' fill-opacity="{opacity}"' if opacity is not None else ""
    return f'<path d="{pts_d(poly)}" fill="{color}"{op}/>'


def _lin(pts):
    P = np.asarray(pts, float)
    out = [P[0]]
    for a, b in zip(P[:-1], P[1:]):
        n = max(2, int(np.linalg.norm(b - a) / 5))
        for k in range(1, n + 1):
            out.append(a + (b - a) * k / n)
    return np.array(out)


def ink_outline(C, w=5.0, seed=0, color=INK, breaks=None):
    """Outline a closed resampled curve with 1-3 overlapping tapered strokes,
    starting at a seeded point - the 'lifted pen' look of real inking."""
    C = np.asarray(C, float)
    n = len(C)
    if n < 6:
        return ""
    rng = np.random.default_rng(seed)
    L = arclen(np.vstack([C, C[:1]]))[-1]
    if breaks is None:
        breaks = 1 if L < 260 else (2 if L < 900 else 3)
    start = rng.integers(0, n)
    out = []
    per = n / breaks
    for k in range(breaks):
        a = int(start + k * per - per * 0.06)
        b = int(start + (k + 1) * per + per * 0.06)
        idx = np.arange(a, b) % n
        seg = C[idx]
        # make the downstroke heavier on the shadow side (bottom-right)
        cen = C.mean(0)
        side = np.dot(seg.mean(0) - cen, -LIGHT)
        ww = w * (1.25 if side > 0 else 0.85)
        out.append(ink(seg[::2] if len(seg) > 40 else seg, w=ww, seed=seed * 13 + k,
                       taper=(0.12, 0.16), wobble=0.7, closed_curve=False, color=color))
    return "".join(out)


# ----------------------------------------------------------------- shapes
def to_poly(C):
    p = Polygon(C)
    if not p.is_valid:
        p = p.buffer(0)
    return p


def poly_d(geom):
    if geom.is_empty:
        return ""
    gs = geom.geoms if hasattr(geom, "geoms") else [geom]
    d = []
    for g in gs:
        if g.geom_type != "Polygon" or g.area < 2:
            continue
        d.append(pts_d(np.asarray(g.exterior.coords)[:-1]))
        for h in g.interiors:
            d.append(pts_d(np.asarray(h.coords)[:-1]))
    return "".join(d)


def shape(pts, fill, seed=0, w=5.0, shade=0.12, hi=0.06, light=LIGHT, smooth=True,
          tex=None, tex_n=None, outline=True, wobble=1.2, line_color=INK,
          shade_col=None, hi_col=None, closed=True, breaks=None):
    """Flat fill + hard shadow crescent + highlight crescent + inked outline.
    shade/hi are offsets as a fraction of the shape's size."""
    C = catmull(pts, closed=True) if smooth else _lin(list(pts) + [pts[0]])
    # tiny wobble on the fill edge too so fill and line agree
    N = normals(C)
    C = C + N * (noise1d(seed + 3, len(C), max(2, len(C) / 30)) * wobble)[:, None]
    P = to_poly(C)
    if P.is_empty:
        return ""
    minx, miny, maxx, maxy = P.bounds
    size = max(maxx - minx, maxy - miny)
    base, sh, li = tone(fill)
    sh = shade_col or sh
    li = hi_col or li
    out = [f'<path d="{poly_d(P)}" fill="{base}"/>']
    if shade:
        d = size * shade
        moved = affinity.translate(P, light[0] * d, light[1] * d)
        S = P.difference(moved)
        out.append(f'<path d="{poly_d(S)}" fill="{sh}"/>')
    if hi:
        d = size * hi
        moved = affinity.translate(P, -light[0] * d, -light[1] * d)
        H = P.difference(moved)
        # keep only the upper-left part of the crescent
        cx, cy = P.centroid.x, P.centroid.y
        clip = Point(cx + light[0] * size * 0.35, cy + light[1] * size * 0.35).buffer(size * 0.42)
        H = H.intersection(clip)
        out.append(f'<path d="{poly_d(H)}" fill="{li}"/>')
    if tex:
        out.append(texture(P, tex, seed + 11, sh, n=tex_n))
    # hand-painted cel: the paint sits a touch off the ink line (misregistration)
    fills = f'<g transform="translate({MISREG[0]},{MISREG[1]})">' + "".join(out) + "</g>"
    if outline and w > 0:
        fills += ink_outline(C, w=w, seed=seed, color=line_color, breaks=breaks)
    return fills


def texture(P, kind, seed, color, n=None, region=None):
    """Dots and ticks (never hatching). Concentrated on the shadow side."""
    rng = np.random.default_rng(seed)
    minx, miny, maxx, maxy = P.bounds
    area = P.area
    if n is None:
        n = int(area / (1400 if kind == "dots" else 2200))
    n = min(n, 260)
    cx, cy = P.centroid.x, P.centroid.y
    out = []
    tries = 0
    k = 0
    span = max(maxx - minx, maxy - miny)
    while k < n and tries < n * 8:
        tries += 1
        x = rng.uniform(minx, maxx)
        y = rng.uniform(miny, maxy)
        # bias toward shadow side
        side = ((x - cx) * -LIGHT[0] + (y - cy) * -LIGHT[1]) / (span * 0.5 + 1e-6)
        if rng.uniform() > 0.35 + 0.65 * np.clip(side + 0.5, 0, 1):
            continue
        if not P.contains(Point(x, y)):
            continue
        k += 1
        if kind == "dots":
            r = rng.uniform(1.4, 3.0)
            out.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r)}"/>')
        else:  # ticks
            ang = rng.uniform(-0.6, 0.6) + (0.9 if kind == "ticks_v" else 0.3)
            ln = rng.uniform(7, 15)
            dx, dy = np.cos(ang) * ln, np.sin(ang) * ln
            out.append(ink([(x, y), (x + dx * 0.5, y + dy * 0.5 + 1), (x + dx, y + dy)],
                           w=2.6, seed=int(seed * 31 + k), taper=(0.3, 0.5),
                           wobble=0.3, color=color))
    if kind == "dots":
        return f'<g fill="{color}">' + "".join(out) + "</g>"
    return "".join(out)


def ellipse_pts(cx, cy, rx, ry, n=14, rot=0.0, lump=0.0, seed=0):
    rng = np.random.default_rng(seed)
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    r = 1 + lump * rng.uniform(-1, 1, n)
    x = np.cos(a) * rx * r
    y = np.sin(a) * ry * r
    c, s = np.cos(rot), np.sin(rot)
    return [(cx + c * xi - s * yi, cy + s * xi + c * yi) for xi, yi in zip(x, y)]


def dot(x, y, r, color=INK):
    return f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r)}" fill="{color}"/>'


def g(content, tx=0, ty=0, rot=0, sx=1, sy=None, extra=""):
    sy = sx if sy is None else sy
    tr = []
    if tx or ty:
        tr.append(f"translate({f1(tx)},{f1(ty)})")
    if rot:
        tr.append(f"rotate({f1(rot)})")
    if sx != 1 or sy != 1:
        tr.append(f"scale({sx:.4f},{sy:.4f})")
    t = f' transform="{" ".join(tr)}"' if tr else ""
    return f"<g{t}{extra}>{content}</g>"
