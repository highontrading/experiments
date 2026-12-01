"""Door 9 ("The Carpenter's Journal") - episode-specific assets and the storytelling device:
SILAS CROWE'S JOURNAL, illustrated as WOODCUTS.

Woodcut look: every plate is drawn with the normal ink kit (so Silas stays on-model via cast_extra), then printed
through a two-tone threshold filter (ink / bone) and cut with chunky white gouges. Palette-locked: the filter's
colours are the series INK and PAPER; the only accent is dried-blood red on the last page."""
import os
import sys
import importlib.util
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
from rig import place
import chars as C
import cast as K
import cast_extra as X
import detail as D
import props as P
import sets_shared as SS
import epi

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("door08_local", os.path.join(HERE, "../door08/local.py"))
L8 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(L8)          # Door 8's sawdust name / tabletop for the recap

BONE = "#E8DCC0"
OLDPAGE = "#D6C9A6"
PENCIL = "#4A3628"
PW, PH = 860, 900                     # woodcut plate size (origin top-left)


# =========================================================================== the woodcut press
def woodcut(svg, fid, cut=0.5):
    """print any drawing as a two-tone woodcut: luminance thresholded to ink or bone"""
    ir, ig, ib = 30 / 255, 21 / 255, 16 / 255
    pr, pg, pb = 232 / 255, 220 / 255, 192 / 255
    n = 12
    k = int(round(cut * n))
    def table(a, b):
        return " ".join(f"{a:.3f}" if i < k else f"{b:.3f}" for i in range(n))
    flt = (f'<filter id="{fid}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">'
           f'<feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0"/>'
           f'<feComponentTransfer><feFuncR type="discrete" tableValues="{table(ir, pr)}"/>'
           f'<feFuncG type="discrete" tableValues="{table(ig, pg)}"/><feFuncB type="discrete" tableValues="{table(ib, pb)}"/>'
           f'</feComponentTransfer></filter>')
    return f'{flt}<g filter="url(#{fid})">{svg}</g>'


def gouges(x0, y0, x1, y1, n, seed, ang=0.0, w=(3, 7), L=(40, 140), col=BONE):
    """chunky knife cuts: short tapered bone strokes, roughly parallel (the woodcut's texture)"""
    rng = np.random.default_rng(seed)
    o = []
    ca, sa = np.cos(ang), np.sin(ang)
    for k in range(n):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        ln = rng.uniform(*L)
        bend = rng.uniform(-8, 8)
        pts = [(x, y), (x + ca * ln * 0.5 - sa * bend, y + sa * ln * 0.5 + ca * bend), (x + ca * ln, y + sa * ln)]
        o.append(ink(pts, w=rng.uniform(*w), seed=seed * 7 + k, color=col, taper=(0.45, 0.45), wobble=0.4))
    return "".join(o)


def sky_cuts(x0, y0, x1, y1, seed, rows=14):
    """woodcut sky: long horizontal gouges, denser toward the horizon"""
    o = []
    rng = np.random.default_rng(seed)
    for r in range(rows):
        v = (r / rows) ** 0.7
        y = y0 + (y1 - y0) * v
        x = x0 + rng.uniform(-40, 40)
        while x < x1:
            ln = rng.uniform(60, 220)
            o.append(ink([(x, y), (x + ln * 0.5, y + rng.uniform(-3, 3)), (x + ln, y + rng.uniform(-4, 4))],
                         w=2 + 5 * v, seed=seed + r * 50 + int(x), color=BONE, taper=(0.4, 0.4), wobble=0.3))
            x += ln + rng.uniform(20, 80) * (1.2 - v)
    return "".join(o)


# =========================================================================== figures for the plates
def silas(pose, expr, x, feet, s, flip=False, hammer=False):
    """Silas on-model (cast_extra rig), placed by his feet"""
    hip = feet - (232 + 32) * s
    _face(x, hip - s * (X.silas_rig().meta["H"] * 0.98 + 110), 135 * s)
    return place(C.person(X.silas_rig(), pose, expr, hand="hammer" if hammer else None), x, hip, s, flip=flip)


def _face(x, y, r):
    """register a head drawn inside a plate (plate coords -> world) for the caption check"""
    import shotkit
    shotkit.add_face(PAGE_X + x, PAGE_Y + y, r)


def folk_face(r, seed, sad=False, closed=False):
    """a woodcut face: bone oval, gouged brows, dot eyes, a cut for the mouth"""
    o = [shape(ellipse_pts(0, 0, r, r * 1.15, n=12), PAPER, seed=seed, w=r * 0.12, shade=0, hi=0)]
    for sx in (-1, 1):
        if closed:
            o.append(ink([(sx * r * 0.5, -r * 0.1), (sx * r * 0.3, r * 0.02), (sx * r * 0.1, -r * 0.1)], w=r * 0.1,
                         seed=seed + sx))
        else:
            o.append(dot(sx * r * 0.35, -r * 0.1, r * 0.12, INK))
        o.append(ink([(sx * r * 0.6, -r * (0.42 if not sad else 0.3)), (sx * r * 0.15, -r * (0.38 if not sad else 0.5))],
                     w=r * 0.1, seed=seed + 3 + sx))
    o.append(ink([(-r * 0.25, r * 0.5 + (r * 0.06 if sad else 0)), (0, r * 0.45 + (0 if sad else r * 0.1)),
                  (r * 0.25, r * 0.5 + (r * 0.06 if sad else 0))], w=r * 0.1, seed=seed + 6))
    return "".join(o)


def wife(x, feet, s, seed=0, baby=False, sad=False, kneel=False):
    """Silas's wife: bonnet, shawl, long dark dress with gouged folds. Origin = feet."""
    h = 0.62 if kneel else 1.0
    o = [shape([(-70, 0), (-60, -330 * h), (-40, -420 * h), (40, -420 * h), (60, -330 * h), (74, 0)], INK, seed=seed,
               w=5, shade=0, hi=0)]
    o.append(gouges(-60, -380 * h, 60, -20, 9, seed + 1, ang=1.45, w=(3, 5), L=(60, 140)))
    o.append(shape([(-80, -330 * h), (0, -440 * h), (80, -330 * h), (40, -250 * h), (-40, -250 * h)], INK, seed=seed + 2,
                   w=5, shade=0, hi=0))
    o.append(gouges(-60, -380 * h, 60, -300 * h, 5, seed + 3, ang=0.5, w=(2, 4), L=(20, 50)))
    o.append(g(folk_face(44, seed + 4, sad=sad), 0, -490 * h))
    _face(x, feet - 490 * h * s, 50 * s)
    o.append(shape([(-60, -470 * h), (-56, -540 * h), (0, -566 * h), (56, -540 * h), (60, -470 * h), (44, -520 * h),
                    (-44, -520 * h)], INK, seed=seed + 5, w=4, shade=0, hi=0))   # bonnet
    if baby:
        o.append(shape(ellipse_pts(30, -330 * h, 46, 34, n=10, rot=-0.3), PAPER, seed=seed + 6, w=5, shade=0, hi=0))
        o.append(g(folk_face(16, seed + 7, closed=True), 54, -350 * h))
    return g("".join(o), x, feet, 0, s)


def child(x, feet, s, kind=0, seed=0, closed=False):
    """the two older children: a boy in a cap (kind 0), a girl with a plait (kind 1). Origin = feet."""
    o = [shape([(-40, 0), (-36, -150), (-24, -200), (24, -200), (36, -150), (40, 0)] if kind else
               [(-34, 0), (-36, -190), (36, -190), (34, 0)], INK, seed=seed, w=4, shade=0, hi=0, smooth=bool(kind))]
    o.append(gouges(-28, -180, 28, -20, 5, seed + 1, ang=1.5, w=(2, 4), L=(30, 80)))
    o.append(g(folk_face(36, seed + 2, closed=closed), 0, -246))
    _face(x, feet - 246 * s, 42 * s)
    if kind:
        o.append(ink([(-30, -260), (-44, -200), (-40, -150)], w=14, seed=seed + 3))
    else:
        o.append(shape([(-42, -272), (-36, -300), (36, -300), (56, -272)], INK, seed=seed + 4, w=3, shade=0, hi=0))
    return g("".join(o), x, feet, 0, s)


def house_frame(x, ground, s=1.0, built=1.0):
    """the timber frame of the house going up (bone wood, inked edges). Origin = ground centre."""
    o = []
    posts = [-300, -100, 100, 300]
    for k, px in enumerate(posts):
        if k / len(posts) <= built:
            o.append(shape([(px - 14, 0), (px - 14, -460), (px + 14, -460), (px + 14, 0)], PAPER, seed=9000 + k, w=5,
                           shade=0, hi=0, smooth=False))
    for y in (-200, -460):
        o.append(shape([(-320, y - 14), (320, y - 14), (320, y + 14), (-320, y + 14)], PAPER, seed=9010 + y, w=5,
                       shade=0, hi=0, smooth=False))
    if built > 0.6:
        for sx in (-1, 1):
            o.append(ink([(sx * 330, -460), (0, -720)], w=26, seed=9020 + sx, color=INK, taper=(0.02, 0.02)))
            o.append(ink([(sx * 324, -462), (0, -710)], w=16, seed=9022 + sx, color=PAPER, taper=(0.02, 0.02)))
        o.append(ink([(-200, -460), (-100, -200)], w=16, seed=9030, color=PAPER))   # a brace
    return g("".join(o), x, ground, 0, s)


def small_house(x, ground, s=1.0, lit=True):
    """the finished farmhouse as a black woodcut block with bone windows. Origin = ground centre."""
    o = [shape([(-260, 0), (-260, -360), (0, -560), (260, -360), (260, 0)], INK, seed=9100, w=5, shade=0, hi=0,
               smooth=False)]
    for y in range(-340, -10, 38):   # clapboard cuts
        o.append(ink([(-240, y), (-20, y - 2)], w=3, seed=9101 + y, color=BONE, taper=(0.1, 0.4)))
    for k, (wx, wy) in enumerate(((-150, -250), (150, -250), (-150, -110), (0, -430))):
        o.append(shape([(wx - 40, wy - 50), (wx + 40, wy - 50), (wx + 40, wy + 50), (wx - 40, wy + 50)],
                       PAPER if lit else INK, seed=9110 + k, w=4, shade=0, hi=0, smooth=False))
        o.append(ink([(wx, wy - 50), (wx, wy + 50)], w=6, seed=9120 + k) + ink([(wx - 40, wy), (wx + 40, wy)], w=6,
                                                                                seed=9130 + k))
    o.append(shape([(90, 0), (90, -150), (180, -150), (180, 0)], PAPER, seed=9140, w=4, shade=0, hi=0, smooth=False))
    o.append(shape([(100, -280), (100, -400), (150, -420), (150, -300)], INK, seed=9141, w=3, shade=0, hi=0))
    return g("".join(o), x, ground, 0, s)


def snow(t, x0, y0, x1, y1, n, seed, fall=True):
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        x = rng.uniform(x0, x1)
        y = y0 + ((rng.uniform() * (y1 - y0) + (t * 40 * rng.uniform(0.6, 1.4) if fall else 0)) % (y1 - y0))
        o.append(dot(x + 6 * np.sin(t + k), y, rng.uniform(3, 7), BONE))
    return "".join(o)


def cross(x, ground, h, seed):
    o = [shape([(-10, 0), (-10, -h), (10, -h), (10, 0)], INK, seed=seed, w=3, shade=0, hi=0, smooth=False),
         shape([(-h * 0.32, -h * 0.72), (h * 0.32, -h * 0.72), (h * 0.32, -h * 0.6), (-h * 0.32, -h * 0.6)], INK,
               seed=seed + 1, w=3, shade=0, hi=0, smooth=False),
         shape(ellipse_pts(0, 0, h * 0.5, h * 0.1, n=10), PAPER, seed=seed + 2, w=3, shade=0, hi=0)]
    return g("".join(o), x, ground)


def black(x0, y0, x1, y1):
    return f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="{INK}"/>'


def bone(x0, y0, x1, y1):
    return f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="{PAPER}"/>'


# =========================================================================== the plates (0..PW x 0..PH)
def plate_build(t):
    """1871: he built this house with his own two hands"""
    o = [black(0, 0, PW, 620), sky_cuts(0, 40, PW, 600, 91), bone(0, 620, PW, PH)]
    o.append(gouges(0, 650, PW, PH, 26, 92, ang=0.05, w=(3, 6), L=(30, 90), col=INK))
    o.append(shape(ellipse_pts(700, 150, 60, 60, n=14), PAPER, seed=9200, w=4, shade=0, hi=0))   # winter sun
    o.append(house_frame(520, 660, 0.85, built=min(1.0, 0.5 + t * 0.25)))
    lift = abs(np.sin(t * 5))
    o.append(silas({"arm_f": -150 + 60 * lift, "fore_f": -20, "arm_b": 20, "head": -4}, "stern", 200, 860, 0.72,
                   hammer=True))
    o.append(g(SS.saw(220, seed=1), 660, 820, -6, 1.0))
    return "".join(o)


def plate_family(t):
    """for his wife and their three children"""
    o = [black(0, 0, PW, 560), sky_cuts(0, 30, PW, 540, 93), bone(0, 560, PW, PH)]
    o.append(shape(ellipse_pts(160, 140, 50, 50, n=14), PAPER, seed=9210, w=4, shade=0, hi=0))
    o.append(small_house(560, 600, 0.75))
    o.append(gouges(0, 600, PW, PH, 20, 94, ang=0.05, w=(3, 6), L=(30, 90), col=INK))
    o.append(silas({"arm_f": 10, "arm_b": -10, "head": 4}, "kind", 170, 880, 0.62))
    o.append(wife(330, 880, 0.62, seed=9220, baby=True))
    o.append(child(480, 880, 0.75, 0, seed=9230))
    o.append(child(600, 880, 0.62, 1, seed=9240))
    return "".join(o)


def plate_fever(t):
    """that first winter, the fever came"""
    o = [black(0, 0, PW, PH)]
    o.append(gouges(0, 0, PW, 520, 30, 95, ang=1.57, w=(3, 6), L=(80, 200)))          # plank wall
    o.append(bone(560, 90, 790, 380) + black(668, 90, 682, 380) + black(560, 228, 790, 242))
    o.append(snow(t, 560, 90, 790, 380, 26, 96))
    o.append(black(560, 90, 790, 96))
    o.append(shape([(60, 760), (60, 540), (90, 520), (110, 560), (110, 640), (560, 640), (560, 600), (590, 580), (610, 600),
                    (610, 760)], PAPER, seed=9250, w=6, shade=0, hi=0, smooth=False))     # the bed
    o.append(shape([(120, 650), (560, 650), (560, 720), (120, 720)], INK, seed=9251, w=4, shade=0, hi=0, smooth=False))
    o.append(gouges(130, 660, 550, 710, 12, 97, ang=0.1, w=(2, 4), L=(20, 60)))       # quilt
    o.append(shape(ellipse_pts(170, 610, 60, 30, n=10), PAPER, seed=9252, w=4, shade=0, hi=0))
    o.append(g(folk_face(34, 9253, closed=True), 190, 600, -70))
    o.append(wife(700, 830, 0.62, seed=9260, sad=True, kneel=True))
    fl = 1 + 0.1 * np.sin(t * 20)
    o.append(shape([(420, 600), (440, 600), (440, 520), (420, 520)], PAPER, seed=9270, w=3, shade=0, hi=0, smooth=False))
    o.append(g(shape([(0, -40), (12, -10), (0, 0), (-12, -10)], PAPER, seed=9271, w=2, shade=0, hi=0), 430, 516, 0, 1, fl))
    for k in range(10):   # the candle's rays cut into the dark
        a = k * np.pi / 5 + 0.2
        o.append(ink([(430 + np.cos(a) * 60, 500 + np.sin(a) * 60), (430 + np.cos(a) * 120, 500 + np.sin(a) * 120)],
                     w=5, seed=9280 + k, color=BONE, taper=(0.3, 0.6)))
    return "".join(o)


def plate_graves(t):
    """one by one, he lost them all"""
    o = [black(0, 0, PW, 560), sky_cuts(0, 260, PW, 560, 98, rows=8)]
    o.append(snow(t, 0, 0, PW, 560, 50, 99))
    hill = [(0, 600), (200, 560), (480, 540), (700, 570), (PW, 600), (PW, PH), (0, PH)]
    o.append(shape(hill, PAPER, seed=9290, w=6, shade=0, hi=0))
    for k, (x, y, h, w) in enumerate(((330, 760, 230, 110), (470, 740, 150, 70), (590, 730, 130, 60), (700, 720, 115, 52))):
        # a mound of snow over each grave (three small ones and his wife's), a black cross at its head
        o.append(shape(ellipse_pts(x + w * 0.4, y + 10, w, w * 0.28, n=12), PAPER, seed=9295 + k, w=5, shade=0, hi=0))
        o.append(cross(x, y, h, 9300 + k * 5))
    o.append(silas({"arm_f": 6, "arm_b": -6, "head": 14}, "grief", 140, 900, 0.62))
    o.append(snow(t + 5, 0, 560, PW, PH, 30, 100))
    return "".join(o)


def plate_ear(t):
    """he could still hear them. Inside the walls."""
    o = [black(0, 0, PW, PH)]
    for k in range(7):   # vertical wall boards with gouged grain
        x = 360 + k * 80
        o.append(ink([(x, 0), (x + 2, PH)], w=6, seed=9310 + k, color=BONE))
        o.append(gouges(x + 10, 0, x + 70, PH, 6, 9320 + k, ang=1.57, w=(2, 4), L=(60, 160)))
    o.append(g(X.silas_head("grief"), 260, 560, 8, -1.55, 1.55))
    _face(260, 400, 200)
    o.append(g(C.mitten(4700), 420, 300, -60, 1.6))
    beat = (t * 1.6) % 1
    for k in range(3):   # the sounds coming through the boards
        r = 40 + 60 * ((beat + k / 3) % 1)
        o.append(ink([(420 + r * np.cos(a), 560 + r * np.sin(a)) for a in np.linspace(-0.9, 0.9, 7)], w=6, seed=9330 + k,
                     color=BONE, taper=(0.3, 0.3)))
    return "".join(o)


def plate_inside(t):
    """inside the walls: pale faces between the studs"""
    o = [black(0, 0, PW, PH)]
    for k in range(5):
        x = 40 + k * 200
        o.append(shape([(x - 30, 0), (x + 30, 0), (x + 30, PH), (x - 30, PH)], PAPER, seed=9340 + k, w=5, shade=0, hi=0,
                       smooth=False))
        o.append(gouges(x - 24, 0, x + 24, PH, 4, 9345 + k, ang=1.57, w=(2, 3), L=(60, 140), col=INK))
    o.append(shape([(0, 440), (PW, 440), (PW, 470), (0, 470)], PAPER, seed=9350, w=4, shade=0, hi=0, smooth=False))
    for k, (x, y, r) in enumerate(((140, 300, 46), (340, 640, 34), (540, 280, 30), (740, 660, 24))):
        bob = 6 * np.sin(t * 1.5 + k)
        o.append(g(folk_face(r, 9360 + k, sad=True), x, y + bob))
        _face(x, y, r)
        o.append(g(C.mitten(4710 + k), x + r * 1.2, y + r * 1.6 + bob, 180, r / 40))
    return "".join(o)


def plate_saw(t):
    """so he began to build them rooms"""
    o = [black(0, 0, PW, 520), gouges(0, 0, PW, 500, 26, 101, ang=1.57, w=(3, 6), L=(80, 200)), bone(0, 520, PW, PH)]
    o.append(gouges(0, 540, PW, PH, 16, 102, ang=0.05, w=(3, 6), L=(30, 90), col=INK))
    o.append(shape([(300, 640), (760, 610), (770, 650), (310, 680)], INK, seed=9370, w=6, shade=0, hi=0, smooth=False))
    for x in (380, 690):
        o.append(ink([(x, 660), (x - 40, 860)], w=16, seed=9371 + x) + ink([(x, 660), (x + 40, 860)], w=16, seed=9373 + x))
    stroke = np.sin(t * 7)
    o.append(g(SS.saw(300, seed=2), 520 + 60 * stroke, 600, -30, 1.0))
    o.append(silas(C.reach(X.silas_rig(), "f", (180, -60)) | {"arm_b": 30, "head": 6}, "stern", 300 + 30 * stroke, 880,
                   0.62))
    rng = np.random.default_rng(int(t * 8))
    o.append("".join(dot(560 + rng.uniform(-20, 20), 690 + rng.uniform(0, 160), 4, BONE) for _ in range(14)))
    return "".join(o)


def _room_box(x0, y0, x1, y1, seed):
    """a little room in cutaway: bone walls, black floor line and a door"""
    o = [shape([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], PAPER, seed=seed, w=6, shade=0, hi=0, smooth=False)]
    o.append(black(x0, y1 - 18, x1, y1))
    return "".join(o)


def plate_nursery(t):
    """a nursery for the baby"""
    o = [black(0, 0, PW, PH), _room_box(60, 60, 800, 840, 9400)]
    o.append(gouges(80, 80, 780, 520, 30, 103, ang=0.8, w=(2, 3), L=(14, 24), col=INK))     # wallpaper sprigs
    o.append(black(520, 160, 700, 400) + bone(540, 180, 680, 380) + black(606, 180, 614, 380))
    o.append(shape(ellipse_pts(640, 240, 26, 26, n=10), INK, seed=9401, w=3, shade=0, hi=0))
    rock = 6 * np.sin(t * 2.2)
    cradle = (shape([(-150, -60), (150, -60), (130, 40), (-130, 40)], INK, seed=9410, w=5, shade=0, hi=0, smooth=False) +
              gouges(-120, -50, 120, 30, 8, 9411, ang=0.0, w=(2, 4), L=(40, 90)) +
              ink([(-180, 60), (0, 90), (180, 60)], w=14, seed=9412) +
              shape(ellipse_pts(-80, -70, 50, 26, n=10), PAPER, seed=9413, w=4, shade=0, hi=0))
    o.append(g(cradle, 330, 700, rock))
    o.append(g(shape([(-60, 0), (-40, -80), (60, -90), (90, -140), (110, -90), (60, -40), (60, 0)], INK, seed=9420, w=4,
                     shade=0, hi=0) + ink([(-80, 20), (0, 40), (80, 20)], w=10, seed=9421), 650, 800, 8 * np.sin(t * 1.7)))
    return "".join(o)


def plate_parlor(t):
    """a parlor for his wife"""
    o = [black(0, 0, PW, PH), _room_box(60, 60, 800, 840, 9430)]
    o.append(gouges(80, 80, 780, 560, 18, 104, ang=1.57, w=(2, 4), L=(60, 140), col=INK))
    o.append(shape(ellipse_pts(430, 280, 110, 140, n=16), INK, seed=9431, w=6, shade=0, hi=0))     # her portrait
    o.append(shape(ellipse_pts(430, 280, 80, 108, n=16), PAPER, seed=9432, w=4, shade=0, hi=0))
    o.append(g(folk_face(40, 9433), 430, 270) + shape([(380, 380), (390, 330), (470, 330), (480, 380)], INK, seed=9434,
                                                      w=3, shade=0, hi=0))
    o.append(shape([(140, 820), (130, 560), (190, 520), (330, 540), (330, 640), (380, 660), (380, 820)], INK, seed=9440,
                   w=6, shade=0, hi=0))                                                        # her empty chair
    o.append(gouges(150, 560, 320, 800, 10, 9441, ang=1.4, w=(2, 4), L=(40, 100)))
    o.append(ink([(620, 820), (620, 600)], w=10, seed=9450) + shape([(560, 600), (680, 600), (650, 520), (590, 520)],
                                                                     PAPER, seed=9451, w=5, shade=0, hi=0))
    return "".join(o)


def plate_rooms(t, n=12):
    """a room for every one of them: the house in cross-section, a little figure kept in each room"""
    o = [black(0, 0, PW, PH)]
    o.append(shape([(60, 260), (430, 40), (800, 260)], PAPER, seed=9460, w=6, shade=0, hi=0, smooth=False))
    o.append(gouges(200, 150, 660, 250, 10, 9461, ang=0.0, w=(2, 4), L=(30, 70), col=INK))
    k = 0
    for r in range(4):
        for c in range(3):
            x0, y0 = 70 + c * 245, 270 + r * 155
            if k < n:
                o.append(_room_box(x0, y0, x0 + 230, y0 + 145, 9470 + k))
                o.append(black(x0 + 170, y0 + 50, x0 + 210, y0 + 130))                        # its door
                fig = [(child, 0), (child, 1), (wife, 0)][k % 3]
                bob = 3 * np.sin(t * 2 + k)
                if fig[0] is wife:
                    o.append(wife(x0 + 80, y0 + 127 + bob, 0.18, seed=9500 + k))
                else:
                    o.append(child(x0 + 80, y0 + 127 + bob, 0.32, fig[1], seed=9500 + k))
            k += 1
    return "".join(o)


def plate_endless(t):
    """when he ran out of family, he kept on building: rooms upon rooms, stairs to nowhere"""
    o = [black(0, 0, PW, PH)]
    for k in range(9):    # rooms receding into the dark
        s = 0.8 ** k
        cx, cy = 430, 420
        w, h = 760 * s, 760 * s
        x0, y0 = cx - w / 2, cy - h / 2 + 120 * (1 - s)
        o.append(ink([(x0, y0), (x0 + w, y0), (x0 + w, y0 + h), (x0, y0 + h), (x0, y0)], w=10 * s + 2, seed=9600 + k,
                     color=BONE, taper=(0.02, 0.02), smooth=False))
        o.append(shape([(x0 + w * 0.7, y0 + h), (x0 + w * 0.7, y0 + h * 0.55), (x0 + w * 0.85, y0 + h * 0.55),
                        (x0 + w * 0.85, y0 + h)], PAPER, seed=9620 + k, w=3, shade=0, hi=0, smooth=False))
    for k in range(10):   # stairs going nowhere
        o.append(ink([(80 + k * 30, 860 - k * 40), (110 + k * 30, 860 - k * 40), (110 + k * 30, 820 - k * 40)], w=8,
                     seed=9640 + k, color=BONE, smooth=False))
    o.append(P.text("J", 430, 468, 22, BONE, family="Liberation Serif", weight=700))   # hidden clue: the last room is June's
    o.append(silas({"arm_f": -40, "fore_f": -40, "head": 4}, "stern", 640, 880, 0.36, hammer=True))
    return "".join(o)


# =========================================================================== the journal page (device frame)
PAGE_X, PAGE_Y = 110, 250        # where the plate sits on the page (world coords)


@lru_cache(None)
def page_paper(seed=0, date="Winter, 1871"):
    """one page of the journal: old rag paper, a gutter shadow, foxing, faint ruling, the date in pencil"""
    rng = np.random.default_rng(seed + 900)
    o = [D.rect(-600, -600, 1700, 2600, "#14100C")]                                  # the dark bench beyond
    o.append(shape([(40, 60), (1050, 50), (1060, 1700), (34, 1712)], OLDPAGE, seed=9700 + seed, w=5, shade=0.02, hi=0,
                   smooth=False))
    o.append(D.poly([(40, 60), (90, 58), (86, 1710), (34, 1712)], "#B9AD8E", 0.6))       # gutter shadow
    for k in range(60):
        o.append(dot(rng.uniform(60, 1040), rng.uniform(70, 1700), rng.uniform(1, 4), "#B9A984"))
    for k in range(5):
        y = 1260 + k * 80
        o.append(D.thin([(130, y), (990, y - 3)], 1.4, "#B9AD8E", 9710 + k))
    o.append(P.text(date, 1000, 140, 38, PENCIL, anchor="end", rot=-2))
    return "".join(o)


def journal_page(plate_svg, fid, caption="", T_write=1.0, seed=0, date="Winter, 1871", extra=""):
    """a journal page with a woodcut plate printed on it and Silas's pencil caption underneath"""
    o = [page_paper(seed, date)]
    inner = (f'<clipPath id="c{fid}"><rect x="0" y="0" width="{PW}" height="{PH}"/></clipPath>'
             f'<g clip-path="url(#c{fid})">{plate_svg}</g>')
    o.append(g(woodcut(inner, fid) + ink([(0, 0), (PW, 0), (PW, PH), (0, PH), (0, 0)], w=10, seed=9720, smooth=False,
                                          taper=(0.01, 0.01)), PAGE_X, PAGE_Y))
    if caption:
        p = max(0.0, min(1.0, T_write))
        tx = P.text(caption, 140, 222, 56, PENCIL, anchor="start", rot=-1)
        o.append(f'<clipPath id="k{fid}"><rect x="120" y="150" width="{f1(20 + 900 * p)}" height="100"/></clipPath>'
                 f'<g clip-path="url(#k{fid})">{tx}</g>')
    o.append(extra)
    return "".join(o)


def last_page(T, t_twelve, t_thirteen, rip=1.0):
    """the last page: pencil pressed so hard it tore the paper. T in shot seconds; lines write on at the given times"""
    o = [page_paper(7, "")]
    # the tear: a ragged slit through the page where the pencil went through
    if rip > 0:
        pts = [(220, 1180), (330, 1172), (420, 1190), (520, 1176), (640, 1196), (760, 1180), (860, 1194)]
        k = max(2, int(len(pts) * rip))
        o.append(ink(pts[:k], w=22, seed=9730, color="#14100C", taper=(0.2, 0.3), wobble=1.5))
        o.append(ink([(x, y + 14) for x, y in pts[:k]], w=5, seed=9731, color="#F7EFDC", taper=(0.2, 0.3)))
    # graphite smears and pressed-in lines
    for k in range(6):
        o.append(D.thin([(150 + k * 120, 1240 + (k % 2) * 20), (220 + k * 120, 1230)], 3, "#6B5040", 9740 + k, op=0.5))
    lines = [("Twelve rooms for", 150, 560, t_twelve, 0.0),
             ("the ones I keep.", 200, 680, t_twelve + 0.9, 0.0),
             ("The thirteenth,", 150, 880, t_thirteen, 1.0),
             ("for the one who", 200, 1000, t_thirteen + 0.8, 1.0),
             ("opens it.", 300, 1120, t_thirteen + 1.5, 1.0)]
    for k, (txt, x, y, t0, heavy) in enumerate(lines):
        if T < t0:
            continue
        p = min(1.0, (T - t0) / 0.8)
        col = BRICK if heavy and k >= 3 else PENCIL
        tx = P.text(txt, x, y, 96 + 14 * heavy, col, anchor="start", rot=-2 + k * 0.6, weight=700)
        o.append(f'<clipPath id="lp{k}"><rect x="{x - 20}" y="{y - 120}" width="{f1(40 + 760 * p)}" height="170"/>'
                 f'</clipPath><g clip-path="url(#lp{k})">{tx}</g>')
    return "".join(o)


# =========================================================================== the journal on the bench
@lru_cache(None)
def journal_closed():
    """a leather journal: tooled border, 1871 pressed into the cover, a strap. Origin = centre (360 x 480)."""
    o = [D.poly([(-170, -230), (200, -226), (196, 262), (-166, 258)], "#000000", 0.4)]
    o.append(shape([(-190, -250), (180, -246), (176, 240), (-186, 244)], "#5A3A14", seed=9800, w=6, shade=0.14, hi=0.08,
                   shade_col="#3A281B", hi_col="#7A5A32", tex="dots", tex_n=40, smooth=False))
    o.append(D.thin([(-160, -220), (150, -218), (148, 212), (-158, 214), (-160, -220)], 3, "#3A281B", 9801))
    o.append(P.text("1871", -6, 30, 92, "#3A281B", family="Liberation Serif", weight=700, spacing=6))
    o.append(P.text("1871", -9, 27, 92, "#7A5A32", family="Liberation Serif", weight=700, spacing=6))
    o.append(shape([(170, -40), (230, -40), (236, 40), (170, 40)], "#3A281B", seed=9802, w=4, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(dot(214, 0, 9, OCHRE))
    for k in range(6):   # page edges
        o.append(D.thin([(-180 + k * 3, 248), (172 + k * 2, 244)], 1.4, "#B9AD8E", 9803 + k))
    return "".join(o)


@lru_cache(None)
def journal_flyleaf():
    """the journal lying open at the flyleaf: SILAS CROWE, 1871, in an upright hand. Origin = spine centre."""
    o = [D.poly([(-560, -340), (560, -340), (580, 380), (-580, 380)], "#000000", 0.35)]
    o.append(shape([(-560, -360), (560, -360), (570, 360), (-570, 360)], "#5A3A14", seed=9810, w=5, shade=0.1, hi=0.05,
                   smooth=False))
    for sx in (-1, 1):
        o.append(shape([(0, -330), (sx * 520, -340), (sx * 530, 330), (0, 340)], OLDPAGE, seed=9811 + sx, w=4,
                       shade=0.04, hi=0, smooth=False))
    o.append(D.poly([(-30, -330), (30, -330), (30, 340), (-30, 340)], "#B9AD8E", 0.7))
    o.append(P.text("This book belongs to", -270, -150, 44, PENCIL, rot=-1))
    o.append(P.text("Silas Crowe", -260, -20, 96, "#2A1D14", rot=-3, weight=700))
    o.append(D.thin([(-460, 20), (-60, 8)], 3, "#2A1D14", 9815))
    o.append(P.text("Crowe Lane, 1871", -270, 110, 50, PENCIL, rot=-1))
    # right page: his plan of the house, with too many doors
    o.append(D.thin([(110, -250), (450, -250), (450, 150), (110, 150), (110, -250)], 3, PENCIL, 9816))
    for k in range(13):
        x = 130 + (k % 7) * 46
        y = -230 if k < 7 else 90
        o.append(D.thin([(x, y), (x + 26, y)], 3, PENCIL, 9820 + k))
    o.append(P.text("13", 470, 210, 40, BRICK, rot=8))
    return "".join(o)


def journal_open_spread(t, which=0):
    """the journal open on the bench in lantern light (a plate page on the right). Origin = spine centre."""
    return journal_flyleaf()
