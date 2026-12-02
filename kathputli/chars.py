"""Original cast, drawn with the ink engine and rigged as jointed cut-outs.

THE MAJOR   - pompous artillery major: potato head, walrus moustache, red bulb nose,
              slouch hat with the brim pinned up, belly, medals. 7 expressions.
PRIVATE LOFT / PRIVATE STUB - his two soldiers (tall-thin / short-round).
THE FARMER  - wheat farmer in overalls, straw hat, beard.
THE EMU     - deadpan, hooded-eyed, unbothered. 7 expressions, walk/run cycles.
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, LIGHT
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
from rig import Part

LEG_GREY = "#7A5A40"  # umber highlight tone: emu legs


def tube(p0, p1, w0, w1, fill, seed, wline=4.5, bend=0.0, shade=0.18, tex=None):
    """A limb segment: tapered sausage between two points, optional bend."""
    p0, p1 = np.array(p0, float), np.array(p1, float)
    d = p1 - p0
    L = np.linalg.norm(d) + 1e-9
    u = d / L
    n = np.array([-u[1], u[0]])
    mid = (p0 + p1) / 2 + n * bend
    pts = []
    for t, w in ((0, w0), (0.5, (w0 + w1) / 2 * 1.06), (1, w1)):
        c = p0 * (1 - t) ** 2 + 2 * mid * t * (1 - t) + p1 * t * t if bend else p0 + d * t
        pts.append((c, w))
    left = [tuple(c + n * w / 2) for c, w in pts]
    right = [tuple(c - n * w / 2) for c, w in pts[::-1]]
    capA = tuple(p0 - u * w0 * 0.42)
    capB = tuple(p1 + u * w1 * 0.42)
    poly = left + [capB] + right + [capA]
    return shape(poly, fill, seed=seed, w=wline, shade=shade, hi=0.05, tex=tex)


# =================================================================== HUMANS
def mitten(seed, fill=SKIN, open_=False):
    """a hand with real fingers (arm hangs along +y; fingers point down)"""
    palm = [(-17, -8), (0, -13), (17, -8), (19, 12), (14, 24), (-14, 24), (-19, 10)]
    o = []
    th = tube((-14, 0), (-28, 18), 11, 8, fill, seed + 1, wline=2.4, shade=0.15)
    o.append(th)
    o.append(shape(palm, fill, seed=seed, w=3, shade=0.18, hi=0.08))
    for k, x in enumerate((-11, -3.5, 4, 11.5)):
        L = (14, 18, 17, 12)[k]
        o.append(tube((x, 20), (x + (k - 1.5) * 1.2, 20 + L), 7.2, 6, fill, seed + 2 + k, wline=2.0, shade=0.15))
    o.append(ink([(-12, 8), (10, 6)], w=1.4, seed=seed + 9, taper=(0.3, 0.3)))
    return "".join(o)


def boot(seed):
    pts = [(-22, -10), (20, -12), (26, 8), (58, 14), (64, 30), (-24, 32)]
    return shape(pts, UMBER, seed=seed, w=4.5, shade=0.2, hi=0.08) + \
        ink([(-22, 30), (64, 30)], w=3, seed=seed + 4)


def pattern_in(pts, kind, seed):
    """fabric pattern clipped to a body shape: pinstripes, small florals or checks"""
    from shapely.geometry import Polygon, LineString, Point
    from ink import catmull
    P = Polygon(catmull(pts, closed=True)).buffer(-4)
    minx, miny, maxx, maxy = P.bounds
    o = []
    rng = np.random.default_rng(seed)
    if kind == "pinstripe":
        for x in np.arange(minx, maxx, 22):
            seg = P.intersection(LineString([(x, miny), (x + 6, maxy)]))
            for gg in (seg.geoms if hasattr(seg, "geoms") else [seg]):
                if gg.length > 10:
                    c = list(gg.coords)
                    o.append(ink(c, w=1.6, seed=int(seed + x), color="#8C7F66", taper=(0.02, 0.02), wobble=0.3))
    elif kind in ("floral", "sprig"):
        for y in np.arange(miny, maxy, 34):
            for x in np.arange(minx + (17 if int(y / 34) % 2 else 0), maxx, 34):
                if P.contains(Point(x, y)):
                    col = "#B4483A" if kind == "floral" else "#4D5C82"
                    o.append(dot(x, y, 3.4, col) + dot(x + 5, y - 4, 2.2, col) + dot(x - 5, y - 3, 2.2, col))
                    o.append(dot(x, y + 6, 1.6, "#1F2840"))
    elif kind == "stripes":
        for y in np.arange(miny, maxy, 26):
            seg = P.intersection(LineString([(minx, y), (maxx, y + 4)]))
            for gg in (seg.geoms if hasattr(seg, "geoms") else [seg]):
                if gg.length > 10:
                    o.append(ink(list(gg.coords), w=5, seed=int(seed + y), color="#946222", taper=(0.02, 0.02),
                                 wobble=0.3))
    return "".join(o)


def human(head_parts, body):
    """Build a rig. body: dict of proportions/colours."""
    W = body["w"]          # half torso width
    H = body["h"]          # torso height
    belly = body.get("belly", 0)
    top = body["top"]
    seed = body["seed"]
    leg_len = body["leg"]
    arm = body["arm"]
    # torso, pivot at hip centre
    tp = [(-W * 0.85, 0), (-W * 1.0, -H * 0.35), (-W * 0.92, -H * 0.8), (-W * 0.7, -H),
          (0, -H * 1.04), (W * 0.7, -H), (W * 0.95, -H * 0.78), (W + belly, -H * 0.42),
          (W * 0.9 + belly * 0.6, -H * 0.12), (W * 0.8, 0), (0, H * 0.06)]
    t = [shape(tp, top, seed=seed, w=5.5, shade=0.14, hi=0.06, tex="dots", tex_n=int(W * H / 2600))]
    if body.get("tunic", True):
        # belt
        t.append(shape([(-W * 0.86, -H * 0.2), (W * 0.9 + belly * 0.62, -H * 0.24), (W * 0.84 + belly * 0.5, -H * 0.1),
                        (-W * 0.8, -H * 0.07)], UMBER, seed=seed + 3, w=3.5, shade=0.2, hi=0.1))
        t.append(shape([(-10, -H * 0.24), (16, -H * 0.25), (16, -H * 0.06), (-10, -H * 0.06)], OCHRE,
                       seed=seed + 4, w=3, shade=0.2, hi=0.2))
        # placket + buttons
        t.append(ink([(W * 0.18, -H * 0.98), (W * 0.24 + belly * 0.2, -H * 0.6), (W * 0.2 + belly * 0.3, -H * 0.26)],
                     w=3.2, seed=seed + 5))
        for k, yy in enumerate((0.85, 0.65, 0.45)):
            xx = W * 0.32 + belly * (0.1 + 0.25 * (1 - yy))
            t.append(shape(ellipse_pts(xx, -H * yy, 9, 9, n=8), OCHRE, seed=seed + 20 + k, w=2.6, shade=0.25, hi=0.2))
        # pocket flaps
        for sx in (-1, 1):
            cx = sx * W * 0.5 + (belly * 0.2 if sx > 0 else 0)
            t.append(ink([(cx - 32, -H * 0.76), (cx, -H * 0.72), (cx + 32, -H * 0.76)], w=3.4, seed=seed + 30 + sx))
            t.append(ink([(cx - 30, -H * 0.76), (cx - 26, -H * 0.66)], w=2.4, seed=seed + 33 + sx))
        # creases (ticks, not hatching)
        t.append(ink([(W * 0.55, -H * 0.3), (W * 0.75, -H * 0.36)], w=2.4, seed=seed + 40))
        t.append(ink([(-W * 0.6, -H * 0.5), (-W * 0.75, -H * 0.42)], w=2.4, seed=seed + 41))
    if body.get("medals"):
        for k, c in enumerate((BRICK, TEAL, PAPER)):
            x0 = -W * 0.62 + k * 26
            t.append(shape([(x0, -H * 0.86), (x0 + 22, -H * 0.86), (x0 + 22, -H * 0.79), (x0, -H * 0.79)], c,
                           seed=seed + 50 + k, w=2.4, shade=0.3, hi=0, smooth=False))
            t.append(shape(ellipse_pts(x0 + 11, -H * 0.72, 10, 10, n=9), OCHRE, seed=seed + 60 + k, w=2.4, shade=0.3, hi=0.25))
    if body.get("sam_browne"):
        t.append(shape([(W * 0.55, -H * 1.0), (W * 0.75, -H * 0.98), (-W * 0.65, -H * 0.2), (-W * 0.85, -H * 0.22)],
                       UMBER, seed=seed + 70, w=3, shade=0.1, hi=0.1, smooth=False))
    if body.get("overalls"):
        t.append(shape([(-W * 0.7, -H * 0.05), (-W * 0.62, -H * 0.72), (W * 0.62, -H * 0.72), (W * 0.75 + belly * 0.6, -H * 0.05)],
                       TEAL, seed=seed + 80, w=4.5, shade=0.12, hi=0.06, tex="ticks", tex_n=10))
        for sx in (-1, 1):
            t.append(shape([(sx * W * 0.55, -H * 0.72), (sx * W * 0.38, -H * 0.72), (sx * W * 0.42, -H), (sx * W * 0.6, -H)],
                           TEAL, seed=seed + 85 + sx, w=3, shade=0.1, hi=0, smooth=False))
            t.append(shape(ellipse_pts(sx * W * 0.47, -H * 0.7, 8, 8, n=8), OCHRE, seed=seed + 88 + sx, w=2.4, shade=0.2, hi=0.2))
    if body.get("suspenders"):
        for sx in (-1, 1):
            t.append(shape([(sx * W * 0.42 - 9, -H * 1.0), (sx * W * 0.42 + 9, -H * 1.0), (sx * W * 0.36 + 9, -H * 0.05),
                            (sx * W * 0.36 - 9, -H * 0.05)], UMBER, seed=seed + 90 + sx, w=3, shade=0.15, hi=0.1,
                           smooth=False))
        t.append(shape([(-W * 0.92, -H * 0.12), (W * 0.92 + belly * 0.6, -H * 0.14), (W * 0.9 + belly * 0.5, 0),
                        (-W * 0.88, 0)], UMBER, seed=seed + 95, w=3.5, shade=0.2, hi=0.1))
    if body.get("skirt"):
        sk = body["skirt"]
        sp = [(-W * 0.92, -H * 0.16), (W * 0.94 + belly * 0.6, -H * 0.18), (W * 1.08 + belly * 0.4, sk * 0.5),
              (W * 1.2, sk), (W * 0.55, sk * 1.05), (0, sk * 0.99), (-W * 0.55, sk * 1.04), (-W * 1.16, sk * 0.97),
              (-W * 1.06, sk * 0.5)]
        t.append(shape(sp, body.get("skirt_col", top), seed=seed + 97, w=5, shade=0.16, hi=0.06, tex="ticks",
                       tex_n=8))
        for k in range(3):
            x = -W * 0.5 + k * W * 0.5
            t.append(ink([(x, H * 0.05), (x * 1.25, sk * 0.9)], w=2.4, seed=seed + 98 + k))
    if body.get("pattern"):
        t.insert(1, pattern_in(tp, body["pattern"], seed))
    for k, (x0, x1) in enumerate(((-0.55, -0.35), (0.3, 0.45), (-0.1, 0.05))):   # fabric folds
        t.append(ink([(W * x0, -H * 0.92), (W * (x0 + x1) / 2 + 6, -H * 0.55), (W * x1, -H * 0.22)], w=2.2,
                     seed=seed + 120 + k, taper=(0.4, 0.5), color=tone(top)[1] if top != INK else INK))
    torso_svg = "".join(t)

    # legs (pivot at hip joint)
    lw = body.get("leg_w", 62)

    def leg(sd):
        trou = tube((0, 0), (6, leg_len - 30), lw, lw * 0.72, body.get("pants", top), sd, bend=6)
        putt = tube((6, leg_len - 46), (8, leg_len - 6), lw * 0.62, lw * 0.56, body.get("puttee", OCHRE), sd + 5)
        bands = "".join(ink([(-lw * 0.28, leg_len - 40 + k * 11), (lw * 0.34, leg_len - 34 + k * 11)], w=2.2, seed=sd + 9 + k)
                        for k in range(3))
        return trou + putt + bands + g(boot(sd + 7), 4, leg_len)

    # arms
    aw = body.get("arm_w", 48)

    def upper(sd):
        return tube((0, 0), (0, arm), aw, aw * 0.85, top, sd, bend=-4)

    def fore(sd):
        return tube((0, 0), (0, arm * 0.9), aw * 0.85, aw * 0.7, top, sd, bend=3) + \
            ink([(-aw * 0.38, arm * 0.78), (aw * 0.38, arm * 0.8)], w=3, seed=sd + 2)

    hand = Part("hand", {"_": g(mitten(seed + 300), 0, 10), "fist": g(mitten(seed + 310), 0, 6, 0, 0.9)})
    hand_b = Part("hand_b", g(mitten(seed + 320), 0, 10))
    fore_f = Part("fore_f", fore(seed + 200), [(hand, (0, arm * 0.9), False)])
    fore_b = Part("fore_b", fore(seed + 210), [(hand_b, (0, arm * 0.9), False)])
    up_f = Part("arm_f", upper(seed + 220), [(fore_f, (0, arm), False)])
    up_b = Part("arm_b", upper(seed + 230), [(fore_b, (0, arm), False)])
    leg_f = Part("leg_f", leg(seed + 240))
    leg_b = Part("leg_b", leg(seed + 250))
    head = Part("head", head_parts)
    torso = Part("torso", torso_svg, [
        (leg_b, (-W * 0.42, -6), True),
        (leg_f, (W * 0.42, -6), True),
        (up_b, (-W * 0.86, -H * 0.9), True),
        (head, (0, -H * 0.98), False),
        (up_f, (W * 0.86, -H * 0.9), False),
    ])
    torso.meta = dict(sh_f=(W * 0.86, -H * 0.9), sh_b=(-W * 0.86, -H * 0.9), up=arm, fore=arm * 0.9, H=H, leg=leg_len)
    return torso


# ------------------------------------------------------------ the Major's head
def eye(cx, cy, s, kind, seed, lid=SKIN):
    """Small hooded eye. kinds: hood, wide, narrow, closed, sad, tiny, side"""
    o = []
    if kind == "closed":
        o.append(ink([(cx - 14 * s, cy), (cx, cy + 7 * s), (cx + 14 * s, cy)], w=4 * s, seed=seed))
        return "".join(o)
    if kind == "happy":
        o.append(ink([(cx - 14 * s, cy + 4 * s), (cx, cy - 6 * s), (cx + 14 * s, cy + 4 * s)], w=4.2 * s, seed=seed))
        return "".join(o)
    rx, ry = (13 * s, 11 * s) if kind != "wide" else (17 * s, 17 * s)
    o.append(shape(ellipse_pts(cx, cy, rx, ry, n=10), PAPER, seed=seed, w=2.8 * s, shade=0.1, hi=0))
    px = cx + (3 * s if kind != "side" else -6 * s)
    pr = {"wide": 4.2, "tiny": 3.0}.get(kind, 6.0) * s
    if kind in ("wide", "tiny"):
        o.append(dot(px, cy + 2 * s, pr))
        o.append(dot(px - 1.2 * s, cy + 0.6 * s, 1.1 * s, PAPER))
    else:   # brown iris, pupil, two catchlights
        o.append(dot(px, cy + 2 * s, pr * 1.2, "#5A3420"))
        o.append(dot(px, cy + 2 * s, pr * 0.62))
        o.append(dot(px - 2.4 * s, cy - 0.6 * s, 1.9 * s, "#FFF8E8"))
        o.append(dot(px + 2.2 * s, cy + 4 * s, 0.9 * s, "#FFF8E8"))
    # heavy hooded lid
    lid_drop = {"hood": 0.55, "narrow": 0.8, "sad": 0.6, "wide": 0.0, "tiny": 0.15, "side": 0.5}.get(kind, 0.5)
    if lid_drop > 0:
        yb = cy - ry + 2 * ry * lid_drop
        tilt = 5 * s if kind == "sad" else (-4 * s if kind == "narrow" else 0)
        lp = [(cx - rx - 4 * s, cy - ry - 6 * s), (cx + rx + 4 * s, cy - ry - 6 * s),
              (cx + rx + 3 * s, yb + tilt), (cx, yb + 2 * s), (cx - rx - 3 * s, yb - tilt)]
        o.append(shape(lp, lid, seed=seed + 1, w=0, shade=0.25, hi=0, outline=False))
        o.append(ink([(cx - rx - 4 * s, yb - tilt), (cx, yb + 2.5 * s), (cx + rx + 4 * s, yb + tilt)], w=4.6 * s,
                     seed=seed + 2, taper=(0.2, 0.2)))
    # bag under eye
    o.append(ink([(cx - rx * 0.8, cy + ry + 5 * s), (cx, cy + ry + 9 * s), (cx + rx * 0.9, cy + ry + 4 * s)], w=2.2 * s,
                 seed=seed + 3, taper=(0.4, 0.4)))
    return "".join(o)


def brow(cx, cy, ang, seed, s=1.0, col=UMBER):
    c, sn = np.cos(np.radians(ang)), np.sin(np.radians(ang))
    base = [(-26, 6), (-10, -6), (12, -8), (28, 0), (24, 8), (0, 6), (-20, 12)]
    pts = [(cx + (x * c - y * sn) * s, cy + (x * sn + y * c) * s) for x, y in base]
    return shape(pts, col, seed=seed, w=3, shade=0.2, hi=0.12, tex="ticks", tex_n=3)


@lru_cache(None)
def major_head(expr):
    s = 1.0
    o = []
    # ear (behind)
    o.append(shape(ellipse_pts(-128, -112, 24, 34, n=10, lump=0.1, seed=4), SKIN, seed=101, w=4, shade=0.2, hi=0.05))
    o.append(ink([(-130, -128), (-122, -110), (-132, -96)], w=2.4, seed=102))
    hp = [(-95, -250), (0, -268), (95, -248), (140, -170), (152, -92), (140, -22), (104, 24), (40, 42),
          (-30, 40), (-96, 22), (-136, -26), (-146, -100), (-136, -180)]
    jowl_drop = {"sad": 10, "shock": -4}.get(expr, 0)
    hp = [(x, y + (jowl_drop if y > -40 else 0)) for x, y in hp]
    o.append(shape(hp, SKIN, seed=103, w=6, shade=0.13, hi=0.07, tex="dots", tex_n=22))
    # cheek blush (dots)
    rng = np.random.default_rng(7)
    for cx, cy in ((112, -84), (-86, -88)):
        o.append("".join(dot(cx + rng.normal(0, 13), cy + rng.normal(0, 9), rng.uniform(2, 3.4), "#D86A4C") for _ in range(9)))
    # jowl + wrinkle lines
    o.append(ink([(80, -40), (102, -6), (96, 22)], w=3.4, seed=104))
    o.append(ink([(-62, -42), (-88, -10), (-86, 18)], w=3.2, seed=105))
    o.append(ink([(118, -150), (132, -140)], w=2.2, seed=106))
    o.append(ink([(118, -138), (130, -126)], w=2.0, seed=107))
    o.append(ink([(-70, -146), (-84, -138)], w=2.2, seed=108))
    # eyes / brows by expression
    ek = {"smug": "hood", "angry": "narrow", "shock": "wide", "panic": "tiny", "sad": "sad",
          "grin": "happy", "proud": "closed", "side": "side"}[expr]
    o.append(eye(-26, -150, 1.32, ek, 110))
    o.append(eye(84, -150, 1.16, ek, 120))
    ba = {"smug": (8, -14), "angry": (22, -24), "shock": (-10, 8), "panic": (-18, 14), "sad": (-22, 20),
          "grin": (0, 0), "proud": (6, -8), "side": (4, -4)}[expr]
    by = {"shock": -196, "panic": -192}.get(expr, -182)
    o.append(brow(-26, by, ba[0], 130))
    o.append(brow(84, by - (8 if expr == "smug" else 0), ba[1], 131, 0.9))
    # mouth (under the moustache)
    if expr in ("shock", "panic"):
        o.append(shape(ellipse_pts(42, -4, 26 if expr == "shock" else 20, 32 if expr == "shock" else 18, n=10), "#5A1E12",
                       seed=140, w=4, shade=0.1, hi=0))
        o.append(shape(ellipse_pts(44, 14, 14, 7, n=8), BRICK, seed=141, w=0, shade=0, hi=0, outline=False))
    elif expr in ("grin", "proud", "smug"):
        o.append(shape([(-6, -26), (92, -24), (74, 6), (40, 14), (8, 4)], "#5A1E12", seed=142, w=4, shade=0, hi=0))
        o.append(shape([(0, -24), (86, -22), (78, -10), (6, -10)], PAPER, seed=143, w=2.4, shade=0.2, hi=0))
    elif expr == "angry":
        o.append(shape([(0, -20), (88, -20), (82, 2), (6, 2)], PAPER, seed=144, w=4, shade=0.2, hi=0, smooth=False))
        for k in range(1, 5):
            o.append(ink([(k * 17 + 2, -20), (k * 17 + 4, 2)], w=2.4, seed=145 + k))
    else:  # sad / side
        o.append(ink([(4, 4), (40, -12), (80, 6)], w=4.4, seed=150))
    # moustache: walrus, ends move with mood
    up = {"smug": -16, "proud": -18, "grin": -12, "angry": 6, "shock": -24, "panic": 10, "sad": 22, "side": 0}[expr]
    mp = [(-70, -36 + up), (-48, -72), (0, -88), (40, -82), (82, -90), (128, -74), (148, -36 + up),
          (124, -40 + up * 0.5), (96, -48), (60, -36), (40, -44), (16, -36), (-20, -48), (-46, -40 + up * 0.5)]
    o.append(shape(mp, UMBER, seed=160, w=4.5, shade=0.18, hi=0.12, tex="ticks", tex_n=10))
    # the nose (bulb)
    o.append(shape(ellipse_pts(42, -112, 44, 38, n=12, lump=0.08, seed=9), BRICK, seed=170, w=5, shade=0.22, hi=0.14))
    o.append(dot(24, -126, 6, "#F2A585"))
    o.append(ink([(22, -86), (34, -82)], w=2.5, seed=171))
    # sweat
    if expr in ("panic", "shock", "sad"):
        for k, (x, y) in enumerate(((150, -196), (-150, -180), (160, -130))):
            o.append(shape([(x, y - 22), (x + 10, y), (x, y + 8), (x - 10, y)], PAPER, seed=180 + k, w=3,
                           shade=0.1, hi=0.3, hi_col="#FFFFFF"))
    # hat: slouch hat with left brim pinned up
    o.append(shape([(-122, -214), (-150, -246), (-176, -320), (-150, -330), (-112, -260)], OCHRE, seed=190, w=5,
                   shade=0.2, hi=0.08))
    o.append(shape([(-130, -238), (120, -236), (214, -206), (180, -184), (40, -192), (-100, -192), (-140, -204)],
                   OCHRE, seed=191, w=5.5, shade=0.22, hi=0.06))
    o.append(shape([(-108, -226), (-98, -300), (-50, -340), (20, -350), (80, -334), (110, -290), (112, -226)],
                   OCHRE, seed=192, w=5.5, shade=0.16, hi=0.08, tex="dots", tex_n=12))
    o.append(ink([(-10, -344), (0, -300), (-4, -262)], w=3, seed=193))  # crown dent
    o.append(shape([(-110, -262), (112, -258), (112, -228), (-108, -230)], BRICK, seed=194, w=3.5, shade=0.25,
                   hi=0.1, smooth=False))
    # rising-sun badge on the pinned brim
    o.append(shape(ellipse_pts(-150, -282, 15, 15, n=10), OCHRE, seed=195, w=2.6, shade=0.2, hi=0.3,
                   hi_col="#FBE3A0"))
    for k in range(7):
        a = np.radians(-180 + k * 30)
        o.append(ink([(-150 + 17 * np.cos(a), -282 + 17 * np.sin(a)), (-150 + 26 * np.cos(a), -282 + 26 * np.sin(a))],
                     w=2.2, seed=196 + k))
    # collar
    o.append(shape([(-80, 26), (-20, 46), (0, 70), (-70, 60)], OCHRE, seed=210, w=4, shade=0.2, hi=0.05))
    o.append(shape([(80, 26), (20, 46), (0, 70), (74, 60)], OCHRE, seed=211, w=4, shade=0.2, hi=0.05))
    o.append(shape([(-60, 40), (-36, 46), (-40, 58), (-62, 54)], BRICK, seed=212, w=2.4, shade=0.2, hi=0, smooth=False))
    return "".join(o)


MAJOR_EXPRS = ("smug", "angry", "shock", "panic", "sad", "grin", "proud", "side")


@lru_cache(None)
def major_rig():
    heads = {e: major_head(e) for e in MAJOR_EXPRS}
    heads["_"] = heads["smug"]
    return human(heads, dict(w=132, h=270, belly=46, top=OCHRE, seed=500, leg=140, arm=104,
                             medals=True, sam_browne=True, leg_w=64, arm_w=52))


# ------------------------------------------------------------ soldiers + farmer
@lru_cache(None)
def soldier_head(kind, expr):
    o = []
    if kind == "loft":   # tall, thin, long nose, buck teeth, big ears
        o.append(shape(ellipse_pts(-62, -100, 22, 36, n=10), SKIN, seed=601, w=4, shade=0.2, hi=0.05))
        hp = [(-56, -230), (10, -246), (66, -220), (80, -140), (76, -60), (50, 0), (10, 22), (-30, 10), (-60, -40),
              (-70, -140)]
        o.append(shape(hp, SKIN, seed=602, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=14))
        ek = {"shock": "wide", "panic": "tiny", "sad": "sad", "grin": "happy", "smug": "hood"}.get(expr, "hood")
        o.append(eye(-12, -140, 0.85, ek, 610))
        o.append(eye(48, -140, 0.78, ek, 612))
        o.append(brow(-12, -170, -8 if expr in ("shock", "panic", "sad") else 4, 614, 0.7))
        o.append(brow(48, -170, 8 if expr in ("shock", "panic", "sad") else -4, 615, 0.65))
        o.append(shape([(14, -136), (70, -80), (58, -66), (14, -84)], SKIN, seed=616, w=4.5, shade=0.25, hi=0.1))
        if expr in ("shock", "panic"):
            o.append(shape(ellipse_pts(26, -34, 14, 20, n=8), "#5A1E12", seed=617, w=3.5, shade=0, hi=0))
        else:
            o.append(ink([(-4, -44), (26, -36), (52, -48)], w=3.6, seed=618))
            o.append(shape([(14, -40), (30, -38), (28, -24), (16, -24)], PAPER, seed=619, w=2.4, shade=0.2, hi=0, smooth=False))
        o.append(ink([(-6, 6), (2, 30)], w=3, seed=620))  # adam's apple neck
        o.append("".join(dot(-30 + k * 9, -96 + (k % 2) * 6, 2.4, "#C98E62") for k in range(5)))  # freckles
        hat_y, hat_w = -206, 150
    else:  # stub: round, small, chubby cheeks, button nose
        o.append(shape(ellipse_pts(-92, -80, 20, 26, n=10), SKIN, seed=651, w=4, shade=0.2, hi=0.05))
        hp = [(-80, -180), (0, -200), (84, -176), (106, -100), (92, -20), (40, 14), (-30, 14), (-90, -20), (-104, -100)]
        o.append(shape(hp, SKIN, seed=652, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=14))
        ek = {"shock": "wide", "panic": "tiny", "sad": "sad", "grin": "happy", "smug": "hood"}.get(expr, "hood")
        o.append(eye(-20, -104, 0.8, ek, 660))
        o.append(eye(48, -104, 0.74, ek, 662))
        o.append(brow(-20, -132, -10 if expr in ("shock", "panic", "sad") else 0, 664, 0.6))
        o.append(brow(48, -132, 10 if expr in ("shock", "panic", "sad") else 0, 665, 0.55))
        o.append(shape(ellipse_pts(16, -70, 20, 16, n=9), BRICK, seed=666, w=4, shade=0.2, hi=0.2))
        if expr in ("shock", "panic"):
            o.append(shape(ellipse_pts(16, -26, 14, 16, n=8), "#5A1E12", seed=667, w=3.5, shade=0, hi=0))
        else:
            o.append(ink([(-12, -32), (16, -20), (44, -32)], w=3.6, seed=668))
        o.append("".join(dot(70 + k * 6, -70 + k * 4, 2.6, "#D86A4C") for k in range(4)))
        hat_y, hat_w = -158, 160
    # slouch hat (simplified)
    o.append(shape([(-hat_w * 0.85, hat_y + 6), (hat_w, hat_y + 4), (hat_w * 1.12, hat_y + 26), (-hat_w * 0.9, hat_y + 28)],
                   OCHRE, seed=690 + len(kind), w=5, shade=0.22, hi=0.06))
    o.append(shape([(-hat_w * 0.55, hat_y + 10), (-hat_w * 0.5, hat_y - 60), (0, hat_y - 92), (hat_w * 0.55, hat_y - 66),
                    (hat_w * 0.6, hat_y + 10)], OCHRE, seed=692 + len(kind), w=5, shade=0.16, hi=0.08, tex="dots", tex_n=8))
    o.append(shape([(-hat_w * 0.55, hat_y - 14), (hat_w * 0.6, hat_y - 14), (hat_w * 0.6, hat_y + 8), (-hat_w * 0.55, hat_y + 8)],
                   BRICK, seed=694 + len(kind), w=3, shade=0.25, hi=0.1, smooth=False))
    return "".join(o)


@lru_cache(None)
def soldier_rig(kind):
    heads = {e: soldier_head(kind, e) for e in ("smug", "shock", "panic", "sad", "grin")}
    heads["_"] = heads["smug"]
    if kind == "loft":
        return human(heads, dict(w=76, h=290, belly=0, top=OCHRE, seed=700, leg=210, arm=120, leg_w=44, arm_w=38))
    return human(heads, dict(w=112, h=200, belly=30, top=OCHRE, seed=760, leg=110, arm=86, leg_w=56, arm_w=46))


@lru_cache(None)
def farmer_head(expr):
    o = []
    o.append(shape(ellipse_pts(-108, -96, 22, 30, n=10), SKIN, seed=801, w=4, shade=0.2, hi=0.05))
    hp = [(-90, -220), (0, -238), (90, -214), (118, -130), (110, -50), (70, 6), (0, 20), (-70, 6), (-110, -50),
          (-118, -140)]
    o.append(shape(hp, SKIN, seed=802, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=14))
    ek = {"angry": "narrow", "shock": "wide", "sad": "sad", "panic": "tiny"}.get(expr, "hood")
    o.append(eye(-24, -132, 0.9, ek, 810))
    o.append(eye(56, -132, 0.82, ek, 812))
    o.append(brow(-24, -162, 24 if expr == "angry" else -6, 814, 0.85, PAPER if False else UMBER))
    o.append(brow(56, -162, -24 if expr == "angry" else 6, 815, 0.8))
    o.append(shape(ellipse_pts(20, -96, 26, 22, n=9), SKIN, seed=816, w=4.5, shade=0.25, hi=0.15))
    # big beard
    bp = [(-100, -80), (-60, -60), (0, -62), (70, -66), (112, -86), (104, 10), (60, 70), (0, 96), (-60, 66), (-104, 0)]
    o.append(shape(bp, UMBER, seed=817, w=5, shade=0.16, hi=0.1, tex="ticks", tex_n=14))
    if expr in ("angry", "shock"):
        o.append(shape(ellipse_pts(14, -30, 26, 18 if expr == "angry" else 26, n=9), "#5A1E12", seed=818, w=4, shade=0, hi=0))
        if expr == "angry":
            o.append(shape([(-8, -44), (36, -44), (34, -34), (-6, -34)], PAPER, seed=819, w=2, shade=0.2, hi=0, smooth=False))
    else:
        o.append(ink([(-10, -36), (14, -30), (40, -38)], w=4, seed=820))
    if expr != "bald":
        pass
    return "".join(o)


def straw_hat(seed=850):
    o = [shape([(-170, -6), (-60, -22), (80, -22), (190, -4), (120, 20), (-100, 18)], OCHRE, seed=seed, w=5,
               shade=0.2, hi=0.1, hi_col="#F3CF7E", tex="ticks", tex_n=12),
         shape([(-80, -8), (-74, -80), (0, -104), (78, -82), (84, -8)], OCHRE, seed=seed + 1, w=5, shade=0.18, hi=0.1,
               tex="ticks", tex_n=10, hi_col="#F3CF7E"),
         shape([(-80, -30), (84, -30), (84, -10), (-80, -10)], BRICK, seed=seed + 2, w=3, shade=0.2, hi=0, smooth=False)]
    return "".join(o)


@lru_cache(None)
def farmer_rig():
    heads = {}
    for e in ("smug", "angry", "shock", "sad"):
        heads[e] = farmer_head(e) + g(straw_hat(), 0, -214)
        heads[e + "_bald"] = farmer_head(e) + shape(ellipse_pts(0, -224, 70, 16, n=10), SKIN, seed=870, w=3, shade=0.2, hi=0.3)
    heads["_"] = heads["angry"]
    return human(heads, dict(w=124, h=250, belly=24, top=BRICK, seed=880, leg=130, arm=100, overalls=True, tunic=False,
                             pants=TEAL, puttee=TEAL, leg_w=60, arm_w=48))


# =================================================================== THE EMU
CRESTS = [
    [(-36, -40), (-60, -56), (-48, -30), (-70, -26), (-40, -10), (-30, 4)],
    [(-30, -44), (-50, -74), (-40, -40), (-74, -46), (-44, -16), (-30, 2)],
    [(-38, -36), (-72, -44), (-52, -24), (-78, -14), (-44, -6), (-32, 6)],
]
STARE_LID = ("hood", "hood", "narrow", "tiny")   # crowd variety: how heavy-lidded each bird is


@lru_cache(None)
def emu_head(expr, seed=0, hero=False):
    o = []
    if hero:  # THE CHIEF: tall lopsided crest that flops forward
        o.append(shape([(-34, -42), (-40, -98), (-18, -66), (2, -112), (8, -64), (34, -96), (20, -44)], UMBER,
                       seed=1901, w=4, shade=0.2, hi=0.12, tex="ticks", tex_n=5))
        o.append(shape(CRESTS[1], UMBER, seed=1902, w=3.5, shade=0.2, hi=0.1))
    else:
        o.append(shape(CRESTS[seed % 3], UMBER, seed=901 + seed, w=3.5, shade=0.2, hi=0.1))
    # beak
    if expr in ("laugh", "eat", "shock"):
        o.append(shape([(28, -26), (92, -22), (88, -12), (30, -14)], OCHRE, seed=902, w=4, shade=0.2, hi=0.2))
        o.append(shape([(28, -6), (84, 10), (80, 18), (26, 4)], OCHRE, seed=903, w=4, shade=0.3, hi=0.1))
        o.append(shape([(30, -14), (82, -10), (76, 8), (30, -4)], "#5A1E12", seed=904, w=0, shade=0, hi=0, outline=False))
    else:
        if hero:  # chipped beak: a notch out of the top edge
            o.append(shape([(28, -28), (56, -27), (62, -20), (70, -25), (96, -14), (68, -4), (28, -2)], OCHRE, seed=1905,
                           w=4, shade=0.22, hi=0.18, smooth=False))
        else:
            o.append(shape([(28, -28), (70, -26), (96, -14), (68, -4), (28, -2)], OCHRE, seed=905, w=4, shade=0.22,
                           hi=0.18))
        smile = -6 if expr == "smug" else 0
        o.append(ink([(32, -14), (60, -14 + smile * 0.3), (92, -14 + smile)], w=2.8, seed=906))
        o.append(dot(78, -21, 2.2))
    # skull
    o.append(shape(ellipse_pts(4, -16, 40, 31, n=12, lump=0.05, seed=3 + seed), "#5A6A92", seed=907 + seed, w=5,
                   shade=0.2, hi=0.1, shade_col="#3E4C78", hi_col="#9AA6C4"))
    for k in range(7):
        x = -24 + k * 8
        o.append(ink([(x, -42), (x - 3 + (k % 3), -58 - (k % 2) * 6)], w=3, seed=908 + k, taper=(0.1, 0.6)))
    stare = "narrow" if hero else STARE_LID[seed % 4]
    ek = {"stare": stare, "smug": "narrow", "shock": "wide", "laugh": "happy", "wink": "closed", "eat": stare,
          "side": "side", "sad": "sad"}[expr]
    o.append(eye(10, -22, 1.0 if hero else 0.95, ek, 920, lid="#5A6A92"))
    if hero and ek not in ("closed", "happy", "wide"):  # a scar tick over the eye
        o.append(ink([(-6, -46), (2, -34)], w=3.2, seed=1906, color="#86301F"))
    return "".join(o)


EMU_EXPRS = ("stare", "smug", "shock", "laugh", "wink", "eat", "side", "sad")


@lru_cache(None)
def emu_body(seed=0, war=False):
    rng = np.random.default_rng(seed + 40)
    top = [(-178, 6), (-170, -48), (-120, -104), (-30, -132), (60, -118), (124, -76), (150, -16), (140, 34)]
    sw = 1 + 0.08 * (seed % 3 - 1)
    top = [(x * sw, y * (2 - sw)) for x, y in top]
    bot = []
    xs = np.linspace(130, -170, 13)
    for i, x in enumerate(xs):
        y = 56 + 12 * np.sin(i * 0.9 + seed) + (rng.uniform(16, 34) if i % 2 else 0)
        bot.append((x * sw, y))
    pts = top + bot
    o = [shape(pts, UMBER, seed=930 + seed, w=6, shade=0.14, hi=0.08, tex="ticks", tex_n=34, smooth=True)]
    for k in range(6):
        x = -140 + k * 50 + rng.uniform(-10, 10)
        o.append(ink([(x, -60 + abs(x) * 0.25), (x - 14, -20 + abs(x) * 0.15), (x - 20, 20)], w=3, seed=940 + seed + k,
                     color="#3A281B", taper=(0.2, 0.6)))
    o.append(shape([(-170, -20), (-214, -40), (-200, -10), (-222, 6), (-190, 16), (-170, 24)], UMBER, seed=950 + seed,
                   w=4, shade=0.2, hi=0.1))
    if war:  # medal for the victory shot
        o.append(shape([(70, -60), (96, -62), (92, -20), (74, -18)], TEAL, seed=960, w=3, shade=0.2, hi=0, smooth=False))
        o.append(shape(ellipse_pts(84, -2, 22, 22, n=10), OCHRE, seed=961, w=3.5, shade=0.2, hi=0.3, hi_col="#FBE3A0"))
        o.append(ink([(76, -2), (84, -12), (92, -2), (84, 8), (76, -2)], w=2.4, seed=962))
    return "".join(o)


@lru_cache(None)
def emu_neck(i, hero=False):
    w0, w1 = [(54, 44), (44, 38), (38, 34)][i]
    o = [tube((0, 4), (0, -96), w0, w1, "#5A6A92", 970 + i, wline=4.5, shade=0.2)]
    if i == 0:  # feathery ruff at base
        o.append(shape([(-34, 10), (-22, -30), (-6, -10), (4, -40), (14, -12), (30, -34), (36, 12), (0, 30)], UMBER,
                       seed=975, w=4, shade=0.2, hi=0.1))
        if hero:  # the Chief's red neckerchief, knotted at the front
            o.append(shape([(-40, -60), (42, -68), (46, -30), (-38, -22)], BRICK, seed=1971, w=4.5, shade=0.2, hi=0.15,
                           tex="dots", tex_n=6))
            o.append(shape([(30, -54), (96, -40), (88, 4), (34, -28)], BRICK, seed=1972, w=4.5, shade=0.25, hi=0.1))
            o.append(shape([(30, -50), (80, -12), (58, 18), (28, -24)], BRICK, seed=1974, w=4, shade=0.3, hi=0.1))
            o.append(shape(ellipse_pts(34, -44, 15, 14, n=8), BRICK, seed=1973, w=3.5, shade=0.3, hi=0.2))
    return "".join(o)


@lru_cache(None)
def emu_leg(part):
    if part == "shin":   # feathered thigh-shin
        return tube((0, 0), (0, 150), 34, 20, LEG_GREY, 980, wline=4.5, shade=0.2, tex="ticks")
    if part == "tars":
        s = tube((0, 0), (0, 150), 18, 14, LEG_GREY, 981, wline=4, shade=0.2)
        for k in range(5):
            s += ink([(-7, 20 + k * 24), (7, 24 + k * 24)], w=2, seed=982 + k)
        return s
    o = []
    for k, (dx, dy) in enumerate(((54, 6), (44, 16), (30, 22))):
        o.append(tube((0, 0), (dx, dy), 14, 9, LEG_GREY, 990 + k, wline=3.5, shade=0.2))
        o.append(ink([(dx, dy), (dx + 10, dy + 4)], w=4, seed=995 + k, taper=(0.1, 0.9)))
    return "".join(o)


@lru_cache(None)
def emu_rig(seed=0, war=False, hero=False):
    heads = {e: emu_head(e, seed, hero) for e in EMU_EXPRS}
    heads["_"] = heads["stare"]
    head = Part("ehead", heads)
    n3 = Part("n3", emu_neck(2), [(head, (0, -88), False)])
    n2 = Part("n2", emu_neck(1), [(n3, (0, -92), False)])
    n1 = Part("n1", emu_neck(0, hero), [(n2, (0, -92), False)])
    feet = [Part("foot_f", emu_leg("foot")), Part("foot_b", emu_leg("foot"))]
    tars_f = Part("tars_f", emu_leg("tars"), [(feet[0], (0, 150), False)])
    tars_b = Part("tars_b", emu_leg("tars"), [(feet[1], (0, 150), False)])
    shin_f = Part("shin_f", emu_leg("shin"), [(tars_f, (0, 150), False)])
    shin_b = Part("shin_b", emu_leg("shin"), [(tars_b, (0, 150), False)])
    body = Part("ebody", emu_body(1 if hero else seed % 3, war), [
        (shin_b, (-10, 50), True),
        (shin_f, (40, 56), True),
        (n1, (112, -70), True),
    ])
    return body


def emu_walk(phase, speed=1.0, base=None):
    """Pose dict for a walk/run cycle. speed 0 = idle, 1 = walk, 2 = sprint.
    Bird-style head pump: the neck pushes forward on each step while the head stays level."""
    p = dict(base or {})
    a = 26 * min(speed, 2.2)
    for side, off in (("f", 0.0), ("b", np.pi)):
        ph = phase + off
        p["shin_" + side] = a * np.sin(ph)
        p["tars_" + side] = -18 - a * 0.9 * max(0, np.sin(ph + 1.3))
        p["foot_" + side] = -p["shin_" + side] - p["tars_" + side] + 8 * np.sin(ph + 0.4)
    p["ebody_dy"] = -abs(np.sin(phase)) * 12 * speed
    p["ebody_rot"] = 3 * np.sin(phase * 2) * min(speed, 1.5)
    lean = min(speed, 2.2)
    pump = np.sin(phase * 2) * (9 + 3 * lean)
    p.setdefault("n1", 18 + 14 * lean)
    p["n1"] += pump
    p.setdefault("n2", -6 + 4 * lean)
    p.setdefault("n3", -12 - 6 * lean)
    p["n3"] -= pump * 0.4
    p.setdefault("ehead", -10 - 8 * lean)
    p["ehead"] -= pump * 0.6
    return p


def emu_idle(t, seed=0, base=None):
    p = dict(base or {})
    j = np.sin(t * 2.1 + seed) * 3
    p.setdefault("n1", 8)
    p.setdefault("n2", -2)
    p.setdefault("n3", -6)
    p.setdefault("ehead", -4)
    p["n1"] += j
    p["n3"] += np.sin(t * 1.3 + seed * 2) * 4
    p["ehead"] += np.sin(t * 3.0 + seed) * 3
    for s in ("f", "b"):
        p.setdefault("shin_" + s, 6 if s == "f" else -6)
        p.setdefault("tars_" + s, -12)
        p.setdefault("foot_" + s, 6)
    return p


def _rot(a, v):
    r = np.radians(a)
    return np.array([v[0] * np.cos(r) - v[1] * np.sin(r), v[0] * np.sin(r) + v[1] * np.cos(r)])


def emu_head_frame(pose):
    """Forward kinematics down the neck chain -> (x, y, angle, scale) of the head
    in body coordinates (before ebody_dy), so props sit exactly on it."""
    a1, a2, a3, a4 = (pose.get(k, 0) for k in ("n1", "n2", "n3", "ehead"))
    s1 = pose.get("n1_s", 1.0)
    p = np.array([0.0, -88.0])
    p = np.array([0.0, -92.0]) + _rot(a3, p)
    p = np.array([0.0, -92.0]) + _rot(a2, p)
    p = np.array([112.0, -70.0]) + _rot(a1, p * s1)
    return p[0], p[1], a1 + a2 + a3 + a4, pose.get("ehead_s", 1.55) * s1


def emu_beak_tip(pose):
    hx, hy, ha, hs = emu_head_frame(pose)
    v = _rot(ha, np.array([92.0, -12.0]) * hs)
    return hx + v[0], hy + v[1] + pose.get("ebody_dy", 0)


def emu_vary(pose, seed, hero=False):
    """Per-bird proportions so a crowd stops looking cloned."""
    pose = dict(pose)
    if hero:
        pose.setdefault("n1_s", 1.1)
        pose.setdefault("ehead_s", 1.62)
        return pose
    rv = np.random.default_rng(seed * 7919 + 17)
    pose.setdefault("n1_s", rv.uniform(0.86, 1.14))
    pose.setdefault("ehead_s", rv.uniform(1.38, 1.68))
    ls = rv.uniform(0.9, 1.1)
    for k in ("shin_f", "shin_b"):
        pose.setdefault(k + "_s", ls)
    pose["ebody_dy"] = pose.get("ebody_dy", 0) - 320 * (ls - 1)
    return pose


def emu(pose, expr="stare", seed=0, war=False, head_extra=None, hero=False):
    pose = emu_vary(pose, seed, hero)
    pose.setdefault("ehead_s", 1.55)
    v = {"ehead": expr}
    body = emu_rig(0 if hero else seed % 5, war, hero)
    svg = body.render(pose, v)
    if head_extra:
        hx, hy, ha, hs = emu_head_frame(pose)
        svg += g(head_extra, hx, hy, ha, hs)
    return g(svg, 0, pose.get("ebody_dy", 0), pose.get("ebody_rot", 0))


# =================================================================== IK
def reach(rig, side, target, bend=1.0):
    """Two-bone IK: angles for arm_<side>/fore_<side> so the hand lands on `target`
    (torso-local coords). bend=+1/-1 picks the elbow direction."""
    m = rig.meta
    sx, sy = m["sh_" + side]
    L1, L2 = m["up"], m["fore"] + 20
    dx, dy = target[0] - sx, target[1] - sy
    d = float(np.clip(np.hypot(dx, dy), abs(L1 - L2) + 1, L1 + L2 - 1))
    base = np.degrees(np.arctan2(-dx, dy))
    A = np.degrees(np.arccos(np.clip((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)))
    B = 180 - np.degrees(np.arccos(np.clip((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)))
    return {"arm_" + side: base + bend * A, "fore_" + side: -bend * B}


def world_to_local(wx, wy, x, y, s, flip=False, sy=None):
    sy = s if sy is None else sy
    return ((wx - x) / (-s if flip else s), (wy - y) / sy)


def person(rig, pose, expr="smug", hand=None):
    v = {"head": expr}
    if hand:
        v["hand"] = hand
    return rig.render(pose, v)
