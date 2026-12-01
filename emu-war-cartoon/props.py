"""Every noun in the script gets a drawing."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, texture, to_poly, catmull, poly_d
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
from chars import tube

GUNMETAL = "#3A281B"  # ink shadow tone used for steel


def text_path(txt, x, y, size, color=INK, weight=900, anchor="middle", rot=0, family="Archivo Expanded",
              spacing=0, extra=""):
    t = f' transform="rotate({rot} {x} {y})"' if rot else ""
    return (f'<text x="{f1(x)}" y="{f1(y)}" font-family="{family}" font-weight="{weight}" font-size="{size}" '
            f'fill="{color}" text-anchor="{anchor}" letter-spacing="{spacing}"{t}{extra}>{txt}</text>')


@lru_cache(None)
def lewis_gun(seed=0):
    """Drum-fed machine gun on a bipod, muzzle pointing right. Origin = grip."""
    o = []
    # bipod legs
    o.append(tube((150, 10), (110, 120), 12, 10, GUNMETAL, 1000 + seed, wline=3.5))
    o.append(tube((150, 10), (196, 118), 12, 10, GUNMETAL, 1001 + seed, wline=3.5))
    # stock
    o.append(shape([(-120, -10), (-30, -24), (-20, 14), (-110, 34), (-130, 22)], UMBER, seed=1002 + seed, w=4.5, shade=0.2,
                   hi=0.15, tex="ticks", tex_n=5))
    # cooling shroud (big barrel jacket)
    o.append(shape([(-30, -34), (230, -30), (240, 18), (-30, 22)], "#5A4535", seed=1003 + seed, w=5, shade=0.25, hi=0.1,
                   shade_col=GUNMETAL, hi_col="#8A7058", smooth=False))
    for k in range(9):
        x = 0 + k * 26
        o.append(ink([(x, -28), (x + 2, 16)], w=2.6, seed=1004 + k))
    # barrel tip
    o.append(shape([(236, -12), (300, -10), (300, 4), (236, 6)], GUNMETAL, seed=1013 + seed, w=4, shade=0.2, hi=0.1,
                   hi_col="#6E5846", smooth=False))
    # pan magazine on top
    o.append(shape(ellipse_pts(60, -46, 78, 18, n=14), "#5A4535", seed=1014 + seed, w=4.5, shade=0.3, hi=0.15,
                   shade_col=GUNMETAL, hi_col="#8A7058"))
    o.append(shape(ellipse_pts(60, -52, 30, 7, n=10), GUNMETAL, seed=1015 + seed, w=3, shade=0, hi=0))
    # grip + trigger
    o.append(shape([(-34, 10), (-8, 12), (-14, 56), (-40, 52)], UMBER, seed=1016 + seed, w=4, shade=0.2, hi=0.1))
    o.append(ink([(-6, 16), (6, 34), (-6, 38)], w=3, seed=1017))
    return "".join(o)


def muzzle_flash(t, seed=0):
    rng = np.random.default_rng(int(t * 30) + seed)
    pts = []
    n = 9
    for k in range(n * 2):
        a = np.pi * 2 * k / (n * 2)
        r = (70 if k % 2 == 0 else 26) * rng.uniform(0.7, 1.25)
        pts.append((np.cos(a) * r * 1.4, np.sin(a) * r))
    return shape(pts, OCHRE, seed=int(t * 30), w=4, shade=0, hi=0.25, hi_col="#FFF0B0", smooth=False) + \
        shape(ellipse_pts(0, 0, 26, 18, n=8), "#FFF0B0", seed=3, w=0, outline=False, shade=0, hi=0)


def smoke_puff(r, seed, col="#D2B98A"):
    return shape(ellipse_pts(0, 0, r, r * 0.8, n=11, lump=0.22, seed=seed), col, seed=seed, w=4, shade=0.18, hi=0.08)


def spring_coil(L, seed=0):
    pts = []
    for k in range(60):
        t = k / 59
        pts.append((np.sin(t * np.pi * 14) * 16, -t * L))
    return ink(pts, w=4.2, seed=seed, taper=(0.05, 0.1), smooth=True)


@lru_cache(None)
def bullet(seed=0):
    return shape([(-8, 20), (-8, -8), (0, -24), (8, -8), (8, 20)], OCHRE, seed=1100 + seed, w=3, shade=0.25, hi=0.25,
                 hi_col="#FBE3A0")


@lru_cache(None)
def crate(label="10,000", seed=0):
    o = [shape([(-170, -150), (170, -150), (176, 120), (-176, 120)], OCHRE, seed=1200 + seed, w=6, shade=0.14, hi=0.05,
               tex="ticks", tex_n=14, smooth=False)]
    for y in (-80, 0, 70):
        o.append(ink([(-170, y), (172, y + 3)], w=3, seed=1201 + y))
    o.append(shape([(-176, -150), (-130, -150), (124, 120), (176, 120)], tone(OCHRE)[1], seed=1210, w=4, shade=0, hi=0,
                   smooth=False))
    o.append(shape([(-160, -40), (160, -40), (160, 30), (-160, 30)], PAPER, seed=1211, w=3.5, shade=0.1, hi=0, smooth=False))
    o.append(text_path(label, 0, 18, 64, BRICK))
    o.append(text_path("ROUNDS", 0, -56, 30, INK, spacing=6))
    return "".join(o)


@lru_cache(None)
def truck(seed=0):
    """1930s flatbed, facing right. Origin at ground level, centre."""
    o = []
    # chassis + bed
    o.append(shape([(-330, -70), (120, -70), (120, -20), (-330, -20)], BRICK, seed=1300, w=5.5, shade=0.2, hi=0.1,
                   smooth=False))
    for k in range(6):
        o.append(ink([(-320 + k * 70, -66), (-318 + k * 70, -24)], w=2.4, seed=1301 + k))
    # cab
    o.append(shape([(110, -70), (110, -230), (200, -236), (240, -150), (330, -140), (346, -70)], BRICK, seed=1310, w=6,
                   shade=0.16, hi=0.07, tex="dots", tex_n=14))
    o.append(shape([(130, -210), (190, -214), (220, -150), (130, -150)], PAPER, seed=1311, w=4, shade=0.15, hi=0.2,
                   hi_col="#FFFFFF"))
    o.append(shape([(240, -150), (330, -140), (336, -110), (240, -112)], tone(BRICK)[1], seed=1312, w=3.5, shade=0, hi=0))
    for k in range(4):
        o.append(ink([(260 + k * 18, -144), (262 + k * 18, -114)], w=2.2, seed=1313 + k))
    o.append(shape(ellipse_pts(340, -110, 14, 14, n=8), OCHRE, seed=1320, w=3, shade=0.2, hi=0.3, hi_col="#FFF0B0"))
    # fenders
    for cx in (-220, 230):
        o.append(shape([(cx - 90, -30), (cx - 70, -90), (cx + 70, -90), (cx + 90, -30)], tone(BRICK)[1], seed=1330 + cx,
                       w=4.5, shade=0.15, hi=0.1))
    return "".join(o)


@lru_cache(None)
def wheel(seed=0):
    o = [shape(ellipse_pts(0, 0, 66, 66, n=14), GUNMETAL, seed=1400 + seed, w=5, shade=0.2, hi=0.12, hi_col="#6E5846"),
         shape(ellipse_pts(0, 0, 32, 32, n=10), OCHRE, seed=1401 + seed, w=3.5, shade=0.2, hi=0.2)]
    for k in range(6):
        a = k * np.pi / 3
        o.append(ink([(np.cos(a) * 10, np.sin(a) * 10), (np.cos(a) * 30, np.sin(a) * 30)], w=3, seed=1402 + k))
    return "".join(o)


@lru_cache(None)
def phone(seed=0):
    """Candlestick telephone. origin = base bottom."""
    o = [shape([(-60, 0), (-40, -30), (40, -30), (60, 0)], GUNMETAL, seed=1500, w=4.5, shade=0.2, hi=0.15,
               hi_col="#6E5846"),
         tube((0, -30), (0, -230), 22, 18, GUNMETAL, 1501, wline=4),
         shape(ellipse_pts(0, -250, 38, 30, n=10), GUNMETAL, seed=1502, w=4.5, shade=0.2, hi=0.2, hi_col="#6E5846"),
         shape(ellipse_pts(0, -250, 20, 15, n=8), INK, seed=1503, w=0, outline=False, shade=0, hi=0)]
    return "".join(o)


@lru_cache(None)
def earpiece(seed=0):
    return tube((0, 0), (0, 90), 26, 22, GUNMETAL, 1510, wline=4) + \
        shape(ellipse_pts(0, 100, 34, 24, n=10), GUNMETAL, seed=1511, w=4, shade=0.2, hi=0.2, hi_col="#6E5846")


@lru_cache(None)
def newspaper(head1="EMUS WIN", head2="AGAIN!", laugh=False, seed=0):
    o = [shape([(-260, -340), (260, -350), (270, 340), (-250, 350)], PAPER, seed=1600 + seed, w=6, shade=0.08, hi=0.04,
               smooth=False, hi_col="#FFF8E6")]
    o.append(text_path("THE DAILY", 0, -280, 40, INK, spacing=4, family="Liberation Serif", weight=700))
    o.append(text_path("WALLOP", 0, -226, 64, INK, family="Liberation Serif", weight=700))
    o.append(ink([(-230, -196), (236, -200)], w=4, seed=1601))
    o.append(ink([(-230, -184), (236, -188)], w=2, seed=1602))
    o.append(text_path(head1, 0, -110, 76, INK))
    o.append(text_path(head2, 0, -30, 76, BRICK))
    # columns of 'text' ticks
    rng = np.random.default_rng(seed)
    for col in range(3):
        for row in range(10 if col != 1 else 4):
            x0 = -220 + col * 154
            y = 30 + row * 26
            ln = rng.uniform(90, 136)
            o.append(ink([(x0, y), (x0 + ln, y + 1)], w=3, seed=1610 + col * 20 + row, color="#5A3F2C"))
    # tiny emu cartoon in the paper
    o.append(shape(ellipse_pts(-6, 170, 50, 34, n=10), UMBER, seed=1690, w=3.5, shade=0.2, hi=0.1))
    o.append(ink([(30, 150), (40, 100), (58, 92)], w=6, seed=1691, color=TEAL))
    if laugh:  # the newspaper itself laughs: a fold-mouth
        o.append(shape([(-150, 80), (150, 80), (100, 200), (0, 230), (-100, 200)], "#5A1E12", seed=1695, w=5, shade=0,
                       hi=0))
        o.append(shape([(-140, 80), (140, 80), (130, 104), (-130, 104)], "#FFF8E6", seed=1696, w=3, shade=0.1, hi=0,
                       smooth=False))
        for sx in (-1, 1):
            o.append(ink([(sx * 140, -150), (sx * 100, -175), (sx * 60, -150)], w=7, seed=1697 + sx))
    return "".join(o)


AUS = [(-0.92, -0.05), (-0.86, -0.3), (-0.62, -0.42), (-0.5, -0.6), (-0.3, -0.66), (-0.15, -0.8), (0.05, -0.74),
       (0.1, -0.86), (0.22, -0.74), (0.3, -0.98), (0.38, -0.78), (0.48, -0.6), (0.62, -0.4), (0.78, -0.2), (0.9, 0.05),
       (0.88, 0.3), (0.72, 0.55), (0.55, 0.64), (0.4, 0.62), (0.28, 0.46), (0.18, 0.4), (0.05, 0.5), (-0.05, 0.36),
       (-0.3, 0.34), (-0.6, 0.4), (-0.82, 0.48), (-0.95, 0.3)]


@lru_cache(None)
def australia(scale=400, seed=0):
    pts = [(x * scale, y * scale * 0.82) for x, y in AUS]
    o = [shape(pts, OCHRE, seed=1700, w=6, shade=0.06, hi=0.03, tex="dots", tex_n=60)]
    o.append(shape(ellipse_pts(0.6 * scale, 0.82 * scale, 0.09 * scale, 0.07 * scale, n=8), OCHRE, seed=1701, w=4,
                   shade=0.1, hi=0))  # tassie
    return "".join(o)


@lru_cache(None)
def calendar(year="1932", seed=0):
    o = [shape([(-150, -170), (150, -176), (156, 170), (-146, 176)], PAPER, seed=1800, w=6, shade=0.08, hi=0.05,
               hi_col="#FFF8E6", smooth=False),
         shape([(-150, -170), (150, -176), (152, -90), (-148, -86)], BRICK, seed=1801, w=5, shade=0.15, hi=0.1, smooth=False),
         text_path("NOVEMBER", 0, -112, 40, PAPER, spacing=3),
         text_path(year, 0, 80, 120, INK)]
    for k in range(2):
        o.append(shape(ellipse_pts(-80 + k * 160, -176, 12, 22, n=8), GUNMETAL, seed=1802 + k, w=3, shade=0.2, hi=0.2))
    return "".join(o)


@lru_cache(None)
def bush(w=300, h=200, seed=0, eyes=False):
    rng = np.random.default_rng(seed)
    pts = []
    n = 14
    for k in range(n):
        a = np.pi + np.pi * k / (n - 1)
        r = 1 + 0.18 * (1 if k % 2 else -0.4) * rng.uniform(0.5, 1)
        pts.append((np.cos(a) * w / 2 * r, np.sin(a) * h * r))
    pts += [(w * 0.5, 10), (-w * 0.5, 10)]
    o = [shape(pts, TEAL, seed=1900 + seed, w=5.5, shade=0.18, hi=0.1, tex="ticks", tex_n=20)]
    if eyes:
        for ex in (-30, 20):
            o.append(shape(ellipse_pts(ex, -h * 0.55, 14, 11, n=8), PAPER, seed=1910 + ex, w=3, shade=0.1, hi=0))
            o.append(dot(ex + 4, -h * 0.55, 5))
            o.append(ink([(ex - 16, -h * 0.55 - 8), (ex + 16, -h * 0.55 - 6)], w=4, seed=1912 + ex))
    return "".join(o)


@lru_cache(None)
def gum_tree(h=700, seed=0):
    o = [tube((0, 0), (20, -h * 0.6), 60, 34, PAPER, 2000 + seed, wline=5, bend=30, tex="ticks")]
    o.append(tube((14, -h * 0.45), (-110, -h * 0.75), 30, 16, PAPER, 2001 + seed, wline=4, bend=-20))
    o.append(tube((18, -h * 0.55), (120, -h * 0.8), 28, 14, PAPER, 2002 + seed, wline=4, bend=20))
    for k, (cx, cy, r) in enumerate(((-120, -h * 0.82, 130), (40, -h * 0.92, 160), (150, -h * 0.82, 120))):
        o.append(shape(ellipse_pts(cx, cy, r * 1.2, r * 0.75, n=13, lump=0.18, seed=seed + k), TEAL, seed=2010 + seed + k,
                       w=5, shade=0.2, hi=0.1, tex="dots", tex_n=18))
    return "".join(o)


@lru_cache(None)
def wheat_clump(seed=0, n=7, h=200):
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        x = rng.uniform(-60, 60)
        hh = h * rng.uniform(0.75, 1.05)
        lean = rng.uniform(-24, 24)
        o.append(ink([(x, 0), (x + lean * 0.4, -hh * 0.5), (x + lean, -hh)], w=4, seed=2100 + seed * 17 + k,
                     color=tone(OCHRE)[1], taper=(0.05, 0.3)))
        o.append(shape(ellipse_pts(x + lean, -hh - 18, 9, 26, n=8, rot=lean / 60), OCHRE, seed=2101 + seed * 17 + k, w=3,
                       shade=0.25, hi=0.2, tex=None))
        for j in range(3):
            yy = -hh - 30 + j * 14
            o.append(ink([(x + lean - 8, yy), (x + lean, yy + 6), (x + lean + 8, yy)], w=2, seed=2150 + seed * 31 + k * 3 + j))
    return "".join(o)


@lru_cache(None)
def fence(L=600, seed=0):
    o = []
    for k in range(int(L / 150) + 1):
        x = k * 150
        o.append(shape([(x - 12, 0), (x - 10, -130), (x + 12, -134), (x + 12, 0)], UMBER, seed=2200 + seed + k, w=4,
                       shade=0.2, hi=0.12, smooth=False))
    for y in (-100, -55):
        o.append(ink([(0, y), (L / 2, y + 8), (L, y)], w=3, seed=2210 + y))
    return "".join(o)


@lru_cache(None)
def chalkboard(seed=0):
    o = [shape([(-400, -300), (400, -300), (400, 300), (-400, 300)], UMBER, seed=2300, w=6, shade=0.15, hi=0.1,
               smooth=False),
         shape([(-370, -270), (370, -270), (370, 270), (-370, 270)], "#33615A", seed=2301, w=3, shade=0.06, hi=0.04,
               shade_col="#2A4F49", hi_col="#3E7068", smooth=False)]
    return "".join(o)


def chalk(pts, seed, w=5):
    return ink(pts, w=w, seed=seed, color="#F4EAD2", taper=(0.1, 0.2))


@lru_cache(None)
def globe(r=300, seed=0):
    o = [shape(ellipse_pts(0, 0, r, r, n=20), TEAL, seed=2400, w=6, shade=0.16, hi=0.1)]
    for k, (cx, cy, s) in enumerate(((-0.3, -0.35, 0.35), (0.35, -0.1, 0.4), (0.0, 0.45, 0.25), (-0.5, 0.2, 0.2))):
        o.append(shape(ellipse_pts(cx * r, cy * r, s * r * 1.1, s * r * 0.7, n=10, lump=0.3, seed=k + seed), OCHRE,
                       seed=2401 + k, w=4, shade=0.15, hi=0.1))
    return "".join(o)


@lru_cache(None)
def podium(seed=0):
    o = []
    for k, (x, w, h, n) in enumerate(((-260, 240, 160, "2"), (0, 260, 260, "1"), (260, 240, 110, "3"))):
        o.append(shape([(x - w / 2, 0), (x - w / 2, -h), (x + w / 2, -h), (x + w / 2, 0)], PAPER, seed=2500 + k, w=5,
                       shade=0.12, hi=0.06, smooth=False, hi_col="#FFF8E6"))
        o.append(text_path(n, x, -h / 2 + 30, 90, BRICK))
    return "".join(o)


@lru_cache(None)
def flag(seed=0, droop=False):
    o = [tube((0, 0), (0, -360), 12, 10, UMBER, 2600, wline=3.5)]
    if droop:
        pts = [(4, -350), (40, -330), (54, -260), (40, -200), (6, -220)]
    else:
        pts = [(4, -350), (90, -362), (180, -340), (176, -250), (90, -268), (4, -256)]
    o.append(shape(pts, TEAL, seed=2601, w=4, shade=0.18, hi=0.1))
    return "".join(o)


@lru_cache(None)
def wrench(seed=0):
    return tube((0, 0), (160, 0), 22, 18, GUNMETAL, 2700, wline=4) + \
        shape([(150, -30), (200, -34), (210, -10), (186, -6), (186, 6), (210, 10), (200, 34), (150, 30)], GUNMETAL,
              seed=2701, w=4, shade=0.2, hi=0.2, hi_col="#6E5846", smooth=False)


@lru_cache(None)
def binoculars(seed=0):
    return "".join(shape(ellipse_pts(x, 0, 30, 34, n=10), GUNMETAL, seed=2800 + i, w=4, shade=0.2, hi=0.2, hi_col="#6E5846")
                   for i, x in enumerate((-32, 32)))


def speed_lines(x0, y0, x1, y1, n, seed, w=4, col=INK):
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        y = rng.uniform(y0, y1)
        x = rng.uniform(x0, x1)
        L = rng.uniform(80, 220)
        o.append(ink([(x, y), (x + L, y + rng.uniform(-3, 3))], w=w, seed=seed * 7 + k, taper=(0.4, 0.3), color=col))
    return "".join(o)


def dust(x, y, r, seed, t=0):
    s = 1 + 0.15 * np.sin(t * 6 + seed)
    return g(shape(ellipse_pts(0, 0, r, r * 0.6, n=10, lump=0.25, seed=seed), OCHRE, seed=seed, w=3.5, shade=0.25,
                   hi=0.15, hi_col="#EDBE66"), x, y, 0, s)


def stars_burst(x, y, r, seed, t=0):
    o = []
    for k in range(5):
        a = t * 5 + k * np.pi * 2 / 5
        px, py = x + np.cos(a) * r, y + np.sin(a) * r * 0.4
        pts = []
        for j in range(10):
            aa = j * np.pi / 5
            rr = 18 if j % 2 == 0 else 7
            pts.append((px + np.cos(aa) * rr, py + np.sin(aa) * rr))
        o.append(shape(pts, OCHRE, seed=seed + k, w=3, shade=0.1, hi=0.2, hi_col="#FFF0B0", smooth=False))
    return "".join(o)


def emu_helmet(seed=0):
    return shape([(-50, 0), (-44, -36), (0, -54), (44, -36), (56, 0), (70, 6), (-64, 8)], TEAL, seed=2900 + seed, w=4,
                 shade=0.2, hi=0.12)


def question(x, y, s=1, seed=0):
    return text_path("?", x, y, int(120 * s), INK, family="Liberation Serif", weight=700)
