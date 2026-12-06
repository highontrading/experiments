"""Drawing kit on top of ink.py: fills, clips, textures, patterns, anatomy parts.

Every visible line still comes from ink.ink() (filled, tapered polygons, never SVG stroke).
Every function takes a fixed seed so details stay put from frame to frame.
"""
import numpy as np
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
from ink import ink, ink_outline, catmull, normals, noise1d, pts_d, poly_d, f1, arclen, shape
from palette import INK, FINE, tone, dark, light

_uid = [0]


def uid(p="c"):
    _uid[0] += 1
    return f"{p}{_uid[0]}"


def rng(seed):
    return np.random.default_rng(abs(int(seed)) % (2 ** 32))


# ----------------------------------------------------------------- basic fills
def smooth_pts(pts, closed=True, wob=0.0, seed=0, step=4.0):
    C = catmull(pts, closed=closed, step=step) if len(pts) > 2 else np.asarray(pts, float)
    if wob:
        N = normals(C)
        C = C + N * (noise1d(seed, len(C), max(2, len(C) / 25)) * wob)[:, None]
    return C


def fill(pts, col, smooth=True, wob=0.6, seed=0, op=None, extra=""):
    C = smooth_pts(pts, wob=wob, seed=seed) if smooth else np.asarray(pts, float)
    o = f' fill-opacity="{op}"' if op is not None else ""
    return f'<path d="{pts_d(C)}" fill="{col}"{o}{extra}/>'


def gfill(geom, col, op=None):
    o = f' fill-opacity="{op}"' if op is not None else ""
    d = poly_d(geom)
    return f'<path d="{d}" fill="{col}" fill-rule="evenodd"{o}/>' if d else ""


def outline(pts, w=4.0, seed=0, col=INK, breaks=None, smooth=True, wob=0.6):
    C = smooth_pts(pts, wob=wob, seed=seed) if smooth else np.asarray(pts, float)
    return ink_outline(C, w=w, seed=seed, color=col, breaks=breaks)


def line(pts, w=3.5, seed=0, col=INK, taper=(0.2, 0.3), wobble=0.8, swell=0.35, op=None, smooth=True):
    return ink(pts, w=w, seed=seed, taper=taper, wobble=wobble, swell=swell, color=col, opacity=op, smooth=smooth)


def fine(pts, w=1.8, seed=0, op=0.6, **kw):
    """the finest marks: translucent dark red"""
    return ink(pts, w=w, seed=seed, color=FINE, opacity=op, **kw)


def clip(pts_or_d, content, smooth=True):
    i = uid("k")
    d = pts_or_d if isinstance(pts_or_d, str) else pts_d(smooth_pts(pts_or_d) if smooth else np.asarray(pts_or_d))
    return f'<clipPath id="{i}"><path d="{d}"/></clipPath><g clip-path="url(#{i})">{content}</g>'


def geom_d(geom):
    return poly_d(geom)


def poly(pts, smooth=True):
    C = smooth_pts(pts) if smooth else np.asarray(pts, float)
    P = Polygon(C)
    return P if P.is_valid else P.buffer(0)


def tone_shape(pts, col, seed=0, w=4.0, light_dir=(-0.55, 0.83), shade=0.12, hi=0.06, tex=None, breaks=None,
               outline_on=True, line_col=INK):
    return shape(pts, col, seed=seed, w=w if outline_on else 0, shade=shade, hi=hi, light=np.array(light_dir),
                 tex=tex, breaks=breaks, line_color=line_col)


# ----------------------------------------------------------------- texture marks
def ticks(region, n, seed, col, ang=0.6, ln=(6, 13), w=2.2, jitter=0.5, bias=None, op=None):
    """short tapered ticks scattered inside a shapely region (never long hatching)"""
    r = rng(seed)
    minx, miny, maxx, maxy = region.bounds
    out, k, tries = [], 0, 0
    while k < n and tries < n * 10:
        tries += 1
        x, y = r.uniform(minx, maxx), r.uniform(miny, maxy)
        if bias is not None and r.uniform() > bias(x, y):
            continue
        if not region.contains(Point(x, y)):
            continue
        k += 1
        a = ang + r.uniform(-jitter, jitter)
        L = r.uniform(*ln)
        dx, dy = np.cos(a) * L, np.sin(a) * L
        out.append(ink([(x, y), (x + dx * 0.5, y + dy * 0.5 + 0.6), (x + dx, y + dy)], w=w, seed=seed * 7 + k,
                       taper=(0.3, 0.45), wobble=0.25, color=col, opacity=op))
    return "".join(out)


def dots(region, n, seed, col, r=(1.0, 2.4), bias=None, op=None):
    rr = rng(seed)
    minx, miny, maxx, maxy = region.bounds
    out, k, tries = [], 0, 0
    while k < n and tries < n * 10:
        tries += 1
        x, y = rr.uniform(minx, maxx), rr.uniform(miny, maxy)
        if bias is not None and rr.uniform() > bias(x, y):
            continue
        if not region.contains(Point(x, y)):
            continue
        k += 1
        out.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(rr.uniform(*r))}"/>')
    o = f' fill-opacity="{op}"' if op is not None else ""
    return f'<g fill="{col}"{o}>' + "".join(out) + "</g>"


def dash_row(p0, p1, seed, col, dash=(8, 16), gap=(5, 10), w=2.2, op=None, wob=1.0):
    """a row of short dashes along a line (wood grain, stitching, rain)"""
    r = rng(seed)
    p0, p1 = np.asarray(p0, float), np.asarray(p1, float)
    L = np.linalg.norm(p1 - p0)
    d = (p1 - p0) / (L + 1e-9)
    nrm = np.array([-d[1], d[0]])
    s = r.uniform(0, gap[1])
    out, k = [], 0
    while s < L:
        ln = r.uniform(*dash)
        e = min(L, s + ln)
        o = nrm * r.uniform(-wob, wob)
        a, b = p0 + d * s + o, p0 + d * e + o
        out.append(ink([a, (a + b) / 2 + nrm * r.uniform(-0.6, 0.6), b], w=w, seed=seed * 13 + k, taper=(0.3, 0.4),
                       wobble=0.2, color=col, opacity=op))
        s = e + r.uniform(*gap)
        k += 1
    return "".join(out)


def crack(x, y, L, seed, ang=1.3, w=2.6, col=INK, depth=2, op=None):
    """branching crack: a jagged main run with 1-3 forks"""
    r = rng(seed)
    pts = [(x, y)]
    a = ang
    step = L / 7
    for i in range(7):
        a += r.uniform(-0.55, 0.55)
        x, y = x + np.cos(a) * step, y + np.sin(a) * step
        pts.append((x, y))
    out = [ink(pts, w=w, seed=seed, taper=(0.05, 0.5), wobble=0.3, smooth=False, color=col, opacity=op)]
    if depth > 0:
        for j in range(r.integers(1, 3)):
            i = r.integers(2, 6)
            px, py = pts[i]
            out.append(crack(px, py, L * r.uniform(0.3, 0.5), seed * 3 + j + 1, ang + r.choice([-1, 1]) * r.uniform(0.5, 1.0),
                             w * 0.7, col, depth - 1, op))
    return "".join(out)


def woodgrain(x0, y0, x1, y1, seed, col, rows=None, horizontal=True, knots=1, op=0.75, w=2.0):
    """grain as rows of dashes following gently wavy lines, plus knots with ring ticks"""
    r = rng(seed)
    out = []
    if horizontal:
        span = y1 - y0
        rows = rows or max(3, int(span / 14))
        for i in range(rows):
            yy = y0 + (i + 0.5) * span / rows + r.uniform(-3, 3)
            n = 6
            xs = np.linspace(x0, x1, n)
            ys = yy + np.cumsum(r.uniform(-2.5, 2.5, n))
            for k in range(n - 1):
                out.append(dash_row((xs[k], ys[k]), (xs[k + 1], ys[k + 1]), seed * 31 + i * 7 + k, col,
                                    dash=(10, 30), gap=(6, 22), w=w, op=op, wob=0.6))
    else:
        span = x1 - x0
        rows = rows or max(3, int(span / 14))
        for i in range(rows):
            xx = x0 + (i + 0.5) * span / rows + r.uniform(-3, 3)
            n = 6
            ys = np.linspace(y0, y1, n)
            xs = xx + np.cumsum(r.uniform(-2.5, 2.5, n))
            for k in range(n - 1):
                out.append(dash_row((xs[k], ys[k]), (xs[k + 1], ys[k + 1]), seed * 31 + i * 7 + k, col,
                                    dash=(10, 30), gap=(6, 22), w=w, op=op, wob=0.6))
    for k in range(knots):
        kx, ky = r.uniform(x0 + 20, x1 - 20), r.uniform(y0 + 8, y1 - 8)
        for j, rr in enumerate((4, 8, 13)):
            a = np.linspace(0, 2 * np.pi, 16)
            pts = np.stack([kx + np.cos(a) * rr * (1.8 if horizontal else 1), ky + np.sin(a) * rr * (1 if horizontal else 1.8)], 1)
            out.append(ink(pts[1:14], w=w * 0.9, seed=seed + 50 + j + k * 5, taper=(0.3, 0.3), wobble=0.3,
                           color=col, opacity=op))
    return "".join(out)


# ----------------------------------------------------------------- patterns
def medallion(cx, cy, s, seed, col, col2, op=1.0):
    """a damask medallion: pointed oval, four scroll leaves, a centre flower"""
    out = []
    a = np.linspace(0, 2 * np.pi, 20, endpoint=False)
    rx, ry = 0.42 * s, 0.62 * s
    pts = [(cx + np.sin(t) * rx * (abs(np.sin(t)) ** 0.25), cy - np.cos(t) * ry) for t in a]
    out.append(fill(pts, col, seed=seed, wob=0.3, op=op))
    for sx in (-1, 1):
        for sy in (-1, 1):
            # a C-scroll leaf curling outward
            p = [(cx + sx * 0.28 * s, cy + sy * 0.25 * s), (cx + sx * 0.62 * s, cy + sy * 0.18 * s),
                 (cx + sx * 0.78 * s, cy + sy * 0.48 * s), (cx + sx * 0.62 * s, cy + sy * 0.70 * s),
                 (cx + sx * 0.50 * s, cy + sy * 0.55 * s), (cx + sx * 0.60 * s, cy + sy * 0.46 * s)]
            out.append(ink(p, w=0.11 * s, seed=seed + 3 + sx * 2 + sy, taper=(0.15, 0.6), wobble=0.3, color=col,
                           opacity=op))
    # centre four-petal flower in the second tone
    for k in range(4):
        t = k * np.pi / 2
        px, py = cx + np.cos(t) * 0.13 * s, cy + np.sin(t) * 0.18 * s
        out.append(f'<ellipse cx="{f1(px)}" cy="{f1(py)}" rx="{f1(0.07 * s)}" ry="{f1(0.1 * s)}" fill="{col2}"'
                   f' fill-opacity="{op}" transform="rotate({f1(np.degrees(t))} {f1(px)} {f1(py)})"/>')
    out.append(f'<circle cx="{f1(cx)}" cy="{f1(cy)}" r="{f1(0.05 * s)}" fill="{col}" fill-opacity="{op}"/>')
    # small diamonds above and below
    for sy in (-1, 1):
        y = cy + sy * 0.86 * s
        out.append(fill([(cx, y - 0.08 * s), (cx + 0.06 * s, y), (cx, y + 0.08 * s), (cx - 0.06 * s, y)], col,
                        smooth=False, op=op))
    return "".join(out)


def damask(x0, y0, x1, y1, step, seed, col, col2, op=1.0):
    out = []
    j = 0
    for yi, y in enumerate(np.arange(y0 - step, y1 + step, step * 0.9)):
        off = (step / 2) if yi % 2 else 0
        for x in np.arange(x0 - step + off, x1 + step, step):
            out.append(medallion(x, y, step * 0.5, seed + j, col, col2, op))
            j += 1
    return "".join(out)


def florals(region, step, seed, petal, centre, leaf, scale=1.0):
    """small printed flowers on cloth: five petals, a centre, two leaf ticks"""
    r = rng(seed)
    minx, miny, maxx, maxy = region.bounds
    out = []
    k = 0
    for yi, y in enumerate(np.arange(miny, maxy + step, step)):
        for x in np.arange(minx + (step / 2 if yi % 2 else 0), maxx + step, step):
            x2, y2 = x + r.uniform(-3, 3), y + r.uniform(-3, 3)
            if not region.buffer(4).contains(Point(x2, y2)):
                continue
            k += 1
            rot = r.uniform(0, 72)
            s = scale * r.uniform(0.85, 1.1)
            pet = []
            for p in range(5):
                t = np.radians(rot + p * 72)
                px, py = x2 + np.cos(t) * 5.2 * s, y2 + np.sin(t) * 5.2 * s
                pet.append(f'<ellipse cx="{f1(px)}" cy="{f1(py)}" rx="{f1(3.6 * s)}" ry="{f1(2.5 * s)}" '
                           f'transform="rotate({f1(np.degrees(t))} {f1(px)} {f1(py)})"/>')
            out.append(f'<g fill="{petal}">' + "".join(pet) + "</g>")
            out.append(f'<circle cx="{f1(x2)}" cy="{f1(y2)}" r="{f1(2.0 * s)}" fill="{centre}"/>')
            t = np.radians(rot + 36)
            for sgn in (-1, 1):
                a = t + sgn * 0.5
                p0 = (x2 + np.cos(a) * 7 * s, y2 + np.sin(a) * 7 * s)
                p1 = (x2 + np.cos(a) * 13 * s, y2 + np.sin(a) * 13 * s)
                out.append(ink([p0, p1], w=2.6 * s, seed=seed + k * 3 + sgn, taper=(0.1, 0.6), wobble=0.2, color=leaf,
                               smooth=False))
    return "".join(out)


def knit(region, seed, col, col_hi=None, row=11.0, col_w=12.0, ang=0.0, op=0.85):
    """stocking-stitch knit: columns of small V chevrons, slightly irregular"""
    r = rng(seed)
    minx, miny, maxx, maxy = region.bounds
    ca, sa = np.cos(ang), np.sin(ang)
    cx, cy = (minx + maxx) / 2, (miny + maxy) / 2
    R = max(maxx - minx, maxy - miny)
    out = []
    k = 0
    for u in np.arange(-R / 2 - col_w, R / 2 + col_w, col_w):
        for v in np.arange(-R / 2 - row, R / 2 + row, row):
            x = cx + u * ca - v * sa + r.uniform(-0.8, 0.8)
            y = cy + u * sa + v * ca + r.uniform(-0.8, 0.8)
            if not region.contains(Point(x, y)):
                continue
            k += 1
            hw, hh = col_w * 0.42, row * 0.55
            a = (x - hw * ca + hh * sa * -1, y - hw * sa + hh * ca * -1)
            m = (x, y)
            b = (x + hw * ca + hh * sa * -1, y + hw * sa + hh * ca * -1)
            # rotate the V into the knit direction
            def rot(p):
                dx, dy = p[0] - x, p[1] - y
                return (x + dx, y + dy)
            out.append(ink([rot(a), m, rot(b)], w=2.0, seed=seed * 5 + k, taper=(0.35, 0.35), wobble=0.15,
                           smooth=False, color=col, opacity=op))
    return "".join(out)


# ----------------------------------------------------------------- anatomy
def capsule_chain(joints, radii, bump=1.08):
    """union of convex hulls between consecutive joint circles; joints padded a touch"""
    parts = []
    for (a, ra), (b, rb) in zip(zip(joints[:-1], radii[:-1]), zip(joints[1:], radii[1:])):
        ca = Point(a).buffer(ra, 24)
        cb = Point(b).buffer(rb, 24)
        parts.append(ca.union(cb).convex_hull)
    for j, rj in zip(joints[1:-1], radii[1:-1]):
        parts.append(Point(j).buffer(rj * bump, 24))
    return unary_union(parts)


def fk_chain(base, angles, lengths):
    """forward kinematics: absolute angle accumulates down the chain"""
    pts = [np.asarray(base, float)]
    a = 0.0
    for da, L in zip(angles, lengths):
        a += da
        pts.append(pts[-1] + L * np.array([np.cos(a), np.sin(a)]))
    return pts


def ik2(root, target, l1, l2, bend=1):
    """two-bone IK: returns elbow/knee position for a limb from root to target"""
    root, target = np.asarray(root, float), np.asarray(target, float)
    d = target - root
    L = np.clip(np.linalg.norm(d), 1e-3, l1 + l2 - 1e-3)
    a = np.arctan2(d[1], d[0])
    c = np.clip((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1)
    a1 = a + bend * np.arccos(c)
    return root + l1 * np.array([np.cos(a1), np.sin(a1)])


def finger(base, angles, lengths, radii, col, seed, nail=True, nail_side=1, crease=True, w=3.2, lit=True,
           sh_col=None, outline_on=True):
    """one finger: padded joints, knuckle bump, crease ticks, short dark nail. returns (svg, polygon, joints)"""
    J = fk_chain(base, angles, lengths)
    P = capsule_chain(J, radii)
    base_c, dk, lt = tone(col)
    out = [gfill(P, base_c)]
    # shade the underside as a hard-edged band (offset difference)
    from shapely import affinity
    d = np.mean(radii) * 0.55
    a_mid = sum(angles[:2])
    nrm = np.array([-np.sin(a_mid), np.cos(a_mid)]) * nail_side
    moved = affinity.translate(P, -nrm[0] * d, -nrm[1] * d)
    out.append(gfill(P.difference(moved), sh_col or dk))
    if lit:
        moved2 = affinity.translate(P, nrm[0] * d * 0.6, nrm[1] * d * 0.6)
        out.append(gfill(P.difference(moved2).intersection(P.buffer(-0.5)), lt))
    if crease:
        for i, (j, rj) in enumerate(zip(J[1:-1], radii[1:-1])):
            ang = sum(angles[:i + 2]) if i + 2 <= len(angles) else sum(angles)
            t = np.array([np.cos(ang), np.sin(ang)])
            n = np.array([-t[1], t[0]]) * nail_side
            c = np.asarray(j) - n * rj * 0.15
            for k in (-1, 1):
                p0 = c + t * k * 1.6 + n * rj * 0.55
                p1 = c + t * k * 1.6 - n * rj * 0.05
                out.append(fine([p0, p1], w=1.5, seed=seed + i * 5 + k, taper=(0.3, 0.3), wobble=0.1, smooth=False))
    if nail:
        a = sum(angles)
        t = np.array([np.cos(a), np.sin(a)])
        n = np.array([-t[1], t[0]]) * nail_side
        tip = np.asarray(J[-1])
        r = radii[-1]
        c = tip - t * r * 0.35 + n * r * 0.45
        nl, nw = r * 1.05, r * 0.62
        pts = [c - t * nl * 0.5 - n * nw * 0.2, c + t * nl * 0.45 - n * nw * 0.25, c + t * nl * 0.55,
               c + t * nl * 0.45 + n * nw * 0.35, c - t * nl * 0.5 + n * nw * 0.35]
        from palette import NAIL
        out.append(fill(pts, NAIL, wob=0.2, seed=seed + 40))
        out.append(fine([pts[0], pts[4]], w=1.3, seed=seed + 41, smooth=False, taper=(0.2, 0.2)))
    if outline_on:
        out.append(ink_outline(np.asarray(P.exterior.coords)[:-1], w=w, seed=seed, breaks=1))
    return "".join(out), P, J


def teeth_row(x0, x1, y, n, h, seed, curve=4.0, up=True, col=None):
    """a row of individual teeth along a gentle curve; each tooth a rounded block with a tiny ink gap"""
    from palette import TEETH
    col = col or TEETH
    r = rng(seed)
    xs = np.linspace(x0, x1, n + 1)
    out = []
    for i in range(n):
        a, b = xs[i], xs[i + 1]
        m = (a + b) / 2
        t = (m - x0) / (x1 - x0) * 2 - 1
        yy = y + curve * t * t
        hh = h * (1 - 0.35 * abs(t)) * r.uniform(0.9, 1.05)
        sg = 1 if up else -1
        pts = [(a + 0.7, yy), (b - 0.7, yy), (b - 1.0, yy + sg * hh * 0.85), (m, yy + sg * hh),
               (a + 1.0, yy + sg * hh * 0.85)]
        out.append(fill(pts, col, wob=0.15, seed=seed + i))
        out.append(fill([(a + 1.4, yy + sg * hh * 0.55), (b - 1.4, yy + sg * hh * 0.55), (b - 1.6, yy + sg * hh * 0.9),
                         (a + 1.6, yy + sg * hh * 0.9)], dark(col) if False else "#CFC0A2", wob=0.1, seed=seed + 60 + i))
        if i:
            out.append(fine([(a, yy), (a, yy + sg * hh * 0.8)], w=1.3, seed=seed + 20 + i, op=0.75, smooth=False,
                            taper=(0.1, 0.5)))
    return "".join(out)
