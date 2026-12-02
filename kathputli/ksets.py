"""KATHPUTLI - sets. Drawn bigger than the frame (x -900..1980, y -900..3000); hard-edged two-tone light,
something always moving (bells, flames, dust, kites, ripples, swaying strings).

booth(t, ...)           the painted puppet booth (origin = centre of its base)
village_dawn(t)         dunes, mud houses, the banyan with the booth under it, footprints that stop short
booth_night(t, ...)     the same place at night: stars, crowd on the sand, footlights
stage_front(t, ...)     close on the stage window: arch, curtain, painted backdrop, footlight lamps
well_morning(t, ...)    the village well, pulley frame, Ganga's two brass pots
doorstep(t, ...)        mud house front, mandana patterns, carved door, Dadi's lamp in its niche
booth_inside(t, ...)    behind the stage: puppets hanging from the beam
under_stage(t, ...)     the low dark space under the stage, the wooden box
slate(...)              the storytelling device: Chhoti's chalk slate
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, WOOD, tone
import detail as D
import props as P
import kcast as KC

X0, X1 = -900, 1980
SAND, SAND_SH, SAND_HI = "#BCA77E", "#8C7F60", "#E6D3A8"
MUD, MUD_SH = "#BCA77E", "#8C7F60"
NIGHT, NIGHT_DK, NIGHT_HI = TEAL, "#1F2840", "#4D5C82"
WOODD, WOODD_HI, WOODD_DK = "#4A3426", "#6B5040", "#2D1F16"
OCH_SH, OCH_HI = "#946222", "#EDB65C"
BRK_SH, BRK_HI = "#621B12", "#B4483A"


def op(svg, col, a):
    return svg.replace(f'fill="{col}"', f'fill="{col}" fill-opacity="{a}"', 1)


def flame(t, x, y, s=1.0, seed=0):
    """oil-lamp flame: flickers on its own clock"""
    f = 1 + 0.12 * np.sin(t * 19 + seed) + 0.08 * np.sin(t * 31 + seed * 2)
    lean = 4 * np.sin(t * 7 + seed)
    o = shape([(x - 9 * s, y), (x + lean * s, y - 34 * s * f), (x + 9 * s, y)], OCHRE, seed=900 + seed, w=2 * s, shade=0,
              hi=0.3, smooth=True)
    o += shape([(x - 4 * s, y - 2 * s), (x + lean * 0.6 * s, y - 18 * s * f), (x + 4 * s, y - 2 * s)], OCH_HI,
               seed=920 + seed, w=0, outline=False, shade=0, hi=0)
    return o


def diya(t, x, y, s=1.0, seed=0, lit=True):
    """clay oil lamp"""
    o = shape([(x - 26 * s, y - 10 * s), (x + 30 * s, y - 12 * s), (x + 40 * s, y - 20 * s), (x + 30 * s, y + 4 * s),
               (x + 10 * s, y + 12 * s), (x - 18 * s, y + 10 * s)], BRICK, seed=940 + seed, w=3 * s, shade=0.25, hi=0.15)
    o += ink([(x - 22 * s, y - 9 * s), (x + 28 * s, y - 11 * s)], w=2 * s, seed=950 + seed, color=BRK_SH)
    if lit:
        o += flame(t, x + 34 * s, y - 20 * s, s, seed)
    return o


def bell(t, x, y, s=1.0, seed=0, amp=12.0):
    a = amp * np.sin(t * 2.3 + seed * 0.9) + amp * 0.3 * np.sin(t * 5.1 + seed)
    b = (ink([(0, 0), (0, 26)], w=2.4, seed=960 + seed) +
         shape([(-14, 26), (14, 26), (20, 58), (-20, 58)], OCHRE, seed=970 + seed, w=2.6, shade=0.25, hi=0.25) +
         dot(0, 62, 5, OCH_SH))
    return g(b, x, y, a, s)


def kite_bird(t, x, y, s=1.0, seed=0):
    flap = np.sin(t * 6 + seed)
    return ink([(x - 30 * s, y - 6 * s * flap), (x - 10 * s, y), (x, y + 4 * s), (x + 10 * s, y), (x + 30 * s, y - 6 * s * flap)],
               w=4 * s, seed=980 + seed)


# ================================================================== the booth
@lru_cache(None)
def booth_static(curtain=0.0, backdrop="well", skirt_lift=0.0):
    """the painted puppet booth, origin at the centre of its base; 560 wide, ~820 tall"""
    o = []
    # side pillars
    for sx in (-1, 1):
        x = sx * 250
        o.append(shape([(x - 26, 0), (x + 26, 0), (x + 22, -720), (x - 22, -720)], WOODD, seed=1000 + sx, w=4.5,
                       shade=0.2, hi=0.12, tex="ticks", tex_n=8, smooth=False))
        for k in range(7):   # painted bands
            y = -60 - k * 98
            o.append(shape([(x - 24, y), (x + 24, y), (x + 24, y - 20), (x - 24, y - 20)], (BRICK, OCHRE)[k % 2],
                           seed=1010 + k + sx * 20, w=2, shade=0.2, hi=0.2, smooth=False))
    # stage floor + front cloth (the skirt that hides the space under the stage)
    o.append(shape([(-232, -300), (232, -300), (232, -280), (-232, -280)], WOODD, seed=1040, w=3.5, shade=0.2, hi=0.2,
                   smooth=False))
    lift = skirt_lift
    sk = [(-230, -282), (230, -282), (232 - 60 * lift, -10 - 200 * lift), (120, -4 - 220 * lift), (0, -8 - 210 * lift),
          (-120, -4 - 160 * lift), (-232, -10)]
    o.append(shape(sk, BRICK, seed=1041, w=4.5, shade=0.18, hi=0.08, tex="ticks", tex_n=10, smooth=False))
    for k in range(5):   # painted lotus/dot motifs on the cloth
        cx = -170 + k * 85
        cy = -150 - 60 * lift * (k / 4)
        o.append(shape(ellipse_pts(cx, cy, 26, 26, n=10), OCHRE, seed=1050 + k, w=2.4, shade=0.2, hi=0.25))
        for j in range(6):
            a = j * np.pi / 3
            o.append(dot(cx + np.cos(a) * 36, cy + np.sin(a) * 36, 4.5, PAPER))
        o.append(dot(cx, cy, 7, BRICK))
    o.append(ink([(-232, -40), (0, -36 - 200 * lift), (232, -40 - 50 * lift)], w=9, seed=1060, color=OCHRE,
                 taper=(0.03, 0.03)))
    # stage window: painted backdrop
    win = [(-210, -300), (210, -300), (210, -600), (-210, -600)]
    o.append(shape(win, NIGHT, seed=1070, w=3, shade=0, hi=0, smooth=False))
    if backdrop == "well":
        o.append(D.poly([(-210, -380), (210, -400), (210, -300), (-210, -300)], OCHRE))           # painted sand
        o.append(shape(ellipse_pts(-120, -540, 28, 28, n=12), PAPER, seed=1071, w=2.6, shade=0.1, hi=0))  # painted moon
        for k in range(3):    # naive painted dunes
            o.append(ink([(-210 + k * 140, -390 + k * 4), (-140 + k * 140, -430), (-70 + k * 140, -392)], w=3,
                         seed=1072 + k, color=OCH_SH))
        # the painted well (a prop on the stage)
        o.append(shape([(30, -300), (170, -300), (166, -380), (34, -380)], MUD, seed=1080, w=3.5, shade=0.2, hi=0.1,
                       tex="dots", tex_n=8, smooth=False))
        o.append(shape(ellipse_pts(100, -380, 72, 14, n=12), INK, seed=1081, w=3, shade=0, hi=0))
        for sx in (36, 164):
            o.append(ink([(sx, -380), (sx, -470)], w=7, seed=1082 + sx, color=WOODD))
        o.append(ink([(28, -470), (172, -470)], w=7, seed=1084, color=WOODD))
        o.append(shape(ellipse_pts(100, -462, 14, 14, n=10), WOODD_HI, seed=1085, w=2.4, shade=0.2, hi=0.2))
        o.append(ink([(100, -462), (100, -380)], w=1.6, seed=1086, color=tone(PAPER)[1]))
    elif backdrop == "palace":
        for k in range(3):
            x = -150 + k * 150
            o.append(shape([(x - 50, -300), (x + 50, -300), (x + 50, -470), (x, -530), (x - 50, -470)], MUD, seed=1090 + k,
                           w=3, shade=0.2, hi=0.1, smooth=False))
            o.append(shape([(x - 18, -300), (x + 18, -300), (x + 18, -400), (x, -424), (x - 18, -400)], INK,
                           seed=1095 + k, w=2, shade=0, hi=0, smooth=False))
    # curtains (drawn aside by `curtain` 0 closed .. 1 open)
    cw = 210 * (1 - 0.82 * curtain)
    for sx in (-1, 1):
        x_in = sx * (210 - cw)
        cp = [(sx * 214, -604), (x_in, -604), (x_in + sx * 8, -460), (x_in - sx * 6, -300), (sx * 214, -300)]
        o.append(shape(cp, BRICK, seed=1100 + sx, w=4, shade=0.2, hi=0.1, tex="ticks", tex_n=8, smooth=False))
        for k in range(4):
            xx = sx * 214 + (x_in - sx * 214) * (k + 1) / 5
            o.append(ink([(xx, -600), (xx + sx * 4, -450), (xx - sx * 3, -306)], w=2.2, seed=1110 + k + sx * 10,
                         color=BRK_SH))
        o.append(ink([(sx * 214, -380), (x_in, -400)], w=4, seed=1120 + sx, color=OCHRE))   # tie-back cord
    # carved arch + canopy
    arch = [(-280, -600), (280, -600), (280, -700), (200, -760), (0, -800), (-200, -760), (-280, -700)]
    o.append(shape(arch, WOODD, seed=1130, w=5, shade=0.2, hi=0.12, tex="ticks", tex_n=10, smooth=False))
    o.append(shape([(-210, -600), (210, -600), (190, -660), (0, -700), (-190, -660)], OCHRE, seed=1131, w=3.5,
                   shade=0.22, hi=0.2, tex="dots", tex_n=10, smooth=False))
    for k in range(9):   # scallops along the arch underside
        x = -200 + k * 50
        o.append(ink([(x - 25, -604), (x, -590), (x + 25, -604)], w=4, seed=1140 + k, color=BRICK))
    for k in range(5):   # painted peacock-eye dots on the arch
        x = -160 + k * 80
        y = -660 - 30 * np.cos((x / 200) * 1.2)
        o.append(shape(ellipse_pts(x, y, 14, 18, n=10), TEAL, seed=1150 + k, w=2, shade=0.2, hi=0.2))
        o.append(dot(x, y, 6, OCHRE))
    # roof finial
    o.append(shape([(-20, -800), (20, -800), (8, -860), (0, -880), (-8, -860)], OCHRE, seed=1160, w=3, shade=0.2, hi=0.25, smooth=False))
    return "".join(o)


def booth(t, curtain=0.0, backdrop="well", skirt_lift=0.0, bells=True, lamps=False):
    o = [booth_static(round(curtain, 2), backdrop, round(skirt_lift, 2))]
    if bells:
        for k in range(7):
            x = -240 + k * 80
            y = -740 + 34 * (abs(x) / 240) ** 2 - 30
            o.append(bell(t, x, y + 40, 0.8, seed=k))
    if lamps:
        for k in range(5):
            o.append(diya(t, -180 + k * 90, -282, 0.7, seed=k))
    return "".join(o)


# ================================================================== banyan
@lru_cache(None)
def banyan(night=False):
    """the banyan: a thick knotted trunk, a domed canopy and hanging aerial roots. Origin = trunk base."""
    canopy_c = NIGHT_DK if night else WOODD
    canopy_hi = NIGHT if night else WOODD_HI
    trunk_c = WOODD_DK if night else WOODD
    o = []
    rng = np.random.default_rng(55)
    # crown silhouette: one big lumpy dome
    crown = ellipse_pts(0, -1250, 820, 340, n=30, lump=0.08, seed=5)
    o.append(shape(crown, canopy_c, seed=1199, w=5, shade=0.12, hi=0.06, hi_col=canopy_hi, tex="dots", tex_n=60))
    for k in range(16):   # leaf clumps along the top edge and inside
        a = np.pi + (k / 15) * np.pi
        x = np.cos(a) * 760 + rng.uniform(-40, 40)
        y = -1250 + np.sin(a) * 320 + rng.uniform(0, 60)
        o.append(shape(ellipse_pts(x, y, rng.uniform(120, 190), rng.uniform(80, 120), n=14, lump=0.14, seed=k),
                       canopy_c, seed=1200 + k, w=4, shade=0.22, hi=0.14, tex="dots", tex_n=10, hi_col=canopy_hi))
    o.append(shape([(-150, 0), (-100, -380), (-150, -760), (-70, -1050), (70, -1050), (140, -760), (100, -380), (170, 0),
                    (60, -20), (0, 10), (-60, -16)],
                   trunk_c, seed=1230, w=6, shade=0.2, hi=0.1, tex="ticks", tex_n=24, smooth=False))
    for k in range(8):    # bark folds
        x = -80 + (k % 4) * 50
        y = -60 - k * 110
        o.append(ink([(x, y), (x + 14, y - 70), (x + 4, y - 140)], w=3, seed=1240 + k, color=INK))
    for sx in (-1, 1):    # big limbs into the crown
        o.append(ink([(sx * 40, -950), (sx * 320, -1080), (sx * 680, -1130)], w=64, seed=1250 + sx, color=trunk_c,
                     taper=(0.0, 0.9)))
        o.append(ink([(sx * 200, -1040), (sx * 420, -1220), (sx * 520, -1330)], w=30, seed=1252 + sx, color=trunk_c,
                     taper=(0.0, 0.9)))
    for k in range(30):   # aerial roots hanging down
        x = rng.uniform(-760, 760)
        if abs(x) < 190:
            continue
        y0 = -1060 + abs(x) * 0.1
        L = rng.uniform(300, 1000)
        o.append(ink([(x, y0), (x + rng.uniform(-14, 14), y0 + L * 0.5), (x + rng.uniform(-24, 24), y0 + L)],
                     w=rng.uniform(3, 7), seed=1260 + k, color=trunk_c, taper=(0.0, 0.7)))
    for k in range(12):   # lower canopy fringe
        x = -720 + k * 130
        y = -960 - 40 * np.cos(k * 1.1) - (1 - (x / 760) ** 2) * 120
        o.append(shape(ellipse_pts(x, y, 110, 60, n=12, lump=0.18, seed=k + 40), canopy_c, seed=1300 + k, w=4,
                       shade=0.24, hi=0.12, tex="dots", tex_n=6, hi_col=canopy_hi))
    return "".join(o)


# ================================================================== village
@lru_cache(None)
def mud_house(w=420, h=300, seed=0, door=True, lit=False):
    """flat-roofed mud house, origin = centre of its base"""
    o = [shape([(-w / 2, 0), (w / 2, 0), (w / 2 - 6, -h), (-w / 2 + 4, -h)], MUD, seed=1400 + seed, w=4.5, shade=0.16,
               hi=0.08, tex="dots", tex_n=22, smooth=False)]
    o.append(shape([(-w / 2 - 14, -h), (w / 2 + 14, -h), (w / 2 + 10, -h - 30), (-w / 2 - 10, -h - 30)], SAND_SH,
                   seed=1410 + seed, w=3.5, shade=0.2, hi=0.2, smooth=False))
    for k in range(5):   # roof beams poking out
        x = -w / 2 + 30 + k * (w - 60) / 4
        o.append(shape([(x - 7, -h - 6), (x + 7, -h - 6), (x + 7, -h + 14), (x - 7, -h + 14)], WOODD, seed=1420 + seed + k,
                       w=2, shade=0.2, hi=0.2, smooth=False))
    # white mandana zigzag band
    for k in range(int(w / 40)):
        x = -w / 2 + 20 + k * 40
        o.append(ink([(x, -40), (x + 20, -62), (x + 40, -40)], w=3, seed=1430 + seed + k, color=SAND_HI))
    if door:
        o.append(shape([(-50, 0), (50, 0), (50, -170), (0, -196), (-50, -170)], WOODD, seed=1440 + seed, w=4, shade=0.2,
                       hi=0.12, tex="ticks", tex_n=6, smooth=False))
        o.append(ink([(0, 0), (0, -186)], w=2.4, seed=1441 + seed))
        for k in range(3):
            o.append(dot(-20, -40 - k * 50, 4, OCHRE) + dot(20, -40 - k * 50, 4, OCHRE))
    win_col = OCHRE if lit else INK
    o.append(shape([(w / 2 - 110, -150), (w / 2 - 50, -150), (w / 2 - 50, -210), (w / 2 - 110, -210)], win_col,
                   seed=1450 + seed, w=3.5, shade=0 if lit else 0.2, hi=0, smooth=False))
    o.append(ink([(w / 2 - 80, -150), (w / 2 - 80, -210)], w=3, seed=1451 + seed, color=WOODD))
    # cracks
    o.append(ink([(-w / 2 + 40, -h + 20), (-w / 2 + 60, -h + 70), (-w / 2 + 46, -h + 120)], w=2, seed=1460 + seed,
                 color=MUD_SH))
    return "".join(o)


def footprints(x0, y0, x1, y1, n, seed=0, col=SAND_SH):
    o = []
    for k in range(n):
        p = k / max(1, n - 1)
        x = x0 + (x1 - x0) * p + (12 if k % 2 else -12)
        y = y0 + (y1 - y0) * p
        s = 0.5 + 0.6 * (y - 1000) / 1200
        o.append(shape(ellipse_pts(x, y, 10 * s, 17 * s, n=8), col, seed=1500 + seed * 50 + k, w=0, outline=False,
                       shade=0, hi=0))
    return "".join(o)


@lru_cache(None)
def dawn_sky(horizon=1150):
    o = [D.rect(X0, -900, X1, horizon, NIGHT)]
    bands = ((NIGHT_HI, 720), (OCH_SH, 430), (OCHRE, 250), (OCH_HI, 110))
    for k, (col, off) in enumerate(bands):
        pts = [(x, horizon - off + 40 * np.sin(x / 380 + k * 1.7)) for x in np.linspace(X0, X1, 14)]
        o.append(shape(pts + [(X1, horizon + 10), (X0, horizon + 10)], col, seed=1590 + k, w=0, outline=False, shade=0,
                       hi=0))
    # the rising sun's glow behind the dunes
    o.append(shape(ellipse_pts(1300, horizon - 20, 220, 120, n=20), "#F6EAD0", seed=1599, w=0, outline=False, shade=0,
                   hi=0).replace('fill="#F6EAD0"', 'fill="#F6EAD0" fill-opacity="0.6"', 1))
    rng = np.random.default_rng(31)
    for k in range(26):
        o.append(dot(rng.uniform(X0, X1), rng.uniform(-300, horizon - 900), rng.uniform(1, 2.4), PAPER))
    for k, (x, y, w) in enumerate(((-200, 420, 380), (820, 330, 320), (1400, 560, 260))):
        o.append(shape(ellipse_pts(x, y, w, 24, n=16, lump=0.2, seed=k), NIGHT_HI, seed=1600 + k, w=2.4, shade=0.3,
                       hi=0.25, hi_col=OCH_HI))
    return "".join(o)


@lru_cache(None)
def night_sky(horizon=1150):
    o = [D.rect(X0, -900, X1, horizon, NIGHT_DK)]
    o.append(D.poly([(X0, horizon - 420), (X1, horizon - 480), (X1, horizon), (X0, horizon)], NIGHT))
    rng = np.random.default_rng(37)
    for k in range(70):
        o.append(dot(rng.uniform(X0, X1), rng.uniform(-600, horizon - 300), rng.uniform(1, 2.8), PAPER))
    o.append(shape(ellipse_pts(1260, 120, 80, 80, n=18), PAPER, seed=1620, w=4, shade=0.14, hi=0.1))   # moon
    for k, (cx, cy, r) in enumerate(((1240, 100, 12), (1284, 140, 9))):
        o.append(shape(ellipse_pts(cx, cy, r, r, n=8), SAND_SH, seed=1621 + k, w=1.6, shade=0, hi=0))
    return "".join(o)


@lru_cache(None)
def dunes(horizon=1150, night=False):
    c1, c2 = (NIGHT, NIGHT_DK) if night else (OCH_SH, SAND_SH)
    o = [shape([(X0, horizon + 30), (-300, horizon - 70), (300, horizon - 10), (900, horizon - 110), (1500, horizon - 30),
                (X1, horizon - 80), (X1, horizon + 200), (X0, horizon + 200)], c1, seed=1630, w=4, shade=0, hi=0.05)]
    o.append(shape([(X0, horizon + 120), (-100, horizon + 40), (700, horizon + 110), (1300, horizon + 30),
                    (X1, horizon + 90), (X1, 3000), (X0, 3000)], SAND if not night else "#283150", seed=1631, w=4.5,
                   shade=0, hi=0.04))
    rng = np.random.default_rng(39)
    for k in range(60):   # wind ripples in the sand
        x = rng.uniform(X0, X1)
        y = rng.uniform(horizon + 160, 2600)
        L = 40 + (y - horizon) * 0.08
        o.append(ink([(x, y), (x + L * 0.5, y - 5), (x + L, y)], w=2.2, seed=1640 + k, color=c2 if not night else NIGHT_DK))
    for k in range(10):   # khejri scrub
        x = rng.uniform(X0, X1)
        y = rng.uniform(horizon + 60, horizon + 260)
        o.append(ink([(x, y), (x + 4, y - 40), (x - 10, y - 70)], w=4, seed=1700 + k, color=WOODD_DK))
        o.append(ink([(x + 4, y - 40), (x + 26, y - 60)], w=3, seed=1720 + k, color=WOODD_DK))
    return "".join(o)


@lru_cache(None)
def village_dawn_static():
    H = 1150
    o = [dawn_sky(H), dunes(H)]
    o.append(g(mud_house(460, 300, 1, True, False), -380, H + 150, 0, 0.9))
    o.append(g(mud_house(360, 260, 2, False, True), -40, H + 110, 0, 0.75))
    o.append(g(banyan(), 820, H + 420, 0, 0.8))
    o.append(g(booth_static(0.0, "well"), 860, H + 520, 0, 0.72))
    # villagers' footprints: they walked up and stopped short of the booth
    for k, (x0, y0) in enumerate(((-200, 2400), (240, 2500), (520, 2600), (60, 2200))):
        o.append(footprints(x0, y0, 520 + k * 40, 1800 + k * 30, 8, seed=k))
    # the booth itself has no tracks: smooth sand ring around it
    o.append(op(shape(ellipse_pts(860, H + 540, 330, 70, n=20), SAND_HI, seed=1800, w=0, outline=False, shade=0, hi=0),
                SAND_HI, 0.5))
    return "".join(o)


def village_dawn(t):
    o = [village_dawn_static()]
    for k in range(7):   # the booth's bells ringing with no wind
        x = 860 + (-240 + k * 80) * 0.72
        o.append(bell(t, x, 1150 + 520 - 0.72 * 740, 0.58, seed=k, amp=16))
    for k in range(3):   # kites circling
        a = t * 0.35 + k * 2.1
        o.append(kite_bird(t, 600 + np.cos(a) * 380, 380 + np.sin(a) * 70 + k * 30, 0.8, k))
    for k in range(4):   # sand drifting low
        x = ((k * 700 + t * 60) % 2800) - 900
        o.append(op(shape(ellipse_pts(x, 1520 + k * 70, 360, 22, n=14, lump=0.2, seed=k), SAND_HI, seed=1810 + k, w=0,
                          outline=False, shade=0, hi=0), SAND_HI, 0.2))
    return "".join(o)


# ================================================================== the show at night
@lru_cache(None)
def booth_night_static():
    H = 1150
    o = [night_sky(H), dunes(H, night=True)]
    o.append(g(mud_house(460, 300, 1, True, True), -380, H + 150, 0, 0.9))
    o.append(g(banyan(night=True), 540, H + 520, 0, 1.1))
    return "".join(o)


def booth_night(t, curtain=1.0, show=None, crowd=True, clap_t=None):
    """wide night shot: booth lit by footlights, crowd from behind. show(t) draws puppets in stage coords."""
    o = [booth_night_static()]
    bx, by, bs = 540, 1670, 1.05
    inner = booth(t, curtain, "well", 0.0, True, True)
    if show:
        inner = inner.replace("<!--SHOW-->", "")
        inner += show(t)
    o.append(g(inner, bx, by, 0, bs))
    if crowd:
        for row in range(2):
            for k in range(7 - row):
                x = -60 + k * 190 + row * 95 + (13 * np.sin(k * 3.7))
                y = 2140 + row * 170
                s = 0.95 + row * 0.18
                o.append(g(KC.villager_back(k + row * 3, 1900 + k * 13 + row * 101), x, y, 0, s))
                if clap_t is not None and (k + row) % 2 == 0:
                    o.append(g(KC.clap(clap_t, k + row), x + 30, y - 330 * s, 0, s))
    return "".join(o)


def stage_front(t, curtain=1.0, backdrop="well", lamps=True, puppets=None, s=1.9):
    """close on the stage window. puppets(t) draws in booth-local coords (stage floor y=-300)."""
    o = [D.rect(X0, -900, X1, 3000, NIGHT_DK)]
    inner = booth(t, curtain, backdrop, 0.0, True, lamps)
    if puppets:
        # puppets sit between backdrop and curtains: draw booth, puppets, then curtains again on top
        inner += puppets(t)
        inner += _curtains_only(round(curtain, 2))
        if lamps:
            for k in range(5):
                inner += diya(t, -180 + k * 90, -282, 0.7, seed=k)
    o.append(g(inner, 540, 1500, 0, s))
    return "".join(o)


@lru_cache(None)
def _curtains_only(curtain):
    o = []
    cw = 210 * (1 - 0.82 * curtain)
    for sx in (-1, 1):
        x_in = sx * (210 - cw)
        cp = [(sx * 214, -604), (x_in, -604), (x_in + sx * 8, -460), (x_in - sx * 6, -300), (sx * 214, -300)]
        o.append(shape(cp, BRICK, seed=1100 + sx, w=4, shade=0.2, hi=0.1, tex="ticks", tex_n=8, smooth=False))
        o.append(ink([(sx * 214, -380), (x_in, -400)], w=4, seed=1120 + sx, color=OCHRE))
    o.append(shape([(-210, -600), (210, -600), (190, -660), (0, -700), (-190, -660)], OCHRE, seed=1131, w=3.5,
                   shade=0.22, hi=0.2, tex="dots", tex_n=10))
    o.append(shape([(-236, -300), (236, -300), (236, -280), (-236, -280)], WOODD, seed=1040, w=3.5, shade=0.2, hi=0.2,
                   smooth=False))
    return "".join(o)


# ================================================================== the well
@lru_cache(None)
def well_static(pots=True):
    H = 1100
    o = [dawn_sky(H)]
    o.append(D.rect(X0, H, X1, 3000, SAND))
    o.append(g(mud_house(520, 340, 3, True, False), -300, H + 120, 0, 1.0))
    o.append(g(mud_house(420, 280, 4, False, False), 1500, H + 100, 0, 0.9))
    # stone parapet (front face) and rim
    cx, cy = 540, 1640
    o.append(shape([(cx - 330, cy), (cx + 330, cy), (cx + 320, cy + 260), (cx - 320, cy + 260)], MUD, seed=1900, w=5,
                   shade=0.16, hi=0.08, tex="dots", tex_n=30, smooth=False))
    for r in range(3):   # stone courses
        y = cy + 70 + r * 70
        o.append(ink([(cx - 322, y), (cx + 322, y + 2)], w=2.4, seed=1910 + r, color=MUD_SH))
        for k in range(6):
            x = cx - 300 + k * 110 + (55 if r % 2 else 0)
            o.append(ink([(x, y - 68), (x + 2, y)], w=2.2, seed=1920 + r * 10 + k, color=MUD_SH))
    o.append(shape(ellipse_pts(cx, cy, 340, 70, n=24), SAND_SH, seed=1950, w=5, shade=0.12, hi=0.1))
    o.append(shape(ellipse_pts(cx, cy + 4, 280, 50, n=24), INK, seed=1951, w=3, shade=0, hi=0))
    # pulley frame
    for sx in (-1, 1):
        o.append(shape([(cx + sx * 300 - 16, cy + 10), (cx + sx * 300 + 16, cy + 10), (cx + sx * 296 + 12, cy - 520),
                        (cx + sx * 296 - 12, cy - 520)], WOODD, seed=1960 + sx, w=4, shade=0.2, hi=0.12, tex="ticks",
                       tex_n=6, smooth=False))
    o.append(shape([(cx - 330, cy - 500), (cx + 330, cy - 510), (cx + 330, cy - 540), (cx - 330, cy - 532)], WOODD,
                   seed=1965, w=4, shade=0.2, hi=0.15, smooth=False))
    o.append(shape(ellipse_pts(cx, cy - 480, 34, 34, n=14), WOODD_HI, seed=1966, w=3.5, shade=0.2, hi=0.2))
    o.append(dot(cx, cy - 480, 7, INK))
    if pots:
        for k, (x, s) in enumerate(((cx - 170, 1.0), (cx - 60, 0.86))):
            o.append(g(brass_pot(k), x, cy - 30, 0, s))
    return "".join(o)


@lru_cache(None)
def brass_pot(seed=0):
    o = [shape([(-60, 0), (-74, -60), (-56, -110), (-28, -126), (-30, -146), (30, -146), (28, -126), (56, -110), (74, -60),
                (60, 0)], OCHRE, seed=2000 + seed, w=4, shade=0.22, hi=0.18)]
    o.append(shape(ellipse_pts(0, -148, 40, 10, n=12), OCH_HI, seed=2010 + seed, w=3, shade=0.2, hi=0))
    o.append(ink([(-70, -64), (0, -54), (70, -64)], w=2.4, seed=2011 + seed, color=OCH_SH))
    o.append(shape([(-24, -96), (-10, -100), (-14, -70), (-28, -72)], OCH_HI, seed=2012 + seed, w=0, outline=False,
                   shade=0, hi=0))
    return "".join(o)


def well_morning(t, pots=True, ripple=1.0):
    o = [well_static(pots)]
    cx, cy = 540, 1640
    o.append(g(ink([(0, 0), (0, 470)], w=2, seed=2020, color=tone(PAPER)[1]), cx, cy - 480, 2 * np.sin(t * 1.3)))
    for k in range(3):   # the water inside trembles though nothing touched it
        r = ((t * 60 * ripple + k * 70) % 210)
        a = max(0, 1 - r / 210)
        o.append(op(ink([(cx - r, cy + 6), (cx, cy + 6 + r * 0.16), (cx + r, cy + 6)], w=2.4, seed=2030 + k,
                        color=NIGHT_HI), NIGHT_HI, round(a, 2)) if r > 8 else "")
    for k in range(2):
        a = t * 0.4 + k * 3
        o.append(kite_bird(t, 400 + np.cos(a) * 300, 300 + np.sin(a) * 60, 0.7, k + 5))
    return "".join(o)


# ================================================================== Dadi's doorstep
@lru_cache(None)
def doorstep_static():
    o = [D.rect(X0, -900, X1, 1500, MUD)]
    o.append(D.stipple([(X0, -900), (X1, -900), (X1, 1500), (X0, 1500)], 400, 2100, MUD_SH, 2.6, 0.6))
    # mandana patterns: white geometric chalk-lime drawings on the mud wall
    for k in range(3):
        cx = -40 + k * 560
        cy = 300
        for r in (90, 66, 40):
            pts = [(cx + r * np.cos(a), cy + r * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 9)][:-1]
            o.append(ink(pts + pts[:1], w=3, seed=2110 + k * 3 + r, color=SAND_HI, smooth=False))
        for j in range(8):
            a = j * np.pi / 4
            o.append(dot(cx + 112 * np.cos(a), cy + 112 * np.sin(a), 6, SAND_HI))
    for k in range(int((X1 - X0) / 50)):   # zigzag skirting
        x = X0 + k * 50
        o.append(ink([(x, 1400), (x + 25, 1370), (x + 50, 1400)], w=3.4, seed=2130 + k, color=SAND_HI))
    # carved wooden door with brass studs
    o.append(shape([(330, 1500), (750, 1500), (750, 700), (540, 600), (330, 700)], WOODD, seed=2150, w=6, shade=0.2,
                   hi=0.12, tex="ticks", tex_n=18, smooth=False))
    o.append(ink([(540, 1500), (540, 610)], w=4, seed=2151))
    for k in range(6):
        for sx in (-1, 1):
            o.append(shape(ellipse_pts(540 + sx * 110, 780 + k * 120, 9, 9, n=8), OCHRE, seed=2160 + k + sx * 10, w=2.2,
                           shade=0.25, hi=0.3))
    o.append(shape([(310, 700), (540, 590), (770, 700), (770, 660), (540, 556), (310, 660)], BRICK, seed=2170, w=4,
                   shade=0.2, hi=0.1, smooth=False))   # painted lintel
    # the lamp niche
    o.append(shape([(830, 1060), (990, 1060), (990, 920), (910, 870), (830, 920)], INK, seed=2180, w=4, shade=0, hi=0, smooth=False))
    o.append(D.rect(X0, 1500, X1, 3000, SAND_SH))
    o.append(shape([(260, 1500), (820, 1500), (860, 1580), (220, 1580)], MUD, seed=2190, w=4, shade=0.2, hi=0.1, smooth=False))   # step
    return "".join(o)


def doorstep(t, lamp=True, door_open=0.0):
    o = [doorstep_static()]
    if door_open > 0:
        o.append(shape([(540, 1500), (540 + 210 * (1 - door_open), 1500), (540 + 210 * (1 - door_open), 650),
                        (540, 610)], INK, seed=2195, w=0, outline=False, shade=0, hi=0))
    o.append(diya(t, 898, 1056, 1.1, seed=3, lit=lamp))
    return "".join(o)


# ================================================================== behind the stage: hanging puppets
@lru_cache(None)
def booth_inside_static():
    o = [D.rect(X0, -900, X1, 3000, WOODD_DK)]
    for k in range(18):   # back wall planks with gaps of dawn light
        x = X0 + k * 170
        o.append(shape([(x, -900), (x + 160, -900), (x + 160, 2400), (x, 2400)], WOODD, seed=2200 + k, w=4, shade=0.15,
                       hi=0.08, tex="ticks", tex_n=10, smooth=False))
        if k % 3 == 1:
            o.append(op(D.poly([(x + 160, -900), (x + 170, -900), (x + 300, 2400), (x + 250, 2400)], OCH_HI), OCH_HI, 0.35))
    o.append(shape([(X0, 420), (X1, 400), (X1, 470), (X0, 490)], WOODD_HI, seed=2240, w=5, shade=0.2, hi=0.15,
                   smooth=False, tex="ticks", tex_n=20))   # the beam
    o.append(D.rect(X0, 2400, X1, 3000, SAND_SH))
    return "".join(o)


def booth_inside(t, kinds=("king", "woman", "ganga", "man", "dancer"), new_index=2, new_swing=0.0):
    """puppets hang from the beam at y~450; the newest one (Ganga) still swings"""
    o = [booth_inside_static()]
    n = len(kinds)
    for k, kind in enumerate(kinds):
        x = 540 + (k - (n - 1) / 2) * 300
        sw = KC.puppet_sway(t, k, 1.5) + (new_swing * 9 * np.sin(t * 2.2) if k == new_index else 0)
        o.append(KC.puppet(kind, x, 820, 0.9, sway=sw, arm_l=-6, arm_r=6, droop=0.15, seed=k, string_top=450))
    return "".join(o)


# ================================================================== under the stage
@lru_cache(None)
def under_stage_static(lid=0.0):
    o = [D.rect(X0, -900, X1, 3000, INK)]
    for k in range(14):   # stage planks overhead
        x = X0 + k * 210
        o.append(shape([(x, 200), (x + 200, 200), (x + 200, 300), (x, 300)], WOODD_DK, seed=2300 + k, w=4, shade=0.2,
                       hi=0.1, smooth=False, tex="ticks", tex_n=4))
    for sx in (-1, 1):
        o.append(shape([(540 + sx * 640 - 30, 300), (540 + sx * 640 + 30, 300), (540 + sx * 640 + 30, 2000),
                        (540 + sx * 640 - 30, 2000)], WOODD_DK, seed=2320 + sx, w=4, shade=0.2, hi=0.1, smooth=False))
    o.append(D.rect(X0, 1700, X1, 3000, "#283150"))   # sand floor in shadow
    o.append(D.stipple([(X0, 1700), (X1, 1700), (X1, 3000), (X0, 3000)], 200, 2330, NIGHT_DK, 2.4, 0.7))
    # the wooden box
    bx, by = 540, 1800
    o.append(shape([(bx - 300, by), (bx + 300, by), (bx + 300, by - 260), (bx - 300, by - 260)], WOODD, seed=2340, w=6,
                   shade=0.18, hi=0.1, tex="ticks", tex_n=16, smooth=False))
    for sx in (-1, 1):
        for sy in (0, 1):
            x = bx + sx * 300
            y = by - sy * 260
            o.append(shape([(x - 34 * sx, y), (x, y), (x, y - 34 + sy * 68), (x - 34 * sx, y - 34 + sy * 68)][:3] +
                           [(x - 34 * sx, y)], OCHRE, seed=2350 + sx + sy * 3, w=2.6, shade=0.25, hi=0.3, smooth=False))
    o.append(shape(ellipse_pts(bx, by - 200, 26, 30, n=10), OCHRE, seed=2360, w=3, shade=0.25, hi=0.3))   # latch
    # carved lotus on the front
    for j in range(8):
        a = j * np.pi / 4
        o.append(shape(ellipse_pts(bx + 50 * np.cos(a), by - 110 + 50 * np.sin(a), 22, 12, n=8, rot=a), WOODD_HI,
                       seed=2370 + j, w=2.2, shade=0.2, hi=0.2))
    # the lid, opening up and back
    if lid > 0:
        h = 260 * lid
        o.append(shape([(bx - 300, by - 260), (bx + 300, by - 260), (bx + 290, by - 260 - h), (bx - 290, by - 260 - h)],
                       WOODD_HI, seed=2380, w=5, shade=0.15, hi=0.1, smooth=False, tex="ticks", tex_n=10))
    return "".join(o)


def under_stage(t, lid=0.0, puppet_rise=0.0, kind="chhoti"):
    o = [under_stage_static(round(lid, 2))]
    if puppet_rise > 0:
        # the puppet lies in the box, face up toward the light
        o.append(g(KC.puppet_head(kind, 6100), 540, 1700 - 120 * puppet_rise, 0, 1.15))
    return "".join(o)


# ================================================================== the device: Chhoti's slate
def slate(lines, t=99.0, sketch=None, write_speed=14.0, s=1.0):
    """a tin-framed school slate with chalk writing (Caveat), revealed letter by letter. Origin = slate centre."""
    o = [shape([(-430, -300), (430, -300), (430, 300), (-430, 300)], WOODD_HI, seed=2400, w=6, shade=0.16, hi=0.1,
               smooth=False, tex="ticks", tex_n=14)]
    o.append(shape([(-390, -262), (390, -262), (390, 262), (-390, 262)], "#262A36", seed=2401, w=4, shade=0.08, hi=0.05,
                   smooth=False))
    rng = np.random.default_rng(24)
    for k in range(40):   # old chalk smears
        x, y = rng.uniform(-360, 360), rng.uniform(-240, 240)
        o.append(op(ink([(x, y), (x + rng.uniform(30, 90), y + rng.uniform(-6, 6))], w=rng.uniform(6, 16), seed=2410 + k,
                        color=PAPER), PAPER, 0.06))
    o.append(ink([(-360, 230), (-300, 240)], w=8, seed=2460, color=PAPER))   # stick of chalk mark
    shown = int(t * write_speed)
    n = 0
    for k, (txt, size) in enumerate(lines):
        vis = txt[:max(0, shown - n)]
        n += len(txt)
        if vis:
            o.append(P.text(vis, -350, -170 + k * (size + 18), size, PAPER, family="Caveat", weight=600, anchor="start"))
    if sketch:
        o.append(sketch)
    return g("".join(o), 0, 0, 0, s)


def chalk(pts, w=4, seed=0):
    return ink(pts, w=w, seed=seed, color=PAPER, taper=(0.1, 0.1), wobble=1.4)


def chalk_booth(x, y, s=1.0, seed=0):
    """a child's chalk drawing of the booth under the banyan"""
    o = [chalk([(x - 80 * s, y), (x - 80 * s, y - 140 * s), (x + 80 * s, y - 140 * s), (x + 80 * s, y)], 4, seed)]
    o.append(chalk([(x - 100 * s, y - 140 * s), (x, y - 190 * s), (x + 100 * s, y - 140 * s)], 4, seed + 1))
    o.append(chalk([(x - 50 * s, y - 60 * s), (x - 50 * s, y - 110 * s), (x + 50 * s, y - 110 * s), (x + 50 * s, y - 60 * s)],
                   3, seed + 2))
    o.append(chalk([(x - 200 * s, y), (x - 210 * s, y - 220 * s)], 6, seed + 3))
    for k in range(5):
        a = np.pi + k * 0.3
        o.append(chalk([(x - 210 * s, y - 220 * s), (x - 210 * s + np.cos(a - 1.4) * 120 * s, y - 220 * s - np.sin(a) * 40 * s)],
                       3, seed + 4 + k))
    for k in range(4):   # bells
        o.append(chalk([(x - 70 * s + k * 46 * s, y - 145 * s), (x - 70 * s + k * 46 * s, y - 128 * s)], 3, seed + 10 + k))
    return "".join(o)
