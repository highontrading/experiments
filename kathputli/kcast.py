"""KATHPUTLI - cast and puppets.

CHHOTI (12)   - two oiled plaits, kohl eyes, indigo odhni, turmeric choli, lac-red lehenga. 7 expressions.
DADI          - deep wrinkles, silver nose ring, white shawl over grey hair. 5 expressions.
MUNNA (7)     - shaved head with a tuft, big ears, turmeric kurta.
GANGA         - the water-carrier: red odhni over her head, silver hoops.
THE SUTRADHAR - the puppeteer: towering striped turban, long white beard, face lost in lamp glare.
PUPPETS       - kathputli: carved wooden heads with painted almond eyes, no legs, a long flared skirt,
                strings from head and hands up into the dark. puppet(kind, ...) draws one hanging puppet.
Head drawings use the engine conventions: origin at the neck, head up to y ~ -240.
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, WOOD, tone
from chars import human, eye, brow, tube
from cast import mouth

HAIR = "#2D1F16"
HAIR_HI = "#4A3426"
GREY = "#BCA77E"
KOHL = INK


def kohl_eye(cx, cy, s, kind, seed):
    """engine eye + a heavy kohl line under it and a tapered flick"""
    o = [eye(cx, cy, s, kind, seed, lid=SKIN)]
    if kind not in ("closed", "happy"):
        rx = 13 * s if kind != "wide" else 17 * s
        ry = 11 * s if kind != "wide" else 17 * s
        o.append(ink([(cx - rx - 2 * s, cy + 2 * s), (cx, cy + ry + 2 * s), (cx + rx + 2 * s, cy + 1 * s),
                      (cx + rx + 9 * s, cy - 5 * s)], w=3.6 * s, seed=seed + 7, taper=(0.15, 0.5), color=KOHL))
    return "".join(o)


def wrinkles(pts_list, seed, w=2.2, col=None):
    return "".join(ink(p, w=w, seed=seed + k, taper=(0.35, 0.35), color=col or tone(SKIN)[1] if col is None else col)
                   for k, p in enumerate(pts_list))


# =============================================================================== CHHOTI
CHHOTI_EXPR = {  # eye, brows (l, r), lift, mouth
    "calm": ("hood", (4, -4), 0, "flat"),
    "curious": ("side", (-8, 10), -4, "flat"),
    "wary": ("narrow", (10, -12), 2, "wobble"),
    "terror": ("wide", (-16, 16), -12, "scream"),
    "shock": ("wide", (-12, 12), -10, "o"),
    "resolve": ("narrow", (14, -14), 4, "flat"),
    "grief": ("sad", (-18, 18), -6, "frown"),
}


def plait(x0, y0, n, seed, dx=2.0, step=30):
    o = []
    for k in range(n):
        o.append(shape(ellipse_pts(x0 + k * dx, y0 + k * step, 19 - k * 0.6, 18, n=9), HAIR, seed=seed + k, w=3.4,
                       shade=0.2, hi=0.18))
        o.append(ink([(x0 + k * dx - 13, y0 + k * step - 6), (x0 + k * dx + 1, y0 + k * step + 7),
                      (x0 + k * dx + 13, y0 + k * step - 3)], w=1.8, seed=seed + 40 + k, color=HAIR_HI))
    # lac-red tassel (paranda)
    yb = y0 + n * step - 6
    xb = x0 + n * dx
    o.append(shape([(xb - 10, yb), (xb + 10, yb), (xb + 14, yb + 34), (xb, yb + 26), (xb - 14, yb + 36)], BRICK,
                   seed=seed + 80, w=2.6, shade=0.2, hi=0.2))
    o.append(shape(ellipse_pts(xb, yb + 2, 9, 7, n=8), OCHRE, seed=seed + 81, w=2, shade=0.2, hi=0.3))
    return "".join(o)


@lru_cache(None)
def odhni_back(seed=4400, col=TEAL):
    """the veil hanging behind the head and down the back (drawn behind the head)"""
    o = [shape([(-136, -150), (-112, -246), (0, -278), (116, -246), (138, -146), (150, -10), (136, 30), (-138, 34),
                (-152, -10)], col, seed=seed, w=5, shade=0.18, hi=0.08, tex="ticks", tex_n=8)]
    for k, x in enumerate((-124, 124)):
        o.append(ink([(x * 0.98, -150), (x * 1.06, -60), (x * 1.1, 20)], w=2.2, seed=seed + 5 + k, color=tone(col)[1]))
    o.append(ink([(-150, -6), (-138, 32), (138, 28), (150, -10)], w=8, seed=seed + 12, color=OCHRE, taper=(0.05, 0.05)))
    return "".join(o)


@lru_cache(None)
def odhni_front(seed=4450, col=TEAL):
    """the veil edge framing the face (drawn over the hair)"""
    o = [shape([(-148, -146), (-118, -246), (0, -280), (124, -246), (150, -140), (122, -150), (100, -214), (0, -246),
                (-96, -214), (-122, -150)], col, seed=seed, w=4.5, shade=0.2, hi=0.12, tex="dots", tex_n=12)]
    o.append(ink([(-140, -140), (-112, -236), (0, -272), (116, -238), (144, -136)], w=6, seed=seed + 3, color=OCHRE,
                 taper=(0.05, 0.05)))
    return "".join(o)


@lru_cache(None)
def chhoti_head(expr):
    ek, (bl, br), lift, mk = CHHOTI_EXPR[expr]
    o = [odhni_back()]
    o.append(plait(-104, -70, 5, 4300))                      # back plait
    o.append(shape(ellipse_pts(-104, -118, 20, 28, n=10), SKIN, seed=4305, w=4, shade=0.22, hi=0.05))   # ear
    o.append(shape(ellipse_pts(-104, -86, 6, 6, n=8), OCHRE, seed=4306, w=1.6, shade=0.2, hi=0.3))    # earring
    hp = [(-90, -196), (0, -216), (88, -194), (114, -118), (104, -46), (66, 6), (0, 20), (-66, 6), (-106, -48), (-114, -128)]
    o.append(shape(hp, SKIN, seed=4310, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=10))
    # hair: centre parting, oiled and flat
    o.append(shape([(-114, -118), (-104, -202), (-4, -236), (100, -206), (116, -128), (96, -150), (70, -186), (6, -200),
                    (-2, -206), (-60, -190), (-96, -150)], HAIR, seed=4320, w=5, shade=0.16, hi=0.2, tex="ticks", tex_n=6))
    o.append(ink([(-2, -232), (0, -200)], w=2.6, seed=4321, color="#4A3426"))
    for k in range(6):
        sx = -1 if k < 3 else 1
        j = k % 3
        o.append(ink([(sx * (10 + j * 16), -228 + j * 3), (sx * (40 + j * 22), -210 + j * 2), (sx * (70 + j * 14), -176 + j * 6)],
                     w=1.8, seed=4330 + k, color=HAIR_HI, taper=(0.3, 0.6)))
    o.append(odhni_front())
    o.append(kohl_eye(-24, -110, 1.25, ek, 4340))
    o.append(kohl_eye(52, -110, 1.12, ek, 4350))
    o.append(brow(-24, -148 + lift, bl, 4360, 0.72, HAIR))
    o.append(brow(52, -148 + lift, br, 4361, 0.68, HAIR))
    o.append(shape(ellipse_pts(18, -72, 14, 11, n=8), SKIN, seed=4370, w=3.5, shade=0.25, hi=0.2))
    o.append(dot(30, -70, 2.6, OCHRE))                       # tiny nose stud
    o.append(mouth(mk, 16, -28, 0.95, 4380))
    o.append("".join(dot(78 + k * 5, -66 + k * 4, 3, "#A0503A") for k in range(4)))   # warm cheek ticks
    o.append(plait(92, -50, 5, 4390, dx=3))                  # front plait over the shoulder
    return "".join(o)


@lru_cache(None)
def chhoti_rig():
    heads = {e: chhoti_head(e) for e in CHHOTI_EXPR}
    heads["_"] = heads["calm"]
    r = human(heads, dict(w=72, h=180, belly=4, top=OCHRE, seed=4400, leg=100, arm=86, tunic=False, pants=SKIN,
                          puttee=SKIN, leg_w=28, arm_w=30, skirt=112, skirt_col=BRICK, pattern="sprig"))
    return r


@lru_cache(None)
def lehenga_border(W=72, sk=112):
    """turmeric band + mirror dots along the skirt hem (torso-local)"""
    o = [ink([(-W * 1.16, sk * 0.9), (-W * 0.55, sk * 0.98), (0, sk * 0.93), (W * 0.55, sk * 0.99), (W * 1.2, sk * 0.94)],
             w=12, seed=4410, color=OCHRE, taper=(0.03, 0.03))]
    for k in range(9):
        x = -W * 1.0 + k * W * 0.25
        o.append(dot(x, sk * 0.86 + 4 * np.sin(k), 4, tone(PAPER)[2]))
    return "".join(o)


# =============================================================================== DADI
DADI_EXPR = {
    "stern": ("narrow", (14, -14), 4, "frown"),
    "guarded": ("side", (6, -10), 0, "flat"),
    "haunted": ("wide", (-14, 14), -8, "wobble"),
    "tender": ("sad", (-6, 6), -2, "smile"),
    "broken": ("sad", (-20, 20), -6, "o"),
}


@lru_cache(None)
def dadi_head(expr):
    ek, (bl, br), lift, mk = DADI_EXPR[expr]
    o = []
    # white shawl behind
    o.append(shape([(-146, -140), (-122, -256), (0, -290), (128, -256), (148, -132), (160, 0), (140, 40), (-140, 44),
                    (-162, 0)], PAPER, seed=4600, w=5, shade=0.2, hi=0.06, tex="ticks", tex_n=10))
    for k, x in enumerate((-132, 132)):
        o.append(ink([(x * 0.98, -140), (x * 1.05, -40), (x * 1.08, 30)], w=2.2, seed=4605 + k, color=tone(PAPER)[1]))
    hp = [(-92, -186), (0, -210), (90, -186), (112, -112), (100, -40), (62, 10), (0, 26), (-62, 10), (-102, -42), (-112, -120)]
    o.append(shape(hp, SKIN, seed=4610, w=5.5, shade=0.15, hi=0.06, tex="dots", tex_n=16))
    # grey hair under the shawl
    o.append(shape([(-112, -120), (-100, -196), (0, -226), (98, -198), (114, -126), (90, -160), (0, -190), (-90, -160)],
                   GREY, seed=4620, w=4.5, shade=0.2, hi=0.15, tex="ticks", tex_n=6))
    o.append(ink([(0, -222), (2, -192)], w=2.2, seed=4621, color=tone(GREY)[1]))
    # deep wrinkles: forehead, crow's feet, nasolabial folds, chin
    W = tone(SKIN)[1]
    for k in range(3):
        o.append(ink([(-50 + k * 6, -176 + k * 11), (0, -180 + k * 11), (52 - k * 6, -175 + k * 11)], w=2.2, seed=4630 + k,
                     taper=(0.3, 0.3), color=W))
    for sx, ex in ((-1, -24), (1, 52)):
        for k in range(3):
            x = ex + sx * 30
            o.append(ink([(x, -116 + k * 8), (x + sx * 14, -122 + k * 12)], w=1.8, seed=4640 + k + (sx > 0) * 5, color=W,
                         taper=(0.2, 0.6)))
    o.append(ink([(-6, -62), (-24, -30), (-18, -6)], w=2.6, seed=4650, color=W))
    o.append(ink([(48, -62), (62, -30), (54, -4)], w=2.6, seed=4651, color=W))
    o.append(ink([(-6, 10), (18, 14), (40, 8)], w=2, seed=4652, color=W))
    o.append(eye(-24, -112, 1.1, ek, 4660, lid=SKIN))
    o.append(eye(52, -112, 1.0, ek, 4662, lid=SKIN))
    o.append(brow(-24, -146 + lift, bl, 4664, 0.7, GREY))
    o.append(brow(52, -146 + lift, br, 4665, 0.66, GREY))
    o.append(shape([(10, -96), (30, -54), (36, -46), (14, -44), (2, -52)], SKIN, seed=4670, w=3.5, shade=0.25, hi=0.15))
    # the silver nose ring
    ring = ellipse_pts(38, -36, 15, 17, n=14)
    o.append(ink(ring[2:] + ring[:1], w=3.4, seed=4672, color=tone(PAPER)[2]))
    o.append(ink(ring[2:] + ring[:1], w=1.2, seed=4673, color=tone(PAPER)[1]))
    o.append(dot(46, -22, 3.4, tone(PAPER)[2]))
    o.append(mouth(mk, 16, -16, 0.85, 4680))
    # shawl edge framing the face
    o.append(shape([(-156, -136), (-124, -254), (0, -290), (130, -254), (158, -128), (130, -138), (108, -206), (0, -238),
                    (-104, -206), (-128, -138)], PAPER, seed=4690, w=4.5, shade=0.22, hi=0.12))
    o.append(ink([(-150, -132), (-120, -246), (0, -282), (124, -246), (152, -126)], w=4, seed=4692, color=BRICK,
                 taper=(0.05, 0.05)))
    return "".join(o)


@lru_cache(None)
def dadi_rig():
    heads = {e: dadi_head(e) for e in DADI_EXPR}
    heads["_"] = heads["guarded"]
    return human(heads, dict(w=84, h=210, belly=10, top=PAPER, seed=4700, leg=120, arm=96, tunic=False, pants=SKIN,
                             puttee=SKIN, leg_w=34, arm_w=34, skirt=140, skirt_col=TEAL, pattern="floral"))


# =============================================================================== MUNNA
MUNNA_EXPR = {"calm": ("hood", "smile"), "scared": ("tiny", "wobble"), "shock": ("wide", "o"),
              "secret": ("side", "smile"), "sleep": ("closed", "flat")}


@lru_cache(None)
def munna_head(expr):
    ek, mk = MUNNA_EXPR[expr]
    o = []
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * 102, -98, 30, 38, n=10), SKIN, seed=4801 + sx, w=4, shade=0.2, hi=0.08))
    hp = [(-88, -176), (0, -198), (88, -176), (106, -98), (94, -28), (48, 10), (-48, 10), (-94, -28), (-106, -98)]
    o.append(shape(hp, SKIN, seed=4803, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=8))
    o.append(shape([(-96, -120), (-84, -180), (0, -204), (86, -182), (98, -124), (40, -160), (-30, -160)], "#4A3426",
                   seed=4804, w=0, outline=False, shade=0, hi=0).replace('fill="#4A3426"', 'fill="#4A3426" fill-opacity="0.45"', 1))
    for k in range(18):   # stubble dots
        a = -2.6 + k * 0.13
        o.append(dot(np.cos(a) * 80, -110 + np.sin(a) * 80, 1.8, HAIR))
    o.append(ink([(0, -196), (12, -246), (34, -262), (40, -240)], w=8, seed=4805, color=HAIR, taper=(0.1, 0.6)))  # tuft
    o.append(eye(-24, -98, 1.15, ek, 4810, lid=SKIN))
    o.append(eye(44, -98, 1.05, ek, 4812, lid=SKIN))
    o.append(brow(-24, -134, 0, 4814, 0.6, HAIR))
    o.append(brow(44, -134, 0, 4815, 0.56, HAIR))
    o.append(shape(ellipse_pts(10, -62, 13, 10, n=8), SKIN, seed=4816, w=3.5, shade=0.25, hi=0.2))
    o.append(mouth(mk, 10, -28, 0.85, 4817))
    o.append(ink([(-30, 8), (0, 18), (30, 8)], w=4, seed=4818, color=INK))   # black thread with a tiny amulet
    o.append(shape(ellipse_pts(0, 22, 7, 9, n=8), OCHRE, seed=4819, w=2, shade=0.2, hi=0.3))
    return "".join(o)


@lru_cache(None)
def munna_rig():
    heads = {e: munna_head(e) for e in MUNNA_EXPR}
    heads["_"] = heads["calm"]
    return human(heads, dict(w=62, h=146, belly=10, top=OCHRE, seed=4900, leg=78, arm=68, tunic=False, pants=PAPER,
                             puttee=PAPER, leg_w=30, arm_w=28))


# =============================================================================== GANGA
GANGA_EXPR = {"calm": ("hood", (4, -4), 0, "flat"), "smile": ("happy", (4, -4), 0, "smile"),
              "worried": ("sad", (-12, 12), -4, "wobble")}


@lru_cache(None)
def ganga_head(expr):
    ek, (bl, br), lift, mk = GANGA_EXPR[expr]
    o = [odhni_back(5000, BRICK)]
    hp = [(-92, -192), (0, -214), (90, -190), (112, -116), (102, -44), (64, 8), (0, 22), (-64, 8), (-104, -46), (-112, -124)]
    o.append(shape(hp, SKIN, seed=5010, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=10))
    o.append(shape([(-112, -120), (-100, -200), (0, -232), (98, -202), (114, -126), (92, -154), (0, -200), (-92, -154)],
                   HAIR, seed=5020, w=5, shade=0.16, hi=0.2))
    o.append(odhni_front(5030, BRICK))
    o.append(kohl_eye(-24, -110, 1.2, ek, 5040))
    o.append(kohl_eye(52, -110, 1.08, ek, 5050))
    o.append(brow(-24, -148 + lift, bl, 5060, 0.7, HAIR))
    o.append(brow(52, -148 + lift, br, 5061, 0.66, HAIR))
    o.append(shape(ellipse_pts(18, -72, 14, 11, n=8), SKIN, seed=5070, w=3.5, shade=0.25, hi=0.2))
    o.append(mouth(mk, 16, -28, 0.95, 5080))
    for sx in (-1, 1):   # silver hoops
        ring = ellipse_pts(sx * 106, -64, 14, 18, n=12)
        o.append(ink(ring + ring[:1], w=3.4, seed=5090 + sx, color=tone(PAPER)[2]))
    return "".join(o)


@lru_cache(None)
def ganga_rig():
    heads = {e: ganga_head(e) for e in GANGA_EXPR}
    heads["_"] = heads["calm"]
    return human(heads, dict(w=80, h=200, belly=6, top=TEAL, seed=5100, leg=116, arm=94, tunic=False, pants=SKIN,
                             puttee=SKIN, leg_w=32, arm_w=32, skirt=136, skirt_col=OCHRE, pattern="floral"))


# =============================================================================== THE SUTRADHAR
@lru_cache(None)
def turban(seed=5200, scale=1.0):
    """tall Rajasthani pagri: lac red wound with turmeric bands, a tail hanging behind"""
    s = scale
    o = [shape([(-100 * s, -150 * s), (-120 * s, -260 * s), (-60 * s, -360 * s), (40 * s, -380 * s), (120 * s, -300 * s),
                (118 * s, -170 * s), (0, -140 * s)], BRICK, seed=seed, w=5.5, shade=0.18, hi=0.1, tex="ticks", tex_n=10)]
    for k in range(5):   # wraps
        y = -170 - k * 40
        o.append(ink([(-112 * s, (y + 10) * s), (-20 * s, (y - 18) * s), (116 * s, (y - 6 - k * 4) * s)],
                     w=(8 if k % 2 else 4) * s, seed=seed + 10 + k, color=OCHRE if k % 2 else tone(BRICK)[1],
                     taper=(0.1, 0.1)))
    o.append(shape([(-100 * s, -200 * s), (-150 * s, -120 * s), (-170 * s, 40 * s), (-136 * s, 50 * s),
                    (-120 * s, -110 * s)], BRICK, seed=seed + 30, w=4, shade=0.2, hi=0.1))   # tail
    o.append(shape(ellipse_pts(50 * s, -330 * s, 12 * s, 16 * s, n=8), OCHRE, seed=seed + 31, w=2.6, shade=0.2,
                   hi=0.3))                                                                       # brass brooch
    return "".join(o)


@lru_cache(None)
def sutradhar_head(expr="glare"):
    """face lost in glare: only the beard, the turban and two dark eye-hollows read"""
    o = []
    hp = [(-96, -170), (0, -190), (92, -170), (110, -100), (100, -30), (0, 4), (-100, -30), (-110, -100)]
    o.append(shape(hp, SKIN, seed=5300, w=5, shade=0.14, hi=0.06))
    # long white beard and moustache curling up
    beard = [(-100, -60), (-70, 0), (-54, 120), (-20, 230), (0, 280), (24, 228), (56, 120), (74, 0), (102, -60),
             (60, -36), (0, -30), (-60, -36)]
    o.append(shape(beard, PAPER, seed=5310, w=5, shade=0.2, hi=0.08, tex="ticks", tex_n=18))
    for k in range(7):
        x = -50 + k * 16
        o.append(ink([(x, -20), (x * 0.8, 100), (x * 0.4, 220)], w=1.8, seed=5320 + k, color=tone(PAPER)[1]))
    for sx in (-1, 1):
        o.append(ink([(10 * sx, -52), (60 * sx, -60), (92 * sx, -84), (104 * sx, -108)], w=10, seed=5330 + sx,
                     color=PAPER, taper=(0.2, 0.7)))
        o.append(ink([(10 * sx, -50), (60 * sx, -56), (92 * sx, -80)], w=2, seed=5332 + sx, color=tone(PAPER)[1]))
    if expr == "glare":
        # eye hollows: deep, no pupils
        for ex in (-30, 42):
            o.append(shape(ellipse_pts(ex, -110, 22, 12, n=10), "#2D1F16", seed=5340 + ex, w=2.4, shade=0, hi=0))
        # the lamp glare swallowing the face
        o.append(shape(ellipse_pts(10, -100, 120, 96, n=18, lump=0.06, seed=3), tone(PAPER)[2], seed=5350, w=0,
                       outline=False, shade=0, hi=0).replace(f'fill="{tone(PAPER)[2]}"',
                                                              f'fill="{tone(PAPER)[2]}" fill-opacity="0.55"', 1))
        for ex in (-30, 42):
            o.append(dot(ex, -110, 5, INK))
    else:   # "seen": rare close look, the eyes are carved wood
        for ex in (-30, 42):
            o.append(shape(ellipse_pts(ex, -110, 20, 11, n=10), PAPER, seed=5360 + ex, w=3, shade=0.1, hi=0))
            o.append(dot(ex + 4, -110, 7, INK))
        o.append(ink([(-60, -160), (-10, -150)], w=6, seed=5370, color=GREY))
        o.append(ink([(20, -150), (72, -162)], w=6, seed=5371, color=GREY))
        o.append(ink([(-40, -136), (-36, -84)], w=1.6, seed=5372, color=tone(WOOD)[1]))   # a wood-grain crack
    o.append(turban())
    return "".join(o)


@lru_cache(None)
def sutradhar_rig():
    heads = {"glare": sutradhar_head("glare"), "seen": sutradhar_head("seen")}
    heads["_"] = heads["glare"]
    return human(heads, dict(w=92, h=290, belly=4, top=PAPER, seed=5400, leg=170, arm=150, tunic=False, pants=PAPER,
                             puttee=PAPER, leg_w=40, arm_w=34, skirt=210, skirt_col=PAPER))


@lru_cache(None)
def long_hand(seed=5450):
    """the Sutradhar's hand: impossibly long fingers, wrist at origin, fingers pointing down"""
    o = [shape([(-20, -8), (0, -14), (20, -8), (22, 16), (-22, 16)], SKIN, seed=seed, w=3, shade=0.2, hi=0.08)]
    for k, x in enumerate((-15, -5, 5, 15)):
        L = (58, 72, 70, 52)[k]
        o.append(tube((x, 14), (x * 1.5, 14 + L), 7, 4.5, SKIN, seed + 1 + k, wline=2.0, shade=0.15))
        o.append(ink([(x * 1.2 - 3, 14 + L * 0.5), (x * 1.2 + 3, 14 + L * 0.5)], w=1.2, seed=seed + 9 + k))
    o.append(tube((-18, 0), (-40, 34), 9, 6, SKIN, seed + 8, wline=2.0, shade=0.15))
    return "".join(o)


# =============================================================================== PUPPETS
PUPPET_KINDS = {
    #          headdress, face skin, costume, skirt, moustache, eyes
    "ganga":  ("odhni", WOOD, TEAL, OCHRE, False, "painted"),
    "chhoti": ("plaits", WOOD, OCHRE, BRICK, False, "blank"),
    "chhoti_eye": ("plaits", WOOD, OCHRE, BRICK, False, "one"),
    "king":   ("turban", WOOD, BRICK, OCHRE, True, "painted"),
    "man":    ("turban", WOOD, PAPER, TEAL, True, "painted"),
    "woman":  ("odhni", WOOD, BRICK, TEAL, False, "painted"),
    "dancer": ("odhni", WOOD, OCHRE, BRICK, False, "painted"),
    # the series' own puppets: one per villager taken, and Chhoti's being finished show by show
    "chhoti_brow": ("plaits", WOOD, OCHRE, BRICK, False, "brow"),     # show 2: one eyebrow painted
    "chhoti_both": ("plaits", WOOD, OCHRE, BRICK, False, "painted"),  # show 9: both eyes
    "potter":  ("turban", WOOD, "#8A5A3A", OCHRE, True, "painted"),
    "headwife": ("odhni", WOOD, "#6A3A6E", OCHRE, False, "painted"),
    "vikram":  ("bare", WOOD, TEAL, PAPER, True, "painted"),
    "dadi":    ("odhni", WOOD, PAPER, "#3A5A6A", False, "painted"),
    "munna":   ("bare", WOOD, OCHRE, TEAL, False, "painted"),
    "sutradhar": ("turban", WOOD, PAPER, PAPER, True, "painted"),
}
ODHNI_COL = {"dadi": PAPER, "headwife": OCHRE}
NOSE_RING = {"dadi"}


@lru_cache(None)
def puppet_head(kind, seed=6000):
    hd, skin, cost, skirt, tache, eyes = PUPPET_KINDS[kind]
    o = []
    if hd == "odhni":
        o.append(shape([(-80, -40), (-70, -150), (0, -176), (72, -150), (82, -40), (100, 80), (-100, 80)],
                       ODHNI_COL.get(kind, BRICK if cost != BRICK else TEAL), seed=seed, w=4, shade=0.18, hi=0.1,
                       tex="dots", tex_n=10))
    if hd == "plaits":
        for sx in (-1, 1):
            for k in range(4):
                o.append(shape(ellipse_pts(sx * 62, -40 + k * 26, 13, 13, n=8), INK, seed=seed + 10 + k + sx, w=2.6,
                               shade=0.2, hi=0.2))
            o.append(shape([(sx * 62 - 8, 66), (sx * 62 + 8, 66), (sx * 62, 90)], BRICK, seed=seed + 19 + sx, w=2,
                           shade=0, hi=0.2))
    # carved, slightly elongated wooden face with a pointed chin
    fp = [(-56, -110), (0, -128), (56, -110), (64, -50), (40, 20), (0, 46), (-40, 20), (-64, -50)]
    o.append(shape(fp, skin, seed=seed + 1, w=4.5, shade=0.18, hi=0.12, tex="ticks", tex_n=5))
    o.append(ink([(30, -120), (40, -60), (34, 0)], w=1.4, seed=seed + 2, color=tone(skin)[1]))   # wood grain
    # painted almond eyes, black outline, arched brows meeting the temples
    for sx in (-1, 1):
        cx = sx * 26
        al = [(cx - 22, -62), (cx - 6, -74), (cx + 18, -70), (cx + 24 * sx * 0 + 26, -62), (cx + 4, -54), (cx - 14, -56)]
        al = [(cx - 22, -62), (cx - 4, -74), (cx + 16, -70), (cx + 24, -60), (cx + 4, -54), (cx - 14, -56)]
        if sx < 0:
            al = [(2 * cx - x, y) for x, y in al]
        o.append(shape(al, PAPER, seed=seed + 30 + sx, w=3.8, shade=0, hi=0))
        if eyes == "painted" or (eyes == "one" and sx < 0):
            o.append(dot(cx + 3, -63, 7, INK))
            o.append(dot(cx + 1, -65, 2, PAPER))
        if eyes != "blank" and (eyes != "brow" or sx < 0):
            o.append(ink([(cx - 26 * sx * 0 - 24, -84), (cx, -92), (cx + 26, -84)] if sx > 0 else
                         [(cx + 24, -84), (cx, -92), (cx - 26, -84)], w=4, seed=seed + 40 + sx, taper=(0.2, 0.6)))
        if eyes not in ("blank", "brow"):
            o.append(ink([(cx + 22 * sx, -60), (cx + 38 * sx, -66)], w=2.6, seed=seed + 44 + sx, taper=(0.1, 0.8)))
    o.append(ink([(0, -60), (6, -30), (-2, -24)], w=2.4, seed=seed + 50))
    o.append(shape(ellipse_pts(0, -4, 12, 6, n=8), BRICK, seed=seed + 51, w=2, shade=0.2, hi=0.3))          # red lips
    o.append(dot(-36, -24, 6, BRICK) + dot(36, -24, 6, BRICK))                                               # cheek dots
    o.append(dot(0, -96, 4, BRICK))
    if kind in NOSE_RING:      # Dadi's silver nose ring
        o.append(ink([(14, -30), (26, -16), (16, -4), (6, -14)], w=3, seed=seed + 55, color="#D8D8E0", taper=(0, 0)))
        o.append(dot(16, -4, 4, "#F2F2F6"))
    if hd == "bare":
        o.append(shape([(-62, -70), (-60, -124), (0, -140), (60, -124), (62, -70), (36, -110), (0, -118), (-36, -110)],
                       INK, seed=seed + 92, w=3, shade=0.2, hi=0.3))
    if tache:
        for sx in (-1, 1):
            o.append(ink([(0, -16), (sx * 26, -18), (sx * 44, -34), (sx * 46, -46)], w=7, seed=seed + 60 + sx,
                         taper=(0.2, 0.8)))
    if hd == "turban":
        o.append(shape([(-66, -96), (-74, -150), (-30, -196), (40, -200), (78, -150), (70, -96), (0, -110)],
                       OCHRE if cost != OCHRE else BRICK, seed=seed + 70, w=4, shade=0.2, hi=0.12))
        for k in range(3):
            o.append(ink([(-70, -110 - k * 28), (0, -128 - k * 30), (72, -112 - k * 28)], w=3, seed=seed + 71 + k,
                         color=BRICK if cost != BRICK else OCHRE))
        o.append(shape([(60, -170), (90, -220), (80, -160)], PAPER, seed=seed + 75, w=2, shade=0, hi=0.2))   # plume
    if hd == "odhni":
        o.append(ink([(-70, -40), (-66, -148), (0, -172), (68, -148), (74, -40)], w=5, seed=seed + 80, color=OCHRE,
                     taper=(0.05, 0.05)))
    if hd == "plaits":
        o.append(shape([(-64, -60), (-58, -118), (0, -136), (58, -118), (64, -60), (40, -100), (0, -112), (-40, -100)],
                       INK, seed=seed + 90, w=3, shade=0.2, hi=0.25))
    return "".join(o)


@lru_cache(None)
def puppet_body(kind, seed=6100):
    hd, skin, cost, skirt, tache, eyes = PUPPET_KINDS[kind]
    o = []
    # long flared skirt (kathputli have no legs)
    sk = [(-46, 0), (46, 0), (90, 150), (130, 300), (60, 320), (0, 312), (-60, 322), (-132, 300), (-92, 150)]
    o.append(shape(sk, skirt, seed=seed, w=4.5, shade=0.18, hi=0.08, tex="ticks", tex_n=10))
    for k in range(5):
        x = -60 + k * 30
        o.append(ink([(x * 0.4, 10), (x * 1.6, 300)], w=2, seed=seed + 1 + k, color=tone(skirt)[1]))
    o.append(ink([(-132, 296), (-60, 318), (0, 308), (60, 316), (130, 296)], w=10, seed=seed + 8,
                 color=BRICK if skirt != BRICK else OCHRE, taper=(0.03, 0.03)))
    for k in range(9):
        o.append(dot(-110 + k * 27, 284 + 10 * np.sin(k), 3.6, tone(PAPER)[2]))   # mirror work
    # stiff padded torso
    o.append(shape([(-50, 4), (-56, -90), (-30, -124), (30, -124), (56, -90), (50, 4)], cost, seed=seed + 20, w=4.5,
                   shade=0.2, hi=0.1, tex="dots", tex_n=8))
    o.append(ink([(-40, -100), (0, -60), (40, -100)], w=6, seed=seed + 21, color=OCHRE if cost != OCHRE else BRICK))
    o.append(ink([(-50, 0), (50, 0)], w=7, seed=seed + 22, color=OCHRE if cost != OCHRE else BRICK))
    return "".join(o)


@lru_cache(None)
def puppet_arm(kind, seed):
    cost = PUPPET_KINDS[kind][2]
    return tube((0, 0), (0, 110), 26, 18, cost, seed, wline=3.4, bend=6) + \
        shape(ellipse_pts(0, 128, 13, 15, n=8), WOOD, seed=seed + 1, w=2.6, shade=0.2, hi=0.2)


def strings(points, top=-1400, seed=0, op=0.85):
    """thin strings from each attachment point straight up into the dark"""
    o = []
    for k, (x, y) in enumerate(points):
        o.append(ink([(x, y), (x + 2, (y + top) / 2), (x + 4, top)], w=1.6, seed=seed + k, color=tone(PAPER)[1],
                     taper=(0.0, 0.0), wobble=0.15, smooth=False, opacity=op))
    return "".join(o)


def puppet(kind, x, y, s=1.0, sway=0.0, arm_l=-10.0, arm_r=10.0, droop=0.0, slack=0.0, seed=0, string_top=-1500,
           show_strings=True, tilt=0.0):
    """One hanging kathputli. (x, y) = neck joint in world coords. sway = whole-body pendulum angle (deg),
    droop 0..1 = head falls forward/limp, slack 0..1 = strings go slack (puppet crumples)."""
    hd = g(puppet_head(kind, 6000 + seed * 7), 0, 6 * droop, tilt + 38 * droop * (1 if seed % 2 else -1))
    body = puppet_body(kind, 6100 + seed * 7)
    al = g(puppet_arm(kind, 6200 + seed * 7), -54, -112, arm_l + 30 * droop)
    ar = g(puppet_arm(kind, 6210 + seed * 7), 54, -112, arm_r - 30 * droop)
    crumple = 1 - 0.35 * slack
    inner = g(al + body + ar, 0, 128 + 0, 0, 1, crumple) + hd
    out = g(inner, x, y + 220 * slack * s, sway + 40 * slack * (1 if seed % 2 else -1), s)
    if not show_strings:
        return out
    rad = np.radians(sway)
    def w(px, py):
        return (x + s * (px * np.cos(rad) - py * np.sin(rad)), y + s * (px * np.sin(rad) + py * np.cos(rad)))
    pts = [w(0, -170)]
    ang_l, ang_r = np.radians(arm_l), np.radians(arm_r)
    pts.append(w(-54 - 128 * np.sin(ang_l), 16 + 128 * np.cos(ang_l)))
    pts.append(w(54 - 128 * np.sin(ang_r), 16 + 128 * np.cos(ang_r)))
    if slack > 0.05:   # slack strings hang in loops
        o = []
        for k, (px, py) in enumerate(pts):
            mid = (px + 40 * slack * (1 if k % 2 else -1), (py + string_top) / 2 + 160 * slack)
            o.append(ink([(px, py + 220 * slack * s), mid, (px + 6, string_top)], w=1.6, seed=7000 + seed * 5 + k,
                         color=tone(PAPER)[1], taper=(0, 0), wobble=0.3, opacity=0.85))
        return "".join(o) + out
    return strings(pts, string_top, 7000 + seed * 5) + out


def puppet_sway(t, seed=0, amp=4.0):
    return amp * np.sin(t * 1.7 + seed * 1.3) + amp * 0.4 * np.sin(t * 3.1 + seed)


# =============================================================================== villagers (crowd)
@lru_cache(None)
def villager_back(kind, seed):
    """a villager seen from behind, sitting on the sand (crowd at the show). Origin = seat."""
    rng = np.random.default_rng(seed)
    col = [BRICK, OCHRE, PAPER, TEAL][kind % 4]
    o = [shape([(-70, 0), (-76, -110), (-50, -170), (50, -170), (76, -110), (70, 0)], col, seed=seed, w=4.5, shade=0.2,
               hi=0.06, tex="ticks", tex_n=6)]
    o.append(shape(ellipse_pts(0, -226, 58, 64, n=12), SKIN, seed=seed + 1, w=4.5, shade=0.2, hi=0.06))
    if kind % 2 == 0:   # turban
        tc = [BRICK, OCHRE, PAPER][int(rng.integers(0, 3))]
        o.append(shape([(-64, -230), (-70, -290), (-20, -320), (40, -318), (70, -280), (64, -226), (0, -246)], tc,
                       seed=seed + 2, w=4, shade=0.2, hi=0.12))
        for k in range(3):
            o.append(ink([(-66, -244 - k * 22), (0, -262 - k * 22), (66, -246 - k * 22)], w=2.4, seed=seed + 3 + k,
                         color=tone(tc)[1]))
    else:               # veil
        vc = [TEAL, BRICK][int(rng.integers(0, 2))]
        o.append(shape([(-80, -150), (-70, -280), (0, -306), (70, -280), (80, -150), (90, -40), (-90, -40)], vc,
                       seed=seed + 2, w=4, shade=0.2, hi=0.1, tex="dots", tex_n=8))
        o.append(ink([(-86, -60), (0, -48), (86, -60)], w=5, seed=seed + 6, color=OCHRE))
    return "".join(o)


def clap(t, seed=0):
    """hands clapping above the crowd: returns svg of two hands meeting, origin between them"""
    p = abs(np.sin(t * 9 + seed))
    sep = 10 + 26 * p
    return (g(tube((0, 0), (0, 40), 18, 15, SKIN, 7500 + seed, wline=2.4), -sep, 0, 20) +
            g(tube((0, 0), (0, 40), 18, 15, SKIN, 7510 + seed, wline=2.4), sep, 0, -20))
