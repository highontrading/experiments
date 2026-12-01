"""THE THIRTEENTH DOOR - detailed sets (v2). Built from detail.py set dressing."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, UMBER, SKIN, tone
import detail as D
import props as P

X0, X1 = -900, 1980


# =========================================================================== upstairs hall
@lru_cache(None)
def hall_static(night=False, door=True):
    o = [D.cornice(300), D.wallpaper(X0, 300, X1, 1110, seed=3)]
    o.append(D.peel(232, 312, 1.0, 11))
    o.append(D.peel(868, 760, 0.8, 12, flip=True))
    o.append(D.cobweb(-20, 300, 220, "tl", 21))
    o.append(D.cobweb(1100, 300, 200, "tr", 22))
    o.append(D.wainscot(1110, 340))
    o.append(D.floor(1450, 2100, 540, seed=4))
    o.append(D.runner_rug(-300, 1380, 1600, 90))
    # left: framed pictures over the hall table with its lamp and dead flowers
    o.append(g(D.frame_cluster(), 130, 640, 0, 0.75))
    o.append(g(D.hall_table(lit=night), 110, 1540, 0, 0.78))
    # right: the stern portrait over a stopped grandfather clock
    o.append(g(P.portrait(), 935, 440, 2, 0.75))
    o.append(g(D.clock_case(), 935, 1520, 0, 0.82))
    o.append(g(D.sconce(lit=False), 300, 760, 0, 1.0))
    o.append(g(D.sconce(lit=False), 780, 760, 0, -1.0, 1.0))
    if door:
        o.append(g(P.door_frame(), 540, 1450))
        # the wallpaper visibly runs under the frame edges (the clue)
        for x in (352, 728):
            for y in range(680, 1100, 110):
                o.append(g(D.damask_tile(6000), x, y, 0, 0.22))
    else:
        o.append(g(D.frame_cluster(), 540, 700, 0, 0.55))
    return "".join(o)


def hall(t, night=False, door=True, pendulum=True):
    o = [hall_static(night, door)]
    o.append(g(D.pendulum(t, swing=False), 935, 1520, 0, 0.82))   # the clock has stopped at 3:00
    if not night:   # two hard-edged sunbeams from a window off to the left, with dust
        for k, (x, w) in enumerate(((-120, 150), (110, 120))):
            o.append(D.poly([(x, 380), (x + w, 380), (x + w + 640, 2100), (x + 640, 2100)], "#F7EFDC", 0.16))
        o.append(D.dust_motes(t, -100, 400, 900, 1900, 40, 5))
    else:           # moonlight: a window-pane shape thrown across the floor
        for k in range(2):
            for j in range(2):
                x, y = -180 + k * 150, 1480 + j * 150
                o.append(D.poly([(x, y), (x + 130, y), (x + 230, y + 130), (x + 100, y + 130)], "#C9D2C0", 0.12))
    return "".join(o)


# =========================================================================== June's bedroom
@lru_cache(None)
def bedroom_static():
    o = [D.cornice(260), D.wallpaper(X0, 260, X1, 1080, seed=8)]
    o.append(D.cobweb(1100, 260, 180, "tr", 31))
    o.append(D.wainscot(1080, 320, seed=2))
    o.append(D.floor(1400, 2100, 400, seed=7))
    # braided oval rug
    for k in range(6):
        o.append(shape(ellipse_pts(560, 1780, 520 - k * 70, 120 - k * 16, n=24), (BRICK, OCHRE, TEAL)[k % 3],
                       seed=8000 + k, w=2.4, shade=0.1, hi=0.05))
    o.append(g(D.curtained_window(300, 460, night=True), 800, 900, 0, 1.0))
    # shelf with dolls and toy blocks (one says J)
    o.append(shape([(-120, 540), (330, 540), (330, 566), (-120, 566)], D.WOOD2, seed=8010, w=3, shade=0.25, hi=0.2,
                   smooth=False))
    for k, (x, c, letter) in enumerate(((0, OCHRE, "A"), (50, TEAL, "B"), (100, BRICK, "J"))):
        o.append(shape([(x - 22, 540), (x + 22, 540), (x + 22, 496), (x - 22, 496)], c, seed=8020 + k, w=2.4,
                       shade=0.25, hi=0.2, smooth=False))
        o.append(f'<text x="{x}" y="532" font-family="Liberation Serif" font-weight="700" font-size="34" '
                 f'fill="{PAPER}" text-anchor="middle">{letter}</text>')
    o.append(rag_doll(230, 540))
    return "".join(o)


@lru_cache(None)
def rag_doll(x, y):
    o = [shape(ellipse_pts(0, -60, 26, 28, n=10), "#E1C9A8", seed=8100, w=2.6, shade=0.2, hi=0.1),
         shape([(-30, -34), (30, -34), (40, 20), (-40, 20)], BRICK, seed=8101, w=2.6, shade=0.2, hi=0.1),
         D.thin([(-10, -66), (-4, -60)], 2.2, INK, 8102), D.thin([(4, -66), (10, -60)], 2.2, INK, 8103),   # X button eyes
         D.thin([(-10, -60), (-4, -66)], 2.2, INK, 8104), D.thin([(4, -60), (10, -66)], 2.2, INK, 8105),
         D.thin([(-8, -46), (0, -42), (8, -46)], 1.8, INK, 8106)]
    for k in range(6):
        o.append(D.thin([(-24 + k * 9, -86), (-30 + k * 10, -104)], 3, "#8A5A30", 8110 + k))
    return g("".join(o), x, y)


@lru_cache(None)
def bed_detailed(seed=0, quilt_cols=(BRICK, TEAL, OCHRE, PAPER)):
    """carved bed with a patchwork quilt and lace pillow, side-on, head to the left. Origin = floor centre."""
    o = []
    hb = [(-340, 0), (-340, -380), (-320, -420), (-260, -440), (-300, -400), (-300, 0)]
    o.append(shape(hb, D.WOOD2, seed=8200 + seed, w=4.5, shade=0.2, hi=0.12, hi_col=D.WOOD_HI))
    for k in range(4):
        o.append(D.thin([(-332, -100 - k * 70), (-308, -100 - k * 70)], 2, D.GRAIN, 8210 + seed + k))
    o.append(shape([(300, 0), (300, -240), (320, -270), (340, -240), (340, 0)], D.WOOD2, seed=8220 + seed, w=4.5,
                   shade=0.2, hi=0.12, hi_col=D.WOOD_HI))
    o.append(shape([(-310, -100), (310, -100), (310, -160), (-310, -160)], D.WOOD, seed=8230 + seed, w=4, shade=0.25,
                   hi=0.1, smooth=False))
    return "".join(o)


@lru_cache(None)
def quilt_detailed(seed=0, cols=(BRICK, TEAL, OCHRE, "#C9BD9C")):
    """patchwork quilt: squares with their own small patterns and visible stitches"""
    o = []
    outline = [(-300, -160), (-210, -226), (0, -238), (210, -232), (316, -214), (326, -112), (-310, -112)]
    o.append(shape(outline, cols[0], seed=8300 + seed, w=5, shade=0.18, hi=0.06))
    k = 0
    for i, x in enumerate(range(-280, 300, 72)):
        for j, y in enumerate((-226, -170)):
            c = cols[(i + j) % len(cols)]
            sq = [(x, y), (x + 70, y - 2), (x + 70, y + 54), (x, y + 56)]
            o.append(shape(sq, c, seed=8310 + seed + k, w=1.6, shade=0.2, hi=0.08, smooth=False))
            if (i + j) % 2 == 0:
                o.append(dot(x + 22, y + 18, 3, PAPER) + dot(x + 48, y + 38, 3, PAPER))
            for s in range(5):  # running stitches
                o.append(D.thin([(x + 6 + s * 13, y + 2), (x + 12 + s * 13, y + 2)], 1.2, PAPER, 8400 + seed + k * 5 + s,
                                op=0.8))
            k += 1
    return "".join(o)


@lru_cache(None)
def nightstand():
    o = [shape([(-90, 0), (-90, -260), (90, -260), (90, 0)], D.WOOD2, seed=8500, w=4, shade=0.2, hi=0.12,
               hi_col=D.WOOD_HI, smooth=False),
         shape([(-110, -260), (110, -260), (104, -284), (-104, -284)], D.WOOD, seed=8501, w=3.5, shade=0.25, hi=0.2,
               smooth=False),
         shape([(-70, -220), (70, -220), (70, -150), (-70, -150)], D.WOOD, seed=8502, w=2.6, shade=0.2, hi=0.1,
               smooth=False), dot(0, -185, 6, OCHRE)]
    # glass of water and the red diary
    o.append(shape([(30, -284), (66, -284), (62, -360), (34, -360)], "#C9D2C0", seed=8510, w=2.4, shade=0.2, hi=0.4,
                   hi_col="#F7EFDC"))
    o.append(shape([(-96, -284), (-10, -284), (-14, -306), (-92, -306)], BRICK, seed=8511, w=2.4, shade=0.25, hi=0.15,
                   smooth=False))
    return "".join(o)


def bedroom(t):
    return bedroom_static()


# =========================================================================== the farmhouse at dusk
@lru_cache(None)
def farmhouse_detailed():
    o = []
    body = [(-320, 0), (-312, -540), (316, -556), (326, 0)]
    o.append(shape(body, "#B3A687", seed=9000, w=6, shade=0.16, hi=0.06, shade_col="#867B60", smooth=False))
    for k in range(13):  # clapboards with shadow lines and missing boards
        y = -30 - k * 40
        o.append(D.thin([(-318, y), (322, y - 10)], 2.2, "#6E654E", 9001 + k))
        o.append(D.poly([(-318, y), (322, y - 10), (322, y - 4), (-318, y + 6)], "#867B60", 0.6))
    o.append(D.poly([(180, -260), (260, -262), (260, -224), (180, -222)], "#2A2218"))     # a missing board
    # chimney
    o.append(shape([(150, -560), (150, -780), (230, -780), (230, -566)], BRICK, seed=9010, w=4, shade=0.2, hi=0.1,
                   smooth=False))
    for k in range(7):
        o.append(D.thin([(150, -580 - k * 28), (230, -582 - k * 28)], 1.4, tone(BRICK)[1], 9011 + k))
    # roof with shingle rows
    roof = [(-380, -510), (4, -870), (384, -530)]
    o.append(shape(roof, "#2A2018", seed=9020, w=6, shade=0.1, hi=0.05, smooth=False))
    for k in range(8):
        v = k / 8
        ya, yb = -510 - 360 * v, -530 - 340 * v
        xa, xb = -380 + 384 * v, 384 - 380 * v
        o.append(D.thin([(xa, ya), (xb, yb)], 1.6, "#4A3B2C", 9021 + k))
        for j in range(int((xb - xa) / 46)):
            x = xa + 23 + j * 46 + (k % 2) * 23
            o.append(D.thin([(x, ya - 2 - (x - xa) * (yb - ya) / max(1, xb - xa)), (x, ya + 30 - (x - xa) * (yb - ya) / max(1, xb - xa))],
                            1.2, "#4A3B2C", 9100 + k * 30 + j))
    # attic window
    o.append(shape([(-50, -700), (50, -702), (50, -610), (-50, -608)], "#14110D", seed=9030, w=4, shade=0, hi=0,
                   smooth=False))
    o.append(D.thin([(0, -702), (0, -608)], 4, "#2A2018", 9031) + D.thin([(-50, -655), (50, -656)], 4, "#2A2018", 9032))
    # windows with shutters; one lit with a curtain
    for k, (x, y, lit, broken) in enumerate(((-190, -410, False, True), (190, -420, True, False), (-190, -170, False, False),
                                             (190, -180, False, False))):
        o.append(shape([(x - 58, y - 76), (x + 58, y - 78), (x + 58, y + 76), (x - 58, y + 78)],
                       OCHRE if lit else "#16130F", seed=9040 + k, w=4, shade=0.15, hi=0.3 if lit else 0,
                       hi_col="#FFE7A8", smooth=False))
        if lit:
            o.append(D.poly([(x - 58, y - 76), (x - 10, y - 76), (x - 30, y + 76), (x - 58, y + 78)], "#E8DCC0", 0.85))
        o.append(D.thin([(x, y - 78), (x, y + 78)], 4, "#2A2018", 9050 + k))
        o.append(D.thin([(x - 58, y), (x + 58, y)], 4, "#2A2018", 9060 + k))
        for sx in (-1, 1):
            rot = 18 if (broken and sx < 0) else 0
            sh = g(shape([(0, -80), (44 * sx, -80), (44 * sx, 80), (0, 80)], "#3D4A3A", seed=9070 + k + (sx > 0) * 9,
                         w=3, shade=0.2, hi=0.1, smooth=False) +
                   "".join(D.thin([(4 * sx, yy), (40 * sx, yy)], 1.4, "#22291F", 9090 + k * 10 + j)
                           for j, yy in enumerate(range(-70, 80, 16))), x + sx * 62, y, rot)
            o.append(sh)
    # porch: roof, posts, railing spindles, steps, rocking chair, screen door
    o.append(shape([(-360, -250), (360, -262), (372, -226), (-372, -214)], "#2A2018", seed=9100, w=4, shade=0.1,
                   hi=0.05, smooth=False))
    for k in range(6):
        x = -330 + k * 132
        o.append(shape([(x - 8, -220), (x + 8, -220), (x + 8, 0), (x - 8, 0)], "#8C8167", seed=9110 + k, w=2.6,
                       shade=0.25, hi=0.1, smooth=False))
    o.append(D.thin([(-340, -90), (-60, -92)], 5, "#5A4F3C", 9120) + D.thin([(60, -94), (340, -96)], 5, "#5A4F3C", 9121))
    for k in range(22):
        x = -330 + k * 13 if k < 11 else 70 + (k - 11) * 25
        o.append(D.thin([(x, -90), (x, -6)], 2.2, "#5A4F3C", 9130 + k))
    o.append(shape([(-40, 0), (-40, -170), (50, -172), (50, 0)], "#16130F", seed=9160, w=4, shade=0, hi=0, smooth=False))
    for k in range(3):
        o.append(shape([(-80 - k * 16, 20 + k * 22), (90 + k * 16, 20 + k * 22), (90 + k * 16, 40 + k * 22),
                        (-80 - k * 16, 40 + k * 22)], "#6E654E", seed=9170 + k, w=2.6, shade=0.2, hi=0.1, smooth=False))
    o.append(g(D.thin([(0, 0), (-10, -120), (40, -124)], 4, "#2A2018", 9180) +
               D.thin([(-30, 6), (60, 6)], 4, "#2A2018", 9181) + D.thin([(0, -60), (50, -60), (54, 0)], 4, "#2A2018", 9182),
               230, -8))
    return "".join(o)


@lru_cache(None)
def windmill_broken():
    o = [D.thin([(-50, 0), (-10, -420)], 7, "#1A1410", 9200), D.thin([(50, 0), (10, -420)], 7, "#1A1410", 9201)]
    for k in range(5):
        y = -k * 80
        o.append(D.thin([(-50 + k * 8, y), (42 - k * 8, y - 80)], 3, "#1A1410", 9202 + k))
    for k in range(7):   # missing blades
        if k in (2, 5):
            continue
        a = k * 2 * np.pi / 7 + 0.3
        o.append(D.thin([(0, -430), (np.cos(a) * 110, -430 + np.sin(a) * 110)], 6, "#1A1410", 9210 + k))
    return "".join(o)


@lru_cache(None)
def dusk_static(horizon=1300):
    o = [D.rect(X0, -900, X1, horizon, "#2B3A30")]
    o.append(D.poly([(X0, horizon - 520), (X1, horizon - 620), (X1, horizon), (X0, horizon)], "#4A5A44"))
    o.append(D.poly([(X0, horizon - 300), (X1, horizon - 380), (X1, horizon), (X0, horizon)], "#7A5A32"))
    o.append(D.poly([(X0, horizon - 140), (X1, horizon - 190), (X1, horizon), (X0, horizon)], "#A87A3A"))
    rng = np.random.default_rng(91)
    for k in range(40):   # stars
        o.append(dot(rng.uniform(X0, X1), rng.uniform(-200, horizon - 700), rng.uniform(1, 2.6), PAPER))
    for k, (x, y, w) in enumerate(((-100, 560, 420), (700, 470, 360), (1200, 640, 300))):   # long thin clouds
        o.append(shape(ellipse_pts(x, y, w, 26, n=16, lump=0.2, seed=k), "#5E6B57", seed=9300 + k, w=2.4, shade=0.3,
                       hi=0.2, hi_col="#C99A56"))
    o.append(shape(ellipse_pts(230, 360, 90, 90, n=18), PAPER, seed=9310, w=4, shade=0.12, hi=0.1))
    for k, (cx, cy, r) in enumerate(((210, 340, 14), (256, 380, 10), (226, 392, 7))):
        o.append(shape(ellipse_pts(cx, cy, r, r, n=8), tone(PAPER)[1], seed=9311 + k, w=1.6, shade=0, hi=0))
    hills = [(X0, horizon - 60), (-200, horizon - 160), (300, horizon - 80), (900, horizon - 190), (X1, horizon - 90),
             (X1, horizon + 10), (X0, horizon + 10)]
    o.append(shape(hills, "#1E2A20", seed=9320, w=4, shade=0, hi=0))
    for k in range(40):   # distant fence line
        x = -800 + k * 70
        o.append(D.thin([(x, horizon - 4), (x + 2, horizon - 40)], 2.4, "#14100C", 9330 + k))
    o.append(D.thin([(-800, horizon - 30), (2000, horizon - 34)], 1.6, "#14100C", 9329))
    o.append(D.rect(X0, horizon, X1, 3000, "#2A2418"))
    # dead cornfield rows
    for row in range(6):
        y = horizon + 60 + row * 70
        s = 0.35 + row * 0.13
        for k in range(int(20 - row * 2)):
            x = -700 + k * (2600 / (20 - row * 2)) + (row % 2) * 40
            if 300 < x < 820 and row < 4:
                continue
            h = (120 + (k * 37 % 40)) * s
            o.append(D.thin([(x, y), (x + 8 * s, y - h * 0.6), (x - 4 * s, y - h)], 2.6 * s + 0.6, "#5A4A2A",
                            9400 + row * 40 + k))
            o.append(D.thin([(x + 3, y - h * 0.5), (x + 30 * s, y - h * 0.4), (x + 46 * s, y - h * 0.2)], 1.8 * s + 0.4,
                            "#6E5A34", 9600 + row * 40 + k))
    # dirt road with ruts to the porch
    o.append(D.poly([(470, horizon + 80), (650, horizon + 80), (1100, 3000), (-200, 3000)], "#3A3020"))
    for x0 in (520, 600):
        o.append(D.thin([(x0, horizon + 90), (x0 + (x0 - 560) * 6, 2400)], 3, "#241C12", 9700 + x0))
    o.append(g(farmhouse_detailed(), 560, horizon + 80, -1.2, 0.95))
    o.append(g(windmill_broken(), 1080, horizon + 60, 3, 0.85))
    o.append(g(_dead_tree(), 40, horizon + 260, 0, 1.15))
    # mailbox at the end of the lane
    o.append(g(shape([(-6, 0), (-6, -150), (6, -150), (6, 0)], "#3A2E20", seed=9800, w=2.4, shade=0.2, hi=0.1,
                     smooth=False) +
               shape([(-46, -150), (46, -150), (46, -200), (0, -222), (-46, -200)], "#6E654E", seed=9801, w=3, shade=0.25,
                     hi=0.1) +
               f'<text x="0" y="-168" font-family="Liberation Serif" font-weight="700" font-size="22" fill="{INK}" '
               f'text-anchor="middle">CROWE</text>', 860, horizon + 520, 4, 1.0))
    return "".join(o)


@lru_cache(None)
def _dead_tree():
    o = [ink([(0, 0), (12, -320), (-24, -600)], w=52, seed=6600, color="#14100C", taper=(0.0, 0.9))]
    rng = np.random.default_rng(66)
    for k in range(9):
        y0 = -220 - k * 45
        a = rng.uniform(-2.8, -0.3)
        L = rng.uniform(140, 300)
        p1 = (np.cos(a) * L * 0.5, y0 + np.sin(a) * L * 0.5 - 20)
        p2 = (np.cos(a) * L, y0 + np.sin(a) * L)
        o.append(ink([(0, y0), p1, p2], w=20 - k * 1.5, seed=6601 + k, color="#14100C", taper=(0.0, 0.95)))
        o.append(ink([p1, (p1[0] + rng.uniform(-60, 60), p1[1] - rng.uniform(40, 90))], w=6, seed=6620 + k,
                     color="#14100C", taper=(0.0, 0.95)))
    o.append(g(shape([(-4, 0), (-4, -40), (4, -40), (4, 0)], "#14100C", seed=6650, w=1, shade=0, hi=0, smooth=False) +
               ink([(0, -40), (0, -140)], w=2, seed=6651, color="#14100C"), -110, -470))   # a frayed rope swing
    return "".join(o)


def dusk(t, horizon=1300):
    o = [dusk_static(horizon)]
    for k in range(5):
        a = t * 0.5 + k * 1.3
        x = 560 + np.cos(a) * (300 + k * 50)
        y = horizon - 960 + np.sin(a) * 90 + k * 26
        o.append(g(P.crow(t, k), x, y, 0, 0.7 if np.cos(a + np.pi / 2) > 0 else -0.7, 0.7))
    # mist drifting across the field
    for k in range(4):
        x = ((k * 700 + t * 40) % 2600) - 900
        o.append(shape(ellipse_pts(x, horizon + 120 + k * 60, 380, 34, n=14, lump=0.2, seed=k), PAPER, seed=9900 + k, w=0,
                       outline=False, shade=0, hi=0).replace(f'fill="{PAPER}"', f'fill="{PAPER}" fill-opacity="0.12"', 1))
    return "".join(o)


@lru_cache(None)
def moving_car():
    """a 1930s sedan piled with the family's luggage, facing right. Origin = ground centre."""
    o = []
    body = [(-300, -40), (-300, -120), (-220, -140), (-150, -250), (110, -250), (170, -150), (300, -130), (310, -40)]
    o.append(shape(body, "#2B2F2A", seed=9500, w=5, shade=0.18, hi=0.1, hi_col="#5A6658"))
    for k, (x0, x1) in enumerate(((-140, -20), (0, 100))):
        o.append(shape([(x0, -236), (x1, -236), (x1 + (30 if k else 0), -156), (x0 - (20 if not k else 0), -156)],
                       "#9FB0A0", seed=9501 + k, w=3, shade=0.2, hi=0.3, hi_col="#C9D2C0", smooth=False))
    o.append(shape([(-300, -60), (310, -60), (310, -40), (-300, -40)], "#16130F", seed=9503, w=2, shade=0, hi=0,
                   smooth=False))
    for x in (-190, 190):
        o.append(shape(ellipse_pts(x, -36, 56, 56, n=14), "#14100C", seed=9510 + x, w=4, shade=0.1, hi=0.1))
        o.append(shape(ellipse_pts(x, -36, 24, 24, n=10), "#8C8167", seed=9520 + x, w=2.4, shade=0.2, hi=0.2))
    o.append(shape(ellipse_pts(300, -120, 16, 16, n=8), OCHRE, seed=9530, w=2.4, shade=0.2, hi=0.4, hi_col="#FFE7A8"))
    # luggage roped to the roof: trunk, suitcases, a rolled mattress, a birdcage
    for k, (x, y, w, h, c) in enumerate(((-120, -250, 120, 70, "#5A4230"), (10, -250, 100, 56, BRICK),
                                         (-60, -320, 160, 50, "#8C7F66"), (60, -306, 60, 40, TEAL))):
        o.append(shape([(x, y), (x + w, y), (x + w, y - h), (x, y - h)], c, seed=9540 + k, w=3, shade=0.25, hi=0.15,
                       smooth=False))
        o.append(dot(x + w / 2, y - h / 2, 3, OCHRE))
    o.append(D.thin([(-130, -250), (-60, -380), (120, -240)], 2, "#C9BD9C", 9550))
    o.append(g(shape(ellipse_pts(0, 0, 26, 34, n=10), "#8C7F66", seed=9560, w=2.4, shade=0.1, hi=0.1) +
               "".join(D.thin([(x, -30), (x, 30)], 1.2, INK, 9561 + i) for i, x in enumerate(range(-20, 24, 8))),
               170, -296))
    return "".join(o)


@lru_cache(None)
def foreground_grass(x0, x1, y, seed=0):
    rng = np.random.default_rng(seed)
    o = []
    for k in range(int((x1 - x0) / 9)):
        x = x0 + k * 9 + rng.uniform(-4, 4)
        h = rng.uniform(90, 240)
        lean = rng.uniform(-40, 40)
        o.append(ink([(x, y), (x + lean * 0.4, y - h * 0.6), (x + lean, y - h)], w=rng.uniform(3, 6), seed=seed + k,
                     color=("#14100C", "#2A2214", "#3A3020")[k % 3], taper=(0.0, 0.9)))
    return "".join(o)


@lru_cache(None)
def foreground_fence(x0, x1, y, seed=0):
    o = []
    for k in range(int((x1 - x0) / 150) + 1):
        x = x0 + k * 150
        o.append(shape([(x - 16, y), (x - 14, y - 300), (x + 4, y - 320), (x + 18, y - 296), (x + 16, y)], "#1A1410",
                       seed=seed + k, w=4, shade=0.1, hi=0.15, hi_col="#3A3020", smooth=False))
    for yy in (y - 230, y - 120):
        o.append(ink([(x0, yy), ((x0 + x1) / 2, yy + 14), (x1, yy - 6)], w=10, seed=seed + int(yy), color="#1A1410",
                     taper=(0.02, 0.02)))
    return "".join(o)
