"""Bodies, arms and hands for THE LAST BUS cast.

Torso shapes are drawn in the same LOCAL units as face.py (face height ~420, facing left) through a Rig, so a whole
character mirrors cleanly. Arms are solved with two-bone IK in SCREEN space (check the bend sign: a wrong sign puts the
elbow in the face). Hands are forward-kinematics finger chains of capsules with padded joints, crease ticks and nails.

All shading is computed from L (screen-space unit vector toward the key light).
"""
import numpy as np
from shapely.geometry import Polygon, Point, LineString
from shapely import affinity
from shapely.ops import unary_union
from kit import (fill, gfill, outline, line, fine, clip, ticks, dots, smooth_pts, rng, finger, capsule_chain, ik2,
                 dash_row, knit, florals)
from ink import ink, ink_outline, pts_d, f1, poly_d
from face import Rig, _poly, _halfplane
from palette import INK, NAIL, tone, dark, light, ACCENT, GOLD, LEATHER, TIN, BONE, WARM


def shade_poly(pts_s, col, L, off=0.0, seed=0, wav=0.0, op=None):
    P = _poly(pts_s)
    if P.is_empty:
        return ""
    c = np.array(P.centroid.coords[0])
    S = P.intersection(_halfplane(c, L, off, wav=wav, seed=seed))
    return fill(pts_s, col, seed=seed, op=op) + gfill(S, dark(col))


def folds(rig, specs, col, seed, L):
    """hard-edged fold shapes in the shadow tone, each with an inked leading edge"""
    out = []
    for k, f in enumerate(specs):
        out.append(fill(rig.P(f), dark(col), seed=seed + k, op=0.9))
        out.append(line(rig.P(f[:3]), w=rig.w(2.4), seed=seed + 20 + k, taper=(0.5, 0.2), op=0.85))
    return "".join(out)


# ============================================================ hands
# finger base positions along the knuckle line (fraction across the palm width), lengths, radii
_FING = [(-0.42, (26, 17, 13), (9.6, 9.0, 8.2, 7.0)),
         (-0.14, (29, 19, 14), (9.8, 9.2, 8.4, 7.2)),
         (0.14, (27, 18, 13), (9.4, 8.8, 8.0, 6.9)),
         (0.40, (21, 14, 11), (8.4, 7.8, 7.2, 6.2))]

POSES = {
    # per finger: (spread angle, joint bends...) ; thumb: (base offset along palm, angle, bend)
    "open": dict(f=[(-0.20, 0.05, 0.05), (-0.06, 0.04, 0.04), (0.08, 0.05, 0.05), (0.22, 0.08, 0.06)], th=(0.35, -1.0, 0.15)),
    "relax": dict(f=[(-0.10, 0.35, 0.40), (-0.02, 0.45, 0.45), (0.06, 0.55, 0.5), (0.14, 0.65, 0.55)], th=(0.35, -0.7, 0.3)),
    "grip": dict(f=[(-0.04, 1.45, 1.25), (0.0, 1.5, 1.3), (0.04, 1.55, 1.3), (0.08, 1.6, 1.3)], th=(0.4, -0.25, 0.5)),
    "fist": dict(f=[(-0.04, 1.75, 1.6), (0.0, 1.8, 1.6), (0.04, 1.85, 1.6), (0.08, 1.9, 1.6)], th=(0.45, 0.2, 0.6)),
    "pinch": dict(f=[(-0.05, 0.75, 0.55), (0.0, 1.1, 1.0), (0.05, 1.3, 1.2), (0.1, 1.45, 1.3)], th=(0.45, -0.55, 0.35)),
    "point": dict(f=[(-0.05, 0.05, 0.05), (0.0, 1.5, 1.4), (0.05, 1.6, 1.4), (0.1, 1.7, 1.4)], th=(0.45, 0.0, 0.5)),
    "cup": dict(f=[(-0.10, 0.45, 0.35), (-0.03, 0.5, 0.4), (0.04, 0.55, 0.45), (0.11, 0.6, 0.5)], th=(0.35, -0.6, 0.2)),
    "claw": dict(f=[(-0.25, 0.7, 0.8), (-0.08, 0.75, 0.85), (0.08, 0.8, 0.85), (0.24, 0.85, 0.9)], th=(0.3, -1.1, 0.5)),
}


def hand(wrist, ang, pose, s, skin, L, side=1, view="back", seed=0, prop=None, sleeve_col=None):
    """A hand at `wrist` (screen), pointing along angle `ang` (radians, screen). side=+1/-1 mirrors the thumb side.
    view: "back" (nails, knuckles) or "palm" (creases). prop(svg-func) is drawn between the fingers and the thumb.
    Returns (svg, tips dict)."""
    SK, SKD, SKL = tone(skin)
    d = np.array([np.cos(ang), np.sin(ang)])
    n = np.array([-d[1], d[0]]) * side
    P = lambda u, v: np.asarray(wrist, float) + d * u * s + n * v * s
    pz = POSES[pose] if isinstance(pose, str) else pose
    out = []
    palm = [P(-6, -24), P(52, -32), P(78, -28), P(84, 2), P(78, 30), P(46, 34), P(-4, 26)]
    knuckle = [P(76, -26), P(80, -9), P(80, 8), P(76, 24)]
    order = range(4) if view == "back" else range(3, -1, -1)
    fingers_svg = []
    tips = {}
    for k in order:
        fx, Ls, Rs = _FING[k]
        spread, b1, b2 = pz["f"][k]
        base = P(70, fx * 64)
        a0 = ang + spread * side
        bends = [b1 * side * (1 if view == "back" else 1), b2 * side, b2 * 0.8 * side]
        svg, Pf, J = finger(base, [a0, bends[0], bends[1]], [l * s * 1.0 for l in Ls], [r * s for r in Rs], skin,
                            seed + k * 20, nail=(view == "back" or b1 > 1.0), nail_side=side * (1 if view == "back" else -1),
                            w=2.8 * s, lit=True, sh_col=SKD)
        fingers_svg.append(svg)
        tips[k] = J[-1]
    th_u, th_a, th_b = pz["th"]
    tb = P(th_u * 60, -30)
    ta = ang + th_a * side
    tsvg, TP, TJ = finger(tb, [ta, th_b * side], [30 * s, 24 * s], [12 * s, 11 * s, 9.2 * s], skin, seed + 90, nail=True,
                          nail_side=-side, w=3.0 * s, lit=True, sh_col=SKD)
    tips["thumb"] = TJ[-1]
    if view == "palm":
        out.append(tsvg)
    out.append(shade_poly(palm, skin, L, off=-6 * s, seed=seed + 99))
    if view == "back":
        for k in range(4):
            fx = _FING[k][0]
            out.append(fine([P(30, fx * 40), P(62, fx * 60)], w=1.4 * s, seed=seed + 120 + k, op=0.35))   # tendons
    else:
        out.append(fine([P(20, -18), P(44, -4), P(54, 22)], w=1.6 * s, seed=seed + 130, op=0.55))       # life line
        out.append(fine([P(58, -24), P(64, 0), P(60, 20)], w=1.4 * s, seed=seed + 131, op=0.45))
    out.append(outline(palm, w=3.2 * s, seed=seed + 100, breaks=2))
    if prop:
        out.append(prop(P, s))
    out.extend(fingers_svg)
    if view == "back":
        for k, p in enumerate(knuckle):
            out.append(ink([p - d * 6 * s + n * 4 * s, p + d * 2 * s, p - d * 6 * s - n * 4 * s], w=2.0 * s,
                           seed=seed + 140 + k, taper=(0.3, 0.3), wobble=0.1, opacity=0.7))
        out.append(tsvg)
    return "".join(out), tips, P


# ============================================================ arms
def _ext(geom):
    """outline points of the largest polygon of a (multi)polygon, after closing tiny gaps"""
    g = geom.buffer(0.8).buffer(-0.8)
    if g.geom_type != "Polygon":
        g = max(g.geoms, key=lambda q: q.area)
    return np.asarray(g.exterior.coords)[:-1]


def arm(shoulder, target, l1, l2, bend, s, sleeve_col, skin, L, seed, sleeve="short", r_up=40, r_el=31, r_wr=23,
        pattern=None):
    """shoulder/target in screen px; l1/l2 in screen px. Returns (svg, elbow, wrist, forearm angle)."""
    sh = np.asarray(shoulder, float)
    wr = np.asarray(target, float)
    el = ik2(sh, wr, l1, l2, bend=bend)
    d2 = wr - el
    if np.linalg.norm(d2) > l2:
        wr = el + d2 / np.linalg.norm(d2) * l2
    ang = np.arctan2(*(wr - el)[::-1])
    out = []
    SK, SKD, SKL = tone(skin)
    # skin forearm (short sleeves) or full sleeve
    up = capsule_chain([sh, el], [r_up * s, r_el * s], bump=1.04)
    fm = el + (wr - el) * 0.3
    fa = capsule_chain([el, fm, wr], [r_el * s * 0.95, r_el * s * 1.08, r_wr * s], bump=1.0)
    if sleeve == "short":
        mid = sh + (el - sh) * 0.62
        sl = capsule_chain([sh, mid], [r_up * s * 1.12, r_up * s * 1.08], bump=1.0)
        skin_part = unary_union([fa, capsule_chain([mid, el], [r_up * s * 0.86, r_el * s], bump=1.0)])
        out.append(gfill(skin_part, SK))
        out.append(gfill(skin_part.intersection(_halfplane(np.array(skin_part.centroid.coords[0]), L, -2 * s)), SKD))
        lit = skin_part.difference(affinity.translate(skin_part, -L[0] * 6 * s, -L[1] * 6 * s))
        out.append(gfill(lit, SKL, op=0.8))
        out.append(ink_outline(_ext(skin_part), w=3.2 * s, seed=seed + 2, breaks=2))
        # hair on the forearm: sparse ticks
        out.append(ticks(fa.buffer(-4 * s), 14, seed + 3, SKD, ang=ang + 0.3, ln=(4 * s, 8 * s), w=1.3 * s, op=0.5))
        sleeve_geom = sl
    else:
        sleeve_geom = unary_union([up, fa.difference(Point(wr).buffer(r_wr * s * 1.1))])
        sleeve_geom = unary_union([up, capsule_chain([el, wr], [r_el * s * 0.95, r_wr * s * 1.15], bump=1.0)])
    out.append(gfill(sleeve_geom, sleeve_col))
    c = np.array(sleeve_geom.centroid.coords[0])
    out.append(gfill(sleeve_geom.intersection(_halfplane(c, L, -3 * s, wav=6 * s, seed=seed)), dark(sleeve_col)))
    if pattern:
        out.append(clip(poly_d(sleeve_geom), pattern(sleeve_geom), smooth=False))
    if sleeve != "short":
        for k in range(3):
            out.append(line([el + (wr - el) * 0.05 + np.array([-18 + k * 12, -12 + k * 8]) * s,
                             el + np.array([-4 + k * 8, -2 + k * 10]) * s, el + np.array([12 + k * 6, -10 + k * 8]) * s],
                            w=2.2 * s, seed=seed + 10 + k, taper=(0.4, 0.4), op=0.8))
    else:
        # sleeve hem band
        m = sh + (el - sh) * 0.62
        dd = (el - sh) / (np.linalg.norm(el - sh) + 1e-6)
        nn = np.array([-dd[1], dd[0]])
        out.append(line([m + nn * r_up * s * 1.1, m - nn * r_up * s * 1.1], w=2.6 * s, seed=seed + 9, op=0.8))
    out.append(ink_outline(_ext(sleeve_geom), w=3.8 * s, seed=seed + 4, breaks=2))
    return "".join(out), el, wr, ang


# ============================================================ props in hand
def coin_prop(year=True):
    def f(P, s):
        c = P(64, 8)
        r = 15 * s
        o = [f'<circle cx="{f1(c[0])}" cy="{f1(c[1])}" r="{f1(r)}" fill="#8E8A7A"/>',
             f'<circle cx="{f1(c[0] - 2 * s)}" cy="{f1(c[1] - 2 * s)}" r="{f1(r * 0.8)}" fill="#B4B0A0"/>',
             ink([(c[0] - r * 0.7, c[1] - r * 0.3), (c[0] - r * 0.2, c[1] - r * 0.85)], w=2.2 * s, seed=11, color="#EEE8D6",
                 taper=(0.2, 0.2))]
        o.append(ink_outline(np.array([(c[0] + np.cos(a) * r, c[1] + np.sin(a) * r) for a in np.linspace(0, 6.2, 24)]),
                             w=2.4 * s, seed=12))
        return "".join(o)
    return f


def ticket_prop(text="4417", col=BONE):
    def f(P, s):
        q = [P(52, -40), P(112, -46), P(116, -4), P(56, 2)]
        o = [fill(q, col, smooth=False), gfill(Polygon([P(52, -40), P(112, -46), P(113, -34), P(53, -28)]), "#C9B896")]
        for k in range(3):
            o.append(ink([P(60, -22 + k * 7), P(104, -26 + k * 7)], w=1.6 * s, seed=30 + k, opacity=0.6, taper=(0.1, 0.1)))
        o.append(outline(q, w=2.2 * s, seed=33, smooth=False))
        return "".join(o)
    return f


def punch_prop():
    """tin conductor's ticket punch: two levers and a round die head"""
    def f(P, s):
        o = []
        a, b = P(40, -6), P(120, -16)
        o.append(rod(a, b, 7 * s, 6 * s, TIN, 41))
        o.append(rod(P(44, 8), P(118, -4), 6 * s, 5 * s, TIN, 42))
        h = P(126, -12)
        o.append(f'<circle cx="{f1(h[0])}" cy="{f1(h[1])}" r="{f1(12 * s)}" fill="{dark(TIN)}"/>'
                 f'<circle cx="{f1(h[0] - 2 * s)}" cy="{f1(h[1] - 2 * s)}" r="{f1(8 * s)}" fill="{TIN}"/>')
        o.append(ink_outline(np.array([(h[0] + np.cos(t) * 12 * s, h[1] + np.sin(t) * 12 * s) for t in np.linspace(0, 6.2, 20)]),
                             w=2.2 * s, seed=43))
        return "".join(o)
    return f


def rod(a, b, r0, r1, col, seed, hi=None, dk=None):
    """a shaded cylinder: flat body, one hard shadow band, one highlight band, inked edges"""
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = (b - a) / (np.linalg.norm(b - a) + 1e-9)
    n = np.array([-d[1], d[0]])
    body = [a + n * r0, b + n * r1, b - n * r1, a - n * r0]
    sh = [a - n * r0 * 0.1, b - n * r1 * 0.1, b - n * r1, a - n * r0]
    hl = [a + n * r0 * 0.75, b + n * r1 * 0.75, b + n * r1 * 0.45, a + n * r0 * 0.45]
    o = [fill(body, col, smooth=False), fill(sh, dk or dark(col), smooth=False), fill(hl, hi or light(col), smooth=False)]
    o.append(ink([a + n * r0, b + n * r1], w=2.2, seed=seed, taper=(0.1, 0.1)))
    o.append(ink([a - n * r0, b - n * r1], w=2.8, seed=seed + 1, taper=(0.1, 0.1)))
    return "".join(o)
