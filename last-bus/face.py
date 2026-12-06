"""Parametric 3/4 heads for THE LAST BUS.

Every head is drawn in LOCAL coordinates: face centre at (0, 0), facing LEFT (the nose points to -x), face about 420
units tall. A Rig maps local -> screen (position, scale, facing). Light is a SCREEN-space unit vector pointing TOWARD
the key light, and every cel shadow shape is computed from it with shapely, so the same drawing can be lit from any
side and every terminator, nose shadow and rim agrees with the key light.

    head(spec, expr, rig, L)  -> svg string (neck, back hair, face, features, front hair, hat)
"""
import numpy as np
from shapely.geometry import Polygon, Point, LineString, box
from shapely import affinity
from shapely.ops import unary_union
from kit import fill, gfill, outline, line, fine, clip, ticks, dots, smooth_pts, rng, teeth_row
from ink import ink, ink_outline, pts_d, f1, poly_d
from palette import INK, ACCENT, MOUTH, TEETH, TONGUE, tone, dark, light, LIP


class Rig:
    """local -> screen. facing=-1: faces screen-left (as drawn); facing=+1: mirrored to face right."""

    def __init__(self, x, y, s=1.0, facing=-1, rot=0.0):
        self.x, self.y, self.s, self.f, self.rot = x, y, s, (1 if facing < 0 else -1), np.radians(rot)

    def P(self, pts):
        a = np.asarray(pts, float).reshape(-1, 2)
        x = a[:, 0] * self.f
        y = a[:, 1]
        c, s_ = np.cos(self.rot), np.sin(self.rot)
        xr, yr = x * c - y * s_, x * s_ + y * c
        return np.stack([self.x + xr * self.s, self.y + yr * self.s], 1)

    def p(self, pt):
        return tuple(self.P([pt])[0])

    def w(self, v):
        return v * self.s


def _poly(pts):
    C = smooth_pts(list(map(tuple, pts)))
    P = Polygon(C)
    return P if P.is_valid else P.buffer(0)


def _halfplane(c, n, off, R=2000.0, wav=None, seed=0):
    """region on the far side of a line perpendicular to n (n points toward the light), at distance off from c.
    wav: amplitude of a gentle wave along the terminator (the cheekbone bulge)"""
    n = np.asarray(n, float) / (np.linalg.norm(n) + 1e-9)
    t = np.array([-n[1], n[0]])
    base = np.asarray(c, float) - n * off
    ts = np.linspace(-R, R, 41)
    r = rng(seed)
    pts = []
    for k, u in enumerate(ts):
        bump = 0.0
        if wav:
            bump = wav * np.exp(-(u / (R * 0.06)) ** 2) + r.uniform(-1, 1) * wav * 0.08
        pts.append(base + t * u + n * bump)
    pts += [base + t * R - n * R, base - t * R - n * R]
    P = Polygon(pts)
    return P if P.is_valid else P.buffer(0)


# ============================================================ base geometry (local units)
FACE0 = np.array([(-108, -174), (-146, -138), (-164, -94), (-168, -62), (-156, -28), (-158, 6), (-150, 46), (-146, 80),
                  (-156, 106), (-160, 136), (-166, 160), (-156, 188), (-120, 204), (-50, 196), (30, 166), (90, 124),
                  (138, 66), (158, 0), (164, -80), (140, -150), (80, -200), (0, -216)], float)
NECK0 = np.array([(-66, 182), (14, 158), (30, 206), (40, 262), (-32, 280), (-66, 240)], float)
EYE_N0 = (-48, -16)
EYE_F0 = (-136, -14)
MOUTH_C0 = (-118, 118)


def deform(pts, p):
    """per-character shape: back width, jaw, chin, forehead"""
    a = np.array(pts, float).copy()
    x, y = a[:, 0], a[:, 1]
    fw, jaw, chin, fh, cl = p.get("fw", 1.0), p.get("jaw", 1.0), p.get("chin", 0.0), p.get("fh", 1.0), p.get("clen", 1.0)
    # back of the head wider/narrower
    x = np.where(x > 0, x * fw, x)
    # lower face: jaw width (pull the back-lower points out) and chin length
    low = np.clip((y - 40) / 160, 0, 1)
    x = np.where(x > -100, x + (jaw - 1) * 80 * low, x)
    y = np.where(y > 60, 60 + (y - 60) * cl, y)
    x = np.where(y > 150, x - chin * np.clip((y - 150) / 50, 0, 1), x)
    # forehead height
    y = np.where(y < -40, -40 + (y + 40) * fh, y)
    a[:, 0], a[:, 1] = x, y
    return a


# ============================================================ features
def eye_pts(cx, cy, s, op, far=False, tired=0.0):
    rx, ry = 30 * s, 23 * s * op
    pts = [(cx - rx, cy + 2), (cx - rx * 0.6, cy - ry * 0.9), (cx + rx * 0.1, cy - ry * 1.08 + tired * 6 * s),
           (cx + rx * 0.8, cy - ry * 0.75 + tired * 5 * s), (cx + rx, cy + 1), (cx + rx * 0.7, cy + ry * 0.7),
           (cx, cy + ry * 0.92), (cx - rx * 0.7, cy + ry * 0.66)]
    if far:
        pts = [(cx + (x - cx) * 0.70, y) for x, y in pts]
    return pts


def eye(rig, L, cx, cy, s, seed, ex, far=False, sclera="#E6DAC0", iris="#4A3424"):
    """open: 0.15 (squint) .. 1.4 (terror disc). pupil: 0.3 (pinprick) .. 1. gaze: (-1..1, -1..1) in screen terms."""
    op = ex.get("open", 1.0)
    out = []
    if op < 0.12:   # shut: a curved lash line with a crease
        a = rig.P([(cx - 30 * s, cy), (cx, cy + 7 * s), (cx + 30 * s, cy + 1)])
        if far:
            a = rig.P([(cx - 21 * s, cy), (cx, cy + 7 * s), (cx + 21 * s, cy + 1)])
        out.append(ink(a, w=rig.w(6.5 * s), seed=seed + 1, taper=(0.15, 0.3), wobble=0.3))
        out.append(fine(rig.P([(cx - 24 * s, cy + 16 * s), (cx, cy + 22 * s), (cx + 22 * s, cy + 15 * s)]), w=rig.w(1.8),
                        seed=seed + 6))
        return "".join(out)
    tired = ex.get("tired", 0.0)
    pts_l = eye_pts(cx, cy, s, op, far, tired)
    pts = rig.P(pts_l)
    out.append(fill(pts, sclera, seed=seed, wob=0.2))
    # lid shadow across the top of the white
    lid = rig.P([(cx - 60 * s, cy - 60 * s), (cx + 60 * s, cy - 60 * s), (cx + 60 * s, cy - 23 * s * op * (0.35 - tired)),
                 (cx - 60 * s, cy - 23 * s * op * (0.55 - tired))])
    out.append(clip(pts, fill(lid, dark(sclera), smooth=False), smooth=True))
    # iris + pupil, gaze is in screen space
    gx, gy = ex.get("gaze", (0.0, 0.0))
    ir = 9.5 * s * ex.get("iris", 1.0)
    C = np.mean(pts, 0)
    rxs = np.ptp(pts[:, 0]) / 2
    rys = np.ptp(pts[:, 1]) / 2
    ix = C[0] + gx * (rxs - ir * 0.7)
    iy = C[1] + gy * max(0, rys - ir * 0.6) + 1
    pr = ir * (0.25 + 0.4 * ex.get("pupil", 0.7))
    sc = rig.s
    out.append(clip(pts, f'<circle cx="{f1(ix)}" cy="{f1(iy)}" r="{f1(ir * sc)}" fill="{iris}"/>'
                         f'<circle cx="{f1(ix)}" cy="{f1(iy)}" r="{f1(ir * sc * 0.62)}" fill="{dark(iris) if iris in () else "#2E2016"}"/>'
                         f'<circle cx="{f1(ix)}" cy="{f1(iy)}" r="{f1(pr * sc)}" fill="{INK}"/>', smooth=True))
    # catchlight faces the key light
    out.append(f'<circle cx="{f1(ix + L[0] * ir * sc * 0.45)}" cy="{f1(iy + L[1] * ir * sc * 0.45)}" '
               f'r="{f1(2.0 * s * sc)}" fill="#FFF6E0"/>')
    if ex.get("veins", 0) and not far:
        for k in range(3):
            a = (cx - 26 * s + k * 3, cy + k * 4 - 3)
            out.append(fine(rig.P([a, (a[0] + 8 * s, a[1] + 1), (a[0] + 13 * s, a[1] + 3)]), w=rig.w(1.1), seed=seed + 50 + k,
                            op=0.45))
    # heavy upper lash line with barbs at the outer end (outer end = +x in local)
    up = pts[:5]
    out.append(ink(up, w=rig.w(7.0 * s), seed=seed + 1, taper=(0.12, 0.22), wobble=0.4, swell=0.25))
    for k in range(4 if not far else 2):
        t = 0.62 + k * 0.1
        q = up[3] * (1 - (t - 0.6) * 2.5) + up[4] * ((t - 0.6) * 2.5)
        tip = rig.P([(0, 0), (8 * s, -9 * s - k), (14 * s + k * 2, -11 * s)])
        tip = tip - tip[0] + q
        out.append(ink(tip, w=rig.w(2.4), seed=seed + 10 + k, taper=(0.1, 0.7), wobble=0.1, smooth=False))
    # hooded crease, lower lid, stacked bags
    out.append(line(rig.P([(cx - 24 * s, cy - 28 * s * max(op, 0.6) - 2), (cx, cy - 37 * s * max(op, 0.6)),
                           (cx + 27 * s, cy - 26 * s * max(op, 0.6))]), w=rig.w(3.0 * s), seed=seed + 3,
                    taper=(0.3, 0.3)))
    out.append(line(pts[[5, 6, 7]], w=rig.w(2.0 * s), seed=seed + 5, taper=(0.3, 0.3)))
    bags = ex.get("bags", 1)
    for b in range(bags):
        yy = cy + (30 + b * 10) * s
        out.append(fine(rig.P([(cx - 18 * s, yy), (cx, yy + 5 * s), (cx + 20 * s, yy - 2 * s)]), w=rig.w(1.7),
                        seed=seed + 6 + b, op=0.5 - b * 0.12))
    return "".join(out)


def brow_pts(cx, cy, s, raise_, knit, far=False, thick=1.0):
    """brow over an eye at (cx, cy): inner end at -x (toward the nose). raise_ lifts, knit pulls the inner end up"""
    w = 0.72 if far else 1.0
    th = 9 * s * thick
    y0 = cy - 44 * s - raise_ * 12 * s
    inner = (cx - 32 * s * w, y0 + 6 * s - knit * 14 * s)
    mid = (cx, y0 - 8 * s - raise_ * 4 * s)
    outer = (cx + 34 * s * w, y0 + 6 * s + knit * 2 * s)
    top = [inner, mid, outer]
    bot = [(outer[0] - 2 * s, outer[1] + th * 0.55), (mid[0], mid[1] + th), (inner[0] + 2 * s, inner[1] + th * 0.9)]
    return top + bot


def mouth_shape(kind, amt, s=1.0, w=1.0):
    """returns (lip_outer_points, opening_points or None) in local units centred on the mouth"""
    W = 38 * s * w
    if kind in ("closed", "grim", "smile", "frown", "sad"):
        curve = {"closed": 0, "grim": -1, "smile": 7, "frown": -7, "sad": -4}[kind]
        return [(-W, -curve * 0.6), (-W * 0.5, -3 * s), (0, -2 * s), (W * 0.5, -3 * s), (W, curve)], None
    # open shapes: a (wide), o (round), e (flat), scream (tall)
    h = {"a": 22, "o": 26, "e": 12, "scream": 40, "open": 26}.get(kind, 20) * s * amt
    ww = {"a": 1.0, "o": 0.62, "e": 1.05, "scream": 0.85, "open": 0.9}.get(kind, 1.0) * W
    o = [(-ww, 0), (-ww * 0.6, -h * 0.42), (0, -h * 0.5), (ww * 0.6, -h * 0.4), (ww, 2 * s), (ww * 0.6, h * 0.55),
         (0, h * 0.62), (-ww * 0.6, h * 0.5)]
    return None, o


# ============================================================ the head
DEFAULT_EX = dict(open=1.0, pupil=0.7, gaze=(-0.25, 0.0), brow=0.0, knit=0.0, mouth="closed", amt=1.0, tired=0.0, bags=1)

EXPRESSIONS = {
    "neutral": dict(),
    "tired": dict(open=0.72, tired=0.35, brow=-0.2, bags=2, mouth="closed"),
    "polite": dict(open=0.9, mouth="smile", brow=0.15),
    "uneasy": dict(open=1.05, pupil=0.55, brow=0.35, knit=0.5, mouth="grim", gaze=(0.35, 0.0)),
    "fear": dict(open=1.35, pupil=0.3, brow=0.9, knit=0.8, mouth="open", amt=0.9, gaze=(0.6, 0.0), veins=1),
    "terror": dict(open=1.45, pupil=0.25, brow=1.0, knit=1.0, mouth="scream", amt=1.0, gaze=(0.0, 0.0), veins=1),
    "resolve": dict(open=0.85, pupil=0.65, brow=-0.45, knit=0.6, mouth="grim"),
    "grief": dict(open=0.6, pupil=0.6, brow=0.55, knit=1.0, mouth="sad", gaze=(0.0, 0.5), tired=0.3, bags=2),
    "stern": dict(open=0.8, brow=-0.5, knit=0.4, mouth="frown"),
    "warning": dict(open=1.0, pupil=0.55, brow=-0.3, knit=0.8, mouth="e", amt=0.6),
    "haunted": dict(open=1.15, pupil=0.35, brow=0.5, knit=0.9, mouth="grim", gaze=(0.0, 0.2), bags=2),
    "blank": dict(open=0.95, pupil=0.95, brow=0.0, knit=0.0, mouth="closed", gaze=(0.0, 0.0)),
    "sleep": dict(open=0.0, brow=0.0, mouth="closed"),
    "smile": dict(open=0.75, brow=0.25, mouth="smile", tired=0.1),
    "talk": dict(open=1.0, mouth="a", amt=0.7),
    "shock": dict(open=1.3, pupil=0.4, brow=0.95, knit=0.3, mouth="o", amt=1.0, veins=1),
}


def expr(name, **kw):
    e = dict(DEFAULT_EX)
    e.update(EXPRESSIONS.get(name, {}))
    e.update(kw)
    return e


def head(spec, ex, rig, L, extra_front=""):
    """spec: a character spec dict (see cast.py). ex: expression dict. L: toward-light unit vector (screen)."""
    L = np.asarray(L, float) / (np.linalg.norm(L) + 1e-9)
    p = spec["face"]
    sd = spec["seed"]
    SK, SKD, SKL = tone(spec["skin"])
    face_l = deform(FACE0, p)
    face_s = rig.P(face_l)
    F = _poly(face_s)
    s = rig.s
    out = []
    # ---------- neck (behind the face) ----------
    nw = p.get("neckw", 1.0)
    neck_l = NECK0.copy()
    neck_l[:, 0] = (neck_l[:, 0] + 12) * nw - 12
    neck_s = rig.P(neck_l)
    N_ = _poly(neck_s)
    out.append(spec.get("hair_back", lambda *a: "")(spec, rig, L))
    out.append(fill(neck_s, SK, seed=sd + 1))
    # the jaw shadows the neck when the light is above; under-light leaves a sliver
    away = -L * rig.w(60 if L[1] < 0.2 else 18)
    js = N_.intersection(affinity.translate(F, away[0], away[1]))
    out.append(gfill(js, SKD))
    ns = N_.intersection(_halfplane(np.array(N_.centroid.coords[0]), L, -rig.w(4)))
    out.append(gfill(ns, SKD))
    out.append(fine(rig.P([(-20, 196), (-6, 250)]), w=rig.w(1.8), seed=sd + 2, op=0.5))          # tendon
    out.append(fine(rig.P([(-52, 238), (-34, 246), (-14, 242)]), w=rig.w(1.6), seed=sd + 3, op=0.45))   # throat crease
    if p.get("adam"):
        out.append(fine(rig.P([(-60, 222), (-54, 230), (-58, 238)]), w=rig.w(2.0), seed=sd + 4, op=0.6))
    out.append(outline(neck_s, w=rig.w(3.4), seed=sd + 5, breaks=2))
    # ---------- ear ----------
    ear_l = np.array([(140, -10), (164, -30), (182, -10), (184, 30), (172, 66), (148, 72), (138, 46)])
    ear_l[:, 0] = ear_l[:, 0] * p.get("fw", 1.0) - 6
    ear_l = ear_l * np.array([1, p.get("ear", 1.0)]) + np.array([0, p.get("ear_y", 0)])
    ear_s = rig.P(ear_l)
    E_ = _poly(ear_s)
    out.append(fill(ear_s, SK, seed=sd + 6))
    out.append(gfill(E_.intersection(_halfplane(np.array(E_.centroid.coords[0]), L, -rig.w(2))), SKD))
    out.append(outline(ear_s, w=rig.w(3.2), seed=sd + 7))
    out.append(line(rig.P([(ear_l[0, 0] + 12, 0 + p.get("ear_y", 0)), (ear_l[0, 0] + 26, -10 + p.get("ear_y", 0)),
                           (ear_l[0, 0] + 32, 12 + p.get("ear_y", 0)), (ear_l[0, 0] + 22, 46 + p.get("ear_y", 0))]),
                    w=rig.w(2.2), seed=sd + 8))
    if spec.get("earring"):
        e = rig.p((ear_l[5, 0] + 4, ear_l[5, 1] + 4))
        out.append(f'<circle cx="{f1(e[0])}" cy="{f1(e[1])}" r="{f1(rig.w(5))}" fill="#C89A3A"/>')
    # ---------- face fill + cel shading ----------
    out.append(fill(face_s, SK, seed=sd + 10))
    c = np.array(F.centroid.coords[0])
    R = np.sqrt(F.area / np.pi)
    fv = np.array([-1.0, 0.0]) if rig.f > 0 else np.array([1.0, 0.0])      # facing vector (screen)
    front = float(np.dot(fv, L))                                             # +1: lit from the nose side
    off = R * (0.05 + 0.42 * front)
    term = F.intersection(_halfplane(c, L, off, wav=R * 0.10, seed=sd + 11))
    out.append(gfill(term, SKD))
    # nose: shape, cast shadow AWAY from the light (under-light throws it up)
    nose_l = nose_pts(p)
    nose_s = rig.P(nose_l)
    Nz = _poly(nose_s)
    d = -L * rig.w(26)
    nsh = F.intersection(affinity.translate(Nz, d[0], d[1])).difference(Nz)
    out.append(gfill(nsh, SKD))
    # brows cast a band of shadow away from the light
    ex_ = dict(DEFAULT_EX)
    ex_.update(ex)
    br_n = rig.P(brow_pts(*EYE_N0, 1.0, ex_["brow"], ex_["knit"], thick=p.get("brow_th", 1.0)))
    br_f = rig.P(brow_pts(*EYE_F0, 0.82, ex_["brow"], ex_["knit"], far=True, thick=p.get("brow_th", 1.0)))
    for k, b in enumerate((br_n, br_f)):
        B = _poly(b)
        d = -L * rig.w(14)
        out.append(gfill(F.intersection(affinity.translate(B, d[0], d[1])).difference(B), SKD))
    # lit crescent on the light side (undersides glow when the light is low)
    dd = L * rig.w(10)
    lit = F.difference(affinity.translate(F, -dd[0], -dd[1]))
    lit = lit.intersection(F.buffer(-rig.w(2)))
    out.append(gfill(lit, SKL, op=0.85))
    # blush: soft radial + dry-brush ticks
    bc = rig.p((-60, 60))
    gid = f"bl{sd}{abs(hash(str(bc))) % 10000}"
    out.append(f'<defs><radialGradient id="{gid}" cx="0.5" cy="0.5" r="0.5">'
               f'<stop offset="0" stop-color="#B4463C" stop-opacity="{0.22 * p.get("blush", 1.0)}"/>'
               f'<stop offset="1" stop-color="#B4463C" stop-opacity="0"/></radialGradient></defs>'
               f'<ellipse cx="{f1(bc[0])}" cy="{f1(bc[1])}" rx="{f1(rig.w(60))}" ry="{f1(rig.w(36))}" fill="url(#{gid})"/>')
    out.append(ticks(Polygon(rig.P([(-96, 44), (-30, 38), (-14, 70), (-44, 86), (-90, 80)])).buffer(0), 10, sd + 12,
                     ACCENT, ang=0.4, ln=(rig.w(5), rig.w(9)), w=rig.w(1.5), op=0.28 * p.get("blush", 1.0)))
    # pores, freckles, stubble, age
    out.append(dots(F.buffer(-rig.w(10)), int(140 * min(1, s * 1.4)), sd + 13, SKD, r=(rig.w(0.7), rig.w(1.3)), op=0.45))
    if p.get("stubble"):
        stub = Polygon(rig.P([(-150, 60), (-40, 60), (60, 110), (120, 80), (90, 140), (0, 190), (-120, 206), (-166, 160)])).buffer(0)
        out.append(dots(stub.intersection(F), int(260 * p["stubble"]), sd + 14, spec.get("stubble_col", "#3A2A22"),
                        r=(rig.w(0.8), rig.w(1.5)), op=0.55))
    if p.get("age"):
        a = p["age"]
        for k, (q0, q1, q2) in enumerate([((-150, -150), (-90, -166), (-20, -160)), ((-146, -128), (-86, -142), (-10, -138)),
                                          ((-140, -106), (-90, -118), (-40, -114)), ((6, 40), (24, 70), (26, 104)),
                                          ((-96, 64), (-108, 92), (-120, 108)), ((60, 20), (66, 34), (60, 50)),
                                          ((30, -24), (48, -20), (62, -30)), ((28, -4), (50, 2), (64, -6))]):
            if k < 3 + int(a * 5):
                out.append(fine(rig.P([q0, q1, q2]), w=rig.w(2.0), seed=sd + 20 + k, op=0.55 * a + 0.15))
    if p.get("mole"):
        m = rig.p(p["mole"])
        out.append(f'<circle cx="{f1(m[0])}" cy="{f1(m[1])}" r="{f1(rig.w(3.6))}" fill="#3A271B"/>')
    if p.get("freckles"):
        fr = Polygon(rig.P([(-130, 20), (-80, 14), (-10, 30), (6, 60), (-40, 64), (-110, 60)])).buffer(0)
        out.append(dots(fr, 30, sd + 15, "#7A4A30", r=(rig.w(1.2), rig.w(2.2)), op=0.7))
    # contour + structure lines
    out.append(outline(face_s, w=rig.w(4.2), seed=sd + 16, breaks=3))
    out.append(line(rig.P([(30, 160), (54, 180), (86, 182)]), w=rig.w(2.4), seed=sd + 17, op=0.7))           # jaw plane
    out.append(fine(rig.P([(-76, 64), (-78, 90), (-84, 106)]), w=rig.w(2.0), seed=sd + 18, op=0.7))          # nasolabial
    out.append(fine(rig.P([(-160, 160), (-150, 172)]), w=rig.w(1.8), seed=sd + 19))                           # chin dimple
    out.append(fine(rig.P([(34, -10), (46, 20), (42, 46)]), w=rig.w(1.8), seed=sd + 21, op=0.45))            # cheekbone
    # ---------- eyes, brows, nose, mouth ----------
    out.append(eye(rig, L, *EYE_F0, 0.82 * p.get("eye_s", 1.0), sd + 30, ex_, far=True))
    out.append(eye(rig, L, *EYE_N0, 1.0 * p.get("eye_s", 1.0), sd + 40, ex_))
    bcol = spec.get("brow_col", spec.get("hair_col", "#2A1D16"))
    for k, b in enumerate((br_n, br_f)):
        out.append(fill(b, bcol, seed=sd + 50 + k, wob=0.3))
        C = smooth_pts(list(map(tuple, b)))
        C = C[: len(C) // 2]
        for i in range(2, len(C) - 2, 4):
            q = C[i]
            tip = q + rig.P([(0, 0), (5, -6)])[1] - rig.P([(0, 0)])[0]
            out.append(ink([q, tip], w=rig.w(1.8), seed=sd + 60 + k * 30 + i, taper=(0.1, 0.8), smooth=False, color=bcol))
    if spec.get("scar"):
        out.append(line(rig.P([(-70, -80), (-56, -58), (-46, -36)]), w=rig.w(3.0), seed=sd + 70, col="#7A3A2A", op=0.9))
        out.append(fine(rig.P([(-66, -76), (-54, -56), (-48, -40)]), w=rig.w(1.4), seed=sd + 71, op=0.8))
    if ex_["knit"] > 0.3:
        out.append(fine(rig.P([(-108, -86), (-98, -100), (-84, -106)]), w=rig.w(2.0), seed=sd + 72, op=0.6))
        out.append(fine(rig.P([(-112, -72), (-100, -80), (-90, -84)]), w=rig.w(1.7), seed=sd + 73, op=0.5))
    out.append(nose(rig, L, nose_l, spec))
    out.append(mouth(rig, L, spec, ex_))
    out.append(spec.get("facial_hair", lambda *a: "")(spec, rig, L, ex_))
    out.append(spec.get("glasses", lambda *a: "")(spec, rig, L))
    out.append(spec.get("hair_front", lambda *a: "")(spec, rig, L))
    out.append(extra_front)
    return "".join(out)


def nose_pts(p):
    n = p.get("nose", {})
    ln, drop, bulb, hook = n.get("len", 1.0), n.get("drop", 0.0), n.get("bulb", 1.0), n.get("hook", 0.0)
    tip = np.array([-186 - 40 * (ln - 1), 60 + drop])
    base = [(-98, -16), (-114, 8 - hook * 10), (-140, 30 - hook * 8), tuple(tip + (4, -14)), tuple(tip),
            tuple(tip + (14 * bulb, 10 * bulb)), tuple(tip + (36, 6 * bulb)), (-132, 72 + drop * 0.6), (-108, 68 + drop * 0.5),
            (-92, 54), (-92, 20)]
    return np.array(base, float)


def nose(rig, L, nl, spec):
    SK, SKD, SKL = tone(spec["skin"])
    ns = rig.P(nl)
    N_ = _poly(ns)
    out = [fill(ns, SK, seed=spec["seed"] + 80)]
    c = np.array(N_.centroid.coords[0])
    out.append(gfill(N_.intersection(_halfplane(c, L, -rig.w(2))), SKD))
    d = L * rig.w(6)
    out.append(gfill(N_.difference(affinity.translate(N_, -d[0], -d[1])).intersection(N_.buffer(-rig.w(1))), SKL, op=0.9))
    tip = nl[4]
    out.append(fill(rig.P([tip + (20, 6), tip + (36, 2), tip + (42, 8), tip + (28, 12)]), "#4A2418", seed=spec["seed"] + 81))
    out.append(line(rig.P([nl[6] + (-10, -4), nl[6] + (8, -12), nl[7] + (12, -8), nl[7] + (6, 6)]), w=rig.w(2.8),
                    seed=spec["seed"] + 82))
    out.append(line(rig.P(nl[:5]), w=rig.w(3.6), seed=spec["seed"] + 83, taper=(0.4, 0.15)))
    out.append(line(rig.P([nl[3], nl[4], nl[5], nl[6]]), w=rig.w(3.4), seed=spec["seed"] + 84, taper=(0.15, 0.4)))
    g = rig.p(tip + (4, -6))
    out.append(f'<circle cx="{f1(g[0])}" cy="{f1(g[1])}" r="{f1(rig.w(2.4))}" fill="#FFE9C8" fill-opacity="0.8"/>')
    return "".join(out)


def mouth(rig, L, spec, ex):
    kind, amt = ex.get("mouth", "closed"), ex.get("amt", 1.0)
    mc = np.array(MOUTH_C0) + np.array(spec["face"].get("mouth_off", (0, 0)))
    lipc = spec.get("lip", LIP)
    lines_, opening = mouth_shape(kind, amt, 1.0, spec["face"].get("mouth_w", 1.0))
    out = []
    sd = spec["seed"] + 90
    if opening is None:
        pts = [tuple(mc + q) for q in lines_]
        # lips: upper lip in shadow, a fuller lit lower lip
        lo = [(pts[0][0] + 6, pts[0][1] + 3), (mc[0], mc[1] + 13), (pts[-1][0] - 6, pts[-1][1] + 3), (mc[0], mc[1] + 4)]
        out.append(fill(rig.P(lo), lipc, seed=sd, wob=0.3, op=0.75))
        up = [(pts[0][0] + 4, pts[0][1] - 1), (mc[0] - 10, mc[1] - 9), (mc[0], mc[1] - 6), (mc[0] + 12, mc[1] - 9),
              (pts[-1][0] - 4, pts[-1][1] - 1), (mc[0], mc[1] - 1)]
        out.append(fill(rig.P(up), dark(lipc), seed=sd + 1, wob=0.3, op=0.6))
        out.append(line(rig.P(pts), w=rig.w(3.4), seed=sd + 2, taper=(0.3, 0.3)))
        out.append(fine(rig.P([(pts[-1][0] - 2, pts[-1][1] - 4), (pts[-1][0] + 6, pts[-1][1] + 4)]), w=rig.w(1.8), seed=sd + 3))
        out.append(fine(rig.P([(pts[0][0] + 2, pts[0][1] - 4), (pts[0][0] - 6, pts[0][1] + 4)]), w=rig.w(1.6), seed=sd + 4))
        out.append(fine(rig.P([(mc[0] - 10, mc[1] + 24), (mc[0] + 6, mc[1] + 26)]), w=rig.w(1.8), seed=sd + 5, op=0.5))
        return "".join(out)
    M = rig.P([tuple(mc + q) for q in opening])
    out.append(fill(M, MOUTH, seed=sd))
    ys = M[:, 1]
    xs = M[:, 0]
    top, bot = ys.min(), ys.max()
    h = bot - top
    inner = ""
    if kind in ("a", "scream", "open", "e", "o"):
        inner += teeth_row(xs.min() + 2, xs.max() - 2, top + 1, 7, min(h * 0.28, rig.w(13)), sd + 1, curve=rig.w(3), up=False)
        if h > rig.w(14):
            inner += teeth_row(xs.min() + rig.w(10), xs.max() - rig.w(10), bot - 1, 6, min(h * 0.18, rig.w(8)), sd + 2,
                               curve=-rig.w(2), up=True)
            tq = [(xs.min() + rig.w(14), bot - rig.w(2)), (np.mean(xs) - rig.w(4), bot - h * 0.32),
                  (np.mean(xs) + rig.w(12), bot - h * 0.3), (xs.max() - rig.w(10), bot - rig.w(3))]
            inner += fill(tq, TONGUE, seed=sd + 3)
    out.append(clip(M, inner))
    # lips around the opening: shadowed upper, lit fuller lower
    up = [M[0] + (-4, 0), M[1] + (0, -rig.w(7)), M[2] + (0, -rig.w(9)), M[3] + (0, -rig.w(7)), M[4] + (4, 0), M[3], M[2], M[1]]
    out.append(fill(up, dark(lipc), seed=sd + 4, wob=0.2))
    lo = [M[4] + (4, 0), M[5] + (0, rig.w(8)), M[6] + (0, rig.w(10)), M[7] + (0, rig.w(8)), M[0] + (-4, 0), M[7], M[6], M[5]]
    out.append(fill(lo, lipc, seed=sd + 5, wob=0.2))
    out.append(outline(M, w=rig.w(3.0), seed=sd + 6, breaks=2))
    out.append(fine([M[0] + (-2, -2), M[0] + (-rig.w(8), rig.w(4))], w=rig.w(1.8), seed=sd + 7))
    out.append(fine([M[4] + (2, -2), M[4] + (rig.w(8), rig.w(5))], w=rig.w(1.8), seed=sd + 8))
    return "".join(out)
