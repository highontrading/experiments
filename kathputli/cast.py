"""THE THIRTEENTH DOOR - cast.

JUNE (10)    - braids, freckles, nightgown. Our eyes. 7 expressions.
WALTER (Dad) - tall, thin, round glasses, bushy moustache, suspenders. Laughs too loud.
EDITH (Mom)  - bun with a grey streak, shawl, long dress. Knows more than she says.
PIP (6)      - cowlick, big ears, striped pyjamas, a one-eyed teddy.
THE CARPENTER - never seen in Door 1. Only an eye behind a keyhole.
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
from chars import human, eye, brow, tube, Part

HAIR = UMBER


def mouth(kind, x, y, s, seed):
    o = []
    if kind in ("o", "scream"):
        rx, ry = (14, 20) if kind == "o" else (20, 28)
        o.append(shape(ellipse_pts(x, y, rx * s, ry * s, n=10), "#3A1410", seed=seed, w=3.5 * s, shade=0, hi=0))
    elif kind == "grin":
        o.append(shape([(x - 34 * s, y - 6 * s), (x + 34 * s, y - 8 * s), (x + 22 * s, y + 14 * s), (x - 20 * s, y + 14 * s)],
                       "#3A1410", seed=seed, w=3.5 * s, shade=0, hi=0))
        o.append(shape([(x - 30 * s, y - 6 * s), (x + 30 * s, y - 8 * s), (x + 26 * s, y + 1 * s), (x - 26 * s, y + 2 * s)],
                       PAPER, seed=seed + 1, w=2 * s, shade=0.2, hi=0, smooth=False))
    elif kind == "frown":
        o.append(ink([(x - 18 * s, y + 6 * s), (x, y - 2 * s), (x + 18 * s, y + 6 * s)], w=3.6 * s, seed=seed))
    elif kind == "flat":
        o.append(ink([(x - 16 * s, y), (x + 16 * s, y + 1 * s)], w=3.4 * s, seed=seed))
    elif kind == "wobble":
        o.append(ink([(x - 18 * s, y), (x - 6 * s, y - 4 * s), (x + 6 * s, y + 3 * s), (x + 18 * s, y - 2 * s)], w=3.4 * s,
                     seed=seed))
    else:  # smile
        o.append(ink([(x - 18 * s, y - 2 * s), (x, y + 8 * s), (x + 18 * s, y - 3 * s)], w=3.6 * s, seed=seed))
    return "".join(o)


# ----------------------------------------------------------------------------- JUNE
JUNE_EXPR = {  # eye kind, brow angles (l, r), brow lift, mouth
    "calm": ("hood", (4, -4), 0, "smile"),
    "curious": ("side", (-8, 10), -4, "flat"),
    "shock": ("wide", (-14, 14), -10, "o"),
    "scared": ("tiny", (-20, 20), -8, "wobble"),
    "brave": ("narrow", (14, -14), 4, "flat"),
    "awe": ("wide", (-6, 6), -12, "o"),
    "sleep": ("closed", (2, -2), 0, "flat"),
}


@lru_cache(None)
def june_head(expr):
    ek, (bl, br), lift, mk = JUNE_EXPR[expr]
    o = []
    # back braid (behind head)
    for k in range(4):
        o.append(shape(ellipse_pts(-104 - k * 4, -86 + k * 34, 22, 20, n=9), HAIR, seed=3000 + k, w=3.5, shade=0.2, hi=0.1))
    o.append(shape(ellipse_pts(-106, -122, 22, 30, n=10), SKIN, seed=3005, w=4, shade=0.2, hi=0.05))  # ear
    hp = [(-90, -200), (0, -222), (88, -198), (116, -120), (108, -48), (70, 4), (0, 18), (-70, 4), (-110, -50), (-116, -130)]
    o.append(shape(hp, SKIN, seed=3010, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=10))
    o.append("".join(dot(20 + np.cos(k * 1.7) * 30, -62 + np.sin(k * 2.3) * 10, 2.6, tone(SKIN)[1]) for k in range(7)))
    o.append("".join(dot(-60 + np.cos(k * 1.3) * 16, -64 + np.sin(k * 2.1) * 8, 2.4, tone(SKIN)[1]) for k in range(5)))
    # hair cap + fringe
    o.append(shape([(-116, -120), (-104, -206), (0, -240), (98, -212), (118, -140), (92, -164), (60, -176), (30, -160),
                    (0, -178), (-40, -170), (-80, -186), (-100, -150)], HAIR, seed=3020, w=5, shade=0.18, hi=0.12,
                   tex="ticks", tex_n=8))
    o.append(ink([(-6, -236), (6, -196)], w=3, seed=3021))
    o.append(eye(-22, -112, 1.25, ek, 3030, lid=SKIN))
    o.append(eye(54, -112, 1.12, ek, 3040, lid=SKIN))
    o.append(brow(-22, -150 + lift, bl, 3050, 0.75, HAIR))
    o.append(brow(54, -150 + lift, br, 3051, 0.7, HAIR))
    o.append(shape(ellipse_pts(20, -74, 14, 11, n=8), SKIN, seed=3060, w=3.5, shade=0.25, hi=0.2))
    o.append(mouth(mk, 18, -28, 1.0, 3070))
    o.append("".join(dot(86 + k * 5, -70 + k * 4, 3, "#A0503A") for k in range(4)))
    # front braid with a blood-red ribbon
    for k in range(4):
        o.append(shape(ellipse_pts(92 + k * 3, -60 + k * 32, 20, 18, n=9), HAIR, seed=3080 + k, w=3.5, shade=0.2, hi=0.1))
    o.append(shape([(80, 70), (112, 66), (124, 92), (98, 86), (76, 96)], BRICK, seed=3090, w=3, shade=0.2, hi=0.15))
    # hair strands
    for k in range(9):
        x = -96 + k * 22
        o.append(ink([(x * 0.6, -228 + abs(x) * 0.1), (x * 0.9, -200), (x * 1.05, -160 + (k % 3) * 8)], w=1.8,
                     seed=3200 + k, color="#2E2018", taper=(0.3, 0.6)))
    for k in range(4):   # braid weave
        for sx, bx in ((-1, -104), (1, 92)):
            yy = -86 + k * 34 if sx < 0 else -60 + k * 32
            o.append(ink([(bx - 14, yy - 8), (bx + 2, yy + 6), (bx + 14, yy - 2)], w=1.8, seed=3220 + k * 2 + (sx > 0),
                         color="#2E2018"))
    # eyelashes
    if ek not in ("closed", "happy"):
        for ex, sc in ((-22, 1.25), (54, 1.12)):
            for k in range(3):
                o.append(ink([(ex - 12 * sc + k * 9 * sc, -112 - 12 * sc), (ex - 16 * sc + k * 9 * sc, -112 - 20 * sc)],
                             w=2, seed=3240 + k + ex, taper=(0.2, 0.8)))
    # lace collar: scallops and eyelets
    o.append(shape([(-74, 8), (0, 30), (74, 8), (64, 48), (0, 62), (-64, 48)], PAPER, seed=3095, w=3.5, shade=0.15, hi=0.1))
    for k in range(9):
        x = -64 + k * 16
        o.append(ink([(x - 8, 50 + abs(x) * -0.05), (x, 60 - abs(x) * 0.15), (x + 8, 50 + abs(x) * -0.05)], w=1.6,
                     seed=3250 + k, color=tone(PAPER)[1]))
        o.append(dot(x, 40 - abs(x) * 0.2, 2.2, tone(PAPER)[1]))
    return "".join(o)


@lru_cache(None)
def june_rig():
    heads = {e: june_head(e) for e in JUNE_EXPR}
    heads["_"] = heads["calm"]
    return human(heads, dict(w=74, h=190, belly=6, top=PAPER, seed=3100, leg=104, arm=88, tunic=False, pants=SKIN,
                             puttee=SKIN, leg_w=30, arm_w=32, skirt=96, skirt_col=PAPER, pattern="sprig"))


# ----------------------------------------------------------------------------- WALTER (Dad)
DAD_EXPR = {
    "grin": ("happy", (6, -6), 0, "grin", -14),
    "smug": ("hood", (8, -12), 0, "smile", -8),
    "shock": ("wide", (-12, 12), -10, "o", 10),
    "worried": ("sad", (-18, 18), -6, "wobble", 14),
    "stern": ("narrow", (18, -18), 4, "flat", 4),
}


@lru_cache(None)
def dad_head(expr):
    ek, (bl, br), lift, mk, mup = DAD_EXPR[expr]
    o = []
    o.append(shape(ellipse_pts(-84, -120, 20, 32, n=10), SKIN, seed=3201, w=4, shade=0.2, hi=0.05))
    hp = [(-70, -250), (10, -266), (80, -240), (98, -160), (94, -70), (60, 0), (10, 22), (-40, 8), (-80, -50), (-88, -160)]
    o.append(shape(hp, SKIN, seed=3202, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=12))
    # receding hair at the back + sides
    o.append(shape([(-88, -150), (-84, -230), (-40, -262), (-20, -240), (-60, -210), (-70, -150)], HAIR, seed=3203, w=4,
                   shade=0.2, hi=0.1, tex="ticks", tex_n=4))
    for k in range(3):  # forehead wrinkles
        o.append(ink([(-20, -222 + k * 12), (40, -224 + k * 12)], w=2.2, seed=3204 + k, taper=(0.3, 0.3)))
    o.append(eye(-14, -160, 1.05, ek, 3210, lid=SKIN))
    o.append(eye(52, -160, 0.95, ek, 3212, lid=SKIN))
    # round wire glasses
    for cx, r in ((-14, 30), (52, 27)):
        pts = ellipse_pts(cx, -158, r, r * 0.92, n=16)
        o.append(ink(pts + [pts[0], pts[1]], w=3.4, seed=3215 + cx, taper=(0.05, 0.05)))
    o.append(ink([(16, -160), (25, -164)], w=3, seed=3218))
    o.append(brow(-14, -198 + lift, bl, 3220, 0.7, HAIR))
    o.append(brow(52, -198 + lift, br, 3221, 0.65, HAIR))
    o.append(shape([(22, -150), (70, -96), (54, -84), (20, -98)], SKIN, seed=3225, w=4.5, shade=0.25, hi=0.12))
    o.append(mouth(mk, 26, -42, 1.0, 3230))
    # bushy moustache, ends move with mood
    o.append(shape([(-26, -60 + mup * 0.4), (0, -80), (30, -76), (70, -82), (92, -58 + mup * 0.6), (60, -62), (30, -58),
                    (0, -62)], HAIR, seed=3235, w=4, shade=0.18, hi=0.12, tex="ticks", tex_n=6))
    o.append(ink([(70, -20), (82, 0)], w=2.6, seed=3236))
    o.append(shape([(-56, 6), (-8, 24), (0, 50), (-50, 40)], PAPER, seed=3240, w=3.5, shade=0.2, hi=0.05))  # collar
    o.append(shape([(56, 6), (8, 24), (0, 50), (52, 40)], PAPER, seed=3241, w=3.5, shade=0.2, hi=0.05))
    return "".join(o)


@lru_cache(None)
def dad_rig():
    heads = {e: dad_head(e) for e in DAD_EXPR}
    heads["_"] = heads["smug"]
    return human(heads, dict(w=84, h=290, belly=10, top=PAPER, seed=3300, leg=190, arm=118, tunic=False, pants=UMBER,
                             puttee=UMBER, leg_w=44, arm_w=38, suspenders=True, pattern="pinstripe"))


# ----------------------------------------------------------------------------- EDITH (Mom)
MOM_EXPR = {
    "worried": ("sad", (-16, 16), -4, "flat"),
    "scared": ("tiny", (-22, 22), -10, "wobble"),
    "stern": ("narrow", (14, -14), 2, "flat"),
    "sad": ("sad", (-24, 24), -2, "frown"),
    "hiding": ("side", (6, -10), 0, "flat"),
}


@lru_cache(None)
def mom_head(expr):
    ek, (bl, br), lift, mk = MOM_EXPR[expr]
    o = []
    o.append(shape(ellipse_pts(-70, -250, 56, 48, n=12, lump=0.1, seed=1), HAIR, seed=3401, w=4.5, shade=0.2, hi=0.1,
                   tex="ticks", tex_n=6))  # bun
    o.append(ink([(-104, -262), (-40, -236)], w=4, seed=3402, color=PAPER))  # grey streak
    hp = [(-80, -220), (0, -240), (80, -214), (100, -130), (90, -50), (50, 6), (0, 18), (-50, 4), (-90, -50), (-100, -140)]
    o.append(shape(hp, SKIN, seed=3403, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=10))
    o.append(shape([(-100, -120), (-94, -210), (0, -248), (90, -218), (104, -140), (70, -196), (0, -206), (-70, -190)],
                   HAIR, seed=3404, w=4.5, shade=0.18, hi=0.1, tex="ticks", tex_n=5))
    o.append(ink([(-6, -244), (-30, -200)], w=4, seed=3405, color=tone(PAPER)[1]))
    o.append(eye(-16, -130, 1.1, ek, 3410, lid=SKIN))
    o.append(eye(48, -130, 1.0, ek, 3412, lid=SKIN))
    o.append(brow(-16, -166 + lift, bl, 3420, 0.6, HAIR))
    o.append(brow(48, -166 + lift, br, 3421, 0.55, HAIR))
    for cx in (-16, 50):  # crow's feet / tired lines
        o.append(ink([(cx - 24, -100), (cx + 20, -98)], w=2, seed=3425 + cx, taper=(0.4, 0.4)))
    o.append(shape([(16, -120), (48, -78), (34, -68), (14, -78)], SKIN, seed=3430, w=4, shade=0.25, hi=0.12))
    o.append(mouth(mk, 18, -34, 0.95, 3435))
    o.append(ink([(-40, -50), (-30, -20)], w=2.2, seed=3436))
    o.append(ink([(70, -50), (62, -20)], w=2.2, seed=3437))
    return "".join(o)


@lru_cache(None)
def mom_rig():
    heads = {e: mom_head(e) for e in MOM_EXPR}
    heads["_"] = heads["worried"]
    r = human(heads, dict(w=92, h=250, belly=8, top=TEAL, seed=3500, leg=150, arm=106, tunic=False, pants=TEAL,
                          puttee=UMBER, leg_w=42, arm_w=38, skirt=156, skirt_col=TEAL, pattern="floral"))
    return r


@lru_cache(None)
def shawl():
    """the blood-red shawl, drawn over Mom's shoulders (torso-local coords)"""
    return shape([(-110, -250), (0, -270), (112, -250), (124, -150), (60, -60), (0, -120), (-60, -60), (-126, -150)],
                 BRICK, seed=3510, w=5, shade=0.18, hi=0.08, tex="ticks", tex_n=10) + \
        "".join(ink([(x, -150 + abs(x) * 0.6), (x + 6, -110 + abs(x) * 0.5)], w=3, seed=3511 + i, color=tone(BRICK)[1])
                for i, x in enumerate((-90, -50, 50, 90))) + \
        "".join(ink([(x, -56 - abs(x) * 0.75 + (0 if abs(x) > 4 else -64)), (x + 2, -30 - abs(x) * 0.75 + (0 if abs(x) > 4 else -64))],
                    w=2, seed=3520 + i, color=tone(BRICK)[1]) for i, x in enumerate(range(-120, 124, 12)))


# ----------------------------------------------------------------------------- PIP
PIP_EXPR = {"calm": ("hood", "smile"), "sleep": ("closed", "flat"), "scared": ("tiny", "wobble"),
            "shock": ("wide", "o"), "secret": ("side", "smile")}


@lru_cache(None)
def pip_head(expr):
    ek, mk = PIP_EXPR[expr]
    o = []
    for sx in (-1, 1):  # big ears
        o.append(shape(ellipse_pts(sx * 104, -100, 30, 38, n=10), SKIN, seed=3601 + sx, w=4, shade=0.2, hi=0.08))
    hp = [(-90, -180), (0, -200), (90, -180), (108, -100), (96, -30), (50, 10), (-50, 10), (-96, -30), (-108, -100)]
    o.append(shape(hp, SKIN, seed=3603, w=5.5, shade=0.13, hi=0.07, tex="dots", tex_n=8))
    o.append(shape([(-96, -120), (-80, -190), (0, -214), (84, -192), (100, -126), (40, -170), (-30, -166)], HAIR,
                   seed=3604, w=4.5, shade=0.18, hi=0.1))
    o.append(ink([(10, -210), (30, -250), (50, -236)], w=7, seed=3605, color=HAIR))  # cowlick
    o.append(eye(-24, -100, 1.15, ek, 3610, lid=SKIN))
    o.append(eye(44, -100, 1.05, ek, 3612, lid=SKIN))
    o.append(shape(ellipse_pts(10, -64, 13, 10, n=8), SKIN, seed=3615, w=3.5, shade=0.25, hi=0.2))
    o.append(mouth(mk, 10, -30, 0.85, 3616))
    return "".join(o)


@lru_cache(None)
def pip_rig():
    heads = {e: pip_head(e) for e in PIP_EXPR}
    heads["_"] = heads["calm"]
    return human(heads, dict(w=64, h=150, belly=8, top=OCHRE, seed=3700, leg=80, arm=70, tunic=False, pants=OCHRE,
                             puttee=OCHRE, leg_w=30, arm_w=28, pattern="stripes"))


@lru_cache(None)
def teddy():
    o = [shape(ellipse_pts(0, 0, 40, 50, n=10), UMBER, seed=3720, w=4, shade=0.2, hi=0.12, tex="ticks", tex_n=5),
         shape(ellipse_pts(0, -66, 32, 28, n=10), UMBER, seed=3721, w=4, shade=0.2, hi=0.12)]
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * 26, -90, 12, 12, n=8), UMBER, seed=3722 + sx, w=3, shade=0.2, hi=0.1))
    o.append(dot(-12, -70, 4))
    o.append(ink([(6, -76), (16, -64)], w=3, seed=3725))   # one eye is a stitched X
    o.append(ink([(16, -76), (6, -64)], w=3, seed=3726))
    return "".join(o)


# ----------------------------------------------------------------------------- THE CARPENTER (an eye)
@lru_cache(None)
def carpenter_eye(open_=1.0):
    o = []
    o.append(shape(ellipse_pts(0, 0, 200, 120, n=18), "#D8CCB0", seed=3800, w=7, shade=0.2, hi=0.05,
                   shade_col="#B3A486"))
    rng = np.random.default_rng(38)
    for k in range(9):  # bloodshot veins
        a = rng.uniform(0, 2 * np.pi)
        r0, r1 = 70, rng.uniform(130, 190)
        mid = rng.uniform(-0.3, 0.3)
        o.append(ink([(np.cos(a) * r0, np.sin(a) * r0 * 0.6), (np.cos(a + mid) * (r0 + r1) / 2, np.sin(a + mid) * (r0 + r1) / 2 * 0.6),
                      (np.cos(a + mid * 1.5) * r1, np.sin(a + mid * 1.5) * r1 * 0.6)], w=3, seed=3801 + k, color=BRICK,
                     taper=(0.1, 0.8)))
    o.append(shape(ellipse_pts(10, 4, 72, 72, n=14), TEAL, seed=3810, w=5, shade=0.2, hi=0.1))
    o.append(dot(12, 6, 30, "#100A06"))
    o.append(dot(-14, -22, 12, "#F6EAD0"))
    # skin all around, with an almond-shaped opening (heavy hooded upper lid)
    from shapely.geometry import box, Polygon
    from ink import poly_d
    top = 30 + 70 * open_
    xs = np.linspace(-210, 210, 40)
    upper = [(x, -top * (1 - (x / 210) ** 2) + 18) for x in xs]
    lower = [(x, 96 * (1 - (x / 210) ** 2) + 18) for x in xs[::-1]]
    almond = Polygon(upper + lower).buffer(0)
    skin = box(-700, -700, 700, 700).difference(almond)
    o.append(f'<path d="{poly_d(skin)}" fill="{SKIN}" fill-rule="evenodd"/>')
    shade_band = almond.buffer(46).difference(almond).intersection(box(-320, -300, 320, 40))
    o.append(f'<path d="{poly_d(shade_band)}" fill="#8F6E52" fill-rule="evenodd"/>')
    o.append(ink(upper, w=10, seed=3822, taper=(0.12, 0.12)))
    o.append(ink(lower[::-1], w=5, seed=3823, taper=(0.2, 0.2)))
    for k in range(4):  # lid folds and wrinkles
        o.append(ink([(x, y - 34 - k * 24 - abs(x) * 0.05 * k) for x, y in upper[4:-4:6]], w=3.2 - k * 0.4,
                     seed=3830 + k, taper=(0.3, 0.3)))
    for k in range(3):
        o.append(ink([(x, y + 26 + k * 18) for x, y in lower[::-1][6:-6:6]], w=2.6, seed=3840 + k, taper=(0.3, 0.3)))
    return "".join(o)


@lru_cache(None)
def pointing_hand():
    """June's hand, index finger extended to the right. Origin = wrist."""
    o = [shape([(0, -34), (40, -42), (78, -34), (92, -10), (86, 22), (52, 36), (10, 30), (-4, 4)], SKIN, seed=3900, w=4,
               shade=0.2, hi=0.1),
         C_tube((80, -26), (168, -30), 26, 20, 3901),                                   # index finger
         C_tube((60, 12), (100, 30), 24, 20, 3902), C_tube((44, 26), (80, 40), 22, 18, 3903),  # curled fingers
         C_tube((30, -30), (70, -64), 24, 18, 3904)]                                    # thumb
    o.append(ink([(118, -36), (122, -20)], w=2.4, seed=3905))                           # finger crease
    o.append(shape([(150, -36), (166, -34), (166, -24), (150, -26)], "#CF9C6E", seed=3906, w=1.6, shade=0, hi=0))  # nail
    return "".join(o)


def C_tube(a, b, w0, w1, seed):
    return tube(a, b, w0, w1, SKIN, seed, wline=3.5)


@lru_cache(None)
def june_profile(expr="peer"):
    """June in profile facing right (for the keyhole shots). Origin = base of neck."""
    o = []
    # braid hanging down her back
    for k in range(5):
        o.append(shape(ellipse_pts(-96 - k * 3, -40 + k * 34, 22, 20, n=9), HAIR, seed=3950 + k, w=3.5, shade=0.2, hi=0.1))
        o.append(ink([(-110 - k * 3, -48 + k * 34), (-96 - k * 3, -34 + k * 34), (-82 - k * 3, -44 + k * 34)], w=1.8,
                     seed=3960 + k, color="#2E2018"))
    o.append(shape([(-112, 120), (-80, 116), (-70, 140), (-96, 136), (-118, 146)], BRICK, seed=3970, w=3, shade=0.2,
                   hi=0.15))
    # neck + nightgown shoulder
    o.append(shape([(-40, -20), (40, -24), (50, 40), (-50, 44)], SKIN, seed=3971, w=4, shade=0.2, hi=0.08))
    o.append(shape([(-150, 30), (-40, 10), (60, 20), (110, 60), (120, 220), (-160, 230)], PAPER, seed=3972, w=4.5,
                   shade=0.16, hi=0.06, tex="ticks", tex_n=6))
    for k in range(7):
        x = -40 + k * 16
        o.append(ink([(x - 8, 24 + k * 2), (x, 34 + k * 2), (x + 8, 26 + k * 2)], w=1.6, seed=3975 + k,
                     color=tone(PAPER)[1]))
    # head in profile
    hp = [(-104, -150), (-60, -222), (10, -244), (70, -214), (96, -160), (98, -134), (126, -96), (122, -84), (104, -78),
          (108, -62), (100, -50), (104, -40), (94, -26), (60, -6), (10, 4), (-40, -6), (-86, -50), (-110, -100)]
    o.append(shape(hp, SKIN, seed=3980, w=5.5, shade=0.12, hi=0.07, tex="dots", tex_n=8))
    o.append(shape(ellipse_pts(-22, -112, 22, 30, n=10), SKIN, seed=3981, w=3.5, shade=0.25, hi=0.05))   # ear
    o.append(ink([(-26, -124), (-16, -110), (-28, -98)], w=2.2, seed=3982))
    o.append("".join(dot(40 + np.cos(k * 1.7) * 22, -84 + np.sin(k * 2.3) * 9, 2.6, tone(SKIN)[1]) for k in range(7)))
    o.append("".join(dot(52 + k * 5, -76 + k * 3, 3, "#A0503A") for k in range(4)))
    # hair cap with fringe and strands
    o.append(shape([(-112, -96), (-108, -190), (-50, -246), (20, -256), (80, -222), (98, -176), (60, -196), (20, -184),
                    (-10, -196), (-40, -170), (-80, -150)], HAIR, seed=3985, w=5, shade=0.18, hi=0.12, tex="ticks",
                   tex_n=8))
    for k in range(6):
        o.append(ink([(-90 + k * 22, -230 + k * 4), (-80 + k * 24, -200 + k * 2), (-70 + k * 26, -170 + k * 4)], w=1.8,
                     seed=3990 + k, color="#2E2018", taper=(0.3, 0.6)))
    # side-view eye: narrowed, peering right; lashes; brow
    narrow = expr == "peer"
    eye_pts = [(54, -132), (68, -142), (84, -136), (88, -128), (70, -122)]
    o.append(shape(eye_pts, PAPER, seed=3995, w=2.6, shade=0.1, hi=0))
    o.append(dot(80, -131, 5.5, INK))
    o.append(dot(78, -133, 1.6, PAPER))
    o.append(shape([(50, -150), (92, -146), (90, -134 if narrow else -140), (54, -136 if narrow else -142)], SKIN,
                   seed=3996, w=0, outline=False, shade=0.3, hi=0))
    o.append(ink([(52, -136 if narrow else -142), (70, -146 if not narrow else -140), (90, -134 if narrow else -140)], w=4,
                 seed=3997))
    for k in range(3):
        o.append(ink([(62 + k * 9, -140), (64 + k * 10, -150)], w=1.8, seed=3998 + k, taper=(0.2, 0.8)))
    o.append(shape([(46, -166), (70, -176), (94, -168), (90, -160), (68, -166), (48, -158)], HAIR, seed=4001, w=2.6,
                   shade=0.2, hi=0.1))
    o.append(ink([(104, -60), (96, -56), (102, -52)], w=2.4, seed=4002))   # lips
    return "".join(o)
