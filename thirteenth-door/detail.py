"""Procedural set dressing: the things that make a frame feel lived-in and old.
Damask wallpaper, aged wood, stains, cracks, peeling seams, cobwebs, furniture.
Everything is still drawn with the same ink line and two-tone fills."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1, poly_d
from palette import INK, PAPER, OCHRE, BRICK, TEAL, UMBER, SKIN, tone

WALL = "#C4B691"
WALL_DK = "#A99B76"
WOOD = "#3B2A1E"
WOOD2 = "#4A3526"
WOOD_HI = "#6A4E38"
WOOD_DK = "#24180F"
GRAIN = "#1B120B"


def rect(x0, y0, x1, y1, col, op=None):
    o = f' fill-opacity="{op}"' if op is not None else ""
    return f'<rect x="{f1(x0)}" y="{f1(y0)}" width="{f1(x1 - x0)}" height="{f1(y1 - y0)}" fill="{col}"{o}/>'


def poly(pts, col, op=None):
    o = f' fill-opacity="{op}"' if op is not None else ""
    return f'<path d="M{" ".join(f"{f1(x)},{f1(y)}" for x, y in pts)}Z" fill="{col}"{o}/>'


def thin(pts, w=1.6, color=INK, seed=0, op=None):
    s = ink(pts, w=w, seed=seed, color=color, taper=(0.15, 0.15), wobble=0.5)
    if op is not None:
        s = s.replace("/>", f' fill-opacity="{op}"/>')
    return s


# ------------------------------------------------------------------ wallpaper
@lru_cache(None)
def damask_tile(seed=0):
    """one 160x220 damask repeat: a symmetric scrolled medallion with leaves and berries"""
    o = []
    for sx in (-1, 1):
        o.append(thin([(0, -80), (sx * 22, -60), (sx * 30, -30), (sx * 18, -6), (0, 4)], 2.2, tone(TEAL)[1], seed + 1))
        o.append(thin([(0, 4), (sx * 26, 22), (sx * 34, 52), (sx * 16, 74), (0, 80)], 2.2, tone(TEAL)[1], seed + 2))
        o.append(thin([(sx * 30, -30), (sx * 50, -40), (sx * 58, -24)], 1.8, tone(TEAL)[1], seed + 3))
        o.append(thin([(sx * 34, 52), (sx * 54, 46), (sx * 60, 62)], 1.8, tone(TEAL)[1], seed + 4))
        for k, (x, y, r) in enumerate(((sx * 46, -48, 0.5), (sx * 52, 34, -0.5), (sx * 20, -82, 0.9), (sx * 22, 90, -0.9))):
            o.append(shape(ellipse_pts(x, y, 11, 5, n=7, rot=r * sx), TEAL, seed=seed + 10 + k + (sx > 0) * 5, w=1.4,
                           shade=0.25, hi=0, wobble=0.3))
        o.append(dot(sx * 60, -10, 3.2, OCHRE))
        o.append(dot(sx * 64, 70, 3.2, OCHRE))
    o.append(shape(ellipse_pts(0, 0, 9, 13, n=8), BRICK, seed=seed + 30, w=1.6, shade=0.3, hi=0.2, wobble=0.3))
    o.append(dot(80, 110, 2.6, tone(TEAL)[1]))
    o.append(dot(-80, 110, 2.6, tone(TEAL)[1]))
    return "".join(o)


@lru_cache(None)
def wallpaper(x0, y0, x1, y1, seed=0, stains=True):
    o = [rect(x0, y0, x1, y1, WALL)]
    tw, th = 160, 220
    for j, y in enumerate(range(int(y0) - th, int(y1) + th, th)):
        for i, x in enumerate(range(int(x0) - tw, int(x1) + tw, tw)):
            o.append(g(damask_tile(6000 + (i + j) % 3 * 50), x + (tw / 2 if j % 2 else 0), y))
    # vertical stripe pairs between repeats
    for i, x in enumerate(range(int(x0) - tw + tw // 2, int(x1) + tw, tw)):
        o.append(thin([(x - 4, y0), (x - 4, y1)], 1.2, WALL_DK, 6100 + i))
        o.append(thin([(x + 4, y0), (x + 4, y1)], 1.2, WALL_DK, 6200 + i))
    if stains:
        o.append(age_wall(x0, y0, x1, y1, seed))
    return "".join(o)


def age_wall(x0, y0, x1, y1, seed=0):
    """water stains with tide-marks, soot band, cracks, peeling seams, nail holes"""
    rng = np.random.default_rng(seed + 77)
    o = []
    # soot / age darkening near the ceiling (hard-edged two-tone band)
    o.append(poly([(x0, y0), (x1, y0), (x1, y0 + 160), (x0, y0 + 200)], "#3A2A1A", 0.22))
    for k in range(5):
        cx, cy = rng.uniform(x0, x1), rng.uniform(y0 + 50, y1 - 200)
        r = rng.uniform(60, 180)
        pts = ellipse_pts(cx, cy, r, r * rng.uniform(1.2, 2.2), n=14, lump=0.25, seed=seed + k)
        pts = [(x, y + max(0, y - cy) * 0.6) for x, y in pts]   # stains drip downward
        o.append(poly(pts, "#6B5030", 0.14))
        o.append(thin(pts + [pts[0]], 1.6, "#6B5030", seed + 100 + k, op=0.55))
        inner = ellipse_pts(cx, cy, r * 0.55, r * 0.9, n=12, lump=0.3, seed=seed + 50 + k)
        o.append(thin(inner + [inner[0]], 1.2, "#6B5030", seed + 150 + k, op=0.4))
    for k in range(4):
        o.append(crack(rng.uniform(x0, x1), rng.uniform(y0, y1 - 300), rng.uniform(90, 220), seed + 200 + k))
    for k in range(10):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        o.append(dot(x, y, 2.5, "#3A2A1A") + dot(x - 1, y - 1, 1, "#E8DCC0"))
    return "".join(o)


def crack(x, y, L, seed):
    rng = np.random.default_rng(seed)
    o = []
    pts = [(x, y)]
    a = rng.uniform(1.2, 1.9)
    for k in range(int(L / 14)):
        a += rng.uniform(-0.5, 0.5)
        x, y = x + np.cos(a) * 14, y + np.sin(a) * 14
        pts.append((x, y))
        if rng.uniform() < 0.18:
            b = a + rng.choice([-1, 1]) * rng.uniform(0.6, 1.1)
            o.append(thin([pts[-1], (x + np.cos(b) * 30, y + np.sin(b) * 30), (x + np.cos(b) * 50, y + np.sin(b) * 56)],
                          1.6, "#2A1D14", seed + k * 7))
    o.insert(0, ink(pts, w=2.6, seed=seed, color="#2A1D14", taper=(0.3, 0.6), wobble=0.4))
    return "".join(o)


def peel(x, y, s=1.0, seed=0, flip=False):
    """a curl of wallpaper peeling off at a seam"""
    f = -1 if flip else 1
    back = [(0, 0), (f * 70 * s, 30 * s), (f * 46 * s, 110 * s), (0, 70 * s)]
    o = [poly([(0, 0), (0, 120 * s), (f * 46 * s, 110 * s)], "#2E2218", 0.85),            # bare plaster gap
         shape(back, "#DED2B2", seed=seed, w=2.4, shade=0.25, hi=0.1),
         thin([(f * 8 * s, 20 * s), (f * 40 * s, 60 * s)], 1.4, "#A99B76", seed + 1)]
    return g("".join(o), x, y)


def cobweb(x, y, r=140, corner="tl", seed=0, op=0.55):
    sx = 1 if "l" in corner else -1
    sy = 1 if "t" in corner else -1
    rng = np.random.default_rng(seed)
    angs = np.linspace(0.05, np.pi / 2 - 0.05, 6)
    o = []
    for k, a in enumerate(angs):
        o.append(thin([(x, y), (x + sx * np.cos(a) * r, y + sy * np.sin(a) * r)], 1.1, PAPER, seed + k, op=op))
    for ring in (0.3, 0.5, 0.7, 0.9):
        pts = []
        for a in angs:
            rr = r * ring * rng.uniform(0.92, 1.05)
            pts.append((x + sx * np.cos(a) * rr * 0.95, y + sy * np.sin(a) * rr * 0.95))
        o.append(thin(pts, 0.9, PAPER, seed + int(ring * 100), op=op * 0.8))
    return "".join(o)


# ------------------------------------------------------------------ wood
@lru_cache(None)
def floor(y_top, y_bot, vx=540, x0=-900, x1=1980, seed=0):
    """perspective floorboards: two wood tones, grain, knots, nail heads, gaps"""
    rng = np.random.default_rng(seed + 5)
    o = [rect(x0, y_top, x1, y_bot + 600, WOOD)]
    n = 24
    for k in range(-n, n):
        xa_t, xb_t = vx + k * 46, vx + (k + 1) * 46
        xa_b, xb_b = vx + k * 150, vx + (k + 1) * 150
        col = (WOOD, WOOD2, "#33251A")[k % 3]
        o.append(poly([(xa_t, y_top), (xb_t, y_top), (xb_b, y_bot + 600), (xa_b, y_bot + 600)], col))
        for j in range(2):
            u = 0.3 + 0.4 * j + rng.uniform(-0.1, 0.1)
            gt = xa_t + (xb_t - xa_t) * u
            gb = xa_b + (xb_b - xa_b) * u
            mid = ((gt + gb) / 2 + rng.uniform(-8, 8), (y_top + y_bot) / 2)
            o.append(thin([(gt, y_top), mid, (gb, y_bot + 600)], 1.3, GRAIN, seed + k * 3 + j, op=0.6))
        if rng.uniform() < 0.35:   # a knot
            v = rng.uniform(0.2, 0.9)
            yy = y_top + (y_bot - y_top) * v
            xx = xa_t + (xa_b - xa_t) * v + (xb_t - xa_t + (xb_b - xb_t - xa_b + xa_t) * v) * 0.5
            s = 0.4 + v
            o.append(shape(ellipse_pts(xx, yy, 9 * s, 5 * s, n=8), WOOD_DK, seed=seed + 300 + k, w=1.4 * s, shade=0,
                           hi=0))
        o.append(thin([(xa_t, y_top), (xa_b, y_bot + 600)], 2.4, WOOD_DK, seed + 400 + k))
    for j in range(5):  # board end joints across, with nail heads
        y = y_top + (y_bot - y_top) * ((j + 0.5) / 5) ** 1.5
        for k in range(-n, n, 3):
            v = (y - y_top) / max(1, y_bot - y_top)
            xa = vx + (k + (j % 3)) * (46 + (150 - 46) * v)
            w = 46 + (150 - 46) * v
            o.append(thin([(xa, y), (xa + w, y + 1)], 2, WOOD_DK, seed + 500 + j * 40 + k))
            o.append(dot(xa + 6 + 4 * v, y + 6 * v + 3, 1.5 + 2 * v, "#14100C"))
            o.append(dot(xa + w - 6 - 4 * v, y + 6 * v + 3, 1.5 + 2 * v, "#14100C"))
    o.append(poly([(x0, y_top), (x1, y_top), (x1, y_top + 30), (x0, y_top + 40)], "#000000", 0.35))  # wall shadow
    return "".join(o)


@lru_cache(None)
def wainscot(y, h=340, x0=-900, x1=1980, seed=0):
    o = [rect(x0, y, x1, y + h, "#4A3526")]
    for k in range(int((x1 - x0) / 230) + 2):
        x = x0 + k * 230
        px0, px1, py0, py1 = x + 26, x + 204, y + 46, y + h - 40
        o.append(rect(px0, py0, px1, py1, "#3F2D20"))
        o.append(poly([(px0, py0), (px1, py0), (px1 - 12, py0 + 12), (px0 + 12, py0 + 12)], WOOD_HI))      # bevel lit
        o.append(poly([(px0, py0), (px0 + 12, py0 + 12), (px0 + 12, py1 - 12), (px0, py1)], "#5A4230"))
        o.append(poly([(px1, py0), (px1, py1), (px1 - 12, py1 - 12), (px1 - 12, py0 + 12)], WOOD_DK))      # bevel dark
        o.append(poly([(px0, py1), (px1, py1), (px1 - 12, py1 - 12), (px0 + 12, py1 - 12)], "#2A1D14"))
        o.append(thin([(px0, py0), (px1, py0), (px1, py1), (px0, py1), (px0, py0)], 2.2, GRAIN, seed + k))
        for j in range(3):
            gx = px0 + 30 + j * 50
            o.append(thin([(gx, py0 + 20), (gx + 6, (py0 + py1) / 2), (gx - 2, py1 - 20)], 1.1, GRAIN, seed + 50 + k * 3 + j,
                          op=0.5))
        if k % 3 == 1:  # scuffs
            o.append(thin([(px0 + 40, py1 - 30), (px0 + 90, py1 - 26)], 2, "#8A7058", seed + 90 + k, op=0.7))
    # chair rail and baseboard
    o.append(rect(x0, y - 26, x1, y + 6, "#5A4230"))
    o.append(rect(x0, y - 26, x1, y - 16, WOOD_HI))
    o.append(thin([(x0, y + 6), (x1, y + 6)], 2.6, GRAIN, seed + 99))
    o.append(rect(x0, y + h - 18, x1, y + h + 10, "#2E2117"))
    return "".join(o)


@lru_cache(None)
def cornice(y, x0=-900, x1=1980):
    o = [rect(x0, y - 400, x1, y, "#B5A783"), rect(x0, y - 40, x1, y, "#8C7F60"), rect(x0, y - 26, x1, y - 18, "#D6C9A6")]
    for k in range(int((x1 - x0) / 40)):
        x = x0 + k * 40
        o.append(rect(x, y - 14, x + 20, y - 2, "#7A6E52"))   # dentils
    o.append(thin([(x0, y), (x1, y)], 3, GRAIN, 6900))
    return "".join(o)


# ------------------------------------------------------------------ furniture & props
@lru_cache(None)
def hall_table(lit=False):
    """half-moon hall table with an oil lamp, dead flowers in a vase, a stack of books. Origin = floor centre."""
    o = []
    for x in (-150, 150):
        o.append(shape([(x - 10, 0), (x - 14, -300), (x + 14, -300), (x + 10, 0)], WOOD, seed=7000 + x, w=3.5, shade=0.25,
                       hi=0.12, hi_col=WOOD_HI, smooth=False))
    o.append(shape([(-210, -300), (210, -300), (200, -340), (-200, -340)], WOOD2, seed=7002, w=4, shade=0.3, hi=0.2,
                   hi_col=WOOD_HI, smooth=False))
    o.append(shape([(-190, -290), (190, -290), (180, -250), (-180, -250)], WOOD, seed=7003, w=3, shade=0.25, hi=0.1,
                   smooth=False))
    o.append(dot(0, -270, 6, OCHRE))
    # oil lamp
    o.append(shape([(-60, -340), (60, -340), (40, -380), (-40, -380)], OCHRE, seed=7010, w=3, shade=0.25, hi=0.3,
                   hi_col="#EDB65C"))
    o.append(shape(ellipse_pts(0, -420, 48, 44, n=12), "#6E8A6A" if not lit else "#EDB65C", seed=7011, w=3, shade=0.2,
                   hi=0.3, hi_col="#F7EFDC"))
    o.append(shape([(-20, -460), (20, -460), (28, -560), (-28, -560)], "#E8DCC0", seed=7012, w=3, shade=0.15, hi=0.3,
                   hi_col="#FFFFFF"))
    if lit:
        o.append(shape([(0, -520), (10, -490), (0, -470), (-10, -490)], "#FFE7A8", seed=7013, w=0, outline=False,
                       shade=0, hi=0))
    # vase with dead flowers
    o.append(shape([(110, -340), (150, -340), (166, -400), (146, -460), (114, -460), (96, -400)], TEAL, seed=7020, w=3,
                   shade=0.25, hi=0.2))
    for k, (dx, h, droop) in enumerate(((-10, 140, 30), (8, 170, -40), (24, 120, 50), (0, 190, -10))):
        tip = (130 + dx + droop, -460 - h + abs(droop) * 0.8)
        o.append(thin([(130 + dx, -460), (130 + dx + droop * 0.3, -460 - h * 0.7), tip], 2.4, "#3A2E1E", 7030 + k))
        o.append(shape(ellipse_pts(tip[0], tip[1] + 8, 14, 10, n=8, lump=0.3, seed=k), "#6B4A2E", seed=7040 + k, w=2,
                       shade=0.3, hi=0))
    # books
    for k, (c, h) in enumerate(((BRICK, 24), (TEAL, 20), ("#5A4230", 28))):
        y = -340 - sum(hh for _, hh in ((BRICK, 24), (TEAL, 20), ("#5A4230", 28))[:k])
        o.append(shape([(-170 + k * 4, y), (-80 + k * 2, y), (-80 + k * 2, y - h), (-170 + k * 4, y - h)], c,
                       seed=7050 + k, w=2.4, shade=0.25, hi=0.15, smooth=False))
    return "".join(o)


@lru_cache(None)
def clock_case():
    """grandfather clock body (the pendulum is drawn separately so it can swing). Origin = floor centre."""
    o = [shape([(-90, 0), (-90, -560), (-110, -600), (-110, -900), (0, -960), (110, -900), (110, -600), (90, -560), (90, 0)],
               WOOD2, seed=7100, w=4.5, shade=0.18, hi=0.08, hi_col=WOOD_HI, tex="ticks", tex_n=14)]
    o.append(shape([(-54, -120), (54, -120), (54, -520), (-54, -520)], "#14100C", seed=7101, w=3, shade=0, hi=0,
                   smooth=False))   # pendulum window
    o.append(shape(ellipse_pts(0, -760, 82, 82, n=18), PAPER, seed=7102, w=4, shade=0.15, hi=0.1))
    for k in range(12):
        a = k * np.pi / 6
        o.append(thin([(np.cos(a) * 66, -760 + np.sin(a) * 66), (np.cos(a) * 76, -760 + np.sin(a) * 76)], 2.4, INK,
                      7110 + k))
    o.append(thin([(0, -760), (0, -712)], 4, INK, 7130))     # hands at 3:00 - it stopped
    o.append(thin([(0, -760), (44, -760)], 5, INK, 7131))
    o.append(dot(0, -760, 5, INK))
    o.append(shape(ellipse_pts(0, -950, 26, 26, n=10), OCHRE, seed=7132, w=3, shade=0.2, hi=0.3))
    return "".join(o)


def pendulum(t, swing=True):
    a = 9 * np.sin(t * 3.2) if swing else 0
    return g(thin([(0, 0), (0, 300)], 3, OCHRE, 7140) +
             shape(ellipse_pts(0, 320, 30, 30, n=10), OCHRE, seed=7141, w=3, shade=0.2, hi=0.35, hi_col="#EDB65C"),
             0, -500, a)


@lru_cache(None)
def frame_cluster():
    """a cluster of old framed pictures: a landscape, a silhouette, a sampler that says HOME"""
    o = []
    items = ((-170, 0, 120, 150, "land"), (0, -40, 90, 120, "sil"), (150, 10, 130, 100, "sampler"), (-20, 140, 70, 70, "oval"))
    for k, (x, y, w, h, kind) in enumerate(items):
        o.append(shape([(x - w, y - h), (x + w, y - h), (x + w, y + h), (x - w, y + h)] if kind != "oval" else
                       ellipse_pts(x, y, w, h, n=16), OCHRE if k % 2 == 0 else WOOD2, seed=7200 + k, w=3.5, shade=0.25,
                       hi=0.2, smooth=(kind == "oval")))
        inner = ([(x - w + 18, y - h + 18), (x + w - 18, y - h + 18), (x + w - 18, y + h - 18), (x - w + 18, y + h - 18)]
                 if kind != "oval" else ellipse_pts(x, y, w - 14, h - 14, n=14))
        o.append(shape(inner, "#2A2A22" if kind in ("sil", "oval") else "#BFAF8E", seed=7210 + k, w=2, shade=0.1, hi=0,
                       smooth=(kind == "oval")))
        if kind == "land":
            o.append(poly([(x - w + 18, y + 20), (x - 20, y - 30), (x + 30, y + 5), (x + w - 18, y - 20), (x + w - 18, y + h - 18),
                           (x - w + 18, y + h - 18)], "#6E8A6A"))
            o.append(thin([(x - 40, y + 60), (x - 30, y + 10)], 3, INK, 7220))
        elif kind == "sil":
            o.append(shape(ellipse_pts(x, y - 20, 30, 36, n=10), "#BFAF8E", seed=7230, w=0, outline=False, shade=0, hi=0))
            o.append(poly([(x - 50, y + h - 18), (x - 40, y + 30), (x + 40, y + 30), (x + 50, y + h - 18)], "#BFAF8E"))
        elif kind == "sampler":
            o.append(f'<text x="{x}" y="{y + 14}" font-family="Liberation Serif" font-weight="700" font-size="40" '
                     f'fill="{BRICK}" text-anchor="middle" letter-spacing="6">HOME</text>')
            for j in range(9):
                o.append(dot(x - 90 + j * 22, y - 50, 3, TEAL) + dot(x - 90 + j * 22, y + 50, 3, TEAL))
        elif kind == "oval":
            o.append(shape(ellipse_pts(x, y - 8, 18, 22, n=8), "#8F7A60", seed=7240, w=0, outline=False, shade=0, hi=0))
        o.append(thin([(x, y - h - 40), (x - w * 0.5, y - h), ], 1.4, INK, 7250 + k))
        o.append(thin([(x, y - h - 40), (x + w * 0.5, y - h)], 1.4, INK, 7260 + k))
        o.append(dot(x, y - h - 40, 4, OCHRE))
    return "".join(o)


@lru_cache(None)
def sconce(lit=False):
    o = [shape([(-20, -40), (20, -40), (24, 40), (-24, 40)], OCHRE, seed=7300, w=3, shade=0.25, hi=0.3, hi_col="#EDB65C"),
         thin([(0, 40), (40, 70), (60, 60)], 4, OCHRE, 7301),
         shape([(40, 60), (80, 60), (74, 40), (46, 40)], OCHRE, seed=7302, w=2.4, shade=0.2, hi=0.2),
         shape([(52, 40), (68, 40), (68, -20), (52, -20)], PAPER, seed=7303, w=2.4, shade=0.2, hi=0.1)]
    if lit:
        o.append(shape([(60, -60), (68, -34), (60, -22), (52, -34)], "#FFE7A8", seed=7304, w=0, outline=False, shade=0, hi=0))
    return "".join(o)


@lru_cache(None)
def runner_rug(x0, x1, y, h=70):
    """a worn patterned runner along the hall floor"""
    o = [poly([(x0, y), (x1, y), (x1 + 40, y + h), (x0 - 40, y + h)], BRICK)]
    o.append(poly([(x0 + 10, y + 10), (x1 - 10, y + 10), (x1 + 20, y + h - 10), (x0 - 20, y + h - 10)], "#5A1E16"))
    for k in range(int((x1 - x0) / 60)):
        x = x0 + 30 + k * 60
        o.append(poly([(x, y + 20), (x + 16, y + h / 2), (x, y + h - 20), (x - 16, y + h / 2)], OCHRE, 0.8))
        o.append(dot(x + 30, y + h / 2, 3, PAPER))
    o.append(thin([(x0, y), (x1, y), (x1 + 40, y + h), (x0 - 40, y + h), (x0, y)], 2.2, INK, 7400))
    for k in range(10):  # threadbare patch
        o.append(thin([(x0 + 300 + k * 9, y + 16), (x0 + 304 + k * 9, y + h - 16)], 1.2, "#8A5A40", 7410 + k, op=0.7))
    return "".join(o)


@lru_cache(None)
def curtained_window(w=300, h=480, night=True, seed=0):
    """window with crossbars, moonlit branches outside, heavy drapes. Origin = sill centre."""
    sky = "#1F2C27" if night else "#C9D2C0"
    o = [shape([(-w / 2, 0), (-w / 2, -h), (w / 2, -h), (w / 2, 0)], sky, seed=7500 + seed, w=4, shade=0, hi=0,
               smooth=False)]
    if night:
        o.append(shape(ellipse_pts(w * 0.18, -h * 0.72, 44, 44, n=14), PAPER, seed=7501, w=3, shade=0.12, hi=0.1))
        for k in range(14):
            rng = np.random.default_rng(7502 + k)
            o.append(dot(rng.uniform(-w / 2, w / 2), rng.uniform(-h, -h * 0.3), rng.uniform(1, 2.4), PAPER))
    br = [(-w / 2 - 20, -h * 0.35), (-w * 0.1, -h * 0.5), (w * 0.2, -h * 0.58), (w / 2 + 10, -h * 0.82)]
    o.append(ink(br, w=10, seed=7510 + seed, color="#0E0B08", taper=(0.0, 0.9)))
    o.append(ink([br[1], (-w * 0.05, -h * 0.72), (w * 0.1, -h * 0.9)], w=6, seed=7511, color="#0E0B08", taper=(0, 0.9)))
    o.append(ink([br[2], (w * 0.32, -h * 0.4)], w=5, seed=7512, color="#0E0B08", taper=(0, 0.9)))
    for x in (0,):
        o.append(rect(-6, -h, 6, 0, WOOD))
    o.append(rect(-w / 2, -h * 0.52, w / 2, -h * 0.48, WOOD))
    o.append(shape([(-w / 2 - 30, 0), (-w / 2 - 30, -h - 30), (w / 2 + 30, -h - 30), (w / 2 + 30, 0), (w / 2, 0), (w / 2, -h),
                    (-w / 2, -h), (-w / 2, 0)], WOOD2, seed=7520 + seed, w=4, shade=0.2, hi=0.12, smooth=False))
    o.append(shape([(-w / 2 - 50, 0), (w / 2 + 50, 0), (w / 2 + 50, 30), (-w / 2 - 50, 30)], WOOD, seed=7521, w=3.5,
                   shade=0.25, hi=0.15, smooth=False))
    # drapes with folds
    for sx in (-1, 1):
        xo = sx * (w / 2 + 10)
        pts = [(xo - sx * 10, -h - 60), (xo + sx * 120, -h - 60), (xo + sx * 140, 90), (xo + sx * 40, 110), (xo - sx * 40, -h * 0.3)]
        o.append(shape(pts, BRICK, seed=7530 + sx, w=4.5, shade=0.18, hi=0.08, tex="ticks", tex_n=8))
        for k in range(4):
            fx = xo + sx * (20 + k * 28)
            o.append(thin([(fx, -h - 50), (fx + sx * 8, -h * 0.4), (fx + sx * 14, 80)], 2, tone(BRICK)[1], 7540 + k + (sx > 0) * 9))
    o.append(rect(-w / 2 - 80, -h - 80, w / 2 + 80, -h - 56, OCHRE))     # rod
    return "".join(o)


def dust_motes(t, x0, y0, x1, y1, n=30, seed=0, col="#F7EFDC"):
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        u = (rng.uniform() + t * 0.03 * rng.uniform(0.5, 1.5)) % 1
        x = x0 + rng.uniform() * (x1 - x0) + np.sin(t * 1.1 + k) * 14
        y = y0 + u * (y1 - y0)
        o.append(dot(x, y, rng.uniform(1.4, 3.6), col))
    return "".join(o)


def cast_shadow(svg, x, y, sx=1.0, sy=1.0, skew=0.0, op=0.45, fid="sh"):
    """a character's silhouette thrown on the wall by a low candle (SVG filter recolours to black)"""
    flt = (f'<filter id="{fid}"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.02  '
           f'0 0 0 {op} 0"/></filter>')
    return f'{flt}<g filter="url(#{fid})" transform="translate({f1(x)},{f1(y)}) matrix({sx:.3f},0,{skew:.3f},{sy:.3f},0,0)">{svg}</g>'


def stipple(region_pts, n, seed, col=INK, rmax=2.2, op=0.5):
    """dot texture inside a polygon (used to deepen shadows without hatching)"""
    from shapely.geometry import Polygon, Point
    P = Polygon(region_pts)
    rng = np.random.default_rng(seed)
    minx, miny, maxx, maxy = P.bounds
    o = []
    k = 0
    while len(o) < n and k < n * 6:
        k += 1
        x, y = rng.uniform(minx, maxx), rng.uniform(miny, maxy)
        if P.contains(Point(x, y)):
            o.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(rng.uniform(0.8, rmax))}"/>')
    return f'<g fill="{col}" fill-opacity="{op}">' + "".join(o) + "</g>"
